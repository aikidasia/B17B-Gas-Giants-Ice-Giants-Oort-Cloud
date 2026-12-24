import type { MilestoneConfig, SimParams, WaveAnalysis } from '../types';

export interface FluidParticle {
  angle: number;       // radians 0..2π
  band: number;        // 0 = polar eye, 1 = inner core, 2 = main jet, 3 = outer eddies, 4 = outer ring
  radiusNorm: number;  // 0.04..0.94 normalized tank radius
  speedOffset: number;
  size: number;
  hueMix: number;      // 0 = deep teal, 1 = golden ochre
  alpha: number;
}

export interface RippleWave {
  active: boolean;
  progress: number;    // 0..1
  sides: number;
  originTime: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export class FluidTankSim {
  public params: SimParams = { spinRate: 68, shear: 70, viscosity: 30 };
  public time = 0;
  public tankAngle = 0;
  public wavePhase = 0;
  public particles: FluidParticle[] = [];
  public ripple: RippleWave = { active: false, progress: 0, sides: 6, originTime: 0 };

  // Smoothed visual state for buttery transitions
  public smoothSides = 6;
  public smoothAmp = 0.12;
  public smoothCoherence = 0.85;
  public smoothTurbulence = 0.05;
  public lockProgress = 0;
  public isLocked = false;
  public lockedSides = 0;

  private activeMilestone: MilestoneConfig | null = null;
  private isSandbox = false;
  private onLockCallback: ((sides: number) => void) | null = null;

  constructor(particleCount = 860) {
    this.initParticles(particleCount);
  }

  private initParticles(count: number): void {
    this.particles = [];
    // Deterministic LCG so initial particle layout is consistent and clean
    let seed = 133742;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const rRoll = rand();
      let band = 2;
      let radiusNorm = 0.56;
      let hueMix = 0.8;
      let size = 2.0;

      if (rRoll < 0.11) {
        // Polar eye hurricane
        band = 0;
        radiusNorm = 0.04 + rand() * 0.14;
        hueMix = 0.92;
        size = 1.6 + rand() * 1.4;
      } else if (rRoll < 0.30) {
        // Inner ring
        band = 1;
        radiusNorm = 0.19 + rand() * 0.25;
        hueMix = 0.55 + rand() * 0.3;
        size = 1.5 + rand() * 1.4;
      } else if (rRoll < 0.64) {
        // Primary polygonal jet stream
        band = 2;
        radiusNorm = 0.45 + rand() * 0.20;
        hueMix = 0.78 + rand() * 0.22;
        size = 1.9 + rand() * 1.8;
      } else if (rRoll < 0.84) {
        // Counter-rotating teal corner eddies
        band = 3;
        radiusNorm = 0.66 + rand() * 0.15;
        hueMix = 0.12 + rand() * 0.28;
        size = 1.6 + rand() * 1.5;
      } else {
        // Outer tank wall band
        band = 4;
        radiusNorm = 0.82 + rand() * 0.13;
        hueMix = 0.05 + rand() * 0.2;
        size = 1.4 + rand() * 1.2;
      }

      this.particles.push({
        angle: rand() * Math.PI * 2,
        band,
        radiusNorm,
        speedOffset: 0.82 + rand() * 0.36,
        size,
        hueMix,
        alpha: 0.45 + rand() * 0.5
      });
    }
  }

  public setTarget(milestone: MilestoneConfig | null, isSandbox: boolean): void {
    this.activeMilestone = milestone;
    this.isSandbox = isSandbox;
    this.lockProgress = 0;
    this.isLocked = false;
    this.lockedSides = 0;
  }

  public setOnLock(cb: (sides: number) => void): void {
    this.onLockCallback = cb;
  }

  public setParams(next: Partial<SimParams>): void {
    if (typeof next.spinRate === 'number' && Number.isFinite(next.spinRate)) {
      this.params.spinRate = clamp(next.spinRate, 10, 100);
    }
    if (typeof next.shear === 'number' && Number.isFinite(next.shear)) {
      this.params.shear = clamp(next.shear, 10, 100);
    }
    if (typeof next.viscosity === 'number' && Number.isFinite(next.viscosity)) {
      this.params.viscosity = clamp(next.viscosity, 10, 100);
    }
  }

  public triggerRipple(sides: number): void {
    this.ripple = {
      active: true,
      progress: 0,
      sides,
      originTime: this.time
    };
  }

