import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { query, testConnection } from './db.js';
import { authMiddleware, signToken } from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const ADMIN_SECRET = process.env.ADMIN_SECRET;
const DATA_FILE = path.join(__dirname, 'data', 'inquiries.json');

// ─── Validation Helpers ───────────────────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LENGTHS = {
  name: 100,
  email: 254,
  company: 150,
  service: 100,
  message: 3000,
  projectType: 100,
  timeline: 50,
  priceRange: 50,
};

/** Strip HTML tags to prevent XSS stored in the JSON */
const sanitize = (str) =>
  typeof str === 'string' ? str.replace(/<[^>]*>/g, '').trim() : str;

/** Validate and sanitize a string field */
const validateField = (value, fieldName, required = false) => {
  if (!value || value.toString().trim() === '') {
    if (required) return { error: `${fieldName} is required.` };
    return { value: undefined };
  }
  const sanitized = sanitize(value.toString());
  const maxLen = MAX_LENGTHS[fieldName];
  if (maxLen && sanitized.length > maxLen) {
    return { error: `${fieldName} must be ${maxLen} characters or fewer.` };
  }
  if (fieldName === 'email' && !EMAIL_REGEX.test(sanitized)) {
    return { error: 'A valid email address is required.' };
  }
  return { value: sanitized };
};

// ─── Data Store Helpers (Async) ───────────────────────────────────────────────

const ensureDataStore = async () => {
  const dir = path.dirname(DATA_FILE);
  await fs.promises.mkdir(dir, { recursive: true });
  try {
    await fs.promises.access(DATA_FILE);
  } catch {
    await fs.promises.writeFile(DATA_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
};

const ensureInquiriesTable = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT,
      service TEXT,
      message TEXT,
      project_type TEXT,
      features JSONB DEFAULT '[]'::jsonb,
      timeline TEXT,
      price_range TEXT,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ
    )
  `);
};

const mapDbRowToInquiry = (row) => ({
  id: row.id,
  type: row.type,
  name: row.name,
  email: row.email,
  company: row.company,
  service: row.service,
  message: row.message,
  projectType: row.project_type,
  features: Array.isArray(row.features) ? row.features : [],
  timeline: row.timeline,
  priceRange: row.price_range,
  status: row.status,
  createdAt: row.created_at,
});

const readInquiries = async () => {
  try {
    await ensureInquiriesTable();
    const result = await query('SELECT * FROM inquiries ORDER BY created_at DESC, id DESC');
    return result.rows.map(mapDbRowToInquiry);
  } catch (error) {
    console.error('Database read failed, falling back to JSON file:', error);
    try {
      await ensureDataStore();
      const data = await fs.promises.readFile(DATA_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (fileError) {
      console.error('Error reading data file, resetting to empty array:', fileError);
      return [];
    }
  }
};

const writeInquiries = async (data) => {
  try {
    await ensureDataStore();
    await fs.promises.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error writing data file:', error);
    return false;
  }
};

const saveInquiryToDatabase = async (inquiry) => {
  try {
    await ensureInquiriesTable();
    await query(
      `INSERT INTO inquiries (
        id, type, name, email, company, service, message, project_type, features, timeline, price_range, status, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        inquiry.id,
        inquiry.type,
        inquiry.name,
        inquiry.email,
        inquiry.company || null,
        inquiry.service || null,
        inquiry.message || null,
        inquiry.projectType || null,
        JSON.stringify(inquiry.features || []),
        inquiry.timeline || null,
        inquiry.priceRange || null,
        inquiry.status || 'New',
        inquiry.createdAt || new Date().toISOString(),
      ],
    );
    return true;
  } catch (error) {
    console.error('Database save failed, falling back to JSON file:', error);
    const inquiries = await readInquiries();
    inquiries.unshift(inquiry);
    return await writeInquiries(inquiries);
  }
};

const updateInquiryStatusInDatabase = async (id, status) => {
  try {
    await ensureInquiriesTable();
    await query('UPDATE inquiries SET status = $1, updated_at = NOW() WHERE id = $2', [status, id]);
    return true;
  } catch (error) {
    console.error('Database update failed:', error);
    return false;
  }
};

const deleteInquiryFromDatabase = async (id) => {
  try {
    await ensureInquiriesTable();
    await query('DELETE FROM inquiries WHERE id = $1', [id]);
    return true;
  } catch (error) {
    console.error('Database delete failed:', error);
    return false;
  }
};

// ─── Auth Helper ──────────────────────────────────────────────────────────────

const requireAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!ADMIN_SECRET || authHeader !== `Bearer ${ADMIN_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized. Admin access only.' });
  }
  next();
};

// ─── Rate Limiters ────────────────────────────────────────────────────────────

const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many submissions from this IP. Please try again in 15 minutes.',
  },
});

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors());
app.use(express.json());
app.use(morgan('dev')); // Structured request logging

// ─── Routes ───────────────────────────────────────────────────────────────────

/** Health check */
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

/** Submit general contact form */
app.post('/api/contact', publicFormLimiter, async (req, res, next) => {
  try {
    const { name, email, company, service, message } = req.body;

    // Validate required fields
    const nameResult = validateField(name, 'name', true);
    const emailResult = validateField(email, 'email', true);
    const messageResult = validateField(message, 'message', true);

    const errors = [nameResult, emailResult, messageResult]
      .filter((r) => r.error)
      .map((r) => r.error);

    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0] });
    }

    // Sanitize optional fields
    const companyResult = validateField(company, 'company');
    const serviceResult = validateField(service, 'service');

    const inquiries = await readInquiries();
    const newInquiry = {
      id: `inq_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'contact',
      name: nameResult.value,
      email: emailResult.value,
      company: companyResult.value || 'N/A',
      service: serviceResult.value || 'General Inquiry',
      message: messageResult.value,
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    if (await saveInquiryToDatabase(newInquiry)) {
      res.status(201).json({ success: true, message: 'Inquiry submitted successfully!', data: newInquiry });
    } else {
      res.status(500).json({ error: 'Failed to save inquiry.' });
    }
  } catch (err) {
    next(err);
  }
});

/** Submit project estimate lead */
app.post('/api/estimate', publicFormLimiter, async (req, res, next) => {
  try {
    const { name, email, projectType, features, timeline, priceRange } = req.body;

    // Validate required fields
    const nameResult = validateField(name, 'name', true);
    const emailResult = validateField(email, 'email', true);
    const projectTypeResult = validateField(projectType, 'projectType', true);

    const errors = [nameResult, emailResult, projectTypeResult]
      .filter((r) => r.error)
      .map((r) => r.error);

    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0] });
    }

    // Sanitize optional fields
    const timelineResult = validateField(timeline, 'timeline');
    const priceRangeResult = validateField(priceRange, 'priceRange');

    // Sanitize features array
    const sanitizedFeatures = Array.isArray(features)
      ? features.map((f) => sanitize(String(f))).slice(0, 20)
      : [];

    const inquiries = await readInquiries();
    const newEstimate = {
      id: `est_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'estimate',
      name: nameResult.value,
      email: emailResult.value,
      projectType: projectTypeResult.value,
      features: sanitizedFeatures,
      timeline: timelineResult.value || 'Not specified',
      priceRange: priceRangeResult.value || 'TBD',
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    if (await saveInquiryToDatabase(newEstimate)) {
      res.status(201).json({ success: true, message: 'Project estimate inquiry submitted!', data: newEstimate });
    } else {
      res.status(500).json({ error: 'Failed to save project estimate.' });
    }
  } catch (err) {
    next(err);
  }
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (username === 'admin' && password === 'admin123') {
    const token = signToken({ sub: 'admin', role: 'admin' });
    return res.json({ token });
  }

  return res.status(401).json({ error: 'Invalid credentials' });
});

app.get('/api/profile', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

/** Get all inquiries (Admin) — with optional pagination */
app.get('/api/inquiries', requireAdmin, async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));
    const type = req.query.type; // optional filter: 'contact' | 'estimate'

    const allInquiries = await readInquiries();
    const filtered = type
      ? allInquiries.filter((i) => i.type === type)
      : allInquiries;

    const total = filtered.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);

    res.json({
      data: paginated,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (err) {
    next(err);
  }
});

/** Update inquiry status (Admin) */
app.patch('/api/inquiries/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required.' });
    }

    const inquiries = await readInquiries();
    const index = inquiries.findIndex((item) => item.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    const updatedInquiry = { ...inquiries[index], status: sanitize(status), updatedAt: new Date().toISOString() };

    if (await updateInquiryStatusInDatabase(id, updatedInquiry.status)) {
      res.json({ success: true, message: 'Status updated successfully.', data: updatedInquiry });
    } else {
      res.status(500).json({ error: 'Failed to update status.' });
    }
  } catch (err) {
    next(err);
  }
});

/** Delete an inquiry (Admin) */
app.delete('/api/inquiries/:id', requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const inquiries = await readInquiries();
    const index = inquiries.findIndex((item) => item.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    const [deleted] = inquiries.splice(index, 1);

    if (await deleteInquiryFromDatabase(id)) {
      res.json({ success: true, message: 'Inquiry deleted successfully.', data: deleted });
    } else {
      res.status(500).json({ error: 'Failed to delete inquiry.' });
    }
  } catch (err) {
    next(err);
  }
});

// ─── 404 Fallback ─────────────────────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.url}` });
});

// ─── Global Error Handler ────────────────────────────────────────────────────

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`, err.stack);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────

await ensureDataStore();

try {
  const dbTime = await testConnection();
  console.log('✅ PostgreSQL connected:', dbTime.now);
} catch (error) {
  console.error('⚠️ PostgreSQL connection failed:', error.message);
}

app.listen(PORT, () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`);
  console.log(`🔐 Admin key loaded: ${ADMIN_SECRET ? 'YES' : 'NO — set ADMIN_SECRET in .env!'}`);
});
