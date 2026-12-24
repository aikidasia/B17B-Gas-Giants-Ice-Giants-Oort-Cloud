import type { ConceptId, InstrumentId } from '../types';

export interface TutorialStep {
  kicker: string;
  title: string;
  body: string;
  tip: string;
}

export interface EducationalConcept {
  id: ConceptId;
  title: string;
  shortTag: string;
  definition: string;
  realWorldFact: string;
  unlockHint: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    kicker: 'MISSION BRIEFING · STEP 1 OF 3',
    title: 'Welcome, Juno Polar Navigator!',
    body: 'Jupiter has no solid ground to land on. As you descend 15,000 km inside its glowing cutaway, hydrogen gas gets crushed smoothly into an electrically conducting liquid metal that powers a colossal magnetic field!',
    tip: 'Mission Goal: Fill your Magnetosphere Map to 100% by scanning Polar Auroras, Liquid Metallic Hydrogen Dynamos, and Deep Fuzzy-Core Gravity Nodes.',
  },
  {
    kicker: 'MISSION BRIEFING · STEP 2 OF 3',
    title: 'Duck Under the Radiation Belts',
    body: 'Glowing magenta-and-amber Equatorial Radiation Belts wrap around Jupiter’s middle like a giant donut. Flying straight through them spikes radiation and damages your ship!',
    tip: 'Flight Controls: Hold S / ↓ (or tap DIVE) to swoop into the narrow cyan safe gap right under the belts. Hold W / ↑ (or tap RAISE) to climb back out.',
  },
  {
    kicker: 'MISSION BRIEFING · STEP 3 OF 3',
    title: 'Scan Anomalies & Reroute Power',
    body: 'Press SPACE (or tap SCAN) when near glowing science targets to map them. If radiation spikes degrade an instrument, press R (or tap REROUTE) to solve a quick circuit puzzle.',
    tip: 'Pro Tip: Solving a circuit-rerouting puzzle repairs your instrument, awards +150 Science Data, and activates a 10-second Overcharge Boost with a temporary radiation shield!',
  },
];

export const EDUCATIONAL_CONCEPTS: Record<ConceptId, EducationalConcept> = {
  metallic_hydrogen: {
    id: 'metallic_hydrogen',
    title: 'Liquid Metallic Hydrogen',
    shortTag: 'DEEP DYNAMO LAYER',
    definition:
      'About 15,000 km inside Jupiter, crushing pressure squeezes hydrogen gas so tightly that its electrons break free and flow like electricity—turning hydrogen into a hot, shimmering liquid metal.',
    realWorldFact:
      'Real Juno Fact: This spinning ocean of liquid metallic hydrogen acts like a giant electric dynamo, generating Jupiter’s monster magnetic field—20,000 times stronger than Earth’s!',
    unlockHint: 'Dive under the equatorial radiation belts and scan a cyan Dynamo Anomaly.',
  },
  magnetosphere: {
    id: 'magnetosphere',
    title: 'Colossal Magnetosphere',
    shortTag: 'MAGNETIC BUBBLE',
    definition:
      'A magnetosphere is the invisible magnetic shield around a planet that traps charged particles and deflects solar wind.',
    realWorldFact:
      'Real Juno Fact: Jupiter’s magnetosphere is the largest structure in the solar system—if we could see it from Earth, it would look bigger than the full Moon in our night sky!',
    unlockHint: 'Map your first magnetic anomaly or reach 25% Magnetosphere Map coverage.',
  },
  radiation_belts: {
    id: 'radiation_belts',
    title: 'Equatorial Radiation Belts',
    shortTag: 'HAZARD TORUS',
    definition:
      'Jupiter’s super-strong magnetic field traps fast-moving electrons and ions in glowing donut-shaped belts around its equator. These belts carry lethal doses of radiation.',
    realWorldFact:
      'Real Juno Fact: To survive, NASA engineered Juno to fly a daring polar orbit—diving over the poles and ducking underneath the equatorial belts right above the cloud tops!',
    unlockHint: 'Graze the glowing equatorial radiation torus or duck cleanly underneath it.',
  },
  polar_auroras: {
    id: 'polar_auroras',
    title: 'Polar X-Ray Auroras',
    shortTag: 'NORTH & SOUTH POLES',
    definition:
      'Just like Earth’s Northern Lights, Jupiter’s auroras glow when charged particles slam into the atmosphere near the poles—except Jupiter’s are hundreds of times brighter and shine in X-rays!',
    realWorldFact:
      'Real Juno Fact: Unlike Earth’s auroras that come and go with solar storms, Jupiter’s polar auroras never stop glowing because volcanic moon Io constantly feeds plasma into the magnetic field.',
    unlockHint: 'Scan a shimmering X-Ray Aurora ribbon over Jupiter’s North or South Pole.',
  },
  fuzzy_core: {
    id: 'fuzzy_core',
    title: 'Deep Fuzzy Core',
    shortTag: 'GRAVITY FIELD DISCOVERY',
    definition:
      'Scientists once thought Jupiter had a small, solid rocky core. Juno’s gravity measurements revealed a "fuzzy" core—heavy elements mixed smoothly into the swirling liquid metallic hydrogen.',
    realWorldFact:
      'Real Juno Fact: Juno maps Jupiter’s hidden interior by measuring tiny shifts in its radio signal caused by Jupiter’s gravity tugging on the spacecraft as it plunges past at over 200,000 km/h!',
    unlockHint: 'Plunge deep along the cutaway edge and scan a golden-cyan Gravity Node.',
  },
  circuit_vault: {
    id: 'circuit_vault',
    title: 'Titanium Vault & Circuit Redundancy',
    shortTag: 'SPACECRAFT ENGINEERING',
    definition:
      'High-energy radiation can flip computer bits and fry delicate wires. Spacecraft engineers protect electronics with thick shielding and backup circuits that can reroute power around damaged paths.',
    realWorldFact:
      'Real Juno Fact: Juno’s flight computer sits inside a 400-pound titanium radiation vault—like an armored safe—cutting radiation exposure by 800 times during every polar plunge!',
    unlockHint: 'Trigger and open a Circuit-Rerouting Power Puzzle after a radiation spike.',
  },
};

export const CONCEPT_ORDER: ConceptId[] = [
  'polar_auroras',
  'radiation_belts',
  'metallic_hydrogen',
  'magnetosphere',
  'fuzzy_core',
  'circuit_vault',
];

export const INSTRUMENT_META: Record<InstrumentId, { name: string; short: string; effect: string }> = {
  magnetometer: {
    name: 'Magnetometer Array',
    short: 'MAG',
    effect: 'Scan range reduced until power is rerouted.',
  },
  gravity: {
    name: 'Gravity Science Sensor',
    short: 'GRV',
    effect: 'Science Data bonus reduced until power is rerouted.',
  },
  thrusters: {
    name: 'Ion Thruster Control',
    short: 'THR',
    effect: 'Orbital steering slowed until power is rerouted.',
  },
};

export const PHASE_NAMES: Record<number, string> = {
  1: 'PHASE 1 · POLAR AURORA SURVEY',
  2: 'PHASE 2 · DYNAMO BELT DUCK',
  3: 'PHASE 3 · 15,000 KM FUZZY CORE',
};
