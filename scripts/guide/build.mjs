/**
 * Builds docs/guide/FarmX-Vendor-Portal-Guide.pdf from screens.ts + content.mjs + the screenshots of
 * capture.mjs. Every section starts on a new page; the contents page gets real page numbers by printing
 * each section once on its own and counting its pages.
 * Run: node scripts/guide/build.mjs
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { chromium } from '../../../admin-panel/node_modules/playwright/index.mjs';

import { SCREENS } from '../../src/config/screens.ts';

import { CHAPTERS, GLOSSARY, PART_FIX, REACH, ROLES, TEXT } from './content.mjs';

const ROOT = new URL('../../', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const OUT = join(ROOT, 'docs', 'guide');
const SHOTS = join(OUT, 'screenshots');
const PDF = join(OUT, 'FarmX-Vendor-Portal-Guide.pdf');
const HTML = join(OUT, 'guide.html');
const shots = existsSync(join(OUT, 'shots.json')) ? JSON.parse(readFileSync(join(OUT, 'shots.json'), 'utf8')) : {};
const screen = (code) => SCREENS.find((s) => s.code === code);
const ROLE_NAME = Object.fromEntries(ROLES.map(([k, n]) => [k, n]));
/** Screen width in the PDF (A4 minus margins) and the tallest slice of a screenshot per page part. */
const WIDTH_MM = 180;
const SLICE_PX = 1500;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const num = (k, cls = 'n') => `<span class="${cls}">${k}</span>`;
const ul = (items) => (items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '');
const ol = (items) => `<ol>${items.map((i) => `<li>${i}</li>`).join('')}</ol>`;
const human = (s) => esc(s.replace(/\s*->\s*/g, ' → ').replace(/\s*-\s*>\s*/g, ' → '));
/** Rules in screens.ts written for developers, not vendors. */
const DEV_RULE = /documented|endpoint|Future|instruction|Auto-approve|Draft autosave|Count source/i;

