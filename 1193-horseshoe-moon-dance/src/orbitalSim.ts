import EventEmitter from 'eventemitter3';
import type {
  ConceptId,
  MoonId,
  MoonState,
  OrbitLostReason,
  RogueAsteroidState,
  ScreenMode,
  SimSnapshot,
} from './types';

export interface SimEventMap {
  swap: (swaps: number, energyGain: number) => void;
  asteroidWarning: (targetMoon: MoonId) => void;
  asteroidImpact: (targetMoon: MoonId, knockDir: number) => void;
  nudge: (moonId: MoonId, cost: number, isStabilize: boolean) => void;
  orbitLost: (reason: OrbitLostReason, moonName: string) => void;
  concept: (conceptId: ConceptId) => void;
  stateChanged: () => void;
}

/**
 * Normalize angle to (-PI, PI]
 */
export function wrapAngle(rad: number): number {
  let a = (rad + Math.PI) % (Math.PI * 2);
  if (a <= 0) a += Math.PI * 2;
  return a - Math.PI;
}

/**
 * 2D Rotating-Frame Co-Orbital Horseshoe Simulation (Dermott & Murray guiding-center model)
 *
 * Units:
 *  - Reference orbital radius R0 = 1.0
 *  - 1 simulated year = SIM_SECONDS_PER_YEAR real seconds at 1x speed
 *  - Nominal radial separation A0 = 0.24 -> swaps occur every ~4.0 simulated years
 */
export class OrbitalSimulation extends EventEmitter<SimEventMap> {
  public static readonly SIM_SECONDS_PER_YEAR = 2.6;
  public static readonly NOMINAL_SEP = 0.24;
  public static readonly K_SHEAR = 6.0; // rad / (simYear * unitDr)
  public static readonly G_EFF = 0.0933; // Tuned for ~24 deg closest approach
  public static readonly SOFTENING_SQ = 0.0064; // epsilon^2
  public static readonly MAX_SAFE_OFFSET = 0.42;
  public static readonly COLLISION_DIST = 0.135;

  public screen: ScreenMode = 'title';
  public simYears = 0;
  public cleanSwaps = 0;
  public bestSwaps = 0;
  public energy = 75;
  public maxEnergy = 100;
  public massRatio = 4.0; // m_Janus / m_Epimetheus
  public timeScale = 1;
  public selectedMoon: MoonId = 'epimetheus';
  public swapFlashTimer = 0;
  public orbitLostReason: OrbitLostReason = null;
  public lostMoonName = '';
  public tutorialStep = -1;
  public activeConcept: ConceptId | null = null;
  public pausedForModal = false;

  public janus!: MoonState;
  public epimetheus!: MoonState;
  public asteroid!: RogueAsteroidState;

  private seenConcepts = new Set<ConceptId>();
  private lastSignSep = 1; // sign of (epimetheus.dr - janus.dr)
  private swapCooldownYears = 0;
  private nextAsteroidAtYear = 5.2;
  private asteroidCounter = 0;
  private trailTimer = 0;
  private subStepAccum = 0;

  constructor(initialBestSwaps = 0) {
    super();
    this.bestSwaps = initialBestSwaps;
    this.reset('title');
  }

  public get score(): number {
    return this.cleanSwaps * 100 + Math.floor(this.simYears * 10);
  }

  public getMassFractions(): { fJ: number; fE: number } {
    // Heavier moon moves less radially: fJ = mE / (mJ + mE) = 1 / (1 + q)
    const fJ = 1 / (1 + this.massRatio);
    const fE = this.massRatio / (1 + this.massRatio);
    return { fJ, fE };
  }

