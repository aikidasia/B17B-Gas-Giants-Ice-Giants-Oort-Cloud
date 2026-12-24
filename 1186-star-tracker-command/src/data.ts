import type {
  CatalogConstellation,
  ConceptEntry,
  MissionConfig,
  SaveData,
  Star,
} from './types';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highestMissionUnlocked: 1,
  bestScore: 0,
  seenConcepts: [],
  completedMissions: [],
};

// Curated catalog constellations (3-star triangles with distinct geometry)
interface RawConstellation {
  id: string;
  name: string;
  code: string;
  description: string;
  stars: Array<{ name: string; yaw: number; pitch: number; mag: number; color: string }>;
}

const RAW_CONSTELLATIONS: RawConstellation[] = [
  {
    id: 'lyra_arrow',
    name: 'Lyra Arrow',
    code: 'CAT-01',
    description: 'Tall bright right-angle wedge near galactic zero. Easy calibration anchor.',
    stars: [
      { name: 'Vega-Prime', yaw: -4.2, pitch: 5.4, mag: 0.8, color: '#bfe7ff' },
      { name: 'Sulafat-B', yaw: 6.3, pitch: 1.6, mag: 1.4, color: '#e2f4ff' },
      { name: 'Sheliak-K', yaw: -3.4, pitch: -5.2, mag: 1.5, color: '#fff3d6' },
    ],
  },
  {
    id: 'cygnus_wedge',
    name: 'Cygnus Wedge',
    code: 'CAT-02',
    description: 'Wide obtuse triangle in the eastern sky sector with a golden apex star.',
    stars: [
      { name: 'Deneb-A', yaw: 24.5, pitch: 8.2, mag: 0.9, color: '#cfe8ff' },
      { name: 'Sadr-G', yaw: 34.8, pitch: 2.0, mag: 1.3, color: '#ffe5b4' },
      { name: 'Albireo-V', yaw: 21.6, pitch: -4.6, mag: 1.6, color: '#ffd39b' },
    ],
  },
  {
    id: 'vega_triad',
    name: 'Vega Triad',
    code: 'CAT-03',
    description: 'Compact equilateral triangle in the western quadrant, clear of ecliptic dust.',
    stars: [
      { name: 'Altair-N', yaw: -31.0, pitch: 6.4, mag: 1.0, color: '#d8f0ff' },
      { name: 'Tarazed-M', yaw: -21.2, pitch: 5.0, mag: 1.5, color: '#ffe0a8' },
      { name: 'Alshain-P', yaw: -26.4, pitch: -3.2, mag: 1.6, color: '#e8f4ff' },
    ],
  },
  {
    id: 'draco_crest',
    name: 'Draco Crest',
    code: 'CAT-04',
    description: 'Sharp northern triangle high above the ecliptic plane.',
    stars: [
      { name: 'Eltanin-D', yaw: -6.0, pitch: 29.0, mag: 1.1, color: '#ffd6a1' },
      { name: 'Rastaban-R', yaw: 5.8, pitch: 31.4, mag: 1.4, color: '#fff0cc' },
      { name: 'Kuma-S', yaw: 1.2, pitch: 21.8, mag: 1.7, color: '#cde8ff' },
    ],
  },
  {
    id: 'orion_spur',
    name: 'Orion Spur',
    code: 'CAT-05',
    description: 'Diagonal southern navigation triad with a warm amber guide star.',
    stars: [
      { name: 'Rigel-S', yaw: -11.5, pitch: -21.0, mag: 0.9, color: '#b8e1ff' },
      { name: 'Saiph-T', yaw: 1.4, pitch: -27.2, mag: 1.4, color: '#dcefff' },
      { name: 'Mintaka-W', yaw: -2.2, pitch: -16.4, mag: 1.5, color: '#ffe7be' },
    ],
  },
  {
    id: 'perseus_arc',
    name: 'Perseus Arc',
    code: 'CAT-06',
    description: 'Steep far-eastern guide triangle used for deep-space outer surveys.',
    stars: [
      { name: 'Mirfak-X', yaw: 44.0, pitch: -13.5, mag: 1.0, color: '#fff3d1' },
      { name: 'Algol-Q', yaw: 54.5, pitch: -19.0, mag: 1.4, color: '#cfe8ff' },
      { name: 'Atik-Z', yaw: 46.2, pitch: -25.6, mag: 1.6, color: '#d8efff' },
    ],
  },
];

