#!/usr/bin/env node
// Morpheus page checker.
// Usage: node check.mjs <index.html | http(s)://url> [--out shots] [--before shots/before]
// Saves desktop and phone screenshots and prints FAIL / WARN lines. Exits 1 if anything FAILs.

import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const target = args.find((a, i) => !a.startsWith('--') && !['--out', '--before'].includes(args[i - 1])) ?? 'index.html';
const outDir = option('--out') ?? 'shots';
const beforeDir = option('--before');

async function loadPlaywright() {
  const tries = [process.env.PLAYWRIGHT_MODULE, 'playwright', 'playwright-core'].filter(Boolean);
  const req = createRequire(resolve('package.json'));
  for (const name of tries) {
    try { return await import(name); } catch {}
    try { return await import(pathToFileURL(req.resolve(name)).href); } catch {}
  }
  console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

const { chromium } = await loadPlaywright();
let browser;
try { browser = await chromium.launch(); }
catch { browser = await chromium.launch({ channel: 'chrome' }).catch((e) => { console.error(`Could not start a browser: ${e.message.split('\n')[0]}\nRun: npx playwright install chromium`); process.exit(2); }); }

const url = /^https?:/.test(target) ? target : pathToFileURL(resolve(target)).href;
if (!/^https?:/.test(target) && !existsSync(resolve(target))) { console.error(`No such file: ${target}`); process.exit(2); }
mkdirSync(outDir, { recursive: true });

const viewports = [['desktop', 1440, 900], ['phone', 390, 844]];
const results = [];
const motion = await auditMotion(browser);

for (const [name, width, height] of viewports) {
  const page = await browser.newPage({ bypassCSP: true, viewport: { width, height }, deviceScaleFactor: 1 });
  await page.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    try {
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    } catch {}
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('requestfailed', (r) => { if (/image|font|stylesheet|script/.test(r.resourceType())) errors.push(`failed to load ${r.url().slice(0, 120)}`); });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForLoadState('load', { timeout: 20000 }).catch(() => errors.push('page still loading after 20 s (slow image or font?)'));
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${outDir}/${name}-first-screen.png` });

  const fold = await page.evaluate(auditFirstScreen);
  const vitals = await page.evaluate(() => ({ lcp: window.__lcp, cls: window.__cls }));
  if (vitals.lcp > 2500) fold.push(['WARN', `Largest paint at ${(vitals.lcp / 1000).toFixed(1)} s on this connection (aim for under 2.5 s): check the hero image is about 1600px wide, compressed and not lazy`]);
  if (vitals.cls > 0.25) fold.push(['FAIL', `Layout shift ${vitals.cls.toFixed(2)} (aim for under 0.1): give images and fonts reserved space`]);
  else if (vitals.cls > 0.1) fold.push(['WARN', `Layout shift ${vitals.cls.toFixed(2)} (aim for under 0.1)`]);

  // Scroll through so lazy images and scroll reveals run, then audit the whole page.
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += height * 0.7) { await page.mouse.wheel(0, height * 0.7); await page.waitForTimeout(120); }
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${outDir}/${name}-full.png`, fullPage: true });
  // Bundled scripts count too: real projects keep their code in separate files.
  await page.evaluate(async () => {
    const own = [...document.scripts].filter((x) => x.src && new URL(x.src).origin === location.origin).map((x) => x.src);
    const lazy = performance.getEntriesByType('resource').map((e) => e.name).filter((u) => /\.m?jsx?($|\?)/.test(u) && new URL(u).origin === location.origin);
    const parts = await Promise.all([...new Set([...own, ...lazy])].slice(0, 80).map((u) => fetch(u).then((x) => x.text()).catch(() => '')));
    window.__morpheusJs = parts.join('\n');
  });
  const whole = await page.evaluate(auditWholePage, name);
  whole.push(...(await measureTextOnPhotos(page)));

  results.push({ name, issues: [...fold, ...whole, ...errors.slice(0, 5).map((e) => ['WARN', e])] });
  await page.close();
}

