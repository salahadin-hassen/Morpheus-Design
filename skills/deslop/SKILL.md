---
name: deslop
description: Improve an existing website or app so it stops looking AI-generated, without breaking it. Use when the user wants to deslop, polish, restyle, modernise or redesign a project that already exists, or says their current site, landing page or dashboard looks generic, templated, vibe-coded or "like slop". Works inside the project's own framework and styling system.
argument-hint: "[route, file or URL] [polish | reshape | reinvent]"
allowed-tools: Read Glob Grep
---

# Deslop

Improve the project that is already here. The target (a route, file or running address) and the depth come from the
user's message; with none given, take the main page and work outwards.

The full guide is the sibling skill, in `${CLAUDE_SKILL_DIR}/../morpheus` (called `<morpheus-folder>` there).

1. Read `${CLAUDE_SKILL_DIR}/../morpheus/references/redesign.md` and follow its six steps in order.
2. Read "Generated defaults" in `${CLAUDE_SKILL_DIR}/../morpheus/SKILL.md`.
3. For new layouts, type, photos and motion, open the other files in that `references/` folder as you need them.

If those files cannot be read, say so in your first line, ask for access if the user is there, and hold to the rules below.

## Rules that outrank every visual idea

- **Edit the real project.** No separate demo page, no new framework, no commit, push or deploy unless asked.
- **Behaviour stays:** routes, data, form fields and what they submit, validation, analytics, ids, test ids, page title and
  description, accessible names. Run the project's tests and build afterwards.
- **Claims are the owner's.** Figures, ratings, quotes and customer names may be true. Do not delete them, do not invent
  others: keep them in an honest, quieter design and list each one for the owner to confirm.
- **Do not swap one template for another.** Not the answer: cream page with a serif and an orange or terracotta accent;
  near-black with one acid accent; text on one side and a picture on the other; numbered three-column features;
  small monospace labels everywhere. Take colour, type and layout from this product and its subject.
- **Look before you claim.** Compare screenshots from before and after. If you could not run them, say that plainly.
