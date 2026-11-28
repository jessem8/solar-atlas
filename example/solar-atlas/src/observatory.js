import { Spherical, Vector3 } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BODIES } from './bodies.js';
import { createSolarScene } from './scene.js';

const $ = (id) => document.getElementById(id);
const number = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
const bodyById = new Map(BODIES.map((body) => [body.id, body]));
const shell = document.querySelector('.observatory');
const viewport = $('viewport');
const sceneHost = $('scene');
const reduceMotion = $('reduce-motion');
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stageControls = ['play', 'speed', 'zoom-in', 'zoom-out', 'reset', 'orbits', 'focus', 'tour', 'system-view'];
const catalog = [
  ['Star and planets', ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']],
  ['Dwarf planets', ['ceres', 'pluto', 'haumea', 'makemake', 'eris']],
  ['Moons', ['moon', 'io', 'europa', 'ganymede', 'callisto', 'titan', 'triton']],
  ['Small-body belts', ['asteroid-belt', 'kuiper-belt']],
];
const colors = {
  sun: '#f6ae61', mercury: '#ac9888', venus: '#e9b989', earth: '#7facd4',
  mars: '#dd8568', jupiter: '#d0ac97', saturn: '#eacb99', uranus: '#81c1cb',
  neptune: '#8399e9', io: '#e6bb71', titan: '#d59962', 'kuiper-belt': '#8ea4c8',
};
const stops = ['sun', 'earth', 'moon', 'jupiter', 'saturn', 'neptune', 'kuiper-belt'];

let selectedId = 'saturn';
let view = 'focus';
let engine;
let controls;
let clock = 0;
let playing = false;
let speed = 1;
let queuedFrame = 0;
let lastFrame;
let flight;
let pointerStart;
let tourIndex = -1;
let tourElapsed = 0;

reduceMotion.checked = prefersReducedMotion.matches;
shell.dataset.reducedMotion = String(reduceMotion.checked);
shell.dataset.playing = 'false';
shell.dataset.view = view;
shell.dataset.engine = 'pending';

function announce(message) {
  $('announcement').textContent = message;
}

function catalogueMatch(body, query) {
  return `${body.name} ${body.id} ${body.type}`.toLocaleLowerCase('en').includes(query);
}

function updateSelection() {
  for (const button of document.querySelectorAll('[data-body]')) {
    if (button.dataset.body === selectedId) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  }
}

function populateCatalog() {
  const query = $('search').value.trim().toLocaleLowerCase('en');
  const groups = [];
  for (const [label, ids] of catalog) {
    const matches = ids.map((id) => bodyById.get(id)).filter((body) => body && catalogueMatch(body, query));
    if (!matches.length) continue;
    const group = document.createElement('section');
    group.className = 'object-group';
    const heading = document.createElement('h3');
    heading.className = 'group-heading';
    heading.textContent = label;
    const list = document.createElement('ul');
    list.className = 'object-list';
    for (const body of matches) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'object-item';
      button.dataset.body = body.id;
      const dot = document.createElement('span');
      dot.className = 'object-dot';
      dot.setAttribute('aria-hidden', 'true');
      if (colors[body.id]) dot.style.setProperty('--object-color', colors[body.id]);
      button.append(dot, body.name);
      item.append(button);
      list.append(item);
    }
    group.append(heading, list);
    groups.push(group);
  }
  $('object-groups').replaceChildren(...groups);
  $('no-results').hidden = groups.length > 0;
  updateSelection();
}

function metric(value, unit) {
  return Number.isFinite(value) ? `${number.format(value)} ${unit}` : '—';
}

let detailsShown = false;
function showDetails() {
  const panel = document.querySelector('.details');
  if (panel && detailsShown && !reduceMotion.checked) {
    // Restart the short settle animation; a newer selection interrupts the older one.
    panel.removeAttribute('data-swap');
    void panel.offsetWidth;
    panel.setAttribute('data-swap', '');
  }
  detailsShown = true;
  const body = bodyById.get(selectedId);
  if (!body) return;
  $('object-name').textContent = body.name;
  $('object-type').textContent = body.type;
  $('object-description').textContent = body.description;
  $('object-radius').textContent = metric(body.radiusKm, 'km');
  const parent = bodyById.get(body.parent);
  $('object-distance-label').textContent = parent ? `Distance from ${parent.name}` : 'Distance from Sun';
  $('object-distance').textContent = parent ? metric(body.orbitAroundKm, 'km') : metric(body.distanceAU, 'AU');
  $('object-period').textContent = body.period || '—';
  $('view-label').textContent = view === 'system' ? 'Solar System' : body.name;
  shell.dataset.selected = selectedId;
  shell.dataset.view = view;
  updateSelection();
}

