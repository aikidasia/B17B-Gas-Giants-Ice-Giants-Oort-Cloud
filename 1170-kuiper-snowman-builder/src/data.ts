import type { ConceptDialogue, MissionConfig, SaveData, SpectrometerUpgrade } from './types';

export const SAFE_IMPACT_SPEED_MS = 3.0;
export const IDEAL_MIN_SPEED_MS = 1.4;
export const IDEAL_MAX_SPEED_MS = 2.6;

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  scienceData: 0,
  unlockedMission: 1,
  clearedMissions: [],
  upgrades: {
    trajectory: false,
    composition: false,
    vectors: false,
  },
  seenConcepts: [],
  muted: false,
};

export const SPECTROMETER_UPGRADES: SpectrometerUpgrade[] = [
  {
    id: 'trajectory',
    name: 'Long-Range Trajectory Predictor',
    cost: 50,
    description:
      'Extends the dotted flight path all the way to contact and reveals exact predicted impact speed in m/s.',
  },
  {
    id: 'composition',
    name: 'Infrared Composition Scanner',
    cost: 100,
    description:
      'Analyzes icy surface chemistry (water ice, methanol ice, and crimson tholins) plus dust-cloud drag ratings.',
  },
  {
    id: 'vectors',
    name: 'Gravity & Wind Field Mapper',
    cost: 150,
    description:
      'Displays gravitational pull contours around the target lobe and solar wind drift vector arrows.',
  },
];

export const CONCEPTS: Record<string, ConceptDialogue> = {
  contact_binary: {
    id: 'contact_binary',
    kicker: 'PEBBLE-1 PROBE AI • MISSION BRIEFING',
    title: 'Welcome to the Outer Kuiper Belt!',
    body:
      'Six billion kilometers from the Sun, icy crimson worlds formed 4.5 billion years ago. Instead of smashing violently like asteroids, two gentle icy lobes spiraled together at walking speed (under 3 meters per second) to build a pristine space snowman!',
    glossaryTerm: 'Contact Binary',
    glossaryDef:
      'Two separate icy objects that touched so gently their weak gravity stuck them together intact—without melting or shattering either lobe.',
  },
  orbital_dance: {
    id: 'orbital_dance',
    kicker: 'PEBBLE-1 PROBE AI • GRAVITY & ANGLE',
    title: 'Steering Around Gravity',
    body:
      'Notice the two lobes are no longer lined up straight! The larger lobe pulls gently on the smaller one with its gravity. Aim slightly off-center so gravity curves the path into a soft touch—too wide, and they enter a slow orbital dance instead of merging.',
    glossaryTerm: 'Orbital Dance (Angular Momentum)',
    glossaryDef:
      'When an approaching pebble has too much sideways speed, gravity bends it into a looping orbit instead of letting it touch down.',
  },
  solar_wind: {
    id: 'solar_wind',
    kicker: 'PEBBLE-1 PROBE AI • STAGE 2 SYSTEM',
    title: 'Solar Wind Drift Detected!',
    body:
      'Even out here in the cold Kuiper Belt, a faint stream of charged particles from the Sun—called the solar wind—gently nudges tiny dust and icy pebbles sideways. Aim slightly upwind so the drift carries your lobe right into the green merge zone!',
    glossaryTerm: 'Solar Wind',
    glossaryDef:
      'A continuous gentle breeze of tiny charged particles blowing outward from the Sun across the entire Solar System.',
  },
  dust_drag: {
    id: 'dust_drag',
    kicker: 'PEBBLE-1 PROBE AI • STAGE 3 SYSTEM',
    title: 'Protoplanetary Dust Cloud Density!',
    body:
      'Dense patches of ancient gas and crimson dust float between the lobes. Moving through a dust cloud acts like walking through deep snow—it creates drag that slows your lobe down and muffles its approach. Launch a bit faster so you exit the cloud at gentle walking speed!',
    glossaryTerm: 'Nebular Drag',
    glossaryDef:
      'Friction from surrounding gas and dust in a young solar system that gently slows orbiting pebbles so they can spiral together.',
  },
  spectrometer_intro: {
    id: 'spectrometer_intro',
    kicker: 'PEBBLE-1 PROBE AI • SCIENCE INSTRUMENT',
    title: 'Spectrometer Ready for Calibration',
    body:
      'Real spacecraft carry spectrometers to read sunlight bouncing off distant icy worlds. That is how scientists discovered why Kuiper snowmen are deep crimson red: ancient organic molecules called tholins coat their frozen surfaces!',
    glossaryTerm: 'Spectrometer',
    glossaryDef:
      'A science camera that splits reflected light into colors to measure what an object is made of—without ever landing on it.',
  },
};

