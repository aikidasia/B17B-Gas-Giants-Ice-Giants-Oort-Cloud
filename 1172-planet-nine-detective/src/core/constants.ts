import { ConceptCard, EtnoOrbit, SurveyCone } from '../types';

export const MAX_RADAR_AU = 660;
export const NEPTUNE_AU = 30;
export const CLUSTER_CENTER_DEG = 35; // ETNO perihelia cluster around ~35 degrees
export const IDEAL_P9_ANGLE_DEG = 215; // Anti-aligned (~180 deg opposite ETNO cluster)
export const IDEAL_P9_DIST_AU = 490;
export const IDEAL_P9_MASS = 6.5;

export const INITIAL_ETNOS: Omit<EtnoOrbit, 'currentPerihelionRad' | 'mapped' | 'mapProgress'>[] = [
  {
    id: 'sedna',
    name: '90377 Sedna',
    semiMajorAu: 506,
    eccentricity: 0.84,
    basePerihelionRad: (28 * Math.PI) / 180,
    meanAnomalyRad: 0.45,
    orbitSpeed: 0.14,
    fact: 'Sedna never comes closer than 76 AU—more than twice as far as Neptune!',
    color: '#38f2ff',
  },
  {
    id: 'vp113',
    name: '2012 VP113',
    semiMajorAu: 266,
    eccentricity: 0.70,
    basePerihelionRad: (36 * Math.PI) / 180,
    meanAnomalyRad: 1.9,
    orbitSpeed: 0.21,
    fact: 'Nicknamed "Biden," its orbit stays locked far beyond Neptune’s gravitational reach.',
    color: '#5ce1ff',
  },
  {
    id: 'leleakuhonua',
    name: 'Leleakuhonua',
    semiMajorAu: 480,
    eccentricity: 0.82,
    basePerihelionRad: (43 * Math.PI) / 180,
    meanAnomalyRad: 3.1,
    orbitSpeed: 0.15,
    fact: 'Takes over 30,000 Earth years to complete a single giant loop around the Sun.',
    color: '#7bf1a8',
  },
  {
    id: 'vn112',
    name: '2004 VN112',
    semiMajorAu: 325,
    eccentricity: 0.81,
    basePerihelionRad: (31 * Math.PI) / 180,
    meanAnomalyRad: 5.1,
    orbitSpeed: 0.18,
    fact: 'Shares nearly the exact same orbital tilt and direction as Sedna.',
    color: '#a78bfa',
  },
  {
    id: 'gb174',
    name: '2010 GB174',
    semiMajorAu: 360,
    eccentricity: 0.83,
    basePerihelionRad: (41 * Math.PI) / 180,
    meanAnomalyRad: 2.5,
    orbitSpeed: 0.17,
    fact: 'One of the key icy worlds that sparked the modern Planet Nine investigation.',
    color: '#67e8f9',
  },
  {
    id: 'rf98',
    name: '2013 RF98',
    semiMajorAu: 350,
    eccentricity: 0.80,
    basePerihelionRad: (26 * Math.PI) / 180,
    meanAnomalyRad: 4.2,
    orbitSpeed: 0.17,
    fact: 'Its stretched oval orbit points in the same cosmic direction as its neighbors.',
    color: '#93c5fd',
  },
];

export const INITIAL_SURVEY_CONES: SurveyCone[] = [
  {
    id: 'cone_north',
    name: 'Northern Spring Survey',
    centerDeg: 38,
    halfWidthDeg: 28,
    maxAu: 560,
    audited: false,
    summary: 'Deep telescopic snapshots pointed here during clear northern spring nights—finding several clustered ETNOs.',
  },
  {
    id: 'cone_south',
    name: 'Southern Winter Survey',
    centerDeg: 145,
    halfWidthDeg: 26,
    maxAu: 500,
    audited: false,
    summary: 'Looked deep into the opposite southern sky, yet found very few aligned extreme orbits here.',
  },
  {
    id: 'cone_west',
    name: 'Autumn Deep Field',
    centerDeg: 270,
    halfWidthDeg: 24,
    maxAu: 520,
    audited: false,
    summary: 'Clear autumn sky window away from the Milky Way; still showed far fewer perihelia than the 35° cluster.',
  },
];

