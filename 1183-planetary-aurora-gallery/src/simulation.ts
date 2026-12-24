import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import {
  FieldGeometry,
  GameStateSnapshot,
  GasType,
  SaveData,
  ScreenMode,
  SpectrumView,
  WorldConfig,
  WorldId,
} from './types';
import { WORLD_ORDER, WORLDS } from './data/worlds';

export interface SolarParticle {
  x: number; // normalized -1.2 .. 1.2 relative to planet center (units of planetRadius)
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  isGust: boolean;
  funneled: boolean;
  hueShift: number;
}

export interface BloomPhoton {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  synthesizedWorlds: [],
  seenConcepts: [],
  tutorialCompleted: false,
  score: 0,
  activeWorld: 'earth',
};

const SAVE_KEY = 'aurora_gallery_save_v1';

export class AuroraSimulation {
  screen: ScreenMode = 'title';
  activeWorld: WorldId = 'earth';
  selectedGas: GasType = 'H2'; // Intentionally starts unmatched on Earth for tutorial step 1
  selectedField: FieldGeometry = 'tilted_offset'; // Unmatched for tutorial step 2
  tiltDeg = 32;
  spectrumView: SpectrumView = 'mix';

  synthesizedWorlds = new Set<WorldId>();
  seenConcepts = new Set<string>();
  tutorialCompleted = false;
  tutorialStep = 0; // 0..3
  score = 0;

  // Live physics / wave animation state
  time = 0;
  paused = false;
  gustTestedForWorld = false;
  gustEnergy = 0; // 0..1 active gust surge
  shieldRippleAmp = 0; // 0..1 spring-damper ripple amplitude on magnetopause
  shieldRippleVel = 0;
  shieldStability = 0.62; // 0..1 live gauge readout
  bloomTimer = 0; // > 0 during Spectrum Bloom celebration (seconds)
  wasTiltLocked = false;

  particles: SolarParticle[] = [];
  bloomPhotons: BloomPhoton[] = [];

  private unsubscribeAutoSave: (() => void) | null = null;
  private listeners = new Set<() => void>();

  constructor() {
    this.seedParticles();
  }

