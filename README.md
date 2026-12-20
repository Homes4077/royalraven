# Royal Raven Sanctuary website

Tabbed marketing site with a tattoo archive, enquiry form, and two legal pages. Built with React and Vite. Main sections are Home, Tattoo archive, Services, The sanctuary, and Request a visit; tab state is reflected in the URL hash.

## Run locally

```sh
npm install
npm run dev
```

## Build for deployment

```sh
npm run build      # outputs dist/
npm run preview    # serves dist/ locally to check the production build
```

## Deployment details

The canonical and social-preview URLs currently use `https://royalraven-seven.vercel.app`. If a custom domain is connected later, update the URL consistently in `index.html`, `privacy.html`, `terms.html`, `robots.txt`, `sitemap.xml`, and `src/config/site.js`.

Confirm the business details in `src/config/site.js`. Add a WhatsApp number or email there only if they should be shown. Add completed work to the archive (see below), and review the privacy policy and terms with the owner or a qualified lawyer.

## Adding completed work to the archive

The archive reads `public/inspiration.json` at runtime, so you can add work without rebuilding.

1. Copy each photo into `public/inspo/` (JPG, PNG or WebP, ideally 1200 px or wider on the long edge).
2. Add an entry to `public/inspiration.json`:

```json
{
  "items": [
    {
      "id": "rrs-001",
      "title": "Portrait in soft shadow",
      "category": "Portrait",
      "placement": "Forearm",
      "description": "A short note about the piece, kept honest and specific.",
      "alt": "Black and grey portrait on the outer forearm",
      "image": "/inspo/rrs-001.jpg",
      "width": 1200,
      "height": 1500
    }
  ]
}
```

Required: `id` (unique), `title`, `image`. Optional: `category` (defaults to "Other"), `placement`, `description`, `alt`, `width`, `height`. Entries missing a required field are skipped.

Only publish photos the artist is allowed to show. Do not use stock photos.

## Logo and icons

`src/assets/emblem.png` is cropped from the supplied logo at 188 by 142 px. For sharp results at large sizes, replace it with a high-resolution export and regenerate `public/icons/*` and `public/favicon.ico`.

## Enquiries

The enquiry form does not transmit data to a server. It builds the message in the browser and opens the device share sheet, or copies the message if sharing is unavailable. The sanctuary reviews and sends the message. If you later want enquiries to arrive in an inbox automatically, connect a form service and update `src/components/Enquiry.jsx`.
