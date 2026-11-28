# Solar Atlas · Motion & 3D Artifacts

An interactive 3D field guide to the Solar System, a 40-second fly-through cut from the same scene, and **Motion & 3D Artifacts**, the open-source agent plugin that built them.

**Live site:** https://jessem8.github.io/solar-atlas/ · **Atlas:** https://jessem8.github.io/solar-atlas/atlas/ · **Download:** [motion-3d-artifacts-0.2.0.zip](https://github.com/jessem8/solar-atlas/releases/tag/v0.2.0)

![Solar Atlas landing page: headline "The Solar System, one plate at a time" beside a framed view of Saturn](.github/assets/screenshot-landing.jpg)

## What's here

| Path | What it is |
| --- | --- |
| [`plugin/`](plugin/) | **Motion & 3D Artifacts 0.2.0**, an Agent Plugins package with one skill. It guides a coding agent through interactive 3D and authored motion: find and vet existing assets first, build the smallest true scene, run a craft review (anti-slop, motion craft, WCAG 2.2 AA), then a creative review and an honest delivery report. Upgrades wait for the user's approval of an exact checksum. |
| [`example/solar-atlas/`](example/solar-atlas/) | Source for the Solar Atlas observatory and film: Three.js scene, GSAP timeline, procedural surfaces, credited NASA maps, synthesized score. Builds a single offline HTML file. |
| [`site/`](site/) + [`tools/build_site.py`](tools/build_site.py) | Landing and credits page templates and the build that assembles `docs/`. |
| [`docs/`](docs/) | The built GitHub Pages site (atlas, film, plugin download, credits). |

## Install the plugin

Download `motion-3d-artifacts-0.2.0.zip` from the [release](https://github.com/jessem8/solar-atlas/releases/tag/v0.2.0) or the [site](https://jessem8.github.io/solar-atlas/#plugin) and check it:

```sh
sha256sum motion-3d-artifacts-0.2.0.zip
# acb120c3b3f4cbeee953ddb41033d2de989ecec1ef526089e5fb3beb3d4b6138
```

PowerShell: `Get-FileHash motion-3d-artifacts-0.2.0.zip`. The zip is built deterministically from `plugin/`, so `python tools/build_site.py` reproduces the same hash.

Unzip it. The folder with `plugin.json` is the plugin root; the skill is `skills/motion-3d-artifacts`.

- **Codex:** add the plugin root through a local plugin marketplace, or copy `skills/motion-3d-artifacts` into `~/.codex/skills/`. Start a new session and ask it to *inspect motion-3d-artifacts* to confirm version 0.2.0.
- **Claude-style agents:** copy `skills/motion-3d-artifacts` into `~/.claude/skills/` (all projects) or `.claude/skills/` (one repository).
- **Any agent that reads `SKILL.md`:** point its skills directory at the same folder. The skill is Markdown plus one optional Python probe (`scripts/inspect_runtime.py`).

Then ask for something like: *"Build an interactive 3D exhibit of a desk lamp with a 20-second turntable film."*

## Build the example and the site

```sh
cd example/solar-atlas
npm ci
npm run score                       # synthesizes assets/score.wav
node build.mjs ./delivery ./movie   # delivery/solar-atlas.html + HyperFrames composition in movie/
cd ../..
python tools/build_site.py --atlas example/solar-atlas/delivery/solar-atlas.html --film path/to/solar-atlas.mp4
```

The film is rendered from `movie/` with HyperFrames and FFmpeg; see [the example README](example/solar-atlas/README.md) for the render and web-encode commands. The published MP4 is attached to the v0.2.0 release and served from `docs/media/`.

![Solar Atlas observatory showing Jupiter selected, with the object catalog on the left and measurements on the right](.github/assets/screenshot-atlas.jpg)

## Credits

Solar Atlas and Motion & 3D Artifacts are projects by **Jessem Abbedi** ([@jessem8](https://github.com/jessem8)). Design pass for v0.2.0 by **Picasso**.

- **Planetary maps:** NASA Blue Marble (NASA GSFC, Reto Stöckli and Robert Simmon; via NOAA Science On a Sphere), LRO LOLA albedo and elevation (NASA GSFC, LRO LOLA Science Team, NASA PDS Geosciences Node), Cassini Jupiter map PIA07782 (NASA/JPL/Space Science Institute). Per-asset sources, adaptations and usage guidelines: [credits page](https://jessem8.github.io/solar-atlas/credits.html) and [`credits.json`](example/solar-atlas/assets/planet-maps/credits.json).
- **Science references:** NASA Solar System facts, JPL planetary and satellite physical parameters.
- **Type:** Gloock, Hanken Grotesk and Martian Mono, SIL Open Font License 1.1.
- **Software:** Three.js (MIT), GSAP (GreenSock standard license), esbuild (MIT, build only), HyperFrames (film render).
- **Craft sources for the plugin's review stage:** [Uizze](https://uizze.com/ai-ui-slop), [ThinkUI](https://thinkui.xyz/skills), [Taste Skill](https://github.com/Leonxlnx/taste-skill) (MIT), [Emil Kowalski's skills](https://github.com/emilkowalski/skills) (MIT), [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) (MIT). See [design-sources.md](plugin/skills/motion-3d-artifacts/references/design-sources.md) and [THIRD_PARTY_NOTICES.md](plugin/skills/motion-3d-artifacts/references/THIRD_PARTY_NOTICES.md).

Sizes, distances, positions and playback time in Solar Atlas are schematic.

## License

[MIT](LICENSE) for the plugin, site and example code. Planetary maps, fonts and third-party libraries keep their own terms, listed above. See [CHANGELOG.md](CHANGELOG.md) for release notes.
