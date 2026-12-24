import { ConceptTerm, OpticsTier, RimFeature, WorldPreset } from '../types';

export const WORLD_PRESETS: Record<string, WorldPreset> = {
  moon: {
    id: 'moon',
    name: "Earth's Moon",
    shortName: "Earth's Moon",
    hostName: 'Earth',
    subtitle: 'Natural Satellite • Tidal Libration Classic',
    hostSprite: 'assets/sprites/earth.png',
    discSprite: 'assets/sprites/moon_disc.png',
    defaultEccentricity: 0.055,
    defaultTiltDeg: 6.7,
    orbitalPeriodDays: 27.3,
    accentColor: '#38bdf8',
    rimGlowLonColor: '#38bdf8',
    rimGlowLatColor: '#a78bfa',
    diurnalParallaxDeg: 1.0,
    description:
      'Spinning once every 27.3 days, the Moon always faces Earth—yet its slightly oval orbit and 6.7° tilt let us peek around the edges to see 59% of its surface.',
  },
  pyros: {
    id: 'pyros',
    name: 'Pyros-4b',
    shortName: 'Pyros-4b',
    hostName: 'Red Dwarf Star',
    subtitle: 'Eccentric Rocky Exoplanet • Extreme East–West Rocking',
    hostSprite: 'assets/sprites/red_dwarf.png',
    discSprite: 'assets/sprites/exoplanet_rocky.png',
    defaultEccentricity: 0.19,
    defaultTiltDeg: 3.5,
    orbitalPeriodDays: 6.4,
    accentColor: '#fb923c',
    rimGlowLonColor: '#fb923c',
    rimGlowLatColor: '#facc15',
    diurnalParallaxDeg: 0.4,
    description:
      'Orbiting close to a dim red dwarf star, this tidally locked rocky world has a stretched oval orbit (e = 0.19). Strong longitude libration lets twilight sunlight sweep over its rugged eastern and western rims!',
  },
  cryos: {
    id: 'cryos',
    name: 'Cryos-VII',
    shortName: 'Cryos-VII',
    hostName: 'Banded Gas Giant',
    subtitle: 'Tilted Ice Moon • Deep Polar Nodding',
    hostSprite: 'assets/sprites/gas_giant.png',
    discSprite: 'assets/sprites/ice_moon.png',
    defaultEccentricity: 0.08,
    defaultTiltDeg: 12.5,
    orbitalPeriodDays: 4.1,
    accentColor: '#67e8f9',
    rimGlowLonColor: '#38bdf8',
    rimGlowLatColor: '#c084fc',
    diurnalParallaxDeg: 0.6,
    description:
      'Locked to a massive gas giant, this frozen ocean moon has a dramatic 12.5° axial tilt. As it orbits, its icy North and South polar geysers nod dramatically into view!',
  },
};

export const WORLD_ORDER = ['moon', 'pyros', 'cryos'] as const;

