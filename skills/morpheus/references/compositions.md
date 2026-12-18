# Compositions

Award-level layouts. Pick one hero and at least two section layouts. Each must earn its place through the concept.

## Heroes

**Type behind the subject.** Giant headline sits behind a cut-out subject or a photo whose upper part is
masked out, so the object overlaps the letters. Build: headline `position:absolute; z-index:1`, the cut-out PNG
or a second copy of the photo clipped with `clip-path` or `mask-image` at `z-index:2`.

**Edge-to-edge split with a crossing object.** Photo bleeds off one half; a sticker, tag, stamp or ticket from the
subject's world crosses the seam, rotated a few degrees, with a real shadow (`filter: drop-shadow(0 18px 24px rgb(0 0 0 / .25))`).
Keep the crossing object fully inside the viewport and readable.

**Headline as the image.** The headline fills the first screen edge to edge (`font-size: clamp(4rem, 15vw, 16rem)`,
`line-height: .85`) and the photo shows through the letters (`background-clip: text`) or sits in one counter of a letter.

**Full-bleed photo, editorial corner.** One photo fills the viewport; headline and button sit on a solid colour
block in one corner, aligned to the grid, never on a busy part of the photo.

**Live object.** A canvas, simulation or 3D object from the subject's world (flow field, gauge, spinning wheel)
that reacts to the pointer is the hero. Static fallback image for reduced motion.

## Sections

**Index list with cursor image.** A big typographic list (services, coffees, projects). Hovering a row shows its
photo following the cursor. On touch, the photo sits in the row. See motion.md "Cursor image".

**Pinned story.** A sticky panel (photo or object) stays while 3 to 5 short text steps scroll past and change it.
Use only for content that really is a sequence (a process, a timeline).

**Horizontal gallery.** A row of large images scrolled sideways by vertical scroll inside a sticky section, or
by native horizontal scroll with snap. Captions as plain credit lines.

**Specimen spread.** Magazine spread: one big image, one huge number or word, two short columns of text, a caption.
Asymmetric 12-column placement (for example image columns 1 to 7, text 9 to 12).

**Object on the page.** A real object from the subject's world (a tag, ticket, receipt, label, sticker) rendered in
HTML/CSS with real data, slightly rotated, with paper texture from a tiny inline SVG noise.

**Giant sign-off.** The footer is the brand name at viewport width with the essential contact lines beneath. Only
when the earlier sections are calm enough to earn it.

## Rules for any composition

- Break the grid once per screen on purpose (an image crossing a column line, a word running off the edge), not everywhere.
- Mix scales: one huge thing, a few medium, the rest small. Never everything medium.
- Every section has a clear edge: a colour change, a full-bleed image or a rule.
