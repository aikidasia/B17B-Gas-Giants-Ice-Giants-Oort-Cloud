import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { OPTICS_TIERS, RIM_FEATURES, WORLD_PRESETS } from './data/worlds';
import { computeOrbitalSnapshot, projectFeatureToDisc } from './physics/orbital';
import { LoadedAssets, ObservatoryRenderer } from './render/renderer';
import {
  OrbitalSnapshot,
  ProjectedFeature,
  SaveData,
  SimState,
  WorldId,
} from './types';
import { ObservatoryHud } from './ui/hud';

const SAVE_KEY = 'lunar_libration_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  score: 0,
  discoveredIds: [],
  opticsTier: 1,
  seenConcepts: [],
  tutorialCompleted: false,
  muted: false,
};

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

class LunarLibrationLab {
  private canvas: HTMLCanvasElement;
  private renderer: ObservatoryRenderer;
  private hud: ObservatoryHud;
  private audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.55,
    muteStorageKey: 'lunar_libration_mute',
    defaultSfxMinGapMs: 55,
  });

  private assets: LoadedAssets = {
    background: null,
    sprites: {},
  };

  private state: SimState;
  private snapshot: OrbitalSnapshot;
  private projectedFeatures: ProjectedFeature[] = [];

  private keysHeld = new Set<string>();
  private isDraggingReticle = false;
  private activePointerId: number | null = null;
  private audioStarted = false;
  private lastSliderTickTime = 0;
  private rafId = 0;
  private lastTimestamp = 0;

  constructor() {
    const canvas = document.getElementById('sim-canvas') as HTMLCanvasElement | null;
    if (!canvas) throw new Error('Missing #sim-canvas');
    this.canvas = canvas;
    this.renderer = new ObservatoryRenderer(canvas);

    this.state = {
      screen: 'title',
      worldId: 'moon',
      eccentricity: WORLD_PRESETS.moon.defaultEccentricity,
      axialTiltDeg: WORLD_PRESETS.moon.defaultTiltDeg,
      orbitalSpeed: 1,
      paused: false,
      meanAnomalyRad: 0.85,
      score: 0,
      opticsTier: 1,
      discoveredIds: new Set<string>(),
      seenConcepts: new Set<string>(),
      reticleX: 0,
      reticleY: 0,
      slewTargetX: null,
      slewTargetY: null,
      scanningFeatureId: null,
      scanProgress: 0,
      trackingStability: 1,
      tutorialStep: 0,
      activeModal: null,
      toast: null,
      discoveryPulse: null,
      elapsedTime: 0,
    };

    this.snapshot = computeOrbitalSnapshot(
      this.state.meanAnomalyRad,
      this.state.eccentricity,
      this.state.axialTiltDeg,
      WORLD_PRESETS.moon.diurnalParallaxDeg,
    );

    this.hud = new ObservatoryHud({
      onStartObservation: () => this.startObservation(),
      onSelectWorld: (id) => this.selectWorld(id),
      onEccentricityChange: (v) => this.setEccentricity(v),
      onTiltChange: (v) => this.setAxialTilt(v),
      onTogglePause: () => this.togglePause(),
      onSpeedChange: (s) => {
        this.unlockAudio();
        this.audio.playSfx('ui_click');
        this.state.orbitalSpeed = s;
        this.showToast(`Orbital speed set to ${s}×`);
      },
      onSnapPresetValues: () => this.snapToRealPreset(),
      onToggleMute: () => {
        this.unlockAudio();
        this.audio.toggleMute();
        this.saveProgress();
      },
      onOpenModal: (modal) => {
        this.unlockAudio();
        this.audio.playSfx('ui_click');
        this.state.activeModal = modal;
      },
      onCloseModal: () => {
        this.audio.playSfx('ui_click');
        this.state.activeModal = null;
      },
      onUpgradeOptics: (tier) => this.purchaseOpticsUpgrade(tier),
      onTutorialNext: () => this.advanceTutorialFromWelcome(),
      onTutorialSkip: () => this.skipTutorial(),
      onRestartTutorial: () => this.restartTutorial(),
    });

    this.bindInputs();
    this.registerWindowHandle();
    void this.boot();
  }

  private async boot(): Promise<void> {
    // Load fonts, sprites, audio, and saved progress concurrently
    const spritePaths = [
      'assets/sprites/earth.png',
      'assets/sprites/moon_disc.png',
      'assets/sprites/exoplanet_rocky.png',
      'assets/sprites/ice_moon.png',
      'assets/sprites/red_dwarf.png',
      'assets/sprites/gas_giant.png',
    ];

    const [bgImg, spriteImgs, saved] = await Promise.all([
      loadImage('assets/backgrounds/deep_space.png'),
      Promise.all(spritePaths.map((p) => loadImage(p))),
      loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE),
      document.fonts?.ready.catch(() => undefined),
      this.audio.load({
        bgm: 'assets/audio/space_ambient.mp3',
        ui_click: 'assets/audio/ui_click.wav',
        slider_tick: 'assets/audio/slider_tick.wav',
        scan_lock: 'assets/audio/scan_lock.wav',
        crater_discover: 'assets/audio/crater_discover.wav',
        upgrade_chime: 'assets/audio/upgrade_chime.wav',
      }),
    ]);

    this.assets.background = bgImg;
    spritePaths.forEach((p, idx) => {
      this.assets.sprites[p] = spriteImgs[idx];
    });

    // Hydrate saved state defensively
    if (saved && typeof saved === 'object') {
      this.state.score = Number.isFinite(saved.score) ? Math.max(0, saved.score) : 0;
      this.state.opticsTier =
        saved.opticsTier === 2 || saved.opticsTier === 3 ? saved.opticsTier : 1;
      if (Array.isArray(saved.discoveredIds)) {
        for (const id of saved.discoveredIds) {
          if (typeof id === 'string') this.state.discoveredIds.add(id);
        }
      }
      if (Array.isArray(saved.seenConcepts)) {
        for (const cid of saved.seenConcepts) {
          if (typeof cid === 'string') this.state.seenConcepts.add(cid);
        }
      }
      if (saved.tutorialCompleted) {
        this.state.tutorialStep = -1;
      }
      if (saved.muted) {
        this.audio.setMuted(true);
      }
    }

    registerAutoSave(() => ({ [SAVE_KEY]: this.buildSaveData() }), {
      intervalMs: 12000,
    });

    this.handleResize();
    this.startLoop();
  }

  private buildSaveData(): SaveData {
    return {
      schemaVersion: 1,
      score: this.state.score,
      discoveredIds: Array.from(this.state.discoveredIds),
      opticsTier: this.state.opticsTier,
      seenConcepts: Array.from(this.state.seenConcepts),
      tutorialCompleted: this.state.tutorialStep < 0,
      muted: this.audio.isMuted(),
    };
  }

  private saveProgress(): void {
    void saveState(SAVE_KEY, this.buildSaveData());
  }

  private unlockAudio(): void {
    this.audio.unlock();
    if (!this.audioStarted) {
      this.audioStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  private startObservation(): void {
    this.unlockAudio();
    this.audio.playSfx('ui_click');
    this.state.screen = 'playing';

    if (this.state.tutorialStep === 0) {
      // Start tutorial at circular zero-tilt orbit (50% visible) so student sees the transformation!
      this.state.worldId = 'moon';
      this.state.eccentricity = 0.0;
      this.state.axialTiltDeg = 0.0;
    }

    requestAnimationFrame(() => this.handleResize());
  }

  private advanceTutorialFromWelcome(): void {
    this.unlockAudio();
    this.audio.playSfx('ui_click');
    this.state.tutorialStep = 1;
    this.state.seenConcepts.add('tidal_locking');
    requestAnimationFrame(() => this.handleResize());
  }

  private skipTutorial(): void {
    this.unlockAudio();
    this.audio.playSfx('ui_click');
    this.state.tutorialStep = -1;
    const preset = WORLD_PRESETS[this.state.worldId];
    if (this.state.eccentricity < 0.01 && this.state.axialTiltDeg < 0.5) {
      this.state.eccentricity = preset.defaultEccentricity;
      this.state.axialTiltDeg = preset.defaultTiltDeg;
    }
    this.saveProgress();
    requestAnimationFrame(() => this.handleResize());
  }

  private restartTutorial(): void {
    this.unlockAudio();
    this.audio.playSfx('ui_click');
    this.state.activeModal = null;
    this.state.worldId = 'moon';
    this.state.eccentricity = 0.0;
    this.state.axialTiltDeg = 0.0;
    this.state.tutorialStep = 0;
    requestAnimationFrame(() => this.handleResize());
  }

  private selectWorld(id: WorldId): void {
    this.unlockAudio();
    this.audio.playSfx('ui_click');
    const preset = WORLD_PRESETS[id];
    if (!preset) return;
    this.state.worldId = id;
    this.state.eccentricity = preset.defaultEccentricity;
    this.state.axialTiltDeg = preset.defaultTiltDeg;
    this.state.scanningFeatureId = null;
    this.state.scanProgress = 0;
    this.state.reticleX = 0;
    this.state.reticleY = 0;
    this.state.slewTargetX = null;
    this.state.slewTargetY = null;

    if (id !== 'moon') {
      this.triggerConceptOnce('exoplanets');
    }
    this.showToast(`Observing ${preset.name} — ${preset.subtitle}`);
  }

  private setEccentricity(value: number): void {
    this.unlockAudio();
    this.state.eccentricity = Math.max(0, Math.min(0.25, value));
    const now = performance.now();
    if (now - this.lastSliderTickTime > 90) {
      this.lastSliderTickTime = now;
      this.audio.playSfx('slider_tick', { volume: 0.25 });
    }

    if (this.state.tutorialStep === 1 && this.state.eccentricity >= 0.048) {
      this.state.tutorialStep = 2;
      this.state.seenConcepts.add('eccentricity');
      this.showToast('Great! East & West libration arcs are glowing!');
      requestAnimationFrame(() => this.handleResize());
    } else if (this.state.tutorialStep < 0 && this.state.eccentricity >= 0.04) {
      this.triggerConceptOnce('eccentricity');
    }
  }

  private setAxialTilt(value: number): void {
    this.unlockAudio();
    this.state.axialTiltDeg = Math.max(0, Math.min(15, value));
    const now = performance.now();
    if (now - this.lastSliderTickTime > 90) {
      this.lastSliderTickTime = now;
      this.audio.playSfx('slider_tick', { volume: 0.25 });
    }

    if (this.state.tutorialStep === 2 && this.state.axialTiltDeg >= 6.0) {
      this.state.tutorialStep = 3;
      this.state.seenConcepts.add('axial_tilt');
      this.showToast('59% surface unlocked! Now track & scan a glowing rim crater.');
      requestAnimationFrame(() => this.handleResize());
    } else if (this.state.tutorialStep < 0 && this.state.axialTiltDeg >= 4.0) {
      this.triggerConceptOnce('axial_tilt');
    }
  }

  private snapToRealPreset(): void {
    this.unlockAudio();
    this.audio.playSfx('ui_click');
    const preset = WORLD_PRESETS[this.state.worldId];
    this.setEccentricity(preset.defaultEccentricity);
    this.setAxialTilt(preset.defaultTiltDeg);
    this.showToast(
      `Restored real ${preset.name} orbit (e=${preset.defaultEccentricity}, tilt=${preset.defaultTiltDeg}°)`,
    );
  }

  private togglePause(): void {
    this.unlockAudio();
    this.audio.playSfx('ui_click');
    this.state.paused = !this.state.paused;
  }

  private purchaseOpticsUpgrade(tier: 2 | 3): void {
    this.unlockAudio();
    const spec = OPTICS_TIERS.find((t) => t.tier === tier);
    if (!spec) return;
    if (this.state.opticsTier >= tier || this.state.score < spec.cost) return;

    this.state.score -= spec.cost;
    this.state.opticsTier = tier;
    this.audio.playSfx('upgrade_chime');
    this.showToast(`Upgraded to ${spec.name} (${spec.magnification})!`);
    this.saveProgress();
  }

  private triggerConceptOnce(conceptId: string): void {
    if (this.state.seenConcepts.has(conceptId) || this.state.activeModal) return;
    this.state.seenConcepts.add(conceptId);
    this.state.activeModal = { type: 'concept', conceptId };
    this.saveProgress();
  }

  private showToast(text: string): void {
    this.state.toast = { text, timer: 3.4 };
  }

  private bindInputs(): void {
    window.addEventListener('resize', () => this.handleResize());

    window.addEventListener('keydown', (e) => {
      if (this.state.screen !== 'playing') {
        if (e.code === 'Enter' || e.code === 'Space') {
          this.startObservation();
        }
        return;
      }
      if (e.code === 'Escape' && this.state.activeModal) {
        this.state.activeModal = null;
        return;
      }
      if (e.code === 'Space' && !this.state.activeModal) {
        e.preventDefault();
        this.togglePause();
        return;
      }
      this.keysHeld.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      this.keysHeld.delete(e.code);
    });

    const screenToDiscNorm = (clientX: number, clientY: number) => {
      const rect = this.canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const { disc, discPanel } = this.renderer.getLayout();
      const insidePanel =
        px >= discPanel.x &&
        px <= discPanel.x + discPanel.w &&
        py >= discPanel.y &&
        py <= discPanel.y + discPanel.h;
      return {
        insidePanel,
        nx: (px - disc.cx) / disc.radius,
        ny: (py - disc.cy) / disc.radius,
      };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.unlockAudio();
      if (this.state.screen !== 'playing' || this.state.activeModal) return;

      const hit = screenToDiscNorm(e.clientX, e.clientY);
      if (!hit.insidePanel) return;

      this.isDraggingReticle = true;
      this.activePointerId = e.pointerId;
      this.canvas.setPointerCapture(e.pointerId);

      // Check if player clicked directly on a discovered crater to reopen its Fact Card
      const clickedDiscovered = this.projectedFeatures.find(
        (pf) =>
          pf.visible &&
          this.state.discoveredIds.has(pf.feature.id) &&
          Math.hypot(hit.nx - pf.nx, hit.ny - pf.ny) < 0.14,
      );
      if (clickedDiscovered) {
        this.audio.playSfx('ui_click');
        this.state.activeModal = {
          type: 'fact',
          featureId: clickedDiscovered.feature.id,
          isNewDiscovery: false,
        };
        this.isDraggingReticle = false;
        return;
      }

      // Otherwise slew or drag reticle smoothly toward pointer
      const clamped = this.clampReticle(hit.nx, hit.ny);
      this.state.slewTargetX = clamped.x;
      this.state.slewTargetY = clamped.y;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDraggingReticle || e.pointerId !== this.activePointerId) return;
      const hit = screenToDiscNorm(e.clientX, e.clientY);
      const clamped = this.clampReticle(hit.nx, hit.ny);
      this.state.reticleX = clamped.x;
      this.state.reticleY = clamped.y;
      this.state.slewTargetX = null;
      this.state.slewTargetY = null;
    });

    const endDrag = (e: PointerEvent) => {
      if (e.pointerId === this.activePointerId) {
        this.isDraggingReticle = false;
        this.activePointerId = null;
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  private clampReticle(nx: number, ny: number): { x: number; y: number } {
    const d = Math.hypot(nx, ny);
    const maxR = 1.06;
    if (d > maxR) {
      return { x: (nx / d) * maxR, y: (ny / d) * maxR };
    }
    return { x: nx, y: ny };
  }

  private handleResize(): void {
    const insets =
      this.state.screen === 'title'
        ? { top: 20, bottom: 20 }
        : this.hud.getSafeInsets();
    this.renderer.resize(insets.top, insets.bottom);
  }

  private stepSimulation(dt: number): void {
    this.state.elapsedTime += dt;

    if (this.state.toast) {
      this.state.toast.timer -= dt;
      if (this.state.toast.timer <= 0) this.state.toast = null;
    }
    if (this.state.discoveryPulse) {
      this.state.discoveryPulse.timer -= dt;
      if (this.state.discoveryPulse.timer <= 0) this.state.discoveryPulse = null;
    }

    const preset = WORLD_PRESETS[this.state.worldId];

    // Advance orbital mean anomaly when playing (or gently on title screen)
    const shouldOrbit =
      this.state.screen === 'title' || (!this.state.paused && !this.state.activeModal);
    const baseOmega = this.state.screen === 'title' ? 0.36 : 0.42 * this.state.orbitalSpeed;
    if (shouldOrbit) {
      this.state.meanAnomalyRad = (this.state.meanAnomalyRad + baseOmega * dt) % (Math.PI * 2);
    }

    this.snapshot = computeOrbitalSnapshot(
      this.state.meanAnomalyRad,
      this.state.eccentricity,
      this.state.axialTiltDeg,
      preset.diurnalParallaxDeg,
    );

    // Project all rim features for current world
    const worldFeatures = RIM_FEATURES.filter((f) => f.worldId === this.state.worldId);
    this.projectedFeatures = worldFeatures.map((f) =>
      projectFeatureToDisc(
        f,
        this.snapshot.librationLonDeg,
        this.snapshot.librationLatDeg,
        this.state.opticsTier,
      ),
    );

    if (this.state.screen !== 'playing' || this.state.activeModal) {
      return;
    }

    // 1. Reticle input (Keyboard + Gamepad + Slew-to-tap)
    let moveX = 0;
    let moveY = 0;
    if (this.keysHeld.has('ArrowLeft') || this.keysHeld.has('KeyA')) moveX -= 1;
    if (this.keysHeld.has('ArrowRight') || this.keysHeld.has('KeyD')) moveX += 1;
    if (this.keysHeld.has('ArrowUp') || this.keysHeld.has('KeyW')) moveY -= 1;
    if (this.keysHeld.has('ArrowDown') || this.keysHeld.has('KeyS')) moveY += 1;

    // Hardware gamepad stick support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      if (Math.abs(pad.axes[0] || 0) > 0.18) moveX += pad.axes[0];
      if (Math.abs(pad.axes[1] || 0) > 0.18) moveY += pad.axes[1];
    }

    const reticleSpeed = 0.85;
    if (Math.hypot(moveX, moveY) > 0.05) {
      this.state.slewTargetX = null;
      this.state.slewTargetY = null;
      const clamped = this.clampReticle(
        this.state.reticleX + moveX * reticleSpeed * dt,
        this.state.reticleY + moveY * reticleSpeed * dt,
      );
      this.state.reticleX = clamped.x;
      this.state.reticleY = clamped.y;
    } else if (this.state.slewTargetX !== null && this.state.slewTargetY !== null) {
      const dx = this.state.slewTargetX - this.state.reticleX;
      const dy = this.state.slewTargetY - this.state.reticleY;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.015) {
        this.state.reticleX = this.state.slewTargetX;
        this.state.reticleY = this.state.slewTargetY;
        this.state.slewTargetX = null;
        this.state.slewTargetY = null;
      } else {
        const step = Math.min(dist, 2.2 * dt);
        this.state.reticleX += (dx / dist) * step;
        this.state.reticleY += (dy / dist) * step;
      }
    }

    // 2. Gentle "Keep Instruments Centered" rotational drift (reduced by Optics upgrades)
    const opticsSpec = OPTICS_TIERS[this.state.opticsTier - 1];
    if (!this.isDraggingReticle && !this.state.paused) {
      const driftRate = 0.022 * opticsSpec.driftReduction;
      const driftX = Math.cos(this.state.elapsedTime * 0.7) * driftRate * dt;
      const driftY = Math.sin(this.state.elapsedTime * 0.53) * driftRate * dt;
      const clamped = this.clampReticle(this.state.reticleX + driftX, this.state.reticleY + driftY);
      this.state.reticleX = clamped.x;
      this.state.reticleY = clamped.y;
    }

    // 3. Check if reticle is centered on an undiscovered visible rim crater
    const lockRadius = 0.155;
    let bestTarget: ProjectedFeature | null = null;
    let bestDist = lockRadius;

    for (const pf of this.projectedFeatures) {
      if (!pf.visible || this.state.discoveredIds.has(pf.feature.id)) continue;
      const d = Math.hypot(this.state.reticleX - pf.nx, this.state.reticleY - pf.ny);
      if (d < bestDist) {
        bestDist = d;
        bestTarget = pf;
      }
    }

    if (bestTarget) {
      if (this.state.scanningFeatureId !== bestTarget.feature.id) {
        this.state.scanningFeatureId = bestTarget.feature.id;
        this.state.scanProgress = 0;
        this.audio.playSfx('scan_lock', { volume: 0.45 });
      }
      // Closer to center = faster, steadier lock
      const centeringQuality = 1 - bestDist / lockRadius;
      this.state.trackingStability = Math.min(1, this.state.trackingStability + dt * 0.6);
      const scanRate = (0.72 + centeringQuality * 0.35) * opticsSpec.scanSpeedMultiplier;
      this.state.scanProgress += scanRate * dt;

      if (this.state.scanProgress >= 1) {
        this.completeDiscovery(bestTarget);
      }
    } else {
      this.state.scanningFeatureId = null;
      this.state.scanProgress = Math.max(0, this.state.scanProgress - dt * 0.75);
      this.state.trackingStability = Math.max(0.25, this.state.trackingStability - dt * 0.2);
    }
  }

  private completeDiscovery(pf: ProjectedFeature): void {
    const f = pf.feature;
    this.state.discoveredIds.add(f.id);
    const stabilityBonus = this.state.trackingStability > 0.75 ? 15 : 0;
    this.state.score += f.points + stabilityBonus;
    this.state.scanningFeatureId = null;
    this.state.scanProgress = 0;
    this.state.discoveryPulse = { nx: pf.nx, ny: pf.ny, timer: 1.1 };

    this.audio.playSfx('crater_discover');
    if (navigator.vibrate) {
      navigator.vibrate(20);
    }

    if (this.state.tutorialStep === 3) {
      this.state.tutorialStep = -1;
      this.state.seenConcepts.add('libration_59');
      requestAnimationFrame(() => this.handleResize());
    }

    this.state.activeModal = {
      type: 'fact',
      featureId: f.id,
      isNewDiscovery: true,
    };

    this.showToast(
      `Cataloged ${f.name}! +${f.points} EP${stabilityBonus ? ` (+${stabilityBonus} Steady Track!)` : ''}`,
    );

    // If player just earned enough EP for Optics Tier 2 for the first time, hint it
    if (this.state.opticsTier === 1 && this.state.score >= OPTICS_TIERS[1].cost) {
      this.state.seenConcepts.add('optics_upgrade');
    }

    this.saveProgress();
  }

  private startLoop(): void {
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;

      this.stepSimulation(dt);
      this.hud.sync(this.state, this.snapshot, this.audio.isMuted());
      this.renderer.render(this.state, this.snapshot, this.projectedFeatures, this.assets);

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return {
          screen: self.state.screen,
          score: self.state.score,
          lives: 1,
          worldId: self.state.worldId,
          eccentricity: Number(self.state.eccentricity.toFixed(3)),
          axialTiltDeg: Number(self.state.axialTiltDeg.toFixed(1)),
          visiblePercent: Number(self.snapshot.totalVisiblePercent.toFixed(1)),
          discoveredCount: self.state.discoveredIds.size,
          opticsTier: self.state.opticsTier,
          tutorialStep: self.state.tutorialStep,
          player: {
            x: Number(self.state.reticleX.toFixed(3)),
            y: Number(self.state.reticleY.toFixed(3)),
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
        self.hud.sync(self.state, self.snapshot, self.audio.isMuted());
        self.renderer.render(self.state, self.snapshot, self.projectedFeatures, self.assets);
      },
      pause() {
        self.state.paused = true;
      },
      resume() {
        self.state.paused = false;
      },
      setWorld(id: WorldId) {
        self.selectWorld(id);
      },
      setParams(eccentricity: number, axialTiltDeg: number) {
        self.setEccentricity(eccentricity);
        self.setAxialTilt(axialTiltDeg);
      },
    };
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.audio.dispose();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new LunarLibrationLab();
});
