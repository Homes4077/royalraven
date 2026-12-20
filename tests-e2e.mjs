import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const BASE = 'http://localhost:4173';
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ::  ' + detail : ''}`); };

const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true, defaultViewport: { width: 1440, height: 900 } });

function watch(page, label) {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`http ${r.status()}: ${r.url()}`); });
  return errors;
}

// ---------- 1. Empty archive (real shipped content) ----------
{
  const page = await browser.newPage();
  const errors = watch(page);
  await page.goto(BASE + '/', { waitUntil: 'networkidle0' });
  const title = await page.title();
  check('home title set', /Royal Raven Sanctuary/.test(title), title);
  const h1 = await page.$eval('h1', (e) => e.textContent);
  check('hero headline present', /sanctuary for/i.test(h1), h1);
  const emptyPanel = await page.$eval('.state-kicker', (e) => e.textContent).catch(() => '');
  check('empty archive state shown when no inspiration', /opening soon/i.test(emptyPanel), emptyPanel);
  const fonts = await page.evaluate(() => document.fonts.check('500 40px "Cormorant Garamond"'));
  check('serif font loads locally', fonts === true);
  const fontErrors = errors.filter((e) => /font|fontsource/i.test(e));
  check('no font request errors', fontErrors.length === 0, fontErrors.join(' | '));
  check('no console errors on home (empty archive)', errors.length === 0, errors.join(' | '));
  await page.close();
}

// ---------- 2. Populated archive via intercepted data (test-only) ----------
const sample = {
  items: [
    { id: 't-1', title: 'Portrait study one', category: 'Portrait', placement: 'Upper arm', description: 'Test description one.', image: '/inspo/test-1.jpg', width: 900, height: 1200 },
    { id: 't-2', title: 'Botanical line two', category: 'Botanical', placement: 'Forearm', description: 'Test description two.', image: '/inspo/test-2.jpg', width: 900, height: 700 },
    { id: 't-3', title: 'Lettering three', category: 'Lettering', placement: 'Ribs', description: 'Test description three.', image: '/inspo/test-3.jpg', width: 900, height: 1000 },
    { id: 't-4', title: 'Broken entry without image' , category: 'Other' },
  ],
};
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errors = watch(page);
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const u = new URL(req.url());
    if (u.pathname === '/inspiration.json') return req.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(sample) });
    if (u.pathname.startsWith('/inspo/')) {
      const idx = { 'test-1.jpg': 0, 'test-2.jpg': 1, 'test-3.jpg': 2 }[u.pathname.split('/').pop()] ?? 3;
      return req.respond({ status: 200, contentType: 'image/jpeg', body: fs.readFileSync(`/home/claude/testrig/test${idx}.jpg`) });
    }
    req.continue();
  });
  await page.goto(BASE + '/', { waitUntil: 'networkidle0' });
  await page.click('#tab-tattoos');
  await page.waitForSelector('.pin-grid');
  const cards = await page.$$eval('.pin', (els) => els.length);
  check('archive renders valid entries and skips broken one', cards === 3, `cards=${cards}`);
  const chips = await page.$$eval('.chip', (els) => els.map((e) => e.textContent));
  check('category chips derived from data', ['All', 'Botanical', 'Lettering', 'Portrait'].every((c) => chips.includes(c)), chips.join(','));

  // filter by category
  await page.evaluate(() => [...document.querySelectorAll('.chip')].find((b) => b.textContent === 'Botanical').click());
  await new Promise((r) => setTimeout(r, 150));
  check('filter to Botanical shows 1 card', (await page.$$eval('.pin', (e) => e.length)) === 1);
  await page.evaluate(() => [...document.querySelectorAll('.chip')].find((b) => b.textContent === 'All').click());

  // search
  await page.type('.search-field input', 'lettering');
  await new Promise((r) => setTimeout(r, 120));
  check('search narrows results', (await page.$$eval('.pin', (e) => e.length)) === 1);
  await page.$eval('.search-field input', (el) => { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.evaluate(() => [...document.querySelectorAll('.chip')].find((b) => b.textContent === 'All').click());
  await new Promise((r) => setTimeout(r, 120));

  // save to board, counter updates, persists across reload
  await page.click('.pin .save-button');
  await new Promise((r) => setTimeout(r, 120));
  const count1 = await page.$eval('.board-toggle .count', (e) => e.textContent);
  check('saving updates board counter', count1 === '1', `count=${count1}`);
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.pin-grid');
  const count2 = await page.$eval('.board-toggle .count', (e) => e.textContent);
  check('saved board persists after reload', count2 === '1', `count=${count2}`);
  await page.click('.board-toggle');
  await new Promise((r) => setTimeout(r, 120));
  check('My board filter shows saved item only', (await page.$$eval('.pin', (e) => e.length)) === 1);
  await page.click('.board-toggle'); await new Promise((r) => setTimeout(r, 100));

  // dialog: open, focus, Escape closes and returns focus
  await page.click('.pin .pin-image');
  await page.waitForSelector('.dialog');
  const focusedInDialog = await page.evaluate(() => document.querySelector('.dialog')?.contains(document.activeElement));
  check('dialog moves focus inside on open', focusedInDialog === true);
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 300));
  check('Escape closes dialog', (await page.$('.dialog')) === null);
  const restored = await page.evaluate(() => document.activeElement?.className || '');
  check('focus returns to the triggering card', /pin-image/.test(restored), restored);

  // dialog enquire path prefills form
  await page.click('.pin .pin-image');
  await page.waitForSelector('.dialog');
  await page.evaluate(() => [...document.querySelectorAll('.dialog-actions .btn-primary')][0].click());
  await new Promise((r) => setTimeout(r, 700));
  const prefillNote = await page.$eval('textarea[name="details"]', (e) => e.value);
  check('enquire from piece prefills details with piece title', /Portrait study one/.test(prefillNote), prefillNote.slice(0, 80));
  check('no console errors with populated archive', errors.length === 0, errors.join(' | '));
  await page.close();
}

