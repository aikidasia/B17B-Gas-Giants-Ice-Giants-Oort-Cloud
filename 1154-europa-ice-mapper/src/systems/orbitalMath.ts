import { OrbitPlan } from '../types';

export const EUROPA_RADIUS_WORLD = 92; // Visual radius of Europa in world units
export const RAD_ZONE_OUTER_WORLD = 235; // Outer edge of glowing red radiation grid
export const APOAPSIS_WORLD = 345; // Safe outer turnaround radius for flower-petal orbits

/**
 * Convert periapsis altitude in km (140..760 km) to world units from Europa's center.
 * 140 km -> ~122 world units (deep inside red radiation grid!)
 * 760 km -> ~250 world units (safe skim near outer edge of radiation grid)
 */
export function periapsisKmToWorld(periapsisKm: number): number {
  const t = Math.max(0, Math.min(1, (periapsisKm - 140) / (760 - 140)));
  return 122 + t * 128;
}

export function worldRadiusToAltitudeKm(rWorld: number): number {
  const distAboveSurface = Math.max(0, rWorld - EUROPA_RADIUS_WORLD);
  return Math.round((distAboveSurface / 128) * 620 + 40);
}

export function worldToPeriapsisKm(rWorld: number): number {
  const clamped = Math.max(122, Math.min(250, rWorld));
  const t = (clamped - 122) / 128;
  return Math.round((140 + t * (760 - 140)) / 10) * 10;
}

/**
 * Computes a smooth elliptical "flower-petal" flyby point for parameter u in [0, 1].
 * u = 0: starts at outer apoapsis (safe space)
 * u = 0.5: passes closest approach (periapsis) at approachAngleDeg
 * u = 1.0: swings back out to outer apoapsis
 */
export function samplePetalPoint(
  plan: OrbitPlan,
  u: number
): { x: number; y: number; r: number; angleRad: number } {
  const rp = periapsisKmToWorld(plan.periapsisKm);
  const ra = APOAPSIS_WORLD;
  const a = (rp + ra) * 0.5;
  const e = (ra - rp) / (ra + rp);
  const p = a * (1 - e * e);

  // True anomaly nu sweeps from -PI (apoapsis) through 0 (periapsis) to +PI (apoapsis)
  // Using Kepler-like speed boost near periapsis (faster dip, slower outer turn)
  const M = (u - 0.5) * Math.PI * 2; // -PI .. +PI
  // 2-iteration Newton solve for Eccentric Anomaly E - e*sin(E) = M
  let E = M;
  for (let i = 0; i < 3; i++) {
    E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  const cosNu = (Math.cos(E) - e) / (1 - e * Math.cos(E));
  const sinNu = (Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E)) / (1 - e * Math.cos(E));
  const nu = Math.atan2(sinNu, cosNu);

  const r = p / (1 + e * Math.cos(nu));
  const periRad = (plan.approachAngleDeg * Math.PI) / 180;
  const angleRad = periRad + nu;

  return {
    x: Math.cos(angleRad) * r,
    y: Math.sin(angleRad) * r,
    r,
    angleRad,
  };
}

/**
 * Computes Jupiter's radiation field intensity [0..1.5] and perturbation vector
 * at position (x, y) relative to Europa's center.
 * Jupiter sits to the LEFT (-X), so radiation is stronger on the Jupiter-facing hemisphere,
 * plus an orbiting magnetic flux lobe in later sectors!
 */
export function evaluateRadiationField(
  x: number,
  y: number,
  radSurgeStrength: number,
  fluxLobeAngleRad: number,
  shieldingLevel: number
): {
  inZone: boolean;
  intensity: number;       // 0..1.5 normalized
  pushX: number;           // Perturbation acceleration X (world units / s^2)
  pushY: number;           // Perturbation acceleration Y (world units / s^2)
  radRatePerSec: number;   // Radiation % added per second
} {
  const r = Math.hypot(x, y);
  if (r <= 1) {
    return { inZone: true, intensity: 1.5, pushX: 0, pushY: 0, radRatePerSec: 45 };
  }

  const angle = Math.atan2(y, x);
  // Jupiter is on the left (angle = PI). cos(angle - PI) = -cos(angle) is +1 on Jupiter side.
  const jupiterFacing = (-Math.cos(angle) + 1) * 0.5; // 0 (right) .. 1 (left)
  const lobeAlign = (Math.cos(angle - fluxLobeAngleRad) + 1) * 0.5;

  // Dynamic outer boundary bulges slightly toward Jupiter
  const localOuterR = RAD_ZONE_OUTER_WORLD + jupiterFacing * 28 + lobeAlign * 14;
  if (r >= localOuterR) {
    return { inZone: false, intensity: 0, pushX: 0, pushY: 0, radRatePerSec: 0 };
  }

  const depth = Math.max(0, Math.min(1, (localOuterR - r) / (localOuterR - EUROPA_RADIUS_WORLD)));
  const rawIntensity = (0.3 + depth * 0.95) * (0.78 + jupiterFacing * 0.45 + lobeAlign * 0.22) * radSurgeStrength;

  const shieldFactor = Math.max(0.42, 1 - shieldingLevel * 0.18);
  const radRatePerSec = rawIntensity * 16.5 * shieldFactor;

  // Radiation pressure actively pushes the probe off course:
  // Combines outward radial kick + tangential Jupiter magnetospheric plasma drift!
  const nx = x / r;
  const ny = y / r;
  const tx = -ny;
  const ty = nx;
  const perturbStrength = rawIntensity * 28 * shieldFactor;

  // Drift pushes mainly away from Jupiter (+X) and tangentially along plasma flow
  const pushX = (nx * 0.55 + 0.45 + tx * 0.35) * perturbStrength;
  const pushY = (ny * 0.55 + ty * 0.35) * perturbStrength;

  return {
    inZone: true,
    intensity: rawIntensity,
    pushX,
    pushY,
    radRatePerSec,
  };
}

/**
 * Predicts overall radiation risk for a planned flower-petal orbit before launch.
 */
export function predictOrbitRisk(
  plan: OrbitPlan,
  radSurgeStrength: number,
  fluxLobeAngleRad: number,
  shieldingLevel: number
): 'LOW' | 'MODERATE' | 'HIGH' {
  let totalRad = 0;
  const samples = 24;
  const approxDuration = 11.5;
  const dt = approxDuration / samples;
  for (let i = 0; i <= samples; i++) {
    const pt = samplePetalPoint(plan, i / samples);
    const field = evaluateRadiationField(pt.x, pt.y, radSurgeStrength, fluxLobeAngleRad, shieldingLevel);
    totalRad += field.radRatePerSec * dt;
  }
  if (totalRad >= 68) return 'HIGH';
  if (totalRad >= 32) return 'MODERATE';
  return 'LOW';
}

export function shortestAngleDeg(a: number, b: number): number {
  let d = ((b - a + 180) % 360 + 360) % 360 - 180;
  return d;
}