function isBelt(id) {
  return id === 'asteroid-belt' || id === 'kuiper-belt';
}

function cameraPose() {
  if (view === 'system') {
    const eris = engine.position('eris').length();
    const kuiper = engine.radius('kuiper-belt');
    const outer = Math.max(eris, kuiper, 160);
    const fit = Math.max(1, 1.18 / engine.camera.aspect);
    const distance = outer * 2.8 * fit;
    const center = new Vector3();
    const eye = new Vector3(0.52, 0.71, 0.86).setLength(distance);
    return { center, eye, minimum: Math.max(2, outer * 0.12), maximum: distance * 3.3 };
  }
  const center = engine.position(selectedId);
  const radius = Math.max(0.16, engine.radius(selectedId) || 0.16);
  const radial = new Vector3(-center.x, 0, -center.z);
  if (radial.lengthSq() < 1e-6) radial.set(-0.65, 0, 1);
  radial.normalize();
  const tangent = new Vector3(radial.z, 0, -radial.x);
  const direction = radial.multiplyScalar(0.9).addScaledVector(tangent, 0.44);
  direction.y = isBelt(selectedId) ? 0.84 : selectedId === 'saturn' ? 0.44 : 0.28;
  const fit = Math.max(1, 1.15 / engine.camera.aspect);
  const apparent = isBelt(selectedId) ? 2.85 : selectedId === 'saturn' ? 6.4 : 3.8;
  const distance = radius * apparent * fit;
  return {
    center,
    eye: center.clone().add(direction.setLength(distance)),
    minimum: radius * (selectedId === 'saturn' ? 2.75 : 1.6),
    maximum: Math.max(distance * 17, radius * 24),
  };
}

function applyPose(pose) {
  controls.target.copy(pose.center);
  engine.camera.position.copy(pose.eye);
  controls.minDistance = pose.minimum;
  controls.maxDistance = pose.maximum;
  controls.update();
}

function aim(immediate = false) {
  if (!controls) return;
  if (immediate || reduceMotion.checked) {
    flight = undefined;
    applyPose(cameraPose());
  } else {
    // Duration follows the size of the move: short hops stay snappy, long
    // dollies get room to breathe (0.6 s to 1.35 s). Interruptible: a new
    // selection starts from wherever the camera is now.
    const target = cameraPose();
    const fromRadius = engine.camera.position.distanceTo(controls.target);
    const toRadius = target.eye.distanceTo(target.center);
    const travel = controls.target.distanceTo(target.center) / Math.max(1e-3, Math.min(fromRadius, toRadius));
    const scale = Math.abs(Math.log(Math.max(1e-3, toRadius) / Math.max(1e-3, fromRadius)));
    flight = {
      eye: engine.camera.position.clone(),
      center: controls.target.clone(),
      progress: 0,
      duration: Math.min(1.35, Math.max(0.6, 0.6 + 0.12 * Math.log1p(travel) + 0.1 * scale)),
    };
  }
  schedule();
}

function selectBody(id, { immediate = false, fromTour = false } = {}) {
  if (!bodyById.has(id)) return;
  if (!fromTour) stopTour();
  selectedId = id;
  view = 'focus';
  showDetails();
  aim(immediate);
  const activeEngine = engine;
  if (activeEngine) {
    activeEngine.prepareBodyTextures([id]).then(({ loaded }) => {
      if (engine !== activeEngine || selectedId !== id) return;
      shell.dataset.surface = loaded.includes(id) ? 'mapped' : 'procedural';
      schedule();
    });
  }
  announce(`${bodyById.get(id).name} selected.`);
}

function setPlaying(value) {
  playing = Boolean(engine && value);
  shell.dataset.playing = String(playing);
  const action = playing ? 'Pause motion' : 'Play motion';
  $('play').setAttribute('aria-label', action);
  $('play').title = action;
  $('play-symbol').hidden = playing;
  $('pause-symbol').hidden = !playing;
  schedule();
}