// ---------- 3. Enquiry validation + submission (clipboard fallback) ----------
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errors = watch(page);
  await page.goto(BASE + '/#enquire', { waitUntil: 'networkidle0' });
  await page.evaluate(() => { document.querySelector('.enquiry-form').requestSubmit(); });
  await new Promise((r) => setTimeout(r, 200));
  const errTexts = await page.$$eval('.field-error', (els) => els.map((e) => e.textContent));
  check('empty submit shows field errors', errTexts.length >= 4, `${errTexts.length} errors`);
  const statusText = await page.$eval('.status', (e) => e.textContent).catch(() => '');
  check('summary error announced', /highlighted fields/i.test(statusText));

  await page.type('input[name="name"]', 'T');
  await page.type('input[name="contact"]', 'bad!!');
  await page.evaluate(() => document.querySelector('.enquiry-form').requestSubmit());
  await new Promise((r) => setTimeout(r, 150));
  const nameErr = await page.$eval('#err-name', (e) => e.textContent).catch(() => '');
  check('short name rejected', /reply to/i.test(nameErr), nameErr);

  // valid tattoo enquiry
  for (const sel of ['input[name="name"]', 'input[name="contact"]']) {
    await page.click(sel);
    await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control');
    await page.keyboard.press('Backspace');
  }
  await page.type('input[name="name"]', 'Amina Wanjiru');
  await page.type('input[name="contact"]', '0712 345 678');
  await page.type('input[name="placement"]', 'Outer right forearm');
  await page.type('input[name="width"]', '12');
  await page.type('input[name="height"]', '8');
  await page.type('textarea[name="details"]', 'A black and grey owl with a crescent moon behind it.');
  await page.evaluate(() => document.querySelector('.enquiry-form').requestSubmit());
  await new Promise((r) => setTimeout(r, 600));
  const draft = await page.$eval('#draft-text', (e) => e.value).catch(() => '');
  if (!draft) console.log('   DEBUG errors:', await page.$$eval('.field-error', (els) => els.map((e) => e.textContent)), 'values:', await page.$$eval('input,textarea', (els) => els.filter(e=>e.name).map((e) => `${e.name}=${e.value}`)));
  check('valid enquiry produces a draft brief', /Service: Custom tattoos/.test(draft) && /Placement: Outer right forearm/.test(draft), draft.split('\n').slice(0, 4).join(' / '));
  check('draft includes size and contact', /12 x 8 cm/.test(draft) && /0712 345 678/.test(draft));
  const outcome = await page.$eval('#enquiry-status', (e) => e.textContent);
  check('success status is announced in a live region', outcome.length > 0, outcome.slice(0, 90));

  // switch to massage: placement/photo fields hidden, validation adjusts
  await page.evaluate(() => [...document.querySelectorAll('.segmented label')].find((l) => /Massage/.test(l.textContent)).click());
  await new Promise((r) => setTimeout(r, 150));
  const placementVisible = await page.$('input[name="placement"]');
  check('massage hides tattoo-only fields', placementVisible === null);

  // past date rejected
  await page.evaluate(() => {
    const d = document.querySelector('input[name="date"]');
    d.removeAttribute('min');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(d, '2020-01-01');
    d.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.evaluate(() => document.querySelector('.enquiry-form').requestSubmit());
  await new Promise((r) => setTimeout(r, 150));
  const anyError = await page.$$eval('.field-error', (els) => els.map((e) => e.textContent));
  check('past date produces an error', anyError.some((t) => /today or a later date/i.test(t)), anyError.join(' | '));
  check('no console errors in enquiry flow', errors.length === 0, errors.join(' | '));
  await page.close();
}

// ---------- 4. Services enquire routing ----------
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errors = watch(page);
  await page.goto(BASE + '/', { waitUntil: 'networkidle0' });
  await page.click('#tab-services');
  await page.evaluate(() => [...document.querySelectorAll('.service-action')][2].click());
  await new Promise((r) => setTimeout(r, 900));
  const selected = await page.$eval('.segmented label.is-selected', (e) => e.textContent);
  check('service "Enquire" preselects the matching service', /Hair/.test(selected), selected);
  const hash = await page.evaluate(() => location.hash);
  check('service enquire updates hash to #booking', hash === '#booking', hash);
  check('no console errors in services routing', errors.length === 0, errors.join(' | '));
  await page.close();
}