// Deterministic PRNG so the starfield is crisp and reproducible
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSkyCatalog(): {
  stars: Star[];
  constellations: CatalogConstellation[];
} {
  const stars: Star[] = [];
  const constellations: CatalogConstellation[] = [];

  for (const raw of RAW_CONSTELLATIONS) {
    const ids: string[] = [];
    let sumY = 0;
    let sumP = 0;

    raw.stars.forEach((s, idx) => {
      const id = `${raw.id}_${idx}`;
      ids.push(id);
      sumY += s.yaw;
      sumP += s.pitch;
      stars.push({
        id,
        yaw: s.yaw,
        pitch: s.pitch,
        mag: s.mag,
        color: s.color,
        name: s.name,
        constellationId: raw.id,
      });
    });

    // Compute normalized preview points in [0.15..0.85] for crisp SVG reference cards
    const yaws = raw.stars.map((s) => s.yaw);
    const pitches = raw.stars.map((s) => s.pitch);
    const minY = Math.min(...yaws);
    const maxY = Math.max(...yaws);
    const minP = Math.min(...pitches);
    const maxP = Math.max(...pitches);
    const span = Math.max(maxY - minY, maxP - minP, 1);

    const previewPoints = raw.stars.map((s) => ({
      x: 0.5 + ((s.yaw - (minY + maxY) / 2) / span) * 0.68,
      // Invert pitch so +pitch is UP in SVG
      y: 0.5 - ((s.pitch - (minP + maxP) / 2) / span) * 0.68,
    }));

    constellations.push({
      id: raw.id,
      name: raw.name,
      code: raw.code,
      starIds: [ids[0], ids[1], ids[2]],
      centerYaw: sumY / 3,
      centerPitch: sumP / 3,
      description: raw.description,
      previewPoints,
    });
  }

  // Generate 150 realistic background field stars, keeping slight separation from catalog stars
  const rng = mulberry32(20261186);
  const palette = ['#cfe9ff', '#eef6ff', '#ffffff', '#fff2d6', '#ffdca8', '#b8dcff'];
  for (let i = 0; i < 155; i++) {
    const yaw = (rng() - 0.5) * 168;
    const pitch = (rng() - 0.5) * 108;
    // Avoid sitting right on top of a catalog star
    const tooClose = stars.some(
      (s) => Math.hypot(s.yaw - yaw, s.pitch - pitch) < 2.2
    );
    if (tooClose) continue;
    const mag = 2.5 + rng() * 3.0;
    stars.push({
      id: `bg_${i}`,
      yaw,
      pitch,
      mag,
      color: palette[Math.floor(rng() * palette.length)],
    });
  }

  return { stars, constellations };
}

