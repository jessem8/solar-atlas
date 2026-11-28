import { Vector3 } from "three";
import { createSolarScene } from "./scene.js";

const DURATION = 40;
const shots = [
  { start: 0, target: "sun", type: "01 / The central star", title: "A star at the center",
    caption: "Rising and sinking plasma gives the visible surface its granular texture.",
    before: [5.5, 2.4, 15], after: [9, 4.2, 12.6], shift: .26, visible: ["sun"] },
  { start: 7, target: "earth", type: "02 / The inner system", title: "Earth and its Moon",
    caption: "A single star lights both worlds. Their changing angles give us the Moon’s phases.",
    before: [7.5, 4.6, 12.8], after: [5, 3.9, 9.2], shift: .30, visible: ["earth", "moon"] },
  { start: 15, target: "jupiter", type: "03 / The giant planets", title: "Jupiter's storm bands",
    caption: "Cloud bands race in opposite directions around the largest planet.",
    before: [8.5, 5.2, 22], after: [12, 3.5, 16.5], shift: .28, visible: ["jupiter"] },
  { start: 22, target: "saturn", type: "04 / The giant planets", title: "The rings of Saturn",
    caption: "Countless pieces of ice and rock gather into a disk far wider than the planet.",
    before: [13, 10.5, 25], after: [9.5, -3.1, 23], shift: .28, visible: ["saturn"] },
  { start: 33, target: "sun", type: "05 / Beyond Neptune", title: "Into the outer dark",
    caption: "The Kuiper Belt holds icy worlds beyond Neptune, including Pluto and Makemake.",
    before: [96, 165, 174], after: [135, 200, 228], shift: .10, atlas: true },
];
const labels = Object.fromEntries(["chapter", "type", "title", "caption", "copy", "cut", "progress"].map(id => [id, document.getElementById(id)]));
const world = createSolarScene(document.getElementById("world"), { pixelRatio: 1, cinematic: true });
const up = new Vector3(0, 1, 0);
const cameraOffset = new Vector3();
const startOffset = new Vector3();
const finishOffset = new Vector3();
const cameraTarget = new Vector3();
const right = new Vector3();
const annotatedBodies = ["jupiter", "saturn", "neptune"];
const atlasLabels = document.getElementById("atlas-labels");
const projectedBody = new Vector3();
let displayed = -1;
world.resize(1920, 1080);
world.update(shots[1].start * .33 + 9);
const firstEarth = world.position("earth");
const earthLit = new Vector3(-firstEarth.x, 0, -firstEarth.z).normalize();
const earthTangent = new Vector3(-earthLit.z, 0, earthLit.x);
const moonSide = world.position("moon").sub(firstEarth).dot(earthTangent) < 0 ? -1 : 1;

function smooth(value) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

function orient(offset, target) {
  if (target === "sun") return offset;
  const body = world.position(target);
  const radial = new Vector3(body.x, 0, body.z).normalize();
  if (radial.lengthSq() === 0) return offset;
  const lit = radial.negate();
  const tangent = new Vector3(-lit.z, 0, lit.x);
  if (target === "earth") tangent.multiplyScalar(moonSide);
  const { x, y, z } = offset;
  offset.copy(lit).multiplyScalar(z).addScaledVector(tangent, x);
  offset.y = y;
  return offset;
}

function show(seconds) {
  const t = Math.max(0, Math.min(DURATION, seconds));
  let index = shots.length - 1;
  while (t < shots[index].start) index--;
  const shot = shots[index];
  const end = shots[index + 1]?.start ?? DURATION;
  const elapsed = t - shot.start;
  const life = elapsed / (end - shot.start);
  if (displayed !== index) {
    world.setVisibleBodies(shot.visible || null);
    world.setOrbits(Boolean(shot.atlas));
  }
  world.update(shot.atlas ? 48 + t * .29 : t * .33 + 9);
  const center = world.position(shot.target);
  startOffset.fromArray(shot.before);
  finishOffset.fromArray(shot.after);
  cameraOffset.lerpVectors(startOffset, finishOffset, smooth(life));
  orient(cameraOffset, shot.target);
  world.camera.position.copy(center).add(cameraOffset);
  right.copy(cameraOffset).negate().cross(up).normalize();
  cameraTarget.copy(center).addScaledVector(right, -cameraOffset.length() * shot.shift);
  if (shot.atlas) cameraTarget.y += 4;
  world.camera.lookAt(cameraTarget);
  world.camera.updateMatrixWorld();
  atlasLabels.hidden = !shot.atlas;
  if (shot.atlas) {
    for (const id of annotatedBodies) {
      const label = atlasLabels.querySelector("[data-body='" + id + "']");
      projectedBody.copy(world.position(id)).project(world.camera);
      const x = (projectedBody.x * .5 + .5) * 1920;
      const y = (.5 - projectedBody.y * .5) * 1080;
      label.hidden = x < 760 || x > 1750 || y < 150 || y > 890;
      label.style.transform = "translate(" + Math.round(x + 24) + "px," + Math.round(y - 18) + "px)";
    }
  }
  world.draw();
  if (displayed !== index) {
    labels.chapter.textContent = "FIELD OBSERVATION " + (index + 1) + " / " + shots.length;
    labels.type.textContent = shot.type;
    labels.title.textContent = shot.title;
    labels.caption.textContent = shot.caption;
    displayed = index;
  }
  labels.copy.style.opacity = smooth((elapsed - .16) / .64).toFixed(4);
  const fadeIn = index === 0 ? 0 : 1 - smooth(elapsed / .32);
  const fadeOut = index === shots.length - 1 ? 0 : 1 - smooth((end - t) / .26);
  labels.cut.style.opacity = Math.max(fadeIn, fadeOut).toFixed(4);
  labels.progress.style.width = (t / DURATION * 100).toFixed(3) + "%";
}

window.solarAtlasReady = world.prepareBodyTextures(["earth", "moon", "jupiter"]).then(result => {
  document.documentElement.dataset.mappedBodies = result.loaded.join(",");
  show(0);
  const clock = { get seconds() { return this.current ?? 0; }, set seconds(value) {
    this.current = value;
    show(value);
  } };
  const timeline = window.gsap.timeline({ paused: true });
  timeline.to(clock, { seconds: DURATION, duration: DURATION, ease: "none" }, 0);
  return { timeline };
});
