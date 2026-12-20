// Single source of truth for business details shown across the site.
// Update these values before launch. Anything left empty is hidden, never faked.

export const SITE = {
  name: 'Royal Raven Sanctuary',
  shortName: 'Royal Raven',
  // Replace with the live domain before launch (used for canonical links, sitemap, social previews).
  url: 'https://royalraven-seven.vercel.app',
  locality: 'Kimbo, Ruiru, Kenya',
  instagram: {
    handle: 'royalravensanctuary',
    url: 'https://www.instagram.com/royalravensanctuary/',
  },
  // Leave empty to hide the WhatsApp option. Use international digits only, e.g. 2547XXXXXXXX.
  whatsappNumber: '',
  // Leave empty to hide the email option.
  email: '',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Royal+Raven+Sanctuary+Kimbo+Ruiru+Kenya',
  legalUpdated: '18 December 2026',
  tagline: 'A premium space for beauty, relaxation and self‑expression.',
  description:
    'Custom black and grey tattoos, massage, hair and nails at Royal Raven Sanctuary in Kimbo, Ruiru, Kenya. Request a visit and tell us what you have in mind.',
};

export const SERVICES = [
  {
    key: 'tattoo',
    label: 'Tattoo',
    title: 'Custom tattoos',
    summary:
      'Black and grey tattoos drawn around your idea, the place it will sit on your body, and the size you have in mind.',
    tags: ['Black and grey', 'Custom designs'],
    icon: 'PenTool',
  },
  {
    key: 'massage',
    label: 'Massage',
    title: 'Massage',
    summary: 'Massage for relaxation, in a calm space set apart for you to slow down.',
    tags: ['Relaxation', 'By appointment'],
    icon: 'Hand',
  },
  {
    key: 'hair',
    label: 'Hair',
    title: 'Hair',
    summary: 'Hair care and styling for everyday confidence and for the occasions that call for something special.',
    tags: ['Styling', 'By appointment'],
    icon: 'Scissors',
  },
  {
    key: 'nails',
    label: 'Nails',
    title: 'Nails',
    summary: 'Nail care and finishing, from clean everyday looks to more considered designs for special days.',
    tags: ['Care', 'By appointment'],
    icon: 'Sparkles',
  },
];

// Suggested archive categories. The archive also accepts any other category written in inspiration.json.
export const ARCHIVE_CATEGORIES = ['Portrait', 'Blackwork', 'Realism', 'Botanical', 'Lettering', 'Ornamental', 'Fine line'];
