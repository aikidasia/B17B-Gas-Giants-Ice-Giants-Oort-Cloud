import { CONTEXT_POPUPS, TUTORIAL_STEPS } from '../data/education';
import type {
  GameState,
  InputState,
  LayerId,
  ShieldMode,
  Waypoint,
  WaypointKind,
} from '../types';

export const GANYMEDE_RADIUS = 112;
export const LAYER_RADII: { id: LayerId; inner: number; outer: number }[] = [
  { id: 'core', inner: 0, outer: 34 },
  { id: 'mantle', inner: 34, outer: 66 },
  { id: 'ice_hp', inner: 66, outer: 88 },
  { id: 'ocean', inner: 88, outer: 101 },
  { id: 'crust', inner: 101, outer: GANYMEDE_RADIUS },
];

export const ORBIT_MIN_R = GANYMEDE_RADIUS + 24;
export const ORBIT_MAX_R = 320;
const GRAVITY_MU = 1_450_000; // tuned for graceful ~10-14s circular orbit at r=210

export interface SimCallbacks {
  onDataPing: (progress: number) => void;
  onWaypointComplete: () => void;
  onRadioAlert: () => void;
  onThruster: () => void;
  onCoreWarning: () => void;
  onPhaseComplete: () => void;
  onPopupOpened: () => void;
}

let waypointSeq = 1;

export function createInitialState(highScore = 0): GameState {
  const startR = 205;
  const circularSpeed = Math.sqrt(GRAVITY_MU / startR);

  const state: GameState = {
    screen: 'title',
    paused: false,
    time: 0,
    score: 0,
    highScore,
    shieldMode: 'balanced',
    interior: {
      radioactiveDecay: 52,
      tidalFriction: 48,
      coreTemp: 55,
      coreSpin: 0.85,
      magneticField: 78,
      auroraIntensity: 0.78,
      status: 'optimal',
      tidalCyclePhase: 0,
      imbalanceTimer: 0,
    },
    probe: {
      x: startR,
      y: 0,
      vx: 0,
      vy: -circularSpeed,
      angle: -Math.PI / 2,
      thrusting: false,
      stabilizing: false,
      integrity: 100,
      trail: [],
      scanningWaypointId: null,
    },
    waypoints: [],
    flare: {
      phase: 'calm',
      timer: 22,
      intensity: 0,
      surgeCount: 0,
      waveOffset: 0,
    },
    mission: {
      phase: 1,
      phaseTitle: 'Phase 1: Core Dynamo & First Pass',
      phaseGoal: 'Keep Core Temp optimal & scan 3 Science Zones (0/300 Data)',
      scienceData: 0,
      targetData: 300,
      waypointsCompleted: 0,
      flaresSurvived: 0,
      discoveredLayers: [],
    },
    selectedLayer: null,
    activePopup: null,
    seenPopups: [],
    tutorialStep: -1,
    statusBanner: 'ORBITAL INSERTION NOMINAL — STEER INTO GLOWING SCIENCE ZONES',
    bannerTone: 'info',
    bannerTimer: 5,
    edgeGlowPulse: 0,
    damageFlash: 0,
    scanBeamTarget: null,
  };

  ensureWaypoints(state);
  return state;
}

export function startNewMission(state: GameState, showTutorial: boolean): void {
  const hs = state.highScore;
  const fresh = createInitialState(hs);
  Object.assign(state, fresh);
  state.screen = 'playing';

  if (showTutorial) {
    state.tutorialStep = 0;
    state.activePopup = TUTORIAL_STEPS[0];
    state.paused = false;
  } else {
    state.tutorialStep = -1;
    state.activePopup = null;
    state.paused = false;
  }
}

export function hitTestLayer(worldX: number, worldY: number): LayerId | null {
  const dist = Math.hypot(worldX, worldY);
  if (dist > GANYMEDE_RADIUS + 4) return null;
  for (const layer of LAYER_RADII) {
    if (dist >= layer.inner && dist <= layer.outer) {
      return layer.id;
    }
  }
  return 'crust';
}

export function setShieldMode(state: GameState, mode: ShieldMode): void {
  state.shieldMode = mode;
}

