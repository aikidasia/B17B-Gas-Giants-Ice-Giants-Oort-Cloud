import { GasType, FieldGeometry, TutorialStep, VocabEntry, WorldConfig, WorldId } from '../types';

export const WORLD_ORDER: WorldId[] = ['earth', 'jupiter', 'saturn', 'uranus', 'mars'];

export const GAS_PALETTES: Record<GasType, { label: string; primary: string; secondary: string; nm: string }> = {
  O2_N2: {
    label: 'Oxygen & Nitrogen (O₂ / N₂)',
    primary: '#34f5a8',
    secondary: '#fb568b',
    nm: '557.7 nm Green · 630.0 nm Crimson',
  },
  H2: {
    label: 'Hydrogen (H₂)',
    primary: '#38e8ff',
    secondary: '#c084fc',
    nm: '121.6 nm Lyman-α UV · Crimson-Violet',
  },
  CO2: {
    label: 'Carbon Dioxide (CO₂)',
    primary: '#818cf8',
    secondary: '#a78bfa',
    nm: '200–350 nm CO₂⁺ Ultraviolet',
  },
};

export const FIELD_LABELS: Record<FieldGeometry, string> = {
  dipole: 'Global Dipole',
  tilted_offset: 'Tilted Offset Field',
  crustal_patches: 'Crustal Magnetic Patches',
};

