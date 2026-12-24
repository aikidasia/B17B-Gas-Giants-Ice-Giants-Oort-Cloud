import { ConceptPopup, GlossaryTerm, TutorialStep } from '../types';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'subsurface-ocean',
    term: 'Subsurface Ocean',
    shortDef: 'A global sea of liquid water hidden beneath a thick frozen crust of solid ice.',
    kidFriendlyAnalogy:
      'Think of a frozen pond in winter where fish still swim underneath—except the ice lid is kilometers thick!',
  },
  {
    id: 'tidal-heating',
    term: 'Tidal Heating',
    shortDef: 'Internal warmth generated when a giant planet’s gravity repeatedly stretches and squeezes a moon’s interior.',
    kidFriendlyAnalogy:
      'Bend a paperclip back and forth quickly and feel it warm up—Jupiter and Saturn flex their moons the exact same way.',
  },
  {
    id: 'hydrothermal-vents',
    term: 'Hydrothermal Vents',
    shortDef: 'Hot, mineral-rich underwater chimneys on a rocky seafloor where heated water gushes into a cold ocean.',
    kidFriendlyAnalogy:
      'Like underwater geysers that feed thriving ecosystems on Earth’s dark ocean floor without needing any sunlight.',
  },
  {
    id: 'megapascals',
    term: 'Megapascals (MPa)',
    shortDef: 'A scientific unit for measuring intense water pressure. 1 MPa equals about 10 times Earth’s sea-level air pressure.',
    kidFriendlyAnalogy:
      'At 100 MPa (the bottom of Earth’s Mariana Trench), it feels like balancing 100 elephants on top of a single postage stamp!',
  },
  {
    id: 'high-pressure-ice',
    term: 'High-Pressure Ice (Ice VI)',
    shortDef: 'A super-dense form of ice crushed into a solid by extreme ocean-bottom pressure, even when the water is above freezing.',
    kidFriendlyAnalogy:
      'Unlike ice cubes that float in your drink, this exotic ice sinks and forms a solid frozen floor below super-deep oceans.',
  },
  {
    id: 'cryovolcano',
    term: 'Cryovolcano / Ice Plume',
    shortDef: 'An icy geyser that erupts liquid water vapor, ice grains, and salts from a hidden ocean out into space.',
    kidFriendlyAnalogy:
      'Spacecraft can fly right through these giant icy fountains to “taste” a moon’s hidden ocean without drilling!',
  },
  {
    id: 'methane-lakes',
    term: 'Methane & Ethane Lakes',
    shortDef: 'Cold surface rivers and seas made of liquid natural gas instead of water, found on Saturn’s moon Titan.',
    kidFriendlyAnalogy:
      'On Earth, methane is an invisible gas—but Titan is so freezing cold (-179 °C) that methane rains down and fills lakes.',
  },
  {
    id: 'radiogenic-heat',
    term: 'Radiogenic Heat',
    shortDef: 'Gentle warmth released over billions of years as naturally radioactive elements inside a world’s rocky core decay.',
    kidFriendlyAnalogy:
      'A slow-burning geological hand-warmer deep inside worlds like Callisto and Pluto that keeps buried seas from freezing solid.',
  },
  {
    id: 'gravity-radar',
    term: 'Gravity & Magnetic Induction',
    shortDef: 'Spacecraft techniques that detect hidden salty oceans by measuring subtle wobbles in gravity and magnetic fields.',
    kidFriendlyAnalogy:
      'Like gently shaking a wrapped gift box to tell whether there is liquid sloshing around inside.',
  },
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  volume: {
    id: 'volume',
    kicker: 'System Briefing • Water Volume Lab',
    title: 'Comparing Oceans as Sapphire Spheres',
    body: 'Earth’s oceans cover 71% of our planet, yet they are actually a razor-thin film—averaging less than 4 km deep! Distant icy moons have oceans tens to hundreds of kilometers deep.',
    analogy:
      'If you gathered all of Earth’s ocean water into a single floating sapphire ball, it would look surprisingly small next to our planet—and tiny compared to Ganymede’s 25× water sphere!',
    realWorldTool:
      'Real astrobiologists estimate hidden ocean volumes using spacecraft gravity passes and magnetic field sensors.',
  },
  depth: {
    id: 'depth',
    kicker: 'System Briefing • Pressure-Depth Diagram',
    title: 'Diving Beneath the Ice Shell',
    body: 'Drag the Sonar Probe up and down to scan from the frozen crust to the seafloor. Watch how pressure climbs in Megapascals (MPa) and check whether liquid water touches warm rock.',
    analogy:
      'Higher pressure isn’t always from deeper water alone—stronger gravity squeezes water harder, just like wearing a heavier backpack.',
    realWorldTool:
      'Missions like Europa Clipper use ice-penetrating radar to map ice shell thickness and locate subsurface liquid pockets.',
  },
  habitability: {
    id: 'habitability',
    kicker: 'System Briefing • Habitability Ranking',
    title: 'Water Alone Isn’t Enough for Life!',
    body: 'To host life, an ocean needs both Liquid Water AND an Energy Source (such as sunlight or hydrothermal vents on a rocky seafloor). Super-deep oceans can get sealed off from rock by crushed High-Pressure Ice.',
    analogy:
      'Water is the swimming pool, and energy + rock minerals are the battery and groceries. Rank the unlocked worlds by their total Habitability Score!',
    realWorldTool:
      'NASA and ESA astrobiologists score ocean worlds by combining Water Volume, Energy Flux, and Rock-Water Chemistry.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    kicker: 'Welcome, Astrobiology Oceanographer (1 / 4)',
    title: 'Inventory Every Ocean in the Solar System',
    body: 'Your mission is to measure and compare hidden liquid oceans across 7 worlds—from Earth’s thin surface seas to Ganymede’s colossal 25× subsurface ocean.',
    highlightMode: 'volume',
    actionHint: 'Earth is unlocked first as our 1.0× baseline reference.',
  },
  {
    kicker: 'Step 2 / 4 • Water Spheres Lab',
    title: 'Stack Proportional Sapphire Water Spheres',
    body: 'Use the "+ Add Water Sphere" buttons to match each world’s estimated ocean volume. When you hit the target, a glowing Scale Flash compares the sphere directly against Earth!',
    highlightMode: 'volume',
    actionHint: 'Tip: Watch the volumetric sphere grow in true 3D proportion beside Earth.',
  },
  {
    kicker: 'Step 3 / 4 • Pressure-Depth Sonar',
    title: 'Scan Ice Crusts, Pressure & Seafloors',
    body: 'Switch to "2. Ocean Depth" and drag the Sonar Probe (or use the depth slider) to discover glowing hotspots—ice thickness, Megapascal pressure, and hydrothermal vents.',
    highlightMode: 'depth',
    actionHint: 'Tap any gold underlined science word anytime for a plain-language definition.',
  },
  {
    kicker: 'Step 4 / 4 • Unlock Distant Worlds & Rank Habitability',
    title: 'Pass Planetary Quizzes to Unlock New Moons',
    body: 'Once you log a world’s water and scan its ocean depth, take its short Habitability Quiz to unlock the next world! Wrong answers always give a friendly hint so you can try again.',
    highlightMode: 'habitability',
    actionHint: 'Ready to launch? Let’s start with Earth’s baseline ocean!',
  },
];
