import type { LayerId, PopupCard } from '../types';

export interface LayerInfo {
  id: LayerId;
  name: string;
  depthLabel: string;
  color: string;
  summary: string;
  funFact: string;
}

export interface GlossaryEntry {
  term: string;
  category: 'Magnetism' | 'Geology' | 'Space Mission';
  definition: string;
}

export const LAYER_INFO: Record<LayerId, LayerInfo> = {
  crust: {
    id: 'crust',
    name: 'Grooved Ice Crust',
    depthLabel: 'Surface – 150 km',
    color: '#c9e8ff',
    summary:
      'A bright shell of frozen water ice covered in parallel ridges and valleys carved by ancient stretching of the moon.',
    funFact:
      'Ganymede is wider than the planet Mercury—about 5,268 km across!',
  },
  ocean: {
    id: 'ocean',
    name: 'Liquid Subsurface Ocean',
    depthLabel: '150 – 250 km deep',
    color: '#22a7f0',
    summary:
      'A hidden, salty ocean of liquid water kept warm beneath the icy crust. Electrical currents in this salty ocean create subtle magnetic ripples.',
    funFact:
      'Scientists estimate Ganymede holds more liquid water than all of Earth’s oceans combined.',
  },
  ice_hp: {
    id: 'ice_hp',
    name: 'High-Pressure Ice (III / V / VI)',
    depthLabel: '250 – 800 km deep',
    color: '#4e67b8',
    summary:
      'Under crushing weight, water molecules pack into exotic dense ice crystals (Ice-III, V, and VI) that actually sink instead of floating!',
    funFact:
      'Unlike ice cubes in a glass, high-pressure ice forms stacked alternating layers with salty liquid.',
  },
  mantle: {
    id: 'mantle',
    name: 'Rocky Silicate Mantle',
    depthLabel: '800 – 1,700 km deep',
    color: '#8c6d5a',
    summary:
      'A thick shell of dense rock surrounding the metallic core. Natural radioactive elements inside slowly release heat over billions of years.',
    funFact:
      'Jupiter’s strong gravity also flexes this rock, creating extra warmth through tidal friction.',
  },
  core: {
    id: 'core',
    name: 'Rotating Molten-Iron Core',
    depthLabel: 'Center (900 km radius)',
    color: '#ff9d2e',
    summary:
      'A spinning heart of hot liquid iron and nickel. As it churns and rotates, it acts like a natural electric generator (a dynamo), building Ganymede’s magnetic shield.',
    funFact:
      'Ganymede is the ONLY known moon in our Solar System that generates its own intrinsic magnetic field!',
  },
};

export const TUTORIAL_STEPS: PopupCard[] = [
  {
    id: 'tut_1',
    badge: 'MISSION BRIEFING • 1 OF 4',
    title: 'Welcome to Ganymede!',
    body: 'You are piloting an orbital science explorer inspired by ESA’s JUICE mission. Ganymede is Jupiter’s largest moon—bigger than Mercury—and the only moon known to generate its own magnetic bubble (magnetosphere) with mini-auroras at its poles!',
    realWorldNote:
      'Real-World Link: ESA’s JUICE spacecraft launched in 2023 and will enter orbit around Ganymede in 2034.',
    stepIndex: 1,
    totalSteps: 4,
    isTutorial: true,
  },
  {
    id: 'tut_2',
    badge: 'INTERIOR LAB • 2 OF 4',
    title: 'Power the Molten-Iron Core',
    body: 'Use the Radioactive Decay and Tidal Friction sliders to keep Ganymede’s core temperature in the green Optimal Zone. A steady, churning molten core powers the magnetic field and polar auroras. Too cold and the field collapses; too hot and the icy crust destabilizes!',
    realWorldNote:
      'Tip: Click or tap any layer of Ganymede’s cross-section anytime to inspect its geology.',
    stepIndex: 2,
    totalSteps: 4,
    isTutorial: true,
  },
  {
    id: 'tut_3',
    badge: 'ORBITAL FLIGHT • 3 OF 4',
    title: 'Steer & Scan Science Zones',
    body: 'Guide the orbiter into glowing Science Waypoints (Aurora Ovals, Magnetopause, and Ocean Radar Passes) to collect Science Data. Use WASD / Arrow Keys or drag anywhere in space to fire thrusters. Press Stabilize Orbit (Space) to smooth your path!',
    realWorldNote:
      'Real-World Link: Orbiters use magnetometers and ice-penetrating radar to map hidden oceans from space.',
    stepIndex: 3,
    totalSteps: 4,
    isTutorial: true,
  },
  {
    id: 'tut_4',
    badge: 'SPACE WEATHER • 4 OF 4',
    title: 'Survive Solar Flare Surges',
    body: 'Jupiter’s giant magnetic field traps fierce radiation. When you hear the radio-chime alert and see pulsing amber edges, a Solar Flare Surge is coming! Reroute Shields to "Probe" to protect your spacecraft, or "Core" to reinforce Ganymede’s magnetic bubble.',
    realWorldNote:
      'Goal: Complete all 3 Mission Survey Phases to earn full Orbital Mapping certification!',
    stepIndex: 4,
    totalSteps: 4,
    isTutorial: true,
  },
];

