import React, { useState, useEffect, useCallback } from 'react';
import {
  fetchInquiries,
  updateInquiryStatus,
  deleteInquiry,
  checkHealth,
} from '../api';

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'asteradmin';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [inquiries, setInquiries] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [dashboardError, setDashboardError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isOnline, setIsOnline] = useState(null); // null = unknown, true/false

  // Filters & pagination
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_LIMIT = 20;

  // ─── Auth ───────────────────────────────────────────────────────────────────

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setLoginError('');
      sessionStorage.setItem('admin_auth', 'true');
    } else {
      setLoginError('Invalid administrator password.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPassword('');
    setInquiries([]);
    setPagination(null);
    setIsOnline(null);
    sessionStorage.removeItem('admin_auth');
  };

  useEffect(() => {
    if (sessionStorage.getItem('admin_auth') === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  // ─── Health Check ────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!isAuthenticated) return;
    checkHealth().then(setIsOnline);
  }, [isAuthenticated]);

  // ─── Fetch Inquiries ─────────────────────────────────────────────────────────

  const loadInquiries = useCallback(async (page = 1) => {
    if (!isAuthenticated) return;
    setLoading(true);
    setDashboardError('');

    const result = await fetchInquiries({
      page,
      limit: PAGE_LIMIT,
      type: typeFilter !== 'all' ? typeFilter : undefined,
    });

    if (result.success) {
      setInquiries(result.data);
      setPagination(result.pagination);
    } else {
      setDashboardError(result.error);
    }
    setLoading(false);
  }, [isAuthenticated, typeFilter]);

  useEffect(() => {
    if (isAuthenticated) {
      setCurrentPage(1);
      loadInquiries(1);
    }
  }, [isAuthenticated, typeFilter]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    loadInquiries(newPage);
  };

  // ─── Actions ─────────────────────────────────────────────────────────────────

  const handleStatusChange = async (id, newStatus) => {
    setActionError('');
    const result = await updateInquiryStatus(id, newStatus);
    if (result.success) {
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
      );
    } else {
      setActionError(result.error);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete inquiry from "${name}"? This cannot be undone.`)) return;
    setActionError('');
    const result = await deleteInquiry(id);
    if (result.success) {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      if (pagination) {
        setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
      }
    } else {
      setActionError(result.error);
    }
  };

  // ─── Derived Stats ────────────────────────────────────────────────────────────

  const stats = {
    total: pagination?.total ?? inquiries.length,
    new: inquiries.filter((i) => i.status === 'New').length,
    inProgress: inquiries.filter((i) => i.status === 'In Progress').length,
    contacted: inquiries.filter((i) => i.status === 'Contacted').length,
  };

  // Client-side status filter (applied after fetch)
  const filteredInquiries = statusFilter === 'all'
    ? inquiries
    : inquiries.filter((item) => item.status === statusFilter);

  // ─── Login Screen ─────────────────────────────────────────────────────────────

  if (!isAuthenticated) {
    return (
      <div className="admin-login-overlay glass-card">
        <h2>Admin Console Login</h2>
        <p>Please enter the administrator password to view inquiries and project estimates.</p>

        {loginError && <div className="alert alert-error">{loginError}</div>}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); if (loginError) setLoginError(''); }}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-glow" style={{ width: '100%' }}>
            Unlock Console
          </button>
        </form>
      </div>
    );
  }

  // ─── Dashboard ────────────────────────────────────────────────────────────────

  return (
    <section className="section">
      <div className="container admin-dashboard-container">

        {/* Header */}
        <div className="admin-dashboard-header">
          <div>
            <h2>Client Submissions Console</h2>
            <p>Monitor project estimates and general contact inquiries in real-time.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Backend health indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'hsl(var(--text-secondary))' }}>
              <span style={{
                width: 9, height: 9, borderRadius: '50%', display: 'inline-block',
                background: isOnline === null ? '#94a3b8' : isOnline ? '#4ade80' : '#f87171',
                boxShadow: isOnline ? '0 0 6px #4ade80' : isOnline === false ? '0 0 6px #f87171' : 'none',
              }} />
              {isOnline === null ? 'Checking...' : isOnline ? 'Backend Online' : 'Backend Offline'}
            </div>
            <button
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
              onClick={() => { setCurrentPage(1); loadInquiries(1); checkHealth().then(setIsOnline); }}
            >
              🔄 Refresh
            </button>
            <button className="btn btn-secondary" onClick={handleLogout}>Log Out</button>
          </div>
        </div>

        {/* Offline warning */}
        {isOnline === false && (
          <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
            ⚠️ Cannot reach the backend server at <strong>{import.meta.env.VITE_API_URL || 'http://localhost:5000'}</strong>. Make sure it is running.
          </div>
        )}

        {dashboardError && <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>{dashboardError}</div>}
        {actionError && <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>{actionError}</div>}

        {/* Stats Bar */}
        <div className="admin-stats-bar">
          <div className="admin-stat-card">
            <span className="admin-stat-value">{pagination?.total ?? '—'}</span>
            <span className="admin-stat-label">Total Submissions</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-value" style={{ color: '#fbbf24' }}>{stats.new}</span>
            <span className="admin-stat-label">New</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-value" style={{ color: '#38bdf8' }}>{stats.inProgress}</span>
            <span className="admin-stat-label">In Progress</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-value" style={{ color: '#4ade80' }}>{stats.contacted}</span>
            <span className="admin-stat-label">Contacted</span>
          </div>
        </div>

        {/* Filters */}
        <div className="admin-filters" style={{ marginBottom: '2rem' }}>
          <div className="admin-filter-group">
            <label>Submission Type:</label>
            <select
              className="admin-filter-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Submissions</option>
              <option value="contact">Contact Messages</option>
              <option value="estimate">Price Estimates</option>
            </select>
          </div>

          <div className="admin-filter-group">
            <label>Status:</label>
            <select
              className="admin-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="New">New</option>
              <option value="In Progress">In Progress</option>
              <option value="Contacted">Contacted</option>
            </select>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'hsl(var(--text-secondary))' }}>
            Retrieving database entries...
          </div>
        ) : filteredInquiries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', border: '1px solid hsl(var(--border-color))', borderRadius: '12px', background: 'var(--glass-bg)' }}>
            <p>No client inquiries found matching the active filters.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Client Contact</th>
                  <th>Type</th>
                  <th>Details &amp; Requirements</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInquiries.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span style={{ fontSize: '0.8rem', color: 'hsl(var(--text-muted))' }}>
                        {new Date(item.createdAt).toLocaleDateString()}<br />
                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td>
                      <strong>{item.name}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))', marginTop: '0.2rem' }}>
                        {item.email}
                      </div>
                      {item.company && item.company !== 'N/A' && (
                        <div style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', marginTop: '0.1rem' }}>
                          🏢 {item.company}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${item.type === 'contact' ? 'badge-inq' : 'badge-est'}`}>
                        {item.type === 'contact' ? 'Contact' : 'Estimate'}
                      </span>
                    </td>
                    <td>
                      {item.type === 'contact' ? (
                        <div>
                          <div style={{ fontWeight: '500', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'hsl(var(--secondary))' }}>
                            Subject: {item.service}
                          </div>
                          <p style={{ fontSize: '0.85rem', whiteSpace: 'pre-wrap', color: 'hsl(var(--text-secondary))' }}>
                            &ldquo;{item.message}&rdquo;
                          </p>
                        </div>
                      ) : (
                        <ul className="details-list">
                          <li><strong>Platform:</strong> {item.projectType}</li>
                          <li><strong>Timeline:</strong> {item.timeline}</li>
                          {item.features && item.features.length > 0 && (
                            <li><strong>Features:</strong> {item.features.join(', ')}</li>
                          )}
                          <li style={{ marginTop: '0.4rem' }}>
                            <strong>Calculated Range:</strong>{' '}
                            <span style={{ color: 'hsl(var(--secondary))', fontWeight: 'bold' }}>
                              {item.priceRange}
                            </span>
                          </li>
                        </ul>
                      )}
                    </td>
                    <td>
                      <select
                        className="admin-filter-select"
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        style={{
                          background: item.status === 'New'
                            ? 'hsla(38, 92%, 50%, 0.1)'
                            : item.status === 'In Progress'
                            ? 'hsla(200, 80%, 50%, 0.1)'
                            : 'hsla(142, 70%, 45%, 0.1)',
                          color: item.status === 'New'
                            ? '#fbbf24'
                            : item.status === 'In Progress'
                            ? '#38bdf8'
                            : '#4ade80',
                          border: '1px solid currentColor',
                        }}
                      >
                        <option value="New" style={{ background: 'hsl(var(--bg-secondary))', color: '#fbbf24' }}>New</option>
                        <option value="In Progress" style={{ background: 'hsl(var(--bg-secondary))', color: '#38bdf8' }}>In Progress</option>
                        <option value="Contacted" style={{ background: 'hsl(var(--bg-secondary))', color: '#4ade80' }}>Contacted</option>
                      </select>
                    </td>
                    <td>
                      <button
                        title="Delete this inquiry"
                        onClick={() => handleDelete(item.id, item.name)}
                        style={{
                          background: 'hsla(350, 89%, 60%, 0.1)',
                          border: '1px solid hsla(350, 89%, 60%, 0.3)',
                          color: '#f87171',
                          borderRadius: '6px',
                          padding: '0.35rem 0.7rem',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'hsla(350, 89%, 60%, 0.25)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'hsla(350, 89%, 60%, 0.1)'}
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {pagination && pagination.totalPages > 1 && (
          <div className="admin-pagination">
            <button
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
              disabled={!pagination.hasPrevPage}
              onClick={() => handlePageChange(currentPage - 1)}
            >
              ← Prev
            </button>
            <span style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem' }}>
              Page {pagination.page} of {pagination.totalPages}
              &nbsp;·&nbsp;{pagination.total} total
            </span>
            <button
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
              disabled={!pagination.hasNextPage}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              Next →
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
