import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import Seal from './Seal.jsx';
import useScrolled from '../hooks/useScrolled.js';

const LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#archive', label: 'Archive' },
  { href: '#process', label: 'How it works' },
  { href: '#visit', label: 'Visit' },
];

export default function Header() {
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="header-inner">
        <a className="brand" href="#top">
          <Seal size={44} />
          <span className="brand-text">
            <span className="brand-name">Royal Raven</span>{' '}
            <span className="brand-sub">Sanctuary</span>
          </span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <ul>
            {LINKS.map((link) => (
              <li key={link.href}><a href={link.href}>{link.label}</a></li>
            ))}
          </ul>
          <a className="btn btn-outline nav-cta" href="#enquire">Request a visit <ArrowUpRight size={15} /></a>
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
        <ul>
          {LINKS.map((link) => (
            <li key={link.href}><a href={link.href} onClick={() => setOpen(false)}>{link.label}</a></li>
          ))}
        </ul>
        <a className="btn btn-primary" href="#enquire" onClick={() => setOpen(false)}>Request a visit <ArrowUpRight size={15} /></a>
      </div>
    </header>
  );
}
