import { EduPopupDef, ThinIcePocket } from '../types';

export const MAX_FLYBYS = 49;
export const MAPPED_BIN_COUNT = 72; // 5 degrees per bin around Europa

export interface SectorInfo {
  name: string;
  startFlyby: number;
  radSurgeStrength: number; // 1.0 = normal, up to 1.65 in deep campaign
  plumesEnabled: boolean;
  fluxLobeSpeed: number;    // rad/s rotation of extra radiation hotspot
}

export const SECTORS: SectorInfo[] = [
  { name: 'Sector 1: Orbital Insertion', startFlyby: 1, radSurgeStrength: 0.9, plumesEnabled: false, fluxLobeSpeed: 0.0 },
  { name: 'Sector 2: Lineae Ridges', startFlyby: 3, radSurgeStrength: 1.0, plumesEnabled: false, fluxLobeSpeed: 0.12 },
  { name: 'Sector 3: Radiation Surge', startFlyby: 7, radSurgeStrength: 1.2, plumesEnabled: true, fluxLobeSpeed: 0.22 },
  { name: 'Sector 4: Cryovolcanic Plumes', startFlyby: 13, radSurgeStrength: 1.3, plumesEnabled: true, fluxLobeSpeed: 0.30 },
  { name: 'Sector 5: Chaos Terrain', startFlyby: 21, radSurgeStrength: 1.42, plumesEnabled: true, fluxLobeSpeed: 0.38 },
  { name: 'Sector 6: Magnetosphere Storm', startFlyby: 31, radSurgeStrength: 1.55, plumesEnabled: true, fluxLobeSpeed: 0.45 },
  { name: 'Sector 7: Global Ocean Synthesis', startFlyby: 41, radSurgeStrength: 1.65, plumesEnabled: true, fluxLobeSpeed: 0.52 },
];

export function getSectorForFlyby(flybyNumber: number): SectorInfo {
  let current = SECTORS[0];
  for (const s of SECTORS) {
    if (flybyNumber >= s.startFlyby) current = s;
  }
  return current;
}

export function createInitialPockets(): ThinIcePocket[] {
  return [
    {
      id: 'conamara',
      name: 'Conamara Chaos',
      angleDeg: 35,
      thicknessKm: 6.4,
      oceanDepthKm: 102,
      hasPlume: true,
      discovered: false,
      plumeSampled: false,
      description: 'Jumbled ice rafts frozen in place after warm ocean water welled up through fractures.',
    },
    {
      id: 'thera',
      name: 'Thera Macula',
      angleDeg: 72,
      thicknessKm: 4.8,
      oceanDepthKm: 108,
      hasPlume: true,
      discovered: false,
      plumeSampled: false,
      description: 'A collapsing reddish-brown ice basin sitting directly above a shallow saltwater lake.',
    },
    {
      id: 'pwyll',
      name: 'Pwyll Impact Basin',
      angleDeg: 108,
      thicknessKm: 7.9,
      oceanDepthKm: 98,
      hasPlume: false,
      discovered: false,
      plumeSampled: false,
      description: 'A fresh crater whose bright icy rays excavated clean frozen water from deep below.',
    },
    {
      id: 'moytura',
      name: 'Moytura Linea',
      angleDeg: 145,
      thicknessKm: 5.5,
      oceanDepthKm: 104,
      hasPlume: true,
      discovered: false,
      plumeSampled: false,
      description: 'A long double-ridge tectonic crack flexed daily by Jupiter’s immense tidal pull.',
    },
    {
      id: 'rhadamanthys',
      name: 'Rhadamanthys Rift',
      angleDeg: 182,
      thicknessKm: 4.3,
      oceanDepthKm: 112,
      hasPlume: true,
      discovered: false,
      plumeSampled: false,
      description: 'Located on the Jupiter-facing side! Intense radiation, but one of the thinnest ice crusts on Europa.',
    },
    {
      id: 'minoe',
      name: 'Minos Linea',
      angleDeg: 215,
      thicknessKm: 6.9,
      oceanDepthKm: 100,
      hasPlume: false,
      discovered: false,
      plumeSampled: false,
      description: 'Intersecting rust-tinted ridges rich in hydrated magnesium and sodium salts.',
    },
    {
      id: 'tyre',
      name: 'Tyre Multi-Ring',
      angleDeg: 248,
      thicknessKm: 5.1,
      oceanDepthKm: 106,
      hasPlume: true,
      discovered: false,
      plumeSampled: false,
      description: 'Concentric shock rings from an ancient impact that nearly punched straight into the ocean.',
    },
    {
      id: 'castalia',
      name: 'Castalia Macula',
      angleDeg: 278,
      thicknessKm: 7.4,
      oceanDepthKm: 99,
      hasPlume: false,
      discovered: false,
      plumeSampled: false,
      description: 'Dark reddish mineral deposits cooked by Jupiter’s charged particle radiation.',
    },
    {
      id: 'agenor',
      name: 'Agenor Linea',
      angleDeg: 306,
      thicknessKm: 6.1,
      oceanDepthKm: 105,
      hasPlume: true,
      discovered: false,
      plumeSampled: false,
      description: 'A bright 1,300-km-long strike-slip ice fault that may still be shifting today.',
    },
    {
      id: 'cadmus',
      name: 'Cadmus Trench',
      angleDeg: 332,
      thicknessKm: 8.6,
      oceanDepthKm: 96,
      hasPlume: false,
      discovered: false,
      plumeSampled: false,
      description: 'A deep trough where slabs of brittle surface ice subduct back into warmer convecting ice.',
    },
    {
      id: 'cilix',
      name: 'Cilix Fracture',
      angleDeg: 12,
      thicknessKm: 8.2,
      oceanDepthKm: 97,
      hasPlume: false,
      discovered: false,
      plumeSampled: false,
      description: 'Crisp criss-crossing fractures revealing warm convecting ice plumes beneath.',
    },
    {
      id: 'belus',
      name: 'Belus Linea',
      angleDeg: 162,
      thicknessKm: 5.9,
      oceanDepthKm: 109,
      hasPlume: true,
      discovered: false,
      plumeSampled: false,
      description: 'High-radiation rift zone showing strong radar reflections from liquid brine pockets.',
    },
    {
      id: 'talos',
      name: 'Talos Dome',
      angleDeg: 232,
      thicknessKm: 7.1,
      oceanDepthKm: 101,
      hasPlume: false,
      discovered: false,
      plumeSampled: false,
      description: 'An upwarped ice dome pushed skyward by buoyant warm ice rising from the ocean ceiling.',
    },
    {
      id: 'phocis',
      name: 'Phocis Vent Field',
      angleDeg: 292,
      thicknessKm: 4.9,
      oceanDepthKm: 115,
      hasPlume: true,
      discovered: false,
      plumeSampled: false,
      description: 'Faint water-vapor jets hint at active hydrothermal vents heating the rocky seafloor 115 km down.',
    },
  ];
}

