import React, { useCallback, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import Archive from './components/Archive.jsx';
import Process from './components/Process.jsx';
import Enquiry from './components/Enquiry.jsx';
import Visit from './components/Visit.jsx';
import Footer from './components/Footer.jsx';

const TABS = ['home', 'tattoos', 'services', 'about', 'booking'];
const hashTab = () => {
  const value = window.location.hash.replace('#', '').toLowerCase();
  if (value === 'archive') return 'tattoos';
  if (value === 'enquire') return 'booking';
  if (value === 'visit' || value === 'process') return 'about';
  return TABS.includes(value) ? value : 'home';
};

export default function App() {
  const [activeTab, setActiveTab] = useState(hashTab);
  const [prefill, setPrefill] = useState(null);

  const navigate = useCallback((tab, options = {}) => {
    const next = TABS.includes(tab) ? tab : 'home';
    setActiveTab(next);
    const hash = `#${next}`;
    if (window.location.hash !== hash) {
      if (options.replace) window.history.replaceState(null, '', hash);
      else window.history.pushState(null, '', hash);
    }
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, []);

  useEffect(() => {
    const sync = () => {
      setActiveTab(hashTab());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  // A restrained pointer-following light gives the dark surface a little depth without adding a heavy canvas effect.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(pointer: coarse)').matches) return undefined;
    const move = (event) => {
      document.documentElement.style.setProperty('--pointer-x', `${event.clientX}px`);
      document.documentElement.style.setProperty('--pointer-y', `${event.clientY}px`);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  const enquire = (service, note) => {
    setPrefill({
      service,
      note: note ? `I am interested in a piece similar to "${note}". Share the details I should consider.` : '',
      at: Date.now(),
    });
    navigate('booking');
    window.setTimeout(() => document.getElementById('enquire-title')?.focus?.({ preventScroll: true }), 500);
  };

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header activeTab={activeTab} onNavigate={navigate} />
      <main id="main" className="tab-main">
        <div className="tab-stage">
          <div className={`tab-panel ${activeTab === 'home' ? 'is-active' : ''}`} hidden={activeTab !== 'home'} id="panel-home" role="tabpanel" aria-label="Home">
            <Hero onNavigate={navigate} />
          </div>
          <div className={`tab-panel ${activeTab === 'tattoos' ? 'is-active' : ''}`} hidden={activeTab !== 'tattoos'} id="panel-tattoos" role="tabpanel" aria-label="Tattoo archive">
            <Archive onEnquire={(service, title) => enquire(service, title)} />
          </div>
          <div className={`tab-panel ${activeTab === 'services' ? 'is-active' : ''}`} hidden={activeTab !== 'services'} id="panel-services" role="tabpanel" aria-label="Services">
            <Services onEnquire={(service) => enquire(service)} />
          </div>
          <div className={`tab-panel ${activeTab === 'about' ? 'is-active' : ''}`} hidden={activeTab !== 'about'} id="panel-about" role="tabpanel" aria-label="The sanctuary">
            <Process />
            <Visit />
          </div>
          <div className={`tab-panel ${activeTab === 'booking' ? 'is-active' : ''}`} hidden={activeTab !== 'booking'} id="panel-booking" role="tabpanel" aria-label="Booking and enquiries">
            <Enquiry prefill={prefill} />
          </div>
        </div>
      </main>
      <Footer onNavigate={navigate} />
    </>
  );
}
