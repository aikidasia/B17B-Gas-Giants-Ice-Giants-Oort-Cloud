import {
  BinConfig,
  BinId,
  DetectiveRank,
  DetectiveTool,
  MoonId,
  MoonProfile,
  SpecimenClue,
  VocabularyEntry,
} from '../types';

export const BINS: BinConfig[] = [
  {
    id: 'dust_ice',
    moonId: 'iapetus',
    title: 'Dust & Ice Migration',
    shortTitle: 'Dust & Ice',
    subtitle: 'Phoebe Dust + Walnut Ridge',
    shortcutKey: '1',
    colorHex: '#f5c869',
    colorNum: 0xf5c869,
    darkBgNum: 0x26213d,
    iconSymbol: '◐',
  },
  {
    id: 'impact_ocean',
    moonId: 'mimas',
    title: 'Giant Impact + Ocean',
    shortTitle: 'Impact + Ocean',
    subtitle: 'Herschel Crater + Tidal Sea',
    shortcutKey: '2',
    colorHex: '#58d5ff',
    colorNum: 0x58d5ff,
    darkBgNum: 0x132b48,
    iconSymbol: '◎',
  },
  {
    id: 'chaotic_tumble',
    moonId: 'hyperion',
    title: 'Chaotic Spin Tumble',
    shortTitle: 'Chaotic Tumble',
    subtitle: 'Sponge Pores + Titan Tugs',
    shortcutKey: '3',
    colorHex: '#ff8f5e',
    colorNum: 0xff8f5e,
    darkBgNum: 0x38202c,
    iconSymbol: '❋',
  },
];

export const MOON_PROFILES: Record<MoonId, MoonProfile> = {
  iapetus: {
    id: 'iapetus',
    name: 'Iapetus',
    nickname: 'The Two-Tone Walnut Moon',
    spriteKey: 'moon_iapetus',
    correctBin: 'dust_ice',
    accentHex: '#f5c869',
    accentNum: 0xf5c869,
    summary:
      'One half of Iapetus is dark like charcoal and the other half is bright like fresh snow—with a 20-km-tall mountain ridge running right around its equator!',
    realScience:
      'As Iapetus orbits Saturn, its front side sweeps up dark dust from a distant ring made by another moon called Phoebe. Dark rock absorbs more sunlight, warming up so its water ice turns to vapor and refreezes on the cold bright side!',
    vocabTerm: 'Thermal Ice Migration',
    vocabDefinition:
      'When sunlight warms a dark dusty surface enough for frozen ice to turn into gas and move over to a colder, brighter side where it freezes solid again.',
    rewindHint:
      'Look at the two-tone black-and-white halves and giant walnut ridge! That is Iapetus—sort it into Dust & Ice Migration.',
  },
  mimas: {
    id: 'mimas',
    name: 'Mimas',
    nickname: 'The Giant-Crater Ocean Moon',
    spriteKey: 'moon_mimas',
    correctBin: 'impact_ocean',
    accentHex: '#58d5ff',
    accentNum: 0x58d5ff,
    summary:
      'Mimas is famous for Herschel, a massive bowl-shaped crater stretching a third of the way across the moon—and astronomers discovered a young ocean hiding beneath its icy shell!',
    realScience:
      'A colossal ancient impact carved Herschel Crater without shattering Mimas. Meanwhile, Saturn’s gravity stretches and squeezes Mimas along its slightly oval orbit, warming a hidden liquid ocean 20–30 km below the frozen crust.',
    vocabTerm: 'Subsurface Ocean',
    vocabDefinition:
      'A hidden layer of liquid water trapped underneath a moon’s thick frozen ice shell, kept warm by gentle gravitational squeezing (tidal heating).',
    rewindHint:
      'Spot that giant bowl-shaped Herschel crater and frosty blue cracks? That is Mimas—sort it into Giant Impact + Ocean.',
  },
  hyperion: {
    id: 'hyperion',
    name: 'Hyperion',
    nickname: 'The Tumbling Cosmic Sponge',
    spriteKey: 'moon_hyperion',
    correctBin: 'chaotic_tumble',
    accentHex: '#ff8f5e',
    accentNum: 0xff8f5e,
    summary:
      'Shaped like a lumpy potato full of deep honeycomb pits, Hyperion is over 40% empty space inside—and it tumbles unpredictably through space!',
    realScience:
      'Because Hyperion is lumpy instead of round and orbits in a 4:3 rhythm near Saturn’s giant moon Titan, Titan’s gravity tugs it differently on every pass. No one can predict which way Hyperion will spin next week!',
    vocabTerm: 'Spin-Orbit Resonance',
    vocabDefinition:
      'A repeating gravitational tug-of-war between neighboring moons. On a lumpy moon like Hyperion, those tugs trigger chaotic, unpredictable tumbling.',
    rewindHint:
      'See the lumpy golden-tan sponge covered in deep honeycomb craters? That is Hyperion—sort it into Chaotic Spin Tumble.',
  },
};