export const MISSIONS: MissionConfig[] = [
  {
    id: 1,
    stage: 1,
    stageLabel: 'STAGE 1 • CALM DISK',
    title: 'Walking-Speed Collapse',
    objective: 'Tune velocity below 3.0 m/s so the two icy lobes gently kiss and merge.',
    conceptId: 'contact_binary',
    smallStart: { x: -255, y: 0 },
    targetPos: { x: 185, y: 0 },
    smallRadius: 34,
    targetRadius: 52,
    gravityStrength: 34000,
    solarWind: { x: 0, y: 0 },
    dustClouds: [],
    defaultVelocity: 3.8, // Starts intentionally in RED zone so tutorial walks player into GREEN!
    defaultAngleDeg: 0,
    composition: { waterIcePct: 58, methanolIcePct: 24, tholinsPct: 18 },
    scienceReward: 50,
    scienceFact:
      'At ~2 m/s (brisk walking speed), two icy Kuiper pebbles can touch gently and fuse into an intact snowman without even forming a crater!',
  },
  {
    id: 2,
    stage: 1,
    stageLabel: 'STAGE 1 • CALM DISK',
    title: 'Curved Gravity Approach',
    objective: 'Adjust launch angle and gentle speed to avoid an orbital dance.',
    conceptId: 'orbital_dance',
    smallStart: { x: -265, y: 90 },
    targetPos: { x: 185, y: -35 },
    smallRadius: 34,
    targetRadius: 54,
    gravityStrength: 42000,
    solarWind: { x: 0, y: 0 },
    dustClouds: [],
    defaultVelocity: 2.2,
    defaultAngleDeg: 8,
    composition: { waterIcePct: 61, methanolIcePct: 21, tholinsPct: 18 },
    scienceReward: 60,
    scienceFact:
      'Both lobes of a cold-classical Kuiper contact binary are the exact same crimson color—proof they grew side-by-side in the same pebble cloud.',
  },
  {
    id: 3,
    stage: 2,
    stageLabel: 'STAGE 2 • SOLAR WIND',
    title: 'Upwind Compensation',
    objective: 'Compensate for downward solar wind drift while keeping impact < 3.0 m/s.',
    conceptId: 'solar_wind',
    smallStart: { x: -265, y: -25 },
    targetPos: { x: 195, y: 15 },
    smallRadius: 34,
    targetRadius: 52,
    gravityStrength: 36000,
    solarWind: { x: 0, y: 0.24 }, // positive Y = downward drift on screen
    dustClouds: [],
    defaultVelocity: 2.0,
    defaultAngleDeg: 4,
    composition: { waterIcePct: 54, methanolIcePct: 27, tholinsPct: 19 },
    scienceReward: 70,
    scienceFact:
      'Radiation and solar wind push tiny dust grains outward, sculpting the outer protoplanetary disk over millions of years.',
  },
  {
    id: 4,
    stage: 2,
    stageLabel: 'STAGE 2 • SOLAR WIND',
    title: 'Crosswind Orbital Capture',
    objective: 'Thread an upward solar crosswind into a gentle walking-speed merge.',
    conceptId: 'spectrometer_intro',
    smallStart: { x: -270, y: 80 },
    targetPos: { x: 190, y: -25 },
    smallRadius: 33,
    targetRadius: 50,
    gravityStrength: 40000,
    solarWind: { x: -0.06, y: -0.26 }, // upward + slight headwind
    dustClouds: [],
    defaultVelocity: 2.3,
    defaultAngleDeg: -10,
    composition: { waterIcePct: 52, methanolIcePct: 28, tholinsPct: 20 },
    scienceReward: 80,
    scienceFact:
      'Sunlight reacts with frozen methane and methanol on Kuiper worlds to create tholins—complex reddish organic molecules that paint them deep crimson.',
  },
  {
    id: 5,
    stage: 3,
    stageLabel: 'STAGE 3 • DUST CLOUDS',
    title: 'Muffled Through the Mist',
    objective: 'Use extra launch speed to push through dense dust drag and arrive < 3.0 m/s.',
    conceptId: 'dust_drag',
    smallStart: { x: -275, y: 0 },
    targetPos: { x: 200, y: 0 },
    smallRadius: 34,
    targetRadius: 52,
    gravityStrength: 38000,
    solarWind: { x: 0, y: 0.08 },
    dustClouds: [
      { x: -35, y: 0, radius: 112, drag: 0.52, label: 'Dense Dust Pocket' },
    ],
    defaultVelocity: 2.0,
    defaultAngleDeg: 0,
    composition: { waterIcePct: 49, methanolIcePct: 31, tholinsPct: 20 },
    scienceReward: 90,
    scienceFact:
      'Gas drag inside the early solar nebula stole extra speed from orbiting pebbles, allowing gentle contact binaries to form instead of flying apart!',
  },
  {
    id: 6,
    stage: 3,
    stageLabel: 'STAGE 3 • DUST CLOUDS',
    title: 'Twin Cloud Gauntlet',
    objective: 'Master solar wind + dual dust density shifts for a pristine snowman merge.',
    conceptId: 'dust_drag',
    smallStart: { x: -280, y: 75 },
    targetPos: { x: 205, y: -40 },
    smallRadius: 33,
    targetRadius: 50,
    gravityStrength: 44000,
    solarWind: { x: 0.04, y: 0.22 },
    dustClouds: [
      { x: -70, y: 35, radius: 92, drag: 0.45, label: 'Outer Dust Veil' },
      { x: 65, y: -35, radius: 85, drag: 0.42, label: 'Inner Dust Core' },
    ],
    defaultVelocity: 2.8,
    defaultAngleDeg: 18,
    composition: { waterIcePct: 46, methanolIcePct: 33, tholinsPct: 21 },
    scienceReward: 120,
    scienceFact:
      'Cold-classical Kuiper Belt objects are time capsules from 4.5 billion years ago—they have remained almost untouched since the birth of the Solar System.',
  },
];