export const RIM_FEATURES: RimFeature[] = [
  // ==================== EARTH'S MOON ====================
  {
    id: 'mare_orientale',
    name: 'Mare Orientale',
    worldId: 'moon',
    lonDeg: -89,
    latDeg: -19,
    limb: 'west',
    minOpticsTier: 1,
    points: 60,
    hint: 'Increase Eccentricity and watch the Western limb rock into view!',
    category: 'Western Rim Impact Basin',
    factBody:
      'Mare Orientale is a dramatic 930 km bullseye-shaped impact basin right on the Moon’s western edge. From Earth it looks foreshortened into a thin oval, and only becomes clearly visible when westward libration tilts it toward us.',
    realWorldNote:
      'Astronomers in the 1960s used Lunar Orbiter spacecraft to see its full multi-ring bullseye from directly overhead for the first time.',
    radiusNorm: 0.085,
  },
  {
    id: 'mare_smythii',
    name: 'Mare Smythii',
    worldId: 'moon',
    lonDeg: 87,
    latDeg: -2,
    limb: 'east',
    minOpticsTier: 1,
    points: 60,
    hint: 'Watch the Eastern equator as the Moon speeds past periapsis.',
    category: 'Eastern Rim Lunar Sea',
    factBody:
      'Mare Smythii sits right on the Moon’s eastern horizon. Because of libration in longitude, this dark lava-filled basin regularly swings into view and then disappears behind the edge every month.',
    realWorldNote:
      'Named after 19th-century astronomer William Henry Smyth, it is a favorite target for backyard telescope observers tracking lunar libration.',
    radiusNorm: 0.08,
  },
  {
    id: 'mare_humboldtianum',
    name: 'Mare Humboldtianum',
    worldId: 'moon',
    lonDeg: 85,
    latDeg: 60,
    limb: 'north',
    minOpticsTier: 1,
    points: 70,
    hint: 'Combine Axial Tilt and Eccentricity to peek at the North-East limb.',
    category: 'Northeast Rim Basin',
    factBody:
      'Nestled near the northeastern rim, Mare Humboldtianum is a 600 km impact basin partially filled with dark volcanic basalt. Both latitude and longitude libration work together to tilt it toward Earth.',
    realWorldNote:
      'Its rim rises over 3 km high, creating dramatic mountain silhouettes along the lunar edge during favorable librations.',
    radiusNorm: 0.075,
  },
  {
    id: 'shackleton_crater',
    name: 'Shackleton Crater',
    worldId: 'moon',
    lonDeg: 4,
    latDeg: -88,
    limb: 'south',
    minOpticsTier: 1,
    points: 75,
    hint: 'Raise Axial Tilt to nod the South Pole toward Earth!',
    category: 'South Pole Crater',
    factBody:
      'Shackleton sits almost directly on the Moon’s South Pole. Its deep interior stays in permanent shadow for billions of years, trapping ancient water ice, while its sunlit rim peaks stay bright nearly all month.',
    realWorldNote:
      'Space agencies study Shackleton Crater as a prime future lunar exploration site because of its polar ice deposits and solar power peaks.',
    radiusNorm: 0.07,
  },
  {
    id: 'bailly_basin',
    name: 'Bailly Crater',
    worldId: 'moon',
    lonDeg: -69,
    latDeg: -67,
    limb: 'south',
    minOpticsTier: 2,
    points: 90,
    hint: 'Upgrade to Observatory Reflector optics to resolve this giant southwest rim crater.',
    category: 'High-Mag Southwest Rim',
    factBody:
      'At 300 km wide, Bailly is the largest crater on the Moon’s near side—so big it is often called a "field of ruins." Because it sits near the southwestern limb, high-magnification optics reveal its terraced walls during favorable libration.',
    realWorldNote:
      'Real observers use 200x+ magnification telescopes and atmospheric seeing filters to sketch Bailly’s crowded floor craters.',
    radiusNorm: 0.065,
  },
  {
    id: 'einstein_crater',
    name: 'Einstein Crater',
    worldId: 'moon',
    lonDeg: -89,
    latDeg: 16,
    limb: 'west',
    minOpticsTier: 3,
    points: 120,
    hint: 'Upgrade to Adaptive Space Optics to spot this extreme western micro-rim crater.',
    category: 'Extreme Limb Micro-Target',
    factBody:
      'Einstein Crater lies right on the western limb at 89° West. Inside its 170 km ancient rim sits a crisp younger concentric crater, only resolvable from Earth during peak westward libration with sharp optics.',
    realWorldNote:
      'Modern observatories use adaptive optics—deformable mirrors flexing hundreds of times per second—to cancel Earth’s blurry atmosphere.',
    radiusNorm: 0.055,
  },

  // ==================== PYROS-4B (ROCKY EXOPLANET) ====================
  {
    id: 'obsidian_scar',
    name: 'Obsidian Scar',
    worldId: 'pyros',
    lonDeg: -96,
    latDeg: 10,
    limb: 'west',
    minOpticsTier: 1,
    points: 75,
    hint: 'Pyros-4b’s oval orbit swings its far-western twilight canyon into view!',
    category: 'Twilight Rift Valley',
    factBody:
      'On a tidally locked exoplanet with a 0.19 eccentricity, the star appears to rock back and forth in the sky by over 20°! Regions like this western rift experience alternating twilight sunrises and deep night.',
    realWorldNote:
      'Astronomers call this boundary the "terminator zone"—on rocky exoplanets, it may have milder temperatures than the scorching dayside.',
    radiusNorm: 0.08,
  },
  {
    id: 'cinder_caldera',
    name: 'Cinder Caldera',
    worldId: 'pyros',
    lonDeg: 95,
    latDeg: -14,
    limb: 'east',
    minOpticsTier: 1,
    points: 75,
    hint: 'Watch the Eastern rim as orbital speed lags behind steady spin.',
    category: 'Tidal Heating Volcano',
    factBody:
      'An elliptical orbit doesn’t just cause libration—the changing distance to the host star stretches and squeezes the planet every orbit! That friction generates massive internal tidal heating and volcanism.',
    realWorldNote:
      'Jupiter’s moon Io experiences this exact same orbital stretching, making it the most volcanically active world in our Solar System.',
    radiusNorm: 0.08,
  },
  {
    id: 'terminator_ridge',
    name: 'Terminator Ridge',
    worldId: 'pyros',
    lonDeg: -102,
    latDeg: -28,
    limb: 'west',
    minOpticsTier: 2,
    points: 100,
    hint: 'Upgrade Optics and push Eccentricity high to spot this deep far-side ridge.',
    category: 'Far-Side Libration Zone',
    factBody:
      'Because longitude libration scales with eccentricity (roughly 2e in radians), an eccentricity of 0.20 reveals over 22° past the 90° limb—exposing terrain well onto the permanent night hemisphere!',
    realWorldNote:
      'Space telescopes measure infrared heat curves of exoplanets as they orbit to map hot spots and twilight winds.',
    radiusNorm: 0.065,
  },
  {
    id: 'basalt_spire',
    name: 'Basalt Spire',
    worldId: 'pyros',
    lonDeg: 99,
    latDeg: 25,
    limb: 'east',
    minOpticsTier: 3,
    points: 130,
    hint: 'Requires Adaptive Space Optics to pinpoint this fine eastern volcanic vent.',
    category: 'Adaptive Optics Micro-Vent',
    factBody:
      'When planets orbit very close to red dwarf stars, tidal forces lock their rotation in just a few million years—yet gravitational tugs from neighboring planets can keep their orbits slightly elliptical.',
    realWorldNote:
      'Systems like TRAPPIST-1 host multiple Earth-sized worlds whose mutual gravity maintains small eccentricities and ongoing libration.',
    radiusNorm: 0.055,
  },

  // ==================== CRYOS-VII (TILTED ICE MOON) ====================
  {
    id: 'borealis_plume',
    name: 'Borealis Cryo-Vent',
    worldId: 'cryos',
    lonDeg: 10,
    latDeg: 92,
    limb: 'north',
    minOpticsTier: 1,
    points: 80,
    hint: 'Cryos-VII’s 12.5° axial tilt nods its far-northern ice geyser into view!',
    category: 'North Polar Ice Plume',
    factBody:
      'With a steep 12.5° axial tilt, Cryos-VII nods far enough each orbit to reveal cryovolcanic vents past its North Pole! Subsurface ocean water erupts through cracks in the ice shell into space.',
    realWorldNote:
      'NASA’s Cassini spacecraft flew directly through icy plumes erupting from the south pole of Saturn’s moon Enceladus.',
    radiusNorm: 0.08,
  },
  {
    id: 'australis_trench',
    name: 'Australis Ice Trench',
    worldId: 'cryos',
    lonDeg: -14,
    latDeg: -93,
    limb: 'south',
    minOpticsTier: 1,
    points: 80,
    hint: 'Watch the South Pole nod toward you halfway through the orbit.',
    category: 'South Polar Tectonic Rift',
    factBody:
      'Latitude libration works just like Earth’s seasons: as the tilted moon travels around its host planet, first the North Pole leans toward the observer, and half an orbit later the South Pole leans in.',
    realWorldNote:
      'Long dark fractures called "lineae" form when tidal flexing cracks an icy moon’s frozen crust.',
    radiusNorm: 0.08,
  },
  {
    id: 'glacier_basin',
    name: 'Glacier Rim Basin',
    worldId: 'cryos',
    lonDeg: 89,
    latDeg: 12,
    limb: 'east',
    minOpticsTier: 2,
    points: 100,
    hint: 'Upgrade Optics to inspect this smooth refrozen impact crater on the Eastern limb.',
    category: 'Refrozen Impact Crater',
    factBody:
      'Unlike rocky moons covered in ancient craters, icy ocean moons have surprisingly few craters—warm ice flows upward and slowly erases impacts over millions of years.',
    realWorldNote:
      'Planetary scientists count craters on a moon’s surface to estimate how young and geologically active its crust is.',
    radiusNorm: 0.065,
  },
  {
    id: 'halo_fissure',
    name: 'Halo Micro-Fissure',
    worldId: 'cryos',
    lonDeg: -86,
    latDeg: -58,
    limb: 'south',
    minOpticsTier: 3,
    points: 130,
    hint: 'Requires Adaptive Space Optics to resolve this glowing southwest cryo-ridge.',
    category: 'High-Mag Polar Fracture',
    factBody:
      'Combining both eccentricity and axial tilt lets observers map over 65% of Cryos-VII from a single vantage point without ever sending a probe behind the moon!',
    realWorldNote:
      'Upcoming missions like Europa Clipper will use radar and optical spectrometers to search beneath icy shells for habitable oceans.',
    radiusNorm: 0.055,
  },
];