  public analyze(): WaveAnalysis {
    const { spinRate, shear, viscosity } = this.params;

    // Dimensionless fluid-dynamics numbers (educational scaling)
    const rossbyNumber = Number(((shear / Math.max(12, spinRate)) * 0.42).toFixed(2));
    const reynoldsNumber = Math.round((shear * 18) / Math.max(8, viscosity) * 45);
    const ekmanNumber = Number(((viscosity / Math.max(15, spinRate)) * 0.0085).toFixed(4));

    // Continuous natural Rossby wavenumber m:
    // Tuned so M1(30,35,60)->3.0, M2(54,58,42)->5.0, M3(68,70,30)->6.0, M4(92,92,16)->8.0
    const rawMode = clamp(
      1.55 + 0.034 * spinRate + 0.038 * shear - 0.015 * viscosity,
      2.2,
      8.8
    );

    const nearestInt = clamp(Math.round(rawMode), 3, 8);
    const modeFracErr = Math.abs(rawMode - nearestInt);

    // Ideal balance: shear should track spinRate roughly, and viscosity shouldn't be too high or too low
    const balanceDiff = Math.abs(shear - spinRate);
    const balanceScore = clamp(1 - Math.max(0, balanceDiff - 14) / 50, 0, 1);

    // Turbulence occurs when shear is very high but viscosity is too low
    const idealViscForMode = clamp(92 - nearestInt * 9.5, 14, 72);
    const viscDiff = Math.abs(viscosity - idealViscForMode);
    const viscScore = clamp(1 - Math.max(0, viscDiff - 12) / 48, 0, 1);

    const turbulence = clamp(
      ((shear - viscosity * 1.45 - 22) / 60) * 0.85,
      0,
      1
    );

    // Over-damping when viscosity is very high relative to shear
    const damping = clamp((viscosity - shear * 0.9 - 24) / 45, 0, 1);

    const modeClarity = clamp(1 - modeFracErr * 2.1, 0, 1);
    const coherence = clamp(
      modeClarity * 0.5 + balanceScore * 0.25 + viscScore * 0.25 - turbulence * 0.35 - damping * 0.4,
      0.08,
      1
    );

    const detectedSides = damping > 0.65 || coherence < 0.24 ? 0 : nearestInt;
    const amplitude = clamp((0.04 + 0.145 * coherence) * (1 - damping * 0.7), 0.015, 0.19);

    let matchScore = coherence;
    let targetSides: number | null = null;
    let hint = 'Experiment freely — hold steady on any polygon to lock it!';

    if (!this.isSandbox && this.activeMilestone) {
      const m = this.activeMilestone;
      targetSides = m.targetSides;
      const dSpin = Math.abs(spinRate - m.targetParams.spinRate) / m.tolerance.spin;
      const dShear = Math.abs(shear - m.targetParams.shear) / m.tolerance.shear;
      const dVisc = Math.abs(viscosity - m.targetParams.viscosity) / m.tolerance.viscosity;

      const paramDist = Math.sqrt((dSpin * dSpin + dShear * dShear + dVisc * dVisc) / 3);
      const paramScore = clamp(1 - Math.max(0, paramDist - 0.35) * 0.58, 0, 1);
      const sideBonus = detectedSides === targetSides ? 1 : clamp(1 - Math.abs(rawMode - targetSides) * 0.45, 0, 0.65);
      matchScore = clamp(paramScore * 0.65 + sideBonus * 0.35, 0, 1);

      // Plain K-12 tuning guidance
      if (this.isLocked) {
        hint = `Locked! ${targetSides}-sided Rossby wave stabilized.`;
      } else if (matchScore >= 0.78) {
        hint = `HOLD STEADY — Locking ${targetSides}-sided wave...`;
      } else {
        const hints: string[] = [];
        if (spinRate < m.targetParams.spinRate - m.tolerance.spin * 0.7) hints.push('Raise Spin Rate');
        else if (spinRate > m.targetParams.spinRate + m.tolerance.spin * 0.7) hints.push('Lower Spin Rate');

        if (shear < m.targetParams.shear - m.tolerance.shear * 0.7) hints.push('Raise Shear');
        else if (shear > m.targetParams.shear + m.tolerance.shear * 0.7) hints.push('Lower Shear');

        if (viscosity < m.targetParams.viscosity - m.tolerance.viscosity * 0.7) hints.push('Raise Viscosity');
        else if (viscosity > m.targetParams.viscosity + m.tolerance.viscosity * 0.7) hints.push('Lower Viscosity');

        hint = hints.length > 0
          ? `Tip: ${hints.slice(0, 2).join(' & ')}`
          : `Almost there! Fine-tune for ${targetSides} crisp sides.`;
      }
    } else if (this.isSandbox) {
      if (detectedSides >= 3 && coherence >= 0.80) {
        hint = `Stable ${detectedSides}-sided polygon detected! Hold to pulse ripple.`;
      } else if (damping > 0.55) {
        hint = 'Fluid is very thick — lower Viscosity to let waves form.';
      } else if (turbulence > 0.45) {
        hint = 'Turbulent flow — raise Viscosity slightly to sharpen edges.';
      } else {
        hint = 'Balance Spin Rate & Shear to lock a 3, 4, 5, 6, 7, or 8-sided wave.';
      }
    }

    return {
      rawMode,
      detectedSides,
      targetSides,
      coherence,
      matchScore,
      amplitude,
      turbulence,
      rossbyNumber,
      reynoldsNumber,
      ekmanNumber,
      lockProgress: this.lockProgress,
      isLocked: this.isLocked,
      hint
    };
  }