export const WORLDS: Record<WorldId, WorldConfig> = {
  earth: {
    id: 'earth',
    name: 'Earth',
    badge: 'Visible Green & Red',
    subtitle: 'Oxygen & nitrogen skies shaped by a classic 11° magnetic dipole.',
    targetGas: 'O2_N2',
    targetField: 'dipole',
    targetTiltDeg: 11,
    tiltToleranceDeg: 5,
    defaultTiltDeg: 32,
    wavelengthLabel: '557.7 nm O₂ Green · 630 nm Crimson',
    shieldStrength: 0.88,
    planetColors: {
      coreLight: '#38bdf8',
      coreMid: '#1d4ed8',
      coreDark: '#0b1945',
      atmosphere: 'rgba(96, 165, 250, 0.45)',
      accent: '#22c55e',
    },
    auroraColors: {
      primary: '#34f5a8',
      secondary: '#fb568b',
      uvPrimary: '#67e8f9',
      uvSecondary: '#e879f9',
    },
    sciencePopup: {
      title: 'Earth’s Emerald & Crimson Curtains',
      summary:
        'When fast-moving particles from the Sun reach Earth, our planet’s bar-magnet (dipole) field guides them toward the North and South Poles. There they bump into oxygen and nitrogen gas, making the sky shimmer in bright green and ruby red!',
      realWorldToolTitle: 'Real-World Connection: NOAA Space-Weather Forecasts',
      realWorldToolText:
        'Space-weather scientists use solar-wind satellites a million miles upstream from Earth to forecast geomagnetic storms, helping astronauts, power grids, and GPS satellites stay safe—and telling families when to look up for Northern Lights.',
      vocab: [
        {
          term: 'Dipole Field',
          definition: 'A magnetic field shaped like a giant bar magnet with a North Pole and a South Pole.',
        },
        {
          term: 'Solar Wind',
          definition: 'A steady stream of charged particles flowing outward from the Sun across the solar system.',
        },
      ],
    },
  },
  jupiter: {
    id: 'jupiter',
    name: 'Jupiter',
    badge: 'Io Plasma UV',
    subtitle: 'Permanent ultraviolet rings supercharged by volcanic moon Io.',
    targetGas: 'H2',
    targetField: 'dipole',
    targetTiltDeg: 10,
    tiltToleranceDeg: 5,
    defaultTiltDeg: 44,
    wavelengthLabel: '121.6 nm H₂ Ultraviolet · Io Plasma Torus',
    shieldStrength: 1.0,
    hasIoTorus: true,
    planetColors: {
      coreLight: '#f3d2a2',
      coreMid: '#c68352',
      coreDark: '#4a281c',
      atmosphere: 'rgba(125, 211, 252, 0.35)',
      accent: '#b45309',
    },
    auroraColors: {
      primary: '#38f2ff',
      secondary: '#a855f7',
      uvPrimary: '#67e8f9',
      uvSecondary: '#c084fc',
    },
    conceptIntro: {
      kicker: 'New Space-Weather Concept',
      title: 'Io’s Volcanic Plasma Engine',
      body:
        'Jupiter’s auroras never turn off! Its tiny volcanic moon Io blasts sulfur and oxygen gas into space, forming a glowing donut of electrified gas (plasma) around Jupiter. Jupiter’s huge magnetic dipole whips that plasma into its hydrogen atmosphere to paint blinding ultraviolet auroras.',
      vocab: [
        {
          term: 'Plasma',
          definition: 'Super-energized gas whose atoms carry electric charges so magnetic fields can steer them.',
        },
        {
          term: 'Ultraviolet (UV) Light',
          definition: 'A high-energy color of light beyond violet that human eyes cannot see, but space telescopes can!',
        },
      ],
    },
    sciencePopup: {
      title: 'Jupiter’s Permanent Ultraviolet Megastorm',
      summary:
        'Jupiter’s auroras are hundreds of times brighter than Earth’s and larger than our entire planet! Because Io constantly feeds volcanic plasma into Jupiter’s 10°-tilted dipole field, its hydrogen gas glows nonstop in intense cyan-violet ultraviolet light.',
      realWorldToolTitle: 'Real-World Connection: Hubble & Juno UV Spectrometers',
      realWorldToolText:
        'Astronomers use ultraviolet cameras on the Hubble Space Telescope and NASA’s Juno spacecraft to map Jupiter’s invisible UV auroras and even spot the bright glowing “footprint” where Io’s magnetic flux tube touches the clouds.',
      vocab: [
        {
          term: 'Plasma Torus',
          definition: 'A glowing ring-shaped cloud of charged particles trapped in orbit around a planet.',
        },
      ],
    },
  },
  saturn: {
    id: 'saturn',
    name: 'Saturn',
    badge: 'Crimson-Violet UV',
    subtitle: 'Hydrogen UV rings aligned almost perfectly with Saturn’s spin axis.',
    targetGas: 'H2',
    targetField: 'dipole',
    targetTiltDeg: 1,
    tiltToleranceDeg: 5,
    defaultTiltDeg: 38,
    wavelengthLabel: '120–160 nm H₂ Crimson-Violet UV',
    shieldStrength: 0.9,
    hasRings: true,
    ringTiltRad: -0.24,
    planetColors: {
      coreLight: '#f6df9d',
      coreMid: '#c8a566',
      coreDark: '#4f3f26',
      atmosphere: 'rgba(216, 180, 254, 0.35)',
      accent: '#fde68a',
    },
    auroraColors: {
      primary: '#f43f5e',
      secondary: '#a855f7',
      uvPrimary: '#fb7185',
      uvSecondary: '#c084fc',
    },
    conceptIntro: {
      kicker: 'New Space-Weather Concept',
      title: 'Saturn’s Perfectly Aligned Dipole',
      body:
        'Unlike Earth or Jupiter, Saturn’s magnetic dipole has almost zero tilt (under 1°)! Its magnetic poles line up right on top of its spinning North and South Poles, painting smooth crimson-violet hydrogen auroras above its icy rings.',
      vocab: [
        {
          term: 'Aligned Dipole',
          definition: 'A magnetic field whose north and south magnetic poles line up nearly straight with the planet’s rotation axis.',
        },
      ],
    },
    sciencePopup: {
      title: 'Saturn’s Crimson-Violet Hydrogen Crown',
      summary:
        'Saturn’s ultra-aligned dipole channels solar wind gusts straight onto its poles, exciting hydrogen gas into crimson, magenta, and deep ultraviolet curtains that tower over 1,000 kilometers above the cloud tops.',
      realWorldToolTitle: 'Real-World Connection: Multi-Wavelength Space Cameras',
      realWorldToolText:
        'By combining ultraviolet and infrared instruments (like those flown on the Cassini orbiter), scientists measure how fast Saturn’s upper atmosphere heats up during a solar storm.',
      vocab: [
        {
          term: 'Spectrometer',
          definition: 'A scientific instrument that splits light into a rainbow of wavelengths to identify which gases are glowing.',
        },
      ],
    },
  },
  uranus: {
    id: 'uranus',
    name: 'Uranus',
    badge: 'Tilted Offset UV',
    subtitle: 'An extreme 59° off-center magnetic field paints lopsided auroras.',
    targetGas: 'H2',
    targetField: 'tilted_offset',
    targetTiltDeg: 59,
    tiltToleranceDeg: 5,
    defaultTiltDeg: 18,
    wavelengthLabel: '121–160 nm Skewed H₂ UV · 59° Offset',
    shieldStrength: 0.78,
    hasRings: true,
    ringTiltRad: 1.32,
    planetColors: {
      coreLight: '#a5f3fc',
      coreMid: '#38bdf8',
      coreDark: '#164e63',
      atmosphere: 'rgba(103, 232, 249, 0.42)',
      accent: '#67e8f9',
    },
    auroraColors: {
      primary: '#2dd4bf',
      secondary: '#818cf8',
      uvPrimary: '#5eead4',
      uvSecondary: '#a78bfa',
    },
    conceptIntro: {
      kicker: 'New Space-Weather Concept',
      title: 'Uranus’s Wild Tilted Offset Field',
      body:
        'Uranus doesn’t play by normal magnetic rules! Not only is its magnetic field tilted a huge 59°, it is also shifted off-center from the planet’s core. That means its hydrogen auroras appear in strange, shifting spots far away from the geographic poles!',
      vocab: [
        {
          term: 'Tilted Offset Field',
          definition: 'A magnetic field that is both sharply tilted and shifted away from the center of a planet, creating uneven auroras.',
        },
      ],
    },
    sciencePopup: {
      title: 'Uranus’s Tumbling Corkscrew Auroras',
      summary:
        'Because Uranus rolls on its side AND has a 59° off-center magnetic field, its magnetic shield opens and closes to the solar wind every single day—sparking brief, bright blue-green and ultraviolet patches at unexpected latitudes.',
      realWorldToolTitle: 'Real-World Connection: Planetary Dynamo Modeling',
      realWorldToolText:
        'Geophysicists study Uranus’s lopsided field to understand what lies hidden deep inside ice-giant planets—likely a salty, electrically conducting water-ammonia ocean closer to the surface than Earth’s iron core.',
      vocab: [
        {
          term: 'Magnetopause',
          definition: 'The outer invisible boundary where a planet’s magnetic shield pushes back against incoming solar wind.',
        },
      ],
    },
  },
  mars: {
    id: 'mars',
    name: 'Mars',
    badge: 'Crustal Patches',
    subtitle: 'No global shield—ancient magnetized rock patches spark local UV auroras.',
    targetGas: 'CO2',
    targetField: 'crustal_patches',
    targetTiltDeg: 35,
    tiltToleranceDeg: 6,
    defaultTiltDeg: 10,
    wavelengthLabel: '200–350 nm CO₂⁺ Patchy UV',
    shieldStrength: 0.48,
    planetColors: {
      coreLight: '#f59e6c',
      coreMid: '#c25731',
      coreDark: '#4a1b10',
      atmosphere: 'rgba(167, 139, 250, 0.34)',
      accent: '#ea580c',
    },
    auroraColors: {
      primary: '#a78bfa',
      secondary: '#60a5fa',
      uvPrimary: '#c4b5fd',
      uvSecondary: '#38bdf8',
    },
    conceptIntro: {
      kicker: 'New Space-Weather Concept',
      title: 'Mars’s Crustal Magnetic Patches',
      body:
        'Mars lost its global magnetic shield billions of years ago. Instead, ancient magnetic iron rocks frozen inside its crust act like tiny local umbrellas! When solar wind hits Mars’s carbon dioxide (CO₂) air, patchy ultraviolet auroras light up right over those magnetic rock regions.',
      vocab: [
        {
          term: 'Crustal Magnetism',
          definition: 'Pockets of magnetic rock locked inside a planet’s outer crust that create small, localized magnetic arches.',
        },
      ],
    },
    sciencePopup: {
      title: 'Mars’s Patchy Ultraviolet Glow',
      summary:
        'Without a planet-wide dipole shield, solar wind washes directly across Mars’s thin carbon dioxide sky. Magnetized crustal patches funnel particles into glowing violet-blue ultraviolet pockets—and huge solar storms can even make the whole Martian nightside softly glow!',
      realWorldToolTitle: 'Real-World Connection: MAVEN & Mars Astronaut Shielding',
      realWorldToolText:
        'NASA’s MAVEN orbiter tracks Martian auroras to measure how solar wind slowly strips away Mars’s atmosphere—and helps mission planners design radiation shelters for future human explorers on Mars.',
      vocab: [
        {
          term: 'Atmospheric Escape',
          definition: 'When solar wind strips gas particles away from a planet that lacks a strong global magnetic shield.',
        },
      ],
    },
  },
};

