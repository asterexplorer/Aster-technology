/**
 * api.js — Centralized backend API service for Aster Tech frontend.
 * All fetch calls go through here. Never import fetch directly in components.
 */

const BASE_URL = import.meta.env.VITE_API_URL || '';
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN || 'aster-admin-secret-key';

// ─── Shared fetch wrapper ──────────────────────────────────────────────────────

/**
 * Core fetch with error normalization.
 * Returns: { data, status, ok }
 * Throws on network error.
 */
async function apiFetch(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await response.json();
  return { data, status: response.status, ok: response.ok };
}

/**
 * Map an API error response to a user-friendly string.
 */
function resolveError(status, data) {
  if (status === 429) {
    return 'Too many submissions from your connection. Please try again in 15 minutes.';
  }
  if (status === 401) {
    return 'Unauthorized. Invalid admin credentials.';
  }
  if (status === 404) {
    return 'The requested record was not found.';
  }
  return data?.error || 'An unexpected error occurred. Please try again.';
}

// ─── Public Endpoints ──────────────────────────────────────────────────────────

/**
 * Submit a contact form inquiry.
 * @param {{ name, email, company?, service?, message }} payload
 * @returns {{ success: boolean, data?, error?: string }}
 */
export async function submitContact(payload) {
  try {
    const { data, status, ok } = await apiFetch('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (ok) return { success: true, data };
    return { success: false, error: resolveError(status, data) };
  } catch {
    return { success: false, error: 'Cannot reach the server. Please verify the backend is running.' };
  }
}

/**
 * Submit a project estimate lead.
 * @param {{ name, email, projectType, features, timeline, priceRange }} payload
 * @returns {{ success: boolean, data?, error?: string }}
 */
export async function submitEstimate(payload) {
  try {
    const { data, status, ok } = await apiFetch('/api/estimate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (ok) return { success: true, data };
    return { success: false, error: resolveError(status, data) };
  } catch {
    return { success: false, error: 'Cannot reach the server. Please verify the backend is running.' };
  }
}

// ─── Admin Endpoints ───────────────────────────────────────────────────────────

/**
 * Fetch paginated inquiries (admin only).
 * @param {{ page?: number, limit?: number, type?: 'contact'|'estimate' }} params
 * @returns {{ success: boolean, data?, pagination?, error?: string }}
 */
export async function fetchInquiries({ page = 1, limit = 20, type } = {}) {
  try {
    const params = new URLSearchParams({ page, limit });
    if (type && type !== 'all') params.set('type', type);

    const { data, status, ok } = await apiFetch(`/api/inquiries?${params}`, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
    });
    if (ok) return { success: true, data: data.data, pagination: data.pagination };
    return { success: false, error: resolveError(status, data) };
  } catch {
    return { success: false, error: 'Cannot reach the server. Make sure it is running on port 5000.' };
  }
}

/**
 * Update the status of an inquiry (admin only).
 * @param {string} id
 * @param {string} status
 * @returns {{ success: boolean, data?, error?: string }}
 */
export async function updateInquiryStatus(id, status) {
  try {
    const { data, status: httpStatus, ok } = await apiFetch(`/api/inquiries/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
      body: JSON.stringify({ status }),
    });
    if (ok) return { success: true, data: data.data };
    return { success: false, error: resolveError(httpStatus, data) };
  } catch {
    return { success: false, error: 'Network error when updating status.' };
  }
}

/**
 * Delete an inquiry by ID (admin only).
 * @param {string} id
 * @returns {{ success: boolean, error?: string }}
 */
export async function deleteInquiry(id) {
  try {
    const { data, status, ok } = await apiFetch(`/api/inquiries/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
    });
    if (ok) return { success: true };
    return { success: false, error: resolveError(status, data) };
  } catch {
    return { success: false, error: 'Network error when deleting inquiry.' };
  }
}

/**
 * Ping the backend health endpoint.
 * @returns {boolean} true if backend is online
 */
export async function checkHealth() {
  try {
    const { ok } = await apiFetch('/api/health');
    return ok;
  } catch {
    return false;
  }
}
