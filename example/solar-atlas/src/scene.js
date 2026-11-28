import * as THREE from 'three';
import { BODIES } from './bodies.js';
import { decodePlanetMap, planetMaps } from './planet-assets.js';

const TAU = Math.PI * 2;
const radians = Math.PI / 180;
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function randomSource(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let n = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    n = n + Math.imul(n ^ (n >>> 7), 61 | n) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

function field(seed) {
  const size = 64;
  const random = randomSource(seed);
  const cells = Float32Array.from({ length: size * size }, random);
  const cell = (x, y) => cells[((y & (size - 1)) * size + x) & (size * size - 1)];
  return (u, v, xPeriod, yPeriod) => {
    const x = u * xPeriod;
    const y = v * yPeriod;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const wrap = (i) => (i % xPeriod + xPeriod) % xPeriod;
    const a = wrap(ix);
    const b = wrap(ix + 1);
    const fx = smooth(0, 1, x - ix);
    const fy = smooth(0, 1, y - iy);
    return lerp(lerp(cell(a, iy), cell(b, iy), fx), lerp(cell(a, iy + 1), cell(b, iy + 1), fx), fy);
  };
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function rgb(hex) {
  return [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
}

function paletteColor(palette, amount) {
  const index = clamp(amount) * (palette.length - 1);
  const left = Math.floor(index);
  const right = Math.min(left + 1, palette.length - 1);
  return palette[left].map((channel, i) => lerp(channel, palette[right][i], index - left));
}

function imageTexture(canvas, renderer) {
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
  return map;
}

function mappedTexture(image, renderer, colorSpace) {
  const map = new THREE.Texture(image);
  map.colorSpace = colorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
  map.needsUpdate = true;
  return map;
}

const landPolygons = [
  // Point pairs are stylized longitude and latitude, not a navigational map.
  [[-168,65],[-155,60],[-143,59],[-137,58],[-128,53],[-124,44],[-117,32],[-109,26],[-103,19],[-91,18],[-83,10],[-79,9],[-84,16],[-87,21],[-96,25],[-97,30],[-89,30],[-82,25],[-79,30],[-76,35],[-66,43],[-57,48],[-63,54],[-62,59],[-76,60],[-84,53],[-95,58],[-91,64],[-107,67],[-123,70],[-145,68],[-160,71]],
  [[-81,9],[-73,12],[-66,9],[-59,9],[-52,4],[-47,-1],[-35,-6],[-37,-14],[-43,-23],[-49,-28],[-55,-37],[-62,-40],[-64,-49],[-69,-54],[-75,-49],[-73,-40],[-71,-28],[-70,-18],[-75,-12],[-81,-5]],
  [[-73,77],[-60,83],[-36,83],[-22,78],[-18,72],[-22,66],[-39,60],[-48,60],[-57,66],[-62,72]],
  [[-18,28],[-12,34],[1,37],[12,33],[24,32],[33,29],[35,23],[42,13],[51,11],[44,3],[40,-8],[35,-16],[31,-24],[25,-34],[18,-35],[13,-29],[11,-17],[12,-6],[7,4],[-4,5],[-10,8],[-16,14],[-17,22]],
  [[-10,36],[-9,43],[-5,48],[5,53],[10,60],[18,59],[15,66],[24,71],[32,70],[36,65],[45,67],[55,72],[70,73],[81,71],[92,76],[111,75],[129,72],[143,72],[163,70],[179,68],[179,61],[165,61],[155,55],[141,57],[138,50],[132,45],[125,39],[122,30],[116,23],[110,19],[108,9],[102,2],[101,9],[96,18],[88,23],[82,15],[77,7],[72,17],[67,23],[60,24],[57,18],[50,15],[44,17],[39,23],[35,30],[38,36],[30,40],[26,39],[24,35],[20,40],[15,38],[10,43],[5,43],[1,42],[-4,36]],
  [[113,-22],[116,-32],[125,-34],[135,-32],[149,-39],[153,-29],[153,-22],[146,-17],[143,-11],[138,-13],[137,-18],[129,-15],[123,-17]],
  [[48,-12],[51,-17],[47,-25],[43,-24],[44,-16]],
  [[130,32],[133,37],[139,41],[143,46],[145,43],[141,36],[136,33]],
  [[-10,51],[-8,56],[-6,59],[-3,60],[1,53],[-2,50]],
  [[-24,63],[-21,66],[-14,66],[-13,64],[-20,63]],
  [[95,5],[105,-6],[113,-8],[118,-6],[110,-3],[109,5],[117,7],[119,0],[126,-4],[135,-4],[142,-4],[150,-6],[150,-9],[138,-9],[125,-8],[112,-10],[103,-8],[97,-2]],
  [[166,-45],[173,-40],[178,-36],[176,-42],[168,-47]],
];

function landMask(width, height) {
  const ctx = makeCanvas(width, height).getContext('2d');
  ctx.fillStyle = '#fff';
  for (const polygon of landPolygons) {
    ctx.beginPath();
    polygon.forEach(([longitude, latitude], index) => {
      const x = (180 + longitude) / 360 * width;
      const y = (90 - latitude) / 180 * height;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
  }
  return ctx.getImageData(0, 0, width, height).data;
}

function cloudCanvas() {
  const width = 512;
  const height = 256;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(width, height);
  const noise = field(747852);
  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const warp = noise(u, v, 9, 5);
      const drift = u + 0.065 * (warp - 0.5) + 0.024 * Math.sin(v * 18 + warp * 5);
      const latitude = v + 0.032 * (warp - 0.5);
      const mass = 0.66 * noise(drift, latitude, 15, 23) + 0.34 * noise(drift, latitude, 34, 51);
      const wisps = noise(drift, latitude, 51, 93) * (.68 + .32 * noise(u, v, 77, 139));
      const lane = .57 + .43 * Math.abs(Math.sin(11 * v + warp * 1.7));
      const clouds = (0.82 * smooth(0.50, 0.82, mass + .13 * (wisps - .5))
        + .18 * smooth(.63, .92, wisps) * smooth(.38, .61, mass)) * lane;
      const index = 4 * (y * width + x);
      image.data.set([226, 236, 241, Math.round(230 * clouds)], index);
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

const rocky = new Set(['mercury', 'moon', 'ceres', 'callisto', 'ganymede', 'mars', 'io', 'pluto']);
const banded = new Set(['jupiter', 'saturn', 'uranus', 'neptune', 'venus', 'titan']);

function paintImpactMarks(ctx, width, height, seed, planet) {
  const random = randomSource(seed + 312);
  const impactCount = planet === 'mercury' || planet === 'moon' || planet === 'callisto' ? 76 : 26;
  for (let index = 0; index < impactCount; index++) {
    const x = random() * width;
    const y = height * (0.10 + random() * 0.8);
    const size = 1.3 + random() ** 2.2 * width * 0.048;
    const yScale = 0.5 + 0.5 * Math.sin(y / height * Math.PI);
    for (const center of [x, x - width, x + width]) {
      if (center < -size * 2 || center > width + size * 2) continue;
      ctx.save();
      ctx.translate(center, y);
      ctx.scale(1 / yScale, 1);
      const gradient = ctx.createRadialGradient(size * 0.2, -size * 0.16, size * 0.16, 0, 0, size);
      gradient.addColorStop(0, 'rgba(25,20,28,0.35)');
      gradient.addColorStop(.68, 'rgba(26,22,29,0.18)');
      gradient.addColorStop(.83, 'rgba(246,225,203,0.22)');
      gradient.addColorStop(1, 'rgba(223,205,186,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
}

function paintWorld(body, index) {
  const hero = ['sun', 'earth', 'jupiter', 'saturn'].includes(body.id);
  const width = hero ? 768 : body.size > 1 ? 384 : 256;
  const height = width / 2;
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(width, height);
  const colors = body.palette.map(rgb);
  const land = body.id === 'earth' ? landMask(width, height) : null;
  const noise = field(11897 + index * 3797);
  for (let y = 0; y < height; y++) {
    const v = y / height;
    const latitude = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const broad = noise(u, v, 9, 6);
      const med = noise(u, v, 27, 13);
      const fine = noise(u, v, 59, 33);
      const grain = noise(u, v, 191, 112);
      let mix = 0.15 + 0.51 * broad + 0.20 * med + 0.12 * fine;
      let color;
      const offset = 4 * (y * width + x);

      if (land) {
        const ocean = paletteColor(colors, 0.26 + 0.39 * broad + fine * 0.12);
        const coastal = land[offset + 3] / 255;
        const desert = smooth(0.12, 0.36, latitude) * (1 - smooth(0.48, 0.74, latitude));
        const biome = clamp(0.14 + 0.22 * broad + 0.46 * desert + 0.14 * fine);
        const ground = paletteColor([[40,73,56], [84,110,69], [154,138,85], [220,188,126]], biome);
        color = ocean.map((channel, i) => lerp(channel, ground[i], coastal));
        const ice = smooth(0.8, 0.99, latitude + broad * 0.05) * (v < .5 ? (0.55 + 0.35 * coastal) : 1);
        color = color.map((channel, i) => lerp(channel, [218, 231, 239][i], ice));
      } else if (body.id === 'sun') {
        const warp = (fine - .5) * .014;
        const cells = noise(u + warp, v + .009 * (broad - .5), 163, 118);
        const intergranularLanes = smooth(.33, .54, cells);
        const granules = .32 * cells + .18 * grain + .08 * intergranularLanes;
        const active = Math.exp(-((u - .58) ** 2 / .004 + (v - .58) ** 2 / .008));
        const spot = Math.exp(-((u - .586) ** 2 / .00009 + (v - .57) ** 2 / .00020));
        const penumbra = Math.exp(-((u - .586) ** 2 / .00030 + (v - .57) ** 2 / .00053));
        mix = .34 + granules + .10 * (med - .5) + .15 * active * fine - .30 * spot - .13 * penumbra;
      } else if (banded.has(body.id)) {
        const jupiter = body.id === 'jupiter';
        const wave = v + (broad - 0.5) * (jupiter ? .069 : .026) + (med - 0.5) * 0.015;
        const primary = Math.sin(wave * (jupiter ? 53 : 38) + 0.42 * fine);
        const narrow = Math.sin(wave * 192 + 0.8 * med);
        mix = 0.59 + primary * (jupiter ? .21 : .13) + narrow * 0.058 + (fine - 0.5) * 0.22;
        if (jupiter) {
          const dx = Math.min(Math.abs(u - 0.39), 1 - Math.abs(u - 0.39)) / 0.064;
          const dy = (v - 0.62) / 0.043;
          const oval = Math.hypot(dx, dy);
          const storm = 1 - smooth(0.82, 1.12, oval);
          const stormValue = 0.18 + 0.31 * med + 0.13 * Math.cos(oval * 22 + dx);
          color = paletteColor(colors, mix).map((c, i) => lerp(c, [158 + 58 * stormValue, 70 + 56 * stormValue, 45 + 36 * stormValue][i], storm));
        }
      } else if (body.id === 'mars') {
        mix = 0.35 + 0.44 * broad + 0.18 * fine + 0.1 * (med - 0.5);
        const ice = smooth(0.86, 0.98, latitude + 0.10 * broad);
        color = paletteColor(colors, mix).map((value, i) => lerp(value, [224, 205, 183][i], ice));
      } else if (body.id === 'europa') {
        const fracture = smooth(0.94, 0.997, Math.abs(Math.sin(122 * u + 14 * med + 42 * v * v)));
        mix = 0.55 + 0.39 * broad + (grain - 0.5) * 0.2 - fracture * .18;
      } else if (body.id === 'pluto') {
        const dx = (u - 0.44) / 0.11;
        const dy = (v - 0.54) / 0.20;
        const heartY = -dy + 0.18;
        const s = dx * dx + heartY * heartY - 0.55;
        const heart = 1 - smooth(-0.04, 0.10, s * s * s - dx * dx * heartY ** 3);
        mix = 0.18 + 0.34 * broad + 0.19 * fine + (Math.abs(dx) < 1.2 && Math.abs(heartY) < 1.0 ? 0.36 * heart : 0);
      } else {
        mix += (grain - 0.5) * 0.15;
        if (body.id === 'moon') mix -= (1 - smooth(0.31, 0.48, broad)) * 0.20;
      }

      color ??= paletteColor(colors, mix);
      image.data.set([...color, 255], offset);
    }
  }
  ctx.putImageData(image, 0, 0);
  if (rocky.has(body.id)) paintImpactMarks(ctx, width, height, 12079 + index * 6269, body.id);
  return canvas;
}

function pointField(seeds, sizes, colors, { opacity = 1, soft = false } = {}) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(seeds, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('pointSize', new THREE.Float32BufferAttribute(sizes, 1));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    uniforms: {
      density: { value: 1 },
      opacity: { value: opacity },
      soft: { value: soft ? 1 : 0 },
    },
    vertexShader: [
      'attribute float pointSize; uniform float density; uniform float soft; varying vec3 tint;',
      'void main() {',
      '  vec4 view = modelViewMatrix * vec4(position, 1.);',
      '  tint = color;',
      '  gl_PointSize = max(1.0, pointSize * density * mix(clamp(64. / -view.z, .46, 3.1), 1., soft));',
      '  gl_Position = projectionMatrix * view;',
      '}',
    ].join('\n'),
    fragmentShader: [
      'uniform float opacity; varying vec3 tint;',
      'void main() {',
      '  float disk = length(gl_PointCoord - .5) * 2.;',
      '  float alpha = max(0., 1. - smoothstep(.18, 1., disk));',
      '  gl_FragColor = vec4(tint, opacity * alpha);',
      '  #include <colorspace_fragment>',
      '}',
    ].join('\n'),
  });
  return new THREE.Points(geometry, material);
}

function stars() {
  const random = randomSource(276756);
  const positions = [];
  const sizes = [];
  const colors = [];
  const plane = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.68, 0.24, -0.41));
  const color = new THREE.Color();
  const point = new THREE.Vector3();
  for (let index = 0; index < 5900; index++) {
    const angle = random() * TAU;
    const band = index > 2200;
    const latitude = band ? (random() + random() + random() - 1.5) * 0.39 : random() * 2 - 1;
    const radial = Math.sqrt(1 - latitude * latitude);
    const depth = 580 + random() * 310;
    point.set(Math.cos(angle) * radial, latitude, Math.sin(angle) * radial).applyQuaternion(plane).multiplyScalar(depth);
    positions.push(...point);
    const tint = random();
    const light = band ? 0.09 + random() * 0.18 : 0.18 + random() ** 2 * 0.61;
    color.setRGB(light * (0.8 + 0.2 * tint), light * (0.83 + 0.15 * tint), light * (0.87 + 0.12 * (1 - tint)));
    colors.push(color.r, color.g, color.b);
    sizes.push(band ? 0.78 + random() * 0.59 : 0.80 + random() ** 4 * 1.95);
  }
  return pointField(positions, sizes, colors, { soft: true, opacity: 0.68 });
}

function belt(body) {
  const main = body.id === 'asteroid-belt';
  const random = randomSource(main ? 12987 : 47025);
  const positions = [];
  const sizes = [];
  const colors = [];
  const total = main ? 1750 : 2350;
  const [inner, outer] = body.belt;
  for (let i = 0; i < total; i++) {
    const r = lerp(inner, outer, (random() + random()) / 2);
    const angle = random() * TAU;
    const h = (random() + random() + random() - 1.5) * (main ? 3.8 : 18.0);
    const light = 0.09 + random() ** 2 * 0.41;
    positions.push(r * Math.cos(angle), h, r * Math.sin(angle));
    sizes.push(0.85 + random() ** 3 * 1.85);
    colors.push(light * (main ? 0.96 : 0.70), light * (main ? 0.67 : 0.86), light * (main ? 0.51 : 0.99));
  }
  return pointField(positions, sizes, colors, { opacity: main ? 0.65 : 0.47 });
}

function lineOrbit(radius, inclination, color, opacity) {
  const path = [];
  const rotation = inclination * radians;
  for (let index = 0; index < 128; index++) {
    const angle = index / 128 * TAU;
    const swing = radius * Math.sin(angle);
    path.push(radius * Math.cos(angle), Math.sin(rotation) * swing, Math.cos(rotation) * swing);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(path, 3));
  return new THREE.LineLoop(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
}

function atmosphere(radius, color, intensity) {
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 36, 24), new THREE.ShaderMaterial({
    uniforms: {
      tint: { value: new THREE.Color(color) },
      strength: { value: intensity },
    },
    vertexShader: [
      'varying vec3 shadeNormal; varying vec3 viewRay; varying vec3 lightRay;',
      'void main() {',
      '  vec4 p = modelViewMatrix * vec4(position, 1.); shadeNormal = normalize(normalMatrix * normal);',
      '  viewRay = -p.xyz; lightRay = (viewMatrix * vec4(0., 0., 0., 1.)).xyz - p.xyz;',
      '  gl_Position = projectionMatrix * p;',
      '}',
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 tint; uniform float strength; varying vec3 shadeNormal; varying vec3 viewRay; varying vec3 lightRay;',
      'void main() {',
      '  vec3 n = normalize(shadeNormal);',
      '  float limb = pow(1. - max(0., dot(n, normalize(viewRay))), 4.6);',
      '  float sunAngle = dot(n, normalize(lightRay));',
      '  float day = .035 + .965 * smoothstep(-.27, .72, sunAngle);',
      '  vec3 air = mix(tint, tint * vec3(.82, .99, 1.14), smoothstep(-.15, .9, sunAngle));',
      '  gl_FragColor = vec4(air, strength * limb * day);',
      '  #include <colorspace_fragment>',
      '}',
    ].join('\n'),
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  }));
}

const ringsByBody = {
  saturn: { inner: 1.23, outer: 2.24, opacity: 0.89, color: '#d8ba95' },
  jupiter: { inner: 1.33, outer: 1.72, opacity: 0.15, color: '#a27862' },
  uranus: { inner: 1.45, outer: 1.93, opacity: 0.34, color: '#b4c2bc' },
  neptune: { inner: 1.56, outer: 1.92, opacity: 0.22, color: '#98a4c9' },
  haumea: { inner: 1.74, outer: 1.91, opacity: 0.36, color: '#dcdad0' },
};

function rings(body, center) {
  const config = ringsByBody[body.rings];
  const inner = config.inner * body.size;
  const outer = config.outer * body.size;
  const material = new THREE.ShaderMaterial({
    uniforms: {
      radius: { value: body.size },
      inner: { value: config.inner / config.outer },
      tint: { value: new THREE.Color(config.color) },
      opacity: { value: config.opacity },
      center: { value: center },
      wide: { value: body.id === 'saturn' ? 1 : 0 },
    },
    vertexShader: [
      'varying vec2 mapUv; varying vec3 world; varying vec3 ringNormal;',
      'void main() {',
      '  mapUv = uv; world = (modelMatrix * vec4(position, 1.)).xyz;',
      '  ringNormal = normalize(mat3(modelMatrix) * vec3(0., 0., 1.));',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);',
      '}',
    ].join('\n'),
    fragmentShader: [
      'uniform float radius; uniform float inner; uniform vec3 tint; uniform float opacity; uniform vec3 center; uniform float wide;',
      'varying vec2 mapUv; varying vec3 world; varying vec3 ringNormal;',
      'void main() {',
      '  float r = (length(mapUv - .5) * 2. - inner) / (1. - inner);',
      '  float edges = smoothstep(0., .033, r) * (1. - smoothstep(.97, 1., r));',
      '  float footprint = max(fwidth(r), .00001);',
      '  float bands = .69 + .15 * sin(106. * r) * (1. - smoothstep(.7, 3.1, 106. * footprint));',
      '  bands += .08 * cos(371. * r) * (1. - smoothstep(.7, 3.1, 371. * footprint));',
      '  bands += .035 * sin(795. * r) * (1. - smoothstep(.7, 3.1, 795. * footprint));',
      '  float divide = smoothstep(.662, .677, r) * (1. - smoothstep(.699, .715, r));',
      '  float brightBody = smoothstep(.14, .38, r) * (1. - smoothstep(.64, .73, r));',
      '  float opacityBand = mix(.36 + .37 * pow(abs(sin(r * 25.)), 6.), (.56 + .44 * brightBody) * (1. - .98 * divide), wide);',
      '  vec3 solar = normalize(-world); vec3 delta = center - world;',
      '  float along = dot(delta, solar);',
      '  float penumbra = radius * .025 + max(0., along) * .045;',
      '  float shadow = smoothstep(radius - penumbra, radius + penumbra, length(delta - solar * along));',
      '  float daylight = .14 + .86 * mix(1., shadow, step(0., along));',
      '  float angle = .52 + .48 * sqrt(abs(dot(normalize(ringNormal), solar)));',
      '  gl_FragColor = vec4(tint * bands * daylight * angle, opacity * edges * opacityBand);',
      '  #include <colorspace_fragment>',
      '}',
    ].join('\n'),
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 192, 1), material);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function solarSurface(map) {
  const material = new THREE.MeshBasicMaterial({ map, toneMapped: false });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 diskNormal, diskView;')
      .replace('#include <begin_vertex>', [
        '#include <begin_vertex>',
        'diskNormal = normalize(normalMatrix * normal);',
        'diskView = -(modelViewMatrix * vec4(position, 1.)).xyz;',
      ].join('\n'));
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 diskNormal, diskView;')
      .replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'float mu = clamp(dot(normalize(diskNormal), normalize(diskView)), 0., 1.);',
        'float limb = .38 + .62 * pow(mu, .53);',
        'diffuseColor.rgb *= limb * mix(vec3(1., .81, .67), vec3(1.), mu);',
      ].join('\n'));
  };
  return material;
}

