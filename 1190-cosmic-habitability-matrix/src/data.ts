import type {
  BreakthroughDef,
  ConceptDef,
  ProbeConfig,
  TutorialStep,
  WorldConfig,
  WorldId,
} from './types';

export const WORLD_ORDER: WorldId[] = [
  'mars',
  'europa',
  'enceladus',
  'titan',
  'venus',
];

export const WORLDS: Record<WorldId, WorldConfig> = {
  mars: {
    id: 'mars',
    name: 'Mars',
    subtitle: 'Red Desert & Subsurface Brines',
    spritePath: 'assets/sprites/mars.png',
    accessDifficulty: 'Easy',
    transitYears: 1,
    hazardChance: 0.16,
    hazardName: 'Global Dust Storm',
    hazardDesc: 'Fine Martian dust blankets solar panels and stalls surface instruments.',
    trueScores: { solvent: 60, chnops: 74, energy: 66 },
    initialEstimates: { solvent: 42, chnops: 48, energy: 50 },
    solventNote: 'Ancient riverbeds + salty underground brines & polar ice.',
    chnopsNote: 'All CHNOPS elements found in rocks & simple organic molecules.',
    energyNote: 'Sunlight at surface + chemical mineral reactions underground.',
    pros: ['Fast 1-year travel time', 'Proven rover & lander tech', 'Ancient lakebeds preserved'],
    cons: ['Thin freezing atmosphere', 'Harsh UV radiation on surface', 'Liquid water mostly buried'],
    accentColor: '#f97316',
  },
  europa: {
    id: 'europa',
    name: 'Europa',
    subtitle: 'Jupiter’s Global Ocean Moon',
    spritePath: 'assets/sprites/europa.png',
    accessDifficulty: 'Hard',
    transitYears: 3,
    hazardChance: 0.28,
    hazardName: 'Jupiter Radiation Spike',
    hazardDesc: 'Intense radiation belts around Jupiter scramble unshielded probe electronics.',
    trueScores: { solvent: 96, chnops: 78, energy: 88 },
    initialEstimates: { solvent: 65, chnops: 40, energy: 48 },
    solventNote: 'Global salty liquid water ocean—twice Earth’s ocean volume!',
    chnopsNote: 'Comet impacts & ocean-rock chemistry supply key organic ingredients.',
    energyNote: 'Jupiter’s gravity flexes Europa (tidal heating) powering seafloor vents.',
    pros: ['Huge salty liquid ocean', 'Strong tidal heating energy', 'Ocean touches rocky seafloor'],
    cons: ['Intense Jupiter radiation', 'Thick 15–25 km ice shell', 'Long 3-year journey'],
    accentColor: '#38bdf8',
  },
  enceladus: {
    id: 'enceladus',
    name: 'Enceladus',
    subtitle: 'Saturn’s Geyser-Plume Moon',
    spritePath: 'assets/sprites/enceladus.png',
    accessDifficulty: 'Medium',
    transitYears: 3,
    hazardChance: 0.14,
    hazardName: 'Cryo-Geyser Surge',
    hazardDesc: 'High-speed ice crystals from tiger-stripe vents buffet low-altitude orbiters.',
    trueScores: { solvent: 94, chnops: 92, energy: 94 },
    initialEstimates: { solvent: 62, chnops: 52, energy: 54 },
    solventNote: 'Warm salty subsurface ocean spraying directly into space!',
    chnopsNote: 'Complex organics, hydrogen & phosphorus detected in plumes.',
    energyNote: 'Confirmed hydrothermal vents mixing hot rock with ocean water.',
    pros: ['Free ocean samples via plumes!', 'Confirmed hydrothermal energy', 'Low radiation environment'],
    cons: ['Distant 3-year Saturn trip', 'Small moon with weak gravity', 'Very dim sunlight (-200°C surface)'],
    accentColor: '#67e8f9',
  },
  titan: {
    id: 'titan',
    name: 'Titan',
    subtitle: 'Golden Haze & Methane Lakes',
    spritePath: 'assets/sprites/titan.png',
    accessDifficulty: 'Hard',
    transitYears: 4,
    hazardChance: 0.18,
    hazardName: 'Cryogenic Methane Squall',
    hazardDesc: 'Dense icy hydrocarbon winds and haze disrupt optical comms and sensors.',
    trueScores: { solvent: 76, chnops: 97, energy: 64 },
    initialEstimates: { solvent: 46, chnops: 60, energy: 38 },
    solventNote: 'Liquid methane/ethane lakes on surface + deep water ocean below.',
    chnopsNote: 'Richest organic chemistry lab in the Solar System!',
    energyNote: 'Dim sunlight drives atmospheric chemistry; chemical gradients at surface.',
    pros: ['Abundant organic molecules', 'Thick protective atmosphere', 'Two liquid solvents (methane & water)'],
    cons: ['Longest 4-year transit', 'Extreme cold (-179°C)', 'Very low solar energy'],
    accentColor: '#fbbf24',
  },
  venus: {
    id: 'venus',
    name: 'Venus Clouds',
    subtitle: 'Temperate 50 km Cloud Deck',
    spritePath: 'assets/sprites/venus.png',
    accessDifficulty: 'Medium',
    transitYears: 1,
    hazardChance: 0.24,
    hazardName: 'Sulfuric Acid Turbulence',
    hazardDesc: 'Corrosive 300 km/h cloud gusts wear down balloon envelopes and sensors.',
    trueScores: { solvent: 42, chnops: 56, energy: 82 },
    initialEstimates: { solvent: 28, chnops: 34, energy: 58 },
    solventNote: 'Acidic droplets at 50 km altitude—Earth-like temperature, very low water.',
    chnopsNote: 'Carbon, sulfur & nitrogen present, but harsh acid breaks fragile molecules.',
    energyNote: 'Abundant sunlight and active chemical gradients in cloud layers.',
    pros: ['Fast 1-year travel time', 'Earth-like temp & pressure at 50 km', 'Strong solar energy'],
    cons: ['Concentrated sulfuric acid clouds', 'Crushing 465°C surface below', 'Very scarce liquid water'],
    accentColor: '#fde047',
  },
};

