# Changelog

All notable changes to the Motion & 3D Artifacts plugin. (Kept under `references/` so the package layout stays valid for local release controllers.)

## 0.2.0 — 2026-11-28

Design pass by Picasso.

### Added
- **Craft review stage** (`references/craft-review.md`), run after the first working render and before delivery:
  - Decide-before-drawing rules: one winning element, a written system (one accent, one neutral family, one radius scale, one icon set, a display + text face pairing), real content only.
  - Anti-slop count with targets (accent hues, unexplained gradients, glass everywhere, off-scale radii, emoji icons, duplicate action labels, default type, template layouts, missing states, scroll-fade everywhere).
  - Motion craft: give motion a job, frequency rules, easing decision order with strong curves, duration table, physicality, springs, interruptibility, compositor-only animation, on-demand 3D rendering, seek-friendly video encoding.
  - WCAG 2.2 AA access: reduced motion with an in-artifact toggle, pause for long motion, contrast, keyboard and focus-visible, 24/44 px targets, semantics, media alternatives, 320–1440 px layouts.
  - A seven-question gate before calling work done.
- `references/design-sources.md` crediting Uizze, ThinkUI, Taste Skill, Emil Kowalski's skills and Vercel's Web Interface Guidelines, and `references/THIRD_PARTY_NOTICES.md` with the MIT notices.
- `references/CHANGELOG.md`; author, license, homepage, repository and keywords in `plugin.json`.

### Changed
- Create workflow now runs build → craft review → creative review → delivery. Reuse-first asset discovery and rights checks are unchanged and explicitly cover fonts added during the craft stage.
- Improve guidance no longer refers to a specific local maintenance kit; it points to the host's release controller and keeps checksum-bound approval before activation.

## 0.1.3

- MIT notice and reuse-first asset discovery: agents look for ready-made models, textures and motion, judge fit, quality and runtime cost, verify asset-specific rights, and record the decision before authoring.
