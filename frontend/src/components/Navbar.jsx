import React, { useState } from 'react';

export default function Navbar({ activeSection, setActiveSection }) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'services', label: 'Services' },
    { id: 'estimator', label: 'Cost Estimator' },
    { id: 'contact', label: 'Contact Us' },
    { id: 'admin', label: 'Admin Panel' }
  ];

  const handleNavClick = (sectionId) => {
    setActiveSection(sectionId);
    setIsOpen(false);
    // Smooth scroll to top of page when changing sections
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <div className="logo" onClick={() => handleNavClick('home')}>
          <span>ASTER</span>
          <span className="logo-dot"></span>
          <span style={{ color: 'hsl(var(--primary))' }}>TECH</span>
        </div>

        <ul className={`nav-links ${isOpen ? 'open' : ''}`}>
          {navItems.map((item) => (
            <li key={item.id}>
              <span
                className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                {item.label}
              </span>
            </li>
          ))}
          <li>
            <button 
              className="btn btn-primary btn-glow" 
              style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem' }}
              onClick={() => handleNavClick('estimator')}
            >
              Get Free Estimate
            </button>
          </li>
        </ul>

        <button 
          className={`nav-toggle ${isOpen ? 'open' : ''}`} 
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle navigation menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
}
