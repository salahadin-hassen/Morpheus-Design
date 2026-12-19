# Morpheus

[![Same prompt, same model: frontend-design versus Morpheus v5 on two landing pages](docs/promo.png)](https://morpheus.sahelyon.com)

**[Play with the showcase: morpheus.sahelyon.com](https://morpheus.sahelyon.com)**, with three live pages Morpheus designed from one-line prompts (lightly touched up for hosting).

Morpheus is a design skill for Claude, by Sahelyon: photo-led, type-forward, and allergic to generic AI-looking UI.

What it does differently from prose-only design skills:

- **Art direction, not rules:** a moodboard of award-level references, three different directions to choose from, layouts where type and image interlock, and a jury pass that puts the page next to real award-level sites.
- **It improves what you already have:** `/morpheus:deslop` works inside an existing project, in its own framework, and keeps routes, forms, tests and analytics as they are.
- **A motion system:** load choreography, scroll storytelling and pointer depth, with ready-to-use GSAP, SplitText, ScrollTrigger and Lenis recipes.
- **A checker that measures the page** (`scripts/check.mjs`): desktop and phone screenshots, and FAIL lines for a headline or main button below the first screen, low contrast (including text on photos, measured from the pixels), broken images, sideways scroll, missing reduced-motion support, a load filmstrip with settle time, pointer and scroll response counts, slow frames, plus warnings for template tells such as eyebrow labels, glass chips and card grids.
- **Small:** the main file is about 900 words. Archetypes, type, compositions, motion, craft, photo sourcing and tokens load only when needed.

## Install in Claude Code

```
/plugin marketplace add salahadin-hassen/Morpheus-Design
/plugin install morpheus@morpheus
```

## Or copy the skill

```
git clone https://github.com/salahadin-hassen/Morpheus-Design
mkdir -p ~/.claude/skills
cp -r Morpheus-Design/skills/* ~/.claude/skills/
```

## Checker

Needs Node 18+ and Playwright (`npm i -D playwright && npx playwright install chromium`). It also works on its own:

```
node skills/morpheus/scripts/check.mjs path/to/index.html
node skills/morpheus/scripts/check.mjs http://localhost:5173
```

It exits with 1 when something FAILs, so it can run in CI. For a before and after image, run it once with
`--out shots/before`, and after your changes with `--out shots/after --before shots/before`.

## Use

**New page:** ask Claude to design it, or say "use Morpheus". Attach an inspiration if you have one.

**Existing project:** open it in Claude Code and run

```
/morpheus:deslop
/morpheus:deslop the pricing page, polish only
```

![Before and after: a purple template becomes a page built around a cafe's weekly rota; failed checks go from 52 to 0](docs/deslop.png)

*One run on a made-up test site, built to look generic. Its tests and build still pass; the quote and figures were kept and flagged.*

It records how the site looks now, lists what to keep and what to replace, then edits your real files: tokens first,
then shared components, then pages. It finishes with a before and after image, and a list of claims (figures, quotes,
customer names) for you to confirm. You choose the depth:

- `polish`: same layout, better type, spacing, colour and states
- `reshape`: same brand and content, new layouts and motion (the default)
- `reinvent`: a new identity

To see only what looks generated, with file and line numbers and no changes made:

```
node skills/morpheus/scripts/scan.mjs path/to/project
```
