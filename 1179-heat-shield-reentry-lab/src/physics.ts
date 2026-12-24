import { PLANET_ORDER, PLANETS } from './planets';
import {
  BadgeId,
  MissionOutcome,
  MissionReport,
  PlanetConfig,
  PlanetId,
  TelemetryFrame,
} from './types';

export interface FlightSimulation {
  planet: PlanetConfig;
  entryAngleDeg: number;
  initialShieldMm: number;
  t: number; // mission elapsed seconds
  altKm: number;
  v: number; // m/s
  gamma: number; // radians
  theta: number; // radians along limb
  shieldMm: number;
  surfaceTempK: number;
  heatFluxMW: number;
  gLoad: number;
  plasmaIntensity: number;
  radiativeRatio: number;
  chuteDeployed: boolean;
  chuteTimer: number;
  outcome: MissionOutcome;
  peakG: number;
  peakTempK: number;
  peakHeatFluxMW: number;
  peakHeatTimeS: number;
  peakGTimeS: number;
  frames: TelemetryFrame[];
  lastRecordT: number;
}

export function computeShieldMassKg(planet: PlanetConfig, shieldMm: number): number {
  const thicknessM = Math.max(0, shieldMm) / 1000;
  return planet.shieldAreaM2 * thicknessM * planet.shieldDensityKgM3;
}

export function computeTotalMassKg(planet: PlanetConfig, shieldMm: number): number {
  return planet.baseMassKg + computeShieldMassKg(planet, shieldMm);
}

export function createFlightSimulation(
  planet: PlanetConfig,
  entryAngleDeg: number,
  initialShieldMm: number,
): FlightSimulation {
  const gamma = (entryAngleDeg * Math.PI) / 180;
  const sim: FlightSimulation = {
    planet,
    entryAngleDeg,
    initialShieldMm,
    t: 0,
    altKm: planet.entryAltKm,
    v: planet.entrySpeedKmS * 1000,
    gamma,
    theta: 0,
    shieldMm: initialShieldMm,
    surfaceTempK: 260,
    heatFluxMW: 0,
    gLoad: 0,
    plasmaIntensity: 0,
    radiativeRatio: 0,
    chuteDeployed: false,
    chuteTimer: 0,
    outcome: 'pending',
    peakG: 0,
    peakTempK: 260,
    peakHeatFluxMW: 0,
    peakHeatTimeS: 0,
    peakGTimeS: 0,
    frames: [],
    lastRecordT: -1,
  };
  recordFrame(sim);
  return sim;
}

function recordFrame(sim: FlightSimulation): void {
  sim.frames.push({
    t: sim.t,
    altKm: sim.altKm,
    speedKmS: sim.v / 1000,
    gammaDeg: (sim.gamma * 180) / Math.PI,
    thetaRad: sim.theta,
    gLoad: sim.gLoad,
    heatFluxMW: sim.heatFluxMW,
    surfaceTempK: sim.surfaceTempK,
    shieldMm: sim.shieldMm,
    shieldPct: sim.initialShieldMm > 0 ? (sim.shieldMm / sim.initialShieldMm) * 100 : 0,
    plasmaIntensity: sim.plasmaIntensity,
    radiativeRatio: sim.radiativeRatio,
    chuteDeployed: sim.chuteDeployed,
  });
  sim.lastRecordT = sim.t;
}

export function stepFlightSimulation(sim: FlightSimulation, dtSim: number): void {
  if (sim.outcome !== 'pending') return;

  const subStep = 0.04;
  let remaining = Math.min(dtSim, 2.0);
  while (remaining > 1e-6 && sim.outcome === 'pending') {
    const h = Math.min(subStep, remaining);
    integrateSubStep(sim, h);
    remaining -= h;
  }

  if (sim.t - sim.lastRecordT >= 0.25 || sim.outcome !== 'pending') {
    recordFrame(sim);
  }
}