export const MISSIONS: MissionConfig[] = [
  {
    id: 1,
    code: 'MSN-01',
    title: 'Calibration & Icy Moon Flyby',
    briefing:
      'Guided ADCS onboarding: lock your attitude using the Lyra Arrow star triangle, slew with reaction wheels onto icy moon Europa-7, capture science imagery, and desaturate your wheels.',
    isTutorial: true,
    startYaw: 0.5,
    startPitch: 0.2,
    startWheelX: 22,
    startWheelY: -12,
    disturbanceTorqueX: 0,
    disturbanceTorqueY: 0,
    hasGlare: false,
    glareStartYaw: -60,
    glareStartPitch: 25,
    glareVx: 0,
    glareVy: 0,
    glareRadius: 11,
    requiredConstellationId: 'lyra_arrow',
    targets: [
      {
        id: 'europa_7',
        name: 'Europa-7',
        subtitle: 'Icy Ocean Moon',
        spriteKey: 'moon_icy',
        yaw: 19.5,
        pitch: 6.5,
        angularRadius: 2.3,
        orbitSpeedYaw: 0.08,
        orbitSpeedPitch: 0.02,
      },
    ],
  },
  {
    id: 2,
    code: 'MSN-02',
    title: 'Comet Glare Transit',
    briefing:
      'Comet Halcyon is sweeping across the optical sensor, washing out nearby stars. Calibrate using a clear constellation outside the glare cone, then image both Europa-7 and Titan-4.',
    isTutorial: false,
    startYaw: 25.0,
    startPitch: 2.5,
    startWheelX: 38,
    startWheelY: -24,
    disturbanceTorqueX: 0.45,
    disturbanceTorqueY: -0.25,
    hasGlare: true,
    glareStartYaw: 14.0,
    glareStartPitch: 6.0,
    glareVx: 1.35,
    glareVy: -0.35,
    glareRadius: 11.5,
    targets: [
      {
        id: 'titan_4',
        name: 'Titan-4',
        subtitle: 'Hazy Methane Moon',
        spriteKey: 'moon_amber',
        yaw: 36.5,
        pitch: -7.5,
        angularRadius: 2.5,
        orbitSpeedYaw: -0.14,
        orbitSpeedPitch: 0.05,
      },
      {
        id: 'europa_7b',
        name: 'Europa-7',
        subtitle: 'Icy Ocean Moon',
        spriteKey: 'moon_icy',
        yaw: -14.0,
        pitch: 12.0,
        angularRadius: 2.2,
        orbitSpeedYaw: 0.16,
        orbitSpeedPitch: -0.04,
      },
    ],
  },
  {
    id: 3,
    code: 'MSN-03',
    title: 'Deep-Space Precision Survey',
    briefing:
      'Solar radiation pressure is steadily spinning up your reaction wheels while comet glare crosses the sky. Maintain arcsecond lock, manage wheel momentum with brief thruster burns, and capture all 3 moons.',
    isTutorial: false,
    startYaw: -26.0,
    startPitch: 2.0,
    startWheelX: -48,
    startWheelY: 42,
    disturbanceTorqueX: -0.95,
    disturbanceTorqueY: 0.65,
    hasGlare: true,
    glareStartYaw: -38.0,
    glareStartPitch: -8.0,
    glareVx: 2.1,
    glareVy: 0.45,
    glareRadius: 12.5,
    targets: [
      {
        id: 'europa_north',
        name: 'Enceladus-3',
        subtitle: 'Cryovolcanic Moon',
        spriteKey: 'moon_icy',
        yaw: -4.0,
        pitch: 24.5,
        angularRadius: 2.1,
        orbitSpeedYaw: 0.18,
        orbitSpeedPitch: -0.05,
      },
      {
        id: 'titan_south',
        name: 'Titan-4',
        subtitle: 'Hazy Methane Moon',
        spriteKey: 'moon_amber',
        yaw: -6.5,
        pitch: -20.0,
        angularRadius: 2.3,
        orbitSpeedYaw: -0.15,
        orbitSpeedPitch: 0.06,
      },
      {
        id: 'oberon_east',
        name: 'Oberon-9',
        subtitle: 'Outer Rim Moon',
        spriteKey: 'moon_icy',
        yaw: 45.0,
        pitch: -15.5,
        angularRadius: 2.0,
        orbitSpeedYaw: -0.12,
        orbitSpeedPitch: 0.08,
      },
    ],
  },
];

