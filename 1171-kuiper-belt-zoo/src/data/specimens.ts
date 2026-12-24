import { ConceptEntry, Specimen, TierInfo } from '../types';

export const TIERS: TierInfo[] = [
  {
    tier: 1,
    title: 'Tier 1: The 2006 Planet Debate',
    shortName: 'Tier 1: 2006 Debate',
    description: 'Discovering Eris forced astronomers to write the 3 official IAU planet rules.'
  },
  {
    tier: 2,
    title: 'Tier 2: The Kuiper Belt Zoo',
    shortName: 'Tier 2: Kuiper Zoo',
    description: 'Meet fast-spinning ringed Haumea, frosty Makemake, rocky Ceres, and giant moon Charon.'
  },
  {
    tier: 3,
    title: 'Tier 3: The Detached Frontier',
    shortName: 'Tier 3: Deep Frontier',
    description: 'Explore icy comets and chart Sedna’s bizarre 11,400-year detached orbit.'
  }
];

export const CONCEPTS: Record<string, ConceptEntry> = {
  iau_rules: {
    id: 'iau_rules',
    term: 'The 3 IAU Planet Rules (2006)',
    kicker: 'Astronomy Concept Unlocked',
    summary:
      'In 2006, the International Astronomical Union defined a full Planet with 3 simple tests: (1) it orbits the Sun directly, (2) its gravity pulls it into a round shape, and (3) it has cleared its orbital neighborhood of rival debris.',
    analogy:
      'Think of a Planet like a snowplow that cleared its whole lane—while a Dwarf Planet is a round car sharing a busy highway!'
  },
  cleared_neighborhood: {
    id: 'cleared_neighborhood',
    term: 'Cleared Its Orbital Neighborhood',
    kicker: 'IAU Criterion #3',
    summary:
      'A full planet is so massive that its gravity sweeps up, flings away, or captures almost every other big object along its path around the Sun.',
    analogy:
      'Neptune weighs thousands of times more than all nearby Kuiper Belt objects combined, so its lane is clear. Pluto shares its lane with thousands of icy cousins.'
  },
  hydrostatic_equilibrium: {
    id: 'hydrostatic_equilibrium',
    term: 'Hydrostatic Equilibrium (Roundness)',
    kicker: 'IAU Criterion #2',
    summary:
      'When a space body has enough mass, its own gravity pulls equally from every direction toward the center—crushing jagged rock and ice into a smooth sphere (or spinning oval).',
    analogy:
      'Small asteroids like Vesta are like rigid pebbles that stay lumpy; bigger worlds like Ceres or Pluto act like soft clay squeezed into a ball.'
  },
  jacobi_ellipsoid: {
    id: 'jacobi_ellipsoid',
    term: 'Jacobi Ellipsoid & Dwarf Planet Ring',
    kicker: 'Haumea Spin Discovery',
    summary:
      'Haumea completes a full spin in just 3.9 hours—faster than any other large Solar System body! That rapid spin stretches it into an egg-shaped Jacobi ellipsoid and helped form a crisp icy ring around it.',
    analogy:
      'Spin a ball of pizza dough fast enough and its equator bulges outward—Haumea is doing that with solid rock and water ice!'
  },
  detached_orbit: {
    id: 'detached_orbit',
    term: 'Detached Elliptical Orbit',
    kicker: 'Sedna Frontier Discovery',
    summary:
      'Sedna follows a wildly stretched 11,400-year orbit from 76 AU out to 937 AU. Even at its closest point, it stays far beyond Neptune—so Neptune’s gravity can never tug it.',
    analogy:
      'If Neptune’s orbit were a dinner plate, Sedna’s path would loop all the way across the dining room and back!'
  }
};

