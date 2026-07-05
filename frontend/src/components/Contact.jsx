import React, { useState } from 'react';
import { submitContact } from '../api';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState('Custom Software');
  const [message, setMessage] = useState('');

  // Status states
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Clear error as soon as the user starts correcting their input
  const clearError = () => { if (error) setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !message) {
      setError('Please fill out all required fields (Name, Email, Message).');
      return;
    }

    setLoading(true);
    setError('');

    const result = await submitContact({ name, email, company, service, message });

    if (result.success) {
      setSuccess(true);
      setName('');
      setEmail('');
      setCompany('');
      setMessage('');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-title">
          <h2>Get in Touch</h2>
          <p>Have an inquiry or want to start a custom engineering contract? Drop us a message.</p>
        </div>

        <div className="contact-grid">
          <div className="contact-info-panel">
            <h3>Let's build something remarkable.</h3>
            <p style={{ marginTop: '1rem', color: 'hsl(var(--text-secondary))' }}>
              Our technical engineering teams are ready to analyze your scope and outline the ideal tech stack to build your product.
            </p>
            
            <div className="contact-details" style={{ marginTop: '3rem' }}>
              <div className="contact-item">
                <div className="contact-item-icon">📍</div>
                <div className="contact-item-text">
                  <h4>Headquarters</h4>
                  <p>Aster Technology HQ, Tech Park</p>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-item-icon">✉️</div>
                <div className="contact-item-text">
                  <h4>Email Inquiries</h4>
                  <p>solutions@astertech.com</p>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-item-icon">📞</div>
                <div className="contact-item-text">
                  <h4>Client Support</h4>
                  <p>+91 (9876543210)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-form-wrapper glass-card">
            {success && (
              <div className="alert alert-success" style={{ marginBottom: '2rem' }}>
                ✓ Inquiry submitted successfully! Our engineering team will review it.
                <button 
                  style={{ marginLeft: 'auto', background: 'transparent', cursor: 'pointer', fontWeight: 'bold' }}
                  onClick={() => setSuccess(false)}
                >
                  Dismiss
                </button>
              </div>
            )}

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group-row">
                <div className="form-group">
                  <label className="form-label">Your Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter name"
                    value={name}
                    onChange={(e) => { setName(e.target.value); clearError(); }}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="name@email.com"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); clearError(); }}
                    required
                  />
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Optional"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Service Required</label>
                  <select
                    className="form-control"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                  >
                    <option value="Custom Software">Custom Software Dev</option>
                    <option value="Web Applications">Full Stack Web App</option>
                    <option value="Cloud Architecture">Cloud &amp; DevOps</option>
                    <option value="AI Integration">AI &amp; ML Integration</option>
                    <option value="Mobile Engineering">Mobile App (iOS/Android)</option>
                    <option value="UI/UX Brand Design">UI/UX Design</option>
                    <option value="Other">General / Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Project Brief / Message *</label>
                <textarea
                  className="form-control"
                  rows="5"
                  placeholder="Outline your target features, goals, or general questions..."
                  value={message}
                  onChange={(e) => { setMessage(e.target.value); clearError(); }}
                  required
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-glow" 
                style={{ width: '100%', marginTop: '1rem' }}
                disabled={loading}
              >
                {loading ? 'Sending Inquiry...' : 'Send Inquiry Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
