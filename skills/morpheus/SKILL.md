---
name: morpheus
description: Award-level art direction for websites and app UI (Awwwards / Site of the Day standard) that must not look AI-generated. Use when designing, redesigning, deslopping or improving a new or existing landing page, hero, portfolio, marketing site or product screen, or when the user wants it premium, creative, "Pinterest-worthy", award-winning, or says a design looks generic, templated, "slop" or "ahh".
---

# Morpheus

The target is a page an Awwwards jury would score 8 or more: Design 40%, Usability 30%, Creativity 20%,
Content 10%. Most entries fail on usability, not creativity, so bold ideas must still read instantly.
The user's own brief or reference always wins over this file.

**Improving a site or app that already exists?** Follow [references/redesign.md](references/redesign.md) instead of the
steps below; it says when to come back to them.

Do the seven steps in order. Steps 1 to 3 go in your reply before any code, under 250 words in total.

## 1. Moodboard

Search for 3 award-level references for the subject (Awwwards, Godly, Siteinspire, Land-book, Pinterest; query
like `awwwards site of the day <field>`) unless the user gave references. Keep the sites' own addresses (not their
gallery pages, which block automated browsers) for step 7. For each,
name one concrete move: a composition, a type treatment, an image treatment, a motion idea. Moves only, never assets or copy.

## 2. Three directions, then choose

Write three genuinely different directions, each one line: an archetype from
[references/archetypes.md](references/archetypes.md), a concept, a type pairing from [references/type.md](references/type.md),
and a signature moment. They must differ in archetype, type class and palette strategy. Pick the one that is
most specific to this subject and least like anything in "Generated defaults" below. Say why in one sentence.

## 3. Art direction for the chosen one

- **Concept:** one sentence that only fits this subject. Everything serves it.
- **Composition:** one hero and at least two section layouts from [references/compositions.md](references/compositions.md).
  Draw the hero as a small ASCII wireframe. The headline and the main image must interlock (overlap, wrap, mask,
  orbit or share one stage), never sit in two columns: text on one side, picture on the other is the most generic
  layout there is. Vary section layouts too: no two sections in a row may use the same arrangement.
- **Type:** the pairing, with the display face used as image (hero at least 6x body size, layered with photos, cropped or set on a path).
- **Image treatment:** one from [references/imagery.md](references/imagery.md) (full-bleed, cut-out, collage, duotone, mask), used consistently.
- **Palette:** 3 to 6 hex values sampled from the photos or the subject's materials; one bold pairing used with intent.
- **Motion:** the three layers from [references/motion.md](references/motion.md), with drama spent on one or two moments only.

## 4. Photos (before code)

Unless the user supplied images or asked for none, find real, licensed photos of the subject and put one on the
first screen with a credit line, following [references/imagery.md](references/imagery.md). Never draw the main subject in CSS or SVG.

## 5. Build with craft

Follow [references/craft.md](references/craft.md). Real, specific content; no lorem, invented metrics, testimonials or logos.
Honour `prefers-reduced-motion`; nothing blocks reading or clicking. Design the phone layout, do not just stack.

## 6. Check

Run the checker (it lives in this skill's folder) and fix every FAIL:

```
node <skill-folder>/scripts/check.mjs index.html
```

It saves screenshots and a load filmstrip to `shots/` and reports contrast (including text on photos), first
screen, broken images, sideways scroll, tap targets, template tells, load speed (LCP, layout shift) and motion
(settle time, pointer and scroll response, slow frames). If it cannot run, check those points by reading the code.

## 7. Jury against real references (up to 3 rounds)

Put your page next to two reference sites from step 1:

```
node <skill-folder>/scripts/benchmark.mjs index.html https://reference-one.com https://reference-two.com
```

Open `shots/benchmark.png`. Score Design, Usability, Creativity, Content and Motion from 1 to 10, where 8 means
"holds its own next to these references" and 10 means "better than them". For each score, name one thing a
reference does better. Fix the three weakest, recheck, rescore. Stop when all are 8 or more, or after three
rounds. Report the scores honestly; do not round up.

## Generated defaults (never the answer unless the brief asks)

- The split hero: a text column on one side and a photo or object on the other (in any form, any ratio).
- Cream page, serif display, terracotta accent. Near-black page with one acid accent. Tomato red with condensed all-caps.
- Morpheus's own earlier defaults: a 50/50 split hero with a paper tag, ticket or label crossing the seam; a
  live data curve under the hero; Bricolage Grotesque, Instrument Serif or Inter as the display face. In sections:
  a giant wordmark footer, a typographic price list, a pinned step-by-step story and a paper tag or ticket form.
  Use at most one of these per page, and only when the concept truly calls for it.
- Identical rounded cards in a grid; one soft shadow on everything; glass chips; gradient washes in place of imagery.
- An uppercase tracked eyebrow above each heading; "01 / 02 / 03" on content that is not a sequence; a stat row.
- Photos boxed like UI cards, vignettes, Instagram filters, a product shot on a fake dark backdrop.
- Award tropes that became templates: preloaders counting to 100, cursor blobs, slogan marquees, scroll-jacking
  that changes scroll distance or direction, split-letter fade-up on every heading.

For spacing and type scale starting values, see [references/tokens.md](references/tokens.md).
