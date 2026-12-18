import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import Seal from './Seal.jsx';

export default function Hero() {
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
          <a className="btn btn-primary" href="#enquire">Request a visit <ArrowUpRight size={16} /></a>
          <a className="text-link" href="#archive">View the tattoo archive <ArrowDownRight size={16} /></a>
        </div>
      </div>

      <figure className="hero-seal" aria-label="Royal Raven Sanctuary crest">
        <span className="ring ring-outer" aria-hidden="true" />
        <span className="ring ring-inner" aria-hidden="true" />
        <Seal size={420} className="hero-crest" alt="Royal Raven Sanctuary crest" />
        <figcaption>Spa · Massage · Hair · Nails · Tattoo</figcaption>
      </figure>
    </section>
  );
}