export const SPECIMEN_CLUES: SpecimenClue[] = [
  // Iapetus clues
  {
    id: 'iapetus_yin_yang',
    moonId: 'iapetus',
    correctBin: 'dust_ice',
    shortLabel: 'Two-Tone Coat',
    observation: 'Half pitch-black dust, half snow-white ice!',
    spectroReadout: 'SPEC: Phoebe Carbon Dust',
    tidalReadout: 'ORBIT: Slow 79-Day Lock',
    thermalReadout: 'HEAT: Dark Side Ice Vapor',
  },
  {
    id: 'iapetus_ridge',
    moonId: 'iapetus',
    correctBin: 'dust_ice',
    shortLabel: '20-km Ridge',
    observation: 'Giant mountain wall hugs its equator like a walnut.',
    spectroReadout: 'SPEC: Dark Dust + Pure Ice',
    tidalReadout: 'ORBIT: Equatorial Belt',
    thermalReadout: 'HEAT: Sun-Baked Leading Half',
  },
  {
    id: 'iapetus_ice_jump',
    moonId: 'iapetus',
    correctBin: 'dust_ice',
    shortLabel: 'Migrating Frost',
    observation: 'Ice evaporates off warm dark soil to refreeze on cold ice.',
    spectroReadout: 'SPEC: Bright H2O Frost',
    tidalReadout: 'ORBIT: Sweeps Dust Ring',
    thermalReadout: 'HEAT: Thermal Ice Migration',
  },
  // Mimas clues
  {
    id: 'mimas_herschel',
    moonId: 'mimas',
    correctBin: 'impact_ocean',
    shortLabel: 'Herschel Crater',
    observation: 'One giant 130-km impact bowl dominates its face!',
    spectroReadout: 'SPEC: Clean Water-Ice Shell',
    tidalReadout: 'ORBIT: Giant Impact Scar',
    thermalReadout: 'HEAT: Warm Deep Interior',
  },
  {
    id: 'mimas_wobble',
    moonId: 'mimas',
    correctBin: 'impact_ocean',
    shortLabel: 'Ocean Wobble',
    observation: 'Subtle rocking wobble proves liquid water sloshes inside.',
    spectroReadout: 'SPEC: Frozen Crust + H2O',
    tidalReadout: 'ORBIT: Liquid Core Libration',
    thermalReadout: 'HEAT: Tidal Squeeze Warmth',
  },
  {
    id: 'mimas_young_sea',
    moonId: 'mimas',
    correctBin: 'impact_ocean',
    shortLabel: 'Hidden Sea',
    observation: 'Young global ocean formed under 25 km of solid ice.',
    spectroReadout: 'SPEC: Crystalline Ice Crust',
    tidalReadout: 'ORBIT: Oval Tidal Stretch',
    thermalReadout: 'HEAT: Subsurface Ocean Melt',
  },
  // Hyperion clues
  {
    id: 'hyperion_sponge',
    moonId: 'hyperion',
    correctBin: 'chaotic_tumble',
    shortLabel: 'Cosmic Sponge',
    observation: 'Over 40% empty pore space inside this icy potato!',
    spectroReadout: 'SPEC: Porous Ice + Tar Pits',
    tidalReadout: 'ORBIT: Titan 4:3 Tug',
    thermalReadout: 'HEAT: Cold Fluffy Sponge',
  },
  {
    id: 'hyperion_tumble',
    moonId: 'hyperion',
    correctBin: 'chaotic_tumble',
    shortLabel: 'Wild Tumble',
    observation: 'Spin axis flips unpredictably every single orbit.',
    spectroReadout: 'SPEC: Dusty Honeycomb',
    tidalReadout: 'ORBIT: Chaotic Spin-Orbit',
    thermalReadout: 'HEAT: Uneven Sun Flips',
  },
  {
    id: 'hyperion_pits',
    moonId: 'hyperion',
    correctBin: 'chaotic_tumble',
    shortLabel: 'Deep Honeycomb',
    observation: 'Meteorites punch deep holes instead of blasting rock out.',
    spectroReadout: 'SPEC: Low-Density Rubble',
    tidalReadout: 'ORBIT: Lumpy Gravity Pull',
    thermalReadout: 'HEAT: Shadowed Crater Pits',
  },
];

