import { ConceptDefinition, ConceptId, MissionDefinition } from './types';

export const CONCEPTS: Record<ConceptId, ConceptDefinition> = {
  oort_cloud: {
    id: 'oort_cloud',
    tag: 'OUTER SHELL • UP TO 100,000 AU',
    title: 'Welcome to the Oort Cloud',
    body:
      'Far beyond the flat plane of the planets sits a giant spherical bubble of trillions of frozen comet nuclei called the Oort Cloud. It stretches nearly halfway to the nearest star! Out here, iceballs drift slowly in the dark—waiting for a cosmic nudge.',
    vocabTerm: 'AU (Astronomical Unit)',
    vocabDef:
      'The average distance from Earth to the Sun (about 93 million miles). Jupiter is 5.2 AU away, while the Oort Cloud reaches 100,000 AU!',
  },
  gravitational_nudge: {
    id: 'gravitational_nudge',
    tag: 'ORBITAL DYNAMICS',
    title: 'Passing-Star Gravitational Nudge',
    body:
      'Even a star passing light-years away tugs gently on outer Oort Cloud iceballs. That tug slows an iceball down just enough so it can no longer stay in its wide outer orbit—and the Sun’s gravity pulls it into a dramatic dive toward the inner Solar System.',
    vocabTerm: 'Perturbation',
    vocabDef:
      'A gentle gravitational push or pull from a passing star or planet that changes an object’s orbit.',
  },
  frost_line_tails: {
    id: 'frost_line_tails',
    tag: 'COMET ANATOMY',
    title: 'Crossing the Frost Line: Twin Tails!',
    body:
      'Inside about 3.5 AU, sunlight warms the frozen iceball so its ice turns straight into gas (sublimation), creating a glowing cloud called a coma and TWO distinct tails: a curved golden-white Dust Tail trailing behind its path, and a straight electric-blue Ion Tail blown directly away from the Sun by the solar wind!',
    vocabTerm: 'Perihelion & Frost Line',
    vocabDef:
      'The Frost Line is where sunlight becomes warm enough to vaporize water ice. Perihelion is a comet’s closest swing past the Sun.',
  },
  jupiter_slingshot: {
    id: 'jupiter_slingshot',
    tag: 'PLANETARY GRAVITY',
    title: 'Jupiter’s Gravitational Slingshot',
    body:
      'Jupiter holds more mass than all other planets combined! When a diving comet passes near Jupiter, the giant planet’s gravity acts like a cosmic pinball bumper—either capturing the comet into a shorter orbit or flinging it right out of the Solar System forever.',
    vocabTerm: 'Eccentricity (e)',
    vocabDef:
      'A number describing orbit shape: 0 is a perfect circle, 0.9+ is a stretched oval, and 1.0 or higher means a one-way escape path!',
  },
  solar_flare: {
    id: 'solar_flare',
    tag: 'SPACE WEATHER',
    title: 'Solar Flare Wave Detected!',
    body:
      'The Sun occasionally blasts out waves of charged particles called Solar Flares. As the wave sweeps outward, it ripples and buffets glowing blue ion tails—and creates radio static for space observatories. Tap "Shield & Recalibrate" to protect your telemetry!',
    vocabTerm: 'Solar Wind',
    vocabDef:
      'A continuous stream of charged particles flowing outward from the Sun at millions of miles per hour.',
  },
  galactic_tide: {
    id: 'galactic_tide',
    tag: 'MILKY WAY GRAVITY',
    title: 'Galactic Tide Pulse',
    body:
      'Our entire Solar System orbits the center of the Milky Way galaxy. The combined gravity of billions of stars in the galactic disk gently squeezes the outer Oort Cloud—sending multiple ancient iceballs diving inward together like a comet shower!',
    vocabTerm: 'Galactic Tide',
    vocabDef:
      'The subtle stretching and squeezing force from the Milky Way galaxy’s gravity acting on the distant edges of our Solar System.',
  },
};

export const CONCEPT_ORDER: ConceptId[] = [
  'oort_cloud',
  'gravitational_nudge',
  'frost_line_tails',
  'jupiter_slingshot',
  'solar_flare',
  'galactic_tide',
];

export const MISSIONS: MissionDefinition[] = [
  { id: 'nudge_first', title: 'Nudge an outer comet with a Passing Star', points: 100 },
  { id: 'twin_tails', title: 'Ignite Twin Tails inside the Frost Line', points: 150 },
  { id: 'perihelion_swing', title: 'Track a comet swinging past Perihelion', points: 150 },
  { id: 'jupiter_gravity', title: 'Observe a Jupiter Gravity Slingshot', points: 200 },
  { id: 'shield_flare', title: 'Shield Telemetry during a Solar Flare Wave', points: 200 },
  { id: 'galactic_shower', title: 'Launch a Comet Shower via Galactic Tide', points: 150 },
];

export function getTutorialStepText(step: number, isTouch: boolean): { badge: string; html: string } | null {
  const verb = isTouch ? 'Tap' : 'Click';
  if (step === 0) {
    return {
      badge: 'STEP 1 / 3',
      html: `<strong>Send a Passing Star:</strong> ${verb} anywhere on the glowing outer Oort ring (or tap <strong>★ Passing Star</strong>) to nudge icy comets toward the Sun.`,
    };
  }
  if (step === 1) {
    return {
      badge: 'STEP 2 / 3',
      html: `<strong>Warp Cosmic Time:</strong> Select <strong>100x</strong> or <strong>1000x</strong> at the bottom right to watch a million-year dive unfold in seconds!`,
    };
  }
  if (step === 2) {
    return {
      badge: 'STEP 3 / 3',
      html: `<strong>Inspect Twin Tails &amp; Jupiter:</strong> Switch to <strong>Inner Sun &amp; Jupiter</strong> view to see dust &amp; blue ion tails ignite past the Frost Line!`,
    };
  }
  return null;
}
