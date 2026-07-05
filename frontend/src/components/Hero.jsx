import React from 'react';

export default function Hero({ setActiveSection }) {
  return (
    <header className="hero section">
      <div className="container hero-grid">
        <div className="hero-content">
          <h1>
            Building Next-Gen <br />
            <span className="gradient-text">Software Solutions</span> <br />
            for Modern Enterprises
          </h1>
          <p>
            Aster Technology is a premier software engineering agency. We design, build, and deploy high-performance custom applications, scalable cloud infrastructure, and intelligent automation systems.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary btn-glow" onClick={() => setActiveSection('estimator')}>
              Estimate Project Cost
            </button>
            <button className="btn btn-secondary" onClick={() => setActiveSection('services')}>
              Explore Services
            </button>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <h3>50+</h3>
              <p>Clients Served</p>
            </div>
            <div className="stat-item">
              <h3>99.9%</h3>
              <p>SLA Uptime</p>
            </div>
            <div className="stat-item">
              <h3>15+</h3>
              <p>Tech Experts</p>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-sphere"></div>
          <div className="visual-code-window glass-card">
            <div className="code-header">
              <span className="code-dot red"></span>
              <span className="code-dot yellow"></span>
              <span className="code-dot green"></span>
              <span className="code-title">aster-tech-stack.js</span>
            </div>
            <div className="code-body">
              <span className="comment">// Future-Proof Cloud Architecture</span><br />
              <span className="keyword">const</span> asterTech = &#123;<br />
              &nbsp;&nbsp;frontend: <span className="string">"React.js & Next.js"</span>,<br />
              &nbsp;&nbsp;backend: <span className="string">"Node.js & Express"</span>,<br />
              &nbsp;&nbsp;database: <span className="string">"Scalable Lakehouse & Postgres"</span>,<br />
              &nbsp;&nbsp;cloud: <span className="string">"Google Cloud Platform (GCP)"</span>,<br />
              &nbsp;&nbsp;features: [<span className="string">"AI-Driven"</span>, <span className="string">"Secure"</span>, <span className="string">"Highly Scalable"</span>]<br />
              &#125;;<br /><br />
              <span className="comment">// Build and scale automatically</span><br />
              <span className="keyword">async function</span> <span className="function">scaleBusiness</span>(client) &#123;<br />
              &nbsp;&nbsp;<span className="keyword">const</span> success = <span className="keyword">await</span> deploy(asterTech);<br />
              &nbsp;&nbsp;<span className="keyword">if</span> (success) &#123;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;console.log(<span className="string">"Company is scaled! 🚀"</span>);<br />
              &nbsp;&nbsp;&#125;<br />
              &#125;
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
