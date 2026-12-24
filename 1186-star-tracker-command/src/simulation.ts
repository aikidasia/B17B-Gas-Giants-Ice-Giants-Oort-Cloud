import { buildSkyCatalog, MISSIONS } from './data';
import type {
  AttitudeStatus,
  CatalogConstellation,
  ConceptId,
  GameSnapshot,
  GlareEvent,
  MissionConfig,
  ScreenState,
  SimInput,
  Star,
  TargetMoon,
  TutorialStepInfo,
} from './types';

export interface SimCallbacks {
  onSfx: (
    key:
      | 'star_select'
      | 'star_lock'
      | 'star_mismatch'
      | 'thruster'
      | 'glare_alert'
      | 'science_capture'
      | 'mission_complete'
      | 'ui_click'
  ) => void;
  onTriggerConcept: (id: ConceptId) => void;
  onToast: (message: string, tone?: 'cyan' | 'emerald' | 'amber' | 'red') => void;
  onMissionComplete: (mission: MissionConfig, summary: MissionSummary) => void;
  onGameOver: (reason: string) => void;
}

export interface MissionSummary {
  missionId: number;
  missionTitle: string;
  scoreEarned: number;
  totalScore: number;
  bestArcsec: number;
  fuelRemaining: number;
  timeSeconds: number;
  hasNextMission: boolean;
}

export class StarTrackerSim {
  readonly stars: Star[];
  readonly constellations: CatalogConstellation[];
  readonly starById: Map<string, Star>;

  screen: ScreenState = 'title';
  paused = false;

  missionIndex = 0;
  mission: MissionConfig = MISSIONS[0];
  missionTime = 0;
  score = 0;
  lives = 3; // Propellant/mission integrity indicator for standard GameHandle

  // Spacecraft attitude (degrees) & angular rates (deg/s)
  yaw = 0;
  pitch = 0;
  yawRate = 0;
  pitchRate = 0;

  // Reaction wheels angular momentum in [-100, +100] % (maps to -6000..+6000 RPM)
  wheelX = 0;
  wheelY = 0;
  wheelAngleX = 0; // visual spin radians
  wheelAngleY = 0;

  // Propellant % (0..100)
  fuel = 100;
  desatActive = false;
  desatTimer = 0;
  saturationAlertX = false;
  saturationAlertY = false;

  // Star tracker calibration
  attitudeStatus: AttitudeStatus = 'UNCALIBRATED';
  arcsecondError = 420.0;
  bestArcsecThisMission = 999;
  timeSinceLock = 0;
  selectedStarIds: string[] = [];
  lockedConstellationId: string | null = null;
  activeCatalogHintId: string | null = 'lyra_arrow';

  // Visual feedback timers
  matchFlashTimer = 0;
  mismatchFlashTimer = 0;
  mismatchStarIds: string[] = [];
  thrusterFxTimer = 0;
  glareAlertCooldown = 0;
  titleDriftTime = 0;

  // Mission objects
  targets: TargetMoon[] = [];
  glare: GlareEvent = {
    active: false,
    yaw: -60,
    pitch: 20,
    radiusDeg: 11,
    vx: 0,
    vy: 0,
    intensity: 0,
    name: 'Comet Halcyon',
  };

  // Interactive tutorial state (Mission 1)
  tutorialStep = 0;
  private glareConceptTriggered = false;
  private desatConceptTriggered = false;
  private captureConceptTriggered = false;
  private wheelsConceptTriggered = false;

