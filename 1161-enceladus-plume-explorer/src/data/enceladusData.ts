import type {
  CryoVentDef,
  DiscoveryTopic,
  ThermalAnomalyDef,
  TigerStripeDef,
  TutorialStepDef,
} from '../types';

export const WORLD_WIDTH = 2400;
export const WORLD_HEIGHT = 1800;

export const PROBE_START = { x: 1090, y: 1290 };

/**
 * Four real south-polar "Tiger Stripe" tectonic fractures on Enceladus.
 */
export const TIGER_STRIPES: TigerStripeDef[] = [
  {
    id: 'alexandria',
    name: 'Alexandria Sulcus',
    subtitle: 'Western Tidal Fracture',
    points: [
      { x: 340, y: 1280 },
      { x: 520, y: 1020 },
      { x: 700, y: 740 },
      { x: 890, y: 420 },
    ],
  },
  {
    id: 'cairo',
    name: 'Cairo Sulcus',
    subtitle: 'Central-West Plume Corridor',
    points: [
      { x: 720, y: 1460 },
      { x: 930, y: 1150 },
      { x: 1140, y: 820 },
      { x: 1320, y: 460 },
    ],
  },
  {
    id: 'baghdad',
    name: 'Baghdad Sulcus',
    subtitle: 'High-Flux Hydrothermal Rift',
    points: [
      { x: 1160, y: 1520 },
      { x: 1380, y: 1190 },
      { x: 1580, y: 860 },
      { x: 1760, y: 470 },
    ],
  },
  {
    id: 'damascus',
    name: 'Damascus Sulcus',
    subtitle: 'Eastern Cryovolcanic Trench',
    points: [
      { x: 1580, y: 1460 },
      { x: 1790, y: 1140 },
      { x: 1980, y: 820 },
      { x: 2120, y: 510 },
    ],
  },
];

/**
 * 8 Thermal Anomaly Nodes placed along the 4 Tiger Stripes.
 * The first node (Cairo South) is right near the probe start for smooth onboarding.
 */
export const THERMAL_ANOMALIES: ThermalAnomalyDef[] = [
  { id: 'an_cairo_s', stripeId: 'cairo', name: 'Cairo South Hotspot', x: 955, y: 1110, tempKelvin: 186, fluxMw: 210 },
  { id: 'an_cairo_n', stripeId: 'cairo', name: 'Cairo North Fissure', x: 1265, y: 565, tempKelvin: 192, fluxMw: 245 },
  { id: 'an_baghdad_s', stripeId: 'baghdad', name: 'Baghdad Deep Warmth', x: 1390, y: 1175, tempKelvin: 197, fluxMw: 280 },
  { id: 'an_baghdad_n', stripeId: 'baghdad', name: 'Baghdad Crest Vent', x: 1700, y: 590, tempKelvin: 194, fluxMw: 260 },
  { id: 'an_alex_s', stripeId: 'alexandria', name: 'Alexandria Ice Ridge', x: 540, y: 990, tempKelvin: 174, fluxMw: 165 },
  { id: 'an_alex_n', stripeId: 'alexandria', name: 'Alexandria North Seam', x: 830, y: 525, tempKelvin: 179, fluxMw: 185 },
  { id: 'an_damascus_s', stripeId: 'damascus', name: 'Damascus Thermal Trench', x: 1805, y: 1120, tempKelvin: 189, fluxMw: 230 },
  { id: 'an_damascus_n', stripeId: 'damascus', name: 'Damascus Plume Head', x: 2065, y: 635, tempKelvin: 195, fluxMw: 255 },
];

/**
 * 6 Active Cryovolcanic Plume Vents erupting supersonic water-ice, H2, organic salts, and silica grains.
 */
export const CRYO_VENTS: CryoVentDef[] = [
  { id: 'v_cairo_mid', stripeId: 'cairo', name: 'Cairo Geyser Alpha', x: 1115, y: 860, plumeRadius: 155, h2Richness: 1.05, saltRichness: 1.0, turbulencePeriod: 6.5 },
  { id: 'v_baghdad_mid', stripeId: 'baghdad', name: 'Baghdad Super-Plume', x: 1555, y: 905, plumeRadius: 170, h2Richness: 1.25, saltRichness: 1.15, turbulencePeriod: 5.8 },
  { id: 'v_alex_mid', stripeId: 'alexandria', name: 'Alexandria Frost Jet', x: 685, y: 760, plumeRadius: 145, h2Richness: 0.9, saltRichness: 1.1, turbulencePeriod: 7.2 },
  { id: 'v_damascus_mid', stripeId: 'damascus', name: 'Damascus Hydro-Vent', x: 1945, y: 870, plumeRadius: 160, h2Richness: 1.15, saltRichness: 1.2, turbulencePeriod: 6.0 },
  { id: 'v_cairo_north', stripeId: 'cairo', name: 'Cairo High Spire', x: 1205, y: 695, plumeRadius: 140, h2Richness: 1.0, saltRichness: 0.95, turbulencePeriod: 6.8 },
  { id: 'v_baghdad_south', stripeId: 'baghdad', name: 'Baghdad Rift Plume', x: 1320, y: 1410, plumeRadius: 145, h2Richness: 1.1, saltRichness: 1.05, turbulencePeriod: 6.4 },
];

