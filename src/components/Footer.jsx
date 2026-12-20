import React from 'react';
import Seal from './Seal.jsx';
import { SITE } from '../config/site.js';

export default function Footer({ onNavigate }) {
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
          <button type="button" onClick={() => onNavigate('home')}>Home</button>
          <button type="button" onClick={() => onNavigate('tattoos')}>Tattoo archive</button>
          <button type="button" onClick={() => onNavigate('services')}>Services</button>
          <button type="button" onClick={() => onNavigate('about')}>Visit</button>
          <button type="button" onClick={() => onNavigate('booking')}>Enquire</button>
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