export const EDU_POPUPS: Record<string, EduPopupDef> = {
  welcome: {
    id: 'welcome',
    tag: 'Interactive Tutorial • Step 1',
    title: 'Flower-Petal Flybys Around Europa',
    body: 'Instead of circling Europa closely (where Jupiter’s radiation would fry the spacecraft), your probe weaves 49 looping "flower-petal" orbits! Drag the glowing cyan aim handle (or use the sliders) to aim your closest dip, press Launch Flyby, then fire REASON Radar as you swoop past the ice.',
    fact: 'Real Science: Beneath Europa’s frozen crust is a global saltwater ocean ~100 km deep—holding more than twice as much water as all of Earth’s oceans combined!',
  },
  lineae: {
    id: 'lineae',
    tag: 'Geology Discovery',
    title: 'Reddish-Brown Lineae Ridges',
    body: 'Notice the criss-crossing rust-colored streaks on Europa’s ivory ice? Those are called "lineae" (pronounced LIN-ee-ay). As Europa orbits Jupiter, gravity squeezes and stretches the moon, cracking the ice so salty slush wells up and freezes.',
    fact: 'K-12 Tip: Aim your radar pulses along fractured sectors to measure whether the ice shell is thick (15–25 km) or hiding a thin pocket (<10 km)!',
  },
  radiation: {
    id: 'radiation',
    tag: 'Hazard Warning',
    title: 'Jupiter’s Radiation Belt & Path Push',
    body: 'The glowing RED GRID around Europa marks Jupiter’s intense radiation belt—strongest on the left (Jupiter-facing) side! Lingering inside heats up your Radiation Meter AND pushes your probe off its planned cyan path.',
    fact: 'Flight Tip: Dip in just close enough to scan, then swing back out to safe space so your electronics cool down. If radiation hits 100%, the flyby fails!',
  },
  thin_ice: {
    id: 'thin_ice',
    tag: 'Breakthrough Scan!',
    title: 'Thin Ice Pocket Located (<10 km)',
    body: 'Your REASON ice-penetrating radar bounced off liquid saltwater less than 10 km below the surface! You just unlocked a detailed Subsurface Cross-Section cutaway diagram showing the ice shell and 100 km ocean beneath.',
    fact: 'Why It Matters: Thin ice pockets are prime windows where nutrients from the surface can mix with the warm ocean below—and where future missions might search for life!',
  },
  plume: {
    id: 'plume',
    tag: 'Ocean Chemistry Sampled!',
    title: 'Water-Vapor Plume Captured',
    body: 'You flew right through a faint geyser of water vapor erupting from a crack in Europa’s ice! Your onboard mass spectrometer just analyzed ocean salts and organic molecules straight from space.',
    fact: 'Real Mission Workflow: Sampling plumes lets scientists "taste" Europa’s hidden ocean without ever having to drill through miles of solid ice!',
  },
  upgrade: {
    id: 'upgrade',
    tag: 'Engineering Lab Unlocked',
    title: 'Upgrade Your REASON Radar & Vault',
    body: 'You’ve collected enough Science Data to upgrade your spacecraft! Open the Upgrades panel at the top to widen your radar scan swath, speed up pulse recharge, or reinforce your titanium Radiation Vault.',
    fact: 'Real Hardware: The real Europa Clipper carries a thick titanium-aluminum radiation vault to shield its computers from Jupiter’s particle storms.',
  },
};

export interface UpgradeDef {
  key: 'swath' | 'power' | 'shielding';
  name: string;
  desc: string;
  costs: [number, number, number];
  effectLabel: (lvl: number) => string;
}

export const UPGRADE_DEFS: UpgradeDef[] = [
  {
    key: 'swath',
    name: 'REASON Radar Swath',
    desc: 'Widens your ice-penetrating radar beam and scan reach to map more longitude per pulse.',
    costs: [120, 260, 450],
    effectLabel: (lvl) => `Beam Width: ${24 + lvl * 8}°`,
  },
  {
    key: 'power',
    name: 'Pulse Capacitor',
    desc: 'Recharges radar pulses faster and boosts Science Data earned from every scan.',
    costs: [120, 250, 420],
    effectLabel: (lvl) => `Cooldown: ${(0.85 - lvl * 0.14).toFixed(2)}s`,
  },
  {
    key: 'shielding',
    name: 'Titanium Radiation Vault',
    desc: 'Reduces radiation buildup inside the red grid and resists orbital path perturbation.',
    costs: [140, 280, 480],
    effectLabel: (lvl) => `Shielding: -${lvl * 18}% Rad`,
  },
];
