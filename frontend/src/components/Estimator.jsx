import React, { useState } from 'react';
import { submitEstimate } from '../api';

const BASE_PRICES = {
  web: { name: 'Full Stack Web App', price: 5000, icon: '🌐' },
  mobile: { name: 'Mobile App (iOS & Android)', price: 7000, icon: '📱' },
  enterprise: { name: 'Custom Enterprise Software', price: 10000, icon: '🏢' },
};

const FEATURES = [
  { id: 'auth', name: 'User Accounts & Roles', price: 1200, description: 'Secure login, profile management, and authorization levels.' },
  { id: 'payment', name: 'Payments & E-Commerce', price: 1500, description: 'Stripe/PayPal payment processing, subscriptions, and invoicing.' },
  { id: 'admin', name: 'Admin Console & CMS', price: 1800, description: 'Dashboard to manage users, edit content, and view analytics.' },
  { id: 'chat', name: 'Real-time Chat & WebSockets', price: 2000, description: 'Live notifications, direct messaging, or collaborative workspaces.' },
  { id: 'ai', name: 'AI Integration (LLM/ML)', price: 3000, description: 'Intelligent search, data analysis, or chatbot automation.' },
  { id: 'cloud', name: 'GCP Cloud & Security CI/CD', price: 1500, description: 'Secure DevOps deployment, auto-scaling, and regular backups.' },
];