function addRingShadow(material, center, radius, tilt) {
  const ringAxis = new THREE.Vector3(-Math.sin(tilt), Math.cos(tilt), 0);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      ringCenter: { value: center },
      ringAxis: { value: ringAxis },
      shadowRadius: { value: radius },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 ringSurface;')
      .replace('#include <begin_vertex>', [
        '#include <begin_vertex>',
        'ringSurface = (modelMatrix * vec4(position, 1.)).xyz;',
      ].join('\n'));
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 ringSurface;\nuniform vec3 ringCenter, ringAxis;\nuniform float shadowRadius;')
      .replace('#include <lights_fragment_end>', [
        '#include <lights_fragment_end>',
        'vec3 lightward = normalize(-ringSurface);',
        'vec3 offset = ringSurface - ringCenter;',
        'float slope = dot(lightward, ringAxis);',
        'float hit = -dot(offset, ringAxis) / (slope < 0. ? min(slope, -.0001) : max(slope, .0001));',
        'float orbit = length(offset + lightward * hit) / shadowRadius;',
        'float ringMask = smoothstep(1.22, 1.31, orbit) * (1. - smoothstep(2.19, 2.27, orbit));',
        'float gap = smoothstep(1.89, 1.91, orbit) * (1. - smoothstep(1.94, 1.96, orbit));',
        'float shadow = 1. - .70 * ringMask * (1. - .85 * gap) * smoothstep(.005, .08, hit);',
        'reflectedLight.directDiffuse *= shadow;',
        'reflectedLight.directSpecular *= shadow;',
      ].join('\n'));
  };
}

