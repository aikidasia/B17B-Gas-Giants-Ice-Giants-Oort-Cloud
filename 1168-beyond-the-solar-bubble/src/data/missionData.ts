import { EducationalConcept, ProbeConfig, ProbeId, TelemetrySample, ZoneId } from '../types';

export const PROBE_CONFIGS: Record<ProbeId, ProbeConfig> = {
  voyager1: {
    id: 'voyager1',
    name: 'VOYAGER 1',
    spriteKey: 'voyager1',
    crossingYear: 2012,
    startAu: 78.0,
    terminationShockAu: 94.0,
    heliopauseAu: 121.6,
    endAu: 131.0,
    hasDirectPlasmaSensor: false,
    accentColor: 0xffcb57,
    accentHex: '#ffcb57',
  },
  voyager2: {
    id: 'voyager2',
    name: 'VOYAGER 2',
    spriteKey: 'voyager2',
    crossingYear: 2018,
    startAu: 72.0,
    terminationShockAu: 84.0,
    heliopauseAu: 119.0,
    endAu: 129.0,
    hasDirectPlasmaSensor: true,
    accentColor: 0x3ef2b2,
    accentHex: '#3ef2b2',
  },
};

export const ZONE_LABELS: Record<ZoneId, string> = {
  solar_wind: 'SOLAR WIND',
  termination_shock: 'TERMINATION SHOCK',
  heliosheath: 'HELIOSHEATH',
  heliopause: 'HELIOPAUSE',
  interstellar: 'INTERSTELLAR MEDIUM',
};