  public reset(targetScreen: ScreenMode = 'playing', keepSeenConcepts = true): void {
    this.screen = targetScreen;
    this.simYears = 0;
    this.cleanSwaps = 0;
    this.energy = 75;
    this.timeScale = 1;
    this.swapFlashTimer = 0;
    this.orbitLostReason = null;
    this.lostMoonName = '';
    this.pausedForModal = false;
    this.activeConcept = null;
    this.swapCooldownYears = 0.8;
    this.nextAsteroidAtYear = 5.0;
    this.asteroidCounter = 0;
    this.trailTimer = 0;
    this.subStepAccum = 0;

    if (!keepSeenConcepts) {
      this.seenConcepts.clear();
    }

    const { fJ, fE } = this.getMassFractions();
    const sep = OrbitalSimulation.NOMINAL_SEP;

    // Start with Janus in the inner lane (upper-left) catching up to Epimetheus (upper-right)
    this.janus = {
      id: 'janus',
      name: 'Janus',
      dr: -fJ * sep,
      vr: 0,
      theta: -2.45,
      idealDr: -fJ * sep,
      offTrackError: 0,
      trail: [],
      nudgeFlash: 0,
    };

    this.epimetheus = {
      id: 'epimetheus',
      name: 'Epimetheus',
      dr: fE * sep,
      vr: 0,
      theta: -0.65,
      idealDr: fE * sep,
      offTrackError: 0,
      trail: [],
      nudgeFlash: 0,
    };

    this.lastSignSep = 1; // epimetheus outer (+), janus inner (-)

    this.asteroid = {
      active: false,
      phase: 'warning',
      targetMoon: 'epimetheus',
      timeToImpact: 0,
      progress: 0,
      x: 2.2,
      y: 0,
      startX: 2.2,
      startY: 0,
      endX: -2.2,
      endY: 0,
      impactX: 1.0,
      impactY: 0,
      impulseApplied: false,
      knockDir: 1,
    };

    // Seed short initial trail so arcs look alive immediately
    this.recordTrailPoints();
    this.emit('stateChanged');
  }

  public setMassRatio(ratio: number, triggerPopup = true): void {
    const clamped = Math.max(0.5, Math.min(8.0, Math.round(ratio * 2) / 2));
    if (Math.abs(clamped - this.massRatio) < 0.001) return;

    // Preserve current radial separation & sign, smoothly rebalance around mean orbit
    const currentSep = this.epimetheus.dr - this.janus.dr;
    const cmDrift = this.getCenterOfMassDrift();
    this.massRatio = clamped;
    const { fJ, fE } = this.getMassFractions();

    this.janus.dr = cmDrift - fJ * currentSep;
    this.epimetheus.dr = cmDrift + fE * currentSep;
    this.updateIdealOffsets();

    if (triggerPopup && this.screen === 'playing') {
      this.maybeTriggerConcept('mass_ratio');
    }
    this.emit('stateChanged');
  }

  public setTimeScale(scale: number): void {
    this.timeScale = scale;
    this.emit('stateChanged');
  }

  public selectMoon(moonId: MoonId): void {
    this.selectedMoon = moonId;
    this.emit('stateChanged');
  }

  public getMoon(moonId: MoonId): MoonState {
    return moonId === 'janus' ? this.janus : this.epimetheus;
  }

  public getCenterOfMassDrift(): number {
    const { fJ, fE } = this.getMassFractions();
    // Center of mass radial offset = (mJ*drJ + mE*drE)/(mJ+mE) = fE*drJ + fJ*drE
    return fE * this.janus.dr + fJ * this.epimetheus.dr;
  }

  public maybeTriggerConcept(conceptId: ConceptId): void {
    if (this.seenConcepts.has(conceptId)) return;
    if (this.tutorialStep >= 0) return; // Don't interrupt onboarding wizard
    this.seenConcepts.add(conceptId);
    this.activeConcept = conceptId;
    this.pausedForModal = true;
    this.emit('concept', conceptId);
    this.emit('stateChanged');
  }

  public dismissConcept(): void {
    this.activeConcept = null;
    this.pausedForModal = false;
    this.emit('stateChanged');
  }

  /**
   * Apply radial nudge to a moon (dir: -1 inward, +1 outward)
   */
  public applyDirectionalNudge(moonId: MoonId, radialDelta: number): boolean {
    const cost = 12;
    if (this.screen !== 'playing' || this.energy < cost) return false;
    const moon = this.getMoon(moonId);
    this.energy = Math.max(0, this.energy - cost);
    moon.dr += radialDelta;
    moon.vr *= 0.35;
    moon.nudgeFlash = 0.55;
    this.selectedMoon = moonId;
    this.updateIdealOffsets();
    this.emit('nudge', moonId, cost, false);
    this.maybeTriggerConcept('energy_nudge');
    this.emit('stateChanged');
    return true;
  }