  // Current input
  input: SimInput = {
    torqueX: 0,
    torqueY: 0,
    desat: false,
    holdRate: false,
  };

  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks) {
    this.callbacks = callbacks;
    const catalog = buildSkyCatalog();
    this.stars = catalog.stars;
    this.constellations = catalog.constellations;
    this.starById = new Map(this.stars.map((s) => [s.id, s]));
    this.loadMission(1, false);
    this.screen = 'title';
  }

  loadMission(missionId: number, startPlaying = true): void {
    const idx = Math.max(0, Math.min(MISSIONS.length - 1, missionId - 1));
    this.missionIndex = idx;
    this.mission = MISSIONS[idx];
    this.missionTime = 0;

    this.yaw = this.mission.startYaw;
    this.pitch = this.mission.startPitch;
    this.yawRate = 0;
    this.pitchRate = 0;

    this.wheelX = this.mission.startWheelX;
    this.wheelY = this.mission.startWheelY;
    this.fuel = 100;
    this.desatActive = false;
    this.desatTimer = 0;
    this.saturationAlertX = false;
    this.saturationAlertY = false;

    this.attitudeStatus = 'UNCALIBRATED';
    this.arcsecondError = 385.0;
    this.bestArcsecThisMission = 999;
    this.timeSinceLock = 0;
    this.selectedStarIds = [];
    this.lockedConstellationId = null;
    this.matchFlashTimer = 0;
    this.mismatchFlashTimer = 0;
    this.mismatchStarIds = [];
    this.thrusterFxTimer = 0;

    this.targets = this.mission.targets.map((t) => ({
      ...t,
      captureProgress: 0,
      captured: false,
    }));

    this.glare = {
      active: this.mission.hasGlare,
      yaw: this.mission.glareStartYaw,
      pitch: this.mission.glareStartPitch,
      radiusDeg: this.mission.glareRadius,
      vx: this.mission.glareVx,
      vy: this.mission.glareVy,
      intensity: this.mission.hasGlare ? 1.0 : 0.0,
      name: 'Comet Halcyon',
    };

    // Pick closest constellation as initial catalog hint
    if (this.mission.requiredConstellationId) {
      this.activeCatalogHintId = this.mission.requiredConstellationId;
    } else {
      let bestId = this.constellations[0].id;
      let bestDist = Infinity;
      for (const c of this.constellations) {
        const d = Math.hypot(c.centerYaw - this.yaw, c.centerPitch - this.pitch);
        if (d < bestDist) {
          bestDist = d;
          bestId = c.id;
        }
      }
      this.activeCatalogHintId = bestId;
    }

    this.tutorialStep = this.mission.isTutorial ? 0 : 4;
    this.glareConceptTriggered = false;
    this.desatConceptTriggered = false;
    this.captureConceptTriggered = false;
    this.wheelsConceptTriggered = false;

    if (startPlaying) {
      this.screen = 'playing';
      this.paused = false;
      if (this.mission.isTutorial) {
        this.callbacks.onTriggerConcept('star_tracker');
      } else if (this.mission.hasGlare) {
        this.callbacks.onTriggerConcept('optical_glare');
        this.glareConceptTriggered = true;
      }
    }
  }

  getTutorialInfo(): TutorialStepInfo | null {
    if (!this.mission.isTutorial || this.screen !== 'playing') return null;
    switch (this.tutorialStep) {
      case 0:
        return {
          step: 0,
          title: 'STEP 1/4: LOCK STAR TRIANGLE',
          instruction:
            'Click or tap the 3 glowing cyan stars of Lyra Arrow in the viewport to match the Star Catalog and lock attitude.',
          highlightElement: 'canvas',
        };
      case 1:
        return {
          step: 1,
          title: 'STEP 2/4: SLEW WITH REACTION WHEELS',
          instruction:
            'Use the Reaction Wheel Slew Pad (or WASD / Arrow Keys) to spin the internal wheels and aim at moon Europa-7.',
          highlightElement: 'wheels',
        };
      case 2:
        return {
          step: 2,
          title: 'STEP 3/4: OPTICAL SCIENCE CAPTURE',
          instruction:
            'Hold the center crosshair steady on Europa-7 until the emerald Science Capture ring reaches 100%.',
          highlightElement: 'canvas',
        };
      case 3:
        return {
          step: 3,
          title: 'STEP 4/4: DESATURATE REACTION WHEELS',
          instruction:
            'Slewing spun up your wheels! Press FIRE DESAT THRUSTERS (or Space) to brake wheel RPM below 20%.',
          highlightElement: 'desat',
        };
      default:
        return null;
    }
  }

  isPointInGlare(yaw: number, pitch: number): boolean {
    if (!this.glare.active) return false;
    const dist = Math.hypot(yaw - this.glare.yaw, pitch - this.glare.pitch);
    return dist < this.glare.radiusDeg * 0.88;
  }

  isReticleInGlare(): boolean {
    return this.isPointInGlare(this.yaw, this.pitch);
  }

  selectStar(starId: string): void {
    if (this.screen !== 'playing' || this.paused) return;
    const star = this.starById.get(starId);
    if (!star) return;

    if (this.isPointInGlare(star.yaw, star.pitch)) {
      this.callbacks.onSfx('glare_alert');
      this.callbacks.onToast(
        'Star washed out by comet glare! Pick stars outside the bright glare zone.',
        'amber'
      );
      return;
    }

    // Toggle off if already selected
    const existingIdx = this.selectedStarIds.indexOf(starId);
    if (existingIdx >= 0) {
      this.selectedStarIds.splice(existingIdx, 1);
      this.callbacks.onSfx('ui_click');
      return;
    }

    if (this.selectedStarIds.length >= 3) {
      this.selectedStarIds = [];
    }

    this.selectedStarIds.push(starId);
    this.callbacks.onSfx('star_select');

    if (this.selectedStarIds.length === 3) {
      this.evaluateSelectedTriangle();
    }
  }

  clearSelection(): void {
    this.selectedStarIds = [];
  }

  private evaluateSelectedTriangle(): void {
    const selSet = new Set(this.selectedStarIds);
    const matched = this.constellations.find((c) =>
      c.starIds.every((id) => selSet.has(id))
    );

    if (matched) {
      this.attitudeStatus = 'LOCKED';
      this.lockedConstellationId = matched.id;
      this.activeCatalogHintId = matched.id;
      this.timeSinceLock = 0;
      const precision = 1.6 + Math.abs(this.yawRate) * 0.25 + Math.abs(this.pitchRate) * 0.25;
      this.arcsecondError = Math.round(Math.min(8.5, precision) * 10) / 10;
      this.bestArcsecThisMission = Math.min(this.bestArcsecThisMission, this.arcsecondError);
      this.matchFlashTimer = 1.35;
      this.score += 250;

      this.callbacks.onSfx('star_lock');
      this.callbacks.onToast(
        `ATTITUDE LOCKED: ${matched.name} (${this.arcsecondError.toFixed(1)}″ accuracy)`,
        'emerald'
      );

      if (this.mission.isTutorial && this.tutorialStep === 0) {
        this.tutorialStep = 1;
        this.callbacks.onTriggerConcept('arcseconds');
        if (!this.wheelsConceptTriggered) {
          this.wheelsConceptTriggered = true;
        }
      }
    } else {
      this.mismatchStarIds = [...this.selectedStarIds];
      this.mismatchFlashTimer = 0.85;
      this.selectedStarIds = [];
      this.callbacks.onSfx('star_mismatch');
      this.callbacks.onToast(
        'Triangle mismatch — match 3 stars from a Star Catalog pattern.',
        'amber'
      );
    }
  }

  triggerDesatPulse(durationSec = 0.55): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.fuel <= 0.5) {
      this.callbacks.onToast('Propellant depleted! Conserve fuel on next mission.', 'red');
      return;
    }
    this.desatTimer = Math.max(this.desatTimer, durationSec);
    this.callbacks.onSfx('thruster');
  }

  zeroRates(): void {
    if (this.screen !== 'playing' || this.paused) return;
    // Stopping spacecraft rotation transfers its angular momentum back into the wheels
    const transferX = Math.max(-18, Math.min(18, this.yawRate * 1.1));
    const transferY = Math.max(-18, Math.min(18, this.pitchRate * 1.1));
    this.wheelX = Math.max(-100, Math.min(100, this.wheelX + transferX));
    this.wheelY = Math.max(-100, Math.min(100, this.wheelY + transferY));
    this.yawRate *= 0.12;
    this.pitchRate *= 0.12;
    this.callbacks.onSfx('ui_click');
  }

  step(rawDt: number): void {
    const dt = Math.min(0.05, Math.max(0, rawDt));
    if (dt <= 0) return;

    // Gentle live starfield drift on title screen
    if (this.screen === 'title') {
      this.titleDriftTime += dt;
      this.yaw = Math.sin(this.titleDriftTime * 0.14) * 14;
      this.pitch = Math.cos(this.titleDriftTime * 0.11) * 7;
      this.wheelAngleX += dt * 1.8;
      this.wheelAngleY -= dt * 1.2;
      return;
    }

    if (this.screen !== 'playing' || this.paused) return;

    this.missionTime += dt;
    if (this.matchFlashTimer > 0) {
      this.matchFlashTimer = Math.max(0, this.matchFlashTimer - dt);
      if (this.matchFlashTimer === 0 && this.selectedStarIds.length === 3) {
        this.selectedStarIds = [];
      }
    }
    if (this.mismatchFlashTimer > 0) {
      this.mismatchFlashTimer = Math.max(0, this.mismatchFlashTimer - dt);
      if (this.mismatchFlashTimer === 0) this.mismatchStarIds = [];
    }
    if (this.glareAlertCooldown > 0) {
      this.glareAlertCooldown = Math.max(0, this.glareAlertCooldown - dt);
    }

    // 1. Reaction Wheel Counter-Torque Physics
    const reqTx = Math.max(-1, Math.min(1, this.input.torqueX));
    const reqTy = Math.max(-1, Math.min(1, this.input.torqueY));

    const maxRate = 18.0; // deg/s
    const accelPerTorque = 24.0; // deg/s^2
    const wheelLoadRate = 24.0; // % momentum per second at full torque

    // Check saturation: slewing +yaw (+reqTx) spins wheelX in the negative direction (-wheelX)
    const satXBlocked =
      (reqTx > 0.05 && this.wheelX <= -99.5) || (reqTx < -0.05 && this.wheelX >= 99.5);
    const satYBlocked =
      (reqTy > 0.05 && this.wheelY <= -99.5) || (reqTy < -0.05 && this.wheelY >= 99.5);

    this.saturationAlertX = Math.abs(this.wheelX) >= 92;
    this.saturationAlertY = Math.abs(this.wheelY) >= 92;

    if (!satXBlocked && Math.abs(reqTx) > 0.02) {
      this.yawRate += reqTx * accelPerTorque * dt;
      // Counter-torque: wheel accelerates opposite to spacecraft rotation!
      this.wheelX -= reqTx * wheelLoadRate * dt;
    } else if (this.input.holdRate || Math.abs(reqTx) <= 0.02) {
      // Smooth internal stabilization damping
      const damp = this.input.holdRate ? 8.5 : 3.4;
      this.yawRate *= Math.exp(-damp * dt);
      if (Math.abs(this.yawRate) < 0.04) this.yawRate = 0;
    }

    if (!satYBlocked && Math.abs(reqTy) > 0.02) {
      this.pitchRate += reqTy * accelPerTorque * dt;
      this.wheelY -= reqTy * wheelLoadRate * dt;
    } else if (this.input.holdRate || Math.abs(reqTy) <= 0.02) {
      const damp = this.input.holdRate ? 8.5 : 3.4;
      this.pitchRate *= Math.exp(-damp * dt);
      if (Math.abs(this.pitchRate) < 0.04) this.pitchRate = 0;
    }

    // External disturbance torque (solar radiation pressure in Missions 2 & 3)
    this.wheelX += this.mission.disturbanceTorqueX * dt;
    this.wheelY += this.mission.disturbanceTorqueY * dt;

    // 2. Manual Thruster Desaturation
    const wantsDesat = (this.input.desat || this.desatTimer > 0) && this.fuel > 0;
    if (this.desatTimer > 0) {
      this.desatTimer = Math.max(0, this.desatTimer - dt);
    }

    if (wantsDesat && (Math.abs(this.wheelX) > 1.5 || Math.abs(this.wheelY) > 1.5)) {
      this.desatActive = true;
      this.thrusterFxTimer = 0.25;
      const desatRate = 62.0; // % per second
      const fuelBurnRate = 8.0; // % fuel per second

      if (Math.abs(this.wheelX) > 0.5) {
        const stepX = Math.sign(this.wheelX) * Math.min(Math.abs(this.wheelX), desatRate * dt);
        this.wheelX -= stepX;
      }
      if (Math.abs(this.wheelY) > 0.5) {
        const stepY = Math.sign(this.wheelY) * Math.min(Math.abs(this.wheelY), desatRate * dt);
        this.wheelY -= stepY;
      }
      this.fuel = Math.max(0, this.fuel - fuelBurnRate * dt);
    } else {
      this.desatActive = false;
      if (this.thrusterFxTimer > 0) {
        this.thrusterFxTimer = Math.max(0, this.thrusterFxTimer - dt);
      }
    }

    // Clamp wheels and rates
    this.wheelX = Math.max(-100, Math.min(100, this.wheelX));
    this.wheelY = Math.max(-100, Math.min(100, this.wheelY));
    this.yawRate = Math.max(-maxRate, Math.min(maxRate, this.yawRate));
    this.pitchRate = Math.max(-maxRate, Math.min(maxRate, this.pitchRate));

    // Integrate spacecraft attitude within sky bounds
    this.yaw = Math.max(-72, Math.min(72, this.yaw + this.yawRate * dt));
    this.pitch = Math.max(-46, Math.min(46, this.pitch + this.pitchRate * dt));

    // Visual wheel rotation speed proportional to wheel RPM
    this.wheelAngleX += (this.wheelX / 100) * 14.0 * dt;
    this.wheelAngleY += (this.wheelY / 100) * 14.0 * dt;

    // Trigger desaturation educational concept when wheel momentum gets high
    if (
      !this.desatConceptTriggered &&
      (Math.abs(this.wheelX) >= 72 || Math.abs(this.wheelY) >= 72)
    ) {
      this.desatConceptTriggered = true;
      this.callbacks.onTriggerConcept('desaturation');
    }

    // Update fuel-based lives readout for contract clarity
    this.lives = this.fuel > 66 ? 3 : this.fuel > 33 ? 2 : this.fuel > 0 ? 1 : 0;

    // 3. Attitude Drift & Glare Washout
    if (this.glare.active) {
      this.glare.yaw += this.glare.vx * dt;
      this.glare.pitch += this.glare.vy * dt;
      // Bounce gently across the mission sky zone so glare remains dynamic
      if (this.glare.yaw > 58 || this.glare.yaw < -58) this.glare.vx *= -1;
      if (this.glare.pitch > 32 || this.glare.pitch < -32) this.glare.vy *= -1;

      if (this.isReticleInGlare()) {
        if (this.glareAlertCooldown <= 0) {
          this.glareAlertCooldown = 4.5;
          this.callbacks.onSfx('glare_alert');
        }
        // Glare accelerates gyro drift if staring directly into it
        if (this.attitudeStatus === 'LOCKED') {
          this.arcsecondError += 9.5 * dt;
        }
      }
    }

    if (this.attitudeStatus === 'LOCKED') {
      this.timeSinceLock += dt;
      // Realistic slow gyro drift (~0.18 arcsec/sec base + tiny slew rate drift)
      const slewDrift = (Math.abs(this.yawRate) + Math.abs(this.pitchRate)) * 0.04;
      this.arcsecondError += (0.14 + slewDrift) * dt;
      if (this.arcsecondError > 38) {
        this.attitudeStatus = 'DRIFTING';
        this.callbacks.onToast(
          'Gyro drift detected — match a 3-star triangle to re-lock arcsecond precision!',
          'amber'
        );
      }
    } else if (this.attitudeStatus === 'DRIFTING') {
      this.arcsecondError = Math.min(480, this.arcsecondError + 2.2 * dt);
    }

    // 4. Target Moons Orbit & Science Capture
    for (const target of this.targets) {
      target.yaw += target.orbitSpeedYaw * dt;
      target.pitch += target.orbitSpeedPitch * dt;
      if (target.yaw > 62 || target.yaw < -62) target.orbitSpeedYaw *= -1;
      if (target.pitch > 36 || target.pitch < -36) target.orbitSpeedPitch *= -1;

      if (target.captured) continue;

      const distToReticle = Math.hypot(target.yaw - this.yaw, target.pitch - this.pitch);
      const steady = Math.hypot(this.yawRate, this.pitchRate) < 5.5;
      const aligned = distToReticle <= target.angularRadius + 2.1;
      const calibrated = this.attitudeStatus === 'LOCKED';
      const clearOfGlare = !this.isReticleInGlare();

      // Advance tutorial step 1 -> 2 when player slews close to Europa-7
      if (this.mission.isTutorial && this.tutorialStep === 1 && distToReticle < 6.5) {
        this.tutorialStep = 2;
        if (!this.captureConceptTriggered) {
          this.captureConceptTriggered = true;
          this.callbacks.onTriggerConcept('science_capture');
        }
      }

      if (aligned && steady && calibrated && clearOfGlare) {
        target.captureProgress = Math.min(1, target.captureProgress + dt / 2.6);
        if (target.captureProgress >= 1) {
          target.captured = true;
          const accuracyBonus = Math.round(Math.max(100, 400 - this.arcsecondError * 8));
          this.score += 300 + accuracyBonus;
          this.callbacks.onSfx('science_capture');
          this.callbacks.onToast(
            `SCIENCE CAPTURED: ${target.name} (+${300 + accuracyBonus} pts)`,
            'emerald'
          );

          if (this.mission.isTutorial && this.tutorialStep <= 2) {
            // Ensure wheel has visible momentum so Step 4 (Desaturation) is meaningful
            if (Math.hypot(this.wheelX, this.wheelY) < 38) {
              this.wheelX = this.wheelX >= 0 ? 48 : -48;
            }
            this.tutorialStep = 3;
            if (!this.desatConceptTriggered) {
              this.desatConceptTriggered = true;
              this.callbacks.onTriggerConcept('desaturation');
            }
          }
        }
      } else {
        target.captureProgress = Math.max(0, target.captureProgress - dt * 0.28);
      }
    }

    // 5. Tutorial Step 3 Completion & Mission Completion Check
    if (this.mission.isTutorial && this.tutorialStep === 3) {
      if (Math.abs(this.wheelX) <= 20 && Math.abs(this.wheelY) <= 20) {
        this.tutorialStep = 4;
        this.completeCurrentMission();
        return;
      }
    }

    if (!this.mission.isTutorial) {
      const allCaptured = this.targets.every((t) => t.captured);
      if (allCaptured) {
        this.completeCurrentMission();
        return;
      }
    }

    // Game over check if fuel hits 0 AND both wheels are completely saturated
    if (
      this.fuel <= 0 &&
      Math.abs(this.wheelX) >= 99.5 &&
      Math.abs(this.wheelY) >= 99.5
    ) {
      this.screen = 'gameover';
      this.callbacks.onGameOver(
        'Both reaction wheels saturated with 0% propellant remaining — spacecraft lost attitude authority.'
      );
    }
  }

  private completeCurrentMission(): void {
    const fuelBonus = Math.round(this.fuel * 4);
    const precisionBonus = Math.round(Math.max(0, 300 - this.bestArcsecThisMission * 12));
    const earned = 500 + fuelBonus + precisionBonus;
    this.score += earned;
    this.screen = 'mission_complete';
    this.callbacks.onSfx('mission_complete');

    this.callbacks.onMissionComplete(this.mission, {
      missionId: this.mission.id,
      missionTitle: this.mission.title,
      scoreEarned: earned,
      totalScore: this.score,
      bestArcsec:
        this.bestArcsecThisMission < 900 ? this.bestArcsecThisMission : this.arcsecondError,
      fuelRemaining: Math.round(this.fuel),
      timeSeconds: Math.round(this.missionTime),
      hasNextMission: this.missionIndex + 1 < MISSIONS.length,
    });
  }

  getSnapshot(): GameSnapshot {
    const targetsCaptured = this.targets.filter((t) => t.captured).length;
    return {
      screen: this.screen,
      score: Math.round(this.score),
      lives: this.lives,
      missionId: this.mission.id,
      missionTitle: this.mission.title,
      yaw: Math.round(this.yaw * 100) / 100,
      pitch: Math.round(this.pitch * 100) / 100,
      yawRate: Math.round(this.yawRate * 100) / 100,
      pitchRate: Math.round(this.pitchRate * 100) / 100,
      wheelX: Math.round(this.wheelX * 10) / 10,
      wheelY: Math.round(this.wheelY * 10) / 10,
      fuel: Math.round(this.fuel * 10) / 10,
      attitudeStatus: this.attitudeStatus,
      arcsecondError: Math.round(this.arcsecondError * 10) / 10,
      selectedStarIds: [...this.selectedStarIds],
      lockedConstellationId: this.lockedConstellationId,
      targetsCaptured,
      targetsTotal: this.targets.length,
      glareActive: this.glare.active,
      glareWashingReticle: this.isReticleInGlare(),
      tutorialStep: this.tutorialStep,
      paused: this.paused,
      player: {
        x: Math.round(this.yaw * 100) / 100,
        y: Math.round(this.pitch * 100) / 100,
        yaw: Math.round(this.yaw * 100) / 100,
        pitch: Math.round(this.pitch * 100) / 100,
        fuel: Math.round(this.fuel * 10) / 10,
        wheelX: Math.round(this.wheelX * 10) / 10,
        wheelY: Math.round(this.wheelY * 10) / 10,
        attitudeStatus: this.attitudeStatus,
      },
    };
  }
}