  public step(dt: number, allowLocking = true): WaveAnalysis {
    const safeDt = clamp(dt, 0, 0.1);
    this.time += safeDt;

    const analysis = this.analyze();

    // Smoothly interpolate visual shape parameters
    const lerp = 1 - Math.exp(-safeDt * 6.5);
    const visualTargetSides = analysis.detectedSides >= 3 ? analysis.detectedSides : analysis.rawMode;
    this.smoothSides += (visualTargetSides - this.smoothSides) * lerp;
    this.smoothAmp += (analysis.amplitude - this.smoothAmp) * lerp;
    this.smoothCoherence += (analysis.coherence - this.smoothCoherence) * lerp;
    this.smoothTurbulence += (analysis.turbulence - this.smoothTurbulence) * lerp;

    // Tank rotates steadily with spinRate; Rossby wave drifts slightly retrograde
    const omegaTank = 0.25 + (this.params.spinRate / 100) * 1.45;
    this.tankAngle = (this.tankAngle + omegaTank * safeDt) % (Math.PI * 2);
    const waveDrift = omegaTank * 0.18 + (this.params.shear / 100) * 0.22;
    this.wavePhase = (this.wavePhase + waveDrift * safeDt) % (Math.PI * 2);

    // Advect fluid tracer particles along differential shear bands
    const shearFactor = this.params.shear / 100;
    const spinFactor = this.params.spinRate / 100;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      let angVel = 0.35 + spinFactor * 0.85;
      if (p.band === 0) {
        angVel *= 2.1;
      } else if (p.band === 1) {
        angVel *= 1.35 + shearFactor * 0.55;
      } else if (p.band === 2) {
        angVel *= 1.15 + shearFactor * 1.25;
      } else if (p.band === 3) {
        // Outer eddies drift slower
        angVel *= 0.45 + (1 - shearFactor) * 0.35;
      } else {
        angVel *= 0.32;
      }
      p.angle = (p.angle + angVel * p.speedOffset * safeDt) % (Math.PI * 2);
    }

    // Update lock-in progress
    if (allowLocking) {
      const lockThreshold = this.isSandbox ? 0.82 : 0.78;
      const canLock = this.isSandbox
        ? analysis.detectedSides >= 3 && analysis.coherence >= lockThreshold
        : analysis.matchScore >= lockThreshold;

      if (canLock) {
        if (!this.isLocked || (this.isSandbox && this.lockedSides !== analysis.detectedSides)) {
          this.lockProgress = clamp(this.lockProgress + safeDt * 0.48, 0, 1);
          if (this.lockProgress >= 1) {
            this.isLocked = true;
            this.lockedSides = this.isSandbox
              ? analysis.detectedSides
              : (this.activeMilestone?.targetSides ?? analysis.detectedSides);
            this.triggerRipple(this.lockedSides);
            if (this.onLockCallback) {
              this.onLockCallback(this.lockedSides);
            }
          }
        }
      } else {
        this.lockProgress = clamp(this.lockProgress - safeDt * 0.38, 0, 1);
        if (this.isSandbox && this.lockProgress < 0.2) {
          this.isLocked = false;
        }
      }
    }

    // Advance active ripple wave
    if (this.ripple.active) {
      this.ripple.progress += safeDt * 0.58;
      if (this.ripple.progress >= 1) {
        this.ripple.active = false;
        this.ripple.progress = 1;
      }
    }

    analysis.lockProgress = this.lockProgress;
    analysis.isLocked = this.isLocked;
    return analysis;
  }

  /**
   * Computes the polygonal Rossby wave radius multiplier at angle theta.
   */
  public polygonRadiusFactor(theta: number, radiusNorm: number): number {
    // Envelope peaks at the main jet stream (radiusNorm ~ 0.56) and tapers at pole & wall
    const jetEnvelope = Math.exp(-Math.pow((radiusNorm - 0.56) / 0.27, 2));
    const m = Math.max(2.5, this.smoothSides);
    const phase = theta - this.wavePhase;

    // 1. Sinusoidal Rossby wave (dominant while tuning)
    const wave = Math.cos(m * phase);

    // 2. Authentic flat-sided regular m-gon polar profile (sharpens as coherence rises)
    const mInt = Math.max(3, Math.round(m));
    const sector = (Math.PI * 2) / mInt;
    const wrapped = (((phase % sector) + sector) % sector) - sector * 0.5;
    // Soften corners slightly with 0.86 factor so fluid streamlines stay smooth
    const polyExact = Math.cos(Math.PI / mInt) / Math.cos(wrapped * 0.86) - 1;
    // Normalize polygon deviation roughly to [-1, 1]
    const polyNorm = polyExact * (mInt <= 4 ? 2.4 : mInt <= 6 ? 5.2 : 8.2);

    const sharpMix = clamp((this.smoothCoherence - 0.25) / 0.65, 0, 1);
    const blended = wave * (1 - sharpMix * 0.72) + polyNorm * (sharpMix * 0.72);
    const turb = this.smoothTurbulence * 0.35 * Math.sin((m + 2.3) * phase + this.time * 4.2);

    return 1 + this.smoothAmp * 0.82 * jetEnvelope * (blended + turb);
  }
}
