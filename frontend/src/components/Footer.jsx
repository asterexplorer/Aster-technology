import React from 'react';

export default function Footer({ setActiveSection }) {
  const currentYear = new Date().getFullYear();

  const handleLinkClick = (sectionId) => {
    setActiveSection(sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-col" style={{ gridColumn: 'span 2' }}>
          <div className="logo" style={{ marginBottom: '1.5rem' }}>
            <span>ASTER</span>
            <span className="logo-dot"></span>
            <span style={{ color: 'hsl(var(--primary))' }}>TECHNOLOGY</span>
          </div>
          <p style={{ maxWidth: '360px', fontSize: '0.9rem', color: 'hsl(var(--text-secondary))' }}>
            Next-generation enterprise software development and systems engineering. Custom software built with speed, precision, and security.
          </p>
        </div>

        <div className="footer-col">
          <h4>Sitemap</h4>
          <ul className="footer-links">
            <li><span style={{ cursor: 'pointer' }} onClick={() => handleLinkClick('home')}>Home</span></li>
            <li><span style={{ cursor: 'pointer' }} onClick={() => handleLinkClick('services')}>Services</span></li>
            <li><span style={{ cursor: 'pointer' }} onClick={() => handleLinkClick('estimator')}>Project Estimator</span></li>
            <li><span style={{ cursor: 'pointer' }} onClick={() => handleLinkClick('contact')}>Contact</span></li>
            <li><span style={{ cursor: 'pointer' }} onClick={() => handleLinkClick('admin')}>Admin Panel</span></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Expertise</h4>
          <ul className="footer-links">
            <li><span style={{ cursor: 'pointer' }} onClick={() => handleLinkClick('services')}>Custom Software</span></li>
            <li><span style={{ cursor: 'pointer' }} onClick={() => handleLinkClick('services')}>Web Architectures</span></li>
            <li><span style={{ cursor: 'pointer' }} onClick={() => handleLinkClick('services')}>Cloud Infrastructure</span></li>
            <li><span style={{ cursor: 'pointer' }} onClick={() => handleLinkClick('services')}>Mobile Systems</span></li>
            <li><span style={{ cursor: 'pointer' }} onClick={() => handleLinkClick('services')}>AI & Machine Learning</span></li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom" style={{ marginTop: '2rem', borderTop: '1px solid hsl(var(--border))', paddingTop: '1rem', textAlign: 'center', fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>
        <p>&copy; {2026} Aster Technology. All rights reserved.</p>
      </div>
    </footer>
  );
}