let fails = 0;
for (const { name, issues } of results) {
  console.log(`\n${name}: shots/${name}-first-screen.png, shots/${name}-full.png`.replace(/shots\//g, `${outDir}/`));
  const seen = new Set();
  const perKind = new Map();
  for (const [level, msg] of issues) {
    if (seen.has(msg)) continue;
    seen.add(msg);
    const kind = msg.split(' ').slice(0, 2).join(' ');
    perKind.set(kind, (perKind.get(kind) ?? 0) + 1);
    if (perKind.get(kind) === 7) { console.log(`  ...   more "${kind}" lines hidden; fix the colour pair and rerun`); }
    if (perKind.get(kind) >= 7) { if (level === 'FAIL') fails++; continue; }
    if (level === 'FAIL') fails++;
    console.log(`  ${level}  ${msg}`);
  }
  if (!issues.length) console.log('  OK    no problems found');
}
console.log(`\nmotion: ${outDir}/desktop-load-filmstrip.png`);
for (const [level, msg] of motion) { if (level === 'FAIL') fails++; console.log(`  ${level.padEnd(4)}  ${msg}`); }
console.log(`\n${fails ? `${fails} FAIL` : 'No FAIL'}. Now look at the screenshots: the checker cannot judge taste.`);
writeFileSync(`${outDir}/report.json`, JSON.stringify({ url, fails, results, motion }, null, 2));
if (beforeDir) await compareWithBefore();
await browser.close();
process.exit(fails ? 1 : 0);

// One image with the old and new screens next to each other, for judging a redesign.
async function compareWithBefore() {
  const file = (dir, name) => resolve(dir, name);
  if (!existsSync(file(beforeDir, 'desktop-first-screen.png'))) { console.log(`\nNo earlier screenshots in ${beforeDir}: run the checker with --out ${beforeDir} before changing anything.`); return; }
  let was; try { was = JSON.parse(readFileSync(file(beforeDir, 'report.json'), 'utf8')).fails; } catch {}
  const src = (dir, name) => `data:image/png;base64,${readFileSync(file(dir, name)).toString('base64')}`;
  const column = (title, dir, n) => `<section><h1>${title}<small>${n === undefined ? '' : `${n} failed checks`}</small></h1><div class="top"><img class="d" src="${src(dir, 'desktop-first-screen.png')}"><img class="p" src="${src(dir, 'phone-first-screen.png')}"></div><div class="full"><img src="${src(dir, 'desktop-full.png')}"></div></section>`;
  const page = await browser.newPage({ bypassCSP: true, viewport: { width: 1800, height: 1000 } });
  await page.setContent(`<style>*{box-sizing:border-box;margin:0}body{display:grid;grid-template-columns:1fr 1fr;gap:32px;padding:32px;background:#dcdcdc;font:16px system-ui;color:#111}h1{display:flex;justify-content:space-between;align-items:baseline;font-size:30px;margin-bottom:16px}small{font-size:17px;font-weight:500}.top{display:flex;gap:14px;align-items:flex-start}.top img{display:block}.d{width:640px}.p{width:184px}.full{margin-top:18px;max-height:2000px;overflow:hidden}.full img{width:100%;display:block}</style>${column('Before', beforeDir, was)}${column('After', outDir, fails)}`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${outDir}/before-after.png`, fullPage: true });
  console.log(`\nBefore and after: ${outDir}/before-after.png${was === undefined ? '' : `  (failures ${was} -> ${fails})`}`);
}

// Hide the text, screenshot what is behind it, and compare the text colour with the worst background pixels.
async function measureTextOnPhotos(page) {
  const out = [];
  const ids = await page.$$eval('[data-morpheus-over]', (els) => els.map((e) => e.getAttribute('data-morpheus-over')));
  for (const id of ids) {
    const loc = page.locator(`[data-morpheus-over="${id}"]`);
    const info = await loc.evaluate((el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const size = parseFloat(s.fontSize);
      const res = { color: s.color, large: size >= 24 || (+s.fontWeight >= 700 && size >= 18.66), text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), shadow: s.textShadow !== 'none', ok: r.width > 2 && r.height > 2 };
      el.dataset.morpheusColor = el.style.getPropertyValue('color');
      el.style.setProperty('color', 'transparent', 'important');
      el.style.setProperty('text-shadow', 'none', 'important');
      return res;
    });
    let png;
    if (info.ok) png = await loc.screenshot({ timeout: 5000, animations: 'disabled' }).catch(() => null);
    await loc.evaluate((el) => { el.style.removeProperty('text-shadow'); el.style.removeProperty('color'); if (el.dataset.morpheusColor) el.style.setProperty('color', el.dataset.morpheusColor); });
    if (!png) continue;
    const worst = await page.evaluate(async ({ b64, color }) => {
      const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
      const c = new OffscreenCanvas(img.width, img.height); const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, img.width, img.height).data;
      const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      const L = (r, gg, b) => 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b);
      const [r, gg, b] = color.match(/[\d.]+/g).map(Number);
      const fg = L(r, gg, b);
      const ls = []; for (let i = 0; i < d.length; i += 16) ls.push(L(d[i], d[i + 1], d[i + 2]));
      ls.sort((p, q) => p - q);
      const bgWorst = fg > 0.5 ? ls[Math.floor(ls.length * 0.85)] : ls[Math.floor(ls.length * 0.15)];
      const [hi, lo] = [fg, bgWorst].sort((p, q) => q - p);
      return Math.floor(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
    }, { b64: png.toString('base64'), color: info.color });
    const need = info.large ? 3 : 4.5;
    if (worst < need) out.push([info.shadow ? 'WARN' : 'FAIL', `Text on a photo is hard to read: ${worst}:1 (needs ${need}:1) on "${info.text}"${info.shadow ? ' (has a text shadow: check the screenshot)' : ''}`]);
  }
  return out;
}

// Load filmstrip, pointer response, scroll response and frame timing, on desktop.
async function auditMotion(browser) {
  const out = [];
  const page = await browser.newPage({ bypassCSP: true, viewport: { width: 1440, height: 900 } });
  const times = [100, 300, 600, 900, 1300, 1800, 2400];
  const frames = [];
  // Warm the cache first so slow photos and fonts do not look like a long intro.
  await page.goto(url, { waitUntil: 'load', timeout: 60000 }).catch(() => {});
  await page.goto('about:blank');
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'commit', timeout: 60000 });
  for (const t of times) {
    const wait = t - (Date.now() - t0); if (wait > 0) await page.waitForTimeout(wait);
    frames.push({ t: Date.now() - t0, png: (await page.screenshot({ type: 'jpeg', quality: 60 }).catch(() => null)) });
  }
  await page.waitForLoadState('load', { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  const final = await page.screenshot({ type: 'jpeg', quality: 60 });
  await page.waitForTimeout(1000);
  const later = await page.screenshot({ type: 'jpeg', quality: 60 });
  const b64 = (b) => (b ? b.toString('base64') : null);
  const diffs = await page.evaluate(async ({ shots, last }) => {
    const load = async (s) => createImageBitmap(await (await fetch(`data:image/jpeg;base64,${s}`)).blob());
    const px = async (s) => { const im = await load(s); const c = new OffscreenCanvas(160, 100); const g = c.getContext('2d'); g.drawImage(im, 0, 0, 160, 100); return g.getImageData(0, 0, 160, 100).data; };
    const L = await px(last);
    const res = [];
    for (const s of shots) { if (!s) { res.push(1); continue; } const d = await px(s); let sum = 0; for (let i = 0; i < d.length; i += 4) sum += Math.abs(d[i] - L[i]) + Math.abs(d[i + 1] - L[i + 1]) + Math.abs(d[i + 2] - L[i + 2]); res.push(sum / (d.length / 4) / 765); }
    return res;
  }, { shots: [...frames.map((f) => b64(f.png)), b64(later)], last: b64(final) });
  const idle = diffs.pop() > 0.01;
  const settled = frames.find((f, i) => diffs.slice(i).every((d) => d < (idle ? 0.05 : 0.02)));
  const moving = diffs.some((d) => d > 0.05);
  if (!moving) out.push(['WARN', 'No load choreography: the first screen appears all at once']);
  else if (!settled && idle) out.push(['WARN', 'The first screen keeps moving with nobody interacting: is a loop playing?']);
  else if (!settled) out.push(['FAIL', 'First screen is still changing after 2.4 s: the intro is too long or blocks reading']);
  else out.push(['INFO', `First screen settles at about ${settled.t} ms${settled.t > 1500 ? ' (aim for under 1.2 s)' : ''}`]);
  // Filmstrip image
  const strip = await browser.newPage({ bypassCSP: true, viewport: { width: 1840, height: 300 } });
  await strip.setContent(`<body style="margin:0;background:#111;display:flex;gap:8px;padding:8px;font:600 14px monospace;color:#eee">${frames.map((f) => f.png ? `<figure style="margin:0"><img style="width:250px;display:block" src="data:image/jpeg;base64,${b64(f.png)}"><figcaption>${f.t} ms</figcaption></figure>` : '').join('')}</body>`);
  await strip.screenshot({ path: `${outDir}/desktop-load-filmstrip.png`, fullPage: true });
  await strip.close();

  const snap = () => page.evaluate(() => [...document.querySelectorAll('body *')].map((el) => { const s = getComputedStyle(el); return `${s.transform}|${s.translate}|${s.rotate}|${s.scale}|${s.opacity}|${s.clipPath}|${s.filter}`; }));
  const changed = (a, b) => a.filter((v, i) => v !== b[i]).length;
  // Pointer
  const before = await snap();
  for (const [x, y] of [[300, 300], [1100, 250], [1000, 650], [400, 700], [720, 450]]) { await page.mouse.move(x, y, { steps: 12 }); await page.waitForTimeout(120); }
  await page.waitForTimeout(700);
  const pointer = changed(before, await snap());
  out.push([pointer ? 'INFO' : 'WARN', pointer ? `${pointer} elements respond to the pointer on the first screen` : 'Nothing on the first screen responds to the pointer']);
  // Scroll and frame timing
  await page.evaluate(() => { window.__frames = []; let last = performance.now(); const tick = (t) => { window.__frames.push(t - last); last = t; if (window.__frames.length < 5000) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  let scrollAnimated = 0;
  for (let y = 0; y < total - 900; y += 450) {
    const a = await snap();
    await page.mouse.wheel(0, 150); await page.waitForTimeout(450);
    scrollAnimated += changed(a, await snap());
    await page.mouse.wheel(0, 300); await page.waitForTimeout(150);
  }
  const ft = await page.evaluate(() => window.__frames.slice(5));
  const slow = ft.filter((d) => d > 25).length / Math.max(ft.length, 1);
  out.push([scrollAnimated ? 'INFO' : 'WARN', scrollAnimated ? `${scrollAnimated} element changes driven by scrolling across the page` : 'Nothing animates with scroll']);
  out.push([slow > 0.2 ? 'WARN' : 'INFO', `${Math.round(slow * 100)}% slow frames while scrolling (headless estimate; under 10% feels smooth)`]);
  await page.close();
  return out;
}

// ---- checks run inside the page ----

function auditFirstScreen() {
  const out = [];
  const vh = innerHeight, vw = innerWidth;
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  const h1 = [...document.querySelectorAll('h1')].find((h) => visible(h) || [...h.querySelectorAll('*')].some(visible));
  if (!h1) out.push(['FAIL', 'No visible <h1> on the page']);
  else {
    const r = h1.getBoundingClientRect();
    if (r.bottom > vh + 1 || r.top < -1) out.push(['FAIL', `Headline is not fully on the first screen (bottom at ${Math.round(r.bottom)}px of ${vh}px)`]);
    if (r.right > vw + 1) out.push(['FAIL', 'Headline runs off the right edge']);
  }
  const ctas = [...document.querySelectorAll('a, button')].filter(visible).filter((el) => {
    const s = getComputedStyle(el); const r = el.getBoundingClientRect();
    const filled = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderTopWidth) > 0;
    return filled && r.height >= 32 && el.textContent.trim() && !el.closest('nav') && r.top + scrollY > 110;
  });
  const main = ctas.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
  if (!main) out.push(['WARN', 'No main button found outside the navigation']);
  else {
    const r = main.getBoundingClientRect();
    if (r.bottom > vh + 1) out.push(['FAIL', `Main button "${main.textContent.trim().slice(0, 40)}" is below the first screen (bottom at ${Math.round(r.bottom)}px of ${vh}px)`]);
  }
  // Split hero: headline and the main visual side by side without touching.
  if (h1 && vw >= 1024) {
    const media = [...document.querySelectorAll('img, video, canvas, picture, svg, body *')].filter((el) => {
      if (!visible(el) || el.contains(h1) || h1.contains(el)) return false;
      const cs = getComputedStyle(el);
      if (cs.pointerEvents === 'none' && (cs.position === 'fixed' || +cs.opacity < 0.5)) return false; // grain and texture overlays
      if (/^data:image\/svg/.test(cs.backgroundImage.replace(/^url\(["']?/, ''))) return false;
      const isMedia = /^(IMG|VIDEO|CANVAS|PICTURE)$/.test(el.tagName) || /url\(/.test(getComputedStyle(el).backgroundImage);
      const r = el.getBoundingClientRect();
      return isMedia && r.top < vh && r.width * Math.min(r.bottom, vh) > vw * vh * 0.12;
    }).map((el) => el.getBoundingClientRect()).sort((a, b) => b.width * b.height - a.width * a.height)[0];
    // The words themselves, not full-width line boxes.
    const t = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
    const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) { t.left = Math.min(t.left, r.left); t.top = Math.min(t.top, r.top); t.right = Math.max(t.right, r.right); t.bottom = Math.max(t.bottom, r.bottom); }
    }
    if (media && media.width < vw * 0.9) {
      const ox = Math.min(t.right, media.right) - Math.max(t.left, media.left);
      const oy = Math.min(t.bottom, media.bottom) - Math.max(t.top, media.top);
      const sideBySide = ox <= 8 && oy > 0;
      if (sideBySide) out.push(['FAIL', 'Split hero: the headline and the main image sit side by side without touching. Make them interlock (see compositions.md)']);
    }
  }
  const imgs = [...document.images].filter(visible).filter((i) => i.getBoundingClientRect().top < vh);
  if (!imgs.some((i) => i.getBoundingClientRect().width * i.getBoundingClientRect().height > vw * vh * 0.15)
    && ![...document.querySelectorAll('video, canvas, picture')].some(visible)
    && ![...document.querySelectorAll('body *')].some((el) => el.getBoundingClientRect().top < vh && /url\(/.test(getComputedStyle(el).backgroundImage)))
    out.push(['WARN', 'No large photo, video or canvas on the first screen']);
  return out;
}

function auditWholePage(viewportName) {
  const out = [];
  const pageJs = [...document.scripts].map((s) => s.textContent).join('\n') + (window.__morpheusJs ?? '');
  const vw = innerWidth;
  const parse = (c) => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.floor(((x + 0.05) / (y + 0.05)) * 100) / 100; };
  const blend = (top, under) => { const a = top[3] ?? 1; return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)); };
  const label = (el) => `"${(el.textContent.trim() || el.getAttribute('aria-label') || el.tagName.toLowerCase()).replace(/\s+/g, ' ').slice(0, 40)}"`;
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && r.right > 0 && r.left < innerWidth && r.bottom + scrollY > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && !/inset\(50%|rect\(0/.test(s.clipPath + s.clip); };

  // Background behind an element: solid colour, or null when an image, video, canvas or gradient is behind it.
  function backgroundOf(el) {
    const r = el.getBoundingClientRect();
    const x = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1);
    const y = r.top + r.height / 2;
    let stack = [];
    if (y >= 0 && y < innerHeight) stack = document.elementsFromPoint(x, y);
    // Off screen, clipped by a scrolling box, or under a fixed bar: judge it against its own parents.
    if (!stack.includes(el)) { stack = []; for (let n = el; n; n = n.parentElement) stack.push(n); }
    let colour = null;
    const layers = [];
    for (const n of stack) {
      if (n !== el && el.contains(n)) continue;
      if (/^(IMG|VIDEO|CANVAS|PICTURE|svg)$/i.test(n.tagName) && n !== el) return null;
      const s = getComputedStyle(n);
      if (s.backgroundImage !== 'none') return null;
      const c = parse(s.backgroundColor);
      if ((c[3] ?? 1) > 0) { layers.push(c); if ((c[3] ?? 1) >= 0.99) break; }
    }
    colour = [255, 255, 255];
    for (const c of layers.reverse()) colour = blend(c, colour);
    return colour;
  }

  // Contrast and text over images
  let overImage = 0;
  const texts = [...document.querySelectorAll('body *')].filter((el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1));
  for (const el of texts) {
    const s = getComputedStyle(el);
    const fg = parse(s.color);
    if ((fg[3] ?? 1) === 0) continue;
    const bg = backgroundOf(el);
    const size = parseFloat(s.fontSize); const bold = +s.fontWeight >= 700;
    const large = size >= 24 || (bold && size >= 18.66);
    if (!bg) { if (overImage < 30) el.setAttribute('data-morpheus-over', String(overImage++)); continue; }
    const cr = ratio(blend(fg, bg), bg);
    const need = large ? 3 : 4.5;
    if (cr < need) out.push(['FAIL', `Low contrast ${cr.toFixed(2)}:1 (needs ${need}:1) on ${label(el)}`]);
  }

  // Broken and unsized images
  for (const img of document.images) {
    if (img.complete && img.naturalWidth === 0) out.push(['FAIL', `Broken image ${img.currentSrc || img.src}`.slice(0, 160)]);
    if (!img.hasAttribute('alt')) out.push(['WARN', `Image without alt text ${(img.currentSrc || img.src).slice(0, 80)}`]);
  }

  // Photos that are on the page but never become visible (stuck reveals, opacity 0, clipped away)
  const hiddenPhotos = [...document.images].filter((img) => {
    const r = img.getBoundingClientRect();
    if (r.width < 200 || r.height < 150 || img.closest('[aria-hidden="true"]')) return false;
    // Cursor-follow and hover previews: fixed, click-through, shown only on hover.
    for (let n = img; n && n !== document.body; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.position === 'fixed' && cs.pointerEvents === 'none') return false; }
    // Crossfade stacks: fine if another image in the same frame is showing.
    const frame = img.parentElement?.closest('figure, picture, div, section') ?? img.parentElement;
    const siblings = [...(frame?.querySelectorAll('img') ?? [])].filter((o) => o !== img);
    if (siblings.some((o) => { for (let n = o; n && n !== frame.parentElement; n = n.parentElement) { if (+getComputedStyle(n).opacity < 0.5) return false; } return o.naturalWidth > 0; })) return false;
    for (let n = img; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (+cs.opacity < 0.05 || cs.visibility === 'hidden') return true;
      if (/inset\((4\d|50)%/.test(cs.clipPath)) return true;
    }
    return false;
  });
  const pending = [...document.images].filter((img) => !img.complete && img.getBoundingClientRect().width >= 200);
  if (pending.length) out.push(['WARN', `${pending.length} large photo(s) had not finished downloading when checked, e.g. ${(pending[0].currentSrc || pending[0].src).slice(0, 90)}`]);
  if (hiddenPhotos.length) out.push(['FAIL', `${hiddenPhotos.length} large photo(s) never become visible after scrolling (stuck reveal, opacity 0 or clipped away), e.g. ${(hiddenPhotos[0].currentSrc || hiddenPhotos[0].src).slice(0, 90)}`]);

  // Sideways scroll
  const over = document.documentElement.scrollWidth - vw;
  if (over > 2) out.push(['FAIL', `Page scrolls sideways by ${over}px`]);

  // Tap targets on phones
  if (viewportName === 'phone') {
    const small = [...document.querySelectorAll('a, button, input, select, [role=button]')].filter(visible).filter((el) => { const r = el.getBoundingClientRect(); return r.height < 24 || r.width < 24; }).filter((el) => !el.closest('p, li, footer small'));
    if (small.length) out.push(['WARN', `${small.length} tap targets smaller than 24px, e.g. ${label(small[0])}`]);
  }

  // Template tells
  const eyebrows = texts.filter((el) => { const s = getComputedStyle(el); return s.textTransform === 'uppercase' && parseFloat(s.letterSpacing) >= parseFloat(s.fontSize) * 0.08 && parseFloat(s.fontSize) <= 14; });
  if (eyebrows.length >= 3) out.push(['WARN', `${eyebrows.length} small tracked uppercase labels (eyebrow template tell), e.g. ${label(eyebrows[0])}`]);
  const glass = [...document.querySelectorAll('body *')].filter((el) => visible(el) && getComputedStyle(el).backdropFilter !== 'none');
  if (glass.length >= 2) out.push(['WARN', `${glass.length} glass (backdrop-filter) elements`]);
  const gradients = [...document.querySelectorAll('section, header, main > *, body')].filter((el) => /gradient/.test(getComputedStyle(el).backgroundImage) && el.getBoundingClientRect().height > 300);
  if (gradients.length) out.push(['WARN', `${gradients.length} large sections with a gradient background: is it standing in for imagery?`]);
  const groups = new Map();
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    if (!visible(el) || box.height < 120 || box.width < 150 || parseFloat(s.borderTopLeftRadius) < 6 || (s.boxShadow === 'none' && parseFloat(s.borderTopWidth) === 0)) continue;
    const key = el.parentElement;
    groups.set(key, (groups.get(key) ?? 0) + 1);
  }
  for (const [, n] of groups) if (n >= 3) { out.push(['WARN', `A grid of ${n} identical rounded cards: is a card grid really the best layout?`]); break; }
  const fonts = new Set(texts.map((el) => getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, '').trim()));
  if (fonts.size > 3) out.push(['WARN', `${fonts.size} typefaces in use (${[...fonts].join(', ')})`]);

  // Motion
  const css = [...document.styleSheets].map((sh) => { try { return [...sh.cssRules].map((r) => r.cssText).join('\n'); } catch { return ''; } }).join('\n');
  const animates = /@keyframes|transition|animation/.test(css) || /requestAnimationFrame|animate\(/.test(pageJs);
  if (animates && !/prefers-reduced-motion/.test(css + pageJs)) out.push(['FAIL', 'Page animates but never checks prefers-reduced-motion']);

  // Scale contrast and interaction
  const h1 = document.querySelector('h1');
  const p = [...document.querySelectorAll('p')].find(visible);
  if (viewportName === 'desktop' && h1 && p) {
    const k = parseFloat(getComputedStyle(h1).fontSize) / parseFloat(getComputedStyle(p).fontSize);
    if (k < 4) out.push(['WARN', `Headline is only ${k.toFixed(1)}x the body size: award-level heroes are usually 6x or more`]);
  }
  const js = pageJs;
  if (!/pointermove|mousemove|pointerdown|input|drag|IntersectionObserver|scroll/.test(js) && !/animation-timeline|view-timeline|scroll-timeline/.test(css))
    out.push(['WARN', 'Nothing responds to the visitor (no pointer, drag or scroll interaction found)']);

  // Focus
  if (!/:focus-visible|:focus/.test(css)) out.push(['WARN', 'No :focus or :focus-visible styles found']);
  return out;
}
