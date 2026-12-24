import { EtnoOrbit, GravityWellState, SearchSector, SurveyCone } from '../types';
import { IDEAL_P9_ANGLE_DEG, IDEAL_P9_DIST_AU, IDEAL_P9_MASS } from './constants';

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  let d = ((rad * 180) / Math.PI) % 360;
  if (d < 0) d += 360;
  return d;
}

export function angleDiffDeg(a: number, b: number): number {
  let d = ((a - b + 540) % 360) - 180;
  return Math.abs(d);
}

/**
 * Computes a point on a Keplerian ellipse with Sun at one focus (0,0).
 * Perihelion lies along `perihelionRad` at distance a*(1-e).
 * Aphelion lies opposite at distance a*(1+e).
 */
export function getOrbitPointAu(
  semiMajorAu: number,
  eccentricity: number,
  perihelionRad: number,
  eccentricAnomalyRad: number,
): { x: number; y: number } {
  const a = semiMajorAu;
  const b = a * Math.sqrt(Math.max(0.05, 1 - eccentricity * eccentricity));
  // Local frame where perihelion is at +x = a*(1-e), focus at (0,0)
  const localX = a * (Math.cos(eccentricAnomalyRad) - eccentricity);
  const localY = b * Math.sin(eccentricAnomalyRad);
  const cosP = Math.cos(perihelionRad);
  const sinP = Math.sin(perihelionRad);
  return {
    x: localX * cosP - localY * sinP,
    y: localX * sinP + localY * cosP,
  };
}

/**
 * Returns ellipse center & radii in AU for fast Canvas rendering.
 */
export function getOrbitEllipseParams(semiMajorAu: number, eccentricity: number, perihelionRad: number) {
  const a = semiMajorAu;
  const b = a * Math.sqrt(Math.max(0.05, 1 - eccentricity * eccentricity));
  const c = a * eccentricity; // focus offset
  // Center is shifted opposite perihelion direction by c
  const cx = -c * Math.cos(perihelionRad);
  const cy = -c * Math.sin(perihelionRad);
  return { cx, cy, rx: a, ry: b, rotation: perihelionRad };
}

/**
 * Computes how well the player's simulated Planet Nine gravity well shepherds
 * the ETNOs into the observed ~35 deg cluster (anti-aligned with Planet Nine at ~215 deg).
 */
export function computeGravityAlignment(gw: GravityWellState): number {
  if (!gw.enabled) return 18;
  const angErr = angleDiffDeg(gw.angleDeg, IDEAL_P9_ANGLE_DEG);
  const distErr = Math.abs(gw.distanceAu - IDEAL_P9_DIST_AU);
  const massErr = Math.abs(gw.massEarths - IDEAL_P9_MASS);

  // Smooth Gaussian-like match scores
  const angScore = Math.exp(-(angErr * angErr) / (2 * 44 * 44));
  const distScore = Math.exp(-(distErr * distErr) / (2 * 130 * 130));
  const massScore = Math.exp(-(massErr * massErr) / (2 * 3.2 * 3.2));

  const combined = 0.58 * angScore + 0.24 * distScore + 0.18 * massScore;
  return Math.round(Math.max(8, Math.min(99, combined * 100)));
}

/**
 * Updates ETNO simulated perihelion orientations smoothly based on the Gravity Well.
 * When Gravity Well is well-aligned (~215 deg), ETNOs lock tightly near their observed
 * clustered angles (~35 deg). When placed poorly or weakly, they scatter realistically.
 */
export function updateEtnoShepherding(etnos: EtnoOrbit[], gw: GravityWellState, dt: number): void {
  const targetOppositeRad = degToRad((gw.angleDeg + 180) % 360);
  const strength = gw.enabled ? Math.min(1, (gw.massEarths - 3.5) / 6.5) : 0;
  const distFactor = gw.enabled
    ? Math.exp(-Math.pow((gw.distanceAu - IDEAL_P9_DIST_AU) / 220, 2))
    : 0;
  const pull = strength * distFactor;

  for (let i = 0; i < etnos.length; i++) {
    const e = etnos[i];
    // Deterministic scatter angle if planet is far off or disabled
    const scatterOffsetRad = ((i - 2.5) * 0.42) * (1 - pull * 0.85);
    const desiredRad = gw.enabled
      ? targetOppositeRad + scatterOffsetRad
      : e.basePerihelionRad;

    // Shortest angular interpolation
    let diff = desiredRad - e.currentPerihelionRad;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    e.currentPerihelionRad += diff * Math.min(1, dt * 3.8);
    e.meanAnomalyRad = (e.meanAnomalyRad + e.orbitSpeed * dt) % (Math.PI * 2);
    if (e.mapped && e.mapProgress < 1) {
      e.mapProgress = Math.min(1, e.mapProgress + dt * 1.45);
    }
  }
}

/**
 * Generates deterministic pseudo-random sky objects for the Sky-Bias Audit simulation
 * so students see which objects fall inside historical telescope cones vs. blind spots.
 */
export function generateBiasSimulationPoints(cones: SurveyCone[]): Array<{ xAu: number; yAu: number; insideCone: boolean }> {
  const pts: Array<{ xAu: number; yAu: number; insideCone: boolean }> = [];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 42; i++) {
    const angleDeg = rand() * 360;
    const distAu = 180 + rand() * 380;
    const rad = degToRad(angleDeg);
    const insideCone = cones.some(
      (c) => angleDiffDeg(angleDeg, c.centerDeg) <= c.halfWidthDeg && distAu <= c.maxAu,
    );
    pts.push({
      xAu: Math.cos(rad) * distAu,
      yAu: Math.sin(rad) * distAu,
      insideCone,
    });
  }
  return pts;
}

/**
 * Builds the 24 outer-system Vera Rubin Observatory search sectors (3 AU rings × 8 angular wedges).
 */
export function createRubinSectors(p9DistAu: number, p9AngleDeg: number): SearchSector[] {
  const rings = [
    { innerAu: 350, outerAu: 450 },
    { innerAu: 450, outerAu: 550 },
    { innerAu: 550, outerAu: 650 },
  ];
  const sectors: SearchSector[] = [];
  const normP9 = ((p9AngleDeg % 360) + 360) % 360;

  for (let r = 0; r < rings.length; r++) {
    for (let w = 0; w < 8; w++) {
      const startDeg = w * 45;
      const endDeg = startDeg + 45;
      const midDeg = startDeg + 22.5;
      const midAu = (rings[r].innerAu + rings[r].outerAu) * 0.5;

      const hasPlanetNine =
        p9DistAu >= rings[r].innerAu &&
        p9DistAu < rings[r].outerAu &&
        normP9 >= startDeg &&
        normP9 < endDeg;

      const angErr = angleDiffDeg(midDeg, normP9);
      const distErr = Math.abs(midAu - p9DistAu);
      const signalStrength = hasPlanetNine
        ? 1
        : Math.max(0.05, Math.exp(-(angErr * angErr) / (2 * 52 * 52)) * Math.exp(-(distErr * distErr) / (2 * 160 * 160)));

      sectors.push({
        id: `S${r + 1}-${w + 1}`,
        ringIndex: r,
        wedgeIndex: w,
        innerAu: rings[r].innerAu,
        outerAu: rings[r].outerAu,
        startDeg,
        endDeg,
        scanned: false,
        scanAnim: 0,
        signalStrength,
        hasPlanetNine,
      });
    }
  }
  return sectors;
}
