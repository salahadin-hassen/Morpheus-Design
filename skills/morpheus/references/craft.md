# Craft list

The details that separate an award page from a decent one. Check each before the jury pass.

## Grid and space

- 12-column grid with a fluid gutter (`clamp(20px, 4vw, 56px)`); align every text block to a column line.
- Spacing from one scale (4 8 12 16 24 32 48 64 96 128 160). Section padding at least 96px on desktop.
- Asymmetry on purpose: text blocks rarely span the full width; measure of 45 to 70 characters.

## Type

- Hero at least 6x the body size on desktop; tight leading (.85 to .95) and tracking (-0.02 to -0.04em) on display sizes.
- `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs.
- `font-feature-settings` where the face has them: `"ss01"`, `"tnum"` for prices and times, `"case"` with caps.
- `hanging-punctuation: first` where supported; real quotes and dashes (’ “ ” –), × for dimensions.
- At most two families (a third only for a genuine mono role such as a receipt or a log).
- Load fonts with `display=swap` and `<link rel="preconnect">`; size-adjusted fallbacks so the layout does not jump.

## Colour and surface

- Text on colour passes 4.5:1 (3:1 for large type). Sample colours from the photo.
- Texture only from the subject (paper grain on a ticket, ink on a stamp), from a tiny inline SVG `feTurbulence` at low opacity.
- One shadow style for physical objects, none for UI blocks.

## Interaction and states

- Every link and button has hover, active and `:focus-visible` states that differ from rest.
- Cursor changes only where something can be clicked or dragged.
- Forms: labels always visible, errors say what to do, success state in the page.
- Buttons named for what happens ("Book a drop-off").

## Performance

- Hero image `fetchpriority="high"`, sized with `width`/`height`, about 1600px wide, never lazy. Other images `loading="lazy"`.
- Animate only `transform`, `opacity`, `clip-path`, `filter`. Pause canvas loops off-screen.
- Libraries only where motion.md uses them (GSAP, Lenis); CSS for hover and simple transitions.

## Details people notice

- A real, specific detail from the subject: the actual next roast date, a ticket number, the shop's hours with today marked.
- Plain credit lines on photos.
- The favicon and `<title>` match the brand.
- The phone layout is designed, not just stacked: reorder, resize the hero, keep the signature moment working by touch.
