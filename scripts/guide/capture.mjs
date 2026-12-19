/**
 * Screenshots for the Vendor Portal guide (docs/guide). Serves the production build with `vite preview`
 * and answers every /v1 call from sample.mjs: no backend is called and no sign-in is needed.
 * Run: npm run build && node scripts/guide/capture.mjs [--only=V-06a,V-18]
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// shortcut: Playwright is borrowed from admin-panel (browsers already installed there); add a devDependency if admin-panel drops it.
import { chromium } from '../../../admin-panel/node_modules/playwright/index.mjs';

import { SCREENS } from '../../src/config/screens.ts';

import { answer, setFirstSignIn } from './sample.mjs';

const ROOT = new URL('../../', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const OUT = join(ROOT, 'docs', 'guide', 'screenshots');
const PORT = 4175;
const BASE = `http://localhost:${PORT}`;
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const want = (name) => !only || only.some((o) => name.startsWith(o));
const shots = {};
const problems = [];
let signedIn = false;

mkdirSync(OUT, { recursive: true });

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: ROOT, shell: true, stdio: 'ignore' });
const stop = () => server.pid && spawnSync('taskkill', ['/pid', String(server.pid), '/t', '/f'], { stdio: 'ignore' });
process.on('exit', stop);
for (let i = 0; ; i++) {
  if (await fetch(BASE).then((r) => r.ok).catch(() => false)) break;
  if (i > 60) throw new Error('vite preview did not start');
  await new Promise((r) => setTimeout(r, 500));
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-IN' });
// Light theme: it prints better than the dark default.
await context.addInitScript(() => localStorage.setItem('farmx.vendor.theme', '{"mode":"light","sidebarCollapsed":false}'));
await context.route('**/v1/**', (route) => {
  const req = route.request();
  const url = new URL(req.url());
  const reply = (status, body) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  if (!signedIn && url.pathname.endsWith('/session/refresh')) return reply(401, { success: false, error: { code: 'UNAUTHORIZED', message: 'Signed out' } });
  const body = req.postData() && req.headers()['content-type']?.includes('json') ? req.postDataJSON() : undefined;
  const hit = answer(req.method(), url.pathname, Object.fromEntries(url.searchParams), body);
  if (hit === null) {
    problems.push(`no sample answer: ${req.method()} ${url.pathname}`);
    return reply(404, { success: false, error: { code: 'NOT_FOUND', message: 'Not in the sample data' } });
  }
  return reply(200, { success: true, ...hit });
});
const page = await context.newPage();
page.setDefaultTimeout(8000);
let current = '';
page.on('pageerror', (e) => problems.push(`${current}: ${e.message}`));

async function settle() {
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => undefined);
  await page.waitForFunction(() => document.querySelectorAll('.animate-pulse').length === 0, null, { timeout: 5000 }).catch(() => undefined);
  await page.waitForTimeout(700);
}

/** Hides toasts and draws the boxes: red numbers on every panel, or blue letters on the given elements. Returns the panel headings. */
const mark = (panels, letters = {}) =>
  page.evaluate(
    ([panels, letters]) => {
      document.querySelectorAll('.guide-mark').forEach((n) => n.remove());
      const css = document.getElementById('guide-css') ?? document.head.appendChild(document.createElement('style'));
      css.id = 'guide-css';
      css.textContent = '[data-sonner-toaster]{display:none!important}*{animation:none!important;transition:none!important;caret-color:transparent!important}';
      const box = (el, label, color) => {
        const r = el.getBoundingClientRect();
        const d = document.createElement('div');
        d.className = 'guide-mark';
        Object.assign(d.style, {
          position: 'absolute', left: `${r.left + scrollX - 3}px`, top: `${r.top + scrollY - 3}px`, width: `${r.width + 6}px`, height: `${r.height + 6}px`,
          border: `3px solid ${color}`, borderRadius: '10px', zIndex: 2147483646, pointerEvents: 'none',
        });
        const c = document.createElement('span');
        c.textContent = label;
        Object.assign(c.style, {
          position: 'absolute', left: color === '#2563eb' ? '6px' : '-10px', top: color === '#2563eb' ? '4px' : '-12px', minWidth: '28px', height: '28px', padding: '0 6px', borderRadius: '14px', background: color, color: '#fff',
          font: '700 15px/28px Segoe UI,Arial,sans-serif', textAlign: 'center', boxShadow: '0 2px 6px rgba(0,0,0,.35)',
        });
        d.appendChild(c);
        document.body.appendChild(d);
      };
      for (const [label, selector] of Object.entries(letters)) {
        const el = document.querySelector(selector);
        if (el) box(el, label, '#2563eb');
      }
      if (!panels) return [];
      const heads = [...document.querySelectorAll('main h2')].filter((h) => h.offsetParent !== null);
      heads.forEach((h, i) => box(h.closest('header')?.parentElement ?? h, String(i + 1), '#e11d48'));
      return heads.map((h) => h.textContent.trim());
    },
    [panels, letters],
  );

