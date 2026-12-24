import EventEmitter from 'eventemitter3';
import {
  BASE_BUS_WATTS,
  computeLightDelayMinutes,
  computeRtgWatts,
  getPlanetPosition,
  GRAND_TOUR_SEQUENCE,
  INTERSTELLAR_WORLD_RADIUS,
  LAUNCH_YEAR,
  MU_SUN,
  PLANET_BY_ID,
  PLANETS,
  SUBSYSTEM_WATTS,
  worldRadiusToAU,
} from '../data/solarSystem';
import {
  LegTarget,
  MissionSnapshot,
  PlanetId,
  RadioPulse,
  ScreenState,
  SubsystemId,
  SubsystemsState,
} from '../types';

export interface PredictedPoint {
  x: number;
  y: number;
}

export interface PredictionResult {
  points: PredictedPoint[];
  lockedTarget: LegTarget | null;
  ghostTargetPos: { x: number; y: number } | null;
  interceptYear: number | null;
}

export interface SimEvents {
  toast: (msg: string, tone: 'gold' | 'teal' | 'danger' | 'green') => void;
  wizard: (wizardId: string) => void;
  slingshot: (planetId: PlanetId, boostKmS: number, x: number, y: number) => void;
  burn: (x: number, y: number) => void;
  tapeCapture: (planetId: PlanetId, discovery: string) => void;
  radioSent: (pulse: RadioPulse) => void;
  radioReceived: (pulse: RadioPulse) => void;
  victory: () => void;
  brownout: () => void;
}

export class OrbitalSimulation extends EventEmitter<SimEvents> {
  screen: ScreenState = 'title';
  launched = false;
  missionYear = LAUNCH_YEAR;
  timeWarp = 1;
  pausedByModal = false;

  // Voyager kinematics in world units & world-units/year
  vxPos = 0;
  vyPos = 0;
  vxVel = 0;
  vyVel = 0;
  headingRad = 0;

  // Displayed physical speed (km/s) with gravity-assist boosts
  speedKmS = 11.2;
  peakSpeedKmS = 11.2;
  gravityBonusKmS = 0;

  // Navigation & aim sliders
  aimAngleDeg = 0;
  aimThrustPct = 100;
  trajectoryLocked = false;
  lastPrediction: PredictionResult = {
    points: [],
    lockedTarget: null,
    ghostTargetPos: null,
    interceptYear: null,
  };

  // Grand Tour progression
  legIndex = 0;
  visitedPlanets: PlanetId[] = [];
  inSoiOf: PlanetId | null = null;
  private soiEncountered = new Set<PlanetId>();
  private soiTimerYears = 0;
  private soiSlingshotApplied = new Set<PlanetId>();
  private triggeredWizards = new Set<string>();

  // Trail history for poster arc
  trail: Array<{ x: number; y: number; boost: boolean }> = [];
  private trailSampleAccum = 0;

  // RTG Power & Subsystems
  subsystems: SubsystemsState = {
    cameras: true,
    science: true,
    transmitter: false,
    heater: false,
  };
  rtgAvailableW = 470;
  rtgUsedW = 330;
  brownout = false;
  coldPenalty = false;
  private brownoutWarned = false;

  // 8-Track Tape Recorder & DSN Radio
  tapePercent = 0;
  pendingDiscoveries: string[] = [];
  private collectedDiscoveries = new Set<string>();
  radioPulses: RadioPulse[] = [];
  private nextPulseId = 1;

  // Score & Camera
  score = 0;
  highScore = 0;
  cameraMode: 'overview' | 'follow' = 'overview';

  constructor() {
    super();
    this.reset(false);
  }

  get targetLeg(): LegTarget {
    return GRAND_TOUR_SEQUENCE[Math.min(this.legIndex, GRAND_TOUR_SEQUENCE.length - 1)];
  }

