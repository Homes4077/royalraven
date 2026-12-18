import React, { useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import Archive from './components/Archive.jsx';
import Process from './components/Process.jsx';
import Enquiry from './components/Enquiry.jsx';
import Visit from './components/Visit.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  // The request object changes identity on every "enquire" tap so the form re-applies it even for the same service.
  const [prefill, setPrefill] = useState(null);

  const enquire = (service, note) => {
    setPrefill({ service, note: note ? `I am interested in a piece similar to "${note}". Share the details I should consider.` : '', at: Date.now() });
    window.history.replaceState(null, '', '#enquire');
    document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => document.getElementById('enquire-title')?.focus?.({ preventScroll: true }), 450);
  };

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <Services onEnquire={(service) => enquire(service)} />
        <Archive onEnquire={(service, title) => enquire(service, title)} />
        <Process />
        <Enquiry prefill={prefill} />
        <Visit />
      </main>
      <Footer />
    </>
  );
}