export default function Estimator() {
  const [step, setStep] = useState(1);
  const [projectType, setProjectType] = useState('web');
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [timeline, setTimeline] = useState(4); // default 4 months
  
  // Submission details
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  
  // Submission states
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Calculate live price
  const calculateTotal = () => {
    let price = BASE_PRICES[projectType].price;
    
    // Add feature prices
    selectedFeatures.forEach((featId) => {
      const feat = FEATURES.find((f) => f.id === featId);
      if (feat) price += feat.price;
    });

    // Timeline multiplier
    // Rush timeline (< 3 months): +30%
    // Standard (3-6 months): +0%
    // Extended (> 6 months): -10%
    if (timeline < 3) {
      price *= 1.3;
    } else if (timeline > 6) {
      price *= 0.9;
    }

    return Math.round(price);
  };

  const handleFeatureToggle = (featureId) => {
    if (selectedFeatures.includes(featureId)) {
      setSelectedFeatures(selectedFeatures.filter((id) => id !== featureId));
    } else {
      setSelectedFeatures([...selectedFeatures, featureId]);
    }
  };

  const nextStep = () => setStep((prev) => Math.min(prev + 1, 4));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  // Clear error as soon as the user starts correcting their input
  const clearError = () => { if (error) setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!leadName || !leadEmail) {
      setError('Please fill out your name and email to receive the estimate.');
      return;
    }

    setLoading(true);
    setError('');

    const totalEstimate = calculateTotal();
    const formattedPriceRange = `$${(totalEstimate * 0.95).toLocaleString(undefined, {maximumFractionDigits:0})} - $${(totalEstimate * 1.05).toLocaleString(undefined, {maximumFractionDigits:0})}`;

    const result = await submitEstimate({
      name: leadName,
      email: leadEmail,
      projectType: BASE_PRICES[projectType].name,
      features: selectedFeatures.map((id) => FEATURES.find((f) => f.id === id).name),
      timeline: `${timeline} Month(s)`,
      priceRange: formattedPriceRange,
    });

    if (result.success) {
      setSuccess(true);
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  const handleReset = () => {
    setStep(1);
    setProjectType('web');
    setSelectedFeatures([]);
    setTimeline(4);
    setLeadName('');
    setLeadEmail('');
    setSuccess(false);
    setError('');
  };

  const currentTotal = calculateTotal();

  return (
    <section className="section">
      <div className="container">
        <div className="section-title">
          <h2>Interactive Project Cost Estimator</h2>
          <p>Select your requirements below to instantly calculate a high-fidelity development estimate.</p>
        </div>

        <div className="estimator-wrapper glass-card">
          {success ? (
            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
              <div className="alert alert-success" style={{ justifyContent: 'center' }}>
                ✓ Estimate Saved Successfully!
              </div>
              <h3 style={{ fontSize: '1.8rem', marginBottom: '1rem', marginTop: '1.5rem' }}>
                Thank you, {leadName}!
              </h3>
              <p style={{ marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem auto' }}>
                Your project estimate of{' '}
                <strong style={{ color: 'hsl(var(--secondary))' }}>
                  ${(currentTotal * 0.95).toLocaleString(undefined, {maximumFractionDigits:0})} - ${(currentTotal * 1.05).toLocaleString(undefined, {maximumFractionDigits:0})}
                </strong>{' '}
                for a <strong>{BASE_PRICES[projectType].name}</strong> ({timeline} months) has been logged in our system. A solutions engineer will contact you at <strong>{leadEmail}</strong> within 24 hours.
              </p>
              <button className="btn btn-primary" onClick={handleReset}>
                Create New Estimate
              </button>
            </div>
          ) : (
            <>
              <div className="estimator-header">
                <h3>
                  {step === 1 && 'Step 1: Choose Platform'}
                  {step === 2 && 'Step 2: Key Features'}
                  {step === 3 && 'Step 3: Timeline & Schedule'}
                  {step === 4 && 'Step 4: Contact & Submit'}
                </h3>
                <div className="estimator-step-dots">
                  {[1, 2, 3, 4].map((s) => (
                    <div
                      key={s}
                      className={`step-dot ${step === s ? 'active' : ''} ${
                        step > s ? 'completed' : ''
                      }`}
                    ></div>
                  ))}
                </div>
              </div>

              <div className="estimator-step-content">
                {/* STEP 1: Platform Selection */}
                {step === 1 && (
                  <div>
                    <p style={{ marginBottom: '1.5rem' }}>What kind of software application are we building?</p>
                    <div className="platform-grid">
                      {Object.entries(BASE_PRICES).map(([key, value]) => (
                        <div
                          key={key}
                          className={`selectable-card ${projectType === key ? 'selected' : ''}`}
                          onClick={() => setProjectType(key)}
                        >
                          <div className="selectable-card-icon">{value.icon}</div>
                          <h4>{value.name}</h4>
                          <p>Starts at ${value.price.toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 2: Features checklist */}
                {step === 2 && (
                  <div>
                    <p style={{ marginBottom: '1.5rem' }}>Select the technical components required for the scope:</p>
                    <div className="features-list">
                      {FEATURES.map((feat) => {
                        const isChecked = selectedFeatures.includes(feat.id);
                        return (
                          <label
                            key={feat.id}
                            className={`feature-checkbox-label ${isChecked ? 'checked' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleFeatureToggle(feat.id)}
                            />
                            <div className="feature-info">
                              <span className="feature-name">{feat.name}</span>
                              <span className="feature-price">+${feat.price.toLocaleString()}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 3: Timeline slider */}
                {step === 3 && (
                  <div>
                    <p>What is your target launch schedule?</p>
                    <div className="timeline-slider-container">
                      <div className="timeline-value-display">{timeline} Month(s)</div>
                      <input
                        type="range"
                        min="1"
                        max="12"
                        value={timeline}
                        onChange={(e) => setTimeline(parseInt(e.target.value))}
                        className="timeline-slider"
                      />
                      <div className="timeline-labels">
                        <span>1 Mo (Rush)</span>
                        <span>4 Mo (Standard)</span>
                        <span>12 Mo (Flexible)</span>
                      </div>
                    </div>
                    <div style={{ marginTop: '1.5rem', fontSize: '0.9rem', color: 'hsl(var(--text-secondary))', textAlign: 'center' }}>
                      {timeline < 3 && (
                        <span style={{ color: 'hsl(var(--warning))' }}>
                          ⚠️ Under 3 months is flagged as a rush project (+30% expediting fee applied).
                        </span>
                      )}
                      {timeline > 6 && (
                        <span style={{ color: 'hsl(var(--success))' }}>
                          ✓ Timeline greater than 6 months receives our extended scheduling discount (-10%).
                        </span>
                      )}
                      {timeline >= 3 && timeline <= 6 && (
                        <span>Standard delivery speed. Perfect resource allocation balance.</span>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 4: Submission */}
                {step === 4 && (
                  <form onSubmit={handleSubmit}>
                    <p style={{ marginBottom: '1.5rem' }}>Enter your details to register this scope and book a review:</p>
                    
                    {error && <div className="alert alert-error">{error}</div>}

                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="John Doe"
                        value={leadName}
                        onChange={(e) => { setLeadName(e.target.value); clearError(); }}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="john@company.com"
                        value={leadEmail}
                        onChange={(e) => { setLeadEmail(e.target.value); clearError(); }}
                        required
                      />
                    </div>
                  </form>
                )}
              </div>

              <div className="estimator-footer">
                <div className="estimator-live-price">
                  <span>Current Estimate</span>
                  <span>${(currentTotal * 0.95).toLocaleString(undefined, {maximumFractionDigits:0})} - ${(currentTotal * 1.05).toLocaleString(undefined, {maximumFractionDigits:0})}</span>
                </div>

                <div className="estimator-nav-btns">
                  {step > 1 && (
                    <button className="btn btn-secondary" onClick={prevStep}>
                      Back
                    </button>
                  )}
                  {step < 4 ? (
                    <button className="btn btn-primary btn-glow" onClick={nextStep}>
                      Continue
                    </button>
                  ) : (
                    <button 
                      className="btn btn-primary btn-glow" 
                      onClick={handleSubmit}
                      disabled={loading}
                    >
                      {loading ? 'Submitting...' : 'Submit Estimate Lead'}
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
