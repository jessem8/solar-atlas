import earth from '../assets/planet-maps/earth.webp';
import jupiter from '../assets/planet-maps/jupiter.webp';
import moon from '../assets/planet-maps/moon.webp';
import moonNormal from '../assets/planet-maps/moon-normal.webp';

export const planetMaps = new Map([
  ['earth', { color: earth }],
  ['jupiter', { color: jupiter }],
  ['moon', { color: moon, normal: moonNormal }],
]);

export async function decodePlanetMap(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}
