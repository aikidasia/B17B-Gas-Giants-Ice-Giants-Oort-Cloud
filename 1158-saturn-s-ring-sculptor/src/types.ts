export type ScreenState = 'title' | 'playing' | 'gameover';

export type MoonId = 'pan' | 'daphnis' | 'prometheus';

export type ConceptId =
  | 'shepherd_moons'
  | 'encke_keeler_gaps'
  | 'vertical_ice_waves'
  | 'resonance_ripples'
  | 'micrometeorite_dust'
  | 'spokes_propellers';

export interface RingBandConfig {
  id: string;
  name: string;
  innerR: number;
  outerR: number;
  baseAlpha: number;
  ivoryTint: string;
  particleDensity: number;
}

export interface GapConfig {
  id: 'encke' | 'keeler' | 'f_edge';
  name: string;
  innerR: number;
  outerR: number;
  centerR: number;
  realWidthKm: number;
  idealMoon: MoonId;
}

export interface MoonDefinition {
  id: MoonId;
  name: string;
  diameterKm: number;
  specialty: string;
  targetGap: 'encke' | 'keeler' | 'f_edge';
  color: string;
  glowColor: string;
  wakeStrength: number;
  tensionRate: number;
  unlockStep: number;
  shortBlurb: string;
}

export interface ShepherdMoon {
  id: MoonId;
  placed: boolean;
  r: number;           // Normalized orbital radius (0..1)
  theta: number;       // Angle in radians
  omega: number;       // Angular velocity (rad/s)
  tension: number;     // 0..1 gravitational edge tension
  edgeProximity: number; // 0..1 how close to a ring edge
  nearestEdgeR: number;
  waveHeightKm: number; // Live computed vertical ice-wave height (0..2.8 km)
  ridgePulsePhase: number;
  rippleCooldown: number;
}

export interface IceBoulder {
  r: number;
  theta: number;
  omega: number;
  size: number;
  baseBrightness: number;
  ringZone: 'C' | 'B' | 'A' | 'F';
  shimmerPhase: number;
}

export interface ResonanceRipple {
  id: number;
  originR: number;
  originTheta: number;
  innerWaveR: number;
  outerWaveR: number;
  speed: number;
  age: number;
  maxAge: number;
  strength: number;
  dustClearedCount: number;
}

