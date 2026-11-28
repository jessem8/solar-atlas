# Craft review: taste, motion and access

Run this stage after the first working render and again before delivery. It sits between building and the [creative review](creative-review.md). Each check names something you can observe in the rendered artifact. Record every line as observed pass, observed failure, or unverified, and fix failures before you polish anything else. Do not replace evidence with an aesthetic score, and never ask a model to "make it look better": give it the failed checks instead.

Sources and credits for these rules are in [design-sources.md](design-sources.md).

## 1. Decide before you draw

- Name the one element that wins each screen or shot. A stranger should be able to name it too.
- Write the system down before styling: one accent colour with a job, one neutral family (warm or cool, not both), one radius scale, one icon set, one display face and one text face. Use what the project already has before inventing.
- Ask: would this screen make sense, unchanged, for a competitor's product? If yes, it is not specific yet. Put the real subject on screen: the actual scene, render, data or product, not a mood.
- Use real content. No placeholder names, lorem ipsum, invented quotes, fake round numbers or reviews nobody wrote.

## 2. Anti-slop count

Count, don't argue about taste. Targets in brackets. A deliberate brand choice that someone can explain is not slop; a default nobody chose is.

| Sign | Target | Fix |
| --- | --- | --- |
| Distinct accent hues | 1 | Lock one accent for primary actions and focus. |
| Purple/indigo or mesh gradients without a brand reason | 0 | Flat brand colour. |
| Frosted glass or glow on every card | 0 | Keep blur for the one floating surface that needs it. |
| Corner radii outside the stated scale | 0 | State the scale (e.g. 4 / 8 / pill) and apply it. |
| Emoji or sparkle icons in navigation, buttons, headings | 0 | One real icon set. |
| Labels for the same action ("Get started", "Start now") | 1 per action | One verb + object per action. |
| Default type (Inter/system everywhere, one stray serif word) | 0 | A chosen display + text pairing, self-hosted, licence checked. |
| Hero, three feature cards, testimonial template | 0 | Compose around the subject. |
| Only the happy path | 0 missing | Design loading, empty, error, retry and overflow states with real content. |
| Fade-in on every section, parallax on text, scroll-jacking | 0 | Motion only where it explains something. |

## 3. Motion craft

Give each movement a job: spatial continuity, state change, explanation, feedback, or preventing a jarring jump. "It looks cool" is not a job for something people see many times.

- **Frequency.** Actions repeated constantly (keyboard shortcuts, search, list navigation) get no or minimal animation. Occasional surfaces (panels, dialogs, camera moves) get standard motion. Rare moments (first load, a film beat) can carry delight.
- **Easing.** Entering or exiting: strong ease-out, e.g. `cubic-bezier(0.23, 1, 0.32, 1)`. Moving on screen or camera flights: strong ease-in-out, e.g. `cubic-bezier(0.77, 0, 0.175, 1)` or a quartic. Hover and colour: `ease`. Constant motion (orbits, progress): linear. Never `ease-in` on interface feedback.
- **Duration.** Press feedback 100–160 ms; tooltips 125–200 ms; menus 150–250 ms; panels and dialogs 200–500 ms. Interface motion stays under 300 ms unless it is a panel, a dialog or an authored film beat. Scale camera flights with the distance travelled instead of using one fixed time.
- **Physicality.** Nothing appears from `scale(0)`: start at 0.95–0.97 with opacity. Pressable controls answer with `scale(0.97)` on `:active`. Popovers scale from their trigger; dialogs from the centre.
- **Springs.** Use for drag, momentum and gestures the user may reverse; keep bounce 0.1–0.3. Springs keep velocity when interrupted.
- **Interruptibility.** A new input retargets motion from its current state. Prefer CSS transitions or WAAPI over keyframes for anything triggered repeatedly. In 3D, start a new camera flight from the camera's current pose.
- **Performance.** Animate `transform` and `opacity` (plus `clip-path` where needed). Never `transition: all`; list properties. Render 3D on demand, cap device pixel ratio, decode large textures when their object is first shown, and stop the loop when nothing moves.
- **Shared scene, seekable time.** Drive film and interactive from the same time-parameterised update so seeking lands on the authored state. Encode delivered video with short keyframe intervals and `faststart` so scrubbing is smooth on the web.
- **Review.** Watch motion at reduced speed and frame by frame, then once at full speed the next day if you can.

## 4. Access (WCAG 2.2 AA)

- **Reduced motion.** Honour `prefers-reduced-motion` and offer an in-artifact toggle. Under reduced motion, camera cuts instead of flies, loops pause, and nothing stays hidden waiting for an animation.
- **Pause.** Anything that moves for more than five seconds alongside other content has a visible pause or stop control.
- **Contrast.** Body text at least 4.5:1, large text and essential UI boundaries 3:1. Measure on the real background, including text over 3D or video.
- **Keyboard.** Every control reachable with Tab in a sensible order, a skip link first, visible `:focus-visible` rings (2 px, 3:1 against neighbours) that sticky bars never cover. 3D views offer keyboard orbit/zoom and an HTML path to the same information.
- **Targets.** At least 24 × 24 CSS px (WCAG 2.5.8); aim for 44 px on touch.
- **Semantics.** Buttons for actions, links for navigation, labels on inputs, `aria-label` on icon-only buttons, `aria-hidden` on decorative icons, `aria-live="polite"` for status changes, headings in order, `lang`, title and description set.
- **Media.** Video has native or labelled custom controls, keyboard seeking, a poster, and a text alternative for meaningful on-screen text.
- **Layout.** No horizontal scroll at 320 px; check 390 px and 1440 px at least; text survives 200 % zoom; `env(safe-area-inset-*)` on full-bleed layouts; never disable zoom.

## 5. Gate before "done"

Answer each in one line. A "no" is remaining work, not a reason to lower the bar.

1. **Specific:** what makes this unmistakably about this subject?
2. **States:** were loading, empty, error, fallback and overflow seen with real content?
3. **Content:** any placeholder, invented figure or uncredited asset left?
4. **Hierarchy:** which one element wins, at desktop and at phone width?
5. **Motion:** does each animation have a job, the right curve, and a reduced-motion path?
6. **Access:** keyboard path, focus rings, contrast and targets checked in the render, not the code?
7. **Honest limits:** what was not rendered, not tested on a real device, or not fixed?