  /**
   * Apply a custom 2D drag-vector nudge (from moon position toward drag vector in normalized units)
   */
  public applyVectorNudge(moonId: MoonId, normDx: number, normDy: number): boolean {
    const cost = 12;
    if (this.screen !== 'playing' || this.energy < cost) return false;
    const moon = this.getMoon(moonId);
    const cosT = Math.cos(moon.theta);
    const sinT = Math.sin(moon.theta);
    // Project drag vector onto radial outward unit vector (cosT, sinT) and tangential (-sinT, cosT)
    const radialProj = normDx * cosT + normDy * sinT;
    const tangentProj = -normDx * sinT + normDy * cosT;

    const clampedRadial = Math.max(-0.12, Math.min(0.12, radialProj * 0.45));
    const clampedTheta = Math.max(-0.18, Math.min(0.18, tangentProj * 0.25));

    this.energy = Math.max(0, this.energy - cost);
    moon.dr += clampedRadial;
    moon.theta = wrapAngle(moon.theta + clampedTheta);
    moon.vr *= 0.25;
    moon.nudgeFlash = 0.55;
    this.selectedMoon = moonId;
    this.updateIdealOffsets();
    this.emit('nudge', moonId, cost, false);
    this.maybeTriggerConcept('energy_nudge');
    this.emit('stateChanged');
    return true;
  }

  /**
   * Smart-assist stabilize nudge: guides moon strongly back toward its ideal horseshoe lane
   */
  public applyStabilizeNudge(moonId: MoonId): boolean {
    const cost = 18;
    if (this.screen !== 'playing' || this.energy < cost) return false;
    const moon = this.getMoon(moonId);
    this.energy = Math.max(0, this.energy - cost);
    this.updateIdealOffsets();
    // Pull 82% of the way back to idealDr and damp radial wobble
    moon.dr = moon.dr + (moon.idealDr - moon.dr) * 0.82;
    moon.vr *= 0.1;
    moon.nudgeFlash = 0.65;
    this.selectedMoon = moonId;
    this.updateIdealOffsets();
    this.emit('nudge', moonId, cost, true);
    this.maybeTriggerConcept('energy_nudge');
    this.emit('stateChanged');
    return true;
  }

  public spawnRogueAsteroid(forcedTarget?: MoonId): void {
    if (this.asteroid.active) return;
    this.asteroidCounter++;
    const targetMoon: MoonId =
      forcedTarget ?? (this.asteroidCounter % 2 === 1 ? 'epimetheus' : 'janus');
    const moon = this.getMoon(targetMoon);

    // Predict where target moon will be in ~3.4 real seconds (~1.3 sim years at 1x)
    const warningRealSec = 3.6;
    const leadSimYears = (warningRealSec / OrbitalSimulation.SIM_SECONDS_PER_YEAR) * Math.max(1, this.timeScale);
    const predictedTheta = wrapAngle(moon.theta - OrbitalSimulation.K_SHEAR * moon.dr * leadSimYears * 0.72);
    const predictedR = 1.0 + moon.dr;

    const impactX = Math.cos(predictedTheta) * predictedR;
    const impactY = Math.sin(predictedTheta) * predictedR;

    // Tangent-ish crossing path from outside the system through impact point
    const approachAngle = predictedTheta + 0.85;
    const dirX = Math.cos(approachAngle);
    const dirY = Math.sin(approachAngle);

    const startX = impactX + dirX * 1.35;
    const startY = impactY + dirY * 1.35;
    const endX = impactX - dirX * 1.45;
    const endY = impactY - dirY * 1.45;

    // Knock away from ideal track (outward if already positive, inward if negative)
    const knockDir = moon.dr >= 0 ? 1 : -1;

    this.asteroid = {
      active: true,
      phase: 'warning',
      targetMoon,
      timeToImpact: warningRealSec,
      progress: 0,
      x: startX,
      y: startY,
      startX,
      startY,
      endX,
      endY,
      impactX,
      impactY,
      impulseApplied: false,
      knockDir,
    };

    this.selectedMoon = targetMoon;
    this.emit('asteroidWarning', targetMoon);
    this.maybeTriggerConcept('perturbation');
    this.emit('stateChanged');
  }

  /**
   * Advance simulation by dtReal seconds (real-time frame delta).
   */
  public step(dtReal: number): void {
    const clampedDt = Math.min(dtReal, 0.1);
    if (this.swapFlashTimer > 0) {
      this.swapFlashTimer = Math.max(0, this.swapFlashTimer - clampedDt);
    }
    if (this.janus.nudgeFlash > 0) {
      this.janus.nudgeFlash = Math.max(0, this.janus.nudgeFlash - clampedDt);
    }
    if (this.epimetheus.nudgeFlash > 0) {
      this.epimetheus.nudgeFlash = Math.max(0, this.epimetheus.nudgeFlash - clampedDt);
    }

    // On title screen, run gentle live showcase orbital dance at 1.1x!
    if (this.screen === 'title') {
      this.integrateFixed(clampedDt * 1.1, false);
      return;
    }

    if (this.screen !== 'playing' || this.pausedForModal || this.timeScale === 0) {
      return;
    }

    // During tutorial, run at gentle 0.85x with no asteroids so player can watch cleanly
    const effectiveScale = this.tutorialStep >= 0 ? 0.85 : this.timeScale;
    this.integrateFixed(clampedDt * effectiveScale, this.tutorialStep < 0);
  }

