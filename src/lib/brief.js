import { SERVICES } from '../config/site.js';

export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

const INSTAGRAM_PATTERN = /^@?[a-z0-9._]{2,30}$/i;

export function todayIso() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function validateEnquiry(form, { placementPhoto } = {}) {
  const errors = {};
  const name = form.name.trim();
  const contact = form.contact.trim();
  const details = form.details.trim();

  if (!SERVICES.some((service) => service.key === form.service)) errors.service = 'Choose the service you are interested in.';
  if (name.length < 2) errors.name = 'Add your name so we know who to reply to.';

  const digits = contact.replace(/\D/g, '');
  const isPhone = digits.length >= 9 && /^[+\d\s()-]+$/.test(contact);
  const isHandle = INSTAGRAM_PATTERN.test(contact);
  if (!contact) errors.contact = 'Add a phone number or Instagram handle.';
  else if (!isPhone && !isHandle) errors.contact = 'Use a phone number with at least 9 digits, or an Instagram handle.';

  if (form.date && form.date < todayIso()) errors.date = 'Choose today or a later date.';

  if (details.length < 10) errors.details = 'Tell us a little more, at least a sentence.';

  if (form.service === 'tattoo') {
    if (form.placement.trim().length < 3) errors.placement = 'Say where on your body the tattoo would go.';
    ['width', 'height'].forEach((key) => {
      const value = form[key];
      if (value !== '' && (!Number.isFinite(Number(value)) || Number(value) <= 0)) {
        errors[key] = 'Enter a size greater than zero, or leave it empty.';
      }
    });
  }

  if (placementPhoto && placementPhoto.size > MAX_PHOTO_BYTES) {
    errors.placementPhoto = 'That photo is over 10 MB. Choose a smaller image.';
  }

  return errors;
}

export function buildBriefText(form, { placementPhoto, referencePhoto } = {}) {
  const service = SERVICES.find((item) => item.key === form.service);
  const lines = [
    'Hello Royal Raven Sanctuary, I would like to make an enquiry.',
    '',
    `Service: ${service ? service.title : 'Not specified'}`,
    `Name: ${form.name.trim()}`,
    `Contact: ${form.contact.trim()}`,
  ];
  if (form.date) lines.push(`Preferred day: ${form.date}`);
  if (form.service === 'tattoo') {
    lines.push(`Placement: ${form.placement.trim()}`);
    const size = form.width && form.height ? `${form.width} x ${form.height} cm` : 'To be discussed';
    lines.push(`Approximate size: ${size}`);
    lines.push(`Placement photo: ${placementPhoto ? placementPhoto.name : 'I will send one in the chat'}`);
    lines.push(`Reference image: ${referencePhoto ? referencePhoto.name : 'None'}`);
  }
  lines.push('', 'Details:', form.details.trim());
  return lines.join('\n');
}