// ---------- 5. Navigation, mobile menu, overflow at breakpoints ----------
const widths = [390, 820, 1440];
for (const w of widths) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: 844 });
  const errors = watch(page);
  await page.goto(BASE + '/', { waitUntil: 'networkidle0' });
  if (w > 860) {
    await page.click('#tab-services');
    const activePanel = await page.$eval('#panel-services', (e) => !e.hidden && e.classList.contains('is-active'));
    check(`tab navigation activates Services at ${w}px`, activePanel === true);
    await page.click('#tab-home');
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`no horizontal overflow at ${w}px`, overflow <= 0, `overflow=${overflow}`);
  if (w === 390) {
    const toggleVisible = await page.$eval('.menu-toggle', (e) => getComputedStyle(e).display !== 'none');
    check('mobile menu toggle visible at 390px', toggleVisible);
    await page.click('.menu-toggle');
    await new Promise((r) => setTimeout(r, 200));
    const expanded = await page.$eval('.menu-toggle', (e) => e.getAttribute('aria-expanded'));
    check('menu toggle aria-expanded=true when open', expanded === 'true');
    const panelShown = await page.$eval('#mobile-nav', (e) => getComputedStyle(e).display !== 'none');
    check('mobile panel opens', panelShown);
    await page.screenshot({ path: '/home/claude/shots/m-menu.png' });
    await page.click('.mobile-panel .mobile-tab:nth-child(2)');
    await new Promise((r) => setTimeout(r, 300));
    const closed = await page.$eval('.menu-toggle', (e) => e.getAttribute('aria-expanded'));
    check('choosing a link closes the mobile menu', closed === 'false');
  } else {
    const navVisible = await page.$eval('.site-nav', (e) => getComputedStyle(e).display !== 'none');
    check(`desktop nav visible at ${w}px`, navVisible === (w > 860));
  }
  check(`no console errors at ${w}px`, errors.length === 0, errors.join(' | '));
  await page.screenshot({ path: `/home/claude/shots/home-${w}-full.png`, fullPage: true });
  await page.close();
}

// ---------- 6. Legal pages ----------
for (const path of ['/privacy.html', '/terms.html']) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  const errors = watch(page);
  const resp = await page.goto(BASE + path, { waitUntil: 'networkidle0' });
  check(`${path} loads`, resp.status() === 200);
  const h1 = await page.$eval('h1', (e) => e.textContent);
  check(`${path} has an h1`, h1.length > 3, h1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`${path} no horizontal overflow on phone`, overflow <= 0, `overflow=${overflow}`);
  check(`${path} no console errors`, errors.length === 0, errors.join(' | '));
  await page.screenshot({ path: `/home/claude/shots/legal-${path.replace(/\W/g,'')}.png`, fullPage: false });
  await page.close();
}

// ---------- 7. Accessibility (axe) on home at desktop and phone ----------
for (const w of [1440, 390]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: 900 });
  await page.goto(BASE + '/', { waitUntil: 'networkidle0' });
  await page.addScriptTag({ path: '/home/claude/testrig/node_modules/axe-core/axe.min.js' });
  const res = await page.evaluate(async () => {
    const r = await window.axe.run(document, { resultTypes: ['violations'] });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help, sample: v.nodes[0]?.target?.join(' ') }));
  });
  check(`axe: no violations at ${w}px`, res.length === 0, res.map((v) => `${v.id}(${v.impact},${v.n})@${v.sample}`).join(' | '));
  await page.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
fs.writeFileSync('/home/claude/testrig/results.json', JSON.stringify(results, null, 2));
