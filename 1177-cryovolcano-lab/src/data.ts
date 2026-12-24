import { ConceptEntry, ConceptId, SaveData, TechUpgrade, WorldConfig, WorldId } from './types';

export const WORLDS: Record<WorldId, WorldConfig> = {
  ceres: {
    id: 'ceres',
    name: 'Ceres',
    volcanoName: 'Ahuna Mons',
    subtitle: 'Dwarf Planet • Asteroid Belt',
    gravityMs2: 0.28,
    crustTempC: -105,
    targetPressureMpa: 18,
    idealAmmoniaMin: 18,
    idealAmmoniaMax: 32,
    idealSaltMin: 6,
    idealSaltMax: 16,
    coldFlashIntervalSec: 26,
    quakeIntervalSec: 18,
    bgKey: 'space_ceres',
    surfaceColor: 0x3b4d7a,
    bedrockTopColor: 0x1e355e,
    bedrockMidColor: 0x18254d,
    bedrockDeepColor: 0x16143b,
    accentColor: 0x67e8f9,
    baseRpReward: 120,
    volcanoShape: 'dome',
  },
  pluto: {
    id: 'pluto',
    name: 'Pluto',
    volcanoName: 'Wright Mons',
    subtitle: 'Dwarf Planet • Kuiper Belt',
    gravityMs2: 0.62,
    crustTempC: -229,
    targetPressureMpa: 26,
    idealAmmoniaMin: 26,
    idealAmmoniaMax: 38,
    idealSaltMin: 8,
    idealSaltMax: 18,
    coldFlashIntervalSec: 18,
    quakeIntervalSec: 14,
    bgKey: 'space_pluto',
    surfaceColor: 0x4c3b73,
    bedrockTopColor: 0x2d2359,
    bedrockMidColor: 0x1e1945,
    bedrockDeepColor: 0x130e30,
    accentColor: 0xc084fc,
    baseRpReward: 180,
    volcanoShape: 'shield',
  },
  enceladus: {
    id: 'enceladus',
    name: 'Enceladus',
    volcanoName: 'Tiger Stripes',
    subtitle: 'Icy Moon of Saturn',
    gravityMs2: 0.11,
    crustTempC: -198,
    targetPressureMpa: 22,
    idealAmmoniaMin: 22,
    idealAmmoniaMax: 36,
    idealSaltMin: 10,
    idealSaltMax: 20,
    coldFlashIntervalSec: 20,
    quakeIntervalSec: 11,
    bgKey: 'space_enceladus',
    surfaceColor: 0x365b7d,
    bedrockTopColor: 0x1d4066,
    bedrockMidColor: 0x152c52,
    bedrockDeepColor: 0x101c3d,
    accentColor: 0x38bdf8,
    baseRpReward: 210,
    volcanoShape: 'ridge',
  },
};

export const WORLD_ORDER: WorldId[] = ['ceres', 'pluto', 'enceladus'];

export const TECH_UPGRADES: TechUpgrade[] = [
  {
    id: 'heated_conduit',
    name: 'Heated Conduit Lining',
    costRp: 100,
    description: 'Insulated cryogenic heaters along the vent wall slow down premature Frost-Lock by 35%.',
    shortBonus: '-35% Frost-Lock Rate',
  },
  {
    id: 'advanced_drill',
    name: 'Advanced Drill Head',
    costRp: 140,
    description: 'High-torque cryogenic bit widens the injection channel for +35% faster pumping on high-gravity worlds.',
    shortBonus: '+35% Pump Speed',
  },
  {
    id: 'cryo_aegis',
    name: 'Cryo-Thermal Aegis',
    costRp: 170,
    description: 'Upgrades the Thermal Shield dome to last twice as long and recharge 50% faster during Cold Flashes.',
    shortBonus: '2× Shield Duration',
  },
  {
    id: 'alloy_tanks',
    name: 'High-Pressure Alloy Tanks',
    costRp: 220,
    description: 'Reinforced amethyst-titanium tanks hold higher peak pressure and boost Research Point rewards by 40%.',
    shortBonus: '+40% Research RP',
  },
  {
    id: 'nanofoam_seal',
    name: 'Auto-Seal Nanofoam',
    costRp: 260,
    description: 'Smart polymer lining slows Ice Quake pressure leaks by 50% and makes fractures easier to patch.',
    shortBonus: '-50% Quake Leak',
  },
];

