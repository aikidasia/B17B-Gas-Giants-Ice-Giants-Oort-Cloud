import { ConceptCard, MoleculeId, MoleculeSpec, WorldSpec } from '../types';

export const MOLECULES: Record<MoleculeId, MoleculeSpec> = {
  water: {
    id: 'water',
    name: 'Water',
    formula: 'H2O',
    shortName: 'Water',
    color: '#38bdf8',
    minTempK: 220,
    maxTempK: 460,
    minLogP: -3, // 0.001 bar
    maxLogP: 3,  // 1000 bar
    tripleX: 0.22,
    tripleY: 0.26,
    criticalX: 0.85,
    criticalY: 0.78,
    meltTilt: -0.05,
    kidSummary: 'Earth\'s classic rain! Turns from water vapor (gas) into liquid droplets around 288 K and 1 bar.'
  },
  co2: {
    id: 'co2',
    name: 'Carbon Dioxide',
    formula: 'CO2',
    shortName: 'CO2',
    color: '#fb923c',
    minTempK: 110,
    maxTempK: 340,
    minLogP: -3, // 0.001 bar
    maxLogP: 2.5, // ~316 bar
    tripleX: 0.46,
    tripleY: 0.67,
    criticalX: 0.84,
    criticalY: 0.88,
    meltTilt: 0.08,
    kidSummary: 'On thin-air Mars, CO2 skips the liquid phase completely and freezes straight from gas into "dry ice" snow!'
  },
  sulfuric_acid: {
    id: 'sulfuric_acid',
    name: 'Sulfuric Acid',
    formula: 'H2SO4',
    shortName: 'Acid',
    color: '#facc15',
    minTempK: 240,
    maxTempK: 540,
    minLogP: -2,
    maxLogP: 2.5,
    tripleX: 0.16,
    tripleY: 0.22,
    criticalX: 0.85,
    criticalY: 0.82,
    meltTilt: 0.07,
    kidSummary: 'Forms thick corrosive clouds high above Venus, then evaporates into scorching gas before touching the ground.'
  },
  methane: {
    id: 'methane',
    name: 'Methane',
    formula: 'CH4',
    shortName: 'Methane',
    color: '#f59e0b',
    minTempK: 60,
    maxTempK: 220,
    minLogP: -2,
    maxLogP: 2.5,
    tripleX: 0.22,
    tripleY: 0.28,
    criticalX: 0.78,
    criticalY: 0.79,
    meltTilt: 0.07,
    kidSummary: 'At freezing outer-Solar-System temperatures (around 94 K), methane behaves like water—forming clouds, rain, and lakes!'
  },
  ammonia: {
    id: 'ammonia',
    name: 'Ammonia',
    formula: 'NH3',
    shortName: 'Ammonia',
    color: '#c084fc',
    minTempK: 150,
    maxTempK: 440,
    minLogP: -2,
    maxLogP: 3,
    tripleX: 0.21,
    tripleY: 0.25,
    criticalX: 0.82,
    criticalY: 0.76,
    meltTilt: 0.07,
    kidSummary: 'Swirls through gas giant storms on Jupiter and Saturn, freezing with water into giant slushy "mushballs".'
  },
  liquid_carbon: {
    id: 'liquid_carbon',
    name: 'Liquid Carbon',
    formula: 'C',
    shortName: 'Carbon',
    color: '#22d3ee',
    minTempK: 1500,
    maxTempK: 6500,
    minLogP: 3,  // 1,000 bar
    maxLogP: 7,  // 10,000,000 bar (1 TPa)
    tripleX: 0.42,
    tripleY: 0.35,
    criticalX: 0.86,
    criticalY: 0.78,
    meltTilt: 0.12,
    kidSummary: 'Under crushing ice-giant pressures millions of times Earth\'s air, carbon squeezes into liquid drops and solid diamond hail!'
  }
};

