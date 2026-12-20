import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import Seal from './Seal.jsx';
import useScrolled from '../hooks/useScrolled.js';

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'tattoos', label: 'Tattoo archive' },
  { id: 'services', label: 'Services' },
  { id: 'about', label: 'The sanctuary' },
  { id: 'booking', label: 'Request a visit' },
];

export default function Header({ activeTab, onNavigate }) {
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id) => {
    setOpen(false);
    onNavigate(id);
  };

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="header-inner">
        <button type="button" className="brand" onClick={() => go('home')} aria-label="Royal Raven Sanctuary home">
          <Seal size={44} />
          <span className="brand-text">
            <span className="brand-name">Royal Raven</span>
            <span className="brand-sub">Sanctuary</span>
          </span>
        </button>

        <nav className="site-nav" aria-label="Primary navigation">
          <div className="desktop-tabs" role="tablist" aria-label="Website sections">
            {LINKS.map((link) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === link.id}
                aria-controls={`panel-${link.id}`}
                id={`tab-${link.id}`}
                className={`nav-tab ${link.id === 'booking' ? 'nav-tab-cta' : ''} ${activeTab === link.id ? 'is-active' : ''}`}
                key={link.id}
                onClick={() => go(link.id)}
              >
                {link.label}
              </button>
            ))}
          </div>
        </nav>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className="mobile-panel" id="mobile-nav" hidden={!open}>
        <div className="mobile-tabs" role="tablist" aria-label="Website sections">
          {LINKS.map((link, index) => (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === link.id}
              aria-controls={`panel-${link.id}`}
              id={`mobile-tab-${link.id}`}
              className={`mobile-tab ${activeTab === link.id ? 'is-active' : ''}`}
              key={link.id}
              onClick={() => go(link.id)}
            >
              <span className="mobile-tab-index">0{index + 1}</span>{link.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