export const CONCEPTS: Record<ConceptId, ConceptEntry> = {
  cryovolcanism: {
    id: 'cryovolcanism',
    tag: 'Core Science',
    title: 'What Is Cryovolcanism?',
    body: 'On freezing outer Solar System worlds, solid water ice is as hard as rock! Instead of red-hot lava, ice volcanoes erupt warm, salty water-ammonia slush called cryomagma.',
    realWorld: 'NASA spacecraft like Dawn (at Ceres), New Horizons (at Pluto), and Cassini (at Enceladus) discovered real ice mountains and towering water-ice plumes!',
  },
  eutectic: {
    id: 'eutectic',
    tag: 'Chemistry Lab',
    title: 'The Eutectic Point',
    body: 'Pure water freezes at 0°C, which is way too warm for deep space. Mixing in Ammonia and Salts creates a "eutectic mixture" that stays liquid and slushy down to nearly -100°C!',
    realWorld: 'This is the exact same science behind putting salt on icy winter sidewalks so snow melts below freezing.',
  },
  expansion: {
    id: 'expansion',
    tag: 'Physics Lab',
    title: 'Freezing Expansion Pressure',
    body: 'Water is special: when it freezes into ice, it expands by about 9%! As the outer rim of your underground chamber freezes, it squeezes the liquid slush inside—building huge eruption pressure.',
    realWorld: 'That same freezing-expansion force is why a forgotten water bottle can crack open if left in a freezer.',
  },
  frost_lock: {
    id: 'frost_lock',
    tag: 'Lab Hazard',
    title: 'Frost-Lock Warning!',
    body: 'If your mix has too little Ammonia or Salt—or gets chilled too fast—the slush freezes solid inside the vent before eruption. Raise Ammonia/Salt and hit "Flush & Thaw" to clear the ice plug!',
    realWorld: 'Real cryovolcanoes can go dormant for millions of years when their underground conduits freeze shut.',
  },
  cold_flash: {
    id: 'cold_flash',
    tag: 'Space Weather',
    title: 'Deep Space Cold Flash',
    body: 'A freezing cryogenic front is sweeping across the surface! Activate your Thermal Shield right away to keep your pump rig warm and stop the conduit from freezing solid.',
    realWorld: 'Outer Solar System landers use thermal blankets and radioisotope heaters to survive temperatures below -200°C.',
  },
  ice_quake: {
    id: 'ice_quake',
    tag: 'Seismic Hazard',
    title: 'Ice Quake Fractures!',
    body: 'High underground pressure just cracked the icy bedrock walls! Tap or click directly on the glowing cyan-pink fractures in the volcano wall to seal them before pressure leaks away.',
    realWorld: 'Cryoseisms ("ice quakes") happen right here on Earth too, when frozen ground cracks under sudden stress.',
  },
  gravity_shift: {
    id: 'gravity_shift',
    tag: 'Planetary Physics',
    title: 'Gravity Shifts Across Worlds',
    body: 'Every outer world has different gravity! Stronger gravity (like Pluto) pushes down harder on your slush, so you need higher pump speed. Tiny gravity (like Enceladus) lets icy plumes shoot far higher into space!',
    realWorld: 'Enceladus has only ~1% of Earth’s gravity, allowing its ice geysers to blast snow hundreds of kilometers into Saturn’s E-ring.',
  },
};

export interface TutorialStepDef {
  title: string;
  text: string;
  highlightId: string;
}

export const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    title: 'Step 1: Mix Eutectic Slush',
    text: 'Slide Ammonia (NH₃) to ~25% and Salts to ~10% until the mixer reads "OPTIMAL SLUSH". This lowers the freezing point so it stays fluid!',
    highlightId: 'sec-mixer',
  },
  {
    title: 'Step 2: Pump & Pressurize',
    text: 'Tap MED or HIGH on the Pump controls. As slush fills the chamber, its outer rim freezes and expands—building eruption pressure!',
    highlightId: 'pump-controls',
  },
  {
    title: 'Step 3: Launch the Plume!',
    text: 'Keep pressure rising to 18 MPa (tap any glowing cracks if an Ice Quake hits!), then press OPEN VENT to erupt Ahuna Mons!',
    highlightId: 'btn-erupt',
  },
];

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  researchPoints: 0,
  totalEruptions: 0,
  highScore: 0,
  unlockedTech: [],
  seenConcepts: [],
  tutorialCompleted: false,
  completedWorlds: [],
};
