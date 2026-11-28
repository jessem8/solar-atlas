const solarOrbit = (orbit, phase, inclination, orbitRate) => ({ orbit, phase, inclination, orbitRate });
const satellite = (parent, orbitAroundKm, orbit, phase, inclination, orbitRate) => ({ parent, orbitAroundKm, orbit, phase, inclination, orbitRate });

export const BODIES = [
  {
    id: 'sun', name: 'Sun', type: 'Star', radiusKm: 695700, distanceAU: 0, period: null,
    description: 'The star at the center of the Solar System. Energy released by fusion in its core eventually reaches us as sunlight.',
    size: 4.8, color: '#feba69', palette: ['#742107', '#f07a16', '#ffd182', '#fff3c8'], spin: 0.027,
  },
  {
    id: 'mercury', name: 'Mercury', type: 'Rocky planet', radiusKm: 2439.4, distanceAU: 0.387, period: '88 Earth days',
    description: 'The smallest of the eight planets. Impacts have left its ancient surface covered in craters.',
    size: 0.76, color: '#b5a795', palette: ['#373036', '#8b7c72', '#d7c2a7'], spin: 0.036,
    ...solarOrbit(17, 236, 7, 0.22),
  },
  {
    id: 'venus', name: 'Venus', type: 'Rocky planet', radiusKm: 6051.8, distanceAU: 0.723, period: '225 Earth days',
    description: 'Sulfuric acid clouds blanket a rocky surface. Its thick carbon dioxide atmosphere keeps it hotter than Mercury.',
    size: 1.77, color: '#e1b374', palette: ['#86563b', '#cc9b67', '#f3d4a0'], spin: -0.025, atmosphere: '#e0b169',
    ...solarOrbit(28, 118, 3.4, 0.135),
  },
  {
    id: 'earth', name: 'Earth', type: 'Rocky planet', radiusKm: 6371, distanceAU: 1, period: '365.26 Earth days',
    description: 'Liquid oceans cover most of Earth. Its atmosphere and magnetic field help shield the surface.',
    size: 2.05, color: '#64b4e8', palette: ['#061c42', '#176995', '#63b2c2'], spin: 0.11, tilt: 23.44, atmosphere: '#4f9efa',
    ...solarOrbit(39, 29, 0, 0.089),
  },
  {
    id: 'mars', name: 'Mars', type: 'Rocky planet', radiusKm: 3389.5, distanceAU: 1.524, period: '687 Earth days',
    description: 'Iron oxides tint its soil and dust red. It has the largest volcano in the Solar System, Olympus Mons.',
    size: 1.15, color: '#cd7754', palette: ['#5b312e', '#ab573c', '#e5a173'], spin: 0.10, tilt: 25.19, atmosphere: '#d67b55',
    ...solarOrbit(49, 319, 1.8, 0.063),
  },
  {
    id: 'jupiter', name: 'Jupiter', type: 'Gas giant', radiusKm: 69911, distanceAU: 5.203, period: '11.86 Earth years',
    description: 'The largest planet. Bands of clouds wrap around it, and the Great Red Spot is a long-lived storm.',
    size: 5.55, color: '#e0b394', palette: ['#71554b', '#b67753', '#e4bea0', '#f1d9bc'], spin: 0.138, tilt: 3.1, rings: 'jupiter',
    ...solarOrbit(72, 210, 1.3, 0.029),
  },
  {
    id: 'saturn', name: 'Saturn', type: 'Gas giant', radiusKm: 58232, distanceAU: 9.537, period: '29.45 Earth years',
    description: 'Its bright rings are made mostly of water ice. Gaps and narrow ringlets reveal the pull of its moons.',
    size: 4.3, color: '#e8c58b', palette: ['#927259', '#c8996c', '#e6c69b', '#f7ddb0'], spin: 0.124, tilt: 26.7, rings: 'saturn',
    ...solarOrbit(90, 66, 2.5, 0.021),
  },
  {
    id: 'uranus', name: 'Uranus', type: 'Ice giant', radiusKm: 25362, distanceAU: 19.19, period: '84.02 Earth years',
    description: 'Methane gives its atmosphere a blue-green tint. Its rotation axis is tilted so far that it spins nearly on its side.',
    size: 3.07, color: '#9eddd7', palette: ['#437783', '#78aab1', '#c5e8dd'], spin: -0.071, tilt: 97.8, rings: 'uranus', atmosphere: '#87d7df',
    ...solarOrbit(107, 158, 0.8, 0.013),
  },
  {
    id: 'neptune', name: 'Neptune', type: 'Ice giant', radiusKm: 24622, distanceAU: 30.07, period: '164.8 Earth years',
    description: 'Neptune is the outermost planet. Some of its winds move faster than sound does on Earth.',
    size: 3, color: '#638dbf', palette: ['#244269', '#4e7daf', '#a3c6e0'], spin: 0.09, tilt: 28.3, rings: 'neptune', atmosphere: '#669ce9',
    ...solarOrbit(123, 348, 1.8, 0.01),
  },
  {
    id: 'ceres', name: 'Ceres', type: 'Dwarf planet', radiusKm: 469.7, distanceAU: 2.77, period: '4.61 Earth years',
    description: 'The largest object in the main asteroid belt. Bright deposits in Occator Crater contain salts.',
    size: 0.49, color: '#9e9a91', palette: ['#45424c', '#7b786f', '#b9b4a7'], spin: 0.13,
    ...solarOrbit(58, 121, 10.6, 0.046),
  },
  {
    id: 'pluto', name: 'Pluto', type: 'Dwarf planet', radiusKm: 1188.3, distanceAU: 39.48, period: '247.9 Earth years',
    description: 'Pluto has mountains of water ice and a bright, heart-shaped region named Tombaugh Regio.',
    size: 0.70, color: '#c7ada0', palette: ['#68504e', '#ac8b7b', '#e4d4bf'], spin: -0.062, tilt: 119.6,
    ...solarOrbit(133, 266, 17.2, 0.008),
  },
  {
    id: 'haumea', name: 'Haumea', type: 'Dwarf planet', radiusKm: 715, distanceAU: 43.13, period: '284.8 Earth years',
    description: 'A rapid rotation stretches Haumea into an elongated shape. It has two moons and a narrow ring.',
    size: 0.64, color: '#cac8be', palette: ['#62646b', '#a4a4a5', '#dad8d2'], spin: 0.22, shape: [1.21, 0.73, 0.86], rings: 'haumea',
    ...solarOrbit(139, 208, 28.2, 0.007),
  },
  {
    id: 'makemake', name: 'Makemake', type: 'Dwarf planet', radiusKm: 714, distanceAU: 45.43, period: '307.5 Earth years',
    description: 'A reddish Kuiper Belt world with frozen methane on its surface and one known moon.',
    size: 0.58, color: '#bd846a', palette: ['#624445', '#ac7764', '#d2a889'], spin: 0.09,
    ...solarOrbit(145, 87, 29, 0.006),
  },
  {
    id: 'eris', name: 'Eris', type: 'Dwarf planet', radiusKm: 1200, distanceAU: 67.78, period: '557.6 Earth years',
    description: 'Dysnomia orbits this distant, reflective dwarf planet. Eris takes more than five centuries to circle the Sun.',
    size: 0.73, color: '#c8cad2', palette: ['#676977', '#a7aab8', '#eeeeea'], spin: 0.043,
    ...solarOrbit(156, 324, 44, 0.005),
  },
  {
    id: 'moon', name: 'Moon', type: 'Natural satellite', radiusKm: 1737.4, distanceAU: null, period: '27.3 Earth days',
    description: 'Earth’s Moon has dark plains of cooled lava and bright, cratered highlands. Its gravity drives much of Earth’s tides.',
    size: 0.56, color: '#b8b3ae', palette: ['#403f4b', '#807d80', '#c3bcb2'], spin: 0.041,
    ...satellite('earth', 384400, 5.2, 71, 5.1, 0.28),
  },
  {
    id: 'io', name: 'Io', type: 'Natural satellite', radiusKm: 1821.6, distanceAU: null, period: '1.77 Earth days',
    description: 'Jupiter’s gravity produces tidal heating inside Io. Sulfur compounds color the most volcanically active world in the Solar System.',
    size: 0.45, color: '#d7b761', palette: ['#6c5338', '#b89648', '#ead676'], spin: 0.07,
    ...satellite('jupiter', 421800, 7.7, 9, 0.5, 0.32),
  },
  {
    id: 'europa', name: 'Europa', type: 'Natural satellite', radiusKm: 1560.8, distanceAU: null, period: '3.55 Earth days',
    description: 'Dark fractures crisscross Europa’s icy crust. Strong evidence points to a salty ocean below it.',
    size: 0.41, color: '#d6bd9e', palette: ['#926b56', '#c4a181', '#e8d9bc'], spin: 0.05,
    ...satellite('jupiter', 671100, 9.65, 113, 0.6, 0.245),
  },
  {
    id: 'ganymede', name: 'Ganymede', type: 'Natural satellite', radiusKm: 2631.2, distanceAU: null, period: '7.15 Earth days',
    description: 'The largest moon in the Solar System. It is the only moon known to generate its own magnetic field.',
    size: 0.66, color: '#a29586', palette: ['#535056', '#908681', '#c6b4a2'], spin: 0.04,
    ...satellite('jupiter', 1070400, 12.1, 236, 0.6, 0.184),
  },
  {
    id: 'callisto', name: 'Callisto', type: 'Natural satellite', radiusKm: 2410.3, distanceAU: null, period: '16.69 Earth days',
    description: 'Old impact scars cover Callisto. Some brighten the landscape with exposed ice.',
    size: 0.59, color: '#a99c99', palette: ['#3a363c', '#767079', '#bdaea6'], spin: 0.04,
    ...satellite('jupiter', 1882700, 15.1, 303, 0.8, 0.126),
  },
  {
    id: 'titan', name: 'Titan', type: 'Natural satellite', radiusKm: 2574.76, distanceAU: null, period: '15.95 Earth days',
    description: 'Methane and ethane fill lakes and seas on Titan. Its dense atmosphere is mainly nitrogen.',
    size: 0.67, color: '#d6a15d', palette: ['#99673a', '#c59252', '#efb970'], spin: 0.06, atmosphere: '#df9b45',
    ...satellite('saturn', 1221870, 12.2, 23, 0.8, 0.154),
  },
  {
    id: 'triton', name: 'Triton', type: 'Natural satellite', radiusKm: 1353.4, distanceAU: null, period: '5.88 Earth days',
    description: 'Triton travels backward around Neptune relative to the planet’s spin. Voyager 2 saw active plumes above its frozen surface.',
    size: 0.42, color: '#c8aab5', palette: ['#756a79', '#ac90a1', '#dbc1c6'], spin: 0.035,
    ...satellite('neptune', 354760, 5.6, 36, 23, -0.19),
  },
  {
    id: 'asteroid-belt', name: 'Asteroid Belt', type: 'Orbital region', radiusKm: null, distanceAU: null, period: null,
    description: 'Most known asteroids orbit between Mars and Jupiter. The objects are spread over a vast volume.',
    size: 13, color: '#aa8a73', rangeAU: 'About 2–3.5 AU', belt: [53, 66],
  },
  {
    id: 'kuiper-belt', name: 'Kuiper Belt', type: 'Orbital region', radiusKm: null, distanceAU: null, period: null,
    description: 'A broad region of icy bodies beyond Neptune. Pluto and several other dwarf planets travel through it.',
    size: 25, color: '#8ca3bd', rangeAU: 'About 30–50 AU', belt: [126, 155],
  },
];
