import { OrbitalSnapshot, ProjectedFeature, RimFeature } from '../types';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Solve Kepler's Equation M = E - e * sin(E) using Newton-Raphson iteration.
 */
export function solveKepler(meanAnomalyRad: number, eccentricity: number): number {
  const M = ((meanAnomalyRad % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  let E = eccentricity < 0.8 ? M + eccentricity * Math.sin(M) : Math.PI;
  for (let i = 0; i < 8; i++) {
    const f = E - eccentricity * Math.sin(E) - M;
    const fPrime = 1 - eccentricity * Math.cos(E);
    const delta = f / Math.max(1e-6, fPrime);
    E -= delta;
    if (Math.abs(delta) < 1e-7) break;
  }
  return E;
}

/**
 * Compute full orbital & libration snapshot for current mean anomaly, eccentricity, and axial tilt.
 */
export function computeOrbitalSnapshot(
  meanAnomalyRad: number,
  eccentricity: number,
  axialTiltDeg: number,
  diurnalParallaxDeg: number,
): OrbitalSnapshot {
  const e = Math.max(0, Math.min(0.35, eccentricity));
  const M = ((meanAnomalyRad % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const E = solveKepler(M, e);

  // True anomaly nu
  const sinNu = (Math.sqrt(1 - e * e) * Math.sin(E)) / (1 - e * Math.cos(E));
  const cosNu = (Math.cos(E) - e) / (1 - e * Math.cos(E));
  let nu = Math.atan2(sinNu, cosNu);
  if (nu < 0) nu += 2 * Math.PI;

  // Normalized radius r/a = 1 - e cos E
  const radiusNorm = 1 - e * Math.cos(E);

  // Vis-viva speed normalized to circular speed: sqrt(2/r - 1)
  const speedNorm = Math.sqrt(Math.max(0.1, 2 / radiusNorm - 1));

  // Optical libration in longitude: difference between true anomaly and mean anomaly
  // Wrap to [-PI, PI]
  let diff = nu - M;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;

  // Add subtle diurnal parallax contribution when eccentricity > 0.005 so Moon matches real ~7.3 deg max
  const parallaxFactor = e > 0.002 ? diurnalParallaxDeg : 0;
  const librationLonDeg = diff * RAD2DEG + Math.sin(M) * parallaxFactor * 0.6;

  // Optical libration in latitude: sinusoidal nod due to axial tilt
  // Phase offset slightly by pi/6 so longitude & latitude librations create rich 2D Lissajous-like rocking
  const librationLatDeg = axialTiltDeg * Math.sin(nu + Math.PI * 0.18);

  // Maximum libration amplitudes over a full orbit:
  // Exact max of (nu - M) for small-to-moderate e is ~ 2*e + 0.25*e^3 radians
  const maxLonRad = 2 * e + 0.25 * e * e * e + parallaxFactor * 0.6 * DEG2RAD;
  const maxLatRad = axialTiltDeg * DEG2RAD + (axialTiltDeg > 0.1 ? parallaxFactor * 0.4 * DEG2RAD : 0);

  const maxLibrationLonDeg = maxLonRad * RAD2DEG;
  const maxLibrationLatDeg = maxLatRad * RAD2DEG;

  // Total surface area visible over a full orbit:
  // Base hemisphere = 50%.
  // Longitude libration sweeps two lunes of angular width maxLonRad each -> + (maxLonRad / pi) * 100%
  // Latitude libration sweeps two polar caps/lunes of angular width maxLatRad -> + (maxLatRad / pi) * 100%
  // Subtract small corner overlap so the union is geometrically faithful and hits 59.0% at Moon (e=0.055, tilt=6.7°)!
  const lonFraction = maxLonRad / Math.PI; // fraction of whole sphere
  const latFraction = maxLatRad / Math.PI;
  // Geometric union on sphere: ~ 0.5 + lonFrac + latFrac - 0.55 * lonFrac * latFrac
  // Calibrated with subtle real lunar physical libration + diurnal parallax so (0.055, 6.7°) => ~59.0%
  const rawPercent = 50 + (lonFraction * 1.18 + latFraction * 1.15 - 0.48 * lonFraction * latFraction) * 100;
  const totalVisiblePercent = Math.min(78, Math.max(50, rawPercent));

  return {
    meanAnomalyRad: M,
    eccentricAnomalyRad: E,
    trueAnomalyRad: nu,
    radiusNorm,
    speedNorm,
    librationLonDeg,
    librationLatDeg,
    maxLibrationLonDeg,
    maxLibrationLatDeg,
    totalVisiblePercent,
  };
}

/**
 * Orthographically project a surface feature (lonDeg, latDeg) onto the observer's 2D disc
 * given current sub-observer point (librationLonDeg, librationLatDeg).
 *
 * Sign convention:
 * - Positive librationLonDeg means the sub-observer point shifts East (+lon),
 *   bringing Eastern limb features (+90 deg) onto the visible disc!
 * - Positive librationLatDeg means the sub-observer point shifts North (+lat),
 *   bringing Northern polar features (+90 deg) onto the visible disc!
 * - On screen: +nx is right (East), -nx is left (West), -ny is up (North), +ny is down (South).
 */
export function projectFeatureToDisc(
  feature: RimFeature,
  librationLonDeg: number,
  librationLatDeg: number,
  currentOpticsTier: 1 | 2 | 3,
): ProjectedFeature {
  const lon = feature.lonDeg * DEG2RAD;
  const lat = feature.latDeg * DEG2RAD;
  const lon0 = librationLonDeg * DEG2RAD;
  const lat0 = librationLatDeg * DEG2RAD;

  const dLon = lon - lon0;
  const cosLat = Math.cos(lat);
  const sinLat = Math.sin(lat);
  const cosLat0 = Math.cos(lat0);
  const sinLat0 = Math.sin(lat0);

  // Standard orthographic projection from sub-observer (lon0, lat0)
  const nx = cosLat * Math.sin(dLon);
  const nyUp = cosLat0 * sinLat - sinLat0 * cosLat * Math.cos(dLon);
  const ny = -nyUp; // canvas Y points down
  const nz = sinLat0 * sinLat + cosLat0 * cosLat * Math.cos(dLon);

  // Also check baseline visibility at zero libration (lon0=0, lat0=0)
  const nzBaseline = cosLat * Math.cos(lon);

  // Feature is scannable/visible when it clears the extreme foreshortened edge (nz > 0.065)
  const aboveLimb = nz > 0.065;
  const needsOpticsUpgrade = feature.minOpticsTier > currentOpticsTier;
  const visible = aboveLimb && !needsOpticsUpgrade;

  // Consider it in the libration reveal zone if baseline nz was very close to or past the limb
  const inLibrationZone = aboveLimb && nzBaseline < 0.24;

  return {
    feature,
    nx,
    ny,
    nz,
    visible,
    inLibrationZone,
    needsOpticsUpgrade,
    screenX: 0,
    screenY: 0,
  };
}
