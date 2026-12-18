---
name: morpheus
description: Award-level art direction for websites and app UI (Awwwards / Site of the Day standard) that must not look AI-generated. Use when designing, redesigning or polishing a landing page, hero, portfolio, marketing site or product screen, or when the user wants it premium, creative, "Pinterest-worthy", award-winning, or says a design looks generic, templated, "slop" or "ahh".
---

# Morpheus

The target is a page that could win Site of the Day: a clear art-directed idea, one unforgettable
interaction and obsessive craft. "Tidy and correct" is the floor, not the goal. The user's own brief or
reference always wins over this file.

Do the six steps in order. Write steps 1 and 2 in your reply before any code, in under 200 words.

## 1. Moodboard

Search for 3 award-level references in the subject's field (Awwwards, Godly, Siteinspire, Land-book,
Pinterest; query like `awwwards site of the day <field>`) unless the user gave references. For each, name
one concrete move to take: a composition, a type treatment, a motion idea. Moves only, never assets or copy.

## 2. Art direction

- **Concept:** one sentence that only fits this subject ("the page is a repair ticket", "the page is the roaster's log").
  Everything below serves it.
- **Composition:** one hero layout and at least two section layouts from [references/compositions.md](references/compositions.md).
  Never a stack of equal full-width bands.
- **Motion:** all three layers from [references/motion.md](references/motion.md): a load choreography under 1.2 s,
  a scroll story, and pointer depth. Name which one is the signature moment the concept is about (it responds to
  the visitor: pointer, scroll or drag). Read motion.md before writing any motion code.
- **Palette:** 4 to 6 hex values sampled from the hero photo or the subject's real materials.
- **Type:** a display face with character used very large (hero at least 6x body size), and a quiet text face.
- **Default check:** compare against "Generated defaults" below; change any match and say what changed.

## 3. Photos (before code)

Unless the user supplied images or asked for none: find real, licensed photos of the subject and put one
on the first screen with a credit line. Follow [references/imagery.md](references/imagery.md). Never draw
the main subject in CSS or SVG. If nothing fits, say what you searched for and lead with type.

## 4. Build with craft

Follow the craft list in [references/craft.md](references/craft.md): grid, type details, spacing rhythm,
one set of easings, states. Content is real and specific to the subject; no lorem, no invented metrics,
testimonials or logos. Honour `prefers-reduced-motion`; nothing blocks reading or clicking.

## 5. Check

Run the bundled checker on the page (file path or URL). It lives in this skill's folder:

```
node <skill-folder>/scripts/check.mjs index.html
```

It saves desktop and phone screenshots and a load filmstrip to `shots/`, and prints FAIL, WARN and motion lines:
how long the first screen takes to settle, how many elements respond to the pointer and to scroll, and slow frames.
Fix every FAIL, treat the motion WARNs as missing layers, and rerun.
If it cannot run, say so and check its points by reading the code.

## 6. Jury pass (up to 3 rounds)

Open the screenshots and score the page as an Awwwards jury would, 1 to 10 each:
**Design** (composition, type, colour), **Creativity** (is the concept unmistakable?), **Motion** (study the
filmstrip and motion lines: do all three layers exist, is the choreography orderly, does it feel physical?),
**Usability** (first screen, readability, phone), **Content** (specific, real). Put the scores and the three weakest
points in your reply, fix those points, recheck, rescore. Stop when every score is 8 or more, or after
three rounds, and say honestly what still falls short.

## Generated defaults (never the answer unless the brief asks)

- Cream page, serif display, terracotta accent. Near-black page with one acid accent. Tomato red with
  condensed all-caps (this skill's own earlier default).
- Identical rounded cards in a grid; one soft shadow on everything; glass chips; gradient washes in place of imagery.
- An uppercase tracked eyebrow above each heading; "01 / 02 / 03" on content that is not a sequence; a stat row.
- Photos boxed like UI cards, vignettes, filters, a product shot on a fake dark backdrop.
- Award tropes that became templates: a preloader counting to 100, a cursor blob on every page, slogan
  marquees, scroll-jacking that changes scroll distance or direction, split-letter fade-up on every heading.

For starting values (type scale, spacing, pairings), see [references/tokens.md](references/tokens.md).