export const EARTH_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 0,
    sectionId: 'sec-gas',
    title: 'Step 1: Match Atmospheric Gas',
    body: 'Each gas glows a different color when struck by space particles! Select O₂ / N₂ (Oxygen & Nitrogen) to paint Earth’s emerald green and crimson aurora.',
  },
  {
    id: 1,
    sectionId: 'sec-field',
    title: 'Step 2: Choose Magnetic Field Geometry',
    body: 'Magnetic fields act like invisible highways guiding solar particles. Select Dipole to shape Earth’s global North-and-South bar-magnet field.',
  },
  {
    id: 2,
    sectionId: 'sec-tilt',
    title: 'Step 3: Dial the Resonance Tilt Slider',
    body: 'Slide the Resonance Tilt angle toward Earth’s 11° magnetic tilt until the glowing Oscilloscope waves lock together in harmony!',
  },
  {
    id: 3,
    sectionId: 'sec-shield',
    title: 'Step 4: Test Shield & Synthesize!',
    body: 'Tap ⚡ Test Solar Gust to watch Earth’s magnetic deflector ripple against solar wind, then tap ✦ Synthesize to trigger the Spectrum Bloom!',
  },
];

export const GLOSSARY_ENTRIES: VocabEntry[] = [
  {
    term: 'Aurora',
    definition: 'Glowing curtains of light high in a planet’s atmosphere, created when charged space particles energize atmospheric gases.',
  },
  {
    term: 'Solar Wind',
    definition: 'A continuous breeze of charged particles streaming outward from the Sun at over a million miles per hour.',
  },
  {
    term: 'Dipole Field',
    definition: 'A global magnetic field shaped like a giant bar magnet with two main poles (Earth, Jupiter, and Saturn).',
  },
  {
    term: 'Tilted Offset Field',
    definition: 'A lopsided magnetic field tilted sharply and shifted away from the planet’s center (Uranus).',
  },
  {
    term: 'Crustal Patches',
    definition: 'Localized magnetic umbrellas produced by ancient magnetized rocks in a planet’s crust (Mars).',
  },
  {
    term: 'Ultraviolet (UV) Light',
    definition: 'High-energy light beyond visible violet. Space telescopes use UV lenses to see hydrogen and CO₂ auroras on other worlds.',
  },
  {
    term: 'Plasma Torus',
    definition: 'A glowing donut of electrified gas trapped in orbit around Jupiter, fed by volcanoes on its moon Io.',
  },
  {
    term: 'Shield Stability (Magnetopause)',
    definition: 'How strongly a planet’s magnetic deflector pushes back and ripples when hit by a gust of solar wind.',
  },
];
