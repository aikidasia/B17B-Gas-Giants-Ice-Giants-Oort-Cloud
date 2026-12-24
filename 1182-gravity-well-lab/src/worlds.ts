import { ConceptCard, GlossaryTerm, WorldData } from './types';

export const WORLDS: WorldData[] = [
  {
    id: 'comet67p',
    name: 'Comet 67P',
    subtitle: 'Churyumov–Gerasimenko',
    category: 'Comet',
    surfaceGravityG: 0.0001,
    escapeVelocityKmS: 0.001, // 1 m/s
    densityGCm3: 0.53,
    radiusKm: 2,
    depthNorm: 0.09,
    neckNorm: 1.25,
    steepness: 1.55,
    color: '#63e6ff',
    coreColor: '#a6c2d4',
    maxSliderKmS: 0.0025,
    analogy: 'A gentle hop (~1 m/s) sends you floating off into space forever!',
    scienceFact:
      'ESA’s Philae lander actually bounced twice on Comet 67P in 2014 because its gravity is 10,000× weaker than Earth’s.',
  },
  {
    id: 'phobos',
    name: 'Phobos',
    subtitle: 'Inner Moon of Mars',
    category: 'Tiny Moon',
    surfaceGravityG: 0.0006,
    escapeVelocityKmS: 0.0114, // 11.4 m/s
    densityGCm3: 1.87,
    radiusKm: 11,
    depthNorm: 0.15,
    neckNorm: 1.15,
    steepness: 1.65,
    color: '#7cc6fe',
    coreColor: '#b59d8d',
    maxSliderKmS: 0.025,
    analogy: 'An energetic sprint or a fast baseball pitch (41 km/h) launches you into orbit!',
    scienceFact:
      'Phobos is so small and lumpy that a 100 lb person would weigh less than 1 ounce on its surface.',
  },
  {
    id: 'ceres',
    name: 'Ceres',
    subtitle: 'Largest Asteroid Belt World',
    category: 'Dwarf Planet',
    surfaceGravityG: 0.029,
    escapeVelocityKmS: 0.51,
    densityGCm3: 2.16,
    radiusKm: 473,
    depthNorm: 0.23,
    neckNorm: 1.05,
    steepness: 1.75,
    color: '#5eead4',
    coreColor: '#8fa3ad',
    maxSliderKmS: 1.0,
    analogy: 'About 1.5× the speed of sound—fast for a jet, tiny for a rocket.',
    scienceFact:
      'NASA’s Dawn spacecraft used a gentle ion thruster to orbit Ceres and study its bright salt deposits.',
  },
  {
    id: 'moon',
    name: 'The Moon',
    subtitle: 'Earth’s Natural Satellite',
    category: 'Rocky Moon',
    surfaceGravityG: 0.165,
    escapeVelocityKmS: 2.38,
    densityGCm3: 3.34,
    radiusKm: 1737,
    depthNorm: 0.32,
    neckNorm: 0.96,
    steepness: 1.85,
    color: '#93c5fd',
    coreColor: '#cbd5e1',
    maxSliderKmS: 4.5,
    analogy: 'Nearly 5× easier to escape than Earth—why Apollo’s lunar ascent stage was so small!',
    scienceFact:
      'With no atmosphere to slow rockets down, lunar probes can launch at shallow angles right into orbit.',
  },
  {
    id: 'mercury',
    name: 'Mercury',
    subtitle: 'Dense Iron-Core World',
    category: 'Dense Rocky',
    surfaceGravityG: 0.378,
    escapeVelocityKmS: 4.25,
    densityGCm3: 5.43,
    radiusKm: 2440,
    depthNorm: 0.40,
    neckNorm: 0.78,
    steepness: 2.15,
    color: '#fbbf24',
    coreColor: '#d9a45b',
    maxSliderKmS: 8.0,
    analogy: 'Same surface gravity as Mars (0.38 g), yet easier to escape because Mercury is compact and super dense!',
    scienceFact:
      'Mercury’s massive metallic core makes it almost as dense as Earth (5.43 g/cm³), giving its funnel a steep, narrow throat.',
    conceptTrigger: 'density_vs_mass',
  },
  {
    id: 'mars',
    name: 'Mars',
    subtitle: 'The Red Planet',
    category: 'Rocky Planet',
    surfaceGravityG: 0.379,
    escapeVelocityKmS: 5.03,
    densityGCm3: 3.93,
    radiusKm: 3390,
    depthNorm: 0.46,
    neckNorm: 0.94,
    steepness: 1.9,
    color: '#fb7185',
    coreColor: '#e06449',
    maxSliderKmS: 9.0,
    analogy: 'Matches Mercury’s 0.38 g surface pull, but its larger radius makes the gravity well deeper (5.03 km/s).',
    scienceFact:
      'Future Mars Sample Return rockets will need less than half Earth’s escape speed to lift Martian rocks into space.',
  },
  {
    id: 'venus',
    name: 'Venus',
    subtitle: 'Earth’s Cloudy Twin',
    category: 'Rocky Planet',
    surfaceGravityG: 0.904,
    escapeVelocityKmS: 10.36,
    densityGCm3: 5.24,
    radiusKm: 6052,
    depthNorm: 0.57,
    neckNorm: 0.85,
    steepness: 2.05,
    color: '#fcd34d',
    coreColor: '#e5b869',
    maxSliderKmS: 18.0,
    analogy: 'Nearly identical in size and well depth to Earth, wrapped in a crushing atmosphere.',
    scienceFact:
      'Even ignoring its thick clouds, Venus’s gravity well requires 10.36 km/s—over 30× the speed of sound!',
  },
  {
    id: 'earth',
    name: 'Earth',
    subtitle: 'Our Home Gravity Well',
    category: 'Rocky Planet',
    surfaceGravityG: 1.0,
    escapeVelocityKmS: 11.19,
    densityGCm3: 5.51,
    radiusKm: 6371,
    depthNorm: 0.62,
    neckNorm: 0.84,
    steepness: 2.1,
    color: '#38bdf8',
    coreColor: '#2596be',
    maxSliderKmS: 20.0,
    analogy: 'Our 1.00 g baseline: rockets must hit 11.19 km/s (~40,270 km/h) to leave Earth behind.',
    scienceFact:
      'Earth is the densest planet in the Solar System (5.51 g/cm³). Every interplanetary probe starts by climbing out of this well.',
  },
  {
    id: 'uranus',
    name: 'Uranus',
    subtitle: 'Tilted Ice Giant',
    category: 'Ice Giant',
    surfaceGravityG: 0.886,
    escapeVelocityKmS: 21.3,
    densityGCm3: 1.27,
    radiusKm: 25362,
    depthNorm: 0.74,
    neckNorm: 1.18,
    steepness: 1.65,
    color: '#22d3ee',
    coreColor: '#67e8f9',
    maxSliderKmS: 36.0,
    analogy: 'WEAKER surface gravity than Earth (0.89 g), yet almost DOUBLE Earth’s escape velocity (21.3 km/s)!',
    scienceFact:
      'Because Uranus is 4× wider than Earth, gravity keeps pulling on a climbing probe over a much longer distance.',
    conceptTrigger: 'density_vs_mass',
  },
  {
    id: 'neptune',
    name: 'Neptune',
    subtitle: 'Supersonic Ice Giant',
    category: 'Ice Giant',
    surfaceGravityG: 1.137,
    escapeVelocityKmS: 23.5,
    densityGCm3: 1.64,
    radiusKm: 24622,
    depthNorm: 0.79,
    neckNorm: 1.12,
    steepness: 1.72,
    color: '#60a5fa',
    coreColor: '#3b82f6',
    maxSliderKmS: 40.0,
    analogy: 'Slightly stronger surface gravity than Earth, but a deep outer-system well requiring 23.5 km/s.',
    scienceFact:
      'Neptune is slightly smaller than Uranus but more massive and denser, giving it a noticeably deeper gravity funnel.',
  },
  {
    id: 'saturn',
    name: 'Saturn',
    subtitle: 'Fluffy Ringed Gas Giant',
    category: 'Fluffy Gas Giant',
    surfaceGravityG: 1.065,
    escapeVelocityKmS: 35.5,
    densityGCm3: 0.69,
    radiusKm: 58232,
    depthNorm: 0.89,
    neckNorm: 1.38,
    steepness: 1.5,
    color: '#f59e0b',
    coreColor: '#e2c275',
    maxSliderKmS: 58.0,
    analogy: 'Less dense than water (0.69 g/cm³) and Earth-like 1.07 g at the clouds—yet takes a huge 35.5 km/s to escape!',
    scienceFact:
      'Saturn proves that fluffy, low-density giants can still create colossal gravity wells because their total mass is 95× Earth’s.',
    conceptTrigger: 'density_vs_mass',
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    subtitle: 'Colossal 60 km/s Giant',
    category: 'Gas Giant',
    surfaceGravityG: 2.528,
    escapeVelocityKmS: 59.5,
    densityGCm3: 1.33,
    radiusKm: 69911,
    depthNorm: 1.0,
    neckNorm: 1.32,
    steepness: 1.6,
    color: '#f97316',
    coreColor: '#d97745',
    maxSliderKmS: 90.0,
    analogy: 'The Solar System’s ultimate planetary gravity canyon: nearly 60 km/s (~214,000 km/h) to break free!',
    scienceFact:
      'Because Jupiter’s well is so deep, missions like Voyager and New Horizons slingshot past Jupiter to steal orbital speed for outer-system travel.',
    conceptTrigger: 'jupiter_well',
  },
];

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  escape_velocity: {
    id: 'escape_velocity',
    badge: 'CONCEPT UNLOCKED',
    title: 'What Is Escape Velocity?',
    plainSummary:
      'Escape velocity is the minimum speed a probe needs to coast away from a planet or moon without ever being pulled back down.',
    keyTakeaway:
      'When your trajectory arc turns glowing green, your probe has enough kinetic energy to climb all the way out of the gravity funnel!',
    realWorldNote:
      'Real mission planners calculate escape velocity to size rocket stages—Comet 67P only needs 1 m/s, while Earth needs 11.19 km/s.',
  },
  gravity_capture: {
    id: 'gravity_capture',
    badge: 'MISSION TELEMETRY',
    title: 'Captured by the Gravity Well',
    plainSummary:
      'If a probe launches slower than escape velocity, gravity steals its upward speed until it stops and slides right back to the center.',
    keyTakeaway:
      'Watch the preview arc: orange/amber arcs curve back into the funnel. Increase velocity until the arc locks glowing green!',
    realWorldNote:
      'Sub-escape launches aren’t always failures in real life—satellites intentionally stay below escape velocity so they remain in orbit!',
  },
  fuel_efficiency: {
    id: 'fuel_efficiency',
    badge: 'FLIGHT ENGINEERING',
    title: 'Why Fuel Efficiency Matters',
    plainSummary:
      'Blasting off way faster than escape velocity wastes expensive propellant. Hitting just above the green threshold maximizes your bonus!',
    keyTakeaway:
      'Aim for 100%–108% of escape velocity (the glowing OPTIMAL FUEL zone) to earn an S-Rank efficiency bonus.',
    realWorldNote:
      'In real rocket engineering, every extra kilogram of fuel requires even more fuel to lift it—so precision delta-v budgets make missions possible.',
  },
  density_vs_mass: {
    id: 'density_vs_mass',
    badge: 'DEEP PHYSICS',
    title: 'Surface Gravity (g) vs. Escape Velocity',
    plainSummary:
      'Why does fluffy Saturn feel almost like Earth at its cloud tops (1.07 g) yet need 35.5 km/s to escape, while dense Mercury matches Mars’s 0.38 g with a lower escape speed?',
    keyTakeaway:
      'Surface gravity depends on how close you are to the center, while escape velocity depends on BOTH total mass and radius—the total depth of the funnel!',
    realWorldNote:
      'Try clicking COMPARE in the top bar to overlay dense Mercury against fluffy Saturn—or Earth against Uranus—right on the grid!',
  },
  jupiter_well: {
    id: 'jupiter_well',
    badge: 'OUTER SYSTEM TITAN',
    title: 'Jupiter’s 60 km/s Gravity Canyon',
    plainSummary:
      'Jupiter holds more than twice the mass of all other Solar System planets combined, carving an enormous 59.5 km/s gravity well.',
    keyTakeaway:
      'Even at 2.53 g surface gravity, Jupiter’s huge radius means a probe must fight gravity over tens of thousands of kilometers.',
    realWorldNote:
      'Spacecraft like Juno and Europa Clipper use careful trajectories—and deep-space missions use Jupiter’s gravity well as a cosmic slingshot!',
  },
};

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Gravity Well',
    definition:
      'A visual way to imagine gravity as a funnel or dip in space. The heavier and more compact a world is, the deeper its funnel.',
    example: 'Comet 67P is a tiny dimple; Jupiter is a massive canyon.',
  },
  {
    term: 'Escape Velocity',
    unit: 'km/s or m/s',
    definition:
      'The minimum launch speed needed for a probe to break completely free of a world’s gravity without firing its engine again.',
    example: 'Earth: 11.19 km/s (~25,000 mph). Phobos: just 11.4 m/s.',
  },
  {
    term: 'Surface Gravity (g)',
    unit: 'g (Earth = 1.00 g)',
    definition:
      'How strongly gravity pulls on you right at the surface (or cloud tops). It tells you how heavy you feel standing there.',
    example: 'Uranus has 0.89 g (you’d feel lighter than on Earth!), yet its escape velocity is nearly double Earth’s.',
  },
  {
    term: 'Density',
    unit: 'g/cm³',
    definition:
      'How tightly packed a world’s matter is. Iron-rich rocky planets are dense; gas giants like Saturn are light and fluffy.',
    example: 'Mercury is 5.43 g/cm³ (dense metal & rock). Saturn is 0.69 g/cm³ (less dense than water!).',
  },
  {
    term: 'Fuel Efficiency',
    unit: '% of optimal delta-v',
    definition:
      'How close your launch speed is to the exact escape threshold without burning extra propellant.',
    example: 'Launching right at 1.01× escape speed earns a near-100% S-Rank mission efficiency bonus.',
  },
];

export function getWorldById(id: string): WorldData {
  return WORLDS.find((w) => w.id === id) ?? WORLDS[0];
}

export function formatSpeed(kmS: number): string {
  if (kmS < 0.1) {
    const mS = kmS * 1000;
    return mS < 10 ? `${mS.toFixed(2)} m/s` : `${mS.toFixed(1)} m/s`;
  }
  if (kmS < 10) {
    return `${kmS.toFixed(2)} km/s`;
  }
  return `${kmS.toFixed(1)} km/s`;
}

export function formatGravity(g: number): string {
  if (g < 0.001) return `${g.toFixed(4)} g`;
  if (g < 0.1) return `${g.toFixed(3)} g`;
  return `${g.toFixed(2)} g`;
}