export const DETECTIVE_TOOLS: DetectiveTool[] = [
  {
    id: 'spectroscopy',
    name: 'Spectroscopy Scanner',
    shortName: 'Spectro Scanner',
    unlockSorts: 3,
    icon: '🔬',
    realWorldSummary:
      'Real spacecraft like Cassini split reflected starlight into a rainbow barcode to tell dark carbon dust apart from pure frozen water ice—without ever touching the moon!',
    inGameEffect:
      'Incoming specimens now display a live SPEC chemical readout tag.',
    vocabTerm: 'Spectroscopy',
    vocabDefinition:
      'Reading the colors of light bounced off a planet or moon to discover what materials and chemicals it is made of.',
  },
  {
    id: 'tidal_sensor',
    name: 'Gravity & Tidal Sensor',
    shortName: 'Tidal Sensor',
    unlockSorts: 6,
    icon: '🛰️',
    realWorldSummary:
      'Planetary scientists track tiny radio shifts from orbiting probes to measure how strongly Saturn and giant Titan pull, stretch, or wobble each moon.',
    inGameEffect:
      'Incoming specimens now display live ORBIT & gravity motion clues.',
    vocabTerm: 'Tidal Heating',
    vocabDefinition:
      'Warmth generated inside a moon when a giant planet’s gravity gently stretches and flexes it along an oval orbit.',
  },
  {
    id: 'thermal_imager',
    name: 'Thermal Infrared Imager',
    shortName: 'Thermal Imager',
    unlockSorts: 9,
    icon: '🌡️',
    realWorldSummary:
      'Infrared cameras map hot and cold spots across icy worlds—revealing sun-baked dark dust on Iapetus and warm subsurface oceans on Mimas.',
    inGameEffect:
      'Specimens now glow with a color-coded diagnostic halo matching their physical cause!',
    vocabTerm: 'Infrared Imaging',
    vocabDefinition:
      'A special camera that sees heat glow instead of visible light, helping astronomers measure temperatures in deep space.',
  },
];

export const GLOSSARY: VocabularyEntry[] = [
  {
    term: 'Thermal Ice Migration',
    plainDefinition:
      'Sunlight heats dark dusty ground so frozen ice turns to gas, drifts to the colder side, and refreezes—making Iapetus look half black and half white.',
    moonTag: 'Iapetus',
  },
  {
    term: 'Phoebe Dust Ring',
    plainDefinition:
      'A gigantic, faint dark dust ring around Saturn kicked up by impacts on outer moon Phoebe. Iapetus plows right through it like bugs on a windshield!',
    moonTag: 'Iapetus',
  },
  {
    term: 'Equatorial Ridge',
    plainDefinition:
      'A dramatic 20-kilometer-tall mountain range circling Iapetus’s middle, giving it the silhouette of a giant cosmic walnut.',
    moonTag: 'Iapetus',
  },
  {
    term: 'Subsurface Ocean',
    plainDefinition:
      'A hidden sea of liquid water underneath a thick frozen ice shell—found inside Mimas thanks to subtle orbital wobbles.',
    moonTag: 'Mimas',
  },
  {
    term: 'Tidal Heating',
    plainDefinition:
      'Internal warmth created when Saturn’s strong gravity stretches and squeezes a moon along a slightly oval orbit.',
    moonTag: 'Mimas',
  },
  {
    term: 'Spin-Orbit Resonance',
    plainDefinition:
      'A rhythmic gravitational tug from a neighbor moon (like giant Titan) that sends lumpy Hyperion into an unpredictable chaotic tumble.',
    moonTag: 'Hyperion',
  },
  {
    term: 'Porosity (Sponge Density)',
    plainDefinition:
      'How much empty space sits inside a body. Hyperion is over 40% empty pockets, so impacts punch deep honeycomb craters instead of throwing debris far.',
    moonTag: 'Hyperion',
  },
  {
    term: 'Spectroscopy',
    plainDefinition:
      'Analyzing the rainbow light reflected by a moon so scientists can identify ice, rock, and dust from millions of kilometers away.',
    moonTag: 'Detective Tool',
  },
];

export const DETECTIVE_RANKS: DetectiveRank[] = [
  { title: 'Junior Stargazer', minScore: 0 },
  { title: 'Ring Sleuth', minScore: 400 },
  { title: 'Moon Detective', minScore: 1000 },
  { title: 'Cassini Curator', minScore: 2000 },
  { title: 'Master Oddities Curator', minScore: 3400 },
];

export function getRankForScore(score: number): DetectiveRank {
  let current = DETECTIVE_RANKS[0];
  for (const r of DETECTIVE_RANKS) {
    if (score >= r.minScore) current = r;
  }
  return current;
}

export function getBinById(binId: BinId): BinConfig {
  return BINS.find((b) => b.id === binId) ?? BINS[0];
}
