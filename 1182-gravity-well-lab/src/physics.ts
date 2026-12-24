import {
  FunnelMetrics,
  MissionResult,
  Point2D,
  TrajectoryPreview,
  WorldData,
} from './types';

/**
 * Computes responsive 2D side-on funnel geometry for the given world and viewport.
 */
export function computeFunnelMetrics(
  world: WorldData,
  width: number,
  height: number,
  isCompact: boolean,
): FunnelMetrics {
  const cx = width * 0.5;
  const isPortrait = height > width;
  // Rim sits in upper-middle area leaving clear room for HUD and escape space above
  const rimY = isPortrait ? height * 0.32 : isCompact ? height * 0.27 : height * 0.26;
  // Available vertical plunge below rim before bottom controls
  const maxDepth = isPortrait ? height * 0.25 : isCompact ? height * 0.36 : height * 0.50;
  const depthPx = Math.max(24, maxDepth * world.depthNorm);

  const halfSpanX = Math.min(width * 0.44, 540);
  const baseNeck = Math.min(width * 0.135, 138);
  const neckPx = Math.max(36, baseNeck * world.neckNorm);

  // Visual planet orb radius at bottom of funnel
  const coreRadius = Math.max(8, Math.min(22, 8 + world.depthNorm * 13));
  const centerY = rimY + depthPx;

  return {
    cx,
    rimY,
    depthPx,
    neckPx,
    coreRadius,
    centerY,
    steepness: world.steepness,
    halfSpanX,
  };
}

/**
 * Side-on gravitational potential curve y(dx) where dx = x - cx.
 * At dx = 0, y = rimY + depthPx (deepest point).
 * As |dx| grows, y -> rimY (flat space / escape horizon).
 */
export function sampleFunnelY(dx: number, metrics: FunnelMetrics): number {
  const r = Math.abs(dx);
  const denom = 1 + Math.pow(r / metrics.neckPx, metrics.steepness);
  return metrics.rimY + metrics.depthPx / denom;
}

/**
 * Launch pad anchor just above the planet core at the funnel center.
 */
export function getLaunchOrigin(metrics: FunnelMetrics): Point2D {
  return {
    x: metrics.cx,
    y: metrics.centerY - metrics.coreRadius - 10,
  };
}

/**
 * Computes the live trajectory preview arc and flight path points.
 * - When launchVelocityKmS >= world.escapeVelocityKmS, the trajectory escapes
 *   out of the funnel rim (turns glowing green!).
 * - When launchVelocityKmS < world.escapeVelocityKmS, the probe climbs up the
 *   funnel wall, hits its peak apex, and slides back down to the center point.
 */
export function computeTrajectoryPreview(
  world: WorldData,
  metrics: FunnelMetrics,
  launchVelocityKmS: number,
  launchAngleDeg: number,
): TrajectoryPreview {
  const origin = getLaunchOrigin(metrics);
  const vEsc = Math.max(world.escapeVelocityKmS, 0.0001);
  const ratio = Math.max(0, launchVelocityKmS / vEsc);
  const willEscape = ratio >= 0.999; // tiny epsilon for floating point slider

  const efficiency = willEscape ? Math.min(1, 1 / Math.max(ratio, 1)) : 0;
  let efficiencyLabel = 'SUB-ESCAPE';
  if (willEscape) {
    if (ratio <= 1.08) efficiencyLabel = 'OPTIMAL FUEL';
    else if (ratio <= 1.25) efficiencyLabel = 'GOOD FUEL';
    else efficiencyLabel = 'EXCESS FUEL';
  }

  const angleRad = (launchAngleDeg * Math.PI) / 180;
  // Horizontal spread factor: steeper angle -> tighter curve; shallower -> wider sweep along rim
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);

  const ascentPoints: Point2D[] = [];
  const slideBackPoints: Point2D[] = [];
  let escapeCrossPoint: Point2D | null = null;

  if (willEscape) {
    // Hyperbolic escape curve breaking cleanly out above the funnel rim
    const steps = 48;
    const excess = Math.min(ratio - 1, 1.0);
    const topTargetY = Math.max(18, metrics.rimY - Math.min(130, metrics.rimY * 0.72));
    const horizontalReach =
      metrics.neckPx * (1.25 + cosA * 1.95) * (1 - excess * 0.16);
    const totalClimb = origin.y - topTargetY;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Smooth launch curvature: starts angled out, curves slightly upward as it escapes the well
      const bend = Math.pow(t, 1.15);
      const x =
        origin.x +
        horizontalReach * (cosA * t * 0.65 + bend * (0.45 + 0.55 * cosA));
      // Vertical rise accelerates gently after clearing the steep throat
      const yProgress = Math.pow(t, 0.86 - excess * 0.08) * (0.82 + 0.18 * sinA);
      const rawY = origin.y - totalClimb * Math.min(1.12, yProgress / 0.96);
      // Ensure point stays above the funnel surface
      const floorY = sampleFunnelY(x - metrics.cx, metrics) - 10;
      const y = Math.min(rawY, floorY);

      const pt = { x, y };
      ascentPoints.push(pt);
      if (!escapeCrossPoint && y <= metrics.rimY) {
        escapeCrossPoint = pt;
      }
    }

    const apexPoint = ascentPoints[ascentPoints.length - 1];
    return {
      willEscape: true,
      ratio,
      efficiency,
      efficiencyLabel,
      ascentPoints,
      slideBackPoints,
      apexPoint,
      escapeCrossPoint,
    };
  }

  // Sub-escape: probe climbs up the funnel wall proportionally to ratio^1.3,
  // reaches apex below the escape rim, then slides back down along the funnel to center.
  const climbFraction = Math.min(0.93, Math.pow(Math.max(ratio, 0.04), 1.25) * 0.94);
  const maxDx = Math.min(
    metrics.halfSpanX * 0.88,
    metrics.neckPx * (0.4 + 2.15 * climbFraction) * (0.65 + 0.65 * cosA),
  );

  // Apex sits slightly above the funnel surface at maxDx, still below rimY
  const funnelAtApex = sampleFunnelY(maxDx, metrics);
  const apexClearance = Math.min(34, (14 + 26 * sinA) * climbFraction);
  const apexY = Math.max(metrics.rimY + 12, funnelAtApex - apexClearance);
  const apexPoint: Point2D = {
    x: origin.x + maxDx,
    y: Math.min(origin.y - 6, apexY),
  };

  // Ascent: ballistic arc from origin to apexPoint
  const ascentSteps = 30;
  // Control point bowed upward according to launch angle
  const ctrlX = origin.x + maxDx * (0.32 + 0.2 * cosA);
  const ctrlY = Math.min(
    origin.y - 16,
    apexPoint.y - (18 + 38 * sinA * climbFraction),
  );
  for (let i = 0; i <= ascentSteps; i++) {
    const t = i / ascentSteps;
    const inv = 1 - t;
    const x = inv * inv * origin.x + 2 * inv * t * ctrlX + t * t * apexPoint.x;
    let y = inv * inv * origin.y + 2 * inv * t * ctrlY + t * t * apexPoint.y;
    const floorY = sampleFunnelY(x - metrics.cx, metrics) - 7;
    y = Math.min(y, floorY);
    ascentPoints.push({ x, y });
  }

  // Slide-back: follows the gravitational funnel contour right back down to the center!
  const slideSteps = 30;
  for (let i = 0; i <= slideSteps; i++) {
    const t = i / slideSteps;
    // Ease-in acceleration as it slides down the steep throat
    const ease = t * t * 0.45 + t * 0.55;
    const dx = maxDx * (1 - ease);
    const x = metrics.cx + dx;
    // Blend from apex clearance down onto the funnel wall, ending at origin
    const clearance = apexClearance * Math.pow(1 - t, 2.2) + 8 * (1 - t);
    const wallY = sampleFunnelY(dx, metrics) - clearance;
    const y = i === slideSteps ? origin.y : Math.min(origin.y, wallY);
    slideBackPoints.push({ x, y });
  }

  return {
    willEscape: false,
    ratio,
    efficiency: 0,
    efficiencyLabel,
    ascentPoints,
    slideBackPoints,
    apexPoint,
    escapeCrossPoint: null,
  };
}