  onChange(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emitChange(): void {
    for (const fn of this.listeners) fn();
  }

  get world(): WorldConfig {
    return WORLDS[this.activeWorld];
  }

  async hydrateSave(): Promise<boolean> {
    const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
    if (!raw || typeof raw !== 'object') {
      return false;
    }
    const validWorlds = Array.isArray(raw.synthesizedWorlds)
      ? raw.synthesizedWorlds.filter((w): w is WorldId => WORLD_ORDER.includes(w as WorldId))
      : [];
    this.synthesizedWorlds = new Set(validWorlds);
    this.seenConcepts = new Set(Array.isArray(raw.seenConcepts) ? raw.seenConcepts.map(String) : []);
    this.tutorialCompleted = Boolean(raw.tutorialCompleted);
    this.score = Number.isFinite(raw.score) ? Number(raw.score) : 0;
    if (raw.activeWorld && WORLD_ORDER.includes(raw.activeWorld)) {
      this.activeWorld = raw.activeWorld;
    }
    if (this.synthesizedWorlds.has(this.activeWorld)) {
      this.applyMatchedPreset(this.activeWorld);
    } else {
      this.applyInitialUnmatchedPreset(this.activeWorld);
    }
    this.emitChange();
    return validWorlds.length > 0;
  }

  startAutoSave(): void {
    if (this.unsubscribeAutoSave) return;
    this.unsubscribeAutoSave = registerAutoSave(
      () => ({ [SAVE_KEY]: this.buildSaveData() }),
      { intervalMs: 10000 }
    );
  }

  private buildSaveData(): SaveData {
    return {
      schemaVersion: 1,
      synthesizedWorlds: Array.from(this.synthesizedWorlds),
      seenConcepts: Array.from(this.seenConcepts),
      tutorialCompleted: this.tutorialCompleted,
      score: this.score,
      activeWorld: this.activeWorld,
    };
  }

  persistNow(): void {
    void saveState(SAVE_KEY, this.buildSaveData());
  }

  enterGallery(): void {
    this.screen = 'playing';
    this.startAutoSave();
    if (this.tutorialCompleted) {
      this.tutorialStep = 4;
    } else if (this.activeWorld === 'earth' && !this.synthesizedWorlds.has('earth')) {
      this.applyInitialUnmatchedPreset('earth');
      this.tutorialStep = 0;
    }
    this.emitChange();
  }

  selectWorld(id: WorldId): { showConcept: boolean } {
    if (!WORLDS[id]) return { showConcept: false };
    this.activeWorld = id;
    this.bloomTimer = 0;
    this.bloomPhotons = [];
    this.gustEnergy = 0;
    this.shieldRippleAmp = 0;

    if (this.synthesizedWorlds.has(id)) {
      this.applyMatchedPreset(id);
    } else {
      this.applyInitialUnmatchedPreset(id);
    }

    const worldCfg = WORLDS[id];
    const showConcept = Boolean(worldCfg.conceptIntro && !this.seenConcepts.has(id));
    if (showConcept) {
      this.seenConcepts.add(id);
      this.persistNow();
    }

    this.updateTutorialProgress();
    this.emitChange();
    return { showConcept };
  }

  private applyMatchedPreset(id: WorldId): void {
    const w = WORLDS[id];
    this.selectedGas = w.targetGas;
    this.selectedField = w.targetField;
    this.tiltDeg = w.targetTiltDeg;
    this.gustTestedForWorld = true;
    this.wasTiltLocked = true;
    this.shieldStability = w.shieldStrength;
  }

  private applyInitialUnmatchedPreset(id: WorldId): void {
    const w = WORLDS[id];
    // Pick a contrasting starting gas and field so players actively discover and match them
    this.selectedGas = w.targetGas === 'O2_N2' ? 'H2' : w.targetGas === 'H2' ? 'O2_N2' : 'H2';
    this.selectedField =
      w.targetField === 'dipole'
        ? 'tilted_offset'
        : w.targetField === 'tilted_offset'
          ? 'dipole'
          : 'dipole';
    this.tiltDeg = w.defaultTiltDeg;
    this.gustTestedForWorld = false;
    this.wasTiltLocked = this.isTiltMatched();
    this.shieldStability = Math.max(0.28, w.shieldStrength * 0.55);
  }

  setGas(gas: GasType): boolean {
    this.selectedGas = gas;
    this.updateTutorialProgress();
    this.emitChange();
    return this.isGasMatched();
  }

  setField(field: FieldGeometry): boolean {
    this.selectedField = field;
    this.updateTutorialProgress();
    this.emitChange();
    return this.isFieldMatched();
  }

  setTilt(deg: number): { lockedNow: boolean; resonance: number } {
    const clamped = Math.max(0, Math.min(70, Math.round(deg)));
    this.tiltDeg = clamped;
    const locked = this.isTiltMatched();
    const lockedNow = locked && !this.wasTiltLocked;
    this.wasTiltLocked = locked;
    this.updateTutorialProgress();
    this.emitChange();
    return { lockedNow, resonance: this.getResonance() };
  }

  toggleSpectrumView(): SpectrumView {
    this.spectrumView = this.spectrumView === 'mix' ? 'uv' : 'mix';
    this.emitChange();
    return this.spectrumView;
  }

  skipTutorial(): void {
    this.tutorialCompleted = true;
    this.tutorialStep = 4;
    this.persistNow();
    this.emitChange();
  }

  isGasMatched(): boolean {
    return this.selectedGas === this.world.targetGas;
  }

  isFieldMatched(): boolean {
    return this.selectedField === this.world.targetField;
  }

  isTiltMatched(): boolean {
    return Math.abs(this.tiltDeg - this.world.targetTiltDeg) <= this.world.tiltToleranceDeg;
  }

  /** Returns 0..1 resonance alignment for the Optics Wave Oscilloscope */
  getResonance(): number {
    const diff = Math.abs(this.tiltDeg - this.world.targetTiltDeg);
    const score = Math.max(0, 1 - diff / 38);
    return Math.min(1, Math.pow(score, 1.35));
  }

  isReadyToSynthesize(): boolean {
    return this.isGasMatched() && this.isFieldMatched() && this.isTiltMatched() && this.gustTestedForWorld;
  }

  isAllParametersMatched(): boolean {
    return this.isGasMatched() && this.isFieldMatched() && this.isTiltMatched();
  }

  triggerSolarGust(): void {
    this.gustEnergy = 1.0;
    this.shieldRippleAmp = Math.min(1.0, this.shieldRippleAmp + 0.85);
    this.shieldRippleVel = 3.2;
    this.gustTestedForWorld = true;

    // Spawn a dense burst of glowing solar wind gust particles from the left
    for (let i = 0; i < 28; i++) {
      this.particles.push({
        x: -3.4 - Math.random() * 1.4,
        y: (Math.random() - 0.5) * 3.0,
        vx: 2.3 + Math.random() * 1.1,
        vy: (Math.random() - 0.5) * 0.25,
        size: 2.2 + Math.random() * 2.4,
        alpha: 0.95,
        isGust: true,
        funneled: false,
        hueShift: Math.random(),
      });
    }

    this.updateTutorialProgress();
    this.emitChange();
  }

  synthesizeCurrentWorld(): { success: boolean; newlySynthesized: boolean; allDone: boolean } {
    if (!this.isAllParametersMatched()) {
      return { success: false, newlySynthesized: false, allDone: false };
    }
    // Ensure shield gust visual ripples nicely even if player tapped Synthesize directly
    if (!this.gustTestedForWorld) {
      this.triggerSolarGust();
    }

    const newlySynthesized = !this.synthesizedWorlds.has(this.activeWorld);
    if (newlySynthesized) {
      this.synthesizedWorlds.add(this.activeWorld);
      this.score += 200;
    } else {
      this.score += 25;
    }

    if (this.activeWorld === 'earth' && !this.tutorialCompleted) {
      this.tutorialCompleted = true;
      this.tutorialStep = 4;
    }

    // Trigger Spectrum Bloom celebration
    this.bloomTimer = 3.4;
    this.gustEnergy = Math.max(this.gustEnergy, 0.85);
    this.spawnBloomPhotons();

    this.persistNow();
    this.emitChange();

    return {
      success: true,
      newlySynthesized,
      allDone: this.synthesizedWorlds.size === WORLD_ORDER.length,
    };
  }

  private spawnBloomPhotons(): void {
    const w = this.world;
    const palette = [
      w.auroraColors.primary,
      w.auroraColors.secondary,
      w.auroraColors.uvPrimary,
      '#ffffff',
    ];
    this.bloomPhotons = [];
    for (let i = 0; i < 56; i++) {
      this.bloomPhotons.push({
        angle: (Math.PI * 2 * i) / 56 + Math.random() * 0.14,
        radius: 1.05 + Math.random() * 0.25,
        speed: 0.7 + Math.random() * 1.4,
        size: 2 + Math.random() * 3.5,
        life: 0,
        maxLife: 1.8 + Math.random() * 1.4,
        color: palette[i % palette.length],
      });
    }
  }

  private updateTutorialProgress(): void {
    if (this.tutorialCompleted || this.activeWorld !== 'earth') return;
    if (!this.isGasMatched()) {
      this.tutorialStep = 0;
    } else if (!this.isFieldMatched()) {
      this.tutorialStep = 1;
    } else if (!this.isTiltMatched()) {
      this.tutorialStep = 2;
    } else {
      this.tutorialStep = 3;
    }
  }

  private seedParticles(): void {
    this.particles = [];
    for (let i = 0; i < 72; i++) {
      this.particles.push(this.createAmbientParticle(true));
    }
  }

  private createAmbientParticle(randomX: boolean): SolarParticle {
    return {
      x: randomX ? -3.4 + Math.random() * 6.8 : -3.4 - Math.random() * 0.6,
      y: (Math.random() - 0.5) * 3.8,
      vx: 0.95 + Math.random() * 0.65,
      vy: (Math.random() - 0.5) * 0.08,
      size: 1.3 + Math.random() * 1.6,
      alpha: 0.45 + Math.random() * 0.4,
      isGust: false,
      funneled: false,
      hueShift: Math.random(),
    };
  }

  step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.05, Math.max(0.001, dt));
    this.time += clampedDt;

