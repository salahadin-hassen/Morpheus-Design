# Finding and using photos

## Search

Search for the subject in its real setting, not a stock cliché: "small coffee roaster drum beans",
not "coffee". Prefer these sources, whose licenses allow use on a website:

| Source | License | Direct image URL to use in `src` |
|---|---|---|
| Unsplash | Unsplash License, credit appreciated | `https://images.unsplash.com/photo-<id>?auto=format&fit=crop&w=1600&q=75` (copy it from the photo page) |
| Pexels | Pexels License, credit appreciated | `https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&cs=tinysrgb&w=1600` |
| Wikimedia Commons | Varies: check each file (CC BY and CC BY-SA need a credit and license name) | `https://upload.wikimedia.org/...` from the file page |

## Check each candidate

1. The photo page shows the subject you need, not something near it.
2. The license allows this use. Note the photographer's name.
3. The direct image URL returns an image (status 200, content type `image/...`).
4. It holds up at full width: at least 1600px wide for a hero.
5. It does not show another company's brand or a recognisable private person as if they were the client.
   If it was shot at a known business, say so in the reply and suggest replacing it with the client's own photo.

## Use

- One photo that carries the first screen beats three weak ones.
- Full-bleed to the viewport edge, or the object cut out so it sits on the page with a real shadow.
- Text never sits on a busy part of the photo. Put text on a solid area or a solid panel instead of a dark overlay.
- Plain credit line in small type under or on the corner of the image: `Photo: Name / Unsplash`.
- Give every photo `width`, `height` and `alt`. Do not lazy-load the first-screen image.
- Sample the page palette from the photo's own shadows and highlights.

## Treatments (pick one and use it across the page)

**Full-bleed.** Photo runs to the viewport edges; text on a solid block or a calm area only.

**Fake cut-out without tools.** Choose photos of the object on a plain white or very light background, then put
them on a coloured section with `mix-blend-mode: multiply`. The white disappears and the object sits on the colour.
Add a real shadow with a blurred ellipse under it. Works for food, products, tools, ceramics.

**Collage.** 3 to 6 images at different sizes, rotated -6 to 6 degrees, overlapping, some with a torn edge
(`clip-path: polygon(...)` with an irregular bottom) or a strip of "tape" (a small rotated translucent rectangle).
Mix in a sticker or stamp made in HTML. Keep one clear focal image.

**Duotone.** Two inks on every photo, so all images match the palette:

```css
.duo { position: relative; background: var(--ink-dark); isolation: isolate; }
.duo img { filter: grayscale(1) contrast(1.1); mix-blend-mode: screen; }
.duo::after { content: ""; position: absolute; inset: 0; background: var(--ink-light); mix-blend-mode: multiply; pointer-events: none; }
```

**Halftone / print.** An SVG filter (`feColorMatrix` to greyscale, then a dot pattern used as a mask) or a
`radial-gradient` dot pattern over the photo with `mix-blend-mode: multiply`, plus a slight offset copy in a second
ink for misregistration.

**Masked.** Photos inside letterforms (`background-clip: text`), arches, circles or a shape from the subject
(a bean, a gear, a bottle) with `mask-image` or `clip-path`.

**Grain.** A tiny inline SVG `feTurbulence` noise at 4 to 8% opacity over the whole page, fixed, `pointer-events: none`.

Never: filters as a default "mood" (vignettes, warm Instagram looks), drop shadows on photos that are not objects,
rounded card frames around photos.
