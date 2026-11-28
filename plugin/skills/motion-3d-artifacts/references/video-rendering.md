# Video rendering

For new authored video use a project-pinned HyperFrames runtime when the host provides it. On hosts with an existing pinned launcher, use that launcher. The portable skill does not depend on a machine-specific path. Keep an established Remotion or other timeline renderer when editing a project. Confirm the installed renderer's command and output support before choosing export options.

1. Define the intended duration, resolution, timing, delivery format, and major beats. Preserve sources, licensed assets, dependency pins, and the actual render command. For a shared scene, have the browser and exporter call the same update function with explicit time and a fixed seed. Keep randomness, procedural motion, and camera motion independent of wall-clock time.
2. Wait for required fonts, textures, geometry, video and audio before first capture. Connect the renderer's supported seek mechanism to both scene state and a paint call. An interactive animation loop can preview correctly while a renderer captures a stale canvas. When seeking, apply the authored state before painting. Capture an initial still and sample a later frame, then an earlier one, then the same later frame again. Compare the repeat in the same environment.
3. Sample each beat, the transition seams, and the last frame. Inspect the actual encoded export from start to finish, including audio when present. Record the format, resolution, frame rate, duration, actual render environment, and any skipped check. Use FFprobe or an equivalent when available to confirm media metadata. A static capture or a successful lint does not establish motion quality.

[HyperFrames deterministic rendering](https://github.com/heygen-com/hyperframes/blob/main/docs/concepts/determinism.mdx)  
[HyperFrames Three.js seek example](https://github.com/heygen-com/hyperframes/blob/main/registry/blocks/spiral-galaxy/spiral-galaxy.html)