export const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    id: 'move',
    desktopText: 'Use WASD or Arrow keys (or drag) to fly toward the glowing golden-teal Tiger Stripe hotspot.',
    touchText: 'Drag anywhere on the ice to pilot your probe toward the glowing Tiger Stripe hotspot.',
  },
  {
    id: 'scan',
    desktopText: 'Hover inside the hotspot ring to map the Tiger Stripe heat anomaly with your Thermal Mapper.',
    touchText: 'Hold position inside the hotspot ring to map the Tiger Stripe heat anomaly.',
  },
  {
    id: 'plume',
    desktopText: 'Fly directly into a glowing turquoise plume! Press Shift/E (or tap SPEC) to boost sampling speed.',
    touchText: 'Fly directly into a glowing turquoise plume! Tap SPEC to boost Mass Spectrometer speed.',
  },
  {
    id: 'vent',
    desktopText: 'Watch your Heat gauge! Press Space (or tap VENT) to vent excess heat safely and dodge sparkling crystals.',
    touchText: 'Watch your Heat gauge! Tap VENT HEAT to release excess thermal load safely and dodge sparkling crystals.',
  },
];

export const DISCOVERY_TOPICS: Record<string, DiscoveryTopic> = {
  tiger_stripes: {
    id: 'tiger_stripes',
    kicker: 'Geology & Planetary Heat',
    title: 'Tiger Stripes & Tidal Heating',
    plainDefinition:
      'Enceladus is a tiny 500-km ice moon that should have frozen solid billions of years ago. Instead, Saturn’s strong gravity stretches and squeezes Enceladus as it orbits—creating friction called tidal heating that keeps a warm ocean alive beneath the ice!',
    realWorldConnection:
      'Astrobiology Workflow: Real infrared spectrometers map warm fractures ("Tiger Stripes") up to 190 Kelvin—much warmer than the surrounding icy crust—to locate where ocean water reaches the surface.',
    shortGlossary: 'Warm south-polar ice cracks heated by Saturn’s gravitational squeeze (tidal heating).',
  },
  mass_spectrometer: {
    id: 'mass_spectrometer',
    kicker: 'Instrument Briefing',
    title: 'Fly-Through Mass Spectrometer',
    plainDefinition:
      'A Mass Spectrometer is a chemical "scale" that catches tiny gas and ice molecules as your probe flies through a geyser plume, weighing them to identify water, salts, and hydrogen.',
    realWorldConnection:
      'High-Speed Mode boosts sampling rate by 2.6×—just like increasing instrument intake—but draws more electrical power and builds up thermal load faster.',
    shortGlossary: 'A space instrument that weighs tiny plume molecules to identify water, salts, and H₂.',
  },
  molecular_h2: {
    id: 'molecular_h2',
    kicker: 'Astrobiology Breakthrough',
    title: 'Molecular Hydrogen (H₂) = Microbe Food!',
    plainDefinition:
      'Molecular hydrogen (H₂) forms when hot rocky seafloor minerals react with salty liquid water. On Earth, deep-sea microbes eat H₂ and carbon dioxide to live in total darkness without sunlight!',
    realWorldConnection:
      'Finding H₂ alongside organic salts and heat gives Enceladus a real seafloor energy budget—all the key ingredients for potential microbial life.',
    shortGlossary: 'Chemical fuel (H₂) made by hot seafloor rocks reacting with water—food for deep-sea microbes.',
  },
  silica_crystals: {
    id: 'silica_crystals',
    kicker: 'Plume Hazard & Clue',
    title: 'Silica Crystal Debris Fields',
    plainDefinition:
      'Watch for bright diamond sparkle glints inside plumes! Those sharp silica (quartz-like rock) grains are blasted up from Enceladus’s rocky ocean floor.',
    realWorldConnection:
      'Dodge them to protect your probe’s hull—yet scientists love silica nanoparticles because they prove hot water (over 90°C) is circulating through rock at the bottom of Enceladus’s ocean!',
    shortGlossary: 'Sharp rock-mineral grains from hot seafloor vents; hazardous to probes, exciting for scientists.',
  },
  thermal_turbulence: {
    id: 'thermal_turbulence',
    kicker: 'Flight Dynamics',
    title: 'Supersonic Thermal Turbulence',
    plainDefinition:
      'Enceladus’s cryovolcanoes shoot water vapor out faster than the speed of sound! Sudden pressure surges create gusts of turbulence that push your probe off course.',
    realWorldConnection:
      'Counter-steer smoothly into the glowing teal wind ribbons so you stay aligned with the plume core without colliding with crystal shards.',
    shortGlossary: 'Sudden supersonic gas gusts from active vents that push spacecraft off course.',
  },
  system_overload: {
    id: 'system_overload',
    kicker: 'Thermal Management',
    title: 'System Overload & Cryo-Venting',
    plainDefinition:
      'Running your High-Speed Spectrometer inside warm plumes fills your probe’s Thermal Load. Triggering a controlled System Overload safely vents excess heat into space!',
    realWorldConnection:
      'Controlled venting cools your instruments, recycles waste heat into emergency battery power, and pushes nearby silica debris away. Waiting until 100% heat causes an Overheat Stall.',
    shortGlossary: 'Releasing built-up instrument heat in a controlled pulse to cool down and recover power.',
  },
  saturn_ering: {
    id: 'saturn_ering',
    kicker: 'Planetary Scale',
    title: 'Painting Saturn’s E-Ring',
    plainDefinition:
      'Most of the icy mist from Enceladus’s plumes escapes the tiny moon’s weak gravity and spreads into orbit—creating Saturn’s vast, shimmering outer E-Ring!',
    realWorldConnection:
      'Every time you measure plume ice flux, you track how one tiny 500-km snowball feeds a glowing ring stretching hundreds of thousands of kilometers around Saturn.',
    shortGlossary: 'Saturn’s huge outer ice ring, continuously fed by Enceladus’s south-polar geysers.',
  },
};
