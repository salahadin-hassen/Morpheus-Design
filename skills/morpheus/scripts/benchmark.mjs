#!/usr/bin/env node
// Morpheus benchmark: puts your page's first screen next to reference sites, for an honest jury pass.
// Usage: node benchmark.mjs <index.html | url> <reference-url> [reference-url ...] [--out shots]

import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { mkdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';

const args = process.argv.slice(2);
const outDir = args.includes('--out') ? args[args.indexOf('--out') + 1] : 'shots';
const targets = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--out');
if (targets.length < 2) { console.error('Usage: node benchmark.mjs index.html https://reference.com [more references]'); process.exit(2); }

async function loadPlaywright() {
  const req = createRequire(resolve('package.json'));
  for (const name of [process.env.PLAYWRIGHT_MODULE, 'playwright', 'playwright-core'].filter(Boolean)) {
    try { return await import(name); } catch {}
    try { return await import(pathToFileURL(req.resolve(name)).href); } catch {}
  }
  console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}
const { chromium } = await loadPlaywright();
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
mkdirSync(outDir, { recursive: true });

const shots = [];
for (const [i, t] of targets.slice(0, 4).entries()) {
  const local = !/^https?:/.test(t);
  if (local && !existsSync(resolve(t))) { console.error(`No such file: ${t}`); continue; }
  const url = local ? pathToFileURL(resolve(t)).href : t;
  const page = await browser.newPage({ bypassCSP: true, viewport: { width: 1440, height: 900 }, userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
  let note = '';
  try {
    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    if (res && res.status() >= 400) throw new Error(`HTTP ${res.status()}: use the site's own address, not a gallery page`);
    await page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(3500); // let intros finish
    for (const label of [/accept all/i, /^accept$/i, /agree/i, /got it/i, /allow all/i]) {
      const b = page.getByRole('button', { name: label }).first();
      if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await page.waitForTimeout(600); break; }
    }
    const text = await page.evaluate(() => document.body?.innerText.trim().length ?? 0);
    if (text < 40 && !local) throw new Error('page is nearly empty (blocked or an error page)');
    const png = await page.screenshot({ type: 'jpeg', quality: 75 });
    shots.push({ label: i === 0 ? `Your page: ${t}` : `Reference: ${t}`, b64: png.toString('base64') });
  } catch (e) {
    note = e.message.split('\n')[0];
    shots.push({ label: `${t} (could not load: ${note.slice(0, 60)})`, b64: null });
  }
  await page.close();
}

const cols = shots.length <= 2 ? shots.length : 2;
const sheet = await browser.newPage({ bypassCSP: true, viewport: { width: cols * 960 + (cols + 1) * 16, height: 800 } });
await sheet.setContent(`<body style="margin:0;padding:16px;background:#222;color:#eee;font:600 15px system-ui;display:grid;grid-template-columns:repeat(${cols},960px);gap:16px">${shots.map((s) => `<figure style="margin:0"><figcaption style="margin-bottom:6px">${s.label.replace(/</g, '&lt;')}</figcaption>${s.b64 ? `<img style="width:960px;display:block" src="data:image/jpeg;base64,${s.b64}">` : '<div style="height:600px;background:#333"></div>'}</figure>`).join('')}</body>`);
await sheet.screenshot({ path: `${outDir}/benchmark.png`, fullPage: true });
await browser.close();
console.log(`Saved ${outDir}/benchmark.png with ${shots.filter((s) => s.b64).length} of ${shots.length} pages.`);
console.log('Score your page against the references: 8 = holds its own, 10 = better. Name what each reference does better.');
