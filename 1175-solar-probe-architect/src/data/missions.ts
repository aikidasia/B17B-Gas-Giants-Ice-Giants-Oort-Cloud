import { MissionBrief } from '../types';

export const MISSIONS: MissionBrief[] = [
  {
    id: 'm01_moon',
    index: 1,
    title: 'Lunar Reconnaissance',
    targetBody: 'Earth’s Moon',
    distanceAU: '1.0 AU',
    solarFactor: 1.0,
    maxMassKg: 350,
    requiredCommsTier: 1,
    requiredComponents: ['spectrometer'],
    hazards: [],
    introducesConcepts: [],
    briefSummary:
      'Design your first lunar orbiter! Map water ice locked inside shadowed craters at the Moon’s South Pole and beam the findings back to Earth.',
    engineeringTip:
      'Sunlight is full strength (100%). One Solar Array Wing, a Medium-Gain Antenna, and an Imaging Spectrometer will keep you light and powered!',
    realMissionName: 'Lunar Reconnaissance Orbiter (LRO)',
    realMissionSummary:
      'Launched in 2009, LRO has mapped the entire Moon in high detail and helped locate permanently shadowed polar ice for future Artemis astronauts.',
    planetVisual: {
      primary: '#cbd5e1',
      secondary: '#64748b',
      atmosphere: 'rgba(148, 163, 184, 0.16)',
      hazardFx: 'none',
    },
  },
  {
    id: 'm02_venus',
    index: 2,
    title: 'Venus Cloud-Piercer',
    targetBody: 'Venus',
    distanceAU: '0.72 AU',
    solarFactor: 1.6,
    maxMassKg: 420,
    requiredCommsTier: 1,
    requiredComponents: ['sar_radar', 'spectrometer'],
    hazards: ['thick_clouds'],
    introducesConcepts: ['sar_clouds'],
    briefSummary:
      'Venus hides its volcanoes beneath thick, opaque sulfuric-acid clouds. Build a radar-mapping orbiter that can peer straight through the cloud deck and sample its upper atmosphere.',
    engineeringTip:
      'Venus is closer to the Sun, so Solar Arrays generate 160% power! Don’t forget Synthetic-Aperture Radar (SAR) to pierce the clouds.',
    realMissionName: 'Magellan & VERITAS',
    realMissionSummary:
      'Magellan orbited Venus from 1990–1994 using Synthetic-Aperture Radar to pierce the clouds and map 98% of the planet’s volcanic terrain.',
    planetVisual: {
      primary: '#f59e0b',
      secondary: '#b45309',
      atmosphere: 'rgba(251, 191, 36, 0.35)',
      hazardFx: 'clouds',
    },
  },
  {
    id: 'm03_mercury',
    index: 3,
    title: 'Mercury Solar Scorcher',
    targetBody: 'Mercury',
    distanceAU: '0.39 AU',
    solarFactor: 2.5,
    maxMassKg: 450,
    requiredCommsTier: 1,
    requiredComponents: ['sunshield', 'magnetometer', 'spectrometer'],
    hazards: ['extreme_heat'],
    introducesConcepts: ['sunshield_heat'],
    briefSummary:
      'Brave blistering solar radiation at the innermost planet! Measure Mercury’s surprising magnetic field and map its giant iron-rich core without overheating.',
    engineeringTip:
      'Solar Arrays produce a huge 250% power here, so one panel is plenty—but a Ceramic Sunshield is mandatory to survive the heat!',
    realMissionName: 'MESSENGER & BepiColombo',
    realMissionSummary:
      'MESSENGER became the first probe to orbit Mercury, hiding behind a ceramic sunshield while discovering water ice in its polar craters.',
    planetVisual: {
      primary: '#94a3b8',
      secondary: '#475569',
      atmosphere: 'rgba(251, 146, 60, 0.35)',
      hazardFx: 'heat',
    },
  },
  {
    id: 'm04_mars',
    index: 4,
    title: 'Mars Atmosphere & Surface',
    targetBody: 'Mars',
    distanceAU: '1.52 AU',
    solarFactor: 0.45,
    maxMassKg: 480,
    requiredCommsTier: 1,
    requiredComponents: ['spectrometer', 'magnetometer', 'plasma_detector'],
    hazards: ['dim_sunlight'],
    introducesConcepts: ['dim_sunlight'],
    briefSummary:
      'Investigate how the solar wind stripped away Mars’s ancient atmosphere while scanning ancient riverbeds for water-bearing minerals.',
    engineeringTip:
      'Sunlight at Mars is only 45% strength! Pair multiple Solar Arrays or add a High-Capacity Fuel Cell to stay power-positive.',
    realMissionName: 'MAVEN & Mars Reconnaissance Orbiter',
    realMissionSummary:
      'MAVEN measures how solar plasma strips Mars’s upper air, while MRO’s spectrometers study ancient Martian lakes and minerals.',
    planetVisual: {
      primary: '#ea580c',
      secondary: '#9a3412',
      atmosphere: 'rgba(251, 146, 60, 0.25)',
      hazardFx: 'dust',
    },
  },
  {
    id: 'm05_asteroid',
    index: 5,
    title: 'Asteroid Belt Surveyor',
    targetBody: 'Ceres & Vesta',
    distanceAU: '2.7 AU',
    solarFactor: 0.25,
    maxMassKg: 520,
    requiredCommsTier: 2,
    requiredComponents: ['high_gain_dish', 'spectrometer', 'plasma_detector'],
    hazards: ['dim_sunlight', 'deep_space_comms'],
    introducesConcepts: ['deep_space_rtg'],
    briefSummary:
      'Journey into the Main Asteroid Belt to study dwarf planet Ceres! Analyze its bright salt deposits, sample cosmic dust, and link back across deep space.',
    engineeringTip:
      'Sunlight drops to 25% here and Medium-Gain Antennas won’t reach Earth. Upgrade to a High-Gain Dish and try an RTG Nuclear Battery!',
    realMissionName: 'NASA Dawn Mission',
    realMissionSummary:
      'Dawn orbited both giant asteroid Vesta and dwarf planet Ceres, uncovering bright sodium-carbonate salts from underground brine.',
    planetVisual: {
      primary: '#78716c',
      secondary: '#44403c',
      atmosphere: 'rgba(148, 163, 184, 0.14)',
      hazardFx: 'dust',
    },
  },
  {
    id: 'm06_jupiter',
    index: 6,
    title: 'Jupiter Radiation Diver',
    targetBody: 'Jupiter',
    distanceAU: '5.2 AU',
    solarFactor: 0.05,
    maxMassKg: 680,
    requiredCommsTier: 2,
    requiredComponents: ['rad_vault', 'high_gain_dish', 'magnetometer', 'plasma_detector'],
    hazards: ['intense_radiation', 'deep_space_comms'],
    introducesConcepts: ['radiation_vault'],
    briefSummary:
      'Dive beneath Jupiter’s fierce radiation belts to map the king of planets’ colossal magnetic field and crackling polar auroras.',
    engineeringTip:
      'Sunlight is only 5% here—Solar Arrays barely trickle! Rely on RTG Nuclear Batteries (or RTG + Fuel Cell) and shield your bus with a Titanium Radiation Vault.',
    realMissionName: 'NASA Juno Mission',
    realMissionSummary:
      'Juno loops in polar orbits around Jupiter, protected by a 200 kg titanium vault while measuring gravity, magnetic fields, and swirling cyclones.',
    planetVisual: {
      primary: '#d97706',
      secondary: '#92400e',
      atmosphere: 'rgba(244, 63, 94, 0.30)',
      hazardFx: 'radiation',
    },
  },
  {
    id: 'm07_europa',
    index: 7,
    title: 'Europa Ice-Ocean Explorer',
    targetBody: 'Europa',
    distanceAU: '5.2 AU',
    solarFactor: 0.05,
    maxMassKg: 820,
    requiredCommsTier: 2,
    requiredComponents: ['rad_vault', 'high_gain_dish', 'ice_radar', 'magnetometer', 'spectrometer'],
    hazards: ['intense_radiation', 'subsurface_ice', 'deep_space_comms'],
    introducesConcepts: ['ice_radar'],
    briefSummary:
      'Skim over Jupiter’s icy moon Europa! Pierce kilometers of solid ice with radar, detect salty ocean currents with a magnetometer, and survive intense radiation.',
    engineeringTip:
      'Heavy science payload! Pack two RTG Nuclear Batteries, a Titanium Radiation Vault, Ice-Penetrating Radar, Magnetometer, Spectrometer, and High-Gain Dish.',
    realMissionName: 'NASA Europa Clipper',
    realMissionSummary:
      'Europa Clipper carries nine instruments—including ice-penetrating radar and magnetometers—to test whether Europa’s hidden ocean could support life.',
    planetVisual: {
      primary: '#e0f2fe',
      secondary: '#7dd3fc',
      atmosphere: 'rgba(34, 211, 238, 0.32)',
      hazardFx: 'ice',
    },
  },
  {
    id: 'm08_saturn',
    index: 8,
    title: 'Saturn Ring & Magnetosphere',
    targetBody: 'Saturn',
    distanceAU: '9.5 AU',
    solarFactor: 0.01,
    maxMassKg: 680,
    requiredCommsTier: 2,
    requiredComponents: ['cryo_insulation', 'high_gain_dish', 'plasma_detector', 'magnetometer', 'spectrometer'],
    hazards: ['extreme_cold', 'deep_space_comms'],
    introducesConcepts: ['cryo_cold'],
    briefSummary:
      'Thread the gap between Saturn and its icy rings! Sample microscopic ring dust, measure Saturn’s magnetic field, and keep your electronics warm in deep freeze.',
    engineeringTip:
      'Sunlight is down to 1%. Use two RTG Nuclear Batteries and wrap the probe in Thermal Cryo-Blankets to fight -180 °C cold.',
    realMissionName: 'Cassini-Huygens Mission',
    realMissionSummary:
      'Cassini spent 13 years exploring Saturn, its rings, and icy moons—discovering water-ice geysers erupting from Enceladus.',
    planetVisual: {
      primary: '#fde68a',
      secondary: '#ca8a04',
      atmosphere: 'rgba(96, 165, 250, 0.25)',
      hasRings: true,
      ringColor: 'rgba(253, 230, 138, 0.55)',
      hazardFx: 'rings',
    },
  },
  {
    id: 'm09_titan',
    index: 9,
    title: 'Titan Nuclear Drone',
    targetBody: 'Titan',
    distanceAU: '9.5 AU',
    solarFactor: 0.01,
    maxMassKg: 780,
    requiredCommsTier: 2,
    requiredComponents: ['cryo_insulation', 'high_gain_dish', 'nuclear_drone', 'spectrometer'],
    hazards: ['extreme_cold', 'thick_atmosphere', 'deep_space_comms'],
    introducesConcepts: ['titan_drone'],
    briefSummary:
      'Deploy an aerial explorer to Saturn’s largest moon! Carry a Nuclear Rotorcraft Drone through Titan’s freezing orange haze to sample organic dunes and methane lakes.',
    engineeringTip:
      'The Nuclear Rotorcraft Drone is heavy (180 kg) and power-hungry (-90 W). Balance it carefully with two RTGs, Cryo-Blankets, High-Gain Dish, and a Spectrometer.',
    realMissionName: 'NASA Dragonfly Mission',
    realMissionSummary:
      'Dragonfly is an 8-rotor nuclear drone built to fly across Titan’s dense atmosphere and investigate prebiotic chemistry.',
    planetVisual: {
      primary: '#f97316',
      secondary: '#c2410c',
      atmosphere: 'rgba(251, 146, 60, 0.45)',
      hazardFx: 'haze',
    },
  },
  {
    id: 'm10_neptune',
    index: 10,
    title: 'Neptune & Kuiper Voyager',
    targetBody: 'Neptune & Kuiper Belt',
    distanceAU: '30.0 AU',
    solarFactor: 0.001,
    maxMassKg: 860,
    requiredCommsTier: 2,
    requiredComponents: [
      'cryo_insulation',
      'rad_vault',
      'high_gain_dish',
      'magnetometer',
      'plasma_detector',
      'spectrometer',
    ],
    hazards: ['extreme_cold', 'intense_radiation', 'deep_space_comms'],
    introducesConcepts: [],
    briefSummary:
      'Your flagship masterpiece! Engineer an ultra-endurance deep-space probe to survive freezing dark space and cosmic radiation while studying Neptune, Triton, and the icy Kuiper Belt.',
    engineeringTip:
      'Zero useful sunlight (0.1%)! Combine both Cryo-Blankets and a Radiation Vault, dual RTG Nuclear Batteries, High-Gain Dish, and your full science suite under 860 kg.',
    realMissionName: 'Voyager 2 & New Horizons',
    realMissionSummary:
      'Voyager 2 is the only spacecraft to visit Neptune, while New Horizons flew past Pluto and Arrokoth in the frozen Kuiper Belt.',
    planetVisual: {
      primary: '#2563eb',
      secondary: '#1e3a8a',
      atmosphere: 'rgba(56, 189, 248, 0.40)',
      hazardFx: 'cold',
    },
  },
];