export interface RingSpoke {
  theta: number;
  width: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface RingPropeller {
  r: number;
  theta: number;
  omega: number;
  size: number;
}

export interface ConceptEntry {
  id: ConceptId;
  tag: string;
  title: string;
  body: string;
  fact: string;
}

export interface MissionStep {
  step: number;
  title: string;
  instructionDesktop: string;
  instructionTouch: string;
}

export interface SimTelemetry {
  waveHeightKm: number;
  dustPct: number;
  icePurityPct: number;
  estimatedAgeMyr: number;
  peakTension: number;
  readyRippleMoonId: MoonId | null;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    player: {
      selectedMoon: MoonId;
      placedMoons: number;
      ripplesTriggered: number;
      calibrations: number;
    };
    missionStep: number;
    sandboxMode: boolean;
    dustPct: number;
    estimatedAgeMyr: number;
    waveHeightKm: number;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  placeMoonAt(id: MoonId, r: number, theta: number): boolean;
  triggerResonance(id?: MoonId): boolean;
  calibrateAge(myr: number): { ok: boolean; expectedMyr: number };
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

export const SATURN_RADIUS = 0.23;

export const RING_BANDS: RingBandConfig[] = [
  { id: 'C', name: 'C Ring', innerR: 0.28, outerR: 0.37, baseAlpha: 0.28, ivoryTint: '#cfc7bc', particleDensity: 0.14 },
  { id: 'B', name: 'B Ring', innerR: 0.37, outerR: 0.56, baseAlpha: 0.82, ivoryTint: '#f7f0dc', particleDensity: 0.40 },
  { id: 'A_inner', name: 'A Ring (Inner)', innerR: 0.605, outerR: 0.724, baseAlpha: 0.68, ivoryTint: '#efe5cd', particleDensity: 0.22 },
  { id: 'A_mid', name: 'A Ring (Outer)', innerR: 0.768, outerR: 0.822, baseAlpha: 0.64, ivoryTint: '#ece0c4', particleDensity: 0.12 },
  { id: 'A_rim', name: 'A Ring Rim', innerR: 0.850, outerR: 0.870, baseAlpha: 0.56, ivoryTint: '#f4ead2', particleDensity: 0.05 },
  { id: 'F', name: 'F Ring', innerR: 0.902, outerR: 0.922, baseAlpha: 0.52, ivoryTint: '#ffe8ad', particleDensity: 0.07 },
];

export const RING_GAPS: GapConfig[] = [
  {
    id: 'encke',
    name: 'Encke Gap',
    innerR: 0.724,
    outerR: 0.768,
    centerR: 0.746,
    realWidthKm: 325,
    idealMoon: 'pan',
  },
  {
    id: 'keeler',
    name: 'Keeler Gap',
    innerR: 0.822,
    outerR: 0.850,
    centerR: 0.836,
    realWidthKm: 42,
    idealMoon: 'daphnis',
  },
  {
    id: 'f_edge',
    name: 'F Ring Corridor',
    innerR: 0.872,
    outerR: 0.902,
    centerR: 0.887,
    realWidthKm: 500,
    idealMoon: 'prometheus',
  },
];

export const MOON_CATALOG: MoonDefinition[] = [
  {
    id: 'pan',
    name: 'Pan',
    diameterKm: 35,
    specialty: 'Encke Gap',
    targetGap: 'encke',
    color: '#fff6d6',
    glowColor: '#f2c15a',
    wakeStrength: 1.0,
    tensionRate: 0.34,
    unlockStep: 1,
    shortBlurb: 'Sculpts crisp wave wakes inside the Encke Gap.',
  },
  {
    id: 'daphnis',
    name: 'Daphnis',
    diameterKm: 8,
    specialty: 'Keeler Gap',
    targetGap: 'keeler',
    color: '#dff2ff',
    glowColor: '#8ec5ff',
    wakeStrength: 1.35,
    tensionRate: 0.42,
    unlockStep: 2,
    shortBlurb: 'Lifts towering vertical ice waves along the Keeler Gap.',
  },
  {
    id: 'prometheus',
    name: 'Prometheus',
    diameterKm: 86,
    specialty: 'F Ring Edge',
    targetGap: 'f_edge',
    color: '#ffe0b5',
    glowColor: '#ffbe6b',
    wakeStrength: 1.2,
    tensionRate: 0.50,
    unlockStep: 3,
    shortBlurb: 'Herds the braided F Ring and charges golden ripples fast.',
  },
];

export const MISSION_STEPS: MissionStep[] = [
  {
    step: 1,
    title: 'Mission 1 of 4 • Sculpt the Encke Gap',
    instructionDesktop: 'Select Pan below and click inside the highlighted Encke Gap to carve a rippling ice-wave wake.',
    instructionTouch: 'Tap Pan below, then tap inside the glowing Encke Gap to carve an ice-wave wake.',
  },
  {
    step: 2,
    title: 'Mission 2 of 4 • Sculpt the Keeler Gap',
    instructionDesktop: 'Select Daphnis below and click inside the outer Keeler Gap to lift towering vertical ice waves.',
    instructionTouch: 'Tap Daphnis below, then tap inside the glowing Keeler Gap to lift vertical ice waves.',
  },
  {
    step: 3,
    title: 'Mission 3 of 4 • Golden Resonance Ripple',
    instructionDesktop: 'Drag Pan or Daphnis closer to a gap edge until the ridge glows gold, releasing a Resonance Ripple to clear dust!',
    instructionTouch: 'Drag Pan or Daphnis near a gap edge until the ridge glows gold and releases a Resonance Ripple!',
  },
  {
    step: 4,
    title: 'Mission 4 of 4 • Estimate Ring Age',
    instructionDesktop: 'Open the Ring Age Lab (top-right) to measure micrometeorite dust darkening and calibrate Saturn\'s ring age.',
    instructionTouch: 'Tap Ring Age Lab (top-right) to measure dust darkening and calibrate Saturn\'s ring age.',
  },
  {
    step: 5,
    title: 'Master Ring Sculptor • Free-Sculpt Lab',
    instructionDesktop: 'All missions complete! Place Prometheus, drag moons to sculpt giant golden ripples, or add dust showers to experiment.',
    instructionTouch: 'All missions complete! Place Prometheus, sculpt golden ripples, or test dust showers in Free-Sculpt Lab.',
  },
];

export const CONCEPTS: Record<ConceptId, ConceptEntry> = {
  shepherd_moons: {
    id: 'shepherd_moons',
    tag: 'Orbital Dynamics',
    title: 'Shepherd Moons',
    body: 'Shepherd moons are tiny icy moons that orbit right inside or beside Saturn\'s rings. Like sheepdogs herding a flock, their gravity nudges stray ice boulders back into neat lanes and keeps ring edges razor-sharp.',
    fact: 'Real Saturn Fact: Pan is only about 35 km wide and has a flat equatorial ridge made of ring ice it swept up, making it look like a cosmic ravioli!',
  },
  encke_keeler_gaps: {
    id: 'encke_keeler_gaps',
    tag: 'Ring Architecture',
    title: 'Encke & Keeler Gaps',
    body: 'The Encke Gap (325 km wide) and Keeler Gap (42 km wide) are clear circular lanes carved inside Saturn\'s outer A Ring. Without tiny shepherd moons orbiting inside them, nearby ice boulders would slowly drift back in and erase the gaps.',
    fact: 'Real Saturn Fact: Saturn\'s main rings span 282,000 km across—almost the distance from Earth to the Moon—yet are typically only 10 meters thick!',
  },
  vertical_ice_waves: {
    id: 'vertical_ice_waves',
    tag: 'Gravity Waves',
    title: 'Vertical Ice-Wave Wakes',
    body: 'Because inner ring boulders orbit faster than outer ones, a shepherd moon\'s gravity pulls passing ice into repeating scalloped waves along both gap walls. Tilted moons like Daphnis even lift the flat 10-meter ring vertically into towering icy mountains!',
    fact: 'Real Saturn Fact: Daphnis is only 8 km wide, yet its gravity lifts vertical ice waves up to 2.5 kilometers tall—casting dramatic shadows across the rings!',
  },
  resonance_ripples: {
    id: 'resonance_ripples',
    tag: 'Orbital Resonance',
    title: 'Golden Resonance Ripples',
    body: 'When a shepherd moon drifts close to a ring edge, its rhythmic gravitational tug builds peak tension in a towering ridge of ice boulders. When that energy releases, a concentric resonance wave ripples outward across the rings, jostling ice chunks and shaking loose dark surface dust.',
    fact: 'Real Saturn Fact: Gravitational resonances from Saturn\'s moons create spiral density waves and bending waves that travel for hundreds of kilometers through the rings.',
  },
  micrometeorite_dust: {
    id: 'micrometeorite_dust',
    tag: 'Planetary Age Clock',
    title: 'Micrometeorite Dust & Ring Age',
    body: 'Saturn\'s rings are 99% pure, sparkling water-ice snowballs and boulders. Over millions of years, dark space dust (micrometeorites) rains onto the ice and slowly darkens it. By measuring how bright or dusty the rings are, astronomers can estimate how old they are!',
    fact: 'Real Saturn Fact: NASA\'s Cassini spacecraft measured how clean the rings still are and discovered they are surprisingly young—likely only 100 to 400 million years old, meaning dinosaurs were already walking on Earth before Saturn got its rings!',
  },
  spokes_propellers: {
    id: 'spokes_propellers',
    tag: 'Hidden Ring Wonders',
    title: 'Spokes & Propellers',
    body: 'Look closely at the B Ring and A Ring: faint radial shadows called "spokes" are clouds of electrically charged ice dust hovering above the ring plane, while tiny S-shaped "propellers" mark hidden boulder-sized moonlets too small to carve a full gap.',
    fact: 'Real Saturn Fact: Spokes appear and vanish in just a few hours as Saturn\'s magnetic field interacts with sunlight and tiny icy dust grains.',
  },
};
