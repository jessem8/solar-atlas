"""Build the GitHub Pages tree in docs/ and the plugin zip.

Usage:
    python tools/build_site.py --atlas example/solar-atlas/delivery/solar-atlas.html --film path/to/solar-atlas.mp4

The plugin zip is deterministic (sorted names, stored, fixed timestamps), so the
SHA-256 shown on the site can be reproduced from plugin/ at any commit.
"""
import argparse
import hashlib
import html
import io
import json
import re
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugin"
SITE = ROOT / "site"
DOCS = ROOT / "docs"
EXAMPLE = ROOT / "example" / "solar-atlas"
REPO_URL = "https://github.com/jessem8/solar-atlas"
SKILL = "skills/motion-3d-artifacts/"
SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json"


def read_package():
    return {p.relative_to(PLUGIN).as_posix(): p.read_bytes() for p in sorted(PLUGIN.rglob("*")) if p.is_file()}


def validate(files):
    assert {"plugin.json", SKILL + "SKILL.md", SKILL + "scripts/inspect_runtime.py"} <= set(files), "package incomplete"
    manifest = json.loads(files["plugin.json"])
    assert manifest["$schema"] == SCHEMA and manifest["name"] == "motion-3d-artifacts"
    version = manifest["version"]
    assert re.fullmatch(r"\d+\.\d+\.\d+", version)
    front = files[SKILL + "SKILL.md"].split(b"---", 2)[1]
    assert f'  version: "{version}"'.encode() in front, "SKILL.md version differs from plugin.json"
    for name, data in files.items():
        allowed = name in ("plugin.json", SKILL + "SKILL.md") or name.startswith(
            tuple(SKILL + d for d in ("references/", "scripts/", "assets/")))
        assert allowed, f"unexpected package file: {name}"
        if name.endswith(".md"):
            for target in re.findall(rb"\]\(([^)\s]+)\)", data):
                url = target.decode()
                if "://" in url or url.startswith("#"):
                    continue
                linked = (Path(name).parent / url.split("#")[0]).as_posix()
                assert linked in files, f"broken link {url} in {name}"
    return version


def archive(files):
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w", compression=zipfile.ZIP_STORED) as bundle:
        for name, data in sorted(files.items()):
            item = zipfile.ZipInfo(name)
            item.create_system = 3
            item.external_attr = 0o100644 << 16
            bundle.writestr(item, data)
    return stream.getvalue()


def map_rows():
    credits = json.loads((EXAMPLE / "assets" / "planet-maps" / "credits.json").read_text(encoding="utf-8"))
    rows = []
    for item in credits["assets"]:
        url = item["source"]
        assert url.startswith("https://")
        detail = " · ".join(str(item[k]) for k in ("credit", "adaptation") if item.get(k))
        guide = item.get("usageGuidelines", "")
        terms = f' <a href="{html.escape(guide, quote=True)}">Source usage guidelines</a>' if guide.startswith("https://") else ""
        rows.append(f'      <li><a href="{html.escape(url, quote=True)}">{html.escape(item["title"])}</a>'
                    f'<p>{html.escape(detail)}{terms}</p></li>')
    return "\n".join(rows)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--atlas", required=True, type=Path)
    parser.add_argument("--film", required=True, type=Path)
    args = parser.parse_args()

    files = read_package()
    version = validate(files)
    zipped = archive(files)
    checksum = hashlib.sha256(zipped).hexdigest()

    if DOCS.exists():
        shutil.rmtree(DOCS)
    for sub in ("atlas", "media", "downloads", "fonts"):
        (DOCS / sub).mkdir(parents=True)
    (DOCS / ".nojekyll").write_bytes(b"")

    landing = (SITE / "index.html").read_text(encoding="utf-8")
    for key, value in {"__PLUGIN_SHA256__": checksum, "__PLUGIN_VERSION__": version,
                       "__PLUGIN_KB__": str(round(len(zipped) / 1024)), "__REPO_URL__": REPO_URL}.items():
        assert key in landing, key
        landing = landing.replace(key, value)
    assert "__" not in re.sub(r"<script.*?</script>", "", landing, flags=re.S).replace("__proto__", ""), "unfilled placeholder"
    (DOCS / "index.html").write_text(landing, encoding="utf-8")
    credits = (SITE / "credits.html").read_text(encoding="utf-8").replace("__MAP_ROWS__", map_rows()).replace("__REPO_URL__", REPO_URL)
    (DOCS / "credits.html").write_text(credits, encoding="utf-8")
    for name in ("site.css", "site.js"):
        shutil.copyfile(SITE / name, DOCS / name)
    shutil.copyfile(SITE / "media" / "saturn.webp", DOCS / "media" / "saturn.webp")
    shutil.copyfile(SITE / "media" / "poster.jpg", DOCS / "media" / "poster.jpg")
    shutil.copyfile(args.film, DOCS / "media" / "solar-atlas.mp4")
    shutil.copyfile(args.atlas, DOCS / "atlas" / "index.html")
    for font in (EXAMPLE / "assets" / "fonts").iterdir():
        shutil.copyfile(font, DOCS / "fonts" / font.name)
    (DOCS / f"downloads/motion-3d-artifacts-{version}.zip").write_bytes(zipped)
    (DOCS / "downloads/SHA256SUMS.txt").write_text(f"{checksum}  motion-3d-artifacts-{version}.zip\n", encoding="utf-8")
    (DOCS / "plugin-license.txt").write_bytes(files[SKILL + "references/LICENSE.txt"])

    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    if checksum not in readme:
        print(f"WARNING: README.md does not show the current checksum {checksum}")
    print(json.dumps({"version": version, "sha256": checksum, "bytes": len(zipped),
                      "files": sorted(p.relative_to(DOCS).as_posix() for p in DOCS.rglob("*") if p.is_file())}, indent=2))


if __name__ == "__main__":
    main()