    // Decay gust energy & bloom timer
    if (this.gustEnergy > 0) {
      this.gustEnergy = Math.max(0, this.gustEnergy - clampedDt * 0.42);
    }
    if (this.bloomTimer > 0) {
      this.bloomTimer = Math.max(0, this.bloomTimer - clampedDt);
    }

    // Spring-damper magnetopause deflector ripple
    const springK = 36;
    const damping = 3.8;
    const accel = -springK * this.shieldRippleAmp - damping * this.shieldRippleVel;
    this.shieldRippleVel += accel * clampedDt;
    this.shieldRippleAmp = Math.max(0, Math.min(1.2, this.shieldRippleAmp + this.shieldRippleVel * clampedDt));
    if (Math.abs(this.shieldRippleAmp) < 0.005 && Math.abs(this.shieldRippleVel) < 0.02) {
      this.shieldRippleAmp = 0;
      this.shieldRippleVel = 0;
    }

    // Smooth Shield Stability gauge target
    const fieldFactor = this.isFieldMatched() ? 1.0 : 0.58;
    const tiltFactor = 0.65 + 0.35 * this.getResonance();
    const gustDip = this.gustEnergy * (1 - this.world.shieldStrength * 0.55) * 0.24;
    const targetStability = Math.max(
      0.18,
      Math.min(1.0, this.world.shieldStrength * fieldFactor * tiltFactor - gustDip)
    );
    this.shieldStability += (targetStability - this.shieldStability) * Math.min(1, clampedDt * 5);

