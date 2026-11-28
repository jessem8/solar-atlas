---
name: motion-3d-artifacts
description: Create and review original interactive 3D artifacts, spatial explainers, and cinematic motion films. Use for an artifact whose story or interaction depends on a 3D scene or authored motion, or when asked to inspect or improve this plugin. Preserve the existing renderer when editing a project.
license: MIT
metadata:
  version: "0.2.0"
---

# Motion & 3D Artifacts

The plugin code and guidance are distributed under the [MIT License](references/LICENSE.txt). The craft stage adapts credited MIT-licensed rules; see [design sources](references/design-sources.md).

## Choose the operation

- **Create** is the default for an artifact request. Work through the brief, build, render, craft review, creative review, and delivery.
- **Inspect** is a read-only package and capability check. From this skill's actual loaded directory, run [inspect_runtime.py](scripts/inspect_runtime.py) with the host's Python 3. Report the version, resolved skill directory, and renderer hints from the JSON. An executable or launcher detected on disk is not a render check. If Python is unavailable, report the version from this file and mark the runtime probe unavailable. Inspect never creates artifacts, installs tools, or starts an evaluation.
- **Improve** prepares one versioned candidate from an observed reusable defect or completed-run feedback. Read [improvement.md](references/improvement.md). Keep activation under the user's control.

## Create

1. Read the brief, project instructions, and existing renderer. Establish the viewer, desired experience, output formats, and target device. Before authoring new assets, follow [asset discovery](references/asset-discovery.md) to check for existing elements worth using. Consider materially different subjects, staging, or interactions if the brief leaves room.
2. Sketch the focal subject, framing, light, material, type, and main motion beats. Give movement a job such as showing a state change, directing attention, or revealing a spatial relationship. Budget complexity around the part viewers will examine. Keep the reference's general lesson and author the composition and choreography for this brief. Record the source and license of third-party assets.
3. Follow [interactive 3D](references/interactive-3d.md), [video rendering](references/video-rendering.md), or both. Start with the smallest representative scene and verify the capture path before investing in detail. Preserve the host and renderer when extending an existing project.
4. Run the [craft review](references/craft-review.md) on the first working render and again before delivery: the anti-slop count, motion craft (job, easing, duration, springs, interruptibility, performance), and WCAG 2.2 AA access including reduced motion. Fix observed failures before polishing. Asset reuse and rights checks from step 1 still apply to every type face, texture, model and clip you add.
5. Use [creative review](references/creative-review.md) on the rendered result. Iterate on named shots or interactions. Deliver the requested playable formats and editable source where applicable. Include a fallback and credits when needed. State which devices, renderer paths, and checks actually ran.

When the user has authorized an implementation or integration but reserved the benchmark launch separately, run only the installation checks first. Describe the installed version, proposed outputs, and expected resource use. Wait for launch authorization before any benchmark authoring or rendering.

After a completed artifact run, capture the outcome and invite feedback on a specific moment that worked and one that could improve. Keep project-specific corrections in the artifact. Start **Improve** during an authorized improvement session when the feedback exposes a reusable defect. One improvement cycle covers one candidate and one evaluation round.
