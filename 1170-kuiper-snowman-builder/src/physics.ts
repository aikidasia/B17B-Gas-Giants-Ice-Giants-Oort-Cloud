import type { MissionConfig, TrajectoryPrediction, Vec2 } from './types';

// Scale: 1.0 m/s = 48 virtual world units per second
export const UNITS_PER_MS = 48;
export const FIXED_DT = 1 / 60;
const SOFTENING_SQ = 900; // prevents gravity singularities

export interface BodyState {
  x: number;
  y: number;
  vx: number; // world units / s
  vy: number; // world units / s
}

export function launchVelocityVector(speedMs: number, angleDeg: number): Vec2 {
  const rad = (angleDeg * Math.PI) / 180;
  // Positive angleDeg tilts upward on screen (negative Y)
  return {
    x: Math.cos(rad) * speedMs * UNITS_PER_MS,
    y: -Math.sin(rad) * speedMs * UNITS_PER_MS,
  };
}

export function speedMsFromVel(vx: number, vy: number): number {
  return Math.hypot(vx, vy) / UNITS_PER_MS;
}

export function getDustDragAt(x: number, y: number, mission: MissionConfig): number {
  let totalDrag = 0;
  for (const cloud of mission.dustClouds) {
    const d = Math.hypot(x - cloud.x, y - cloud.y);
    if (d < cloud.radius) {
      // Smooth bell profile: denser at center, softer at edge
      const norm = 1 - d / cloud.radius;
      totalDrag += cloud.drag * (0.35 + 0.65 * norm);
    }
  }
  return totalDrag;
}

export function stepLobePhysics(body: BodyState, mission: MissionConfig, dt: number): {
  inDust: boolean;
  distToTarget: number;
  speedMs: number;
} {
  const dx = mission.targetPos.x - body.x;
  const dy = mission.targetPos.y - body.y;
  const distSq = dx * dx + dy * dy;
  const dist = Math.sqrt(distSq);

  // Gravitational pull from the larger target lobe
  const invDist = dist > 0.001 ? 1 / dist : 0;
  const gravAccel = mission.gravityStrength / (distSq + SOFTENING_SQ);
  const axGrav = dx * invDist * gravAccel;
  const ayGrav = dy * invDist * gravAccel;

  // Solar wind drift (configured in m/s per second)
  const axWind = mission.solarWind.x * UNITS_PER_MS;
  const ayWind = mission.solarWind.y * UNITS_PER_MS;

  body.vx += (axGrav + axWind) * dt;
  body.vy += (ayGrav + ayWind) * dt;

  // Protoplanetary dust cloud drag
  const drag = getDustDragAt(body.x, body.y, mission);
  if (drag > 0) {
    const damp = Math.exp(-drag * dt);
    body.vx *= damp;
    body.vy *= damp;
  }

  body.x += body.vx * dt;
  body.y += body.vy * dt;

  const newDist = Math.hypot(mission.targetPos.x - body.x, mission.targetPos.y - body.y);
  return {
    inDust: drag > 0.01,
    distToTarget: newDist,
    speedMs: speedMsFromVel(body.vx, body.vy),
  };
}

export function predictTrajectory(
  mission: MissionConfig,
  speedMs: number,
  angleDeg: number,
  maxSteps = 480
): TrajectoryPrediction {
  const vel = launchVelocityVector(speedMs, angleDeg);
  const body: BodyState = {
    x: mission.smallStart.x,
    y: mission.smallStart.y,
    vx: vel.x,
    vy: vel.y,
  };

  const points: Vec2[] = [{ x: body.x, y: body.y }];
  const contactDist = mission.smallRadius + mission.targetRadius - 4;
  let minDist = Math.hypot(mission.targetPos.x - body.x, mission.targetPos.y - body.y);
  let sweptAngle = 0;
  let prevTheta = Math.atan2(body.y - mission.targetPos.y, body.x - mission.targetPos.x);

  for (let i = 1; i <= maxSteps; i++) {
    const res = stepLobePhysics(body, mission, FIXED_DT);
    if (res.distToTarget < minDist) minDist = res.distToTarget;

    if (i % 4 === 0) {
      points.push({ x: body.x, y: body.y });
    }

    // Track orbital sweep around target
    const theta = Math.atan2(body.y - mission.targetPos.y, body.x - mission.targetPos.x);
    let dTheta = theta - prevTheta;
    if (dTheta > Math.PI) dTheta -= Math.PI * 2;
    if (dTheta < -Math.PI) dTheta += Math.PI * 2;
    sweptAngle += Math.abs(dTheta);
    prevTheta = theta;

    if (res.distToTarget <= contactDist) {
      points.push({ x: body.x, y: body.y });
      return {
        points,
        outcome: 'hit',
        impactSpeedMs: res.speedMs,
        minDist: res.distToTarget,
        hitPoint: { x: body.x, y: body.y },
      };
    }

    // Out of playable sector
    if (Math.abs(body.x) > 560 || Math.abs(body.y) > 360) {
      return {
        points,
        outcome: sweptAngle > 1.6 ? 'orbit' : 'miss',
        impactSpeedMs: res.speedMs,
        minDist,
        hitPoint: null,
      };
    }
  }

  return {
    points,
    outcome: sweptAngle > 1.4 || minDist < contactDist * 2.4 ? 'orbit' : 'miss',
    impactSpeedMs: speedMsFromVel(body.vx, body.vy),
    minDist,
    hitPoint: null,
  };
}
