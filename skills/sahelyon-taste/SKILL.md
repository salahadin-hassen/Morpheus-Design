---
name: sahelyon-taste
description: Sahelyon's design taste for websites and app UI. Use when designing, redesigning or polishing a landing page, hero, portfolio, product UI or marketing site, or when the user says a design looks generic, "slop", "ahh" or not premium.
---

# Sahelyon taste

The bar: it should read as the work of a funded startup's design team, not a template.
"Premium" means a memorable, specific, well-crafted page. It does not mean dark and quiet.

If the user gives an exact spec or reference, match it. It overrides everything below.

## Required first step: photos

Do this before writing any code, unless the user supplied images or asked for none.

1. Search for real, licensed photos of the subject (Unsplash, Pexels, Wikimedia Commons). If a
   search tool is not loaded, load it first.
2. Open each candidate and check that the URL loads, the license allows the use and the picture
   shows the subject.
3. Use at least one in the first screen, with a plain credit line.
4. In your reply, list the photos used with their source and license. If you used none, say what
   you searched for and why nothing worked.

## 1. Find a reference before designing

- Ask for an inspiration (screenshot, video, link). If there is none, look at real award winners and strong product sites in the same field.
- Name the qualities you are taking from it: composition, type, imagery, motion. Then build.
- When asked to follow a reference, follow it closely. A looser "improved" version usually reads as worse.
- Use your own or properly licensed assets, copy and brand. Borrow qualities, not someone's work.

## 2. Pick one bold idea that belongs to the subject

The idea comes from the thing itself: a fare product's section painted like the minibus it serves,
with the sticker stuck across the stripe; a restaurant page built from cut-out dishes and colours
taken from the food; an engineering course opening on a live flow field.

Match the register to the audience:

| Kind of site | Direction |
|---|---|
| Food, consumer, playful | Loud, saturated colour, cut-out objects, giant condensed type, things that react |
| Fintech, service, trust | One strong real photograph, big serif headline, one call to action, restraint |
| Portfolio, creative | Cinematic full-bleed scene, one character or object with personality |
| Tools and dashboards | Calm and clear; the craft is in hierarchy, spacing and states |

## 3. Never ship these

- CSS-drawn gradient skies, or gradients standing in for imagery
- Floating glass chips and badges
- An uppercase eyebrow label above every section
- Grids of identical cards as the default layout
- Vignettes and Instagram-style photo filters
- Photos boxed in rounded frames like UI cards
- A product shot on a fake dark backdrop
- Cream plus forest green, or candlelit dark serif "luxury", as an automatic answer
- Invented metrics, testimonials or partner logos

## 4. Imagery

- Never draw the main subject in CSS or SVG. If no suitable photo or asset exists, lead with type and colour.
- Real, specific, authentic photography of the actual place or object. Plain credit line underneath.
- Run photos full-bleed to the viewport edge, or cut the object out so it lies on the page with a real shadow.
- Show actual product screens (the landing frame itself, not a whole browser screenshot).
- Illustrated or 3D characters need soul and believable anatomy. Spikes, melting shapes, odd hair or
  hands are failures. If code cannot make it look good, say so and use a real or generated image asset.
- No suitable image? Leave it out. A weak or unrelated one is worse.

## 5. Layout and type

- Few elements, strong hierarchy. Justify each decorative element or delete it.
- One display face with character and one quiet body face. Big, tight headlines.
- Clear section boundaries. Sections that float into each other read as unfinished.

## 6. Motion

- Interactivity and smooth animation are wanted: pointer and scroll response, natural materials that
  move like the real thing.
- Motion never blocks reading or clicking. No intro the visitor has to sit through.
- Respect `prefers-reduced-motion`.

## 7. Verify before finishing

Required on every build. If you cannot take screenshots, work through the code for each point.

- The headline and main button are fully visible on the first screen at 1440x900 and 390x844.
- Every button and link has readable text in every state (at least 4.5:1 contrast).
- No text runs over an image or shape in a way that hurts reading, especially on phones.

Then, when you can take screenshots:

1. Run it and screenshot desktop and mobile.
2. Compare with the reference side by side.
3. Check section 3, contrast, keyboard focus and load speed.
4. Fix and repeat until it holds up. Say plainly what still falls short.

For starting values (type scale, spacing, palettes), see [references/tokens.md](references/tokens.md).
