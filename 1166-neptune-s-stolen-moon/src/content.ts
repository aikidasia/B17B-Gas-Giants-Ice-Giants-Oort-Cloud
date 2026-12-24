import type { ChapterInfo, ConceptDialog, GlossaryTerm, UpgradeItem } from './types';

export const TUTORIAL_STEPS: Array<{
  badge: string;
  title: string;
  body: string;
  term: string;
  definition: string;
  cta: string;
}> = [
  {
    badge: 'Mission Briefing • Step 1 of 2',
    title: 'Welcome, Astrophysicist!',
    body: 'Most big moons orbit in the same direction their planet spins. Not Triton! Triton orbits Neptune completely backwards — proving Neptune stole it from the icy Kuiper Belt beyond Pluto.',
    term: 'Retrograde Orbit',
    definition: 'An orbit that goes backwards compared to the direction a planet spins. It is a cosmic fingerprint of a captured moon!',
    cta: 'Next: How to Play →',
  },
  {
    badge: 'Mission Briefing • Step 2 of 2',
    title: 'Your 3-Phase Investigation',
    body: '1) Binary Capture: Aim a twin dwarf-planet pair past Neptune so one twin (Triton) gets captured backwards while the other is flung away. 2) Crust Mapping: Pilot a probe across Triton’s cantaloupe ice to scan dark nitrogen geyser streaks. 3) Tidal Doom: Upgrade your probe in the Lab and project Triton’s inward spiral to the Roche Limit!',
    term: 'Binary Pair',
    definition: 'Two space objects (like twin dwarf planets) orbiting each other as they travel through space together.',
    cta: 'Start Phase 1: Capture!',
  },
];

export const CONCEPT_DIALOGS: Record<string, ConceptDialog> = {
  capture_intro: {
    id: 'capture_intro',
    badge: 'Phase 1 • Gravitational Capture',
    title: 'Stealing a Moon from a Binary Pair',
    body: 'Adjust the Approach Angle and Entry Speed (or drag the glowing cyan aim handle), then press Launch Binary. Aim on the lower-right side of Neptune so Triton swings into a clockwise (backwards) orbit!',
    term: 'Gravitational Slingshot',
    definition: 'When a binary pair passes close to a giant planet, one twin can steal extra speed and escape while the other loses speed and gets trapped in orbit.',
  },
  surface_intro: {
    id: 'surface_intro',
    badge: 'Phase 2 • Voyager 2 Surface Mapping',
    title: 'Pilot Over Triton’s Cantaloupe Crust',
    body: 'Fly your research probe close to the dark nitrogen geyser streaks to lock on with a cyan data stream. Watch out for active geyser eruptions — they blast turbulent gas that pushes your probe off course! Use Ion Thrusters to boost safely past gusts.',
    term: 'Cantaloupe Terrain',
    definition: 'Wrinkled, dimpled pink nitrogen ice on Triton that looks just like the skin of a cantaloupe melon, shaped by freezing and thawing icy slush.',
  },
  lab_intro: {
    id: 'lab_intro',
    badge: 'Astrophysics Lab • Real-World Engineering',
    title: 'Deep-Space Probe Upgrades',
    body: 'At 30 times Earth’s distance from the Sun, sunlight is 900 times fainter! Spend Research Data to equip Sensor Arrays (detect distant hidden geysers) and ultra-wide Solar Sails (harvest faint sunlight to recharge Ion Thrusters).',
    term: 'Ion Thruster',
    definition: 'A real spacecraft engine that accelerates electrically charged gas particles for gentle, ultra-efficient thrust in deep space.',
  },
  tidal_intro: {
    id: 'tidal_intro',
    badge: 'Phase 3 • Orbital Fate Projection',
    title: 'Triton’s Slow Inward Tidal Doom',
    body: 'Because Earth’s Moon orbits forward, tidal forces slowly push it away. Because Triton orbits backwards, Neptune’s gravity pulls backward on Triton — slowly dragging it inward toward the glowing Roche Limit!',
    term: 'Roche Limit',
    definition: 'The closest distance a moon can get to a planet before the planet’s gravity pulls harder on the moon’s near side than its far side, tearing it into a ring!',
  },
};

