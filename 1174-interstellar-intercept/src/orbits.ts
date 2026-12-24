export interface OrbitPoint {
  xAU: number;
  yAU: number;
  rAU: number;
  theta: number;
}

/**
 * Computes heliocentric radius r(theta) in AU for a conic section with Sun at focus (0,0).
 * r(theta) = q * (1 + e) / (1 + e * cos(theta - omega))
 */
export function conicRadiusAU(e: number, qAU: number, theta: number, omega: number): number {
  const denom = 1 + e * Math.cos(theta - omega);
  if (denom <= 0.04) return 99;
  return (qAU * (1 + e)) / denom;
}

/**
 * Returns the maximum valid true anomaly offset |nu| for a conic so hyperbolas
 * stay cleanly inside maxRadiusAU without wrapping past their asymptote.
 */
export function maxTrueAnomaly(e: number, qAU: number, maxRadiusAU = 4.6): number {
  if (e < 0.999) return Math.PI;
  const asymptote = Math.acos(-1 / e) - 0.04;
  // Also solve r(nu) = maxRadiusAU => cos(nu) = (q*(1+e)/maxR - 1)/e
  const cosNu = (qAU * (1 + e) / maxRadiusAU - 1) / e;
  if (cosNu >= -1 && cosNu <= 1) {
    return Math.min(asymptote, Math.acos(cosNu));
  }
  return asymptote;
}

/**
 * Samples points along a conic section in AU coordinates.
 */
export function sampleOrbitPoints(
  e: number,
  qAU: number,
  omega: number,
  maxRadiusAU = 4.5,
  steps = 96
): OrbitPoint[] {
  const nuMax = maxTrueAnomaly(e, qAU, maxRadiusAU);
  const pts: OrbitPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const nu = -nuMax + t * (2 * nuMax);
    const theta = omega + nu;
    const rAU = conicRadiusAU(e, qAU, theta, omega);
    if (rAU > maxRadiusAU * 1.15) continue;
    pts.push({
      xAU: rAU * Math.cos(theta),
      yAU: rAU * Math.sin(theta),
      rAU,
      theta,
    });
  }
  return pts;
}

/**
 * Evaluates a point and tangent direction on the orbit at normalized progress u in [-1, 1].
 */
export function evaluateOrbitAt(
  e: number,
  qAU: number,
  omega: number,
  u: number,
  direction: 1 | -1,
  maxRadiusAU = 4.3
): { xAU: number; yAU: number; rAU: number; vxDir: number; vyDir: number; speedKmS: number } {
  const nuMax = maxTrueAnomaly(e, qAU, maxRadiusAU);
  const nu = u * nuMax * direction;
  const theta = omega + nu;
  const rAU = Math.min(maxRadiusAU * 1.1, conicRadiusAU(e, qAU, theta, omega));
  const xAU = rAU * Math.cos(theta);
  const yAU = rAU * Math.sin(theta);

  // Finite difference for tangent direction
  const eps = 0.015 * direction;
  const theta2 = omega + nu + eps;
  const r2 = Math.min(maxRadiusAU * 1.1, conicRadiusAU(e, qAU, theta2, omega));
  const dx = r2 * Math.cos(theta2) - xAU;
  const dy = r2 * Math.sin(theta2) - yAU;
  const len = Math.hypot(dx, dy) || 1;

  // Vis-viva equation in km/s (Earth circular orbital speed ~ 29.78 km/s at 1 AU)
  // v^2 = mu * (2/r - (1 - e) / q)
  const term = Math.max(0.05, 2 / Math.max(0.15, rAU) - (1 - e) / Math.max(0.15, qAU));
  const speedKmS = 29.78 * Math.sqrt(term);

  return {
    xAU,
    yAU,
    rAU,
    vxDir: dx / len,
    vyDir: dy / len,
    speedKmS,
  };
}

/**
 * Computes how well the player's fitted (e, q) matches the target's (e, q)
 * on a 0..100 scale, rewarding close alignment in both shape and perihelion.
 */
export function computeFitMatchPercent(
  playerE: number,
  playerQ: number,
  targetE: number,
  targetQ: number
): number {
  const eDiff = Math.abs(playerE - targetE);
  const qDiff = Math.abs(playerQ - targetQ);
  // Weighted normalized error
  const err = (eDiff / 0.55) * 0.62 + (qDiff / 0.65) * 0.38;
  const score = Math.max(0, Math.min(100, Math.round((1 - err) * 100)));
  return score;
}