export const OPTICS_TIERS: OpticsTier[] = [
  {
    tier: 1,
    name: 'Backyard Refractor',
    magnification: '1× Base',
    cost: 0,
    scanSpeedMultiplier: 1.0,
    driftReduction: 1.0,
    description: 'Standard observatory glass. Resolves major rim basins and polar craters.',
    realWorldTool: '60 mm Amateur Refractor Telescope',
  },
  {
    tier: 2,
    name: 'Observatory Reflector',
    magnification: '2× Sharp',
    cost: 150,
    scanSpeedMultiplier: 1.35,
    driftReduction: 0.65,
    description:
      'Adds a live optical zoom loupe inside your reticle, steadies tracking drift by 35%, and reveals Tier-2 rim craters!',
    realWorldTool: '1-Meter Mountain Observatory Mirror',
  },
  {
    tier: 3,
    name: 'Adaptive Space Optics',
    magnification: '4× Ultra',
    cost: 340,
    scanSpeedMultiplier: 1.75,
    driftReduction: 0.35,
    description:
      'Cancels atmospheric shimmer, reduces drift by 65%, and unlocks extreme-limb micro-craters on every world!',
    realWorldTool: 'Laser-Guided Adaptive Optics Array',
  },
];

export const CONCEPT_TERMS: Record<string, ConceptTerm> = {
  tidal_locking: {
    id: 'tidal_locking',
    title: 'Tidal Locking',
    shortTag: 'Why One Face Always Points at Us',
    plainDefinition:
      'Tidal locking happens when a moon or planet takes the exact same amount of time to spin once on its axis as it takes to complete one orbit around its host.',
    whyItMatters:
      'If the Moon’s orbit were a perfect circle with zero tilt, tidal locking would mean we could only ever see 50% of its surface from Earth!',
    tryThis:
      'Watch the amber Spin Arrow in the Orbital View—it turns at a smooth, steady pace all the way around.',
  },
  eccentricity: {
    id: 'eccentricity',
    title: 'Orbital Eccentricity & Kepler’s 2nd Law',
    shortTag: 'Why Oval Orbits Make the Moon Rock Left & Right',
    plainDefinition:
      'Eccentricity measures how stretched or oval an orbit is (0.00 = perfect circle, 0.25 = noticeably oval). By Kepler’s 2nd Law, an orbiting world speeds up when close to its host (periapsis) and slows down when far away (apoapsis).',
    whyItMatters:
      'Because the Moon’s spin stays steady while its orbital speed speeds up and slows down, its face gets slightly ahead or behind its line of sight to Earth—revealing hidden Eastern and Western edges (Longitude Libration)!',
    tryThis:
      'Slide Orbital Eccentricity up to 0.055 (Earth’s Moon) or higher and watch the glowing cyan East/West rim arcs expand.',
  },
  axial_tilt: {
    id: 'axial_tilt',
    title: 'Axial Tilt (Libration in Latitude)',
    shortTag: 'Why the Moon Nods Up & Down',
    plainDefinition:
      'Axial tilt is the angle by which a moon’s north–south spin axis leans compared to its orbital plane. Earth’s Moon is tilted by about 6.7°.',
    whyItMatters:
      'Just like Earth’s tilt gives us seasons, the Moon’s tilt lets us peek slightly over its North Pole on one side of its orbit, and slightly under its South Pole half an orbit later!',
    tryThis:
      'Adjust Axial Tilt to 6.7° and watch the North and South polar rim arcs glow as polar craters nod into view.',
  },
  libration_59: {
    id: 'libration_59',
    title: 'Why We See 59% of the Moon',
    shortTag: 'The 59% Discovery',
    plainDefinition:
      'Libration (from the Latin word for "balance scale") is the gentle rocking and nodding motion we observe from Earth.',
    whyItMatters:
      'At any single moment we see 50% of the Moon. Over a full month, combining Longitude Libration (from eccentricity), Latitude Libration (from axial tilt), and Earth’s small parallax reveals an extra 9% around the rim—59% in total!',
    tryThis:
      'Keep your telescope reticle centered on glowing rim craters to scan them and collect Real-World Fact Cards.',
  },
  exoplanets: {
    id: 'exoplanets',
    title: 'Tidally Locked Exoplanets',
    shortTag: 'Worlds Beyond Our Solar System',
    plainDefinition:
      'Many rocky exoplanets orbit close to small red dwarf stars. Intense gravity locks them so one side faces permanent daylight and the other faces endless night.',
    whyItMatters:
      'If an exoplanet’s orbit is eccentric or tilted, libration creates a wide "twilight belt" where the star rises and sets near the horizon—and tidal flexing can power volcanoes or warm hidden oceans!',
    tryThis:
      'Switch between Earth’s Moon, Pyros-4b, and Cryos-VII in the top bar to compare how different orbits reshape libration.',
  },
  optics_upgrade: {
    id: 'optics_upgrade',
    title: 'High-Magnification Optics',
    shortTag: 'Seeing Sharper Rim Details',
    plainDefinition:
      'Real astronomers upgrade from small backyard telescopes to mountain reflectors and laser-guided adaptive optics to sharpen blurry limb views.',
    whyItMatters:
      'Craters right on the Moon’s edge appear squished by perspective (foreshortening). Higher magnification and stabilized tracking reveal fine micro-craters and rilles.',
    tryThis:
      'Spend your earned Educational Points (EP) in the Optics menu to unlock Tier-2 and Tier-3 rim features!',
  },
};
