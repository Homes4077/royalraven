import React from 'react';
import { ArrowUpRight, Hand, PenTool, Scissors, Sparkles } from 'lucide-react';
import { SERVICES } from '../config/site.js';

const ICONS = { PenTool, Hand, Scissors, Sparkles };

export default function Services({ onEnquire }) {
  return (
    <section className="section services" id="services" aria-labelledby="services-title">
      <div className="section-head">
        <p className="eyebrow">Services</p>
        <h2 id="services-title">Four services, <em>one sanctuary.</em></h2>
      </div>

      <ol className="service-list">
        {SERVICES.map((service, index) => {
          const Icon = ICONS[service.icon];
          return (
            <li className="service" key={service.key}>
              <span className="service-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div className="service-body">
                <h3>
                  {Icon && <Icon size={20} strokeWidth={1.5} aria-hidden="true" />}
                  {service.title}
                </h3>
                <p>{service.summary}</p>
                <ul className="tag-list" aria-label={`${service.title} details`}>
                  {service.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              </div>
              <button type="button" className="service-action" onClick={() => onEnquire(service.key)}>
                Enquire about {service.title.toLowerCase()} <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
