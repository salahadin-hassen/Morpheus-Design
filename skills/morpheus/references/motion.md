# Motion system

Premium motion is three layers working together, on one set of easings, at a smooth frame rate:

1. **Load:** one choreographed entrance of the first screen, finished within 1.2 s, never blocking clicks.
2. **Scroll:** sections that tell their story as the visitor scrolls (scrubbed, pinned or revealed).
3. **Pointer:** depth and response under the cursor (parallax layers, magnetic or draggable objects, cursor images).

Build all three, then make one of them the signature moment the concept is about. Everything else stays still.
Respect `prefers-reduced-motion`: skip the load sequence and scrub effects, keep instant state changes.

## Tokens

```css
:root {
  --ease-out: cubic-bezier(.16, 1, .3, 1);        /* expo out: entrances, reveals */
  --ease-inout: cubic-bezier(.65, 0, .35, 1);     /* moves between two states */
  --ease-spring: cubic-bezier(.34, 1.56, .64, 1); /* small overshoot: snaps, stamps */
  --t-fast: 180ms; --t-med: 450ms; --t-slow: 900ms;
}
```

GSAP equivalents: `expo.out`, `power3.inOut`, `back.out(1.6)`. Stagger 0.06 to 0.09 s. Never linear, except scrubbed scroll.

## Libraries (single-file friendly, free)

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/lenis@1.3.4/dist/lenis.css">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.4/dist/lenis.min.js" defer></script>
```

GSAP and all its plugins are free under its standard license. Use them for choreography and scroll; use CSS for
hover and simple transitions. The page must still work and show all content if a script fails to load.

## Setup

Put `class="is-loading"` on `<html>`, and this in the CSS:

```css
.is-loading .hero [data-intro], .is-loading .hero h1 { visibility: hidden; } /* only until the intro starts */
```

```js
document.addEventListener('DOMContentLoaded', () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ready = () => document.documentElement.classList.remove('is-loading');
  setTimeout(ready, 1500); // failsafe: never leave content hidden
  if (!window.gsap || reduce) return ready();
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.fonts.ready.then(() => { ready(); intro(); scrollStory(); pointer(); });
});
```

## 1. Load choreography

Order: headline lines rise out of a mask, then the photo opens, then supporting text and buttons, then the nav.

```js
function intro() {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 0.9 } });
  SplitText.create('.hero h1', { type: 'lines', mask: 'lines', autoSplit: true,
    onSplit: (s) => tl.from(s.lines, { yPercent: 105, stagger: 0.08 }, 0) });
  tl.from('.hero__media', { clipPath: 'inset(12% 12% 12% 12%)', scale: 1.15, duration: 1.1 }, 0.1)
    .from('.hero [data-intro]', { y: 24, autoAlpha: 0, stagger: 0.06, duration: 0.7 }, 0.35)
    .from('.nav', { autoAlpha: 0, duration: 0.5 }, 0.6);
}
```

Total under 1.2 s. Buttons are clickable from the start (no `pointer-events: none`).

## 2. Scroll story

**Scrubbed reveal on photos:**
```js
gsap.utils.toArray('.reveal-img').forEach((el) => gsap.fromTo(el,
  { clipPath: 'inset(20% 10% 20% 10%)', scale: 1.12 },
  { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none',
    scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 30%', scrub: true } }));
```

**Pinned sequence** (a process, a timeline, a product turning):
```js
const tl = gsap.timeline({ scrollTrigger: { trigger: '.story', start: 'top top', end: '+=250%', scrub: 0.6, pin: true } });
tl.from('.story__step', { autoAlpha: 0, y: 40, stagger: 1 })
  .to('.story__object', { rotate: 8, scale: 1.1 }, 0);
```

**Line reveals on section headings** (once, not scrubbed):
```js
gsap.utils.toArray('.section h2').forEach((h) => SplitText.create(h, { type: 'lines', mask: 'lines', autoSplit: true,
  onSplit: (s) => gsap.from(s.lines, { yPercent: 105, stagger: 0.08, duration: 0.9, ease: 'expo.out',
    scrollTrigger: { trigger: h, start: 'top 85%' } }) }));
```

**Horizontal gallery:** pin the section, `gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: 'none' })`
with `scrub: 1` and `invalidateOnRefresh: true`.

**Scroll velocity:** skew a strip of images slightly with the scroll speed, clamped to 6 degrees:
`ScrollTrigger.create({ onUpdate: (s) => gsap.to('.strip img', { skewY: gsap.utils.clamp(-6, 6, s.getVelocity() / -400), overwrite: true }) })`.

## 3. Pointer depth

**Layered parallax in the hero** (`data-depth`: photo 1, object 2.5, shadow 1.5, text none):
```js
function pointer() {
  if (!matchMedia('(hover: hover)').matches) return;
  const hero = document.querySelector('.hero');
  const layers = [...hero.querySelectorAll('[data-depth]')].map((el) => [
    gsap.quickTo(el, 'x', { duration: 0.8, ease: 'expo.out' }),
    gsap.quickTo(el, 'y', { duration: 0.8, ease: 'expo.out' }), +el.dataset.depth]);
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    layers.forEach(([x, y, d]) => { x(nx * d * 16); y(ny * d * 16); }); });
}
```

**Magnetic main button:** `gsap.quickTo(btn, 'x')` and `'y'` toward the pointer at 0.3x inside the button, back to 0 on leave.

**Cursor image on an index list:** on hover of a row, a fixed image follows the pointer with `quickTo` (duration 0.6),
rotating slightly with horizontal speed; it scales from 0.8 to 1 on enter. Only on `(hover: hover)`; on touch, show
the image in the row.

**Draggable object** (tag, ticket, sticker): pointer events with `setPointerCapture`; on release, spring back with
`gsap.to(el, { x: 0, y: 0, rotate: 0, ease: 'elastic.out(1, 0.45)', duration: 1.2 })`. Works by touch too.

**3D tilt on a physical object:** `rotateX`/`rotateY` up to 8 degrees from the pointer, `transform-style: preserve-3d`,
and a highlight gradient that moves the other way.

**Photo distortion on hover** (no WebGL): an SVG `feTurbulence` + `feDisplacementMap` filter on the image, its
`scale` attribute tweened from 0 to 30 and back.

## Micro-interactions

- Buttons: background fills from the pointer side; the label slides up and a copy slides in (two stacked spans).
- Links: underline draws from the left with `background-size` on hover.
- Form success: the concept's object reacts (the tag gets stamped, the bag gets a sticker).
- Counters only for real numbers, ticking once, with `font-variant-numeric: tabular-nums`.

## Performance rules

- Animate only `transform`, `opacity`, `clip-path`, `filter`. Use `gsap.quickTo` for pointer-driven values.
- `will-change: transform` only on elements animating now. Pause canvas loops off-screen.
- On phones, keep the load sequence and scroll reveals, drop pointer effects, shorten pins (`end: '+=150%'`).

## Never

Preloaders and percentage counters; intros over 1.2 s; content hidden until JS runs without a failsafe; motion on
every element; parallax on body text; cursor blobs that replace the real cursor; loops that play with nobody interacting.
