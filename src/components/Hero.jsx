import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import Seal from './Seal.jsx';

export default function Hero({ onNavigate }) {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow">Royal Raven Sanctuary · Kimbo, Ruiru, Kenya</p>
        <h1 id="hero-title">
          A sanctuary for <em>ink, calm</em> and <span className="nowrap">self-expression.</span>
        </h1>
        <p className="lede">
          Custom black and grey tattoos, massage, hair and nails. Tell us what you have in mind and we will shape it with you.
        </p>
        <div className="cta-row">
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('booking')}>Request a visit <ArrowUpRight size={16} /></button>
          <button type="button" className="text-link text-button" onClick={() => onNavigate('tattoos')}>View the tattoo archive <ArrowDownRight size={16} /></button>
        </div>
        <div className="hero-footnote"><span className="hero-footnote-line" />Independent craft · Personal expression</div>
      </div>

      <figure className="hero-seal" aria-label="Royal Raven Sanctuary crest">
        <span className="ring ring-outer" aria-hidden="true" />
        <span className="ring ring-inner" aria-hidden="true" />
        <Seal size={420} className="hero-crest" alt="Royal Raven Sanctuary crest" />
        <figcaption>Spa · Massage · Hair · Nails · Tattoo</figcaption>
      </figure>
      <span className="hero-index" aria-hidden="true">01 / 05</span>
    </section>
  );
}
