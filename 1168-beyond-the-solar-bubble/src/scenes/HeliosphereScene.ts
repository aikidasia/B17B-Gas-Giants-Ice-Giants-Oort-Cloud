import Phaser from 'phaser';
import { SoundEngine } from '../audio/SoundEngine';
import {
  EDUCATIONAL_CONCEPTS,
  PROBE_CONFIGS,
  sampleTelemetry,
} from '../data/missionData';
import {
  GameStateSnapshot,
  ProbeConfig,
  ProbeId,
  ScreenState,
  TelemetrySample,
  TutorialStep,
} from '../types';
import { HudController } from '../ui/HudController';

interface ParticleStreak {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
  kind: 'solar' | 'cosmic';
}

interface EddyHazard {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  radius: number;
  spin: number;
  deflected: boolean;
}

interface DataPickup {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  baseY: number;
  phase: number;
  radius: number;
}

export class HeliosphereScene extends Phaser.Scene {
  private hud!: HudController;
  private soundEngine!: SoundEngine;

  // Core game state
  private screenState: ScreenState = 'title';
  private probeId: ProbeId = 'voyager1';
  private probeConfig: ProbeConfig = PROBE_CONFIGS.voyager1;
  private tutorialStep: TutorialStep = 'repair_antenna';
  private distanceAu = 78.0;
  private score = 0;
  private integrity = 100;
  private shieldActive = false;
  private shieldEnergy = 100;
  private terminationShockLogged = false;
  private heliopauseLogged = false;
  private popupOpen = false;
  private paused = false;
  private shownConcepts = new Set<string>();
  private simTime = 0;
  private turbulenceBoost = 0;
  private shieldRipple = 0;
  private hitFlashTimer = 0;
  private lastTelemetry: TelemetrySample;

  // Display objects
  private bgTile!: Phaser.GameObjects.TileSprite;
  private effectsGfx!: Phaser.GameObjects.Graphics;
  private probeSprite!: Phaser.GameObjects.Image;
  private probeVx = 0;
  private probeVy = 0;
  private probeBaseScale = 0.42;

  // Dynamic entities
  private streaks: ParticleStreak[] = [];
  private eddies: EddyHazard[] = [];
  private pickups: DataPickup[] = [];
  private eddySpawnTimer = 0;
  private pickupSpawnTimer = 0;
  private tutorialBurstSpawned = false;

