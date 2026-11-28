import { build } from "esbuild";
import { readFile, mkdir, writeFile, copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";

const root = fileURLToPath(new URL(".", import.meta.url));
const target = resolve(process.argv[2] || join(root, "delivery"));
const film = resolve(process.argv[3] || join(root, "movie"));
const work = [
  mkdir(target, { recursive: true }),
  mkdir(film, { recursive: true }),
];
await Promise.all(work);

async function bundle(entry) {
  const result = await build({
    entryPoints: [join(root, "src", entry)],
    absWorkingDir: root,
    bundle: true,
    format: "iife",
    loader: { ".webp": "dataurl", ".jpg": "dataurl", ".png": "dataurl" },
    minify: true,
    legalComments: "inline",
    write: false,
    target: "es2022",
  });
  return result.outputFiles[0].text;
}

const [filmSource, filmHTML, gsap] = await Promise.all([
  bundle("film.js"),
  readFile(join(root, "film.html"), "utf8"),
  readFile(join(root, "node_modules/gsap/dist/gsap.min.js"), "utf8"),
]);
await Promise.all([
  writeFile(join(film, "index.html"), filmHTML),
  writeFile(join(film, "film.js"), gsap + "\n" + filmSource),
  copyFile(join(root, "assets/score.wav"), join(film, "score.wav")),
]);

if (!process.env.SOLAR_ATLAS_FILM_ONLY) {
  const [appSource, appHTML, appCSS] = await Promise.all([
    bundle("observatory.js"),
    readFile(join(root, "index.html"), "utf8"),
    readFile(join(root, "src/ui.css"), "utf8"),
  ]);
  // Self-hosted OFL fonts are inlined so the atlas stays a single offline file.
  let css = appCSS;
  css = await (async () => {
    let out = css;
    const names = [...new Set([...css.matchAll(/\.\/fonts\/([a-z0-9-]+\.woff2)/g)].map((m) => m[1]))];
    for (const name of names) {
      const data = await readFile(join(root, "assets/fonts", name));
      out = out.split("./fonts/" + name).join("data:font/woff2;base64," + data.toString("base64"));
    }
    return out;
  })();
  let page = appHTML
    .replace(/<link\b[^>]*href=["'](?:\.\/)?src\/ui\.css["'][^>]*>/i, () => "<style>\n" + css + "\n</style>")
    .replace(/<script\b[^>]*src=["'](?:\.\/)?src\/observatory\.js["'][^>]*>\s*<\/script>/i,
      () => "<script>\n" + appSource.replace(/<\/script/gi, "<\\/script") + "\n</script>");
  if (page === appHTML || /\b(?:href|src)=["'](?:\.\/)?src\//.test(page)) {
    throw new Error("App bundle is not self-contained");
  }
  const poster = join(root, "assets/solar-atlas-fallback.jpg");
  let bytes;
  try {
    bytes = await readFile(poster);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  page = bytes
    ? page.replace(/(?:\.\/)?solar-atlas-fallback\.jpg/g, "data:image/jpeg;base64," + bytes.toString("base64"))
    : page.replace(/url\(["']?(?:\.\/)?solar-atlas-fallback\.jpg["']?\)/g, "none");
  await writeFile(join(target, "solar-atlas.html"), page);
}
