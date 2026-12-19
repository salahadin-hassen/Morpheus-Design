# Improving an existing project

The site already works for someone. Make it look designed without breaking what it does. Work in the real project,
in its own framework and styling system; never hand back a separate mock-up instead.

## 1. Understand it (change nothing yet)

- Run `git status`. If there is uncommitted work, say so and leave it alone. Do not commit, push or deploy unless asked.
- Find the framework, how it runs, the styling system (tokens, Tailwind theme, component library), shared components,
  routes, tests, and the real brand material: logo, colours, photos, product screenshots, the words customers would recognise.
- Start the app, then record the starting point, for each main route:

```
node <morpheus-folder>/scripts/check.mjs http://localhost:3000 --out shots/before
node <morpheus-folder>/scripts/scan.mjs .
```

`scan.mjs` lists generated-looking habits with file and line. Open the screenshots too: the scan cannot see layout.

## 2. Say what stays and what goes

In your reply, before code, under 200 words:

- **Idea:** one sentence on what this product's page should be built around: its real object, screen or moment (a rota, a
  receipt, a route). Let it decide the layout, so the result could not belong to another company.
- **Keep:** what is specific to this brand or already good. If nothing looks generic, say so and polish only.
- **Replace:** the five things that most make it look generic, worst first, each with where it is.
- **Depth:** choose one and say why. The user's words decide; with no hint, use Reshape.
  - *Polish:* same layout and identity; fix type, spacing, colour, states, contrast. ("clean up", "polish", a live product)
  - *Reshape:* same content and brand; new compositions, type and motion. ("deslop", "make it better")
  - *Reinvent:* new identity, through steps 1 to 4 of SKILL.md. Only when asked ("redesign from scratch").

## 3. What must not change

Routes and URLs, data fetching, form fields and what they submit, validation, auth, analytics calls, ids and
`data-testid`s, meta titles and descriptions, accessible names, language strings' meaning. Keep existing components'
props working. Do not remove a feature or section to make a page prettier; if one should go, propose it.

**Claims:** figures, testimonials, client names and "trusted by" rows may be invented or may be true. You cannot
tell. Never invent new ones, never silently delete them: give them an honest design, and list each one for the
owner to confirm. Rewrite hype into what the product actually does, using only facts found in the project.

## 4. Change it from the bottom up

1. **Tokens first.** Put the new palette, type scale, spacing, radii and shadows where the project keeps them, and merge
   near-duplicates. One change there should improve every page.
2. **Shared components** next: button, link, input, card, nav, footer, with hover, active, focus and disabled states.
3. **Pages** last, one route at a time, the most visited first. Check each before starting the next.

Use libraries already installed. Add one only for a moment that needs it, and say so. Match the project's code
style, and leave unrelated code alone.

## 5. What to put in its place

| Found | Replace with |
| --- | --- |
| Split hero, or centred text over a gradient | One stage where the headline and a real product image or photo interlock ([compositions.md](compositions.md)) |
| Purple gradient, glow, blurred blobs | Flat colour from the brand or its photos; one bold pairing |
| Gradient text | One solid colour, with emphasis from weight, width or size |
| Three equal icon cards | The one feature that matters, shown large and working; the rest as a tight list |
| Emoji or stock sparkle icons | The thing itself (a crop, a number, a mini demo), or no icon |
| Uppercase label above each heading | Delete it; let the heading say it |
| 01 / 02 / 03 | Keep only for a true sequence |
| Glass, big radius and soft shadow everywhere | Structure from alignment, space and rules; one radius; shadow only on things that float |
| Fade-up on every section | One choreographed load and one scroll moment ([motion.md](motion.md)); the rest simply there |
| Scale on hover | A state that says what will happen: underline, colour, arrow travel |
| Stat row, logo row | The single strongest confirmed fact, set large in a sentence |

**Product screens** (dashboards, settings, tools) are not landing pages: no hero, no scroll show. Improve hierarchy,
density, alignment, tabular numbers, empty, loading and error states, keyboard use, and one clear primary action per screen.

## 6. Prove it

Run the project's own build, tests and linter. Try each form and menu you touched. Then, on the same routes:

```
node <morpheus-folder>/scripts/check.mjs http://localhost:3000 --out shots/after --before shots/before
```

It writes `shots/after/before-after.png` and prints failures before and after. Look at it: if a stranger could not
pick the better one in two seconds, go round again (up to 3 rounds). Do the jury scores from SKILL.md step 7 for both versions.

Finish with: what changed, failures before and after, anything you could not test, and the claims to confirm.
Stop any server you started, and delete `shots/` or tell the user it is there.
