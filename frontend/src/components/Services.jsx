import React from 'react';

export default function Services({ setActiveSection }) {
  const serviceList = [
    {
      icon: '💻',
      title: 'Custom Software Development',
      description: 'Tailored enterprise software designed to streamline operations, enhance productivity, and support business-specific logic.',
      linkText: 'Estimate Custom App'
    },
    {
      icon: '🌐',
      title: 'Full Stack Web Applications',
      description: 'High-speed, SEO-optimized web systems utilizing modern frontend stacks (React/Vite) and secure backend services (Node.js).',
      linkText: 'Estimate Web App'
    },
    {
      icon: '☁️',
      title: 'Cloud Architecture & DevOps',
      description: 'Expert cloud setup, serverless migration, container orchestration (Docker/K8s), and continuous deployment (CI/CD) pipelines.',
      linkText: 'Estimate Cloud Migration'
    },
    {
      icon: '🤖',
      title: 'AI & Data Integration',
      description: 'Incorporate intelligent LLM features, machine learning forecasting, and BigQuery analytics data pipelines into your products.',
      linkText: 'Estimate AI Integration'
    },
    {
      icon: '📱',
      title: 'Mobile App Engineering',
      description: 'Cross-platform React Native and native Android/iOS application development delivering fluid user experiences.',
      linkText: 'Estimate Mobile App'
    },
    {
      icon: '✨',
      title: 'Premium UI/UX Design',
      description: 'Engaging, state-of-the-art visual mockups, structural design systems, and modern digital asset illustrations.',
      linkText: 'Estimate UI/UX Design'
    }
  ];

  return (
    <section className="section">
      <div className="container">
        <div className="section-title">
          <h2>Our Core Specializations</h2>
          <p>We leverage cutting-edge technical infrastructure to design and scale enterprise-grade digital products.</p>
        </div>

        <div className="services-grid">
          {serviceList.map((service, index) => (
            <div key={index} className="service-card glass-card">
              <div className="service-icon">{service.icon}</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <span 
                className="service-link" 
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveSection('estimator')}
              >
                {service.linkText} <span>&rarr;</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