  // Input state
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
  };
  private pointerDragActive = false;
  private pointerTargetX = 0;
  private pointerTargetY = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private listenersBound = false;

  constructor() {
    super({ key: 'HeliosphereScene' });
    this.lastTelemetry = sampleTelemetry(this.probeConfig, this.distanceAu, 0, 0);
  }

  public attachControllers(hud: HudController, soundEngine: SoundEngine): void {
    this.hud = hud;
    this.soundEngine = soundEngine;
    if (!this.listenersBound) {
      this.listenersBound = true;
      this.bindHudEvents();
    }
  }

  public init(): void {
    this.pointerDragActive = false;
    this.pointerTargetX = 0;
    this.pointerTargetY = 0;
    this.eddies = [];
    this.pickups = [];
  }

  public preload(): void {
    this.load.image('deep_space_bg', 'assets/backgrounds/deep_space_bg.png');
    this.load.image('voyager1', 'assets/sprites/voyager1.png');
    this.load.image('voyager2', 'assets/sprites/voyager2.png');
    this.load.image('plasma_eddy', 'assets/sprites/plasma_eddy.png');
    this.load.image('data_packet', 'assets/sprites/data_packet.png');
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.bgTile = this.add.tileSprite(0, 0, w, h, 'deep_space_bg').setOrigin(0, 0);
    this.bgTile.setDepth(0);

    this.effectsGfx = this.add.graphics().setDepth(5);

    this.probeSprite = this.add
      .image(w * 0.28, h * 0.46, this.probeConfig.spriteKey)
      .setDepth(10);
    this.probeSprite.setInteractive({ useHandCursor: true });
    this.probeSprite.on('pointerdown', () => {
      if (this.screenState === 'playing' && this.tutorialStep === 'repair_antenna' && !this.popupOpen) {
        this.completeAntennaRepair();
      }
    });

    this.initStreaks();
    this.setupInputs();
    this.layoutForViewport(w, h);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutForViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Sync HUD initially on title screen
    this.hud?.updateFromState(this.getSnapshot(), 0);
  }

  private bindHudEvents(): void {
    this.hud.on('selectProbe', (probe) => {
      this.probeId = probe;
      this.probeConfig = PROBE_CONFIGS[probe];
      if (this.probeSprite) {
        this.probeSprite.setTexture(this.probeConfig.spriteKey);
      }
      this.soundEngine.playSfx('click');
    });

    this.hud.on('startMission', (probe) => {
      this.startMission(probe);
    });

    this.hud.on('replayMission', (probe) => {
      this.startMission(probe);
    });

    this.hud.on('toggleShield', (active) => {
      if (this.screenState !== 'playing' || this.popupOpen) return;
      if (this.tutorialStep === 'repair_antenna' || this.tutorialStep === 'pitch_calibration') return;
      this.setShield(active);
    });

    this.hud.on('logBoundary', () => {
      this.tryLogBoundary();
    });

    this.hud.on('repairAntenna', () => {
      if (this.screenState === 'playing' && this.tutorialStep === 'repair_antenna') {
        this.completeAntennaRepair();
      }
    });

    this.hud.on('pitchSliderChanged', (khz) => {
      this.soundEngine.unlockAndStartBgm();
      this.soundEngine.setPlasmaWaveTarget(khz, 0.15, true, 1.45);
    });

    this.hud.on('confirmPitchTest', () => {
      if (this.screenState === 'playing' && this.tutorialStep === 'pitch_calibration') {
        this.soundEngine.playSfx('calibrate');
        this.score += 100;
        this.tutorialStep = 'shield_test';
        this.tutorialBurstSpawned = false;
        this.hud.showToast('COUNTERS UNLOCKED! TEST MAG SHIELD');
      }
    });

    this.hud.on('skipTutorial', () => {
      this.skipTutorial();
    });

    this.hud.on('dismissPopup', () => {
      if (this.popupOpen) {
        this.popupOpen = false;
        this.hud.hideEducationalPopup();
        this.soundEngine.playSfx('click');
      }
    });

    this.hud.on('toggleMute', () => {
      const muted = this.soundEngine.toggleMute();
      this.hud.setAudioLabels(muted, this.soundEngine.isPitchAudioEnabled());
    });

    this.hud.on('togglePitchAudio', () => {
      const pitchOn = this.soundEngine.togglePitchAudio();
      this.hud.setAudioLabels(this.soundEngine.isMuted(), pitchOn);
    });
  }

  private setupInputs(): void {
    const kb = this.input.keyboard;
    if (kb) {
      this.cursors = kb.createCursorKeys();
      this.keys = {
        w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        shift: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
        e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        enter: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      };

      this.keys.space.on('down', () => {
        if (this.popupOpen) {
          this.popupOpen = false;
          this.hud.hideEducationalPopup();
          this.soundEngine.playSfx('click');
          return;
        }
        if (this.screenState === 'title') {
          this.startMission(this.probeId);
          return;
        }
        if (this.screenState === 'playing') {
          if (this.tutorialStep === 'repair_antenna') {
            this.completeAntennaRepair();
          } else if (this.tutorialStep === 'shield_test' || this.tutorialStep === 'complete') {
            this.setShield(!this.shieldActive);
          }
        }
      });

      this.keys.e.on('down', () => {
        if (this.screenState === 'playing' && !this.popupOpen) {
          if (this.tutorialStep === 'repair_antenna') {
            this.completeAntennaRepair();
          } else {
            this.tryLogBoundary();
          }
        }
      });

      this.keys.enter.on('down', () => {
        if (this.popupOpen) {
          this.popupOpen = false;
          this.hud.hideEducationalPopup();
          this.soundEngine.playSfx('click');
        } else if (this.screenState === 'title') {
          this.startMission(this.probeId);
        } else if (this.screenState === 'playing') {
          this.tryLogBoundary();
        }
      });
    }

    // Direct touch / mouse steering anywhere on the space canvas
    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.popupOpen) return;
      this.soundEngine.unlockAndStartBgm();
      this.pointerDragActive = true;
      this.pointerTargetX = ptr.x;
      this.pointerTargetY = ptr.y;
    });

    this.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (this.pointerDragActive && ptr.isDown) {
        this.pointerTargetX = ptr.x;
        this.pointerTargetY = ptr.y;
      }
    });

    this.input.on('pointerup', () => {
      this.pointerDragActive = false;
    });
  }

  private layoutForViewport(w: number, h: number): void {
    if (this.bgTile) {
      this.bgTile.setSize(w, h);
      const scaleY = h / 1024;
      this.bgTile.setTileScale(scaleY, scaleY);
    }

    // Scale Voyager cleanly relative to viewport height/width
    const minDim = Math.min(w, h);
    this.probeBaseScale = Phaser.Math.Clamp(minDim / 1320, 0.34, 0.56);
    if (this.probeSprite) {
      this.probeSprite.setScale(this.probeBaseScale);
      const bounds = this.getPlayBounds();
      this.probeSprite.x = Phaser.Math.Clamp(this.probeSprite.x, bounds.left, bounds.right);
      this.probeSprite.y = Phaser.Math.Clamp(this.probeSprite.y, bounds.top, bounds.bottom);
    }
  }

  private getPlayBounds(): { left: number; right: number; top: number; bottom: number } {
    const w = this.scale.width;
    const h = this.scale.height;
    const isNarrow = w < 760;
    return {
      left: Math.max(68, w * 0.1),
      right: Math.min(w - 68, w * 0.84),
      top: Math.max(82, h * 0.15),
      bottom: isNarrow ? h - 220 : h - 148,
    };
  }

  private initStreaks(): void {
    this.streaks = [];
    const w = this.scale.width || 1280;
    const h = this.scale.height || 720;
    for (let i = 0; i < 65; i++) {
      this.streaks.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: 220 + Math.random() * 240,
        vy: (Math.random() - 0.5) * 18,
        len: 16 + Math.random() * 34,
        alpha: 0.25 + Math.random() * 0.55,
        kind: i < 48 ? 'solar' : 'cosmic',
      });
    }
  }

  private clearDynamicEntities(): void {
    for (const e of this.eddies) e.sprite.destroy();
    for (const p of this.pickups) p.sprite.destroy();
    this.eddies = [];
    this.pickups = [];
  }

  public startMission(probe?: ProbeId): void {
    if (probe) {
      this.probeId = probe;
      this.probeConfig = PROBE_CONFIGS[probe];
    }

    this.soundEngine.unlockAndStartBgm();
    this.soundEngine.playSfx('calibrate');
    this.hud.setAudioLabels(
      this.soundEngine.isMuted(),
      this.soundEngine.isPitchAudioEnabled()
    );

    this.clearDynamicEntities();
    this.screenState = 'playing';
    this.tutorialStep = 'repair_antenna';
    this.distanceAu = this.probeConfig.startAu;
    this.score = 0;
    this.integrity = 100;
    this.shieldActive = false;
    this.shieldEnergy = 100;
    this.terminationShockLogged = false;
    this.heliopauseLogged = false;
    this.popupOpen = false;
    this.paused = false;
    this.shownConcepts.clear();
    this.turbulenceBoost = 0;
    this.shieldRipple = 0;
    this.hitFlashTimer = 0;
    this.eddySpawnTimer = 1.4;
    this.pickupSpawnTimer = 2.0;
    this.tutorialBurstSpawned = false;

    if (this.probeSprite) {
      this.probeSprite.setTexture(this.probeConfig.spriteKey);
      this.probeSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      this.probeSprite.setPosition(this.scale.width * 0.28, this.scale.height * 0.46);
    }
    this.probeVx = 0;
    this.probeVy = 0;

    this.lastTelemetry = sampleTelemetry(this.probeConfig, this.distanceAu, this.simTime, 0);
    this.hud.hideEducationalPopup();
    this.hud.updateFromState(this.getSnapshot(), 0);
    this.hud.showToast(`${this.probeConfig.name} CALIBRATION INITIATED`);
  }

  public skipTutorial(): void {
    if (this.screenState !== 'playing') return;
    this.tutorialStep = 'complete';
    this.clearDynamicEntities();
    this.soundEngine.playSfx('calibrate');
    this.hud.showToast('CALIBRATION COMPLETE • FULL THRUST!');
  }

  private completeAntennaRepair(): void {
    this.soundEngine.playSfx('calibrate');
    this.score += 100;
    this.tutorialStep = 'pitch_calibration';
    this.hud.showToast('PWS ANTENNA ONLINE! OSCILLOSCOPE UNLOCKED');
    this.soundEngine.setPlasmaWaveTarget(0.45, 0.1, true, 1.3);
  }

  private setShield(active: boolean): void {
    if (active && this.shieldEnergy < 12) return;
    if (active && !this.shieldActive) {
      this.soundEngine.playSfx('shieldOn');
    }
    this.shieldActive = active;
  }

  private triggerConceptPopup(conceptId: string): void {
    if (this.shownConcepts.has(conceptId)) return;
    const concept = EDUCATIONAL_CONCEPTS[conceptId];
    if (!concept) return;
    this.shownConcepts.add(conceptId);
    this.popupOpen = true;
    this.pointerDragActive = false;
    this.hud.showEducationalPopup(concept);
  }

  private tryLogBoundary(): void {
    if (this.screenState !== 'playing' || this.tutorialStep !== 'complete') return;
    const bw = this.lastTelemetry.boundaryWindow;
    if (bw === 'termination_shock' && !this.terminationShockLogged) {
      this.terminationShockLogged = true;
      const err = Math.abs(this.distanceAu - this.probeConfig.terminationShockAu);
      const bonus = Math.round(350 + Math.max(0, 150 - err * 40));
      this.score += bonus;
      this.integrity = Math.min(100, this.integrity + 15);
      this.soundEngine.playSfx('discovery');
      this.hud.showToast(`TERMINATION SHOCK LOGGED! +${bonus} PTS`, 2600);
      if (navigator.vibrate) navigator.vibrate(25);
    } else if (bw === 'heliopause' && !this.heliopauseLogged) {
      this.heliopauseLogged = true;
      const err = Math.abs(this.distanceAu - this.probeConfig.heliopauseAu);
      const bonus = Math.round(500 + Math.max(0, 200 - err * 50));
      this.score += bonus;
      this.integrity = Math.min(100, this.integrity + 20);
      this.soundEngine.playSfx('discovery');
      this.hud.showToast(
        `${this.probeConfig.crossingYear} HELIOPAUSE CONFIRMED! +${bonus} PTS`,
        2800
      );
      if (navigator.vibrate) navigator.vibrate([20, 30, 30]);
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;

    this.simTime += dt;
    const w = this.scale.width || 1280;
    const h = this.scale.height || 720;

    // Background & ambient title drift
    if (this.screenState === 'title') {
      if (this.bgTile) this.bgTile.tilePositionX += dt * 36;
      if (this.probeSprite) {
        this.probeSprite.x = w * 0.25 + Math.sin(this.simTime * 0.9) * 14;
        this.probeSprite.y = h * 0.44 + Math.cos(this.simTime * 1.2) * 16;
        this.probeSprite.setRotation(Math.sin(this.simTime * 0.8) * 0.03);
      }
      this.updateStreaks(dt, 400, 12, 0.1);
      this.renderVectorEffects();
      return;
    }

    if (this.screenState !== 'playing') {
      this.updateStreaks(dt, 0, 190, 0.05);
      this.renderVectorEffects();
      return;
    }

    // Freeze simulation while educational popup is open
    if (this.popupOpen) {
      this.soundEngine.setPlasmaWaveTarget(this.lastTelemetry.plasmaFreqKhz, 0.05, false);
      this.hud.updateFromState(this.getSnapshot(), dt);
      return;
    }

    // Read steering & shield inputs
    this.updateProbeSteering(dt);

    // Shield energy management
    if (this.shieldActive) {
      this.shieldEnergy = Math.max(0, this.shieldEnergy - dt * 22);
      if (this.shieldEnergy <= 0) {
        this.shieldActive = false;
      }
    } else {
      this.shieldEnergy = Math.min(100, this.shieldEnergy + dt * 16);
    }

    if (this.shieldRipple > 0) this.shieldRipple = Math.max(0, this.shieldRipple - dt * 2.8);
    if (this.turbulenceBoost > 0) this.turbulenceBoost = Math.max(0, this.turbulenceBoost - dt * 0.9);
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
      if (this.hitFlashTimer === 0 && this.probeSprite) {
        this.probeSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    // Tutorial step 3 spawns a single friendly test plasma gust so player can deflect it!
    if (this.tutorialStep === 'shield_test') {
      if (!this.tutorialBurstSpawned) {
        this.tutorialBurstSpawned = true;
        this.spawnEddy(this.probeSprite.y, 190);
      }
    }

    // Advance AU distance once calibration is complete
    let cruiseRateAuPerSec = 0;
    if (this.tutorialStep === 'complete') {
      // Slightly faster in open solar wind & ISM, measured in heliosheath
      const inZone = this.lastTelemetry.zone;
      cruiseRateAuPerSec =
        inZone === 'termination_shock' || inZone === 'heliopause'
          ? 0.62
          : inZone === 'heliosheath'
          ? 0.85
          : 1.05;
      this.distanceAu += cruiseRateAuPerSec * dt;
      this.score += dt * 6;
    }

    // Scroll deep space background smoothly
    if (this.bgTile) {
      this.bgTile.tilePositionX += dt * (42 + cruiseRateAuPerSec * 78);
    }

    // Compute live telemetry
    this.lastTelemetry = sampleTelemetry(
      this.probeConfig,
      this.distanceAu,
      this.simTime,
      this.turbulenceBoost
    );

    // Update real-time Plasma-Wave audio pitch (except during step 2 where slider controls it)
    if (this.tutorialStep === 'complete') {
      this.soundEngine.setPlasmaWaveTarget(
        this.lastTelemetry.plasmaFreqKhz,
        this.lastTelemetry.turbulence,
        true,
        1.0
      );
    } else if (this.tutorialStep === 'repair_antenna') {
      this.soundEngine.setPlasmaWaveTarget(0.4, 0, false);
    }

    // Trigger contextual K–12 educational popups right as concepts appear
    if (this.tutorialStep === 'complete') {
      if (this.distanceAu >= this.probeConfig.startAu + 1.2) {
        this.triggerConceptPopup('heliosphere');
      }
      if (this.distanceAu >= this.probeConfig.terminationShockAu - 2.2) {
        this.triggerConceptPopup('termination_shock');
      }
      if (this.distanceAu >= this.probeConfig.terminationShockAu + 3.2) {
        this.triggerConceptPopup('heliosheath');
      }
      if (this.distanceAu >= this.probeConfig.heliopauseAu - 2.2) {
        this.triggerConceptPopup('heliopause');
      }
      if (this.distanceAu >= this.probeConfig.heliopauseAu + 2.6) {
        this.triggerConceptPopup('interstellar');
      }
    }

    // Spawn & update hazards and data beacons
    this.updateSpawnersAndEntities(dt);

    // Update solar wind & cosmic ray particle streaks
    this.updateStreaks(
      dt,
      this.lastTelemetry.solarWindKmS,
      this.lastTelemetry.cosmicRayCtsS,
      this.lastTelemetry.turbulence
    );

    // Draw glowing vector boundaries, shield, and particle streams
    this.renderVectorEffects();

    // Check mission completion or integrity loss
    if (this.integrity <= 0) {
      this.finishMission(false);
    } else if (this.distanceAu >= this.probeConfig.endAu) {
      this.score += 300;
      this.finishMission(true);
    }

    // Push state to HUD & oscilloscope
    this.hud.updateFromState(this.getSnapshot(), dt);
  }

  private updateProbeSteering(dt: number): void {
    if (!this.probeSprite) return;

    let ix = 0;
    let iy = 0;

    if (this.cursors?.left.isDown || this.keys?.a.isDown) ix -= 1;
    if (this.cursors?.right.isDown || this.keys?.d.isDown) ix += 1;
    if (this.cursors?.up.isDown || this.keys?.w.isDown) iy -= 1;
    if (this.cursors?.down.isDown || this.keys?.s.isDown) iy += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const pad of pads) {
        if (!pad) continue;
        if (Math.abs(pad.axes[0] ?? 0) > 0.2) ix += pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.2) iy += pad.axes[1];
        if (pad.buttons[0]?.pressed && this.tutorialStep === 'complete') {
          this.setShield(true);
        }
        if (pad.buttons[1]?.pressed) {
          this.tryLogBoundary();
        }
      }
    }

    const speed = 340;
    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      const targetVx = (ix / Math.max(1, len)) * speed;
      const targetVy = (iy / Math.max(1, len)) * speed;
      this.probeVx = Phaser.Math.Linear(this.probeVx, targetVx, Math.min(1, dt * 10));
      this.probeVy = Phaser.Math.Linear(this.probeVy, targetVy, Math.min(1, dt * 10));
      this.pointerDragActive = false;
    } else if (this.pointerDragActive) {
      const dx = this.pointerTargetX - this.probeSprite.x;
      const dy = this.pointerTargetY - this.probeSprite.y;
      this.probeVx = Phaser.Math.Clamp(dx * 6.0, -speed * 1.15, speed * 1.15);
      this.probeVy = Phaser.Math.Clamp(dy * 6.0, -speed * 1.15, speed * 1.15);
    } else {
      this.probeVx *= Math.pow(0.06, dt);
      this.probeVy *= Math.pow(0.06, dt);
    }

    // Subtle heliosheath turbulence buffeting when unshielded
    const buffet =
      this.tutorialStep === 'complete' && !this.shieldActive
        ? this.lastTelemetry.turbulence * Math.sin(this.simTime * 7.5) * 28
        : 0;

    const bounds = this.getPlayBounds();
    this.probeSprite.x = Phaser.Math.Clamp(
      this.probeSprite.x + this.probeVx * dt,
      bounds.left,
      bounds.right
    );
    this.probeSprite.y = Phaser.Math.Clamp(
      this.probeSprite.y + (this.probeVy + buffet) * dt,
      bounds.top,
      bounds.bottom
    );

    // Subtle pitch tilt based on vertical velocity
    const targetRot = Phaser.Math.Clamp(this.probeVy / 1500, -0.18, 0.18);
    this.probeSprite.setRotation(
      Phaser.Math.Linear(this.probeSprite.rotation, targetRot, Math.min(1, dt * 10))
    );
  }

  private spawnEddy(yOverride?: number, speedOverride?: number): void {
    const w = this.scale.width;
    const bounds = this.getPlayBounds();
    const y =
      yOverride !== undefined
        ? Phaser.Math.Clamp(yOverride, bounds.top + 20, bounds.bottom - 20)
        : Phaser.Math.Between(bounds.top + 24, bounds.bottom - 24);
    const scale = Phaser.Math.FloatBetween(0.24, 0.36);
    const sprite = this.add.image(w + 70, y, 'plasma_eddy').setScale(scale).setDepth(8);
    this.eddies.push({
      sprite,
      vx: -(speedOverride ?? Phaser.Math.Between(165, 255)),
      vy: Phaser.Math.Between(-35, 35),
      radius: 108 * scale,
      spin: Phaser.Math.FloatBetween(-2.2, 2.2),
      deflected: false,
    });
  }

  private spawnPickup(): void {
    const w = this.scale.width;
    const bounds = this.getPlayBounds();
    const y = Phaser.Math.Between(bounds.top + 28, bounds.bottom - 28);
    const scale = 0.25;
    const sprite = this.add.image(w + 60, y, 'data_packet').setScale(scale).setDepth(8);
    this.pickups.push({
      sprite,
      vx: -145,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      radius: 90 * scale,
    });
  }

  private updateSpawnersAndEntities(dt: number): void {
    const bounds = this.getPlayBounds();
    const zone = this.lastTelemetry.zone;

    if (this.tutorialStep === 'complete') {
      // Spawn plasma eddies primarily in Termination Shock & Heliosheath!
      this.eddySpawnTimer -= dt;
      if (this.eddySpawnTimer <= 0) {
        if (zone === 'heliosheath') {
          this.spawnEddy();
          this.eddySpawnTimer = Phaser.Math.FloatBetween(1.15, 1.85);
        } else if (zone === 'termination_shock' || zone === 'heliopause') {
          this.spawnEddy();
          this.eddySpawnTimer = Phaser.Math.FloatBetween(1.9, 2.6);
        } else {
          this.eddySpawnTimer = 1.6;
        }
      }

      // Spawn calibration data beacons across all zones
      this.pickupSpawnTimer -= dt;
      if (this.pickupSpawnTimer <= 0) {
        this.spawnPickup();
        this.pickupSpawnTimer = Phaser.Math.FloatBetween(2.6, 3.8);
      }
    }

    const probeRadius = 42 * (this.probeBaseScale / 0.42);
    const shieldRadius = 74 * (this.probeBaseScale / 0.42);

    // Update eddies
    for (let i = this.eddies.length - 1; i >= 0; i--) {
      const e = this.eddies[i];
      e.sprite.x += e.vx * dt;
      e.sprite.y += e.vy * dt;
      e.sprite.rotation += e.spin * dt;

      if (e.sprite.y < bounds.top + 16 || e.sprite.y > bounds.bottom - 16) {
        e.vy *= -1;
      }

      const dist = Phaser.Math.Distance.Between(
        this.probeSprite.x,
        this.probeSprite.y,
        e.sprite.x,
        e.sprite.y
      );

      if (!e.deflected && this.shieldActive && dist < shieldRadius + e.radius) {
        e.deflected = true;
        e.vx = Math.abs(e.vx) * 1.4;
        e.vy = (e.sprite.y - this.probeSprite.y) * 5;
        this.shieldRipple = 1.0;
        this.score += 75;
        this.soundEngine.playSfx('deflect');
        if (navigator.vibrate) navigator.vibrate(15);

        if (this.tutorialStep === 'shield_test') {
          this.tutorialStep = 'complete';
          this.shieldActive = false;
          this.soundEngine.playSfx('calibrate');
          this.hud.showToast('SHIELD VERIFIED! BEGINNING OUTER VOYAGE', 2500);
        }
      } else if (!e.deflected && !this.shieldActive && dist < probeRadius + e.radius * 0.72) {
        e.deflected = true;
        this.turbulenceBoost = 1.0;
        this.hitFlashTimer = 0.28;
        this.probeSprite.setTint(0xff5d7a).setTintMode(Phaser.TintModes.FILL);
        this.soundEngine.playSfx('hit');
        if (navigator.vibrate) navigator.vibrate(30);

        if (this.tutorialStep === 'shield_test') {
          // Respawn test gust gently if player missed the tutorial shield test
          this.hud.showToast('ACTIVATE MAG SHIELD TO DEFLECT!');
          this.tutorialBurstSpawned = false;
        } else {
          this.integrity = Math.max(0, this.integrity - 16);
        }
        e.sprite.destroy();
        this.eddies.splice(i, 1);
        continue;
      }

      if (e.sprite.x < -120 || e.sprite.x > this.scale.width + 240) {
        if (this.tutorialStep === 'shield_test' && !e.deflected) {
          this.tutorialBurstSpawned = false;
        }
        e.sprite.destroy();
        this.eddies.splice(i, 1);
      }
    }

    // Update data pickups
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.sprite.x += p.vx * dt;
      p.sprite.y = p.baseY + Math.sin(this.simTime * 3.0 + p.phase) * 14;
      p.sprite.rotation += dt * 0.9;

      const dist = Phaser.Math.Distance.Between(
        this.probeSprite.x,
        this.probeSprite.y,
        p.sprite.x,
        p.sprite.y
      );

      if (dist < probeRadius + p.radius) {
        this.score += 120;
        this.shieldEnergy = Math.min(100, this.shieldEnergy + 28);
        this.integrity = Math.min(100, this.integrity + 8);
        this.soundEngine.playSfx('pickup');
        this.hud.showToast('+120 SCIENCE DATA • SHIELD CHARGED', 1300);
        p.sprite.destroy();
        this.pickups.splice(i, 1);
        continue;
      }

      if (p.sprite.x < -90) {
        p.sprite.destroy();
        this.pickups.splice(i, 1);
      }
    }
  }

  private updateStreaks(
    dt: number,
    solarWindKmS: number,
    cosmicRayCtsS: number,
    turbulence: number
  ): void {
    const w = this.scale.width || 1280;
    const h = this.scale.height || 720;
    const solarRatio = Phaser.Math.Clamp(solarWindKmS / 400, 0, 1.1);
    const gcrRatio = Phaser.Math.Clamp(cosmicRayCtsS / 200, 0.08, 1.15);

    for (const s of this.streaks) {
      if (s.kind === 'solar') {
        const speedMult = 0.15 + solarRatio * 1.15;
        s.x += s.vx * speedMult * dt;
        s.y += (s.vy + Math.sin(this.simTime * 3 + s.x * 0.01) * turbulence * 55) * dt;
        s.alpha = 0.08 + solarRatio * 0.55;
        if (s.x > w + 60) {
          s.x = -40;
          s.y = Math.random() * h;
        }
      } else {
        // Galactic cosmic rays stream inward from interstellar space (right-to-left diagonal)
        s.x -= (260 + gcrRatio * 340) * dt;
        s.y += (45 + (s.vy * 1.2)) * dt;
        s.alpha = 0.06 + gcrRatio * 0.72;
        if (s.x < -60 || s.y > h + 40) {
          s.x = w + Math.random() * 140;
          s.y = Math.random() * h * 0.85;
        }
      }
    }
  }

  private renderVectorEffects(): void {
    const g = this.effectsGfx;
    if (!g) return;
    g.clear();

    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Draw glowing solar wind & galactic cosmic ray streaks
    for (const s of this.streaks) {
      if (s.kind === 'solar') {
        if (s.alpha < 0.09) continue;
        g.lineStyle(1.8, 0xffe07d, s.alpha);
        g.beginPath();
        g.moveTo(s.x - s.len, s.y);
        g.lineTo(s.x, s.y);
        g.strokePath();
      } else {
        g.lineStyle(1.8, 0xc98aff, s.alpha);
        g.beginPath();
        g.moveTo(s.x + s.len * 1.25, s.y - s.len * 0.22);
        g.lineTo(s.x, s.y);
        g.strokePath();
      }
    }

    // 2. Draw giant luminous Termination Shock & Heliopause curved magnetic boundary arcs!
    const auPerScreenWidth = 14.0;
    const probeScreenX = this.probeSprite ? this.probeSprite.x : w * 0.28;

    const drawBoundaryArc = (
      targetAu: number,
      outerColor: number,
      coreColor: number,
      radiusScale: number
    ) => {
      const deltaAu = targetAu - this.distanceAu;
      const screenX = probeScreenX + (deltaAu / auPerScreenWidth) * w;
      if (screenX < -w * 0.45 || screenX > w * 1.45) return;

      const arcRadius = Math.max(w, h) * radiusScale;
      const centerX = screenX - arcRadius;
      const centerY = h * 0.5;

      // Multi-layered luminous vector glow
      g.lineStyle(34, outerColor, 0.08);
      g.strokeCircle(centerX, centerY, arcRadius);

      g.lineStyle(14, outerColor, 0.22);
      g.strokeCircle(centerX, centerY, arcRadius);

      g.lineStyle(3.5, coreColor, 0.88);
      g.strokeCircle(centerX, centerY, arcRadius);
    };

    if (this.screenState === 'title') {
      // Iconic glowing solar bubble edge on the title screen
      const arcR = Math.max(w, h) * 0.95;
      g.lineStyle(36, 0x38e8ff, 0.09);
      g.strokeCircle(w * 0.68 - arcR, h * 0.5, arcR);
      g.lineStyle(10, 0x38e8ff, 0.24);
      g.strokeCircle(w * 0.68 - arcR, h * 0.5, arcR);
      g.lineStyle(3, 0xb678ff, 0.82);
      g.strokeCircle(w * 0.68 - arcR, h * 0.5, arcR);
    } else {
      drawBoundaryArc(this.probeConfig.terminationShockAu, 0xffcb57, 0xfff0b3, 1.15);
      drawBoundaryArc(this.probeConfig.heliopauseAu, 0x38e8ff, 0xd8a6ff, 1.35);
    }

    // 3. Tutorial Step 1 glowing sensor repair ring on Voyager
    if (this.screenState === 'playing' && this.tutorialStep === 'repair_antenna' && this.probeSprite) {
      const pulse = 1 + Math.sin(this.simTime * 6.5) * 0.14;
      const r = 46 * pulse;
      g.lineStyle(3, 0xffcb57, 0.9);
      g.strokeCircle(this.probeSprite.x, this.probeSprite.y, r);
      g.lineStyle(1.5, 0x38e8ff, 0.55);
      g.strokeCircle(this.probeSprite.x, this.probeSprite.y, r * 1.35);
    }

    // 4. Magnetic Deflection Shield bubble around Voyager
    if (this.screenState === 'playing' && this.shieldActive && this.probeSprite) {
      const baseR = 72 * (this.probeBaseScale / 0.42);
      const pulseR = baseR + Math.sin(this.simTime * 9) * 3 + this.shieldRipple * 12;

      g.fillStyle(0x38e8ff, 0.1 + this.shieldRipple * 0.15);
      g.fillCircle(this.probeSprite.x, this.probeSprite.y, pulseR);

      g.lineStyle(8, 0x3ef2b2, 0.24 + this.shieldRipple * 0.25);
      g.strokeCircle(this.probeSprite.x, this.probeSprite.y, pulseR);

      g.lineStyle(2.5, 0x7efaff, 0.92);
      g.strokeCircle(this.probeSprite.x, this.probeSprite.y, pulseR);
    }
  }

  private finishMission(victory: boolean): void {
    this.screenState = 'gameover';
    this.shieldActive = false;
    this.soundEngine.setPlasmaWaveTarget(this.lastTelemetry.plasmaFreqKhz, 0, false);
    this.soundEngine.playSfx(victory ? 'discovery' : 'hit');
    const snap = this.getSnapshot();
    this.hud.updateFromState(snap, 0);
    this.hud.showDebrief(snap, victory);
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screenState,
      probe: this.probeId,
      score: Math.round(this.score),
      lives: Math.max(0, Math.ceil(this.integrity / 25)),
      integrity: Math.round(this.integrity),
      distanceAu: Number(this.distanceAu.toFixed(2)),
      zone: this.lastTelemetry.zone,
      tutorialStep: this.tutorialStep,
      shieldActive: this.shieldActive,
      shieldEnergy: Math.round(this.shieldEnergy),
      terminationShockLogged: this.terminationShockLogged,
      heliopauseLogged: this.heliopauseLogged,
      popupOpen: this.popupOpen,
      player: {
        x: Math.round(this.probeSprite?.x ?? 0),
        y: Math.round(this.probeSprite?.y ?? 0),
        vx: Math.round(this.probeVx),
        vy: Math.round(this.probeVy),
      },
      telemetry: this.lastTelemetry,
    };
  }
}