  reset(keepScreenPlaying = true): void {
    this.screen = keepScreenPlaying ? 'playing' : 'title';
    this.launched = false;
    this.missionYear = LAUNCH_YEAR;
    this.timeWarp = 1;
    this.pausedByModal = false;

    const earthPos = getPlanetPosition(PLANET_BY_ID.earth, LAUNCH_YEAR);
    this.vxPos = earthPos.x;
    this.vyPos = earthPos.y;
    this.vxVel = 0;
    this.vyVel = 0;
    this.headingRad = -0.35;

    this.speedKmS = 11.2;
    this.peakSpeedKmS = 11.2;
    this.gravityBonusKmS = 0;

    this.legIndex = 0;
    this.visitedPlanets = [];
    this.inSoiOf = null;
    this.soiEncountered.clear();
    this.soiSlingshotApplied.clear();
    this.soiTimerYears = 0;
    this.triggeredWizards.clear();

    this.trail = [{ x: earthPos.x, y: earthPos.y, boost: false }];
    this.trailSampleAccum = 0;

    this.subsystems = {
      cameras: true,
      science: true,
      transmitter: false,
      heater: false,
    };
    this.rtgAvailableW = computeRtgWatts(LAUNCH_YEAR);
    this.recalcPower();
    this.brownoutWarned = false;

    this.tapePercent = 0;
    this.pendingDiscoveries = [];
    this.collectedDiscoveries.clear();
    this.radioPulses = [];
    this.score = 0;

    // Pre-aim near Jupiter (slightly offset by ~8° so player can tweak or click JPL Aim)
    const sol = this.computeOptimalBurn();
    this.aimAngleDeg = Math.round((sol.angleDeg + 7) * 2) / 2;
    this.aimThrustPct = Math.round(sol.thrustPct);
    this.updatePrediction();
  }

  setAim(angleDeg: number, thrustPct: number): void {
    this.aimAngleDeg = Math.max(-180, Math.min(180, angleDeg));
    this.aimThrustPct = Math.max(40, Math.min(160, thrustPct));
    this.updatePrediction();
  }

  /** Computes the optimal burn angle & thrust % to intercept the current target planet's SOI. */
  computeOptimalBurn(): { angleDeg: number; thrustPct: number } {
    const leg = this.targetLeg;
    if (leg === 'interstellar') {
      const outAngle = Math.atan2(this.vyPos, this.vxPos);
      return { angleDeg: (outAngle * 180) / Math.PI, thrustPct: 120 };
    }

    const planet = PLANET_BY_ID[leg];
    // Estimate flight time based on remaining historic schedule or distance
    const distApprox = Math.max(40, planet.worldRadius - Math.hypot(this.vxPos, this.vyPos));
    const estFlightYears = Math.max(0.45, Math.min(4.8, planet.flybyYear - this.missionYear > 0.35 ? planet.flybyYear - this.missionYear : distApprox / 55));

    // Coarse-to-fine search using exact same RK2 predictor
    let bestAngle = 0;
    let bestThrust = 100;
    let bestDist = Infinity;

    const targetFuture = getPlanetPosition(planet, this.missionYear + estFlightYears);
    const baseAngleDeg = (Math.atan2(targetFuture.y - this.vyPos, targetFuture.x - this.vxPos) * 180) / Math.PI;

    // Coarse grid
    for (let da = -45; da <= 45; da += 5) {
      for (let th = 65; th <= 145; th += 10) {
        const ang = this.wrapDeg(baseAngleDeg + da);
        const minD = this.evaluateMinDistanceToTarget(ang, th, leg);
        if (minD < bestDist) {
          bestDist = minD;
          bestAngle = ang;
          bestThrust = th;
        }
      }
    }

    // Fine grid around coarse winner
    const coarseA = bestAngle;
    const coarseT = bestThrust;
    for (let da = -6; da <= 6; da += 1) {
      for (let dt = -10; dt <= 10; dt += 2) {
        const ang = this.wrapDeg(coarseA + da);
        const th = Math.max(40, Math.min(160, coarseT + dt));
        const minD = this.evaluateMinDistanceToTarget(ang, th, leg);
        if (minD < bestDist) {
          bestDist = minD;
          bestAngle = ang;
          bestThrust = th;
        }
      }
    }

    return {
      angleDeg: Math.round(bestAngle * 2) / 2,
      thrustPct: Math.round(bestThrust),
    };
  }

  applyJplAutoAim(): void {
    const sol = this.computeOptimalBurn();
    this.aimAngleDeg = sol.angleDeg;
    this.aimThrustPct = sol.thrustPct;
    this.updatePrediction();
  }

