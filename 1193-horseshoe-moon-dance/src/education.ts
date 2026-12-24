import type { ConceptId } from './types';

export interface TutorialStepData {
  badge: string;
  title: string;
  body: string;
  hint: string;
  cta: string;
}

export const TUTORIAL_STEPS: TutorialStepData[] = [
  {
    badge: 'Step 1 of 3 · Rotating Frame',
    title: 'Welcome to Saturn’s Orbital Dance!',
    body:
      'Instead of watching Saturn’s moons blur in fast circles, our camera spins along with their average orbit. In this rotating frame, Janus (cyan) and Epimetheus (gold) trace glowing horseshoe tracks!',
    hint: 'Inner lane = orbits faster (counter-clockwise). Outer lane = orbits slower (clockwise).',
    cta: 'Next →',
  },
  {
    badge: 'Step 2 of 3 · Co-Orbital Swap',
    title: 'Polite Dancers Every 4 Years',
    body:
      'Because the inner moon moves faster, it catches up to the outer moon every ~4 simulated years. Gravity tugs them: the inner moon gains energy and rises to the outer lane, while the outer moon drops inward—no collision!',
    hint: 'Each clean swap earns +25 Orbital Energy and increases your Clean Swaps score.',
    cta: 'Next →',
  },
  {
    badge: 'Step 3 of 3 · Energy Nudges',
    title: 'Defend Against Rogue Asteroids',
    body:
      'Watch for dashed red warning paths! A passing rogue asteroid will knock a moon slightly off its horseshoe track. Spend Orbital Energy by dragging from the moon or pressing Inward / Outward / Stabilize to guide it safely back.',
    hint: 'You can also test different Mass Ratios anytime to see how horseshoe widths change!',
    cta: 'Start!',
  },
];

export interface ConceptPopupData {
  id: ConceptId;
  tag: string;
  title: string;
  body: string;
  fact: string;
  glossaryTerm: string;
  glossaryShort: string;
}

export const CONCEPT_POPUPS: Record<ConceptId, ConceptPopupData> = {
  rotating_frame: {
    id: 'rotating_frame',
    tag: 'Orbital Concept · Perspective',
    title: 'Rotating Reference Frame',
    body:
      'Imagine standing on a merry-go-round while watching two friends walk around it. By spinning our view at the moons’ average speed, their circular orbits turn into clear horseshoe-shaped paths.',
    fact:
      'Real-World Astronomy: Mission planners at NASA and ESA use rotating frames to plot Lagrange points and co-orbital paths for space telescopes.',
    glossaryTerm: 'Rotating Reference Frame',
    glossaryShort:
      'A spinning point of view that rotates at the same average speed as an orbit, making relative motion easy to see.',
  },
  lane_swap: {
    id: 'lane_swap',
    tag: 'Orbital Concept · Co-Orbital Dance',
    title: 'Clean Horseshoe Lane Swap!',
    body:
      'You just witnessed a co-orbital exchange! As the faster inner moon approached from behind, gravity pulled it forward—giving it energy to climb into the slower outer lane. Meanwhile, the outer moon lost energy and dropped into the faster inner lane.',
    fact:
      'Real Saturn Fact: Janus and Epimetheus really trade lanes every 4 years, never getting closer than about 15,000 km!',
    glossaryTerm: 'Co-Orbital / Horseshoe Orbit',
    glossaryShort:
      'Two moons sharing nearly the same orbit that swap inner and outer lanes via gravity, tracing U-shaped horseshoe paths.',
  },
  mass_ratio: {
    id: 'mass_ratio',
    tag: 'Orbital Concept · Gravity & Leverage',
    title: 'Mass Ratio & Conservation',
    body:
      'Changing the mass ratio changes how far each moon shifts during a swap. Like a seesaw, the lighter moon moves much farther radially while the heavier moon barely budges!',
    fact:
      'Real Saturn Fact: Janus is about 4 times more massive than Epimetheus, so Epimetheus shifts ~80 km each swap while Janus only shifts ~20 km.',
    glossaryTerm: 'Mass Ratio',
    glossaryShort:
      'Comparing how heavy one moon is to its partner. The lighter moon takes a wider swing during every lane swap.',
  },
  perturbation: {
    id: 'perturbation',
    tag: 'Alert · Gravitational Perturbation',
    title: 'Rogue Asteroid Incoming!',
    body:
      'A rogue third body is sweeping through Saturn’s outer ring zone! Its gravity will tug one moon slightly off its clean horseshoe track. Watch the dashed trajectory line and prepare to nudge the moon back.',
    fact:
      'Real-World Science: Even a tiny gravitational "perturbation" (nudge) from a passing body can slowly build up and destabilize an orbit if left uncorrected.',
    glossaryTerm: 'Gravitational Perturbation',
    glossaryShort:
      'An outside gravitational pull from a third object (like a rogue asteroid) that nudges a moon off its ideal path.',
  },
  energy_nudge: {
    id: 'energy_nudge',
    tag: 'Orbital Concept · Delta-v Maneuver',
    title: 'Orbital Energy Nudge',
    body:
      'Your thruster nudge added or removed orbital energy (called delta-v) to steer the moon back onto its glowing horseshoe corridor. Keeping both moons near their ideal lanes preserves 1:1 orbital resonance!',
    fact:
      'Real Spacecraft Workflow: Satellites perform small "station-keeping" thruster burns just like this to stay safely in their assigned orbital lanes.',
    glossaryTerm: 'Orbital Resonance & Delta-v',
    glossaryShort:
      'Resonance is a repeating gravitational rhythm; delta-v is a controlled speed or energy nudge used to keep an orbit stable.',
  },
};

export const GLOSSARY_ORDER: ConceptId[] = [
  'rotating_frame',
  'lane_swap',
  'mass_ratio',
  'perturbation',
  'energy_nudge',
];
