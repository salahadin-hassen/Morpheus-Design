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