/** Width and height of a JPEG (SOF marker). */
function jpegSize(buf) {
  for (let i = 2; i < buf.length; ) {
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}

/** A screenshot, cut into page-high slices when tall (CSS crop, the file stays one image). */
function figure(name, caption) {
  const file = join(SHOTS, `${name}.jpg`);
  if (!existsSync(file)) return `<div class="noshot">Screenshot not available for this screen (no data or not reachable when the guide was made).</div>`;
  const size = jpegSize(readFileSync(file));
  const src = pathToFileURL(file).href;
  if (!size || size.h <= SLICE_PX * 1.15)
    return `<figure><img src="${src}"><figcaption>${esc(caption)}</figcaption></figure>`;
  const mmPerPx = WIDTH_MM / size.w;
  const parts = Math.ceil(size.h / SLICE_PX);
  const slices = Array.from({ length: parts }, (_, i) => {
    const h = Math.min(SLICE_PX, size.h - i * SLICE_PX) * mmPerPx;
    return `<figure class="slice"><div style="height:${h.toFixed(1)}mm"><img style="width:${WIDTH_MM}mm;margin-top:-${(i * SLICE_PX * mmPerPx).toFixed(1)}mm" src="${src}"></div><figcaption>${esc(caption)} (part ${i + 1} of ${parts})</figcaption></figure>`;
  });
  return slices.join('');
}

function partsHtml(s) {
  const heads = shots[s.code]?.headings ?? [];
  const used = new Set();
  const rows = heads.map((h, i) => {
    const def = s.sections.find((x) => !used.has(x) && x.title.toLowerCase() === h.toLowerCase());
    if (def) used.add(def);
    return partRow(num(i + 1), h, def, s.code);
  });
  const rest = s.sections.filter((x) => !used.has(x) && x.kind !== 'shell');
  const restRows = rest.map((x) => partRow('•', x.title, x, s.code));
  if (rows.length === 0 && restRows.length === 0) return '';
  return `<h3>Parts of this screen</h3>
${rows.length ? '<p>The numbers match the red boxes in the picture.</p>' : ''}
<table class="parts"><tr><th></th><th>Part</th><th>What it shows and how it behaves</th></tr>${rows.join('')}${
    restRows.length ? `<tr><td colspan="3" class="sub">${rows.length ? 'Also on this screen when it applies (not in the picture):' : 'Parts of this screen:'}</td></tr>${restRows.join('')}` : ''
  }</table>`;
}

function partRow(n, title, raw, code) {
  const fix = raw ? PART_FIX[`${code}::${raw.title}`] : undefined;
  const def = raw && { ...raw, ...fix };
  if (fix?.title) title = fix.title;
  const bits = [];
  if (def?.shows) bits.push(human(def.shows));
  if (def?.filters) bits.push(`<i>Filters:</i> ${human(def.filters)}`);
  if (def?.rules && !DEV_RULE.test(def.rules)) bits.push(`<i>Rule:</i> ${human(def.rules)}`);
  return `<tr><td>${n}</td><td><b>${esc(title)}</b></td><td>${bits.join('<br>') || '—'}</td></tr>`;
}

function linksHtml(t) {
  if (!t?.links?.length) return '';
  const rows = t.links.map(([where, what]) => `<tr><td><b>${esc(where)}</b></td><td>${md(what)}</td></tr>`);
  return `<h3>Linked with FarmX (admin panel and warehouse)</h3><table class="links"><tr><th>FarmX page</th><th>What FarmX does there</th></tr>${rows.join('')}</table>`;
}

function who(s) {
  if (s.audience === 'public') return 'Anyone: no account needed.';
  if (s.audience === 'signed-in') return 'Every new user, once.';
  return s.roles.map((r) => `<b>${esc(ROLE_NAME[r])}</b>`).join(', ');
}

function screenHtml(code, crumb, where) {
  const s = screen(code);
  const t = TEXT[code] ?? {};
  const steps = Object.entries(t.steps ?? {}).map(([title, st]) => `<h3>${esc(title)}</h3>${ol(st.map(md))}`);
  const extra = Object.keys(shots)
    .filter((k) => k.startsWith(`${code}--`))
    .map((k) => figure(k, `${s.title}: ${k.split('--')[1]}`));
  return `<div class="crumb">${crumb}</div><h2>${esc(s.title)}</h2>
<table class="meta"><tr><td>What it is for</td><td>${md(t.purpose ?? '')}</td></tr>
<tr><td>Who can use it</td><td>${who(s)}</td></tr>
${where ? `<tr><td>Where to find it</td><td>${md(where)}</td></tr>` : ''}
${s.route && !s.route.includes(':') ? `<tr><td>Address</td><td><span class="key">${esc(s.route)}</span></td></tr>` : ''}</table>
${figure(code, s.title)}
${partsHtml(s)}
${steps.length ? `<h2 class="small">How to use it</h2>${steps.join('')}` : ''}
${extra.join('')}
${(t.tips ?? []).map((x) => `<div class="tip">${md(x)}</div>`).join('')}
${(t.warns ?? []).map((x) => `<div class="warn">${md(x)}</div>`).join('')}
${linksHtml(t)}`;
}

// ── Sections ──
const sections = [];
const add = (id, title, level, html) => sections.push({ id, title, level, html });
const pageOf = (id) => `<span data-pageof="${id}">000</span>`;

add(
  'about',
  'About this guide',
  1,
  `<h1>About this guide</h1>
<p>This guide explains the <b>FarmX Vendor Portal</b>: the website where companies that supply FarmX manage their catalogue, purchase orders, stock in FarmX warehouses, payments, ads, clearance offers and sales leads.</p>
<h3>Who it is for</h3>${ul([
    '<b>Vendor Administrators</b>: read all of it.',
    '<b>Marketing</b> users: Getting started, then Book Ad Slot and Creative Studio.',
    '<b>Viewers</b>: Getting started, then Live inventory.',
    '<b>Field reps</b>: Getting started, then Leads.',
  ])}
<h3>How to read the pictures</h3>${ul([
    `${num(1)} <b>Red numbered boxes</b> mark the parts of a screen. The table under each picture explains each number.`,
    `${num('A', 'n blue')} <b>Blue letters</b> mark the sidebar and the top bar.`,
    'Pictures come from the live portal of a real vendor account. Email addresses, phone numbers, PAN and GSTIN are partly hidden (•••). Your numbers will differ.',
    'An empty list in a picture only means that account had no data of that kind yet.',
  ])}
<h3>How each screen is explained</h3>${ul([
    '<b>What it is for</b>, <b>who can use it</b> and <b>where to find it</b>.',
    '<b>Parts of this screen</b>: what every box shows, its filters and rules.',
    '<b>How to use it</b>: step by step, including what to type in each form.',
    '<b>Linked with FarmX</b>: the page in the FarmX admin panel or warehouse where staff see or act on the same thing, so you know who handles what next.',
  ])}
<div class="tip">Words like SOR, GRN, ASN and ladder are explained in the Glossary on page ${pageOf('glossary')}.</div>`,
);

const FLOW = [
  ['Apply and upload documents', 'Apply page (no account)', 'Marketplace › Vendors › Applications: review, KYC, registry checks, approve', 'Company set up; first Vendor Administrator invited'],
  ['Sign in the first time', 'Accept invite / First sign-in', '—', 'Your password, 2-step code, Listing Guide accepted'],
  ['Accept the agreement', 'Account › Agreements', 'Marketplace › Vendors › Agreements: send, countersign', 'Active agreement and locked rate card'],
  ['Send product information', 'Account › Product information', 'Marketplace › Vendors › Product Info: approve rows; Products: create pages and prices', 'Items ready for your check'],
  ['Check the catalogue', 'Catalogue check', 'Marketplace › Vendors › Catalogue corrections / Catalogue checks', 'Items live in the farmer app'],
  ['Quote and get a PO', 'Purchase orders', 'Buying › Purchase Orders › Vendor Price Quotes, Waiting Approval', 'Approved purchase order'],
  ['Upload papers and dispatch', 'Purchase orders › PO detail', 'Warehouse › Gate Entry (shipping notice, papers); Buying › Receiving & Bills › Receiving', 'Goods received (GRN) → consignment'],
  ['Watch stock and expiry', 'Consignments, Live inventory, Expiry, Damaged goods', 'Stock › Batches & Expiry; Marketplace › Vendors › Damage incidents', 'Stock sold first-expiry-first; damage decided'],
  ['Get paid', 'Settlements', 'Money › Vendor Payouts: payout runs, invoices, deductions', 'Money in your bank, monthly statement'],
  ['Grow sales', 'Book Ad Slot, Liquidation, Leads', 'Engagement › Ads › Review Queue; Marketplace › Vendors › Liquidation; Sales Calls & Quotes › Lead Desk', 'Ads live, clearance offers live, leads converted'],
];
add(
  'flow',
  'How working with FarmX flows',
  1,
  `<h1>How working with FarmX flows</h1>
<p>From application to payment, each step has a screen for you in the Vendor Portal and a page for FarmX staff in the admin panel (the warehouse team uses the Warehouse, Stock and Buying parts of it). You act; FarmX checks or approves; you get a notification (bell) and the next step opens.</p>
<table class="flow"><tr><th>#</th><th>Step</th><th>You (Vendor Portal)</th><th>FarmX (admin panel / warehouse)</th><th>Result</th></tr>${FLOW.map(
    (r, i) => `<tr><td>${num(i + 1)}</td><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`,
  ).join('')}</table>
<div class="tip">FarmX staff approve by hand everywhere: nothing you send is approved automatically. The person who enters a check is never the one who approves it.</div>`,
);

const roleRows = CHAPTERS.map((c) => {
  const s = screen(c.screens[0]);
  return `<tr><td>${esc(c.group === 'Main menu' ? '' : c.group + ' › ')}${esc(c.label)}</td>${ROLES.map(([k]) => `<td class="c">${s.roles.includes(k) ? '✔' : ''}</td>`).join('')}</tr>`;
});
add(
  'roles',
  'Roles: who sees what',
  1,
  `<h1>Roles: who sees what</h1>
<p>Every user has one of four fixed roles. The sidebar shows only what the role may open. A Vendor Administrator gives roles in <b>Team & roles</b>.</p>
<table class="links"><tr><th>Role</th><th>For</th></tr>${ROLES.map(([, n, d]) => `<tr><td><b>${esc(n)}</b></td><td>${esc(d)}</td></tr>`).join('')}</table>
<h3>Access by sidebar item</h3>
<table class="parts"><tr><th>Sidebar item</th>${ROLES.map(([, n]) => `<th class="c">${esc(n)}</th>`).join('')}</tr>${roleRows.join('')}</table>`,
);

// Getting started
add('start', 'Part 1. Getting started', 1, `<div class="part">Part 1</div><h1>Getting started</h1><p>Signing in, the first sign-in, and the parts every screen shares.</p>`);
add('C-01', 'Sign in', 2, screenHtml('C-01', 'Getting started', 'Open the portal address. You land here when signed out.'));
add('C-02', 'Forgot / reset password', 2, screenHtml('C-02', 'Getting started', 'Sign-in page › **Forgot password?**'));
add('V-02b', 'First sign-in & 2-step setup', 2, screenHtml('V-02b', 'Getting started', 'Opens by itself the first time you sign in, or from the invite email.'));
add(
  'C-03',
  'The screen layout: sidebar and top bar',
  2,
  `<div class="crumb">Getting started</div><h2>The screen layout: sidebar and top bar</h2>
<p>${md(TEXT['C-03'].purpose)}</p>
${figure('C-03', 'A: sidebar menu. B: top bar.')}
<h3>The sidebar (A)</h3>${ul([
    '<b>Main menu</b>: Home, Catalogue check, Purchase orders, Consignments, Live inventory, Settlements, Expiry, Demand.',
    '<b>Grow</b>: Book Ad Slot, Creative Studio, Liquidation, Leads.',
    '<b>Account</b>: Reports, Licences, Agreements, Product information, Damaged goods, Scorecard, Team & roles, Rep availability.',
    'The arrow button at the top folds the sidebar to icons. On a phone, the menu opens from the ☰ button.',
  ])}
<h3>The top bar (B)</h3>${ol(TEXT['C-03'].steps['Use the top bar'].map(md))}
${figure('C-03--search', 'Search: type a number or a name.')}
${figure('C-03--notifications', 'Notifications from FarmX.')}
${TEXT['C-03'].tips.map((x) => `<div class="tip">${md(x)}</div>`).join('')}`,
);

// Onboarding
add('onb', 'Part 2. Becoming a FarmX vendor', 1, `<div class="part">Part 2</div><h1>Becoming a FarmX vendor</h1><p>Public pages for a company that is not yet a vendor. No account is needed.</p>`);
for (const [code, where] of [
  ['V-01a', 'Sign-in page › **Apply to sell on FarmX**, or the link from FarmX.'],
  ['V-01b', 'Step 5 of the application.'],
  ['V-02a', 'The link in your email, or **Track application** at the top of the Apply page.'],
])
  add(code, screen(code).title, 2, screenHtml(code, 'Becoming a vendor', where));

// Sidebar chapters
let part = 3;
for (const g of ['Main menu', 'Grow', 'Account']) {
  const chs = CHAPTERS.filter((c) => c.group === g);
  const id = `g-${g}`;
  add(
    id,
    `Part ${part}. Sidebar: ${g}`,
    1,
    `<div class="part">Part ${part}</div><h1>Sidebar: ${esc(g)}</h1><p>Each sidebar item, with the tabs and pages it opens:</p>${ul(
      chs.map((c) => `<b>${esc(c.label)}</b>: ${c.screens.map((code) => `${esc(screen(code).title)} (page ${pageOf(code)})`).join(', ')}`),
    )}`,
  );
  for (const c of chs)
    for (const [i, code] of c.screens.entries()) {
      const where =
        REACH[code] ??
        (i === 0 ? `Sidebar${g === 'Main menu' ? '' : ` › ${g}`} › **${c.label}**.` : '');
      add(code, screen(code).title, 2, screenHtml(code, `Sidebar › ${g === 'Main menu' ? '' : `${esc(g)} › `}${esc(c.label)}`, where));
    }
  part++;
}

// Cross-platform map
const mapRows = [];
for (const c of CHAPTERS)
  for (const code of c.screens)
    for (const [where, what] of TEXT[code]?.links ?? [])
      mapRows.push(`<tr><td><b>${esc(screen(code).title)}</b></td><td>${esc(where.replace(/^Admin › /, ''))}</td><td>${md(what)}</td></tr>`);
add(
  'map',
  `Part ${part}. Vendor screens and FarmX pages (admin and warehouse)`,
  1,
  `<div class="part">Part ${part}</div><h1>Vendor screens and FarmX pages</h1>
<p>What you do in the Vendor Portal is seen and acted on by FarmX staff in the <b>FarmX admin panel</b>. The warehouse team works in the <b>Warehouse</b>, <b>Stock</b> and <b>Buying</b> parts of it; finance in <b>Money</b>; the ads team in <b>Engagement › Ads</b>; the sales desk in <b>Marketplace › Sales Calls & Quotes</b>. You do not need access to the admin panel: this table only tells you who handles your item next.</p>
<table class="links map"><tr><th>Your screen</th><th>FarmX admin page</th><th>What FarmX does there</th></tr>${mapRows.join('')}</table>`,
);
part++;

add(
  'field',
  `Part ${part}. Field rep app (Android)`,
  1,
  `<div class="part">Part ${part}</div><h1>Field rep app (Android)</h1>
<p>Field reps also have an Android app (not part of this website) with: a <b>lead inbox</b> (availability toggle, New / Today / Follow-ups, Acknowledge), the <b>lead card</b> with Call / WhatsApp through FarmX, the <b>in-call</b> screen (timer, recording-with-consent, locked price tiers, notes and a required disposition), and <b>assisted order</b> with the customer OTP. It works offline with a cached list. Everything a rep does there shows in the portal's <b>Leads</b> screens.</p>`,
);
part++;

add(
  'help',
  `Part ${part}. Help: messages and common questions`,
  1,
  `<div class="part">Part ${part}</div><h1>Help: messages and common questions</h1>
<h3>Messages you may see</h3>
<table class="links"><tr><th>Message or sign</th><th>What it means and what to do</th></tr>${[
    ['A screen or menu item is missing', 'Your role cannot open it. Ask your Vendor Administrator (Team & roles).'],
    ['"You do not have permission" on Ads', 'Your company is not linked as an advertiser yet. Ask FarmX (Marketplace › Vendors › Unlinked advertisers).'],
    ['Signed out suddenly', 'Your session ended (time-out or signed in elsewhere). Sign in again; unsaved form entries are lost.'],
    ['Yellow banner "node degraded"', 'That warehouse has a problem; FarmX uses the back-up node shown.'],
    ['A button is greyed out', 'Something must happen first (for example, all papers uploaded, all checks passed). Hover to see why.'],
    ['Licence expired banner', 'Renew in Account › Licences. Listings, ads and new POs for that category are paused until FarmX verifies the renewal.'],
    ['"Not enough data" on Demand', 'There is less than a year of sales history; the forecast shows once there is enough.'],
    ['A cell shows "—" or is hidden', 'No data yet, or the group is too small to show (fewer than 25 farms) for farmer privacy.'],
  ].map(([a, b]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join('')}</table>
<h3>Common questions</h3>${ul([
    '<b>Can I change a selling price?</b> No. FarmX sets every price. Your agreed purchase rates are in the rate card.',
    '<b>Can I change stock numbers?</b> No. Report a discrepancy in Live inventory; FarmX counts and fixes it.',
    '<b>When do I get paid?</b> In daily payout runs for settled sales, after deductions and TDS/TCS, once your tax invoice matches. See Settlements.',
    '<b>Who approves my offers and ads?</b> FarmX staff, by hand: Category Manager for clearance offers, the ads team for bookings and creatives.',
    '<b>How do I add a colleague?</b> A Vendor Administrator invites them in Team & roles.',
    '<b>I lost my phone with the 2-step app.</b> Use the SMS code at sign-in, or ask your Vendor Administrator / FarmX to reset your 2-step setup.',
  ])}`,
);

add(
  'glossary',
  'Glossary',
  1,
  `<h1>Glossary</h1><table class="links">${GLOSSARY.map(([a, b]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join('')}</table>`,
);

// ── HTML → PDF ──
// No border-radius except the number circles: Chrome prints each rounded box as a large drawing.
const CSS = `
body{font:11.5pt/1.5 'Segoe UI',system-ui,Arial,sans-serif;color:#1f2937;margin:0}
section.s{break-before:page}
h1{font-size:24pt;color:#14532d;margin:0 0 5mm}
h2{font-size:19pt;color:#14532d;margin:1mm 0 3mm}
h2.small{font-size:15pt;margin-top:6mm;border-top:2px solid #bbf7d0;padding-top:3mm}
h3{font-size:13pt;margin:5mm 0 1.5mm;break-after:avoid}
p{margin:1.5mm 0 2.5mm}
.crumb{color:#6b7280;font-size:10pt}
.part{color:#16a34a;font-size:14pt;font-weight:700;margin-top:55mm}
.key{color:#374151;font-family:Consolas,monospace;font-size:10pt;background:#f3f4f6;padding:0 1.5mm}
figure{margin:3mm 0 4mm;break-inside:avoid;text-align:center}
figure img{max-width:100%;max-height:205mm;border:1px solid #d1d5db}
figure.slice div{overflow:hidden;border:1px solid #d1d5db;width:${WIDTH_MM}mm;margin:0 auto}
figure.slice img{border:0;max-height:none;max-width:none;display:block}
figcaption{font-size:9.5pt;color:#6b7280;margin-top:1mm}
.n{display:inline-block;min-width:1.55em;height:1.55em;line-height:1.55em;border-radius:50%;background:#e11d48;color:#fff;font-weight:700;font-size:.78em;text-align:center}
.n.blue{background:#2563eb}
.noshot{background:#f9fafb;border:1px dashed #9ca3af;color:#4b5563;padding:4mm;text-align:center;font-size:10pt;margin:3mm 0 4mm}
.warn,.tip{padding:2mm 4mm;margin:2.5mm 0;break-inside:avoid}
.warn{background:#fee2e2;border-left:5px solid #dc2626}
.tip{background:#ecfdf5;border-left:5px solid #16a34a}
table{border-collapse:collapse;width:100%;font-size:10pt;margin:2mm 0 4mm}
th,td{border:1px solid #d1d5db;padding:1.4mm 2.2mm;text-align:left;vertical-align:top}
th{background:#f0fdf4;color:#14532d}
tr{break-inside:avoid}
td.c,th.c{text-align:center}
td.sub{background:#f9fafb;color:#4b5563;font-style:italic}
table.meta td:first-child{width:34mm;background:#f0fdf4;font-weight:600;color:#14532d}
table.parts td:first-child{width:9mm;text-align:center}
table.parts td:nth-child(2){width:48mm}
table.links td:first-child{width:62mm}
table.map td:first-child{width:40mm}table.map td:nth-child(2){width:58mm}
table.flow td:first-child{width:8mm;text-align:center}
ol,ul{padding-left:6.5mm;margin:1mm 0 2mm}li{margin:.8mm 0}
.toc a{color:inherit;text-decoration:none;display:flex;gap:2mm}
.toc .dots{flex:1;border-bottom:1px dotted #9ca3af;margin-bottom:1.3mm}
.toc .l1{font-weight:700;margin-top:2.5mm;font-size:11pt}
.toc .l2{padding-left:6mm;font-size:9.5pt}
.cover{text-align:center;padding-top:50mm}
.cover h1{font-size:34pt}
.cover .band{background:#14532d;color:#fff;padding:6mm;margin:10mm 0}
`;
const PDF_OPTIONS = {
  format: 'A4',
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate:
    '<div style="width:100%;text-align:center;font:8.5px Segoe UI,Arial,sans-serif;color:#6b7280">FarmX Vendor Portal · User guide · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
  margin: { top: '14mm', bottom: '15mm', left: '15mm', right: '15mm' },
};

const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const cover = `<section class="s cover" id="s-cover"><h1>FarmX Vendor Portal</h1><div class="band"><div style="font-size:20pt;font-weight:700">User guide for vendors</div><div>Every sidebar item, tab and form, step by step, with the matching FarmX admin and warehouse pages</div></div><p>Version of ${today}. Pictures from the live portal.</p><p style="color:#6b7280;font-size:10pt">Personal details in the pictures are partly hidden. FarmX never asks for your password or 2-step codes.</p></section>`;
const toc = `<section class="s toc" id="s-toc"><h1>Contents</h1>${sections
  .map((s) => `<a class="l${s.level}" href="#s-${s.id}"><span>${esc(s.title)}</span><span class="dots"></span><span data-pageof="${s.id}">000</span></a>`)
  .join('')}</section>`;
const body = sections.map((s) => `<section class="s" id="s-${s.id}">${s.html}</section>`).join('\n');
writeFileSync(HTML, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>FarmX Vendor Portal Guide</title><style>${CSS}</style></head><body>${cover}${toc}${body}</body></html>`);

const countPages = (pdf) => (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(HTML).href);
await page.waitForLoadState('load');
await page.emulateMedia({ media: 'print' });
const show = (id) =>
  page.evaluate((only) => {
    for (const s of document.querySelectorAll('section.s')) s.style.display = only === null || s.id === `s-${only}` ? '' : 'none';
  }, id);
const start = {};
let next = 1;
for (const id of ['cover', 'toc', ...sections.map((s) => s.id)]) {
  await show(id);
  start[id] = next;
  next += countPages(await page.pdf(PDF_OPTIONS));
}
await show(null);
await page.evaluate((pages) => {
  for (const el of document.querySelectorAll('[data-pageof]')) el.textContent = String(pages[el.getAttribute('data-pageof')] ?? '?');
}, start);
const pdf = await page.pdf({ ...PDF_OPTIONS, path: PDF, outline: true, tagged: true });
const total = countPages(pdf);
if (total !== next - 1) console.warn(`Warning: PDF has ${total} pages, contents expect ${next - 1}.`);
const missing = SCREENS.filter((s) => s.audience !== 'field-app' && s.code !== 'V-02b' && !existsSync(join(SHOTS, `${s.code}.jpg`))).map((s) => s.code);
console.log(`Wrote ${PDF} (${total} pages, ${(pdf.length / 1e6).toFixed(1)} MB). No screenshot: ${missing.join(', ') || 'none'}`);
await browser.close();