export const HISTORICAL_CHAPTERS: ChapterInfo[] = [
  {
    id: 1,
    title: 'Chapter 1: The Kuiper Belt Heist',
    subtitle: 'Captured ~4 Billion Years Ago',
    body: 'Triton began life as a Pluto-like twin in the Kuiper Belt. When the binary pair wandered too close to Neptune, gravity ripped them apart — flinging Triton’s twin into deep space and trapping Triton in a wild backwards orbit that scattered Neptune’s original moons.',
    keyTerm: 'Kuiper Belt',
    termDefinition: 'A giant icy ring of dwarf planets and frozen worlds orbiting beyond Neptune, including Pluto and Triton’s ancient family.',
  },
  {
    id: 2,
    title: 'Chapter 2: Voyager 2’s 1989 Flyby',
    subtitle: 'First Close-Up of Triton',
    body: 'In August 1989, NASA’s Voyager 2 became the only spacecraft ever to visit Neptune and Triton. Scientists expected a dead, heavily cratered ice ball — instead they photographed young pinkish nitrogen frost and active geysers!',
    keyTerm: 'Cryovolcanism',
    termDefinition: 'Ice volcanoes that erupt frozen gases like nitrogen, water, or methane instead of hot molten rock.',
  },
  {
    id: 3,
    title: 'Chapter 3: Sunlit Nitrogen Geysers',
    subtitle: '8-Kilometer-Tall Dark Plumes',
    body: 'Even at -235°C, faint sunlight shines through clear nitrogen ice and warms dark dust trapped underneath. Pressure builds until nitrogen gas blasts 8 km straight up, where thin winds blow dark soot streaks across the pink crust.',
    keyTerm: 'Nitrogen Geyser',
    termDefinition: 'A pressurized jet of sun-warmed nitrogen gas bursting through Triton’s frozen crust and carrying dark carbon-rich dust.',
  },
  {
    id: 4,
    title: 'Chapter 4: The Wrinkled Cantaloupe Crust',
    subtitle: 'A Young, Resurfaced World',
    body: 'Triton’s capture stretched and heated its interior with intense tidal friction, melting its insides. As the crust slowly refroze and bubbled, icy plumes created dimpled ridges across the western hemisphere — the famous Cantaloupe Terrain.',
    keyTerm: 'Tidal Heating',
    termDefinition: 'Internal warmth created when a planet’s gravity squeezes and stretches a moon as it orbits.',
  },
  {
    id: 5,
    title: 'Chapter 5: Triton’s Ring Legacy',
    subtitle: '3.6 Billion Years from Now',
    body: 'Triton’s backwards orbit is shrinking every year. In roughly 3.6 billion years, tidal decay will pull Triton inside Neptune’s Roche Limit, shattering it into a dazzling ring system rivaling Saturn’s!',
    keyTerm: 'Tidal Decay',
    termDefinition: 'The gradual shrinking of a retrograde moon’s orbit as gravitational bulges on the planet drain its orbital energy.',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  { term: 'Retrograde Orbit', plain: 'Orbiting backwards compared to the planet’s spin direction.' },
  { term: 'Prograde Orbit', plain: 'Orbiting forwards in the same direction the planet spins.' },
  { term: 'Binary Pair', plain: 'Two worlds orbiting each other while traveling together through space.' },
  { term: 'Kuiper Belt', plain: 'The icy outer frontier beyond Neptune, home to Pluto and dwarf planets.' },
  { term: 'Cantaloupe Terrain', plain: 'Dimpled, melon-like nitrogen ice ridges covering much of Triton.' },
  { term: 'Nitrogen Geyser', plain: 'A cold ice-geyser where sun-warmed nitrogen gas blasts dark streaks onto the surface.' },
  { term: 'Ion Thruster', plain: 'An electric spacecraft engine that gently accelerates ions for high-efficiency boosts.' },
  { term: 'Tidal Decay', plain: 'Slow inward spiraling of a backwards-orbiting moon caused by gravitational drag.' },
  { term: 'Roche Limit', plain: 'The danger radius where a planet’s tidal gravity rips a moon apart into rings.' },
];

export const UPGRADE_ITEMS: UpgradeItem[] = [
  {
    key: 'sensorLevel',
    level: 1,
    name: 'Wide-Band Sensor Array',
    cost: 60,
    description: 'Detects hidden geyser streaks from afar with cyan radar pings and expands scan range by 35%.',
    realWorldNote: 'Inspired by infrared spectrometers that spot thermal anomalies on icy moons.',
  },
  {
    key: 'sensorLevel',
    level: 2,
    name: 'Cryo-Resonance Array Mk II',
    cost: 120,
    description: 'Scans nitrogen streaks 50% faster and highlights active geyser blast timers earlier.',
    realWorldNote: 'Real planetary probes combine radar, ultraviolet, and thermal sensors to map plumes.',
  },
  {
    key: 'solarLevel',
    level: 1,
    name: 'Deep-Space Solar Sails',
    cost: 70,
    description: 'Unfurls iridescent photon sails on your probe, boosting Ion Energy recharge by 65%.',
    realWorldNote: 'Ultra-thin reflective sails harvest faint sunlight even in the outer solar system.',
  },
  {
    key: 'solarLevel',
    level: 2,
    name: 'Photon Capacitor Sails Mk II',
    cost: 140,
    description: 'Doubles Ion Energy recharge and gently repairs hull shielding between geyser blasts.',
    realWorldNote: 'High-efficiency solar arrays paired with capacitors power long-duration outer-planet science.',
  },
];