function tourControls() {
  shell.dataset.tour = tourIndex < 0 ? 'off' : 'on';
  $('tour-label').textContent = tourIndex < 0
    ? 'Guided tour'
    : reduceMotion.checked
      ? (tourIndex + 1 < stops.length ? 'Next tour stop' : 'Finish tour')
      : 'End tour';
  $('step-label').hidden = tourIndex < 0;
  $('step-label').textContent = tourIndex < 0 ? '' : `Stop ${tourIndex + 1} of ${stops.length}`;
  if (!reduceMotion.checked) $('tour').setAttribute('aria-pressed', String(tourIndex >= 0));
  else $('tour').removeAttribute('aria-pressed');
}

function stopTour() {
  tourIndex = -1;
  tourElapsed = 0;
  tourControls();
}

function tourStop(index) {
  if (index >= stops.length) {
    stopTour();
    setPlaying(false);
    announce('Guided tour complete.');
    return;
  }
  tourIndex = index;
  tourElapsed = 0;
  selectBody(stops[index], { fromTour: true });
  tourControls();
  announce(`Tour stop ${index + 1} of ${stops.length}. ${bodyById.get(stops[index]).name}.`);
}

function schedule() {
  if (engine && !queuedFrame) queuedFrame = requestAnimationFrame(frame);
}

function frame(now) {
  queuedFrame = 0;
  if (!engine || !controls) return;
  const delta = lastFrame === undefined ? 0 : Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  if (tourIndex >= 0 && !reduceMotion.checked) {
    tourElapsed += delta;
    if (tourElapsed >= 6.5) tourStop(tourIndex + 1);
  }

  const centerBefore = playing && !flight && view === 'focus' ? engine.position(selectedId) : null;
  if (playing) {
    clock += delta * speed;
    engine.update(clock);
  }
  if (flight) {
    flight.progress = Math.min(1, flight.progress + delta / (flight.duration || 0.79));
    const progress = flight.progress;
    if (progress === 1) {
      applyPose(cameraPose());
      flight = undefined;
    } else {
      // On-screen camera movement uses a strong ease-in-out (quartic), not smoothstep.
      const eased = progress < 0.5 ? 8 * progress ** 4 : 1 - (-2 * progress + 2) ** 4 / 2;
      const pose = cameraPose();
      controls.minDistance = 0.01;
      controls.maxDistance = Infinity;
      const center = new Vector3().lerpVectors(flight.center, pose.center, eased);
      const from = flight.eye.clone().sub(flight.center);
      const to = pose.eye.clone().sub(pose.center);
      // Interpolate distance geometrically so big zooms feel even rather than lurching at the end.
      const radius = Math.exp(Math.log(Math.max(1e-4, from.length())) * (1 - eased) + Math.log(Math.max(1e-4, to.length())) * eased);
      const direction = new Vector3().lerpVectors(from.normalize(), to.normalize(), eased);
      if (direction.lengthSq() < 1e-6) direction.copy(to);
      controls.target.copy(center);
      engine.camera.position.copy(center).add(direction.setLength(radius));
    }
  } else if (centerBefore) {
    const change = engine.position(selectedId).sub(centerBefore);
    controls.target.add(change);
    engine.camera.position.add(change);
  }

  controls.update();
  engine.draw();
  if (playing || flight || (tourIndex >= 0 && !reduceMotion.checked)) schedule();
  else lastFrame = undefined;
}

function zoom(ratio) {
  if (!controls) return;
  stopTour();
  flight = undefined;
  const offset = engine.camera.position.clone().sub(controls.target);
  const distance = Math.max(controls.minDistance, Math.min(controls.maxDistance, offset.length() * ratio));
  engine.camera.position.copy(controls.target).add(offset.setLength(distance));
  controls.update();
  schedule();
}

function keyboardOrbit(event) {
  if (!engine || event.target !== viewport) return;
  const arrows = { ArrowLeft: [-0.17, 0], ArrowRight: [0.17, 0], ArrowUp: [0, -0.17], ArrowDown: [0, 0.17] };
  const motion = arrows[event.key];
  if (motion) {
    event.preventDefault();
    stopTour();
    flight = undefined;
    const offset = engine.camera.position.clone().sub(controls.target);
    const spherical = new Spherical().setFromVector3(offset);
    spherical.theta += motion[0];
    spherical.phi += motion[1];
    spherical.makeSafe();
    engine.camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));
    controls.update();
    schedule();
  } else if (['+', '=', '-'].includes(event.key)) {
    event.preventDefault();
    zoom(event.key === '-' ? 1.24 : 0.8);
  }
}