function solarCorona(radius) {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const dx = (x - 128) / 128;
      const dy = (y - 128) / 128;
      const distance = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const flutter = 0.7 + 0.12 * Math.sin(11 * angle + 1.5) + 0.08 * Math.cos(47 * angle - 0.4)
        + 0.10 * Math.cos(7 * angle + 1.1) + 0.04 * Math.sin(89 * angle);
      const near = 0.77 * Math.exp(-Math.max(0, distance - 0.31) * 20);
      const far = 0.36 * Math.exp(-Math.max(0, distance - 0.30) * (6.5 / flutter));
      const alpha = (near + far) * (1 - smooth(0.63, 1, distance));
      image.data.set([255, 132 - (distance * 58), 44 - distance * 26, clamp(alpha * flutter) * 255], (y * 256 + x) * 4);
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.88, toneMapped: false,
  }));
  sprite.scale.setScalar(radius * 6.4);
  return sprite;
}

function solarLoops(radius) {
  const group = new THREE.Group();
  const random = randomSource(40737);
  const materials = [
    new THREE.LineBasicMaterial({ color: '#fc833e', transparent: true, blending: THREE.AdditiveBlending, opacity: .50, depthWrite: false }),
    new THREE.LineBasicMaterial({ color: '#ffc779', transparent: true, blending: THREE.AdditiveBlending, opacity: .56, depthWrite: false }),
  ];
  for (let index = 0; index < 84; index++) {
    const phi = random() * TAU;
    const y = (random() - 0.5) * 1.44;
    const sine = Math.sqrt(1 - y * y);
    const normal = new THREE.Vector3(Math.cos(phi) * sine, y, Math.sin(phi) * sine);
    const east = new THREE.Vector3(-Math.sin(phi), 0, Math.cos(phi));
    const north = new THREE.Vector3().crossVectors(normal, east).normalize();
    const turn = random() * TAU;
    const slide = east.multiplyScalar(Math.cos(turn)).addScaledVector(north, Math.sin(turn));
    const size = radius * (0.012 + random() ** 3 * 0.11);
    const height = size * (0.70 + random() * 1.4);
    const anchor = normal.clone().multiplyScalar(radius * 0.999);
    const points = [];
    for (let step = 0; step <= 16; step++) {
      const arc = step / 16 * Math.PI;
      points.push(anchor.clone().addScaledVector(slide, Math.cos(arc) * size).addScaledVector(normal, Math.sin(arc) * height));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    group.add(new THREE.Line(geometry, materials[index % materials.length]));
  }
  return group;
}

function setLocation(vector, body, time) {
  const phase = (body.phase || 0) * radians + time * (body.orbitRate || 0);
  const inclination = (body.inclination || 0) * radians;
  const orbit = body.orbit || 0;
  const vertical = Math.sin(phase) * orbit;
  return vector.set(Math.cos(phase) * orbit, Math.sin(inclination) * vertical, Math.cos(inclination) * vertical);
}

export function createSolarScene(container, { pixelRatio = 1, cinematic = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#040610');
  const camera = new THREE.PerspectiveCamera(39, 1, 0.075, 1450);
  camera.position.set(71, 47, 104);
  camera.lookAt(0, 0, 0);

  const sunlight = new THREE.PointLight('#fff2dc', 3.45, 0, 0);
  scene.add(sunlight, new THREE.HemisphereLight('#b2c8ff', '#ab6354', 0.31), new THREE.AmbientLight('#e2e6ef', 0.105));

  const sky = stars();
  sky.material.uniforms.density.value = pixelRatio;
  scene.add(sky);
  const guides = new THREE.Group();
  scene.add(guides);
  const moonGuides = [];

  const details = new Map();
  const hits = [];
  const beltFields = [];
  const bigSphere = new THREE.SphereGeometry(1, 64, 42);
  const smallSphere = new THREE.SphereGeometry(1, 32, 22);
  const tmp = new THREE.Vector3();
  const resources = new Set();
  const pendingMaps = new Map();
  let disposed = false;
  let orbitsVisible = !cinematic;
  let sunCoronalLoops;

  BODIES.forEach((body, index) => {
    if (body.belt) {
      const dust = belt(body);
      dust.material.uniforms.density.value = pixelRatio;
      scene.add(dust);
      for (const edge of body.belt) guides.add(lineOrbit(edge, 0, body.color, 0.10));
      beltFields.push(dust);
      details.set(body.id, { body, dust });
      return;
    }

    const anchor = new THREE.Group();
    const axis = new THREE.Group();
    axis.rotation.z = (body.tilt ?? 4) * radians;
    anchor.add(axis);
    scene.add(anchor);

    const map = imageTexture(paintWorld(body, index), renderer);
    resources.add(map);
    const sun = body.id === 'sun';
    const material = sun ? solarSurface(map) : new THREE.MeshStandardMaterial({ map, roughness: 0.93, metalness: 0 });
    if (body.id === 'saturn') addRingShadow(material, anchor.position, body.size, axis.rotation.z);
    const surface = new THREE.Mesh(body.size >= 1.7 ? bigSphere : smallSphere, material);
    surface.scale.set(...(body.shape || [1, 1, 1]).map((size) => size * body.size));
    surface.userData.bodyId = body.id;
    axis.add(surface);
    hits.push(surface);

    if (sun) {
      sunCoronalLoops = solarLoops(body.size);
      axis.add(sunCoronalLoops);
      const glow = solarCorona(body.size);
      resources.add(glow.material.map);
      anchor.add(glow);
    }
    if (body.atmosphere) axis.add(atmosphere(body.size * (body.id === 'earth' ? 1.024 : 1.026), body.atmosphere, body.id === 'earth' ? 0.82 : 0.48));
    if (body.rings) axis.add(rings(body, anchor.position));

    let clouds;
    if (body.id === 'earth') {
      const cloudMap = imageTexture(cloudCanvas(), renderer);
      resources.add(cloudMap);
      clouds = new THREE.Mesh(bigSphere, new THREE.MeshLambertMaterial({
        map: cloudMap, transparent: true, opacity: 0.78, depthWrite: false,
      }));
      clouds.scale.setScalar(body.size * 1.011);
      axis.add(clouds);
    }

    if (body.parent) {
      const path = lineOrbit(body.orbit, body.inclination, '#7d929f', 0.15);
      if (cinematic) path.visible = false;
      details.get(body.parent).anchor.add(path);
      moonGuides.push(path);
    } else if (body.orbit) {
      guides.add(lineOrbit(body.orbit, body.inclination, body.type === 'Dwarf planet' ? '#41596a' : '#536d84',
        body.type === 'Dwarf planet' ? 0.23 : 0.38));
    }

    details.set(body.id, { anchor, surface, clouds, body, index });
  });

  async function prepareBodyTextures(ids) {
    const requested = [...new Set(ids)].filter((id) => planetMaps.has(id));
    const results = await Promise.all(requested.map((id) => {
      if (!pendingMaps.has(id)) {
        const source = planetMaps.get(id);
        const decode = Promise.all([
          decodePlanetMap(source.color),
          source.normal ? decodePlanetMap(source.normal) : null,
        ]);
        pendingMaps.set(id, decode.then(([color, normal]) => {
          if (disposed) return false;
          const material = details.get(id).surface.material;
          const placeholder = material.map;
          const texture = mappedTexture(color, renderer, THREE.SRGBColorSpace);
          const normalMap = normal ? mappedTexture(normal, renderer, THREE.NoColorSpace) : null;
          try {
            renderer.initTexture(texture);
            if (normalMap) renderer.initTexture(normalMap);
          } catch (error) {
            texture.dispose();
            normalMap?.dispose();
            throw error;
          }
          resources.add(texture);
          material.map = texture;
          if (normalMap) {
            resources.add(normalMap);
            material.normalMap = normalMap;
            material.normalScale.setScalar(.78);
          }
          material.needsUpdate = true;
          resources.delete(placeholder);
          placeholder.dispose();
          return true;
        }).catch(() => false));
      }
      return pendingMaps.get(id);
    }));
    return {
      loaded: requested.filter((_, index) => results[index]),
      fallback: requested.filter((_, index) => !results[index]),
    };
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  function update(timeSeconds) {
    const seconds = Number.isFinite(timeSeconds) ? timeSeconds : 0;
    for (const { anchor, surface, clouds, body, index } of details.values()) {
      if (!anchor) continue;
      setLocation(anchor.position, body, seconds);
      if (body.parent) anchor.position.add(details.get(body.parent).anchor.position);
      surface.rotation.y = seconds * body.spin + index * 1.31;
      if (clouds) clouds.rotation.y = surface.rotation.y + seconds * 0.017 + 0.06;
    }
    if (sunCoronalLoops) sunCoronalLoops.rotation.y = seconds * 0.018;
    beltFields[0].rotation.y = seconds * 0.019;
    beltFields[1].rotation.y = seconds * 0.007;
  }

  function draw() {
    renderer.render(scene, camera);
  }

  function resize(width, height) {
    camera.aspect = Math.max(1, width) / Math.max(1, height);
    camera.updateProjectionMatrix();
    renderer.setSize(Math.max(1, width), Math.max(1, height));
  }

  function position(id) {
    const item = details.get(id);
    if (item?.anchor) return item.anchor.position.clone();
    if (item?.body.belt) {
      const distance = (item.body.belt[0] + item.body.belt[1]) / 2;
      return new THREE.Vector3(distance * .6, 0, distance * .8);
    }
    return new THREE.Vector3();
  }

  function radius(id) {
    return details.get(id)?.body.size || 1;
  }

  function pick(clientX, clientY) {
    const bounds = renderer.domElement.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    pointer.x = (clientX - bounds.left) / bounds.width * 2 - 1;
    pointer.y = 1 - (clientY - bounds.top) / bounds.height * 2;
    camera.updateMatrixWorld();
    scene.updateMatrixWorld();
    raycaster.setFromCamera(pointer, camera);
    const result = raycaster.intersectObjects(hits, false)[0];
    if (result) return result.object.userData.bodyId;
    if (!raycaster.ray.intersectPlane(plane, tmp)) return null;
    const distance = Math.hypot(tmp.x, tmp.z);
    return BODIES.find((body) => body.belt && distance > body.belt[0] && distance < body.belt[1])?.id || null;
  }

  function setOrbits(visible) {
    orbitsVisible = Boolean(visible);
    guides.visible = orbitsVisible;
    for (const path of moonGuides) path.visible = orbitsVisible;
  }

  function setVisibleBodies(idsOrNull) {
    const selected = idsOrNull === null ? null : new Set(idsOrNull);
    for (const [id, { anchor, dust }] of details) {
      const object = anchor || dust;
      object.visible = selected === null || selected.has(id);
    }
  }

  function dispose() {
    disposed = true;
    scene.traverse((object) => {
      if (object.geometry) resources.add(object.geometry);
      if (object.material) resources.add(object.material);
    });
    for (const resource of resources) resource.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  setOrbits(orbitsVisible);
  update(0);
  resize(container.clientWidth || 960, container.clientHeight || 540);

  return { scene, camera, renderer, update, draw, resize, position, radius, pick, setOrbits, setVisibleBodies, prepareBodyTextures, dispose };
}