export const MOLECULE_ORDER: MoleculeId[] = [
  'water',
  'co2',
  'sulfuric_acid',
  'methane',
  'ammonia',
  'liquid_carbon'
];

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  phase_diagram: {
    id: 'phase_diagram',
    badge: 'METEOROLOGY BASICS',
    title: 'Reading a Phase Diagram',
    body: 'A phase diagram is a weather map for molecules! It shows whether a substance is a Solid (ice), Liquid (rain), or Gas (vapor) at any Temperature (left-to-right) and Pressure (bottom-to-top).',
    vocab: 'Condensation: When gas cools or gets squeezed into liquid droplets (rain) or solid crystals (snow). Watch the glowing target ring on the boundary curve!',
    expression: 1
  },
  mars_sublimation: {
    id: 'mars_sublimation',
    badge: 'RED PLANET ALERT',
    title: 'Sublimation & Pressure Spikes',
    body: 'Mars has super-thin air—less than 1% of Earth\'s pressure! Because pressure is below CO2\'s triple point, carbon dioxide skips the liquid phase and freezes directly from gas into dry-ice snow.',
    vocab: 'Sudden Pressure Spikes: Watch out! Storms and dust devils can jolt your pressure gauge mid-forecast. Quickly slide Pressure back into the green target zone!',
    expression: 2
  },
  venus_virga: {
    id: 'venus_virga',
    badge: 'EXTREME ATMOSPHERE',
    title: 'Sulfuric-Acid Virga & Super-Rotation',
    body: 'Venus\'s upper clouds zip around the planet in just 4 Earth days—60 times faster than the planet spins! High up, sulfuric acid condenses into rain, but the lower air is so hot it evaporates mid-fall.',
    vocab: 'Virga: Rain streaks that evaporate in hot air before ever touching the ground. Super-Rotation: An atmosphere spinning vastly faster than the planet below.',
    expression: 1
  },
  titan_methane: {
    id: 'titan_methane',
    badge: 'OUTER MOON DISCOVERY',
    title: 'Cryogenic Methane Monsoons',
    body: 'Saturn\'s largest moon, Titan, is -179°C—far too cold for liquid water (water ice there is as hard as rock!). Instead, methane takes water\'s role, forming clouds, monsoon downpours, and hydrocarbon lakes.',
    vocab: 'Cryogenic: Ultra-freezing temperatures where gases on Earth turn into liquids and solids.',
    expression: 1
  },
  jupiter_mushballs: {
    id: 'jupiter_mushballs',
    badge: 'GAS GIANT STORMS',
    title: 'Ammonia Mushballs on Jupiter',
    body: 'Deep inside Jupiter\'s giant thunderstorms, ammonia gas mixes with water ice like antifreeze, forming slushy hailstones coated in ice called "mushballs" that plummet deep into the atmosphere!',
    vocab: 'Mushball: A giant ammonia-water slush hailstone discovered by NASA\'s Juno spacecraft.',
    expression: 1
  },
  saturn_hex: {
    id: 'saturn_hex',
    badge: 'RINGED GIANT TELEMETRY',
    title: 'Saturn\'s Hexagonal Jet Stream',
    body: 'Saturn\'s north pole sports a giant six-sided jet stream wider than two Earths! High clouds rain ammonia crystals, while far deeper down, helium droplets separate and rain toward the core.',
    vocab: 'Jet Stream: A fast, narrow ribbon of wind high in a planet\'s atmosphere that steers storms.',
    expression: 1
  },
  uranus_ice: {
    id: 'uranus_ice',
    badge: 'ICE GIANT FORECAST',
    title: 'Sideways Seasons & Methane Clouds',
    body: 'Uranus rolls around the Sun tilted on its side at 98°! Its upper atmosphere freezes methane into bright cyan clouds, while crushing depths begin squeezing carbon into diamond crystals.',
    vocab: 'Ice Giant: A giant planet made mostly of heavier "icy" molecules like water, ammonia, and methane rather than just hydrogen.',
    expression: 1
  },
  neptune_diamonds: {
    id: 'neptune_diamonds',
    badge: 'DEEP MANTLE FINALE',
    title: 'Supersonic Winds & Diamond Hail',
    body: 'Neptune blasts the fastest winds in the Solar System—over 2,000 km/h (faster than sound!). Thousands of kilometers below the blue clouds, millions of bars of pressure crush carbon into falling liquid-carbon and solid diamond hail!',
    vocab: 'Supersonic Winds: Winds blowing faster than the speed of sound. Supercritical Fluid: Matter squeezed so hard it acts like both a gas and a liquid.',
    expression: 2
  }
};