function setReducedMotion() {
  shell.dataset.reducedMotion = String(reduceMotion.checked);
  stopTour();
  if (reduceMotion.checked) {
    setPlaying(false);
    if (flight) aim(true);
  }
  announce(reduceMotion.checked ? 'Reduced motion on.' : 'Reduced motion off.');
}

function fallback() {
  if (queuedFrame) cancelAnimationFrame(queuedFrame);
  queuedFrame = 0;
  playing = false;
  flight = undefined;
  engine = undefined;
  controls = undefined;
  stopTour();
  shell.dataset.engine = 'fallback';
  shell.dataset.playing = 'false';
  $('fallback').hidden = false;
  $('viewport-help').hidden = true;
  $('key-help').hidden = true;
  $('system-view').hidden = true;
  viewport.setAttribute('aria-label', '3D viewport unavailable');
  for (const id of stageControls) $(id).disabled = true;
  announce('Live 3D is unavailable. The object catalog remains usable.');
}

function setupScene() {
  try {
    engine = createSolarScene(sceneHost, { pixelRatio: Math.min(devicePixelRatio || 1, 1.65) });
    const canvas = engine.renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    controls = new OrbitControls(engine.camera, canvas);
    controls.enableDamping = false;
    controls.enablePan = false;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.9;
    controls.addEventListener('change', schedule);
    controls.addEventListener('start', () => {
      if (tourIndex >= 0) stopTour();
      flight = undefined;
    });
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      fallback();
    });
    canvas.addEventListener('pointerdown', (event) => {
      pointerStart = event.isPrimary ? [event.clientX, event.clientY] : null;
    });
    canvas.addEventListener('pointerup', (event) => {
      if (!pointerStart || !event.isPrimary || event.button !== 0) return;
      const moved = Math.hypot(event.clientX - pointerStart[0], event.clientY - pointerStart[1]);
      pointerStart = undefined;
      if (moved > 6) return;
      const id = engine?.pick(event.clientX, event.clientY);
      if (id && (id !== selectedId || view === 'system')) selectBody(id);
    });
    const resize = () => {
      if (!engine) return;
      const { width, height } = viewport.getBoundingClientRect();
      if (!width || !height) return;
      engine.resize(Math.round(width), Math.round(height));
      schedule();
    };
    new ResizeObserver(resize).observe(viewport);
    resize();
    engine.update(clock);
    applyPose(cameraPose());
    engine.draw();
    shell.dataset.engine = 'ready';
    for (const id of stageControls) $(id).disabled = false;
  } catch (error) {
    console.warn('Solar Atlas switched to catalog view.', error);
    fallback();
  }
}

$('search').addEventListener('input', populateCatalog);
$('search').addEventListener('keydown', (event) => {
  if (event.key !== 'Enter') return;
  document.querySelector('[data-body]')?.focus();
});
$('object-groups').addEventListener('click', (event) => {
  const item = event.target.closest('[data-body]');
  if (item) selectBody(item.dataset.body);
});
$('play').addEventListener('click', () => {
  if (playing) stopTour();
  setPlaying(!playing);
});
$('speed').addEventListener('change', (event) => { speed = Number(event.currentTarget.value); });
$('orbits').addEventListener('change', (event) => {
  engine?.setOrbits(event.currentTarget.checked);
  schedule();
});
$('zoom-in').addEventListener('click', () => zoom(0.8));
$('zoom-out').addEventListener('click', () => zoom(1.24));
$('system-view').addEventListener('click', () => {
  stopTour();
  view = 'system';
  showDetails();
  aim();
  announce('Solar System overview.');
});
$('focus').addEventListener('click', () => selectBody(selectedId));
$('reset').addEventListener('click', () => {
  setPlaying(false);
  clock = 0;
  speed = 1;
  $('speed').value = '1';
  $('orbits').checked = true;
  engine?.setOrbits(true);
  engine?.update(clock);
  selectBody('saturn', { immediate: true });
});
$('tour').addEventListener('click', () => {
  if (tourIndex < 0) {
    tourStop(0);
    if (!reduceMotion.checked) setPlaying(true);
  } else if (reduceMotion.checked) {
    tourStop(tourIndex + 1);
  } else {
    stopTour();
    setPlaying(false);
  }
});
viewport.addEventListener('keydown', keyboardOrbit);
reduceMotion.addEventListener('change', setReducedMotion);
prefersReducedMotion.addEventListener('change', (event) => {
  reduceMotion.checked = event.matches;
  setReducedMotion();
});

populateCatalog();
showDetails();
setupScene();