  private wrapDeg(d: number): number {
    let x = ((d + 180) % 360 + 360) % 360 - 180;
    if (x < -180) x += 360;
    return x;
  }

  /** Converts (aimAngleDeg, aimThrustPct) into a candidate velocity vector (launch or mid-course burn). */
  private getCandidateVelocity(angleDeg: number, thrustPct: number): { vx: number; vy: number } {
    const rad = (angleDeg * Math.PI) / 180;
    if (!this.launched) {
      // Launch velocity from Earth: base ~112 world-units/yr scaled by thrustPct
      const speed = 112 * (thrustPct / 100);
      return { vx: Math.cos(rad) * speed, vy: Math.sin(rad) * speed };
    }
    // Mid-course Trajectory Correction Maneuver (TCM): sets new cruise vector blended smoothly
    const currentSpeed = Math.max(68, Math.hypot(this.vxVel, this.vyVel));
    const speed = currentSpeed * (0.65 + 0.35 * (thrustPct / 100));
    return { vx: Math.cos(rad) * speed, vy: Math.sin(rad) * speed };
  }

  private evaluateMinDistanceToTarget(angleDeg: number, thrustPct: number, leg: PlanetId): number {
    const planet = PLANET_BY_ID[leg];
    let x = this.vxPos;
    let y = this.vyPos;
    const v = this.getCandidateVelocity(angleDeg, thrustPct);
    let vx = v.vx;
    let vy = v.vy;
    let t = this.missionYear;
    const dt = 0.025;
    let minD = Infinity;

    for (let i = 0; i < 220; i++) {
      const r2 = Math.max(400, x * x + y * y);
      const r = Math.sqrt(r2);
      const ax1 = (-MU_SUN * x) / (r2 * r);
      const ay1 = (-MU_SUN * y) / (r2 * r);

      const xm = x + vx * (dt * 0.5);
      const ym = y + vy * (dt * 0.5);
      const rm2 = Math.max(400, xm * xm + ym * ym);
      const rm = Math.sqrt(rm2);
      const ax2 = (-MU_SUN * xm) / (rm2 * rm);
      const ay2 = (-MU_SUN * ym) / (rm2 * rm);

      x += (vx + ax1 * (dt * 0.5)) * dt;
      y += (vy + ay1 * (dt * 0.5)) * dt;
      vx += ax2 * dt;
      vy += ay2 * dt;
      t += dt;

      const p = getPlanetPosition(planet, t);
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < minD) minD = d;
      if (r > INTERSTELLAR_WORLD_RADIUS + 40) break;
    }
    return minD;
  }

  updatePrediction(): PredictionResult {
    const leg = this.targetLeg;
    const points: PredictedPoint[] = [];
    let x = this.vxPos;
    let y = this.vyPos;
    const v = this.getCandidateVelocity(this.aimAngleDeg, this.aimThrustPct);
    let vx = v.vx;
    let vy = v.vy;
    let t = this.missionYear;
    const dt = 0.025;

    let lockedTarget: LegTarget | null = null;
    let ghostTargetPos: { x: number; y: number } | null = null;
    let interceptYear: number | null = null;
    let bestDist = Infinity;

    const targetPlanet = leg !== 'interstellar' ? PLANET_BY_ID[leg] : null;

    for (let i = 0; i < 210; i++) {
      if (i % 2 === 0) points.push({ x, y });

      const r2 = Math.max(400, x * x + y * y);
      const r = Math.sqrt(r2);
      const ax1 = (-MU_SUN * x) / (r2 * r);
      const ay1 = (-MU_SUN * y) / (r2 * r);

      const xm = x + vx * (dt * 0.5);
      const ym = y + vy * (dt * 0.5);
      const rm2 = Math.max(400, xm * xm + ym * ym);
      const rm = Math.sqrt(rm2);
      const ax2 = (-MU_SUN * xm) / (rm2 * rm);
      const ay2 = (-MU_SUN * ym) / (rm2 * rm);

      x += (vx + ax1 * (dt * 0.5)) * dt;
      y += (vy + ay1 * (dt * 0.5)) * dt;
      vx += ax2 * dt;
      vy += ay2 * dt;
      t += dt;

      if (targetPlanet) {
        const p = getPlanetPosition(targetPlanet, t);
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < bestDist) {
          bestDist = d;
          ghostTargetPos = p;
          interceptYear = t;
        }
        if (d <= targetPlanet.soiRadius * 0.92 && !lockedTarget) {
          lockedTarget = leg;
          ghostTargetPos = p;
          interceptYear = t;
          points.push({ x, y });
          break;
        }
      } else if (r >= INTERSTELLAR_WORLD_RADIUS) {
        lockedTarget = 'interstellar';
        points.push({ x, y });
        break;
      }

      if (r > INTERSTELLAR_WORLD_RADIUS + 50) break;
    }

    this.trajectoryLocked = lockedTarget !== null;
    this.lastPrediction = { points, lockedTarget, ghostTargetPos, interceptYear };
    return this.lastPrediction;
  }

  executeBurn(): void {
    const v = this.getCandidateVelocity(this.aimAngleDeg, this.aimThrustPct);
    this.vxVel = v.vx;
    this.vyVel = v.vy;
    this.headingRad = Math.atan2(this.vyVel, this.vxVel);

    if (!this.launched) {
      this.launched = true;
      this.timeWarp = Math.max(this.timeWarp, 5);
      this.emit('burn', this.vxPos, this.vyPos);
      this.emit('toast', '🚀 Voyager 2 Launched! August 20, 1977 — En route to Jupiter!', 'gold');
    } else {
      this.emit('burn', this.vxPos, this.vyPos);
      this.emit('toast', '🔥 Course Correction Burn Executed (TCM)', 'gold');
    }
    this.updatePrediction();
  }

  setTimeWarp(warp: number): void {
    this.timeWarp = warp;
  }

  toggleSubsystem(sys: SubsystemId): boolean {
    this.subsystems[sys] = !this.subsystems[sys];
    this.recalcPower();
    return this.subsystems[sys];
  }

  private recalcPower(): void {
    this.rtgAvailableW = computeRtgWatts(this.missionYear);
    let used = BASE_BUS_WATTS;
    if (this.subsystems.cameras) used += SUBSYSTEM_WATTS.cameras;
    if (this.subsystems.science) used += SUBSYSTEM_WATTS.science;
    if (this.subsystems.transmitter) used += SUBSYSTEM_WATTS.transmitter;
    if (this.subsystems.heater) used += SUBSYSTEM_WATTS.heater;
    this.rtgUsedW = used;

    const wasBrownout = this.brownout;
    this.brownout = this.rtgUsedW > this.rtgAvailableW;
    if (this.brownout && !wasBrownout) {
      this.emit('brownout');
      this.emit('toast', '⚡ RTG Overload! Turn off a subsystem to restore power.', 'danger');
    }
    if (!this.brownout) {
      this.brownoutWarned = false;
    }

    const au = worldRadiusToAU(Math.hypot(this.vxPos, this.vyPos));
    this.coldPenalty = au > 9.0 && !this.subsystems.heater;
  }

  triggerDsnTransmission(): boolean {
    if (this.tapePercent < 5 && this.pendingDiscoveries.length === 0) {
      this.emit('toast', '📼 Tape recorder is empty! Capture planet data during a flyby first.', 'gold');
      return false;
    }
    if (!this.subsystems.transmitter) {
      this.emit('toast', '📡 Turn ON the Radio Tx switch in RTG Power to transmit!', 'danger');
      return false;
    }
    if (this.brownout) {
      this.emit('toast', '⚡ Power overload! Turn off Cameras or Science to power Radio Tx.', 'danger');
      return false;
    }

    const earthPos = getPlanetPosition(PLANET_BY_ID.earth, this.missionYear);
    const delayMin = computeLightDelayMinutes(this.vxPos, this.vyPos, earthPos.x, earthPos.y);
    // Visual travel duration in real seconds (2.0s at Jupiter up to 5.5s at Neptune)
    const visualDuration = Math.max(1.8, Math.min(5.5, 1.4 + delayMin / 65));

    const payload = Math.round(this.tapePercent * 8 + this.pendingDiscoveries.length * 150);
    const pulse: RadioPulse = {
      id: this.nextPulseId++,
      originX: this.vxPos,
      originY: this.vyPos,
      progress: 0,
      durationSec: visualDuration,
      lightDelayMin: delayMin,
      sciencePayload: payload,
      discoveries: [...this.pendingDiscoveries],
    };

    this.radioPulses.push(pulse);
    this.tapePercent = 0;
    this.pendingDiscoveries = [];

    this.emit('radioSent', pulse);
    this.emit(
      'toast',
      `📡 Beaming data to Earth! Light-time delay: ${Math.round(delayMin)} min`,
      'teal',
    );
    return true;
  }

  /** Advances the simulation by `realDtSec` seconds of wall-clock time. */
  step(realDtSec: number): void {
    if (this.screen !== 'playing' || this.pausedByModal) return;

    // Always advance active DSN radio pulses in real time so players see signals cross space
    for (let i = this.radioPulses.length - 1; i >= 0; i--) {
      const p = this.radioPulses[i];
      p.progress += realDtSec / p.durationSec;
      if (p.progress >= 1) {
        this.radioPulses.splice(i, 1);
        this.score += p.sciencePayload;
        if (this.score > this.highScore) this.highScore = this.score;
        this.emit('radioReceived', p);
        const headline = p.discoveries.length > 0 ? p.discoveries[0] : 'Deep Space Telemetry';
        this.emit('toast', `🛰️ DSN Received: ${headline} (+${p.sciencePayload} PTS)`, 'green');
      }
    }

    if (!this.launched || this.timeWarp <= 0) {
      // Keep Voyager anchored to Earth pre-launch
      if (!this.launched) {
        const e = getPlanetPosition(PLANET_BY_ID.earth, this.missionYear);
        this.vxPos = e.x;
        this.vyPos = e.y;
      }
      return;
    }

    // 1x = 0.04 mission years/sec (~14.6 days/sec), 100x = 4.0 mission years/sec (clamped smoothly inside SOI)
    const effectiveWarp = this.inSoiOf ? Math.min(this.timeWarp, 6) : this.timeWarp;
    const totalSimYears = realDtSec * 0.04 * effectiveWarp;
    const subSteps = Math.max(1, Math.min(24, Math.ceil(totalSimYears / 0.004)));
    const dt = totalSimYears / subSteps;

    for (let s = 0; s < subSteps; s++) {
      this.integrateStep(dt);
      if (this.screen !== 'playing' || this.pausedByModal) break;
    }

    // Recalculate power & update live preview
    this.recalcPower();
    if (!this.brownoutWarned && this.brownout) {
      this.brownoutWarned = true;
    }

    // Trigger RTG power educational wizard once RTG drops below 425W (around Jupiter->Saturn)
    if (this.rtgAvailableW <= 425 && !this.triggeredWizards.has('rtg_power')) {
      this.triggeredWizards.add('rtg_power');
      this.emit('wizard', 'rtg_power');
    }
  }

  private integrateStep(dt: number): void {
    this.missionYear += dt;

    // Heliocentric solar gravity (RK2)
    const r2 = Math.max(400, this.vxPos * this.vxPos + this.vyPos * this.vyPos);
    const r = Math.sqrt(r2);
    const ax1 = (-MU_SUN * this.vxPos) / (r2 * r);
    const ay1 = (-MU_SUN * this.vyPos) / (r2 * r);

    const xm = this.vxPos + this.vxVel * (dt * 0.5);
    const ym = this.vyPos + this.vyVel * (dt * 0.5);
    const rm2 = Math.max(400, xm * xm + ym * ym);
    const rm = Math.sqrt(rm2);
    const ax2 = (-MU_SUN * xm) / (rm2 * rm);
    const ay2 = (-MU_SUN * ym) / (rm2 * rm);

    this.vxPos += (this.vxVel + ax1 * (dt * 0.5)) * dt;
    this.vyPos += (this.vyVel + ay1 * (dt * 0.5)) * dt;
    this.vxVel += ax2 * dt;
    this.vyVel += ay2 * dt;

    // Check planetary Sphere of Influence (SOI) encounters
    let activeSoi: PlanetId | null = null;
    for (const planet of PLANETS) {
      if (planet.id === 'earth') continue;
      const pPos = getPlanetPosition(planet, this.missionYear);
      const dx = pPos.x - this.vxPos;
      const dy = pPos.y - this.vyPos;
      const dist = Math.hypot(dx, dy);

      if (dist <= planet.soiRadius) {
        activeSoi = planet.id;

        // First entry into this planet's SOI
        if (!this.soiEncountered.has(planet.id)) {
          this.soiEncountered.add(planet.id);
          this.soiTimerYears = 0;

          if (planet.id === 'jupiter' && !this.triggeredWizards.has('gravity_assist')) {
            this.triggeredWizards.add('gravity_assist');
            this.emit('wizard', 'gravity_assist');
          }
        }

        // Gentle inward gravitational pull for visual curved slingshot arc
        const pull = 2800 / Math.max(180, dist * dist);
        this.vxVel += (dx / Math.max(1, dist)) * pull * dt;
        this.vyVel += (dy / Math.max(1, dist)) * pull * dt;

        this.soiTimerYears += dt;

        // Record planetary science onto 8-track tape while inside SOI!
        this.recordFlybyScience(planet.id, dt);

        // Apply the Gravity-Assist Slingshot boost near closest approach
        if (!this.soiSlingshotApplied.has(planet.id) && (dist < planet.soiRadius * 0.72 || this.soiTimerYears > 0.08)) {
          this.applyGravityAssist(planet.id);
        }
      }
    }

    this.inSoiOf = activeSoi;

    // Gentle cruise science capture when Science Suite is ON and healthy
    if (!activeSoi && this.subsystems.science && !this.brownout && this.tapePercent < 100) {
      const rate = this.coldPenalty ? 2.5 : 6.0;
      this.tapePercent = Math.min(100, this.tapePercent + rate * dt);
    }

    // Update heading & displayed speed (km/s)
    this.headingRad = Math.atan2(this.vyVel, this.vxVel);
    const worldSpeed = Math.hypot(this.vxVel, this.vyVel);
    this.speedKmS = Math.round((8.5 + worldSpeed * 0.14 + this.gravityBonusKmS) * 10) / 10;
    if (this.speedKmS > this.peakSpeedKmS) this.peakSpeedKmS = this.speedKmS;

    // Record trail polyline
    this.trailSampleAccum += dt;
    if (this.trailSampleAccum >= 0.03) {
      this.trailSampleAccum = 0;
      this.trail.push({ x: this.vxPos, y: this.vyPos, boost: activeSoi !== null });
      if (this.trail.length > 700) this.trail.shift();
    }

    // Check Interstellar Space completion!
    const distFromSun = Math.hypot(this.vxPos, this.vyPos);
    if (distFromSun >= INTERSTELLAR_WORLD_RADIUS && this.visitedPlanets.includes('neptune')) {
      this.completeGrandTour();
    } else if (distFromSun >= INTERSTELLAR_WORLD_RADIUS + 45 && !this.visitedPlanets.includes('neptune')) {
      // Safety net: if player flew completely past Neptune without visiting it, gently nudge/warn
      this.emit('toast', '⚠️ Drifted past outer planets! Tap "JPL Aim" & Course Correct back toward target.', 'danger');
      this.timeWarp = 0;
    }
  }

  private recordFlybyScience(planetId: PlanetId, dt: number): void {
    if (this.brownout) return;
    const planet = PLANET_BY_ID[planetId];
    const camActive = this.subsystems.cameras;
    const sciActive = this.subsystems.science;
    if (!camActive && !sciActive) return;

    const coldFactor = this.coldPenalty ? 0.55 : 1.0;
    const fillRate = ((camActive ? 140 : 0) + (sciActive ? 85 : 0)) * coldFactor;
    this.tapePercent = Math.min(100, this.tapePercent + fillRate * dt);

    // Unlock planet discoveries onto the tape
    for (const disc of planet.discoveries) {
      const key = `${planetId}:${disc}`;
      if (!this.collectedDiscoveries.has(key)) {
        this.collectedDiscoveries.add(key);
        this.pendingDiscoveries.push(`${planet.name}: ${disc}`);
        this.emit('tapeCapture', planetId, disc);
        break;
      }
    }

    if (planetId === 'jupiter' && !this.triggeredWizards.has('tape_and_delay') && this.tapePercent >= 25) {
      this.triggeredWizards.add('tape_and_delay');
      this.emit('wizard', 'tape_and_delay');
    }
  }

  private applyGravityAssist(planetId: PlanetId): void {
    this.soiSlingshotApplied.add(planetId);
    const planet = PLANET_BY_ID[planetId];

    if (!this.visitedPlanets.includes(planetId)) {
      this.visitedPlanets.push(planetId);
      this.score += 500;
      if (this.score > this.highScore) this.highScore = this.score;
    }

    // Advance Grand Tour leg if this was our current target
    if (this.targetLeg === planetId) {
      this.legIndex = Math.min(GRAND_TOUR_SEQUENCE.length - 1, this.legIndex + 1);
    }

    // Apply physical speed surge & bend velocity toward the next outer planet!
    this.gravityBonusKmS += planet.gravityBoostKmS;
    const nextSol = this.computeOptimalBurn();
    // Bend Voyager closely along the slingshot exit vector (with a small ~3° player tweak opportunity)
    const exitAngle = nextSol.angleDeg + (this.targetLeg === 'interstellar' ? 0 : 2.5);
    const exitV = this.getCandidateVelocity(exitAngle, nextSol.thrustPct);
    this.vxVel = exitV.vx;
    this.vyVel = exitV.vy;
    this.headingRad = Math.atan2(this.vyVel, this.vxVel);

    // Pre-set aim sliders to the new outgoing heading so Course Correction is intuitive
    this.aimAngleDeg = Math.round(exitAngle * 2) / 2;
    this.aimThrustPct = Math.round(nextSol.thrustPct);
    this.updatePrediction();

    this.emit('slingshot', planetId, planet.gravityBoostKmS, this.vxPos, this.vyPos);
    const nextName = this.targetLeg === 'interstellar' ? 'INTERSTELLAR SPACE' : PLANET_BY_ID[this.targetLeg].name.toUpperCase();
    this.emit(
      'toast',
      `✨ ${planet.name.toUpperCase()} GRAVITY ASSIST! +${planet.gravityBoostKmS.toFixed(1)} km/s → Slingshotting to ${nextName}!`,
      'gold',
    );
  }

  private completeGrandTour(): void {
    // Auto-credit any unplayed tape discoveries on victory so player gets full credit
    if (this.tapePercent > 0 || this.pendingDiscoveries.length > 0) {
      this.score += Math.round(this.tapePercent * 8 + this.pendingDiscoveries.length * 150);
      this.tapePercent = 0;
      this.pendingDiscoveries = [];
    }
    this.score += 1000; // Grand Tour Interstellar Completion Bonus
    if (this.score > this.highScore) this.highScore = this.score;
    this.screen = 'gameover';

    if (!this.triggeredWizards.has('golden_record')) {
      this.triggeredWizards.add('golden_record');
    }
    this.emit('victory');
  }

  getSnapshot(): MissionSnapshot {
    const earthPos = getPlanetPosition(PLANET_BY_ID.earth, this.missionYear);
    const distAU = worldRadiusToAU(Math.hypot(this.vxPos, this.vyPos));
    const lightDelayMin = computeLightDelayMinutes(this.vxPos, this.vyPos, earthPos.x, earthPos.y);

    return {
      screen: this.screen,
      launched: this.launched,
      missionYear: this.missionYear,
      distanceAU: distAU,
      speedKmS: this.speedKmS,
      peakSpeedKmS: this.peakSpeedKmS,
      score: this.score,
      highScore: this.highScore,
      timeWarp: this.timeWarp,
      targetLeg: this.targetLeg,
      visitedPlanets: [...this.visitedPlanets],
      rtgAvailableW: this.rtgAvailableW,
      rtgUsedW: this.rtgUsedW,
      brownout: this.brownout,
      coldPenalty: this.coldPenalty,
      subsystems: { ...this.subsystems },
      tapePercent: this.tapePercent,
      pendingDiscoveries: [...this.pendingDiscoveries],
      lightDelayMin,
      activePulses: this.radioPulses.length,
      inSoiOf: this.inSoiOf,
      trajectoryLocked: this.trajectoryLocked,
      aimAngleDeg: this.aimAngleDeg,
      aimThrustPct: this.aimThrustPct,
      cameraMode: this.cameraMode,
      voyagerX: this.vxPos,
      voyagerY: this.vyPos,
    };
  }
}