function integrateSubStep(sim: FlightSimulation, dt: number): void {
  const p = sim.planet;
  const rPlanetM = p.radiusKm * 1000;
  const r = rPlanetM + sim.altKm * 1000;

  if (sim.chuteDeployed) {
    sim.chuteTimer += dt;
    sim.t += dt;
    // Gentle parachute descent toward safe splashdown/landing
    sim.v = Math.max(18, sim.v * Math.exp(-0.55 * dt));
    sim.gamma += ((-Math.PI * 0.48) - sim.gamma) * Math.min(1, dt * 1.4);
    sim.altKm = Math.max(0, sim.altKm - (sim.v * dt) / 1000);
    sim.theta += (sim.v * Math.cos(sim.gamma) * dt) / r;
    sim.gLoad = Math.max(1.0, sim.gLoad * Math.exp(-1.5 * dt));
    sim.heatFluxMW *= Math.exp(-2.2 * dt);
    sim.surfaceTempK = 280 + (sim.surfaceTempK - 280) * Math.exp(-1.2 * dt);
    sim.plasmaIntensity *= Math.exp(-3.0 * dt);
    if (sim.chuteTimer >= 8.0 || sim.altKm <= p.deployAltKm * 0.45) {
      sim.outcome = 'safe_landing';
    }
    return;
  }

  const rho = p.rho0 * Math.exp(-Math.max(0, sim.altKm) / p.scaleHeightKm);
  const currentMass = computeTotalMassKg(p, sim.shieldMm);
  const qDyn = 0.5 * rho * sim.v * sim.v;
  const dragAccel = (qDyn * p.cd * p.shieldAreaM2) / currentMass;
  const liftAccel = dragAccel * p.liftToDrag;
  const gLocal = p.surfaceGravity * Math.pow(rPlanetM / r, 2);

  // Convective (Sutton-Graves) + Radiative heating in MW/m^2
  const qConvMW = (p.convectiveCoeff * Math.sqrt(Math.max(0, rho)) * Math.pow(sim.v, 3)) / 1e6;
  const vNorm = sim.v / 10000;
  const qRadMW =
    p.radiativeCoeff *
    Math.pow(Math.max(0, rho) * 120, 0.62) *
    Math.pow(vNorm, 4.2) *
    2.6;
  const totalHeatFluxMW = qConvMW + qRadMW;

  const targetTempK = 260 + 2050 * Math.pow(Math.max(0, totalHeatFluxMW), 0.295);
  const tempAlpha = Math.min(1, dt * 1.8);
  sim.surfaceTempK += (targetTempK - sim.surfaceTempK) * tempAlpha;
  sim.heatFluxMW = totalHeatFluxMW;
  sim.gLoad = dragAccel / 9.81;

  // Visual plasma intensity (0..1.5) and radiative color shift (0..1)
  const fluxScale = p.id === 'jupiter' ? 95 : p.id === 'venus' ? 18 : 6.5;
  sim.plasmaIntensity = Math.min(1.6, Math.pow(totalHeatFluxMW / fluxScale, 0.65));
  sim.radiativeRatio =
    totalHeatFluxMW > 0.2 ? Math.min(1, qRadMW / (totalHeatFluxMW + 0.001)) : 0;

  // Ablation (recession of carbon-phenolic heat shield)
  const ablationThresholdMW = 0.3;
  if (totalHeatFluxMW > ablationThresholdMW) {
    const netFluxW = (totalHeatFluxMW - ablationThresholdMW) * 1e6;
    const massLossRate = netFluxW / p.ablationHeatJPerKg; // kg/(m^2*s)
    const recessionMmS = (massLossRate / p.shieldDensityKgM3) * 1000;
    sim.shieldMm = Math.max(0, sim.shieldMm - recessionMmS * dt);
  }

  // Track peaks
  if (sim.gLoad > sim.peakG) {
    sim.peakG = sim.gLoad;
    sim.peakGTimeS = sim.t;
  }
  if (sim.surfaceTempK > sim.peakTempK) {
    sim.peakTempK = sim.surfaceTempK;
  }
  if (totalHeatFluxMW > sim.peakHeatFluxMW) {
    sim.peakHeatFluxMW = totalHeatFluxMW;
    sim.peakHeatTimeS = sim.t;
  }

  // Planar curved-planet equations of motion
  const dv = (-dragAccel - gLocal * Math.sin(sim.gamma)) * dt;
  const dgamma =
    ((liftAccel + (sim.v * sim.v / r - gLocal) * Math.cos(sim.gamma)) /
      Math.max(sim.v, 25)) *
    dt;
  const dr = sim.v * Math.sin(sim.gamma) * dt;
  const dtheta = (sim.v * Math.cos(sim.gamma) * dt) / r;

  sim.v = Math.max(15, sim.v + dv);
  sim.gamma = Math.max(-Math.PI * 0.49, Math.min(Math.PI * 0.45, sim.gamma + dgamma));
  sim.altKm = Math.max(0, sim.altKm + dr / 1000);
  sim.theta += dtheta;
  sim.t += dt;

  // Outcome checks
  if (sim.shieldMm <= 0.001) {
    sim.shieldMm = 0;
    sim.outcome = 'burn_up';
    return;
  }

  if (sim.gLoad > p.maxG) {
    sim.outcome = 'structural_g';
    return;
  }

  if (sim.t > 5 && sim.gamma > 0.01 && sim.altKm > p.entryAltKm + 6) {
    sim.outcome = 'skip_out';
    return;
  }

  if (sim.altKm <= p.deployAltKm) {
    if (sim.v <= p.maxDeploySpeedMs) {
      sim.chuteDeployed = true;
      sim.chuteTimer = 0;
    } else {
      sim.outcome = 'impact_fast';
      return;
    }
  } else if (
    sim.t > 20 &&
    sim.v <= p.maxDeploySpeedMs * 0.9 &&
    sim.altKm <= p.entryAltKm * 0.58 &&
    sim.gamma < -0.05
  ) {
    // Hypersonic braking complete — deploy drogue & main parachute cleanly
    sim.chuteDeployed = true;
    sim.chuteTimer = 0;
  }

  // Failsafe max flight time (in case of ultra-slow high-altitude lofting)
  if (sim.t > 650) {
    if (sim.gamma >= 0 && sim.altKm > p.entryAltKm * 0.75) {
      sim.outcome = 'skip_out';
    } else {
      sim.chuteDeployed = true;
    }
  }
}

