import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Copy, ImagePlus, Send, X } from 'lucide-react';
import { SERVICES, SITE } from '../config/site.js';
import { buildBriefText, MAX_PHOTO_BYTES, todayIso, validateEnquiry } from '../lib/brief.js';

const EMPTY = { service: 'tattoo', name: '', contact: '', date: '', details: '', placement: '', width: '', height: '' };

export default function Enquiry({ prefill }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [placementPhoto, setPlacementPhoto] = useState(null);
  const [referencePhoto, setReferencePhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState({ kind: 'idle', text: '' });
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);

  // Apply a request from the services list or an archive piece.
  useEffect(() => {
    if (!prefill) return;
    setForm((current) => ({
      ...current,
      service: prefill.service || current.service,
      details: prefill.note ? prefill.note : current.details,
    }));
    setErrors({});
    setStatus({ kind: 'idle', text: '' });
  }, [prefill]);

  useEffect(() => {
    if (!placementPhoto) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(placementPhoto);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [placementPhoto]);

  const isTattoo = form.service === 'tattoo';
  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const pickPhoto = (setter, key) => (event) => {
    const file = event.target.files?.[0] || null;
    event.target.value = '';
    if (file && file.size > MAX_PHOTO_BYTES) {
      setErrors((current) => ({ ...current, [key]: 'That photo is over 10 MB. Choose a smaller image.' }));
      return;
    }
    setErrors((current) => ({ ...current, [key]: undefined }));
    setter(file);
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validateEnquiry(form, { placementPhoto });
    setErrors(found);
    const firstKey = Object.keys(found).find((key) => found[key]);
    if (firstKey) {
      const field = formRef.current?.querySelector(`[name="${firstKey}"]`);
      field?.focus?.();
      setStatus({ kind: 'error', text: 'Please check the highlighted fields.' });
      return;
    }

    const text = buildBriefText(form, { placementPhoto, referencePhoto });
    setDraft(text);
    setSubmitting(true);
    setStatus({ kind: 'idle', text: '' });

    try {
      if (navigator.share) {
        const files = isTattoo ? [placementPhoto, referencePhoto].filter(Boolean) : [];
        const data = { title: `Enquiry for ${SITE.name}`, text };
        if (files.length && navigator.canShare?.({ files })) data.files = files;
        await navigator.share(data);
        setStatus({
          kind: 'success',
          text: files.length
            ? 'Your share sheet is open. Pick Instagram or your preferred chat, and attach any photo it did not include.'
            : 'Your share sheet is open. Choose how you would like to send your enquiry.',
        });
      } else {
        await navigator.clipboard.writeText(text);
        setStatus({ kind: 'success', text: 'Your enquiry is copied. Paste it into an Instagram message or chat, and attach your photos there.' });
      }
    } catch (error) {
      if (error?.name === 'AbortError') {
        setStatus({ kind: 'idle', text: '' });
      } else {
        setStatus({ kind: 'info', text: 'Your enquiry is ready below. Copy it and send it with your photos.' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const copyDraft = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setStatus({ kind: 'success', text: 'Copied. Paste it into your message and attach your photos.' });
    } catch {
      setStatus({ kind: 'info', text: 'Select the text below, copy it, and send it with your photos.' });
    }
  };

  const serviceLabel = SERVICES.find((service) => service.key === form.service)?.label || 'service';

  return (
    <section className="section enquiry" id="enquire" aria-labelledby="enquire-title">
      <div className="enquiry-grid">
        <div className="enquiry-intro">
          <p className="eyebrow">Request a visit</p>
          <h2 id="enquire-title">Bring the rough idea. <em>We will shape it.</em></h2>
          <p>
            Share what you have for tattoos, massage, hair or nails. Rough notes are welcome, and some details can stay open.
          </p>
          <ul className="enquiry-points">
            <li>Requests are not bookings. We confirm availability and pricing with you first.</li>
            <li>Photos stay on your device until you choose to share them.</li>
          </ul>
        </div>

        <form className="enquiry-form" onSubmit={submit} noValidate ref={formRef} aria-describedby="enquiry-status">
          <fieldset className="service-picker">
            <legend>What are you interested in?</legend>
            <div className="segmented">
              {SERVICES.map((service) => (
                <label key={service.key} className={form.service === service.key ? 'is-selected' : ''}>
                  <input
                    type="radio"
                    name="service"
                    value={service.key}
                    checked={form.service === service.key}
                    onChange={update('service')}
                  />
                  {service.label}
                </label>
              ))}
            </div>
            {errors.service && <p className="field-error">{errors.service}</p>}
          </fieldset>

          <div className="field-grid">
            <Field label="Your name" name="name" error={errors.name}>
              <input name="name" value={form.name} onChange={update('name')} autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'err-name' : undefined} />
            </Field>
            <Field label="Phone or Instagram" name="contact" error={errors.contact} hint="For example 07XX XXX XXX or @yourhandle">
              <input name="contact" value={form.contact} onChange={update('contact')} autoComplete="tel" inputMode="tel" aria-invalid={Boolean(errors.contact)} aria-describedby={errors.contact ? 'err-contact' : undefined} />
            </Field>
            <Field label="Preferred day (optional)" name="date" error={errors.date} wide>
              <input name="date" type="date" min={todayIso()} value={form.date} onChange={update('date')} aria-invalid={Boolean(errors.date)} />
            </Field>
          </div>

          {isTattoo && (
            <div className="field-grid tattoo-fields">
              <Field label="Where on your body" name="placement" error={errors.placement} wide>
                <input name="placement" value={form.placement} onChange={update('placement')} placeholder="For example: outer right forearm" aria-invalid={Boolean(errors.placement)} />
              </Field>
              <fieldset className="size-field">
                <legend>Approximate size (cm, optional)</legend>
                <div className="size-inputs">
                  <label>
                    <span className="visually-hidden">Width in centimetres</span>
                    <input name="width" type="number" min="1" step="0.5" value={form.width} onChange={update('width')} placeholder="Width" aria-invalid={Boolean(errors.width)} />
                  </label>
                  <span aria-hidden="true" className="times">×</span>
                  <label>
                    <span className="visually-hidden">Height in centimetres</span>
                    <input name="height" type="number" min="1" step="0.5" value={form.height} onChange={update('height')} placeholder="Height" aria-invalid={Boolean(errors.height)} />
                  </label>
                </div>
                {errors.width && <p className="field-error">{errors.width}</p>}
              </fieldset>

              <div className="upload-field wide">
                <span className="field-label">Photo of the placement (optional)</span>
                <p className="field-hint">A clear photo of the area helps us see the space. JPG, PNG or HEIC, up to 10 MB.</p>
                <label className="drop-zone">
                  {preview
                    ? <img src={preview} alt="Preview of your placement photo" />
                    : <><ImagePlus size={22} aria-hidden="true" /><span>Choose a photo</span></>}
                  <input type="file" accept="image/*" capture="environment" onChange={pickPhoto(setPlacementPhoto, 'placementPhoto')} />
                </label>
                {placementPhoto && (
                  <button type="button" className="text-button" onClick={() => setPlacementPhoto(null)}>
                    <X size={14} aria-hidden="true" /> Remove photo
                  </button>
                )}
                {errors.placementPhoto && <p className="field-error">{errors.placementPhoto}</p>}
              </div>

              <div className="upload-field wide">
                <span className="field-label">Reference image (optional)</span>
                <label className="reference-picker">
                  <ImagePlus size={16} aria-hidden="true" />
                  {referencePhoto ? referencePhoto.name : 'Add a sketch or a visual reference'}
                  <input type="file" accept="image/*" onChange={pickPhoto(setReferencePhoto, 'referencePhoto')} />
                </label>
                {referencePhoto && (
                  <button type="button" className="text-button" onClick={() => setReferencePhoto(null)}>
                    <X size={14} aria-hidden="true" /> Remove reference
                  </button>
                )}
                {errors.referencePhoto && <p className="field-error">{errors.referencePhoto}</p>}
              </div>
            </div>
          )}

          <Field label={isTattoo ? 'Tell us about your idea' : `What would you like from your ${serviceLabel.toLowerCase()} visit?`} name="details" error={errors.details} wide>
            <textarea name="details" rows="5" value={form.details} onChange={update('details')} placeholder="Subject, meaning, references, anything you have so far" aria-invalid={Boolean(errors.details)} />
          </Field>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={16} aria-hidden="true" /> Send enquiry
            </button>
            <p className="form-note">We open your share sheet or copy the enquiry. You review and send it yourself.</p>
          </div>

          <div id="enquiry-status" aria-live="polite">
            {status.text && (
              <p className={`status status-${status.kind}`} role={status.kind === 'error' ? 'alert' : 'status'}>{status.text}</p>
            )}
          </div>

          {draft && (
            <div className="draft">
              <label htmlFor="draft-text">Your enquiry</label>
              <textarea id="draft-text" readOnly rows="9" value={draft} onFocus={(event) => event.target.select()} />
              <div className="draft-actions">
                <button type="button" className="btn btn-ghost" onClick={copyDraft}><Copy size={15} aria-hidden="true" /> Copy enquiry</button>
                <a className="text-link" href={SITE.instagram.url} target="_blank" rel="noopener noreferrer">
                  Open Instagram <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

function Field({ label, name, error, hint, wide, children }) {
  const describedBy = [hint ? `hint-${name}` : null, error ? `err-${name}` : null].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field ${wide ? 'wide' : ''} ${error ? 'has-error' : ''}`}>
      <label htmlFor={name} className="field-label">{label}</label>
      {React.cloneElement(children, { id: name, 'aria-describedby': describedBy })}
      {hint && <p className="field-hint" id={`hint-${name}`}>{hint}</p>}
      {error && <p className="field-error" id={`err-${name}`}>{error}</p>}
    </div>
  );
}