export const EDUCATIONAL_CONCEPTS: Record<string, EducationalConcept> = {
  heliosphere: {
    id: 'heliosphere',
    badge: 'SYSTEM ONLINE • SOLAR BUBBLE',
    title: 'Welcome to the Outer Heliosphere',
    body: 'Our Sun constantly blows a supersonic stream of charged particles called the solar wind. It inflates a giant protective magnetic bubble around our entire Solar System — over 120 Astronomical Units (AU) wide!',
    vocabTerm: 'Astronomical Unit (AU)',
    vocabDefinition: 'The average distance from Earth to the Sun (about 150 million km). Pluto orbits around 39 AU; Voyager is flying beyond 120 AU!',
  },
  termination_shock: {
    id: 'termination_shock',
    badge: 'BOUNDARY DETECTED • SHOCKWAVE',
    title: 'The Termination Shock',
    body: 'Watch your gauges! The supersonic solar wind just slammed into the pressure of interstellar space and suddenly slowed down, just like tap water spreading out and piling up in a ring inside a kitchen sink. Click LOG BOUNDARY when you spot the sudden drop!',
    vocabTerm: 'Termination Shock',
    vocabDefinition: 'The glowing boundary where solar wind slows abruptly from supersonic speed (~400 km/s) to subsonic speed (~130 km/s), heating up and turning turbulent.',
  },
  heliosheath: {
    id: 'heliosheath',
    badge: 'TURBULENCE AHEAD • SHIELD READY',
    title: 'Entering the Heliosheath',
    body: 'You are now inside the bumpy, compressed outer cushion of the Sun’s magnetic bubble. Swirling plasma eddies and high-energy gusts fill this region. Steer around eddies and engage your Magnetic Deflection Shield to protect Voyager’s instruments!',
    vocabTerm: 'Heliosheath',
    vocabDefinition: 'The turbulent outer layer of the Heliosphere between the Termination Shock and the Heliopause where slowed solar wind piles up against galactic wind.',
  },
  heliopause: {
    id: 'heliopause',
    badge: 'HISTORIC CROSSING • EDGE OF THE SUN',
    title: 'The Heliopause & Galactic Cosmic Rays',
    body: 'Look at your Oscilloscope and Cosmic-Ray Counter! Solar wind drops to zero while cold, dense interstellar plasma makes the Plasma-Wave pitch jump high, and Galactic Cosmic Rays surge without the Sun’s shield. Click LOG BOUNDARY to confirm the crossing!',
    vocabTerm: 'Heliopause & Cosmic Rays',
    vocabDefinition: 'The Heliopause is the true edge of the Sun’s magnetic bubble. Galactic Cosmic Rays are ultra-fast particles from distant exploding stars that flood in once you leave the bubble.',
  },
  interstellar: {
    id: 'interstellar',
    badge: 'BEYOND THE BUBBLE • DEEP SPACE',
    title: 'Interstellar Space Reached!',
    body: 'You crossed the Heliopause! Outside the Sun’s magnetic bubble, space is filled with cold, 40× denser interstellar plasma from the Milky Way galaxy. Listen to the clear high-pitched plasma wave hum as you collect final interstellar readings.',
    vocabTerm: 'Interstellar Medium (ISM)',
    vocabDefinition: 'The cold, dense gas, magnetic fields, and cosmic rays drifting in the vast space between stars across our galaxy.',
  },
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Computes realistic, readable heliospheric telemetry for any AU along Voyager 1 or 2's trajectory.
 */
export function sampleTelemetry(
  probe: ProbeConfig,
  au: number,
  timeSec: number,
  turbulenceBoost = 0
): TelemetrySample {
  const ts = probe.terminationShockAu;
  const hp = probe.heliopauseAu;

  const tsBlend = smoothstep(ts - 1.6, ts + 1.6, au);
  const hpBlend = smoothstep(hp - 1.6, hp + 1.6, au);

  // Determine zone
  let zone: ZoneId = 'solar_wind';
  if (Math.abs(au - ts) <= 2.3) {
    zone = 'termination_shock';
  } else if (au > ts + 2.3 && au < hp - 2.3) {
    zone = 'heliosheath';
  } else if (Math.abs(au - hp) <= 2.3) {
    zone = 'heliopause';
  } else if (au > hp + 2.3) {
    zone = 'interstellar';
  }

  // Subtle realistic instrument jitter
  const wave1 = Math.sin(timeSec * 3.1) * 0.5 + Math.cos(timeSec * 5.7) * 0.5;
  const wave2 = Math.sin(timeSec * 4.3 + 1.4);

  // Solar wind speed: ~405 km/s -> drops to ~130 km/s at TS -> drops to 0 km/s at HP
  const baseSolarWind =
    405 * (1 - tsBlend) + 132 * tsBlend * (1 - hpBlend);
  const solarWindKmS = Math.max(
    0,
    baseSolarWind + wave1 * (12 * (1 - hpBlend) + turbulenceBoost * 18)
  );

  // Plasma density (cm^-3): thin 0.002 in solar wind -> 0.006 in heliosheath -> jumps 40x to ~0.08 in ISM
  const baseDensity =
    0.002 * (1 - tsBlend) +
    0.0055 * tsBlend * (1 - hpBlend) +
    0.082 * hpBlend;
  const plasmaDensityCm3 = Math.max(
    0.001,
    baseDensity * (1 + wave2 * 0.08 + turbulenceBoost * 0.14)
  );

  // Electron plasma frequency f_p ≈ 8.98 * sqrt(n_e) kHz (real physics formula!)
  const plasmaFreqKhz =
    8.98 * Math.sqrt(plasmaDensityCm3) +
    turbulenceBoost * 0.18 * Math.sin(timeSec * 12);

  // Galactic Cosmic Ray flux (cts/s): low ~12 inside bubble, rises slightly in heliosheath (~42), spikes to ~195 outside Heliopause!
  const baseGcr =
    12 * (1 - tsBlend) +
    44 * tsBlend * (1 - hpBlend) +
    196 * hpBlend;
  const cosmicRayCtsS = Math.max(
    5,
    baseGcr + wave1 * (4 + hpBlend * 11) + turbulenceBoost * 9
  );

  // Turbulence intensity (0..1): calm in solar wind, high in heliosheath, calm in ISM
  const sheathFactor = smoothstep(ts - 1.5, ts + 2.0, au) * (1 - smoothstep(hp - 1.5, hp + 2.0, au));
  const turbulence = clamp(0.1 + sheathFactor * 0.78 + turbulenceBoost * 0.4, 0, 1);

  // Boundary logging windows
  let boundaryWindow: 'none' | 'termination_shock' | 'heliopause' = 'none';
  if (Math.abs(au - ts) <= 3.0) {
    boundaryWindow = 'termination_shock';
  } else if (Math.abs(au - hp) <= 3.0) {
    boundaryWindow = 'heliopause';
  }

  return {
    distanceAu: au,
    zone,
    zoneLabel: ZONE_LABELS[zone],
    solarWindKmS,
    plasmaDensityCm3,
    plasmaFreqKhz,
    cosmicRayCtsS,
    turbulence,
    boundaryWindow,
  };
}