export const GLOSSARY_ENTRIES: Array<{ term: string; def: string }> = [
  {
    term: 'Phase Diagram',
    def: 'A pressure-vs-temperature chart showing whether a molecule is a Solid, Liquid, Gas, or Supercritical Fluid.'
  },
  {
    term: 'Condensation',
    def: 'When a gas cools or gets compressed across a phase boundary into liquid droplets (rain) or solid crystals (snow/hail).'
  },
  {
    term: 'Triple Point',
    def: 'The exact temperature and pressure where a molecule can exist as solid, liquid, and gas all at once.'
  },
  {
    term: 'Sublimation / Deposition',
    def: 'Jumping straight between solid and gas without ever melting into a liquid—like CO2 dry-ice snow on Mars!'
  },
  {
    term: 'Virga',
    def: 'Streaks of rain that evaporate in hot, dry air before reaching the planet\'s surface (common with sulfuric acid on Venus).'
  },
  {
    term: 'Super-Rotation',
    def: 'When a planet\'s atmosphere whips around much faster than the solid ground spins beneath it.'
  },
  {
    term: 'Ammonia Mushballs',
    def: 'Slushy ammonia-and-water hailstones that form inside Jupiter\'s massive thunderheads.'
  },
  {
    term: 'Supersonic Winds & Diamond Hail',
    def: 'Winds faster than sound in Neptune\'s upper clouds, and extreme deep pressures that crush carbon into sparkling diamond rain.'
  }
];

