# Morpheus

![Same prompt, same model: frontend-design versus Morpheus v4 on two landing pages](docs/promo.png)

Morpheus is a design skill for Claude, by Sahelyon: photo-led, type-forward, and allergic to generic AI-looking UI.

What it does differently from prose-only design skills:

- **Art direction, not rules:** a moodboard of award-level references, a one-line concept, layouts from a catalogue of award-level compositions, and an Awwwards-style jury pass that scores and fixes the page.
- **A motion system:** load choreography, scroll storytelling and pointer depth, with ready-to-use GSAP, SplitText, ScrollTrigger and Lenis recipes.
- **A checker that measures the page** (`scripts/check.mjs`): desktop and phone screenshots, and FAIL lines for a headline or main button below the first screen, low contrast (including text on photos, measured from the pixels), broken images, sideways scroll, missing reduced-motion support, a load filmstrip with settle time, pointer and scroll response counts, slow frames, plus warnings for template tells such as eyebrow labels, glass chips and card grids.
- **Small:** the main file is under 800 words. Compositions, motion, craft, photo sourcing and tokens load only when needed.

## Install in Claude Code

```
/plugin marketplace add salahadin-hassen/Morpheus-Design
/plugin install morpheus@morpheus
```

## Or copy the skill

```
git clone https://github.com/salahadin-hassen/Morpheus-Design
mkdir -p ~/.claude/skills
cp -r Morpheus-Design/skills/morpheus ~/.claude/skills/
```

## Checker

Needs Node 18+ and Playwright (`npm i -D playwright && npx playwright install chromium`). It also works on its own:

```
node skills/morpheus/scripts/check.mjs path/to/index.html
node skills/morpheus/scripts/check.mjs http://localhost:5173
```

It exits with 1 when something FAILs, so it can run in CI.

## Use

Ask Claude to design or redesign a page, or say "use Morpheus". Attach an inspiration if you have one.