export function triggerSolarFlareNow(state: GameState, cb?: SimCallbacks): void {
  if (state.flare.phase !== 'calm') return;
  state.flare.phase = 'warning';
  state.flare.timer = 4.2;
  state.flare.surgeCount += 1;
  state.statusBanner = 'SOLAR FLARE SURGE INCOMING — REROUTE SHIELDS TO PROBE!';
  state.bannerTone = 'alert';
  state.bannerTimer = 4.5;
  cb?.onRadioAlert();

  if (!state.seenPopups.includes('first_flare') && state.screen === 'playing' && !state.activePopup) {
    state.seenPopups.push('first_flare');
    state.activePopup = CONTEXT_POPUPS.first_flare;
    cb?.onPopupOpened();
  }
}

function makeWaypoint(kind: WaypointKind, existing: Waypoint[]): Waypoint {
  const id = `wp_${waypointSeq++}`;
  // Pick a clean orbital position tailored to the scientific phenomenon
  let x = 0;
  let y = 0;
  let label = '';
  let shortLabel = '';
  let color = '#38e8ff';
  let dataReward = 95;
  let scoreReward = 250;
  let radius = 34;
  let isBonus = false;

  if (kind === 'aurora_north') {
    const jitter = (Math.random() - 0.5) * 44;
    x = jitter;
    y = -172 - Math.random() * 24;
    label = 'North Aurora Oval';
    shortLabel = 'AURORA N';
    color = '#42ffb8';
    dataReward = 110;
    scoreReward = 300;
  } else if (kind === 'aurora_south') {
    const jitter = (Math.random() - 0.5) * 44;
    x = jitter;
    y = 172 + Math.random() * 24;
    label = 'South Aurora Oval';
    shortLabel = 'AURORA S';
    color = '#42ffb8';
    dataReward = 110;
    scoreReward = 300;
  } else if (kind === 'magnetopause') {
    const angle = Math.PI + (Math.random() - 0.5) * 1.1; // Jupiter-facing bow shock side (left)
    const r = 248 + Math.random() * 24;
    x = Math.cos(angle) * r;
    y = Math.sin(angle) * r;
    label = 'Magnetopause Boundary';
    shortLabel = 'MAGNETOPAUSE';
    color = '#58c4ff';
    dataReward = 120;
    scoreReward = 320;
  } else if (kind === 'ocean_radar') {
    const angle = (Math.random() - 0.5) * 1.4; // Right cutaway hemisphere
    const r = 166 + Math.random() * 22;
    x = Math.cos(angle) * r;
    y = Math.sin(angle) * r;
    label = 'Subsurface Ocean Radar';
    shortLabel = 'OCEAN RADAR';
    color = '#38d2ff';
    dataReward = 100;
    scoreReward = 280;
  } else {
    // flare_crest
    const angle = Math.PI + (Math.random() - 0.5) * 0.9;
    const r = 225;
    x = Math.cos(angle) * r;
    y = Math.sin(angle) * r;
    label = 'Flare Crest (2× Bonus)';
    shortLabel = 'FLARE CREST';
    color = '#ffbe3d';
    dataReward = 180;
    scoreReward = 550;
    radius = 38;
    isBonus = true;
  }

  // Avoid overlapping an existing waypoint
  for (const other of existing) {
    if (Math.hypot(other.x - x, other.y - y) < 88) {
      const altAngle = Math.atan2(y, x) + 0.9;
      const r = Math.hypot(x, y);
      x = Math.cos(altAngle) * r;
      y = Math.sin(altAngle) * r;
    }
  }

  return {
    id,
    kind,
    label,
    shortLabel,
    x,
    y,
    radius,
    progress: 0,
    dataReward,
    scoreReward,
    color,
    isBonus,
  };
}

function ensureWaypoints(state: GameState): void {
  const nonBonus = state.waypoints.filter((w) => !w.isBonus);
  const desiredCount = state.mission.phase === 1 ? 2 : 3;
  const pool: WaypointKind[] = [
    'aurora_north',
    'ocean_radar',
    'magnetopause',
    'aurora_south',
  ];

  while (nonBonus.length < desiredCount) {
    const existingKinds = new Set(state.waypoints.map((w) => w.kind));
    const available = pool.filter((k) => !existingKinds.has(k));
    const pick =
      available.length > 0
        ? available[Math.floor(Math.random() * available.length)]
        : pool[Math.floor(Math.random() * pool.length)];
    const wp = makeWaypoint(pick, state.waypoints);
    state.waypoints.push(wp);
    nonBonus.push(wp);
  }
}