export const EDUCATIONAL_CONCEPTS: Record<string, ConceptCard> = {
  au_etno: {
    id: 'au_etno',
    term: 'AU & Distant Icy Worlds (ETNOs)',
    badge: 'MISSION 1 BRIEFING',
    summary:
      'Space is huge, so astronomers measure distances in Astronomical Units (AU). 1 AU is the distance from Earth to the Sun. Neptune orbits at 30 AU, while Extreme Trans-Neptunian Objects (ETNOs) swing hundreds of AU into the freezing dark!',
    realWorldLink:
      'Click or tap steady glowing cyan blips on the radar to map real ETNO orbits. Tap fast amber asteroids or jittery purple static blips to filter out false signals.',
    tryThis: 'Map 4 ETNO orbits and filter 2 background noise blips to spot the mysterious pattern.',
  },
  gravity_well: {
    id: 'gravity_well',
    term: 'Hypothesis A: Planet Nine Gravity Well',
    badge: 'MISSION 2 BRIEFING',
    summary:
      'Look at those mapped orbits—they all stretch out in almost the same direction! Scientists wonder if an unseen super-Earth (5 to 10 times Earth’s mass, 400+ AU away) uses its gravity well like a cosmic sheepdog, nudging icy orbits into an aligned cluster.',
    realWorldLink:
      'In real physics, a giant planet’s gravity pulls passing icy objects into "anti-aligned" orbits—meaning Planet Nine would sit roughly opposite (~180°) from where the ETNOs cluster!',
    tryThis: 'Drag Planet Nine on the radar (or tune Mass & Distance sliders) until Orbital Alignment reaches 85%+.',
  },
  selection_bias: {
    id: 'selection_bias',
    term: 'Hypothesis B: Telescope Sky-Bias Audit',
    badge: 'MISSION 3 BRIEFING',
    summary:
      'Good scientists always try to prove themselves wrong! Observational Selection Bias happens when we only find things where we happened to look—like searching for lost keys only under a bright streetlight.',
    realWorldLink:
      'Past telescopes avoided the glowing Milky Way band and rainy seasons, creating sky cones and blind spots. Let’s test whether those blind spots alone could fake the orbital cluster!',
    tryThis: 'Tap 2 amber Survey Cones to audit their coverage, then run the Bias Simulation.',
  },
  rubin_sweep: {
    id: 'rubin_sweep',
    term: 'Vera Rubin Observatory Search Sweep',
    badge: 'MISSION 4 BRIEFING',
    summary:
      'Our bias audit showed that telescope blind spots only explain part of the pattern—the Planet Nine hypothesis is still alive! Now it’s time to use the Vera Rubin Observatory in Chile, which photographs the entire visible sky every few nights.',
    realWorldLink:
      'Telescope time is precious! Use your Gravity Well prediction (opposite the ETNO cluster, ~450–550 AU) to pick the highest-probability glowing sectors on the radar grid.',
    tryThis: 'Scan outer-system sectors within your 6-night survey budget to locate Planet Nine!',
  },
  perihelion: {
    id: 'perihelion',
    term: 'Perihelion & Elliptical Orbits',
    badge: 'ASTRONOMY GLOSSARY',
    summary:
      'Planets and icy worlds don’t travel in perfect circles—they travel in stretched ovals called ellipses. Perihelion is the point in an orbit closest to the Sun, while Aphelion is the farthest point.',
    realWorldLink:
      'When astronomers say ETNO orbits are "aligned," they mean their perihelion points all bunch up on the same side of the Solar System.',
  },
  orbital_alignment: {
    id: 'orbital_alignment',
    term: 'Orbital Clustering & Probability',
    badge: 'ASTRONOMY GLOSSARY',
    summary:
      'If you toss six arrows randomly, they should point in all different directions. Seeing six distant icy orbits all pointing within a narrow slice of the sky has less than a 1-in-200 chance of happening purely by coincidence.',
    realWorldLink:
      'Astronomers use computer simulations (just like your Gravity Well Lab!) to test whether a hidden planet explains the math.',
  },
};

export const GLOSSARY_ORDER = [
  'au_etno',
  'perihelion',
  'orbital_alignment',
  'gravity_well',
  'selection_bias',
  'rubin_sweep',
];

export const MISSION_META: Record<
  1 | 2 | 3 | 4,
  { title: string; shortGoal: string; badge: string }
> = {
  1: {
    title: 'Plot the Outer-System Radar',
    shortGoal: 'Map 4 ETNO orbits & filter 2 noise blips',
    badge: 'PHASE 1 · RADAR SCAN',
  },
  2: {
    title: 'Test Planet Nine Gravity Well',
    shortGoal: 'Position Planet Nine to reach ≥85% Orbital Alignment',
    badge: 'PHASE 2 · GRAVITY LAB',
  },
  3: {
    title: 'Audit Telescope Sky Bias',
    shortGoal: 'Inspect 2 survey cones & run the Bias Simulation',
    badge: 'PHASE 3 · BIAS AUDIT',
  },
  4: {
    title: 'Vera Rubin Observatory Sweep',
    shortGoal: 'Scan glowing outer sectors to detect Planet Nine',
    badge: 'PHASE 4 · SKY SWEEP',
  },
};