export interface PreviewPoint {
  altKm: number;
  thetaRad: number;
}

export function predictTrajectoryArc(
  planet: PlanetConfig,
  entryAngleDeg: number,
  shieldMm: number,
): { points: PreviewPoint[]; outcome: MissionOutcome } {
  const sim = createFlightSimulation(planet, entryAngleDeg, shieldMm);
  const points: PreviewPoint[] = [{ altKm: sim.altKm, thetaRad: sim.theta }];
  let steps = 0;
  while (sim.outcome === 'pending' && steps < 420) {
    stepFlightSimulation(sim, 0.8);
    points.push({ altKm: sim.altKm, thetaRad: sim.theta });
    steps++;
  }
  return { points, outcome: sim.outcome };
}

export function buildMissionReport(
  sim: FlightSimulation,
  alreadyCompleted: PlanetId[],
): MissionReport {
  const p = sim.planet;
  const finalShieldPct =
    sim.initialShieldMm > 0 ? (sim.shieldMm / sim.initialShieldMm) * 100 : 0;
  const ablatedMm = Math.max(0, sim.initialShieldMm - sim.shieldMm);
  const shieldMassAblatedKg = computeShieldMassKg(p, ablatedMm);

  let outcomeTitle = '';
  let outcomeExplanation = '';

  switch (sim.outcome) {
    case 'safe_landing':
      outcomeTitle = p.successLabel;
      outcomeExplanation = `Nominal atmospheric entry! Your probe braked safely through ${p.name}’s sky with ${finalShieldPct.toFixed(0)}% heat shield remaining.`;
      break;
    case 'skip_out':
      outcomeTitle = 'Skip-Out Into Space';
      outcomeExplanation = `Your entry angle (${sim.entryAngleDeg.toFixed(1)}°) was too shallow. Upper-atmosphere lift and planetary curvature bounced the probe back into space. Try a steeper (more negative) angle!`;
      break;
    case 'burn_up':
      outcomeTitle = 'Heat-Shield Burn-Through';
      outcomeExplanation = `The carbon-phenolic shield ablated completely at ${sim.altKm.toFixed(1)} km altitude. Increase shield thickness or use a shallower angle to reduce peak heat flux!`;
      break;
    case 'structural_g':
      outcomeTitle = 'Structural G-Load Failure';
      outcomeExplanation = `Deceleration spiked to ${sim.peakG.toFixed(1)} g (limit: ${p.maxG} g). Diving too steeply into dense air slammed the brakes too hard—try a shallower entry angle!`;
      break;
    case 'impact_fast':
      outcomeTitle = 'Too Fast for Parachute';
      outcomeExplanation = `The probe reached ${p.deployAltKm} km altitude still moving at ${(sim.v / 1000).toFixed(2)} km/s! On ${p.name}, try a shallower corridor for longer air braking or trim excess heat-shield mass.`;
      break;
    default:
      outcomeTitle = 'Telemetry Incomplete';
      outcomeExplanation = 'Simulation ended before mission resolution.';
      break;
  }

  const badgesEarned: BadgeId[] = [];
  let scoreAwarded = 0;
  let newlyUnlockedPlanet: PlanetId | null = null;

  if (sim.outcome === 'safe_landing') {
    badgesEarned.push('mission_cleared');
    scoreAwarded += 500;

    if (sim.peakG <= p.maxG * 0.72) {
      badgesEarned.push('corridor_ace');
      scoreAwarded += 250;
    }
    if (finalShieldPct >= 25) {
      badgesEarned.push('thermal_survivor');
      scoreAwarded += 250;
    }
    if (sim.initialShieldMm <= p.minimalistShieldMm) {
      badgesEarned.push('minimalist_shield');
      scoreAwarded += 300;
    }

    // Bonus for efficiency & planet difficulty
    const idx = PLANET_ORDER.indexOf(p.id);
    scoreAwarded += idx * 200 + Math.round(finalShieldPct * 2);

    if (!alreadyCompleted.includes(p.id)) {
      const nextIdx = idx + 1;
      if (nextIdx < PLANET_ORDER.length) {
        const nextId = PLANET_ORDER[nextIdx];
        if (!alreadyCompleted.includes(nextId)) {
          newlyUnlockedPlanet = nextId;
        }
      }
    }
  } else {
    // Small telemetry science credit even on failed tests so students feel encouraged to iterate!
    scoreAwarded = 50;
  }

  return {
    planetId: p.id,
    outcome: sim.outcome,
    outcomeTitle,
    outcomeExplanation,
    entryAngleDeg: sim.entryAngleDeg,
    initialShieldMm: sim.initialShieldMm,
    finalShieldMm: sim.shieldMm,
    finalShieldPct,
    shieldMassAblatedKg,
    peakG: sim.peakG,
    peakTempK: sim.peakTempK,
    peakHeatFluxMW: sim.peakHeatFluxMW,
    peakHeatTimeS: sim.peakHeatTimeS,
    peakGTimeS: sim.peakGTimeS,
    flightDurationS: sim.t,
    badgesEarned,
    scoreAwarded,
    newlyUnlockedPlanet,
  };
}

export function getPlanet(id: PlanetId): PlanetConfig {
  return PLANETS[id];
}
