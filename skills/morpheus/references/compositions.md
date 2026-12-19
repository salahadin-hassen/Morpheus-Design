# Compositions

Award-level layouts. Pick one hero and at least two section layouts. Each must earn its place through the concept.

## Heroes

Every hero here makes the type and the image share one stage. If a hero could be described as "text on the left,
picture on the right", it is the generic split: choose again.

**Type around the object.** The subject sits in the centre of the screen, cut out or masked; the headline wraps
around it in two or three pieces (above, beside, below), some words tucked behind it. Like a magazine cover.

**Object in orbit.** The subject in the middle, a ring of words or small photos orbiting it on a path, turning
with scroll or drag. The headline sits across the object.

**Contact sheet.** The first screen is a dense grid of 12 to 30 real photos of the subject at different sizes;
the headline sits over the grid on a solid band. Hovering a photo enlarges it.

**Giant word, small world.** One word fills the screen; photos sit inside its counters or peek out from behind
its letters, each one hoverable.

**Vertical stack.** Headline set vertically down one edge or rotated 90 degrees, full-height photo behind it,
the rest of the copy in a narrow band across the bottom.

**Scattered table.** A top-down view: real objects scattered across the page (cut-outs with shadows), the
headline written among them, objects nudged by the pointer, one draggable.

**Type behind the subject.** Giant headline sits behind a cut-out subject or a photo whose upper part is
masked out, so the object overlaps the letters. Build: headline `position:absolute; z-index:1`, the cut-out PNG
or a second copy of the photo clipped with `clip-path` or `mask-image` at `z-index:2`.

**Scale-up on scroll.** The first screen is a small framed photo inside a big headline; scrolling grows the
photo to full-bleed while the type moves aside (pinned, scrubbed). The second screen is the photo itself.

**Collage hero.** The headline sits in the middle of a loose arrangement of cut-outs, photos and small printed
pieces that drift with the pointer. One piece can be dragged.

**Split with an intruder.** Photo bleeds off one half; one object from the subject's world crosses the seam.
Use at most once in a while: it was Morpheus's own default.

**Headline as the image.** The headline fills the first screen edge to edge (`font-size: clamp(4rem, 15vw, 16rem)`,
`line-height: .85`) and the photo shows through the letters (`background-clip: text`) or sits in one counter of a letter.

**Full-bleed photo, editorial corner.** One photo fills the viewport; headline and button sit on a solid colour
block in one corner, aligned to the grid, never on a busy part of the photo.

**Live object.** A canvas, simulation or 3D object from the subject's world (flow field, gauge, spinning wheel)
that reacts to the pointer is the hero. Static fallback image for reduced motion.

## Sections

**Bento of real things.** An asymmetric grid of 4 to 6 tiles of different sizes, each a real photo, a number
with its context, or a small interactive piece. Tiles differ in size and treatment; never identical cards.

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
