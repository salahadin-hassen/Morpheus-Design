#!/usr/bin/env node
// Morpheus source scanner: finds generated-looking design habits in an existing project.
// Usage: node scan.mjs [folder] [--json]
// Reads source only; changes nothing. Findings are leads to judge, not verdicts.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, extname, resolve } from 'node:path';

const args = process.argv.slice(2);
const root = resolve(args.find((a) => !a.startsWith('--')) ?? '.');
const SKIP = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'vendor', 'shots', 'target', 'public/build', '__tests__', 'venv']);
const MARKUP = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro', '.mdx', '.php', '.erb', '.twig', '.njk', '.hbs', '.liquid']);
const STYLE = new Set(['.css', '.scss', '.sass', '.less', '.styl']);
const SCRIPT = new Set(['.js', '.ts', '.mjs']);

const files = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if ((MARKUP.has(extname(e.name)) || STYLE.has(extname(e.name)) || SCRIPT.has(extname(e.name))) && !/\.(min|test|spec|stories|config|d)\.\w+$/.test(e.name) && statSync(p).size < 400_000) files.push(p);
  }
})(root);

// [group, name, pattern, where: m = markup, s = style, j = script, minimum count to report]
const RULES = [
  ['Colour', 'Purple or indigo gradient', /\b(?:from|via|to)-(?:purple|violet|indigo|fuchsia)-\d{2,3}\b|gradient\([^;{}]*(?:#667eea|#764ba2|#6366f1|#8b5cf6|#a855f7|#7c3aed)/gi, 'msj', 1],
  ['Colour', 'Gradient text', /\bbg-clip-text\b|background-clip:\s*text/gi, 'msj', 1],
  ['Colour', 'Blurred colour blob', /\bblur-(?:2xl|3xl)\b|filter:\s*blur\((?:[4-9]\d|\d{3,})px\)/gi, 'msj', 1],
  ['Surface', 'Glass panel', /\bbackdrop-blur(?:-\w+)?\b|backdrop-filter:\s*blur/gi, 'msj', 1],
  ['Surface', 'Big-radius card', /\brounded-(?:2xl|3xl)\b/g, 'mj', 4],
  ['Surface', 'Soft shadow on everything', /\bshadow-(?:md|lg|xl|2xl)\b/g, 'mj', 4],
  ['Layout', 'Equal card grid', /\b(?:md:|lg:|sm:)?grid-cols-3\b|repeat\(3,\s*(?:minmax\(0,\s*)?1fr\)?\)/g, 'msj', 1],
  ['Layout', 'Two-column split', /\b(?:md|lg):grid-cols-2\b|\b(?:md|lg):w-1\/2\b/g, 'mj', 1],
  ['Type', 'Uppercase tracked label', /\buppercase\b[^"'`]*\btracking-(?:wid\w+|\[)|\btracking-(?:wid\w+|\[)[^"'`]*\buppercase\b|text-transform:\s*uppercase[^}]*letter-spacing|letter-spacing[^}]*text-transform:\s*uppercase/g, 'msj', 1],
  ['Type', 'Default generated typeface', /font-family:[^;]*\b(?:Inter|Poppins|Geist|Space Grotesk|Instrument Serif|Plus Jakarta Sans)\b|family=(?:Inter|Poppins|Geist|Space\+Grotesk|Instrument\+Serif|Plus\+Jakarta\+Sans)\b|\{\s*(?:Inter|Poppins|Geist|Space_Grotesk|Instrument_Serif|Plus_Jakarta_Sans)\b/g, 'msj', 1],
  ['Type', 'Ghost step number', />\s*0[1-9]\s*<|['"`]0[1-9]['"`]/g, 'mj', 2],
  ['Icons', 'Stock AI icon', /\b(?:Sparkles?|Rocket|Zap|Wand2?|BrainCircuit)(?:Icon)?\b(?=[\s,/}>])/g, 'mj', 1],
  ['Icons', 'Emoji used as an icon', /(?![\u00a9\u00ae\u2122\u2190-\u21ff\u2600-\u2604\u2713-\u2718])\p{Extended_Pictographic}/gu, 'mj', 1],
  ['Motion', 'Same fade-up on everything', /initial=\{\{[^}]*opacity:\s*0[^}]*\by:|data-aos=|\banimate-(?:fade-?in|fade-?up|slide-?up)\b/g, 'mj', 3],
  ['Motion', 'Scale on hover', /\bhover:scale-\d+\b|whileHover=\{\{\s*scale/g, 'mj', 2],
  ['Motion', 'Pulse or bounce for decoration', /\banimate-(?:pulse|bounce|ping)\b/g, 'mj', 1],
  ['Motion', 'transition: all', /\btransition-all\b|transition:\s*all\b/g, 'msj', 3],
  ['Copy', 'Hype wording', /\b(?:supercharge|unleash|elevate your|seamless(?:ly)?|revolutioni[sz]e|next[- ]level|cutting[- ]edge|game[- ]changer|unlock (?:the|your)|effortless(?:ly)?|fast-paced world|all-in-one|transform your|empower(?:ing|s)?)\b/gi, 'mj', 1],
  ['Copy', 'Claim to confirm with the owner', /\b\d[\d,.]*\s?[kKmM]?\+\s*(?:<[^>]+>\s*)*(?:happy |active )?(?:users|customers|clients|teams|companies|developers|projects|downloads)\b|\b99\.9+%|trusted by|\b(?:Jane|John) (?:Doe|Smith)\b|\bSarah (?:Johnson|Chen)\b|['"`>]\d+[kKmM]\+['"`<]/gi, 'mj', 1],
  ['Copy', 'Placeholder text or image', /lorem ipsum|placehold\.co|via\.placeholder|picsum\.photos|placeholder\.svg/gi, 'msj', 1],
  ['Access', 'Focus ring removed', /\boutline-none\b(?![^"'`]*focus)|(?<!focus[^"'`]*)outline:\s*(?:none|0)\b/g, 'msj', 1],
];

const hits = RULES.map(([group, name, , , min]) => ({ group, name, min, count: 0, at: [] }));
const sets = { colours: new Set(), radii: new Set(), shadows: new Set(), 'font sizes': new Set() };
for (const f of files) {
  const ext = extname(f), kind = MARKUP.has(ext) ? 'm' : STYLE.has(ext) ? 's' : 'j';
  const text = readFileSync(f, 'utf8');
  const starts = [0]; for (let i = text.indexOf('\n'); i >= 0; i = text.indexOf('\n', i + 1)) starts.push(i + 1);
  const lineOf = (i) => { let a = 0, b = starts.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (starts[m] <= i) a = m; else b = m - 1; } return a + 1; };
  RULES.forEach(([, , re, where], n) => {
    // single-file markup (html, vue, svelte, astro) holds styles too
    if (!where.includes(kind)) return;
    for (const m of text.matchAll(re)) { hits[n].count++; const at = `${relative(root, f)}:${lineOf(m.index)}`; if (!hits[n].at.includes(at)) hits[n].at.push(at); }
  });
  const add = (set, re) => { for (const m of text.matchAll(re)) sets[set].add(m[0].toLowerCase().replace(/\s+/g, '')); };
  add('colours', /(?<!&)#(?:[0-9a-f]{6}|[0-9a-f]{3})\b|\b(?:bg|text|border|from|via|to|ring|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/gi);
  add('radii', /border-radius:[^;}]+|\brounded(?:-(?:sm|md|lg|xl|2xl|3xl|full|\[[^\]]+\]))?\b(?=[\s"'`])/g);
  add('shadows', /box-shadow:[^;}]+|\bshadow-(?:sm|md|lg|xl|2xl|\[[^\]]+\])/g);
  add('font sizes', /font-size:[^;}]+|\btext-(?:xs|sm|base|lg|\dxl|xl|\[[\d.]+(?:px|rem|em)\])/g);
}

const found = hits.filter((h) => h.count >= h.min);
if (args.includes('--json')) { console.log(JSON.stringify({ files: files.length, found, scale: Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, v.size])) }, null, 2)); process.exit(0); }
console.log(`Scanned ${files.length} source files in ${root}\n`);
if (!files.length) { console.log('No markup or style files here. Point it at the app folder.'); process.exit(2); }
let group = '';
for (const h of found) {
  if (h.group !== group) console.log(`${(group = h.group)}`);
  console.log(`  ${String(h.count).padStart(3)}x ${h.name.padEnd(34)} ${h.at.slice(0, 3).join('  ')}${h.at.length > 3 ? `  +${h.at.length - 3} more` : ''}`);
}
if (!found.length) console.log('None of the known habits found. Judge the screenshots instead.');
console.log(`\nHow many different values are in use: ${Object.entries(sets).map(([k, v]) => `${v.size} ${k}`).join(', ')}`);
console.log('These are leads, not verdicts: a habit that belongs to the brand stays.');
