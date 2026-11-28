# Solar Atlas source

Solar Atlas is a project by Jessem Abbedi. Design pass by Picasso (v0.2.0).

Open the generated solar-atlas.html in a WebGL2-capable browser. The HTML contains the application and its assets. The catalog and field notes remain usable if WebGL2 is unavailable. In the published preview, the atlas is at atlas/index.html and its home and credits links lead back to the site.

To edit the project, use Node.js and run the following from the extracted source directory.

~~~text
npm ci
npm run score
node build.mjs ./delivery ./movie
~~~

The source includes a clean fallback image that the build embeds in the offline HTML. The build writes the interactive HTML to delivery and the HyperFrames composition to movie.

For the film use HyperFrames 0.8.106 with FFmpeg and a supported local renderer. Run HyperFrames with render ./movie --fps 30 --browser-gpu --experimental-fast-capture=false --strict --quality looks --output ./solar-atlas.mp4. The composition is 1920×1080 and 40 seconds long. It shares the atlas scene and waits for the local planet textures before the film timeline is registered. Synthetic score sources are in score.mjs.

The Earth, Moon, and Jupiter map files and asset-by-asset credits are in assets/planet-maps. The atlas decodes and uploads the applicable maps as those objects are selected. The base procedural materials remain available if decoding fails. Solar granulation, Earth clouds, Saturn's rings, the starfield, and the belts were made for the project. The app and film use local packaged assets.

The artwork is a schematic illustration. Scene distances, relative sizes, and time are remapped. Orbit positions do not represent an ephemeris. The catalog includes selected satellites and two belt regions, rather than every known small body.

## Scientific references

- [NASA Solar System facts](https://science.nasa.gov/solar-system/solar-system-facts/) and [planet overview](https://science.nasa.gov/solar-system/planets/)
- [JPL planetary physical parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html) and [planetary satellite physical parameters](https://ssd.jpl.nasa.gov/sats/phys_par/)
- [NASA dwarf planets](https://science.nasa.gov/dwarf-planets/), [Saturn](https://science.nasa.gov/saturn/facts/), and [Kuiper Belt](https://science.nasa.gov/solar-system/kuiper-belt/)

Three.js and GSAP power rendering and seekable motion. Their distribution notices are in licenses/. esbuild is used only to build the package.

## Design pass v0.2.0 (Picasso)

- Type: Gloock (display), Hanken Grotesk (text) and Martian Mono (data labels), subset to Latin, self-hosted from `assets/fonts` and inlined by `build.mjs` so the atlas stays a single offline file. All three are under the SIL Open Font License 1.1; the licence texts sit beside the fonts.
- Motion: tokenised easing (strong ease-out for feedback, ease-in-out for movement), press feedback at `scale(0.97)`, explicit transition properties, a short interruptible settle on the detail panel, and camera flights whose duration scales with the distance travelled (0.6–1.35 s, quartic ease-in-out, geometric zoom interpolation). A new selection retargets from the current camera pose.
- Access: `prefers-reduced-motion` and the in-app toggle switch flights to cuts and stop CSS motion; stronger focus-visible rings; 44 px touch targets on coarse pointers and phone widths.
- Performance: unchanged on-demand rendering, capped pixel ratio, and planet maps decoded only when their object is first selected.
- Film for the web: the published MP4 is re-encoded with a keyframe every 0.5 s and `faststart` so seeking is smooth:

~~~text
ffmpeg -i solar-atlas.mp4 -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -g 15 -keyint_min 15 -sc_threshold 0 -c:a copy -movflags +faststart solar-atlas-web.mp4
~~~
