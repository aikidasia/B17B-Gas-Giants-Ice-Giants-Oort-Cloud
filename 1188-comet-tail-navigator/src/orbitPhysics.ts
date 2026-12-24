import { OrbitalPhase } from './types';

export interface OrbitGeometry {
  width: number;
  height: number;
  cx: number;
  cy: number;
  a: number; // semi-major axis
  b: number; // semi-minor axis
  e: number; // eccentricity
  c: number; // focal distance (a * e)
  sunX: number;
  sunY: number;
  perihelionX: number;
  perihelionY: number;
  aphelionX: number;
  aphelionY: number;
  scale: number;
}

export interface CometKinematics {
  x: number;
  y: number;
  vx: number;
  vy: number;
  motionAngle: number;
  antiSunAngle: number;
  targetIonAngle: number;
  targetDustAngle: number;
  distanceRatio: number; // 0 near perihelion, 1 near aphelion
  phase: OrbitalPhase;
  tailLengthFactor: number; // longer near perihelion
}

export const ORBIT_ECCENTRICITY = 0.62;

/**
 * Computes responsive elliptical orbit geometry that fits cleanly inside any viewport
 * (desktop 1280x720, editor ~820px, landscape phone 844x390, portrait phone 390x844),
 * leaving comfortable breathing room for the top HUD and bottom tutorial/hint strip.
 */
export function computeOrbitGeometry(width: number, height: number): OrbitGeometry {
  const isPortrait = height > width;
  const topSafe = isPortrait ? 132 : 116;
  const bottomSafe = isPortrait ? 156 : 124;
  const sideSafe = isPortrait ? 54 : 110;

  const usableW = Math.max(200, width - sideSafe * 2);
  const usableH = Math.max(180, height - topSafe - bottomSafe);

  const e = ORBIT_ECCENTRICITY;
  const bOverA = Math.sqrt(1 - e * e); // ~0.7846

  // Leave ample outer clearance for anti-sunward tails & interactive grab rings on all 4 sides
  let a = Math.min(usableW * 0.38, (usableH / (2 * bOverA)) * 0.78);
  a = Math.max(90, Math.min(a, 330));
  const b = a * bOverA;
  const c = a * e;

  // Center ellipse with slight vertical offset downward so top-of-orbit tails have extra headroom
  const cx = width * 0.5 - (isPortrait ? 0 : a * 0.04);
  const cy = topSafe + usableH * 0.52;

  // Sun sits at the LEFT focus:
  // Perihelion is at angle PI (leftmost tip), Aphelion is at angle 0 (rightmost tip).
  const sunX = cx - c;
  const sunY = cy;

  const perihelionX = cx - a;
  const perihelionY = cy;
  const aphelionX = cx + a;
  const aphelionY = cy;

  const scale = Math.max(0.56, Math.min(1.08, a / 275));

  return {
    width,
    height,
    cx,
    cy,
    a,
    b,
    e,
    c,
    sunX,
    sunY,
    perihelionX,
    perihelionY,
    aphelionX,
    aphelionY,
    scale,
  };
}

/**
 * Evaluates a point on the ellipse for eccentric-like parameter E in [0, 2*PI).
 * E = 0 -> aphelion (right), E = PI/2 -> top (inbound), E = PI -> perihelion (left),
 * E = 3*PI/2 -> bottom (outbound, racing away from Sun!).
 * Note: screen Y increases downward, so we negate sin(E) to go counter-clockwise on screen:
 * E=0 (right) -> E=PI/2 (top) -> E=PI (left perihelion) -> E=3PI/2 (bottom) -> E=2PI (right).
 */
export function getOrbitPoint(geom: OrbitGeometry, E: number): { x: number; y: number } {
  return {
    x: geom.cx + geom.a * Math.cos(E),
    y: geom.cy - geom.b * Math.sin(E),
  };
}

/**
 * Advances orbital parameter E according to Kepler's Second Law (dE/dt proportional to 1 / (1 + e cos E)),
 * because perihelion is at E = PI where r = a(1 + e cos PI) = a(1 - e) is minimum!
 */