    // Update solar wind particles
    const bowRadius = this.selectedField === 'crustal_patches' ? 1.18 : 1.95;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;

      const dist = Math.hypot(p.x, p.y);
      // Deflect around magnetopause bow shock on the sunward (left) side
      if (p.x < 0.3 && dist < bowRadius && dist > 0.85) {
        if (this.selectedField !== 'crustal_patches') {
          // Some particles funnel toward the magnetic poles; most deflect around the bow shock
          if (Math.abs(p.y) < 0.52 && !p.funneled) {
            p.funneled = true;
          }
          if (p.funneled) {
            const poleSign = p.y >= 0 ? 1 : -1;
            const tiltRad = (this.tiltDeg * Math.PI) / 180;
            const poleX = Math.sin(tiltRad) * poleSign * 0.9;
            const poleY = -Math.cos(tiltRad) * poleSign * 0.95;
            p.vx += (poleX - p.x) * 3.8 * clampedDt;
            p.vy += (poleY - p.y) * 3.8 * clampedDt;
          } else {
            const pushY = p.y >= 0 ? 1 : -1;
            p.vy += pushY * (2.6 + this.shieldRippleAmp * 2.2) * clampedDt;
            p.vx *= 1 - 0.35 * clampedDt;
          }
        } else {
          // Crustal patches: solar wind washes closer to Mars and swirls into small local pockets
          if (dist < 1.22) {
            const pushY = p.y >= 0 ? 0.8 : -0.8;
            p.vy += pushY * 1.4 * clampedDt;
          }
        }
      }

      // Absorb at planet surface or recycle past right edge
      if (dist < 0.94 || p.x > 3.6 || Math.abs(p.y) > 2.6) {
        if (p.isGust) {
          this.particles.splice(i, 1);
        } else {
          Object.assign(p, this.createAmbientParticle(false));
        }
      }
    }

    // Update bloom celebration photons
    for (let i = this.bloomPhotons.length - 1; i >= 0; i--) {
      const ph = this.bloomPhotons[i];
      ph.life += clampedDt;
      ph.radius += ph.speed * clampedDt;
      ph.angle += 0.32 * clampedDt;
      if (ph.life >= ph.maxLife) {
        this.bloomPhotons.splice(i, 1);
      }
    }
  }

  getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: 5,
      player: {
        activeWorld: this.activeWorld,
        selectedGas: this.selectedGas,
        selectedField: this.selectedField,
        tiltDeg: this.tiltDeg,
        resonance: Math.round(this.getResonance() * 100),
        shieldStability: Math.round(this.shieldStability * 100),
        gustTested: this.gustTestedForWorld,
        spectrumView: this.spectrumView,
        synthesizedCount: this.synthesizedWorlds.size,
        synthesizedWorlds: Array.from(this.synthesizedWorlds),
        tutorialStep: this.tutorialStep,
        tutorialCompleted: this.tutorialCompleted,
        readyToSynthesize: this.isReadyToSynthesize(),
      },
    };
  }
}