export const WORLDS: WorldSpec[] = [
  {
    id: 'earth',
    name: 'EARTH',
    subtitle: 'WORLD 1 • BLUE MARBLE',
    spriteKey: 'planet_earth',
    spriteScale: 1.0,
    accentColor: '#38bdf8',
    radarTint: 0x38bdf8,
    moleculeId: 'water',
    targetTempPct: 28,  // ~287 K (14°C) near liquid/gas boundary
    targetPressPct: 50, // 1.0 bar (logP = 0)
    tolerancePct: 11,
    startTempPct: 74,
    startPressPct: 22,
    cloudPressLabel: '1.0 bar',
    cloudTempLabel: '288 K (15°C)',
    phenomenon: 'Liquid water rainstorms & swirling cyclones',
    hostClue: 'Warm oceans evaporate water vapor into cool sky layers. Pick Water (H2O) and tune Pressure to 1 bar & Temp to 288 K!',
    tickerLine: 'EARTH WEATHER ALERT • CUMULONIMBUS RAINBANDS FORMING AT 1.0 BAR, 288 K • WATER CONDENSATION ACTIVE',
    successFact: 'Spot on! At 1 bar and ~288 K, Earth sits right in Water\'s sweet spot so clouds condense into life-giving liquid rain.',
    deadlineSec: 55,
    spikeCount: 0,
    weatherEffect: 'water_rain',
    conceptCardId: 'phase_diagram'
  },
  {
    id: 'mars',
    name: 'MARS',
    subtitle: 'WORLD 2 • RED PLANET',
    spriteKey: 'planet_mars',
    spriteScale: 1.0,
    accentColor: '#fb923c',
    radarTint: 0xfb923c,
    moleculeId: 'co2',
    targetTempPct: 17,  // ~149 K (-124°C)
    targetPressPct: 15, // ~0.006 bar (below CO2 triple point!)
    tolerancePct: 10.5,
    startTempPct: 68,
    startPressPct: 72,
    cloudPressLabel: '0.006 bar',
    cloudTempLabel: '148 K (-125°C)',
    phenomenon: 'CO2 dry-ice snow & towering dust devils',
    hostClue: 'Mars has ultra-thin air and freezing polar nights! Match Carbon Dioxide (CO2) and dial into the low-pressure dry-ice snow zone.',
    tickerLine: 'MARS DUST DEVIL WATCH • ULTRA-THIN 0.006 BAR AIR • POLAR CO2 FREEZING DIRECTLY INTO DRY-ICE SNOW!',
    successFact: 'Great forecast! Because Mars\'s air pressure is below CO2\'s triple point, gas freezes directly into dry-ice snow without becoming liquid!',
    deadlineSec: 46,
    spikeCount: 1,
    weatherEffect: 'dust_dryice',
    conceptCardId: 'mars_sublimation'
  },
  {
    id: 'venus',
    name: 'VENUS',
    subtitle: 'WORLD 3 • CLOUD OVEN',
    spriteKey: 'planet_venus',
    spriteScale: 1.0,
    accentColor: '#facc15',
    radarTint: 0xfacc15,
    moleculeId: 'sulfuric_acid',
    targetTempPct: 30,  // ~330 K cloud deck
    targetPressPct: 46, // ~1.2 bar cloud deck
    tolerancePct: 10,
    startTempPct: 82,
    startPressPct: 80,
    cloudPressLabel: '1.2 bar (Clouds)',
    cloudTempLabel: '330 K (57°C)',
    phenomenon: 'Sulfuric-acid virga & 4-day super-rotation',
    hostClue: 'Yellow super-rotating clouds whip around Venus! Select Sulfuric Acid (H2SO4) and lock onto the upper cloud deck where virga forms.',
    tickerLine: 'VENUS SUPER-ROTATION ADVISORY • SULFURIC ACID DROPLETS EVAPORATING INTO HOT VIRGA 25 KM ABOVE GROUND!',
    successFact: 'Bullseye! Venus\'s sulfuric-acid rain evaporates in the blistering lower air—a wild planetary example of virga!',
    deadlineSec: 44,
    spikeCount: 1,
    weatherEffect: 'acid_virga',
    conceptCardId: 'venus_virga'
  },
  {
    id: 'titan',
    name: 'TITAN',
    subtitle: 'WORLD 4 • SATURN\'S MOON',
    spriteKey: 'planet_titan',
    spriteScale: 1.0,
    accentColor: '#f59e0b',
    radarTint: 0xf59e0b,
    moleculeId: 'methane',
    targetTempPct: 21,  // ~94 K (-179°C)
    targetPressPct: 48, // ~1.5 bar
    tolerancePct: 10,
    startTempPct: 76,
    startPressPct: 18,
    cloudPressLabel: '1.5 bar',
    cloudTempLabel: '94 K (-179°C)',
    phenomenon: 'Freezing methane monsoons & orange haze',
    hostClue: 'Dense orange haze at -179°C! Water is frozen solid like rock here—match Methane (CH4) and tune to Titan\'s cryogenic monsoon zone.',
    tickerLine: 'TITAN MONSOON BULLETIN • SLOW-FALLING METHANE RAINDROPS FILLING POLAR HYDROCARBON SEAS AT 94 K!',
    successFact: 'Awesome! Titan is the only other world in our Solar System with liquid rainstorms and lakes—all made of freezing liquid methane!',
    deadlineSec: 42,
    spikeCount: 1,
    weatherEffect: 'methane_monsoon',
    conceptCardId: 'titan_methane'
  },
  {
    id: 'jupiter',
    name: 'JUPITER',
    subtitle: 'WORLD 5 • STORM KING',
    spriteKey: 'planet_jupiter',
    spriteScale: 1.0,
    accentColor: '#fb7185',
    radarTint: 0xfb7185,
    moleculeId: 'ammonia',
    targetTempPct: 33,  // ~240 K
    targetPressPct: 54, // ~5 bar
    tolerancePct: 9.5,
    startTempPct: 78,
    startPressPct: 20,
    cloudPressLabel: '5.0 bar',
    cloudTempLabel: '240 K (-33°C)',
    phenomenon: 'Ammonia mushballs & mega-lightning storms',
    hostClue: 'Colossal thunderheads swirl across Jupiter\'s belts! Select Ammonia (NH3) and calibrate for the 5-bar slushy mushball layer.',
    tickerLine: 'JUPITER STORM DESK • SHALLOW LIGHTNING TRIGGERING GIANT AMMONIA MUSHBALLS INSIDE EQUATORIAL BELTS!',
    successFact: 'Broadcast nailed! Ammonia acts like antifreeze in Jupiter\'s clouds, creating softball-sized slushy mushballs!',
    deadlineSec: 40,
    spikeCount: 2,
    weatherEffect: 'ammonia_mushball',
    conceptCardId: 'jupiter_mushballs'
  },
  {
    id: 'saturn',
    name: 'SATURN',
    subtitle: 'WORLD 6 • RINGED GIANT',
    spriteKey: 'planet_saturn',
    spriteScale: 1.18,
    accentColor: '#fde047',
    radarTint: 0xfde047,
    moleculeId: 'ammonia',
    targetTempPct: 28,  // ~225 K
    targetPressPct: 50, // ~3.5 bar
    tolerancePct: 9.5,
    startTempPct: 72,
    startPressPct: 82,
    cloudPressLabel: '3.5 bar',
    cloudTempLabel: '225 K (-48°C)',
    phenomenon: 'Ammonia ice storms & hexagonal jet stream',
    hostClue: 'A giant 6-sided jet stream spins at Saturn\'s pole! Lock in Ammonia (NH3) and tune to Saturn\'s chilly 3.5-bar storm deck.',
    tickerLine: 'SATURN POLAR RADAR • HEXAGONAL JET STREAM AT 320 KM/H • AMMONIA CLOUD DECK ACTIVE WITH DEEP HELIUM RAIN',
    successFact: 'Stellar work! Saturn\'s pale golden bands are topped by ammonia ice clouds, with exotic helium rain far deeper inside.',
    deadlineSec: 39,
    spikeCount: 2,
    weatherEffect: 'helium_hex',
    conceptCardId: 'saturn_hex'
  },
  {
    id: 'uranus',
    name: 'URANUS',
    subtitle: 'WORLD 7 • TILTED ICE GIANT',
    spriteKey: 'planet_uranus',
    spriteScale: 1.12,
    accentColor: '#2dd4bf',
    radarTint: 0x2dd4bf,
    moleculeId: 'methane',
    targetTempPct: 35,  // ~115 K
    targetPressPct: 68, // ~12 bar
    tolerancePct: 9.5,
    startTempPct: 80,
    startPressPct: 24,
    cloudPressLabel: '12 bar',
    cloudTempLabel: '115 K (-158°C)',
    phenomenon: 'Cyan methane clouds & deep diamond hail',
    hostClue: 'Uranus\'s turquoise glow comes from methane absorbing red sunlight! Pick Methane (CH4) and dial up the high-pressure 12-bar cloud zone.',
    tickerLine: 'URANUS ICE GIANT WATCH • 98-DEGREE SIDEWAYS TILT DRIVING HIGH-PRESSURE CYAN METHANE STORMS!',
    successFact: 'Spot-on forecast! Methane gives Uranus its serene cyan hue, while deeper down extreme pressure starts squeezing out diamond hail.',
    deadlineSec: 38,
    spikeCount: 2,
    weatherEffect: 'uranus_diamond',
    conceptCardId: 'uranus_ice'
  },
  {
    id: 'neptune',
    name: 'NEPTUNE',
    subtitle: 'WORLD 8 • SUPERSONIC FINALE',
    spriteKey: 'planet_neptune',
    spriteScale: 1.0,
    accentColor: '#60a5fa',
    radarTint: 0x60a5fa,
    moleculeId: 'liquid_carbon',
    targetTempPct: 58,  // ~4400 K deep mantle
    targetPressPct: 72, // ~1,000,000+ bar!
    tolerancePct: 9,
    startTempPct: 22,
    startPressPct: 22,
    cloudPressLabel: '1.2M bar (Deep)',
    cloudTempLabel: '4,400 K (Mantle)',
    phenomenon: 'Supersonic winds & carbon-diamond hail!',
    hostClue: 'Final broadcast! Dive into Neptune\'s crushing mantle where winds exceed Mach 1. Select Liquid Carbon (C) and lock onto the diamond-hail zone!',
    tickerLine: 'NEPTUNE FINALE • 2,100 KM/H SUPERSONIC WINDS ABOVE • CRUSHING CARBON-DIAMOND HAILSTORM DEEP BELOW!',
    successFact: 'MAGNIFICENT! Deep inside Neptune, millions of bars of pressure compress carbon into sparkling liquid drops and solid diamond hail!',
    deadlineSec: 40,
    spikeCount: 2,
    weatherEffect: 'neptune_supersonic',
    conceptCardId: 'neptune_diamonds'
  }
];

export function sliderToTempK(mol: MoleculeSpec, pct: number): number {
  const t = Math.max(0, Math.min(100, pct)) / 100;
  return Math.round(mol.minTempK + t * (mol.maxTempK - mol.minTempK));
}

export function sliderToPressBar(mol: MoleculeSpec, pct: number): number {
  const p = Math.max(0, Math.min(100, pct)) / 100;
  const logP = mol.minLogP + p * (mol.maxLogP - mol.minLogP);
  return Math.pow(10, logP);
}

export function formatPressure(bar: number): string {
  if (bar >= 1_000_000) return `${(bar / 1_000_000).toFixed(1)}M bar`;
  if (bar >= 1_000) return `${(bar / 1_000).toFixed(1)}k bar`;
  if (bar >= 10) return `${bar.toFixed(0)} bar`;
  if (bar >= 0.1) return `${bar.toFixed(1)} bar`;
  if (bar >= 0.01) return `${bar.toFixed(2)} bar`;
  return `${bar.toFixed(3)} bar`;
}

export function formatTemp(kelvin: number): string {
  const c = Math.round(kelvin - 273.15);
  return `${kelvin} K (${c >= 0 ? '+' : ''}${c}°C)`;
}
