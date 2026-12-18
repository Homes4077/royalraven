import React from 'react';

const STEPS = [
  { title: 'Tell us what you need', text: 'Send your idea, the service you want, and a photo of the placement if it is a tattoo.' },
  { title: 'We reply with next steps', text: 'We get back to you to talk through the details, confirm availability, and agree on pricing.' },
  { title: 'Visit the sanctuary', text: 'Come in for your session, or for the consultation that shapes your custom piece.' },
];

export default function Process() {
  return (
    <section className="section process" id="process" aria-labelledby="process-title">
      <div className="section-head">
        <p className="eyebrow">How it works</p>
        <h2 id="process-title">Three steps from idea to <em>appointment.</em></h2>
      </div>
      <ol className="steps">
        {STEPS.map((step, index) => (
          <li className="step" key={step.title}>
            <span className="step-number" aria-hidden="true">{index + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