  private integrateFixed(scaledRealDt: number, allowHazards: boolean): void {
    const FIXED_DT = 1 / 120;
    this.subStepAccum += scaledRealDt;
    let steps = 0;
    while (this.subStepAccum >= FIXED_DT && steps < 32) {
      this.subStepAccum -= FIXED_DT;
      this.subStep(FIXED_DT, allowHazards);
      steps++;
      if (this.screen !== 'playing' && this.screen !== 'title') break;
    }
  }

  private subStep(dtReal: number, allowHazards: boolean): void {
    const dtYears = dtReal / OrbitalSimulation.SIM_SECONDS_PER_YEAR;
    this.simYears += dtYears;
    if (this.swapCooldownYears > 0) {
      this.swapCooldownYears = Math.max(0, this.swapCooldownYears - dtYears);
    }

    const { fJ, fE } = this.getMassFractions();
    const dTheta = wrapAngle(this.epimetheus.theta - this.janus.theta);

    // Dermott & Murray co-orbital gravitational exchange torque
    const distSq = 2 * (1 - Math.cos(dTheta)) + OrbitalSimulation.SOFTENING_SQ;
    const gravTorque =
      (OrbitalSimulation.G_EFF * Math.sin(dTheta)) / Math.pow(distSq, 1.5);

    // Radial dynamics: guiding-center exchange + residual perturbation velocity
    this.janus.dr += (fJ * gravTorque + this.janus.vr) * dtYears;
    this.epimetheus.dr += (-fE * gravTorque + this.epimetheus.vr) * dtYears;

    // Gentle natural damping on vr so asteroid impulse creates a clear, readable drift
    const vrDecay = Math.exp(-0.55 * dtYears);
    this.janus.vr *= vrDecay;
    this.epimetheus.vr *= vrDecay;

    // Keplerian shear in rotating frame
    this.janus.theta = wrapAngle(
      this.janus.theta - OrbitalSimulation.K_SHEAR * this.janus.dr * dtYears
    );
    this.epimetheus.theta = wrapAngle(
      this.epimetheus.theta - OrbitalSimulation.K_SHEAR * this.epimetheus.dr * dtYears
    );

    // Passive tiny energy trickle so player never gets permanently soft-locked
    if (this.screen === 'playing' && this.energy < this.maxEnergy) {
      this.energy = Math.min(this.maxEnergy, this.energy + dtYears * 1.4);
    }

    this.updateIdealOffsets();

    // Detect clean lane swap (epimetheus.dr - janus.dr flips sign while near conjunction)
    const sep = this.epimetheus.dr - this.janus.dr;
    const newSign = sep >= 0 ? 1 : -1;
    if (
      newSign !== this.lastSignSep &&
      Math.abs(sep) > 0.015 &&
      this.swapCooldownYears <= 0
    ) {
      this.lastSignSep = newSign;
      this.swapCooldownYears = 1.6;
      if (this.screen === 'playing') {
        this.cleanSwaps += 1;
        if (this.cleanSwaps > this.bestSwaps) {
          this.bestSwaps = this.cleanSwaps;
        }
        const gain = 25;
        this.energy = Math.min(this.maxEnergy, this.energy + gain);
        this.swapFlashTimer = 2.0;
        this.emit('swap', this.cleanSwaps, gain);
        this.maybeTriggerConcept('lane_swap');
        this.emit('stateChanged');
      }
    }

    // Record glowing trail points
    this.trailTimer += dtReal;
    if (this.trailTimer >= 0.045) {
      this.trailTimer = 0;
      this.recordTrailPoints();
    }

    // Rogue Asteroid lifecycle
    if (allowHazards && this.screen === 'playing') {
      if (!this.asteroid.active && this.simYears >= this.nextAsteroidAtYear) {
        this.spawnRogueAsteroid();
        this.nextAsteroidAtYear = this.simYears + 5.2;
      } else if (this.asteroid.active) {
        this.stepAsteroid(dtReal);
      }

      // Check failure conditions (Collision or Escaped Resonance)
      this.checkOrbitIntegrity();
    }
  }