export const PROBES: ProbeConfig[] = [
  {
    id: 'orbiter',
    name: 'Recon Orbiter',
    cost: 150,
    repRequired: 0,
    confidencePerYear: 18,
    solventBoost: 1.0,
    chnopsBoost: 0.9,
    energyBoost: 0.9,
    bonusWorlds: ['mars', 'venus'],
    shortTag: 'Fast Survey',
    description: 'Maps terrain, ice shells, and atmospheric chemistry from orbit.',
  },
  {
    id: 'lander',
    name: 'Surface Lander',
    venusName: 'Cloud Aerobot Balloon',
    cost: 220,
    repRequired: 0,
    confidencePerYear: 24,
    solventBoost: 1.15,
    chnopsBoost: 1.1,
    energyBoost: 1.0,
    bonusWorlds: ['mars', 'venus', 'titan'],
    shortTag: 'Direct Sample',
    description: 'Samples surface soil or floats in Venus clouds to test local habitability.',
  },
  {
    id: 'spectrometer',
    name: 'Mass Spectrometer',
    cost: 260,
    repRequired: 0,
    confidencePerYear: 26,
    solventBoost: 1.0,
    chnopsBoost: 1.4,
    energyBoost: 1.0,
    bonusWorlds: ['enceladus', 'titan'],
    shortTag: 'CHNOPS Hunter',
    description: 'Weighs molecules in plumes or air to spot complex CHNOPS organics.',
    unlockConcept: 'spectroscopy',
  },
  {
    id: 'radar',
    name: 'Ice-Penetrating Radar',
    cost: 320,
    repRequired: 30,
    confidencePerYear: 30,
    solventBoost: 1.45,
    chnopsBoost: 0.95,
    energyBoost: 1.35,
    bonusWorlds: ['europa', 'enceladus', 'mars'],
    shortTag: 'Ocean Mapper',
    description: 'Sends radio waves through miles of ice to measure oceans & tidal heat.',
    unlockConcept: 'ice_radar',
  },
  {
    id: 'rtg_lab',
    name: 'Shielded RTG Lab',
    cost: 380,
    repRequired: 45,
    confidencePerYear: 32,
    solventBoost: 1.2,
    chnopsBoost: 1.25,
    energyBoost: 1.3,
    bonusWorlds: ['europa', 'titan', 'mars'],
    hazardImmune: true,
    shortTag: 'Hazard-Proof',
    description: 'Nuclear-powered, radiation-hardened lab that keeps working through storms & radiation.',
    unlockConcept: 'radiation_shielding',
  },
  {
    id: 'cryo_sub',
    name: 'Cryo-Submersible',
    cost: 480,
    repRequired: 70,
    confidencePerYear: 42,
    solventBoost: 1.5,
    chnopsBoost: 1.5,
    energyBoost: 1.5,
    bonusWorlds: ['europa', 'enceladus', 'titan'],
    hazardImmune: true,
    shortTag: 'Definitive Life Search',
    description: 'Deep drill & ocean explorer built to search directly for microbial life signs.',
    unlockConcept: 'extremophiles',
  },
];