function updateMissionPhase(state: GameState, cb?: SimCallbacks): void {
  const m = state.mission;
  if (m.phase === 1 && m.scienceData >= 300) {
    m.phase = 2;
    m.phaseTitle = 'Phase 2: Magnetosphere & Ocean Survey';
    m.targetData = 700;
    state.score += 400;
    state.statusBanner = 'PHASE 2 UNLOCKED — MAP MAGNETOPAUSE & SURVIVE SOLAR FLARE!';
    state.bannerTone = 'success';
    state.bannerTimer = 5;
    cb?.onPhaseComplete();
    ensureWaypoints(state);
    // Queue a solar flare soon so Phase 2 feels dramatic
    if (state.flare.phase === 'calm' && state.flare.timer > 8) {
      state.flare.timer = 7.5;
    }
  } else if (m.phase === 2 && m.scienceData >= 700) {
    m.phase = 3;
    m.phaseTitle = 'Phase 3: High-Energy Solar Storm Survey';
    m.targetData = 1150;
    state.score += 600;
    state.statusBanner = 'FINAL PHASE — COMPLETE LUNAR ORBIT SURVEY (1150 DATA)!';
    state.bannerTone = 'success';
    state.bannerTimer = 5;
    cb?.onPhaseComplete();
    if (state.flare.phase === 'calm' && state.flare.timer > 6) {
      state.flare.timer = 5.5;
    }
  } else if (m.phase === 3 && m.scienceData >= 1150) {
    state.score += 1000 + Math.round(state.probe.integrity * 5);
    if (state.score > state.highScore) {
      state.highScore = state.score;
    }
    state.screen = 'victory';
    state.paused = false;
    cb?.onPhaseComplete();
  }

  // Keep goal text crisp and up-to-date
  if (m.phase === 1) {
    m.phaseGoal = `Balance Core & scan Science Zones (${Math.min(m.scienceData, m.targetData)}/${m.targetData} Data)`;
  } else if (m.phase === 2) {
    m.phaseGoal = `Survey Aurora, Ocean & Magnetopause (${Math.min(m.scienceData, m.targetData)}/${m.targetData} Data)`;
  } else {
    m.phaseGoal = `Survive Solar Storm & finish Survey (${Math.min(m.scienceData, m.targetData)}/${m.targetData} Data)`;
  }
}

