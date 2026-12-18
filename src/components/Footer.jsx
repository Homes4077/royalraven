import React from 'react';
import Seal from './Seal.jsx';
import { SITE } from '../config/site.js';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Seal size={56} />
          <div>
            <p className="footer-name">Royal Raven Sanctuary</p>
            <p className="footer-tagline">{SITE.tagline}</p>
          </div>
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <a href="#services">Services</a>
          <a href="#archive">Archive</a>
          <a href="#enquire">Enquire</a>
          <a href="#visit">Visit</a>
          <a href={SITE.instagram.url} target="_blank" rel="noopener noreferrer">Instagram</a>
        </nav>
        <div className="footer-legal">
          <p>© {year} {SITE.name}. {SITE.locality}.</p>
          <div className="legal-links">
            <a href="/privacy.html">Privacy policy</a>
            <a href="/terms.html">Terms of use</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