export const PROBE_BY_ID: Record<ProbeConfig['id'], ProbeConfig> = PROBES.reduce(
  (acc, p) => {
    acc[p.id] = p;
    return acc;
  },
  {} as Record<ProbeConfig['id'], ProbeConfig>
);

export const BREAKTHROUGHS: BreakthroughDef[] = [
  {
    id: 'mars_brines',
    worldId: 'mars',
    title: 'Seasonal Subsurface Brines Mapped',
    summary: 'Radar and lander data confirm salty underground water pockets shielded from harsh UV rays.',
    minConfidence: 45,
    repReward: 14,
    scoreReward: 220,
    budgetBonus: 70,
  },
  {
    id: 'mars_biosig',
    worldId: 'mars',
    title: 'Ancient Lakebed Organic Archive',
    summary: 'Deep core samples reveal preserved complex carbon chains in 3.5-billion-year-old mudstones.',
    minConfidence: 85,
    repReward: 20,
    scoreReward: 380,
    budgetBonus: 110,
  },
  {
    id: 'europa_ocean',
    worldId: 'europa',
    title: 'Global Salty Ocean Profiled',
    summary: 'Magnetic and radar sweeps confirm a 100 km deep salty ocean flexing under Europa’s ice.',
    minConfidence: 45,
    repReward: 18,
    scoreReward: 300,
    budgetBonus: 90,
  },
  {
    id: 'europa_vents',
    worldId: 'europa',
    title: 'Seafloor Hydrothermal Plume Confirmed',
    summary: 'Tidal heating drives warm mineral chimneys on Europa’s ocean floor—an ideal energy gradient!',
    minConfidence: 85,
    repReward: 26,
    scoreReward: 520,
    budgetBonus: 150,
  },
  {
    id: 'enceladus_plume',
    worldId: 'enceladus',
    title: 'Phosphorus & Complex Organics in Plumes',
    summary: 'Flying through Enceladus’s south-pole geysers detects all six CHNOPS life elements!',
    minConfidence: 45,
    repReward: 20,
    scoreReward: 340,
    budgetBonus: 100,
  },
  {
    id: 'enceladus_vents',
    worldId: 'enceladus',
    title: 'Active Alkaline Hydrothermal Vents',
    summary: 'Molecular hydrogen and silica nanoparticles prove warm, life-friendly seafloor vents right now.',
    minConfidence: 85,
    repReward: 28,
    scoreReward: 540,
    budgetBonus: 160,
  },
  {
    id: 'titan_chemistry',
    worldId: 'titan',
    title: 'Prebiotic Haze & Methane Cycle Mapped',
    summary: 'Mass spectrometry uncovers nitrogen-rich organic building blocks raining into Titan’s seas.',
    minConfidence: 45,
    repReward: 18,
    scoreReward: 310,
    budgetBonus: 95,
  },
  {
    id: 'titan_cell',
    worldId: 'titan',
    title: 'Exotic Cryo-Membrane Chemistry Found',
    summary: 'Scientists discover molecules that could form cell-like bubbles even in -179°C liquid methane!',
    minConfidence: 85,
    repReward: 24,
    scoreReward: 460,
    budgetBonus: 140,
  },
  {
    id: 'venus_clouds',
    worldId: 'venus',
    title: 'Temperate Cloud Deck Surveyed',
    summary: 'Aerobot balloons confirm Earth-like 25°C temperatures and 1-bar pressure 50 km above Venus.',
    minConfidence: 45,
    repReward: 14,
    scoreReward: 230,
    budgetBonus: 75,
  },
  {
    id: 'venus_redox',
    worldId: 'venus',
    title: 'Cloud-Layer Chemical Energy Gradient',
    summary: 'Sunlight and sulfur-iron chemistry create usable energy niches inside Venus’s upper haze.',
    minConfidence: 85,
    repReward: 18,
    scoreReward: 340,
    budgetBonus: 100,
  },
];