export function stepSimulation(
  state: GameState,
  dtRaw: number,
  input: InputState,
  cb?: SimCallbacks,
): void {
  const dt = Math.min(Math.max(dtRaw, 0), 0.05);
  if (dt <= 0) return;

  // On title screen, run gentle live showcase orbit without alerts/damage
  if (state.screen === 'title') {
    state.time += dt;
    state.interior.tidalCyclePhase += dt * 0.25;
    state.edgeGlowPulse = (Math.sin(state.time * 2.1) + 1) * 0.5;
    const r = 205;
    const omega = 0.42;
    const theta = state.time * omega;
    state.probe.x = Math.cos(theta) * r;
    state.probe.y = Math.sin(theta) * r;
    state.probe.vx = -Math.sin(theta) * r * omega;
    state.probe.vy = Math.cos(theta) * r * omega;
    state.probe.angle = Math.atan2(state.probe.vy, state.probe.vx);
    state.probe.trail.push({ x: state.probe.x, y: state.probe.y });
    if (state.probe.trail.length > 55) state.probe.trail.shift();
    return;
  }

  if (state.screen !== 'playing' || state.paused) return;

  state.time += dt;
  state.edgeGlowPulse = (Math.sin(state.time * 2.6) + 1) * 0.5;
  state.damageFlash = Math.max(0, state.damageFlash - dt * 2.2);
  if (state.bannerTimer > 0) {
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);
  }

  // 1. Interior Thermal & Dynamo Model
  const inter = state.interior;
  inter.tidalCyclePhase += dt * (state.mission.phase >= 2 ? 0.19 : 0.12);
  // Subtle Jupiter orbital eccentricity pull + solar flare induction heating
  const jupiterDrift = Math.sin(inter.tidalCyclePhase) * 9.5;
  const flareHeat = state.flare.phase === 'active' ? 11 * state.flare.intensity : 0;
  const targetTemp = Math.max(
    5,
    Math.min(
      100,
      inter.radioactiveDecay * 0.54 + inter.tidalFriction * 0.54 + jupiterDrift + flareHeat,
    ),
  );
  inter.coreTemp += (targetTemp - inter.coreTemp) * Math.min(1, dt * 1.25);

  if (inter.coreTemp < 40) {
    inter.status = 'cold';
  } else if (inter.coreTemp > 70) {
    inter.status = 'hot';
  } else {
    inter.status = 'optimal';
  }

  // Core spin & intrinsic magnetic field
  const tempIdealDist = Math.abs(inter.coreTemp - 55);
  const targetSpin =
    inter.status === 'cold'
      ? Math.max(0.12, 0.8 - (40 - inter.coreTemp) * 0.025)
      : inter.status === 'hot'
        ? Math.max(0.45, 0.95 - (inter.coreTemp - 70) * 0.018)
        : Math.min(1.0, 0.88 + (15 - tempIdealDist) * 0.008);

  inter.coreSpin += (targetSpin - inter.coreSpin) * Math.min(1, dt * 1.4);

  const coreShieldBoost = state.shieldMode === 'core' ? 22 : state.shieldMode === 'balanced' ? 8 : 0;
  const flareCompression = state.flare.phase === 'active' ? 18 * state.flare.intensity : 0;
  const targetMag = Math.max(
    12,
    Math.min(100, inter.coreSpin * 86 + coreShieldBoost - flareCompression),
  );
  inter.magneticField += (targetMag - inter.magneticField) * Math.min(1, dt * 1.8);

  // Mini-aurora intensity rises with magnetic field and flares
  const targetAurora = Math.min(
    1,
    (inter.magneticField / 100) * 0.85 + (state.flare.phase === 'active' ? 0.35 : 0),
  );
  inter.auroraIntensity += (targetAurora - inter.auroraIntensity) * Math.min(1, dt * 2.2);

  // Imbalance warning & contextual popup
  if (inter.status !== 'optimal') {
    inter.imbalanceTimer += dt;
    if (inter.imbalanceTimer > 3.2) {
      cb?.onCoreWarning();
      if (!state.seenPopups.includes('first_imbalance') && !state.activePopup) {
        state.seenPopups.push('first_imbalance');
        state.activePopup = CONTEXT_POPUPS.first_imbalance;
        cb?.onPopupOpened();
      }
    }
  } else {
    inter.imbalanceTimer = Math.max(0, inter.imbalanceTimer - dt * 2);
  }

  // 2. Solar Flare Surge Cycle
  const flare = state.flare;
  flare.timer -= dt;
  if (flare.phase === 'calm') {
    flare.intensity = Math.max(0, flare.intensity - dt * 1.2);
    if (flare.timer <= 0) {
      triggerSolarFlareNow(state, cb);
      if (state.paused) return;
    }
  } else if (flare.phase === 'warning') {
    flare.intensity = Math.min(0.45, flare.intensity + dt * 0.25);
    if (flare.timer <= 0) {
      flare.phase = 'active';
      flare.timer = 8.5;
      state.statusBanner = 'SOLAR FLARE SURGE ACTIVE — COLLECT GOLD FLARE CREST FOR 2× DATA!';
      state.bannerTone = 'alert';
      state.bannerTimer = 4;
      // Spawn bonus Flare Crest waypoint
      if (!state.waypoints.some((w) => w.kind === 'flare_crest')) {
        const crest = makeWaypoint('flare_crest', state.waypoints);
        crest.expiresAt = state.time + 9.0;
        state.waypoints.push(crest);
      }
    }
  } else if (flare.phase === 'active') {
    flare.intensity = Math.min(1, flare.intensity + dt * 1.8);
    flare.waveOffset = (flare.waveOffset + dt * 260) % 900;
    if (flare.timer <= 0) {
      flare.phase = 'calm';
      flare.timer = state.mission.phase === 3 ? 16 : 23;
      state.mission.flaresSurvived += 1;
      state.score += 180;
      state.waypoints = state.waypoints.filter((w) => !w.isBonus);
      state.statusBanner = 'SOLAR FLARE PASSED — MAGNETOSPHERE STABILIZING (+180 SCORE)';
      state.bannerTone = 'success';
      state.bannerTimer = 3.8;
    }
  }

  // 3. Orbital Probe Steering & Physics
  const probe = state.probe;
  const dist = Math.max(1, Math.hypot(probe.x, probe.y));
  const nx = probe.x / dist;
  const ny = probe.y / dist;

  // Gravity toward Ganymede
  const gravAccel = GRAVITY_MU / (dist * dist);
  let ax = -nx * gravAccel;
  let ay = -ny * gravAccel;

  // Player thruster input
  const thrustPower = 195;
  let thrustX = 0;
  let thrustY = 0;

  if (input.left) thrustX -= 1;
  if (input.right) thrustX += 1;
  if (input.up) thrustY -= 1;
  if (input.down) thrustY += 1;

  if (input.pointerActive && input.pointerTarget) {
    const dx = input.pointerTarget.x - probe.x;
    const dy = input.pointerTarget.y - probe.y;
    const d = Math.hypot(dx, dy);
    if (d > 14) {
      thrustX = dx / d;
      thrustY = dy / d;
    }
  }

  const thrustMag = Math.hypot(thrustX, thrustY);
  if (thrustMag > 0.01) {
    ax += (thrustX / thrustMag) * thrustPower;
    ay += (thrustY / thrustMag) * thrustPower;
    probe.thrusting = true;
    cb?.onThruster();
  } else {
    probe.thrusting = false;
  }

  // Stabilize Orbit Assist: gently circularizes velocity at current altitude
  probe.stabilizing = input.stabilize;
  if (input.stabilize) {
    const targetSpeed = Math.sqrt(GRAVITY_MU / Math.max(ORBIT_MIN_R + 12, dist));
    // Pick tangent direction matching current angular momentum sign
    const cross = probe.x * probe.vy - probe.y * probe.vx;
    const dir = cross >= 0 ? 1 : -1;
    const tx = -ny * dir;
    const ty = nx * dir;
    const desiredVx = tx * targetSpeed;
    const desiredVy = ty * targetSpeed;
    probe.vx += (desiredVx - probe.vx) * Math.min(1, dt * 4.5);
    probe.vy += (desiredVy - probe.vy) * Math.min(1, dt * 4.5);
  }

  // Apply acceleration & light velocity cap
  probe.vx += ax * dt;
  probe.vy += ay * dt;

  // Gentle orbital damping so orbits stay fun and never sling out to infinity
  const maxSpeed = 235;
  const speed = Math.hypot(probe.vx, probe.vy);
  if (speed > maxSpeed) {
    probe.vx = (probe.vx / speed) * maxSpeed;
    probe.vy = (probe.vy / speed) * maxSpeed;
  }

  probe.x += probe.vx * dt;
  probe.y += probe.vy * dt;

  // Altitude bounds: gentle crust bounce & outer tether
  const newDist = Math.hypot(probe.x, probe.y);
  if (newDist < ORBIT_MIN_R) {
    const ux = probe.x / Math.max(1, newDist);
    const uy = probe.y / Math.max(1, newDist);
    probe.x = ux * ORBIT_MIN_R;
    probe.y = uy * ORBIT_MIN_R;
    // Reflect inward radial velocity gently and nudge upward
    const vRad = probe.vx * ux + probe.vy * uy;
    if (vRad < 0) {
      probe.vx -= 1.5 * vRad * ux;
      probe.vy -= 1.5 * vRad * uy;
    }
    probe.integrity = Math.max(0, probe.integrity - 8 * dt * 6);
    state.damageFlash = 0.6;
    state.statusBanner = 'LOW ALTITUDE WARNING — THRUST OUTWARD OR STABILIZE ORBIT!';
    state.bannerTone = 'warn';
    state.bannerTimer = 2.0;
  } else if (newDist > ORBIT_MAX_R) {
    const ux = probe.x / newDist;
    const uy = probe.y / newDist;
    probe.x = ux * ORBIT_MAX_R;
    probe.y = uy * ORBIT_MAX_R;
    const vRad = probe.vx * ux + probe.vy * uy;
    if (vRad > 0) {
      probe.vx -= 1.2 * vRad * ux;
      probe.vy -= 1.2 * vRad * uy;
    }
  }

  if (Math.hypot(probe.vx, probe.vy) > 4) {
    probe.angle = Math.atan2(probe.vy, probe.vx);
  }

  // Trail update
  const lastTrail = probe.trail[probe.trail.length - 1];
  if (!lastTrail || Math.hypot(probe.x - lastTrail.x, probe.y - lastTrail.y) > 7) {
    probe.trail.push({ x: probe.x, y: probe.y });
    if (probe.trail.length > 64) probe.trail.shift();
  }

  // 4. Radiation & Thermal Hull Integrity
  let damageRate = 0;
  if (flare.phase === 'active') {
    const magnetopauseR = 165 + (inter.magneticField / 100) * 115;
    const outsideBubble = newDist > magnetopauseR;
    if (state.shieldMode === 'probe') {
      damageRate += outsideBubble ? 1.5 : 0; // Probe shield protects well!
    } else if (state.shieldMode === 'balanced') {
      damageRate += outsideBubble ? 9.0 : 4.2;
    } else {
      // core mode leaves probe slightly more exposed
      damageRate += outsideBubble ? 11.5 : 5.5;
    }
  }
  if (inter.status === 'hot' && newDist < 180) {
    damageRate += 3.0;
  }
  if (inter.magneticField < 28) {
    damageRate += 2.2;
  }

  if (damageRate > 0) {
    probe.integrity = Math.max(0, probe.integrity - damageRate * dt);
    if (damageRate >= 4) {
      state.damageFlash = Math.max(state.damageFlash, 0.35);
    }
  } else if (flare.phase === 'calm' && inter.status === 'optimal') {
    // Slow self-repair/cooling in calm optimal conditions
    probe.integrity = Math.min(100, probe.integrity + 2.4 * dt);
  }

  if (probe.integrity <= 0) {
    if (state.score > state.highScore) {
      state.highScore = state.score;
    }
    state.screen = 'gameover';
    return;
  }

  // 5. Waypoint Scanning & Science Data Collection
  probe.scanningWaypointId = null;
  state.scanBeamTarget = null;
  const completedIds: string[] = [];

  for (const wp of state.waypoints) {
    if (wp.expiresAt && state.time > wp.expiresAt) {
      completedIds.push(wp.id);
      continue;
    }
    const d = Math.hypot(probe.x - wp.x, probe.y - wp.y);
    if (d <= wp.radius + 18) {
      probe.scanningWaypointId = wp.id;
      // Scanning is faster when core dynamo is strong
      const scanRate = 0.48 + (inter.magneticField / 100) * 0.22;
      wp.progress = Math.min(1, wp.progress + scanRate * dt);
      state.scanBeamTarget = { x: wp.x, y: wp.y };
      cb?.onDataPing(wp.progress);

      if (wp.progress >= 1) {
        completedIds.push(wp.id);
        const optimalBonus = inter.status === 'optimal' ? 1.15 : 0.85;
        const gainedData = Math.round(wp.dataReward * optimalBonus);
        const gainedScore = Math.round(wp.scoreReward * optimalBonus);
        state.mission.scienceData += gainedData;
        state.mission.waypointsCompleted += 1;
        state.score += gainedScore;
        if (state.score > state.highScore) {
          state.highScore = state.score;
        }
        state.statusBanner = `${wp.label.toUpperCase()} SCANNED! +${gainedData} DATA • +${gainedScore} PTS`;
        state.bannerTone = 'success';
        state.bannerTimer = 3.2;
        cb?.onWaypointComplete();

        // Contextual educational popups on first discoveries
        if (
          (wp.kind === 'aurora_north' || wp.kind === 'aurora_south') &&
          !state.seenPopups.includes('first_aurora') &&
          !state.activePopup
        ) {
          state.seenPopups.push('first_aurora');
          state.activePopup = CONTEXT_POPUPS.first_aurora;
          cb?.onPopupOpened();
        } else if (!state.seenPopups.includes('first_waypoint') && !state.activePopup) {
          state.seenPopups.push('first_waypoint');
          state.activePopup = CONTEXT_POPUPS.first_waypoint;
          cb?.onPopupOpened();
        }

        updateMissionPhase(state, cb);
      }
      break;
    } else if (wp.progress > 0) {
      wp.progress = Math.max(0, wp.progress - 0.14 * dt);
    }
  }

  if (completedIds.length > 0) {
    state.waypoints = state.waypoints.filter((w) => !completedIds.includes(w.id));
    ensureWaypoints(state);
  }
}