export const CONTEXT_POPUPS: Record<string, PopupCard> = {
  first_waypoint: {
    id: 'first_waypoint',
    badge: 'SCIENCE DISCOVERY',
    title: 'First Orbital Measurement!',
    body: 'Great flying! Your orbiter just measured Ganymede’s magnetic and subsurface signals. By tracking how Ganymede’s magnetic field wobbles, scientists can prove a salty liquid ocean lies hidden beneath the ice!',
    realWorldNote:
      'Real-World Tool: The J-MAG magnetometer aboard JUICE measures tiny magnetic shifts caused by ocean currents.',
  },
  first_aurora: {
    id: 'first_aurora',
    badge: 'MAGNETIC PHENOMENON',
    title: 'Nested Mini-Auroras Detected!',
    body: 'Those glowing ribbons at Ganymede’s poles are mini-auroras—just like Earth’s Northern Lights, but nested inside Jupiter’s giant magnetic field! Charged particles slide down Ganymede’s magnetic lines and make thin oxygen gas glow.',
    realWorldNote:
      'Why It Matters: Because the hidden salty ocean pushes back against Jupiter’s field, it keeps Ganymede’s auroras from rocking as far as they otherwise would.',
  },
  first_flare: {
    id: 'first_flare',
    badge: 'SPACE WEATHER ALERT',
    title: 'Solar Flare Surge Incoming!',
    body: 'A wave of charged particles is intensifying Jupiter’s magnetosphere! Switch your Shield Reroute to "Probe" to protect the orbiter’s electronics—and fly through the gold Flare Crest zone for bonus high-energy data!',
    realWorldNote:
      'Real-World Workflow: Mission controllers place spacecraft into shielded "Safe Mode" and wrap sensitive computers in lead-lined vaults during radiation storms.',
  },
  first_imbalance: {
    id: 'first_imbalance',
    badge: 'GEOLOGY WARNING',
    title: 'Core Thermal Imbalance!',
    body: 'Ganymede’s molten-iron core drifted out of its optimal temperature band! Adjust the Radioactive Decay and Tidal Friction sliders to bring Core Temp back into the green zone so the magnetic dynamo stays strong.',
    realWorldNote:
      'Planetary Science: Balancing internal radioactive heat with gravitational tidal flexing is how icy moons stay geologically active far from the Sun.',
  },
};

export const GLOSSARY_TERMS: GlossaryEntry[] = [
  {
    term: 'Magnetosphere',
    category: 'Magnetism',
    definition:
      'An invisible protective bubble of magnetism surrounding a planet or moon that deflects charged space radiation.',
  },
  {
    term: 'Intrinsic Magnetic Field',
    category: 'Magnetism',
    definition:
      'A magnetic field generated from inside a world itself—by a churning, liquid metal core—rather than borrowed from a nearby planet.',
  },
  {
    term: 'Dynamo Effect',
    category: 'Magnetism',
    definition:
      'The process where a spinning, convecting liquid iron core creates electric currents that power a planetary magnetic field.',
  },
  {
    term: 'Magnetopause',
    category: 'Magnetism',
    definition:
      'The outer boundary where Ganymede’s own magnetic bubble pushes back against Jupiter’s much larger magnetic field.',
  },
  {
    term: 'Aurora Oval',
    category: 'Magnetism',
    definition:
      'A glowing ring of light near a moon’s north or south pole caused by charged particles colliding with thin atmospheric gases.',
  },
  {
    term: 'Tidal Friction',
    category: 'Geology',
    definition:
      'Heat created when a giant planet’s gravity gently stretches and squeezes a moon as it orbits, warming its rocky interior.',
  },
  {
    term: 'Radioactive Decay',
    category: 'Geology',
    definition:
      'Natural energy released very slowly as unstable atoms inside deep planetary rock break down into stable elements, warming the interior.',
  },
  {
    term: 'High-Pressure Ice (III / V / VI)',
    category: 'Geology',
    definition:
      'Special dense crystal forms of water ice created under immense weight deep inside giant icy moons. Unlike everyday ice, they sink in water.',
  },
  {
    term: 'Subsurface Ocean',
    category: 'Geology',
    definition:
      'A hidden global layer of liquid salty water sandwiched between a moon’s frozen outer crust and deeper high-pressure ice layers.',
  },
  {
    term: 'Solar Flare Surge',
    category: 'Space Mission',
    definition:
      'A burst of high-energy solar particles that shakes and intensifies Jupiter’s magnetosphere, increasing radiation hazards for orbiting probes.',
  },
  {
    term: 'JUICE Mission',
    category: 'Space Mission',
    definition:
      'The European Space Agency’s Jupiter Icy Moons Explorer—the first spacecraft designed to enter orbit around a moon other than Earth’s.',
  },
];