export const CONCEPTS: Record<ConceptDef['id'], ConceptDef> = {
  solvent: {
    id: 'solvent',
    term: 'Liquid Solvent',
    plainDefinition:
      'A liquid—usually water—that dissolves nutrients and lets molecules bump together to build living cells.',
    whyItMatters:
      'Without a liquid medium, chemistry happens too slowly for life. Europa and Enceladus have huge liquid water oceans, while Titan even has liquid methane lakes!',
    realWorldExample:
      'Earth life uses liquid water inside every cell, which is why NASA’s classic motto is "Follow the Water."',
  },
  chnops: {
    id: 'chnops',
    term: 'CHNOPS Organic Chemistry',
    plainDefinition:
      'The six superstar chemical elements of life: Carbon, Hydrogen, Nitrogen, Oxygen, Phosphorus, and Sulfur.',
    whyItMatters:
      'These six elements snap together to form DNA, proteins, and cell walls. Finding all six—especially Phosphorus—is a huge astrobiology milestone!',
    realWorldExample:
      'The Cassini spacecraft detected Carbon, Hydrogen, Nitrogen, Oxygen, and Phosphorus inside Enceladus’s icy plumes.',
  },
  energy_gradient: {
    id: 'energy_gradient',
    term: 'Energy Gradients',
    plainDefinition:
      'A difference in energy (like hot vs. cold water, or sunlight vs. chemical reactions) that microbes can tap to stay alive.',
    whyItMatters:
      'Even with water and organics, life needs a power source! Deep ocean worlds without sunlight rely on chemical energy from seafloor hydrothermal vents.',
    realWorldExample:
      'Deep-sea microbes on Earth thrive near pitch-black volcanic vents using chemical energy instead of sunlight.',
  },
  transit_window: {
    id: 'transit_window',
    term: 'Orbital Transit Time',
    plainDefinition:
      'How many years a spacecraft takes to coast from Earth to another planet or moon along a fuel-saving curved orbit.',
    whyItMatters:
      'Mars and Venus are only ~1 year away, so you get fast results. Jupiter (3 yrs) and Saturn (3–4 yrs) require long-term planning in a 20-year budget!',
    realWorldExample:
      'NASA’s Europa Clipper takes over 5 years using gravity assists to reach Jupiter’s icy moon.',
  },
  spectroscopy: {
    id: 'spectroscopy',
    term: 'Mass Spectrometry',
    plainDefinition:
      'A scientific "molecular scale" that weighs tiny particles of gas or ice to identify the exact chemicals inside.',
    whyItMatters:
      'It lets a probe fly through Enceladus’s geysers or sniff Titan’s haze and immediately spot CHNOPS organic building blocks without even landing.',
    realWorldExample:
      'Mass spectrometers on the Curiosity rover and Cassini orbiter discovered organic molecules on Mars and Enceladus.',
  },
  peer_review: {
    id: 'peer_review',
    term: 'Peer-Reviewed Breakthrough',
    plainDefinition:
      'Before announcing a big discovery, other independent scientists double-check the data to be sure it is solid.',
    whyItMatters:
      'Publishing verified breakthroughs earns public trust and Agency Reputation, unlocking bigger budgets and next-generation deep-space probes!',
    realWorldExample:
      'Astrobiology teams publish findings in journals like Nature and Science before funding agencies approve flagship missions.',
  },
  radiation_shielding: {
    id: 'radiation_shielding',
    term: 'Radiation Shielding & RTGs',
    plainDefinition:
      'Thick metal vaults protect electronics from high-energy space particles, while Radioisotope Thermoelectric Generators (RTGs) provide steady nuclear warmth and power.',
    whyItMatters:
      'Jupiter’s magnetic field traps fierce radiation around Europa, and sunlight at Saturn is 100× weaker than on Earth—so Shielded RTG Labs keep working!',
    realWorldExample:
      'Both the Curiosity/Perseverance Mars rovers and the Voyager probes run on reliable RTG nuclear batteries.',
  },
  ice_radar: {
    id: 'ice_radar',
    term: 'Ice-Penetrating Radar',
    plainDefinition:
      'A radio-wave scanner that bounces signals through miles of solid ice to reveal hidden liquid oceans underneath.',
    whyItMatters:
      'Europa’s crust is 15–25 km thick! Radar maps thin spots in the ice where warm ocean water rises close to the surface.',
    realWorldExample:
      'Scientists use ice-penetrating radar over Antarctica to map subglacial lakes—and the same tech flies on Europa Clipper.',
  },
  tidal_heating: {
    id: 'tidal_heating',
    term: 'Tidal Heating',
    plainDefinition:
      'Gravity from a giant planet (like Jupiter or Saturn) stretches and squeezes a moon’s interior, creating friction heat.',
    whyItMatters:
      'Even far from the Sun where space is freezing, tidal heating keeps Europa’s and Enceladus’s underground oceans warm and liquid!',
    realWorldExample:
      'Bend a metal paperclip back and forth and it gets warm—tidal heating warms entire icy moons the same way.',
  },
  extremophiles: {
    id: 'extremophiles',
    term: 'Extremophiles',
    plainDefinition:
      'Tough microscopic life forms that thrive in extreme heat, freezing ice, crushing ocean pressure, or strong acid.',
    whyItMatters:
      'Studying Earth’s extremophiles teaches astrobiologists where alien microbes could survive on Mars, Europa, Enceladus, Titan, or Venus clouds.',
    realWorldExample:
      'Microbes live inside boiling Yellowstone hot springs, Antarctic ice lakes, and deep ocean vents.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    kicker: 'Step 1 of 4 · Mission Briefing',
    title: 'Welcome, Chief Astrobiology Strategist!',
    body: 'You have 20 years and an annual space-agency budget to rank five Solar System worlds—Mars, Europa, Enceladus, Titan, and Venus Clouds—for their potential to host alien microbes.',
    tip: 'Click any of the 5 world cards in the Matrix to inspect its pros, cons, and deploy scientific probes.',
  },
  {
    kicker: 'Step 2 of 4 · The 3 Ingredients of Life',
    title: 'Follow Water, Chemistry & Energy',
    body: 'Every world is scored on three universal glowing meters: Liquid Solvent (Cyan), CHNOPS Organic Chemistry (Emerald), and Energy Gradients (Amber). Early scores are rough estimates—probes uncover the real numbers!',
    tip: 'Tap any meter name in the Matrix header or open the Glossary anytime for plain K-12 definitions.',
  },
  {
    kicker: 'Step 3 of 4 · Real-World Mission Flow',
    title: 'Propose → Transit → Data → Breakthroughs',
    body: 'Spend your annual budget to launch probes. Distant moons like Europa and Titan take 3–4 years of transit before collecting data. High data confidence unlocks Peer-Reviewed Breakthroughs!',
    tip: 'Publishing Breakthroughs boosts your Agency Reputation, which unlocks advanced probes (Ice Radar, Shielded RTG Lab, Cryo-Submersible) and increases your yearly budget.',
  },
  {
    kicker: 'Step 4 of 4 · Hazards & Strategy',
    title: 'Plan Around Access Difficulty & Hazards',
    body: 'Close worlds (Mars, Venus) give fast early Reputation, while outer ocean moons (Europa, Enceladus, Titan) hold the biggest discoveries. Watch out for dust storms, radiation spikes, and acid turbulence!',
    tip: 'You can repair damaged probes or launch hazard-proof Shielded RTG Labs once you reach 45 Reputation. Good luck, Strategist!',
  },
];