export function advanceOrbitAngle(E: number, dt: number, baseAngularSpeed: number): number {
  const rNorm = 1 + ORBIT_ECCENTRICITY * Math.cos(E); // 0.38 at perihelion (E=PI), 1.62 at aphelion (E=0)
  // Clamp speed multiplier so perihelion feels exciting yet readable & playable
  const speedMult = 1 / Math.max(0.42, rNorm);
  return wrapAnglePos(E + baseAngularSpeed * speedMult * dt);
}

export function evaluateCometKinematics(
  geom: OrbitGeometry,
  E: number,
  solarWindGustOffset: number
): CometKinematics {
  const pos = getOrbitPoint(geom, E);
  // Tangent vector d/dE of (cx + a cos E, cy - b sin E) = (-a sin E, -b cos E)
  const tx = -geom.a * Math.sin(E);
  const ty = -geom.b * Math.cos(E);
  const tLen = Math.hypot(tx, ty) || 1;
  const vx = tx / tLen;
  const vy = ty / tLen;
  const motionAngle = Math.atan2(vy, vx);

  // Direct anti-sunward vector (from Sun through comet outward)
  const antiSunAngle = Math.atan2(pos.y - geom.sunY, pos.x - geom.sunX);

  // Distance ratio: 0 at perihelion (E = PI), 1 at aphelion (E = 0)
  const distanceRatio = (1 + Math.cos(E)) * 0.5;

  // Orbital phase classification
  const normE = wrapAnglePos(E);
  let phase: OrbitalPhase;
  if (normE >= Math.PI * 0.78 && normE <= Math.PI * 1.24) {
    phase = 'perihelion';
  } else if (normE > Math.PI * 1.24 && normE < Math.PI * 1.82) {
    phase = 'outbound';
  } else if (normE >= Math.PI * 0.18 && normE < Math.PI * 0.78) {
    phase = 'inbound';
  } else {
    phase = 'aphelion';
  }

  // Blue Ion Tail: pushed straight anti-sunward + subtle solar wind gust
  const targetIonAngle = wrapAngleSigned(antiSunAngle + solarWindGustOffset);

  // Golden Dust Tail: pushed by photon pressure away from Sun, but lags behind orbital motion.
  // Compute signed cross product between anti-sunward unit vector and velocity unit vector
  // so dust always bends smoothly opposite the comet's direction of travel!
  const ax = Math.cos(antiSunAngle);
  const ay = Math.sin(antiSunAngle);
  const cross = ax * vy - ay * vx;
  // Bend opposite to velocity direction (towards -v), scaled ~0.36..0.52 rad (~21..30 deg)
  const lagSign = cross >= 0 ? -1 : 1;
  const lagMagnitude = 0.34 + (1 - distanceRatio) * 0.16;
  const targetDustAngle = wrapAngleSigned(antiSunAngle + lagSign * lagMagnitude + solarWindGustOffset * 0.35);

  // Tails grow longest and brightest near perihelion
  const tailLengthFactor = 0.74 + (1 - distanceRatio) * 0.42;

  return {
    x: pos.x,
    y: pos.y,
    vx,
    vy,
    motionAngle,
    antiSunAngle,
    targetIonAngle,
    targetDustAngle,
    distanceRatio,
    phase,
    tailLengthFactor,
  };
}

export function wrapAnglePos(rad: number): number {
  const twoPi = Math.PI * 2;
  return ((rad % twoPi) + twoPi) % twoPi;
}

export function wrapAngleSigned(rad: number): number {
  let a = wrapAnglePos(rad);
  if (a > Math.PI) a -= Math.PI * 2;
  return a;
}

export function angleDiff(a: number, b: number): number {
  return wrapAngleSigned(a - b);
}

/**
 * Converts angular error (radians) to a 0..100% alignment score.
 * Within ~0.12 rad (~7 deg) = 100%, falls smoothly to 0% at ~1.1 rad (~63 deg).
 */
export function alignmentPercent(actualAngle: number, targetAngle: number): number {
  const err = Math.abs(angleDiff(actualAngle, targetAngle));
  const perfectThreshold = 0.12;
  const zeroThreshold = 1.08;
  if (err <= perfectThreshold) return 100;
  if (err >= zeroThreshold) return 0;
  const t = (err - perfectThreshold) / (zeroThreshold - perfectThreshold);
  return Math.round((1 - t) * 100);
}
