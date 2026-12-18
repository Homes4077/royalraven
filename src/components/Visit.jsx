import React from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { SITE } from '../config/site.js';

export default function Visit() {
  return (
    <section className="section visit" id="visit" aria-labelledby="visit-title">
      <div className="visit-grid">
        <div>
          <p className="eyebrow">Visit</p>
          <h2 id="visit-title">Find the sanctuary in <em>Kimbo, Ruiru.</em></h2>
          <address className="address">
            <MapPin size={20} strokeWidth={1.5} aria-hidden="true" />
            <span>
              Royal Raven Sanctuary<br />
              Kimbo, Ruiru<br />
              Kenya
            </span>
          </address>
          <div className="cta-row">
            <a className="btn btn-outline" href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer">
              Open in Google Maps <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a className="btn btn-ghost" href={SITE.instagram.url} target="_blank" rel="noopener noreferrer">
              Message on Instagram <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
        <aside className="visit-note">
          <h3>Hours and availability</h3>
          <p>
            Message the sanctuary on Instagram to check hours and open times before you come in. Appointments for tattoos, massage, hair and nails are confirmed in advance.
          </p>
          <p className="visit-handle">@{SITE.instagram.handle}</p>
        </aside>
      </div>
    </section>
  );
}