  private stepAsteroid(dtReal: number): void {
    const a = this.asteroid;
    if (a.phase === 'warning') {
      a.timeToImpact -= dtReal;
      if (a.timeToImpact <= 0) {
        a.phase = 'flyby';
        a.progress = 0;
      }
      return;
    }

    // Flyby lasts ~1.8s
    a.progress += dtReal / 1.8;
    const t = Math.min(1, a.progress);
    a.x = a.startX + (a.endX - a.startX) * t;
    a.y = a.startY + (a.endY - a.startY) * t;

    // Apply gravitational perturbation at midpoint of flyby
    if (!a.impulseApplied && t >= 0.48) {
      a.impulseApplied = true;
      const moon = this.getMoon(a.targetMoon);
      // Knock moon noticeably off-track so player has a clear, exciting rescue task!
      const knockStrength = 0.145;
      moon.dr += a.knockDir * knockStrength;
      moon.vr += a.knockDir * 0.085;
      this.updateIdealOffsets();
      this.emit('asteroidImpact', a.targetMoon, a.knockDir);
      this.emit('stateChanged');
    }

    if (a.progress >= 1) {
      a.active = false;
      this.emit('stateChanged');
    }
  }

  private updateIdealOffsets(): void {
    const { fJ, fE } = this.getMassFractions();
    const sepSign = this.epimetheus.dr - this.janus.dr >= 0 ? 1 : -1;
    this.janus.idealDr = -fJ * OrbitalSimulation.NOMINAL_SEP * sepSign;
    this.epimetheus.idealDr = fE * OrbitalSimulation.NOMINAL_SEP * sepSign;

    this.janus.offTrackError = Math.abs(this.janus.dr - this.janus.idealDr);
    this.epimetheus.offTrackError = Math.abs(this.epimetheus.dr - this.epimetheus.idealDr);
  }

  private checkOrbitIntegrity(): void {
    // 1. Check moon-to-moon collision
    const jx = Math.cos(this.janus.theta) * (1 + this.janus.dr);
    const jy = Math.sin(this.janus.theta) * (1 + this.janus.dr);
    const ex = Math.cos(this.epimetheus.theta) * (1 + this.epimetheus.dr);
    const ey = Math.sin(this.epimetheus.theta) * (1 + this.epimetheus.dr);
    const dist = Math.hypot(ex - jx, ey - jy);

    if (dist < OrbitalSimulation.COLLISION_DIST) {
      this.triggerOrbitLost('collision', 'Janus & Epimetheus');
      return;
    }

    // 2. Check radial escape from co-orbital corridor
    if (Math.abs(this.janus.dr) > OrbitalSimulation.MAX_SAFE_OFFSET) {
      this.triggerOrbitLost('escape', 'Janus');
      return;
    }
    if (Math.abs(this.epimetheus.dr) > OrbitalSimulation.MAX_SAFE_OFFSET) {
      this.triggerOrbitLost('escape', 'Epimetheus');
    }
  }

  private triggerOrbitLost(reason: OrbitLostReason, moonName: string): void {
    this.screen = 'gameover';
    this.orbitLostReason = reason;
    this.lostMoonName = moonName;
    this.asteroid.active = false;
    this.emit('orbitLost', reason, moonName);
    this.emit('stateChanged');
  }

  private recordTrailPoints(): void {
    const maxLen = 190;
    this.janus.trail.push({ r: 1 + this.janus.dr, theta: this.janus.theta });
    if (this.janus.trail.length > maxLen) this.janus.trail.shift();

    this.epimetheus.trail.push({ r: 1 + this.epimetheus.dr, theta: this.epimetheus.theta });
    if (this.epimetheus.trail.length > maxLen) this.epimetheus.trail.shift();
  }

  public getSnapshot(): SimSnapshot {
    return {
      screen: this.screen,
      simYears: this.simYears,
      cleanSwaps: this.cleanSwaps,
      bestSwaps: this.bestSwaps,
      score: this.score,
      energy: this.energy,
      maxEnergy: this.maxEnergy,
      massRatio: this.massRatio,
      timeScale: this.timeScale,
      selectedMoon: this.selectedMoon,
      janusInner: this.janus.dr < this.epimetheus.dr,
      swapFlashTimer: this.swapFlashTimer,
      orbitLostReason: this.orbitLostReason,
      lostMoonName: this.lostMoonName,
      tutorialStep: this.tutorialStep,
      activeConcept: this.activeConcept,
      janus: this.janus,
      epimetheus: this.epimetheus,
      asteroid: this.asteroid,
    };
  }
}