/**
 * Evaluates a completed probe launch and awards base + fuel-efficiency bonus points.
 */
export function evaluateLaunch(
  world: WorldData,
  launchVelocityKmS: number,
): MissionResult {
  const vEsc = world.escapeVelocityKmS;
  const ratio = launchVelocityKmS / Math.max(vEsc, 0.0001);
  const escaped = ratio >= 0.999;

  if (!escaped) {
    const deficit = Math.max(0, vEsc - launchVelocityKmS);
    const pctReached = Math.round(ratio * 100);
    return {
      worldId: world.id,
      escaped: false,
      launchVelocityKmS,
      escapeVelocityKmS: vEsc,
      efficiency: 0,
      basePoints: 0,
      efficiencyBonus: 0,
      totalPoints: 0,
      rank: 'FAIL',
      summary: `Reached ${pctReached}% of escape speed — short by ${
        deficit < 0.1 ? `${(deficit * 1000).toFixed(1)} m/s` : `${deficit.toFixed(2)} km/s`
      }. Gravity pulled the probe back to center!`,
    };
  }

  const efficiency = Math.min(1, 1 / Math.max(ratio, 1));
  const basePoints = 500;
  // Reward precision near 100% escape speed with up to +500 fuel efficiency bonus
  const efficiencyBonus = Math.round(500 * Math.pow(efficiency, 1.35));
  const totalPoints = basePoints + efficiencyBonus;

  let rank: 'S' | 'A' | 'B' | 'C' = 'C';
  if (efficiency >= 0.92) rank = 'S';
  else if (efficiency >= 0.8) rank = 'A';
  else if (efficiency >= 0.65) rank = 'B';

  const effPct = Math.round(efficiency * 100);
  const summary =
    rank === 'S'
      ? `Precision escape! ${effPct}% fuel efficiency — minimal propellant wasted.`
      : rank === 'A'
      ? `Clean escape with ${effPct}% fuel efficiency. Dial closer to the threshold for S-Rank!`
      : `Escaped the gravity well (${effPct}% fuel efficiency), but burned extra fuel.`;

  return {
    worldId: world.id,
    escaped: true,
    launchVelocityKmS,
    escapeVelocityKmS: vEsc,
    efficiency,
    basePoints,
    efficiencyBonus,
    totalPoints,
    rank,
    summary,
  };
}

/**
 * Samples a polyline at normalized parameter t in [0..1], returning position and tangent angle.
 */
export function samplePolyline(
  points: Point2D[],
  t: number,
): { x: number; y: number; angleRad: number } {
  if (points.length === 0) return { x: 0, y: 0, angleRad: -Math.PI / 2 };
  if (points.length === 1) return { x: points[0].x, y: points[0].y, angleRad: -Math.PI / 2 };

  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (points.length - 1);
  const idx = Math.min(points.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const p0 = points[idx];
  const p1 = points[idx + 1];

  return {
    x: p0.x + (p1.x - p0.x) * frac,
    y: p0.y + (p1.y - p0.y) * frac,
    angleRad: Math.atan2(p1.y - p0.y, p1.x - p0.x),
  };
}
