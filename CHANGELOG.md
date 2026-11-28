# Changelog

## 0.2.0 — 2026-11-28 · Design pass by Picasso

### Plugin (Motion & 3D Artifacts 0.2.0)

#### Added
- **Craft review stage** (`references/craft-review.md`), run after the first working render and before delivery:
  - Decide-before-drawing rules: one winning element, a written system (one accent, one neutral family, one radius scale, one icon set, a display + text face pairing), real content only.
  - Anti-slop count with targets (accent hues, unexplained gradients, glass everywhere, off-scale radii, emoji icons, duplicate action labels, default type, template layouts, missing states, scroll-fade everywhere).
  - Motion craft: give motion a job, frequency rules, easing decision order with strong curves, duration table, physicality, springs, interruptibility, compositor-only animation, on-demand 3D rendering, seek-friendly video encoding.
  - WCAG 2.2 AA access: reduced motion with an in-artifact toggle, pause for long motion, contrast, keyboard and focus-visible, 24/44 px targets, semantics, media alternatives, 320–1440 px layouts.
  - A seven-question gate before calling work done.
- `references/design-sources.md` crediting Uizze, ThinkUI, Taste Skill, Emil Kowalski's skills and Vercel's Web Interface Guidelines, and `references/THIRD_PARTY_NOTICES.md` with the MIT notices.
- `references/CHANGELOG.md`; author, license, homepage, repository and keywords in `plugin.json`.

#### Changed
- Create workflow now runs build → craft review → creative review → delivery. Reuse-first asset discovery and rights checks are unchanged and explicitly cover fonts added during the craft stage.
- Improve guidance no longer refers to a specific local maintenance kit; it points to the host's release controller and keeps checksum-bound approval before activation.

### Solar Atlas example
- Type pairing: Gloock display, Hanken Grotesk text, Martian Mono data labels (OFL, self-hosted, inlined into the single-file atlas).
- Motion tokens (strong ease-out for feedback, ease-in-out for movement), press feedback, explicit transition properties, interruptible detail-panel settle.
- Camera flights scale their duration with distance (0.6–1.35 s), use a quartic ease-in-out and geometric zoom interpolation, and retarget from the current pose.
- Reduced motion (system setting or in-app toggle) turns flights into cuts and stops CSS motion; stronger focus rings; 44 px touch targets on phones; touch-specific gesture hint.
- Tactile plate grain on the interface chrome.
- The atlas rebuilds byte for byte from `example/solar-atlas` with `npm ci && npm run score && node build.mjs`.

### Website
- Full redesign: astronomical-plate direction, one copper accent, still grain and survey-grid texture, Gloock/Hanken/Martian type.
- Hero shows the live atlas on demand (no 2 MB WebGL until asked), with a full-screen link.
- Film section with exact chapter seeking, current-chapter tracking and an on-screen-text alternative; the MP4 is re-encoded with a keyframe every 0.5 s and `faststart` for smooth seeking.
- Plugin section with the four stages, download, visible SHA-256 with copy button, `SHA256SUMS.txt`, and install notes for Codex and Claude-style agents.
- New credits page with planetary map terms, fonts, software and craft sources; "Design pass by Picasso" credit.

## 0.1.3

- First public-ready snapshot: interactive atlas, 40-second film, and Motion & 3D Artifacts 0.1.3 with reuse-first asset discovery and the MIT notice.
