import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Estimator from './components/Estimator';
import Contact from './components/Contact';
import AdminDashboard from './components/AdminDashboard';
import Footer from './components/Footer';

export default function App() {
  const [activeSection, setActiveSection] = useState('home');

  return (
    <div className="app-layout">
      {/* Navigation */}
      <Navbar activeSection={activeSection} setActiveSection={setActiveSection} />

      {/* Main Content Areas */}
      <main className="main-content" style={{ minHeight: 'calc(100vh - 80px - 280px)', paddingTop: activeSection === 'home' ? '0px' : '80px' }}>
        {activeSection === 'home' && (
          <>
            <Hero setActiveSection={setActiveSection} />
            <Services setActiveSection={setActiveSection} />
            <Contact />
          </>
        )}

        {activeSection === 'services' && (
          <Services setActiveSection={setActiveSection} />
        )}

        {activeSection === 'estimator' && (
          <Estimator />
        )}

        {activeSection === 'contact' && (
          <Contact />
        )}

        {activeSection === 'admin' && (
          <AdminDashboard />
        )}
      </main>

      {/* Footer */}
      <Footer setActiveSection={setActiveSection} />
    </div>
  );
}