/** One picture. `act` fills or opens something first; `caption` is printed under an extra picture. */
async function shoot(name, route, { panels = true, full = true, act, caption, letters } = {}) {
  if (!want(name)) return;
  current = name;
  try {
    await page.goto(BASE + route);
    await settle();
    if (act) {
      await act();
      await settle();
    }
    const headings = await mark(panels, letters);
    await page.screenshot({ path: join(OUT, `${name}.jpg`), type: 'jpeg', quality: 78, fullPage: full });
    shots[name] = { route, headings, ...(caption && { caption }) };
    console.log(`  ✓ ${name} (${headings.length} parts)`);
  } catch (e) {
    problems.push(`${name}: ${e.message.split('\n')[0]}`);
  }
}
const button = (name) => page.locator('main').getByRole('button', { name }).first();
const click = (name) => () => button(name).click();

// ── Before the sign-in ──
const plain = { panels: false, full: false };
await shoot('C-01', '/sign-in', plain);
await shoot('C-02', '/forgot-password', plain);
await shoot('V-01a', '/apply', { panels: false });
await shoot('V-01b', '/apply/documents?draft=APP1', { panels: false });
await shoot('V-02a', '/apply/status', plain);
await shoot('V-02a--tracker', '/apply/status?t=guide', {
  panels: false,
  caption: 'The tracker after you open the emailed link and type the code.',
  act: async () => {
    await page.fill('#code', '000000');
    await page.getByRole('button', { name: 'Open' }).click();
  },
});
await shoot('V-02b', '/sign-in', {
  ...plain,
  act: async () => {
    await page.locator('input').first().fill('priya@harvestline.example');
    await page.locator('input[type=password]').fill('sample-only');
    await page.locator('button[type=submit]').click();
  },
});

// ── Signed in ──
signedIn = true;
setFirstSignIn(true);
await shoot('V-02b--password', '/first-sign-in', { ...plain, caption: 'Step 2: your own password replaces the temporary one.' });
setFirstSignIn(false);
await shoot('V-02b--guide', '/first-sign-in', { ...plain, caption: 'Step 3: read and accept the Listing Guide.' });

// Taller window: the whole sidebar is in the picture.
await page.setViewportSize({ width: 1440, height: 1220 });
await shoot('C-03', '/', { ...plain, letters: { A: 'aside nav[aria-label="Main"]', B: 'header.sticky' } });
await page.setViewportSize({ width: 1440, height: 900 });
await shoot('C-03--search', '/', {
  ...plain,
  act: async () => {
    await page.keyboard.press('/');
    await page.waitForTimeout(500);
    await page.keyboard.type('broiler');
  },
});
await shoot('C-03--notifications', '/', { ...plain, act: () => page.locator('header.sticky button[aria-label*="otification" i]').first().click() });

const date = (label, days) => page.locator('main').getByLabel(label).first().fill(new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10));
const flash = async () => {
  await page.selectOption('#fs-batch', { index: 1 });
  await date('First day', 3);
  await date('Last day', 9);
};

