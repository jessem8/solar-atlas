import json
import os
import re
import shutil
import sys
from pathlib import Path

skill = Path(__file__).resolve().parents[1]
content = (skill / "SKILL.md").read_text(encoding="utf-8")
frontmatter = content.split("---", 2)[1]
version = re.search(r'^  version: "([^"]+)"$', frontmatter, re.MULTILINE)[1]
configured_launcher = os.environ.get("MOTION_3D_HYPERFRAMES_LAUNCHER")
windows_launcher = (
    Path(os.environ.get("CODEX_HOME", Path.home() / ".codex"))
    / "runtimes"
    / "capability-integration"
    / "design"
    / "hyperframes"
    / "run.ps1"
)
launcher = Path(configured_launcher) if configured_launcher else windows_launcher

print(json.dumps({
    "operation": "motion-3d-artifacts.inspect",
    "version": version,
    "skill_directory": str(skill),
    "python": ".".join(map(str, sys.version_info[:3])),
    "hints": {
        "node_on_path": bool(shutil.which("node")),
        "ffmpeg_on_path": bool(shutil.which("ffmpeg")),
        "ffprobe_on_path": bool(shutil.which("ffprobe")),
        "hyperframes_launcher_present": launcher.is_file(),
        "hyperframes_on_path": bool(shutil.which("hyperframes")),
        "blender_on_path": bool(shutil.which("blender")),
    },
    "render_verified": False,
}))