export const CONCEPTS: Record<ConceptEntry['id'], ConceptEntry> = {
  star_tracker: {
    id: 'star_tracker',
    title: 'Star Trackers & Triangle Matching',
    badge: 'OPTICAL NAVIGATION',
    summary: 'How deep-space probes know which way they point without GPS or compasses.',
    plainExplanation:
      'Out in deep space, GPS satellites are millions of miles behind you and magnetic compasses do not work. Instead, a spacecraft takes a picture of the stars and connects 3 bright stars into a triangle. By comparing that triangle’s exact angles against an onboard Star Catalog, the computer instantly figures out its exact direction!',
    realWorldFact:
      'Real missions like Voyager, New Horizons, and James Webb use optical star trackers that store thousands of star triangles in memory.',
  },
  arcseconds: {
    id: 'arcseconds',
    title: 'Arcseconds (Pinpoint Aiming)',
    badge: 'PRECISION TELEMETRY',
    summary: 'An ultra-tiny unit of angle used to aim space telescopes.',
    plainExplanation:
      'A full circle has 360 degrees. Split 1 degree into 60 arcminutes, and split 1 arcminute into 60 arcseconds — that means 1 arcsecond is 1/3,600th of a degree! Locking your star triangle shrinks your aiming error down to just a few arcseconds.',
    realWorldFact:
      'Pointing to 1 arcsecond accuracy is like standing in New York and aiming a laser beam steadily at a dime in Philadelphia.',
  },
  reaction_wheels: {
    id: 'reaction_wheels',
    title: 'Reaction Wheels & Counter-Torque',
    badge: 'ATTITUDE CONTROL',
    summary: 'Turning a spacecraft smoothly without burning a single drop of rocket fuel.',
    plainExplanation:
      'Imagine sitting in a spinning office chair and twisting a heavy bicycle wheel to the right — your chair spins to the left! Spacecraft use electric motors to spin heavy metal flywheels inside their body. Spinning a wheel one way gently rotates the spacecraft the opposite way using only electricity from solar panels.',
    realWorldFact:
      'Because reaction wheels use electricity instead of rocket fuel, probes can aim cameras for decades in deep space.',
  },
  desaturation: {
    id: 'desaturation',
    title: 'Wheel Saturation & Thruster Desat',
    badge: 'MOMENTUM MANAGEMENT',
    summary: 'Why spinning wheels eventually need a short rocket pulse to slow down.',
    plainExplanation:
      'Reaction wheels have a maximum safe speed (100% saturation). If a wheel spins up to its limit, it cannot spin any faster and loses the ability to turn the spacecraft in that direction! Firing a brief "Desat" thruster pulse pushes against space from the outside so the wheels can safely brake back toward 0 RPM.',
    realWorldFact:
      'Flight engineers schedule regular "momentum dumps" (desaturation burns) while conserving precious propellant for the whole mission.',
  },
  optical_glare: {
    id: 'optical_glare',
    title: 'Optical Glare & Sensor Washout',
    badge: 'SENSOR HAZARD',
    summary: 'Bright comets or sunlight can temporarily blind a star tracker camera.',
    plainExplanation:
      'Star trackers are super-sensitive cameras designed to spot faint stars. If a bright comet or stray sunlight enters the lens, it floods the sensor with glare — just like looking near a car’s headlights at night. Wait for the glare to pass or select a star triangle outside the bright zone!',
    realWorldFact:
      'Real spacecraft mount angled "baffle" tubes around their star trackers and keep strict Sun-avoidance angles to prevent sensor washout.',
  },
  science_capture: {
    id: 'science_capture',
    title: 'Optical Science Capture',
    badge: 'MISSION OBJECTIVE',
    summary: 'Holding rock-steady on a passing moon to capture crisp scientific images.',
    plainExplanation:
      'Once your star tracker is LOCKED to arcsecond precision, center the crosshair on the target moon and keep your rotation rate near zero. Holding steady lets the long-exposure science camera gather crisp images without motion blur!',
    realWorldFact:
      'During flybys of distant icy moons, spacecraft rotate smoothly to track the moon across the sky like a photographer panning with a speeding car.',
  },
};

export const CONCEPT_ORDER: ConceptEntry['id'][] = [
  'star_tracker',
  'arcseconds',
  'reaction_wheels',
  'science_capture',
  'desaturation',
  'optical_glare',
];