/** The state each page is shown in (a row opened, a form filled). Pages not listed open as they are. */
const STATE = {
  'V-04a': ['/agreements?id=A2'],
  'V-04b': ['/product-info?upload=UP1'],
  'V-05': ['/catalogue', () => page.getByRole('tab', { name: 'All' }).click()],
  'V-06b': ['/purchasing/po/PO1'],
  'V-07b': ['/consignments/C2'],
  'V-08': ['/inventory?node=N1', async () => {
    await page.selectOption('select[aria-label="Zone"]', { index: 1 });
    await settle();
    await page.locator('button[aria-label$="units"]').first().click();
  }],
  'V-12a': ['/damaged-goods?incident=DM1'],
  'V-23a': ['/liquidation/flash-sale', async () => {
    await flash();
    await page.fill('#fs-pct', '18');
  }],
  'V-23b': ['/liquidation/flash-sale/proposal', async () => {
    await flash();
    await page.fill('#fs-pct', '38');
  }],
  'V-24a': ['/liquidation/combo', async () => {
    await click('Use')();
    await page.fill('#cb-price', '1650');
  }],
  'V-24b': ['/liquidation/bxgy?batch=B1'],
  'V-25a': ['/liquidation/territory-event', click('Eluru')],
  'V-25b': ['/liquidation/year-end', click(/March/)],
  'V-26a': ['/liquidation/day-180?lot=LOT-0412', () => page.getByText('Accept return', { exact: true }).first().click()],
  'V-15': ['/ads/book?booking=BKD'],
  'V-16': ['/ads/book/placement?booking=BKD'],
  'V-17a': ['/ads/book/creative?booking=BKH'],
  'V-17b': ['/ads/book/pay?booking=BKH'],
  'V-18': ['/ads/bookings?booking=BK1'],
  'V-20a': ['/ads/campaigns?campaign=CM1'],
  'V-27': ['/leads?lead=LD2'],
  'V-28a': ['/leads/LD2/call'],
  'V-28b': ['/leads/LD2/order', async () => {
    await page.fill('#ao-qty', '60');
    await button(/Check price/).click();
  }],
};
for (const s of SCREENS.filter((s) => s.audience === 'vendor' && s.route)) {
  const [route, act] = STATE[s.code] ?? [s.route];
  await shoot(s.code, route, { act });
}

// ── Tabs, details and windows of those pages ──
for (const [name, route, caption, act, full = false] of [
  ['V-05--item', '/catalogue?item=V1', 'One item opened: check each fact, then press Verify item.', undefined, true],
  ['V-05--correction', '/catalogue?item=V1', 'The correction window: opened with Correct next to a field.', click('Correct')],
  ['V-04b--fix', '/product-info?upload=UP1', 'The fix window of one row: correct the red fields, then Save and validate.', click('Fix')],
  ['V-06a--quotation', '/purchasing?quotation=Q1', 'A draft quotation opened for editing.', undefined, true],
  ['V-06a--orders', '/purchasing?tab=orders', 'The Purchase orders tab. Click a row to open the order.'],
  ['V-06a--rates', '/purchasing?tab=rates', 'The Rate card tab (read only).'],
  ['V-06b--dispatch', '/purchasing/po/PO-READY', 'The dispatch form: open once every needed paper is uploaded.', async () => {
    await page.fill('#veh', 'AP 39 TX 0000');
    await page.fill('#drv', 'Sample Driver');
    await page.fill('#drvm', '9000000000');
    await page.fill('#log', 'LOG-0001');
  }, true],
  ['V-08--discrepancy', '/inventory', 'Report a discrepancy: opens from the button at the top right.', click(/Report a discrepancy/)],
  ['V-09a--invoice', '/settlements', 'The invoice form, filled with an example.', async () => {
    await page.fill('#inv-no', 'HL/26-27/0190');
    await date('Invoice date', -1);
    await date('Sales from', -8);
    await date('Sales to', -2);
    await page.fill('#inv-units', '46');
    await page.fill('#inv-amt', '81400');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }],
  ['V-10b--expired', '/expiry/unsold?tab=expired', 'The Expired tab.'],
  ['V-19--editor', '/ads/studio?creative=CR1', 'A creative opened in the editor, with its pre-checks and sizes.', undefined, true],
  ['V-19--new', '/ads/studio', 'The New creative window.', click('New creative')],
  ['V-29b--dispute', '/leads/availability', 'The Raise a dispute window.', click('Raise dispute')],
  ['V-12b--schedule', '/reports', 'The New schedule window.', click('New schedule')],
  ['V-14a--invite', '/team', 'The Invite a colleague window.', click('Invite')],
  ['V-14b--edit', '/reps', 'The Availability window of one field executive.', click('Availability')],
])
  await shoot(name, route, { panels: false, full, caption, act });

const index = join(OUT, '..', 'shots.json');
const old = only && existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')) : {};
writeFileSync(index, JSON.stringify({ ...old, ...shots }, null, 2));
console.log(`\nDone: ${Object.keys(shots).length} screenshots in ${OUT}`);
if (problems.length) console.log(`Problems:\n  ${[...new Set(problems)].join('\n  ')}`);
await browser.close();
stop();
process.exit(problems.length ? 1 : 0);