export const SPECIMENS: Specimen[] = [
  {
    id: 'pluto',
    code: 'KBO-134340',
    name: 'Pluto',
    spriteKey: 'pluto',
    tier: 1,
    region: 'Kuiper Belt • 39.5 AU',
    distanceAu: '39.5 AU',
    diameterKm: '2,377 km',
    orbitPeriod: '248 yrs',
    shapeLabel: 'Round Sphere',
    laneLabel: 'Crowded Kuiper Belt',
    clue: 'Orbits the Sun directly and is pulled round by gravity, with a bright nitrogen-ice heart—but shares the Kuiper Belt with thousands of icy neighbors.',
    funFact: 'Pluto’s famous heart-shaped glacier, Tombaugh Regio, is made of slowly convecting frozen nitrogen!',
    criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
    classification: 'dwarf_planet',
    stampLabel: 'DWARF PLANET VERIFIED',
    rewardRep: 100,
    hasDebrisLane: true,
    accentColor: 0xfbbf24,
    accentHex: '#fbbf24'
  },
  {
    id: 'neptune',
    code: 'SOL-08',
    name: 'Neptune',
    spriteKey: 'neptune',
    tier: 1,
    region: 'Outer System • 30.1 AU',
    distanceAu: '30.1 AU',
    diameterKm: '49,244 km',
    orbitPeriod: '165 yrs',
    shapeLabel: 'Round Ice Giant',
    laneLabel: 'Cleared Orbit Lane',
    clue: 'Orbits the Sun directly, is massively round, and its huge gravity completely dominates and clears its orbital path.',
    funFact: 'Neptune’s gravity shepherds the inner edge of the Kuiper Belt and locks Pluto into a 2:3 orbital resonance.',
    criteria: { orbitsSun: true, isRound: true, clearedOrbit: true },
    classification: 'planet',
    stampLabel: 'PLANET VERIFIED',
    rewardRep: 100,
    hasDebrisLane: false,
    accentColor: 0x38bdf8,
    accentHex: '#38bdf8',
    conceptTrigger: 'cleared_neighborhood'
  },
  {
    id: 'eris',
    code: 'SDO-136199',
    name: 'Eris',
    spriteKey: 'eris',
    tier: 1,
    region: 'Scattered Disc • 67.8 AU',
    distanceAu: '67.8 AU',
    diameterKm: '2,326 km',
    orbitPeriod: '559 yrs',
    shapeLabel: 'Round Ice World',
    laneLabel: 'Crowded Scattered Disc',
    clue: 'Pluto’s near-twin in size and even more massive! Discovering Eris in 2005 sparked the 2006 IAU planet definition. Shares its icy zone with other scattered bodies.',
    funFact: 'Eris is so cold (−243°C) that its thin atmosphere freezes directly onto the ground as reflective white frost.',
    criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
    classification: 'dwarf_planet',
    stampLabel: 'DWARF PLANET VERIFIED',
    rewardRep: 120,
    hasDebrisLane: true,
    accentColor: 0x67e8f9,
    accentHex: '#67e8f9'
  },
  {
    id: 'vesta',
    code: 'AST-00004',
    name: '4 Vesta',
    spriteKey: 'vesta',
    tier: 1,
    region: 'Asteroid Belt • 2.36 AU',
    distanceAu: '2.36 AU',
    diameterKm: '525 km',
    orbitPeriod: '3.6 yrs',
    shapeLabel: 'Lumpy & Irregular',
    laneLabel: 'Crowded Asteroid Belt',
    clue: 'Orbits the Sun inside the Asteroid Belt, but lacks enough gravity to crush its jagged rocky ridges and giant impact basin into a round sphere.',
    funFact: 'Vesta’s south-pole crater Rheasilvia is nearly 500 km wide—almost as wide as Vesta itself!',
    criteria: { orbitsSun: true, isRound: false, clearedOrbit: false },
    classification: 'small_body',
    stampLabel: 'SMALL BODY VERIFIED',
    rewardRep: 110,
    hasDebrisLane: true,
    accentColor: 0xa78bfa,
    accentHex: '#a78bfa',
    conceptTrigger: 'hydrostatic_equilibrium'
  },
  {
    id: 'ceres',
    code: 'AST-00001',
    name: 'Ceres',
    spriteKey: 'ceres',
    tier: 2,
    region: 'Asteroid Belt • 2.77 AU',
    distanceAu: '2.77 AU',
    diameterKm: '939 km',
    orbitPeriod: '4.6 yrs',
    shapeLabel: 'Round Sphere',
    laneLabel: 'Crowded Asteroid Belt',
    clue: 'The largest object in the Asteroid Belt—massive enough for gravity to pull it round, yet it still shares the belt with millions of rocky asteroids.',
    funFact: 'The bright white spots in Ceres’s Occator Crater are salty mineral deposits left behind by ancient icy brines.',
    criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
    classification: 'dwarf_planet',
    stampLabel: 'DWARF PLANET VERIFIED',
    rewardRep: 120,
    hasDebrisLane: true,
    accentColor: 0x94a3b8,
    accentHex: '#94a3b8'
  },
  {
    id: 'haumea',
    code: 'KBO-136108',
    name: 'Haumea',
    spriteKey: 'haumea',
    tier: 2,
    region: 'Kuiper Belt • 43.2 AU',
    distanceAu: '43.2 AU',
    diameterKm: '~1,560 km',
    orbitPeriod: '284 yrs',
    shapeLabel: 'Spinning Ellipsoid',
    laneLabel: 'Crowded Kuiper Belt',
    clue: 'Orbits the Sun in the Kuiper Belt. Its 3.9-hour spin stretches its round equilibrium shape into an egg-like ellipsoid surrounded by a faint ring!',
    funFact: 'Haumea is the first known Kuiper Belt object discovered to have its own planetary ring—plus two icy moons, Hiʻiaka and Namaka!',
    criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
    classification: 'dwarf_planet',
    stampLabel: 'DWARF PLANET VERIFIED',
    rewardRep: 150,
    hasDebrisLane: true,
    accentColor: 0x38bdf8,
    accentHex: '#38bdf8',
    conceptTrigger: 'jacobi_ellipsoid',
    miniLab: 'haumea_spin'
  },
  {
    id: 'makemake',
    code: 'KBO-136472',
    name: 'Makemake',
    spriteKey: 'makemake',
    tier: 2,
    region: 'Kuiper Belt • 45.8 AU',
    distanceAu: '45.8 AU',
    diameterKm: '1,430 km',
    orbitPeriod: '306 yrs',
    shapeLabel: 'Round Ice World',
    laneLabel: 'Crowded Kuiper Belt',
    clue: 'Orbits the Sun directly as a bright, round copper-frosted world in the classical Kuiper Belt alongside thousands of icy neighbors.',
    funFact: 'Makemake is the second-brightest object in the Kuiper Belt after Pluto and was named after the creation deity of Rapa Nui.',
    criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
    classification: 'dwarf_planet',
    stampLabel: 'DWARF PLANET VERIFIED',
    rewardRep: 130,
    hasDebrisLane: true,
    accentColor: 0xf97316,
    accentHex: '#f97316'
  },
  {
    id: 'charon',
    code: 'PLU-I',
    name: 'Charon',
    spriteKey: 'charon',
    tier: 2,
    region: 'Pluto System • 39.5 AU',
    distanceAu: '39.5 AU',
    diameterKm: '1,212 km',
    orbitPeriod: '6.4 days (Pluto)',
    shapeLabel: 'Round Sphere',
    laneLabel: 'Orbits Pluto',
    clue: 'Large and round enough for hydrostatic equilibrium—but watch Criterion #1! Charon orbits Pluto (their shared center of mass), not the Sun directly.',
    funFact: 'Charon’s dark red north pole (“Mordor Macula”) is stained by methane gas escaping from Pluto’s atmosphere!',
    criteria: { orbitsSun: false, isRound: true, clearedOrbit: false },
    classification: 'moon',
    stampLabel: 'MOON VERIFIED',
    rewardRep: 140,
    hasDebrisLane: false,
    orbitsHostBody: 'Pluto',
    accentColor: 0x34d399,
    accentHex: '#34d399'
  },
  {
    id: 'halley',
    code: '1P/HALLEY',
    name: 'Comet Halley',
    spriteKey: 'halley',
    tier: 3,
    region: 'Outer–Inner Orbit',
    distanceAu: '0.6–35 AU',
    diameterKm: '15 × 8 km',
    orbitPeriod: '76 yrs',
    shapeLabel: 'Peanut-Shaped Core',
    laneLabel: 'Crosses Planetary Lanes',
    clue: 'Orbits the Sun on a long elliptical loop, but its tiny 15-km icy nucleus has far too little gravity to become round or clear any orbital lane.',
    funFact: 'Halley’s nucleus is darker than coal—it only looks bright near the Sun when sunlight vaporizes its ice into a glowing coma and tail.',
    criteria: { orbitsSun: true, isRound: false, clearedOrbit: false },
    classification: 'small_body',
    stampLabel: 'SMALL BODY VERIFIED',
    rewardRep: 130,
    hasDebrisLane: true,
    accentColor: 0xc084fc,
    accentHex: '#c084fc'
  },
  {
    id: 'sedna',
    code: 'DET-90377',
    name: 'Sedna',
    spriteKey: 'sedna',
    tier: 3,
    region: 'Detached Disc • 76–937 AU',
    distanceAu: '76–937 AU',
    diameterKm: '~1,000 km',
    orbitPeriod: '11,400 yrs',
    shapeLabel: 'Round Crimson World',
    laneLabel: 'Detached Outer Frontier',
    clue: 'Orbits the Sun on a mind-bending 11,400-year detached ellipse! Massive enough to be round, but far too small to clear the vast outer frontier.',
    funFact: 'Sedna is one of the reddest objects in the Solar System and won’t reach its closest point to the Sun again until the year 2076.',
    criteria: { orbitsSun: true, isRound: true, clearedOrbit: false },
    classification: 'dwarf_planet',
    stampLabel: 'DWARF PLANET VERIFIED',
    rewardRep: 200,
    hasDebrisLane: true,
    accentColor: 0xfb7185,
    accentHex: '#fb7185',
    conceptTrigger: 'detached_orbit',
    miniLab: 'sedna_orbit'
  }
];

export const GLOSSARY_LIST: ConceptEntry[] = Object.values(CONCEPTS);

export function getClassificationTitle(c: Specimen['classification']): string {
  switch (c) {
    case 'planet':
      return 'Planet';
    case 'dwarf_planet':
      return 'Dwarf Planet';
    case 'small_body':
      return 'Small Solar System Body';
    case 'moon':
      return 'Moon';
  }
}
