import Phaser from 'phaser';
import { CONCEPTS, DIVE_CONFIGS, formatRingMassEstimate } from '../data/dives';
import type { GameAudio } from '../systems/audio';
import type { MissionStorage } from '../systems/storage';
import type { DiveConfig, ScreenState, TelemetrySnapshot } from '../types';
import type { HudController } from '../ui/hud';

interface DustParticle {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  rotSpeed: number;
  radius: number;
  deflected: boolean;
  life: number;
}

interface StormBand {
  x: number;
  width: number;
  phase: number;
  shiftSpeed: number;
  shiftAmp: number;
  gapCenterRatio: number; // 0.25..0.75 safe gap inside the storm band
  gapHeightRatio: number; // height of the safe gap relative to corridor gap
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class GameScene extends Phaser.Scene {
  private audio!: GameAudio;
  private storage!: MissionStorage;
  private hud!: HudController;

  public screenState: ScreenState = 'title';
  public currentDiveIndex = 0; // 0..21
  public score = 0;
  public hull = 100;
  public scienceConfidence = 0;
  public progress = 0; // 0..1
  public dustDeflected = 0;

  private modalPaused = false;
  private worldTime = 0;
  private diveElapsed = 0;
  private scrollX = 0;

  // Spacecraft state
  private craftX = 180;
  private craftY = 360;
  private craftVy = 0;
  private dishAngleRad = 0; // 0 = pointing right (+X)
  private targetDishAngleRad: number | null = null;
  private shieldFlash = 0;
  private hurtFlash = 0;
  private invulnTimer = 0;
  private lockChimeCooldown = 0;
  private stormSoundCooldown = 0;
  private lastDamageSource: 'dust' | 'ring' | 'saturn' = 'dust';

  // Analog needle state
  private needleAngleDeg = 0;
  private inStorm = false;

  // Dive 1 Interactive Tutorial state
  private tutorialStep = 1;
  private tutorialMoved = false;
  private tutorialRotated = false;
  private tutorialLockedTime = 0;

  // Entities
  private bgTile!: Phaser.GameObjects.TileSprite;
  private enceladusImg!: Phaser.GameObjects.Image;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private craftSprite!: Phaser.GameObjects.Image;
  private dustList: DustParticle[] = [];
  private stormBands: StormBand[] = [];
  private sparks: Spark[] = [];
  private dustSpawnTimer = 0;

  // Inputs
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
  };
  private pointerDragging = false;
  private pointerTargetY: number | null = null;
  private touchDishDir: -1 | 0 | 1 = 0;

  private boundResizeHandler: ((gameSize: Phaser.Structs.Size) => void) | null = null;

  constructor() {
    super({ key: 'GameScene' });
  }

  public injectServices(audio: GameAudio, storage: MissionStorage, hud: HudController): void {
    this.audio = audio;
    this.storage = storage;
    this.hud = hud;
  }

  public preload(): void {
    this.load.image('bg_space', 'assets/backgrounds/saturn_deep_space.png');
    this.load.image('cassini', 'assets/sprites/cassini_craft.png');
    this.load.image('dust_chunk', 'assets/sprites/dust_chunk.png');
    this.load.image('enceladus', 'assets/sprites/enceladus_moon.png');
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Reset runtime arrays/flags on scene start/restart
    this.dustList = [];
    this.stormBands = [];
    this.sparks = [];
    this.modalPaused = false;
    this.pointerDragging = false;
    this.pointerTargetY = null;
    this.touchDishDir = 0;

    // Seamless deep space scrolling background
    this.bgTile = this.add.tileSprite(0, 0, w, h, 'bg_space').setOrigin(0, 0).setDepth(0);
    this.fitBackgroundScale();

    // Distant Enceladus moon (prominent in Dive 22 & subtle on title)
    this.enceladusImg = this.add
      .image(w * 0.84, h * 0.28, 'enceladus')
      .setDepth(1)
      .setAlpha(0.75)
      .setScale(0.45);

    // Procedural Saturn cloud-tops, D-ring arch, gravity band, and magnetic storms
    this.worldGfx = this.add.graphics().setDepth(2);

    // Cassini spacecraft sprite (512x256, core centered around 0.54, 0.68)
    this.craftX = Math.max(110, Math.min(260, w * 0.22));
    this.craftY = h * 0.5;
    this.craftSprite = this.add
      .image(this.craftX, this.craftY, 'cassini')
      .setOrigin(0.54, 0.68)
      .setDepth(5);
    this.updateCraftScale();

    // Foreground sparks, shield arc, aiming trajectory, thrusters
    this.fxGfx = this.add.graphics().setDepth(6);

    // Keyboard controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        enter: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
      };

      this.input.keyboard.on('keydown-SPACE', () => this.handlePrimaryActionKey());
      this.input.keyboard.on('keydown-ENTER', () => this.handlePrimaryActionKey());
    }

    // Pointer / touch controls
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio?.unlockAndStartBgm();
      if (this.screenState === 'aiming' || this.screenState === 'playing') {
        this.pointerDragging = true;
        this.pointerTargetY = pointer.y;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'aiming' && this.screenState !== 'playing') return;
      if (this.pointerDragging && pointer.isDown) {
        this.pointerTargetY = pointer.y;
      } else if (!pointer.wasTouch && this.screenState === 'playing') {
        // Gentle mouse aim for the HGA dish on desktop
        const dx = pointer.x - this.craftX;
        const dy = pointer.y - this.craftY;
        if (dx * dx + dy * dy > 400) {
          this.targetDishAngleRad = Phaser.Math.Clamp(Math.atan2(dy, dx), -1.35, 1.35);
        }
      }
    });

    this.input.on('pointerup', () => {
      this.pointerDragging = false;
    });

    // Responsive resize listener with cleanup on shutdown
    this.boundResizeHandler = () => this.handleResize();
    this.scale.on('resize', this.boundResizeHandler);
    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
        this.boundResizeHandler = null;
      }
      this.audio?.setThrusterIntensity(0);
    });

    // Initial Title Screen state
    this.screenState = 'title';
    this.hud.showTitle();
    this.hud.syncSaveData(this.storage.data, this.storage.data.unlockedDive);
  }

  private fitBackgroundScale(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.bgTile.setSize(w, h);
    const scaleY = h / 1024;
    this.bgTile.setTileScale(scaleY, scaleY);
  }

  private updateCraftScale(): void {
    const minDim = Math.min(this.scale.width, this.scale.height);
    const scale = Phaser.Math.Clamp(minDim / 1850, 0.24, 0.42);
    this.craftSprite.setScale(scale);
  }

  private handleResize(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.fitBackgroundScale();
    this.updateCraftScale();
    this.craftX = Math.max(92, Math.min(250, w * 0.22));
    this.craftY = Phaser.Math.Clamp(this.craftY, h * 0.16, h * 0.84);
    this.enceladusImg.setPosition(w * 0.84, h * 0.26);
  }

  private handlePrimaryActionKey(): void {
    if (this.modalPaused) return;
    this.audio?.unlockAndStartBgm();
    if (this.screenState === 'title') {
      this.startCampaignOrContinue();
    } else if (this.screenState === 'briefing') {
      document.getElementById('concept-modal')?.classList.add('hidden');
      this.onConceptDismissed();
    } else if (this.screenState === 'aiming') {
      this.launchCurrentDive();
    }
  }

  public setTouchDishDir(dir: -1 | 0 | 1): void {
    this.touchDishDir = dir;
    if (dir !== 0) this.targetDishAngleRad = null;
  }

  public setModalPaused(paused: boolean): void {
    this.modalPaused = paused;
    if (paused) {
      this.audio?.setThrusterIntensity(0);
    }
  }

  public startCampaignOrContinue(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.playUiClick();
    const targetDive = Math.max(1, Math.min(22, this.storage.data.unlockedDive));
    this.prepareDive(targetDive);
  }

  public prepareDive(diveId: number): void {
    const clampedId = Math.max(1, Math.min(22, Math.floor(diveId)));
    this.currentDiveIndex = clampedId - 1;
    const cfg = this.getDiveConfig();

    this.clearEntities();
    this.hull = 100;
    this.scienceConfidence = 0;
    this.progress = 0;
    this.diveElapsed = 0;
    this.dustDeflected = 0;
    this.craftVy = 0;
    this.dishAngleRad = 0;
    this.targetDishAngleRad = null;
    this.shieldFlash = 0;
    this.hurtFlash = 0;
    this.invulnTimer = 0;
    this.needleAngleDeg = 0;
    this.inStorm = false;
    this.dustSpawnTimer = 0.85;
    this.pointerTargetY = null;

    // Tutorial reset for Dive 1
    this.tutorialStep = 1;
    this.tutorialMoved = false;
    this.tutorialRotated = false;
    this.tutorialLockedTime = 0;

    // Center Cassini in the entry corridor
    const bounds = this.getCorridorBoundsAtX(this.craftX);
    this.craftY = (bounds.top + bounds.bottom) * 0.5;
    this.craftSprite.setPosition(this.craftX, this.craftY).setRotation(0).clearTint().setTintMode(Phaser.TintModes.MULTIPLY);

    // Enceladus prominence in Dive 22
    this.enceladusImg.setVisible(Boolean(cfg.isFinale));

    // Pre-generate magnetic storm bands along the corridor
    this.buildStormBands(cfg);

    this.hud.syncSaveData(this.storage.data, cfg.id);
    this.pushTelemetry();

    // Show educational concept briefing if first time seeing this dive's concept
    if (cfg.conceptId && !this.storage.data.seenConcepts.includes(cfg.conceptId)) {
      const concept = CONCEPTS[cfg.conceptId];
      if (concept) {
        this.screenState = 'briefing';
        this.hud.showAiming(cfg.id, cfg.title, cfg.isFinale);
        this.hud.showConceptBriefing(concept);
        this.storage.markConceptSeen(cfg.conceptId);
        return;
      }
    }

    this.screenState = 'aiming';
    this.hud.showAiming(cfg.id, cfg.title, cfg.isFinale);
  }

  public onConceptDismissed(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.playUiClick();
    if (this.screenState === 'briefing') {
      const cfg = this.getDiveConfig();
      this.screenState = 'aiming';
      if (cfg.id === 1) {
        this.launchCurrentDive();
      } else {
        this.hud.showAiming(cfg.id, cfg.title, cfg.isFinale);
      }
    }
  }

  public launchCurrentDive(): void {
    if (this.screenState !== 'aiming') return;
    this.audio?.unlockAndStartBgm();
    this.audio?.playLaunch();
    this.screenState = 'playing';
    this.hud.showPlaying();
    // Spawn an immediate burst of thruster sparks
    for (let i = 0; i < 12; i++) {
      this.spawnSpark(this.craftX - 36, this.craftY, -180 - Math.random() * 140, (Math.random() - 0.5) * 90, 0xffe29a, 3.2);
    }
  }

  public nextDiveOrTitle(): void {
    this.audio?.playUiClick();
    const nextId = this.currentDiveIndex + 2;
    if (nextId <= 22) {
      this.prepareDive(nextId);
    } else {
      this.screenState = 'title';
      this.enceladusImg.setVisible(true);
      this.hud.showTitle();
      this.hud.syncSaveData(this.storage.data, 22);
    }
  }

  public replayCurrentDive(): void {
    this.audio?.playUiClick();
    this.prepareDive(this.currentDiveIndex + 1);
  }

  private getDiveConfig(): DiveConfig {
    return DIVE_CONFIGS[this.currentDiveIndex] || DIVE_CONFIGS[0];
  }

  private clearEntities(): void {
    for (const d of this.dustList) {
      d.sprite.destroy();
    }
    this.dustList = [];
    this.stormBands = [];
    this.sparks = [];
  }

  private buildStormBands(cfg: DiveConfig): void {
    this.stormBands = [];
    if (cfg.stormCount <= 0) return;
    const w = this.scale.width;
    const totalFlightPx = cfg.scrollSpeed * cfg.durationSec;
    for (let i = 0; i < cfg.stormCount; i++) {
      const frac = (i + 1) / (cfg.stormCount + 1);
      this.stormBands.push({
        x: w + totalFlightPx * frac * 0.85,
        width: 115 + cfg.stormIntensity * 55,
        phase: i * 1.9,
        shiftSpeed: 1.4 + cfg.stormIntensity * 1.3,
        shiftAmp: 0.16,
        gapCenterRatio: 0.35 + ((i * 37) % 30) / 100,
        gapHeightRatio: Math.max(0.32, 0.46 - cfg.stormIntensity * 0.12)
      });
    }
  }

  /**
   * Computes the top (Innermost D-Ring edge) and bottom (Saturn Cloud-Top horizon) Y coordinates
   * at a given screen X coordinate, smoothly undulating as Cassini flies through the gap.
   */
  private getCorridorBoundsAtX(screenX: number): { top: number; bottom: number; center: number; gap: number } {
    const h = this.scale.height;
    const cfg = this.getDiveConfig();
    const gap = Math.max(150, h * cfg.gapRatio);

    // Spatial coordinate along the curving orbit
    const s = (this.scrollX + screenX) * 0.0022 * cfg.curveFreq;
    let center = h * 0.5 + Math.sin(s) * (h * cfg.curveAmp) + Math.cos(s * 0.55) * (h * cfg.curveAmp * 0.45);

    // On Dive 22 (The Grand Finale), curve gracefully down toward Saturn's golden clouds at the end
    if (cfg.isFinale && this.progress > 0.72) {
      const plungeT = Phaser.Math.Clamp((this.progress - 0.72) / 0.28, 0, 1);
      center += plungeT * h * 0.16;
    }

    const minTop = Math.max(76, h * 0.13);
    const maxBottom = h - Math.max(74, h * 0.12);
    let top = center - gap * 0.5;
    let bottom = center + gap * 0.5;

    if (top < minTop) {
      top = minTop;
      bottom = top + gap;
    }
    if (bottom > maxBottom) {
      bottom = maxBottom;
      top = Math.max(minTop, bottom - gap);
    }

    return { top, bottom, center: (top + bottom) * 0.5, gap: bottom - top };
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  /**
   * Deterministic simulation step (also called by window.game.sim(seconds)).
   */
  public stepSimulation(dt: number): void {
    if (this.modalPaused) {
      this.renderWorld();
      return;
    }

    this.worldTime += dt;
    const w = this.scale.width;
    const h = this.scale.height;
    const cfg = this.getDiveConfig();

    // Title screen gentle scenic cruise
    if (this.screenState === 'title') {
      this.scrollX += 65 * dt;
      this.bgTile.tilePositionX += 22 * dt;
      const bounds = this.getCorridorBoundsAtX(this.craftX);
      this.craftY = bounds.center + Math.sin(this.worldTime * 1.4) * 18;
      this.dishAngleRad = Math.sin(this.worldTime * 0.9) * 0.14;
      this.craftSprite.setPosition(this.craftX, this.craftY).setRotation(this.dishAngleRad);
      this.enceladusImg.setVisible(true).setPosition(w * 0.83, h * 0.30 + Math.sin(this.worldTime * 0.7) * 6);
      this.renderWorld();
      return;
    }

    // Read unified input (keyboard + gamepad + touch)
    const input = this.readControls();

    // Aiming phase: player can adjust starting entry height & angle before launch
    if (this.screenState === 'aiming' || this.screenState === 'briefing') {
      this.bgTile.tilePositionX += 16 * dt;
      const bounds = this.getCorridorBoundsAtX(this.craftX);
      if (this.screenState === 'aiming') {
        if (Math.abs(input.moveY) > 0.05) {
          this.pointerTargetY = null;
          this.craftY += input.moveY * 260 * dt;
        } else if (this.pointerTargetY !== null) {
          this.craftY += (this.pointerTargetY - this.craftY) * Math.min(1, dt * 8);
        }
        this.craftY = Phaser.Math.Clamp(this.craftY, bounds.top + 34, bounds.bottom - 34);
        this.dishAngleRad = Phaser.Math.Clamp(this.dishAngleRad + input.rotateDish * 2.4 * dt, -1.2, 1.2);
      }
      this.craftSprite.setPosition(this.craftX, this.craftY).setRotation(this.dishAngleRad);
      this.renderWorld();
      this.pushTelemetry();
      return;
    }

    if (this.screenState !== 'playing') {
      this.audio?.setThrusterIntensity(0);
      this.updateSparks(dt);
      this.renderWorld();
      return;
    }

    // --- ACTIVE PROXIMAL DIVE FLIGHT ---
    this.diveElapsed += dt;
    this.progress = Phaser.Math.Clamp(this.diveElapsed / cfg.durationSec, 0, 1);

    const speed = cfg.scrollSpeed;
    this.scrollX += speed * dt;
    this.bgTile.tilePositionX += speed * 0.24 * dt;

    // 1. Vertical Thruster Steering
    const steerAccel = 980;
    const maxVy = 320;
    let thrusterActive = 0;

    if (Math.abs(input.moveY) > 0.05) {
      this.pointerTargetY = null;
      this.craftVy += input.moveY * steerAccel * dt;
      thrusterActive = Math.abs(input.moveY);
      this.tutorialMoved = true;
    } else if (this.pointerTargetY !== null && this.pointerDragging) {
      const diff = this.pointerTargetY - this.craftY;
      const desiredVy = Phaser.Math.Clamp(diff * 5.2, -maxVy, maxVy);
      this.craftVy += (desiredVy - this.craftVy) * Math.min(1, dt * 10);
      thrusterActive = Math.min(1, Math.abs(diff) / 80);
      if (Math.abs(diff) > 16) this.tutorialMoved = true;
    } else {
      // Smooth aerospace attitude damping
      this.craftVy *= Math.pow(0.08, dt);
    }

    this.craftVy = Phaser.Math.Clamp(this.craftVy, -maxVy, maxVy);
    this.craftY += this.craftVy * dt;
    this.craftY = Phaser.Math.Clamp(this.craftY, 36, h - 36);

    // Thruster sound & exhaust sparks
    this.audio?.setThrusterIntensity(thrusterActive);
    if (thrusterActive > 0.2 && Math.random() < 0.65) {
      const jetY = this.craftVy < 0 ? this.craftY + 14 : this.craftY - 14;
      this.spawnSpark(
        this.craftX - 24,
        jetY,
        -110 - Math.random() * 90,
        -this.craftVy * 0.45 + (Math.random() - 0.5) * 35,
        0x78e6ff,
        2.4
      );
    }

    // 2. High-Gain Antenna (HGA) Dish Rotation
    if (Math.abs(input.rotateDish) > 0.05) {
      this.targetDishAngleRad = null;
      this.dishAngleRad = Phaser.Math.Clamp(this.dishAngleRad + input.rotateDish * 2.85 * dt, -1.35, 1.35);
      this.tutorialRotated = true;
    } else if (this.targetDishAngleRad !== null) {
      const diff = this.targetDishAngleRad - this.dishAngleRad;
      this.dishAngleRad += diff * Math.min(1, dt * 10);
      if (Math.abs(diff) > 0.08) this.tutorialRotated = true;
    }

    // 3. Magnetic Storm Bands
    this.inStorm = false;
    const bounds = this.getCorridorBoundsAtX(this.craftX);
    for (const band of this.stormBands) {
      band.x -= speed * 0.86 * dt;
      band.phase += band.shiftSpeed * dt;
      const halfW = band.width * 0.5;
      if (Math.abs(this.craftX - band.x) < halfW) {
        const shiftedGapCenter =
          bounds.top + bounds.gap * Phaser.Math.Clamp(band.gapCenterRatio + Math.sin(band.phase) * band.shiftAmp, 0.2, 0.8);
        const gapHalf = bounds.gap * band.gapHeightRatio * 0.5;
        // Player is inside the electrified magnetic storm if outside the shifting safe opening
        if (Math.abs(this.craftY - shiftedGapCenter) > gapHalf) {
          this.inStorm = true;
          // Gentle magnetic torque nudges attitude unless counter-steered
          this.dishAngleRad = Phaser.Math.Clamp(
            this.dishAngleRad + Math.sin(this.worldTime * 11) * cfg.stormIntensity * 0.9 * dt,
            -1.35,
            1.35
          );
          if (this.stormSoundCooldown <= 0) {
            this.audio?.playStormStatic();
            this.stormSoundCooldown = 1.1;
          }
        }
      }
    }

    // 4. Corridor Boundaries & Gravity Science Telemetry
    const normOffset = (this.craftY - bounds.center) / (bounds.gap * 0.5); // -1 = D-ring, 0 = sweet spot, +1 = Saturn
    const inOptimalBand = Math.abs(normOffset) <= 0.36;
    const hittingTopRing = this.craftY - 18 < bounds.top;
    const hittingBottomSaturn = this.craftY + 18 > bounds.bottom;

    // Analog needle smoothly tracks gravity balance + storm jitter
    let targetNeedle = Phaser.Math.Clamp(normOffset * 68, -74, 74);
    if (this.inStorm) {
      targetNeedle += Math.sin(this.worldTime * 34) * (16 + cfg.stormIntensity * 18);
    }
    this.needleAngleDeg += (targetNeedle - this.needleAngleDeg) * Math.min(1, dt * 11);

    if (hittingTopRing || hittingBottomSaturn) {
      // On Dive 22 final plunge (progress > 0.85), dipping into Saturn's clouds is intentional!
      if (cfg.isFinale && hittingBottomSaturn && this.progress > 0.84) {
        this.scienceConfidence = Math.min(100, this.scienceConfidence + 28 * dt);
        if (Math.random() < 0.7) {
          this.spawnSpark(this.craftX + 18, this.craftY + 10, -140, -40 - Math.random() * 60, 0xffc864, 3.8);
        }
      } else {
        this.applyHullDamage(18 * dt, hittingTopRing ? 'ring' : 'saturn', false);
        // Gently push back inside corridor
        if (hittingTopRing) this.craftVy = Math.max(this.craftVy, 95);
        if (hittingBottomSaturn) this.craftVy = Math.min(this.craftVy, -95);
      }
    } else if (inOptimalBand && !this.inStorm) {
      const rate = cfg.id === 1 ? 14 : 11.5;
      this.scienceConfidence = Math.min(100, this.scienceConfidence + rate * dt);
      this.score += 18 * dt;
      this.tutorialLockedTime += dt;
      if (this.lockChimeCooldown <= 0) {
        this.audio?.playTelemetryLock();
        this.lockChimeCooldown = 3.2;
      }
    } else if (Math.abs(normOffset) <= 0.65 && !this.inStorm) {
      this.scienceConfidence = Math.min(100, this.scienceConfidence + 4.2 * dt);
      this.score += 6 * dt;
    }

    // 5. Ring-Dust Particle Bands (HGA Shield Deflection vs Hull Damage)
    this.dustSpawnTimer -= dt;
    if (this.dustSpawnTimer <= 0 && this.progress < 0.94) {
      this.spawnDustChunk(cfg);
      this.dustSpawnTimer = cfg.dustInterval * (0.78 + Math.random() * 0.44);
    }
    this.updateDustParticles(dt);

    // 6. Dive 1 Interactive Tutorial Step Progression
    if (cfg.id === 1) {
      if (this.tutorialStep === 1 && this.tutorialMoved) this.tutorialStep = 2;
      else if (this.tutorialStep === 2 && (this.tutorialRotated || this.dustDeflected > 0)) this.tutorialStep = 3;
      else if (this.tutorialStep === 3 && this.tutorialLockedTime > 2.2) this.tutorialStep = 4;
    }

    // 7. Cooldowns & Visual Feedback
    this.shieldFlash = Math.max(0, this.shieldFlash - dt * 3.5);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * 4.0);
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.lockChimeCooldown = Math.max(0, this.lockChimeCooldown - dt);
    this.stormSoundCooldown = Math.max(0, this.stormSoundCooldown - dt);

    this.craftSprite.setPosition(this.craftX, this.craftY).setRotation(this.dishAngleRad);
    if (this.hurtFlash > 0.05) {
      this.craftSprite.setTint(0xff5268).setTintMode(Phaser.TintModes.FILL);
    } else {
      this.craftSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    }

    this.updateSparks(dt);
    this.renderWorld();
    this.pushTelemetry();

    // 8. Check Dive Failure or Dive Completion
    if (this.hull <= 0) {
      this.handleDiveFailed();
    } else if (this.progress >= 1) {
      this.handleDiveComplete();
    }
  }

  private readControls(): { moveY: number; rotateDish: number } {
    let moveY = 0;
    let rotateDish = 0;

    if (this.cursors) {
      if (this.cursors.up.isDown || this.keys.w.isDown) moveY -= 1;
      if (this.cursors.down.isDown || this.keys.s.isDown) moveY += 1;
      if (this.cursors.left.isDown || this.keys.a.isDown) rotateDish -= 1;
      if (this.cursors.right.isDown || this.keys.d.isDown) rotateDish += 1;
    }

    if (this.touchDishDir !== 0) {
      rotateDish = this.touchDishDir;
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      const ly = pad.axes[1] ?? 0;
      const rx = pad.axes[2] ?? 0;
      const ry = pad.axes[3] ?? 0;
      if (Math.abs(ly) > 0.18) moveY = ly;
      if (Math.abs(rx) > 0.25 || Math.abs(ry) > 0.25) {
        this.targetDishAngleRad = Phaser.Math.Clamp(Math.atan2(ry, Math.max(0.2, rx)), -1.35, 1.35);
      }
      if (pad.buttons[4]?.pressed) rotateDish = -1;
      if (pad.buttons[5]?.pressed) rotateDish = 1;
      if (pad.buttons[0]?.pressed && this.screenState === 'aiming') {
        this.launchCurrentDive();
      }
      break;
    }

    return { moveY, rotateDish };
  }

  private spawnDustChunk(cfg: DiveConfig): void {
    const w = this.scale.width;
    const rightBounds = this.getCorridorBoundsAtX(w + 40);
    // Mix of direct corridor dust and angled D-ring ice rain
    const fromRing = cfg.id >= 2 && Math.random() < 0.42;
    const spawnX = w + 45;
    const spawnY = fromRing
      ? rightBounds.top + 14 + Math.random() * 28
      : rightBounds.top + 28 + Math.random() * Math.max(40, rightBounds.gap - 56);

    const baseSpeed = (220 + Math.random() * 95) * cfg.dustSpeedMult;
    const vy = fromRing ? 55 + Math.random() * 75 : (Math.random() - 0.5) * 42;

    const scale = 0.11 + Math.random() * 0.08;
    const sprite = this.add
      .image(spawnX, spawnY, 'dust_chunk')
      .setScale(scale)
      .setDepth(4);

    this.dustList.push({
      sprite,
      vx: -baseSpeed,
      vy,
      rotSpeed: (Math.random() - 0.5) * 4.5,
      radius: 13 + scale * 48,
      deflected: false,
      life: 10
    });
  }

  private updateDustParticles(dt: number): void {
    const craftRadius = 36;
    for (let i = this.dustList.length - 1; i >= 0; i--) {
      const d = this.dustList[i];
      d.sprite.x += d.vx * dt;
      d.sprite.y += d.vy * dt;
      d.sprite.rotation += d.rotSpeed * dt;
      d.life -= dt;

      if (!d.deflected) {
        const dx = d.sprite.x - this.craftX;
        const dy = d.sprite.y - this.craftY;
        const dist = Math.hypot(dx, dy);
        if (dist < craftRadius + d.radius) {
          // Check whether incoming dust strikes the forward-facing High-Gain Antenna dish arc!
          const impactAngle = Math.atan2(dy, dx);
          const angleDiff = Math.abs(Phaser.Math.Angle.Wrap(impactAngle - this.dishAngleRad));
          const dishHalfArcRad = Phaser.Math.DegToRad(64);

          if (angleDiff <= dishHalfArcRad) {
            // DEFLECTED HARMLESSLY OFF THE HGA DISH!
            d.deflected = true;
            d.vx = Math.cos(this.dishAngleRad) * 280 + 90;
            d.vy = Math.sin(this.dishAngleRad) * 260 + (dy >= 0 ? 110 : -110);
            d.life = 0.7;
            d.sprite.setTint(0xffe9a3);
            this.shieldFlash = 1.0;
            this.dustDeflected += 1;
            this.score += 25;
            this.scienceConfidence = Math.min(100, this.scienceConfidence + 1.8);
            this.audio?.playDeflect();
            navigator.vibrate?.(12);

            const hitX = this.craftX + Math.cos(this.dishAngleRad) * 32;
            const hitY = this.craftY + Math.sin(this.dishAngleRad) * 32;
            for (let k = 0; k < 10; k++) {
              const a = this.dishAngleRad + (Math.random() - 0.5) * 1.9;
              const spd = 90 + Math.random() * 190;
              this.spawnSpark(hitX, hitY, Math.cos(a) * spd, Math.sin(a) * spd, 0xffe599, 3.0);
            }
          } else {
            // EXPOSED HULL HIT!
            d.deflected = true;
            d.life = 0.05;
            this.applyHullDamage(14, 'dust', true);
            for (let k = 0; k < 12; k++) {
              const a = Math.random() * Math.PI * 2;
              const spd = 70 + Math.random() * 140;
              this.spawnSpark(this.craftX, this.craftY, Math.cos(a) * spd, Math.sin(a) * spd, 0xff5768, 3.2);
            }
          }
        }
      } else {
        d.sprite.setAlpha(Math.max(0, d.life / 0.7));
      }

      if (d.life <= 0 || d.sprite.x < -80 || d.sprite.x > this.scale.width + 120) {
        d.sprite.destroy();
        this.dustList.splice(i, 1);
      }
    }
  }

  private applyHullDamage(amount: number, source: 'dust' | 'ring' | 'saturn', burst: boolean): void {
    if (burst && this.invulnTimer > 0) return;
    this.hull = Math.max(0, this.hull - amount);
    this.lastDamageSource = source;
    this.hurtFlash = 1.0;
    if (burst) {
      this.invulnTimer = 0.45;
      this.cameras.main.shake(180, 0.009);
      this.audio?.playHullHit();
      navigator.vibrate?.(30);
    } else if (Math.random() < 0.25) {
      this.cameras.main.shake(90, 0.004);
      this.audio?.playHullHit();
    }
  }

  private spawnSpark(x: number, y: number, vx: number, vy: number, color: number, size: number): void {
    if (this.sparks.length > 90) return;
    this.sparks.push({ x, y, vx, vy, life: 0.42, maxLife: 0.42, color, size });
  }

  private updateSparks(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
  }

  private handleDiveComplete(): void {
    const cfg = this.getDiveConfig();
    this.screenState = 'complete';
    this.audio?.setThrusterIntensity(0);
    if (cfg.isFinale) {
      this.audio?.playPlunge();
    } else {
      this.audio?.playDiveComplete();
    }

    const bonus = Math.round(this.scienceConfidence * 5 + this.hull * 3 + this.dustDeflected * 15);
    this.score = Math.round(this.score + bonus);

    this.storage.recordDiveComplete(cfg.id, this.score);
    this.hud.syncSaveData(this.storage.data, cfg.id);
    this.hud.showDiveComplete(
      cfg.id,
      cfg.title,
      Math.max(this.scienceConfidence, 25),
      this.dustDeflected,
      this.hull,
      this.storage.data.completedDives.length,
      Boolean(cfg.isFinale)
    );
  }

  private handleDiveFailed(): void {
    this.screenState = 'gameover';
    this.audio?.setThrusterIntensity(0);
    this.audio?.playHullHit();

    let reason = 'High-speed ring-dust fragments struck Cassini’s exposed instruments behind the dish.';
    let tip = 'Rotate Cassini’s white High-Gain Antenna dish (A/D, ←/→, or Mouse/Touch buttons) directly into incoming ice chunks to deflect them harmlessly!';
    if (this.lastDamageSource === 'ring') {
      reason = 'Cassini drifted too high and scraped the dense icy edge of Saturn’s innermost D-ring.';
      tip = 'Keep Cassini centered in the glowing golden Gravity Science band—away from the top D-ring arch.';
    } else if (this.lastDamageSource === 'saturn') {
      reason = 'Cassini dipped too deep into Saturn’s upper atmosphere, causing intense atmospheric drag and heat.';
      tip = 'Steer gently upward along the glowing center band to stay safely above Saturn’s golden cloud tops.';
    }

    this.hud.showDiveFailed(reason, tip);
  }

  private pushTelemetry(): void {
    const cfg = this.getDiveConfig();
    const bounds = this.getCorridorBoundsAtX(this.craftX);
    const normOffset = (this.craftY - bounds.center) / (bounds.gap * 0.5);

    let gaugeStatus: TelemetrySnapshot['gaugeStatus'] = 'STANDBY';
    if (this.screenState === 'playing') {
      if (this.inStorm) gaugeStatus = 'STORM JITTER';
      else if (Math.abs(normOffset) > 0.82) gaugeStatus = 'DANGER';
      else if (Math.abs(normOffset) <= 0.36) gaugeStatus = 'LOCKED';
      else gaugeStatus = 'ACQUIRING';
    }

    let tutorialText = '';
    if (cfg.id === 1 && this.screenState === 'playing') {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches;
      if (this.tutorialStep === 1) {
        tutorialText = coarse
          ? 'Drag up & down to steer Cassini inside the glowing golden Gravity Science band.'
          : 'Use W / S or ↑ / ↓ to steer Cassini inside the glowing golden Gravity Science band.';
      } else if (this.tutorialStep === 2) {
        tutorialText = coarse
          ? 'Tap ↺ / ↻ DISH to aim your white High-Gain Antenna straight into incoming ring dust!'
          : 'Aim with Mouse or A / D (← / →) to point Cassini’s white antenna dish into incoming ring dust!';
      } else if (this.tutorialStep === 3) {
        tutorialText = 'Watch the Gravity Tug dial (bottom-right): keep the needle in the green LOCKED zone to weigh the rings!';
      } else {
        tutorialText = 'Great flying, Flight Controller! Hold your course to complete Dive 01!';
      }
    }

    this.hud.updateTelemetry({
      diveId: cfg.id,
      diveTitle: cfg.title,
      hull: this.hull,
      scienceConfidence: this.scienceConfidence,
      progress: this.progress,
      needleAngleDeg: this.needleAngleDeg,
      gaugeStatus,
      inStorm: this.inStorm,
      dustDeflected: this.dustDeflected,
      score: Math.round(this.score),
      cumulativeMassText: formatRingMassEstimate(this.storage.data.completedDives.length),
      tutorialStep: this.tutorialStep,
      tutorialText
    });
  }

  /**
   * Renders the sweeping golden-amber Saturn cloud-top horizon, the shimmering innermost D-ring arch,
   * the optimal Gravity Science corridor, magnetic storm auroras, aiming trajectory arc, and HGA shield VFX.
   */
  private renderWorld(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const g = this.worldGfx;
    const fx = this.fxGfx;
    g.clear();
    fx.clear();

    const steps = 28;
    const dx = w / steps;
    const topPts: Array<{ x: number; y: number }> = [];
    const botPts: Array<{ x: number; y: number }> = [];
    const midPts: Array<{ x: number; y: number }> = [];

    for (let i = 0; i <= steps; i++) {
      const x = i * dx;
      const b = this.getCorridorBoundsAtX(x);
      topPts.push({ x, y: b.top });
      botPts.push({ x, y: b.bottom });
      midPts.push({ x, y: b.center });
    }

    // 1. OPTIMAL GRAVITY SCIENCE BAND (subtle luminous center ribbon)
    const craftBounds = this.getCorridorBoundsAtX(this.craftX);
    const locked =
      this.screenState === 'playing' &&
      !this.inStorm &&
      Math.abs((this.craftY - craftBounds.center) / (craftBounds.gap * 0.5)) <= 0.36;

    const bandHalf = craftBounds.gap * 0.16;
    g.fillStyle(locked ? 0x3ef0a8 : 0x4de2ff, locked ? 0.11 : 0.06);
    g.beginPath();
    g.moveTo(midPts[0].x, midPts[0].y - bandHalf);
    for (let i = 1; i <= steps; i++) g.lineTo(midPts[i].x, midPts[i].y - bandHalf);
    for (let i = steps; i >= 0; i--) g.lineTo(midPts[i].x, midPts[i].y + bandHalf);
    g.closePath();
    g.fillPath();

    // Center dashed gravity-track line
    g.lineStyle(1.5, locked ? 0x3ef0a8 : 0xf5bf5b, locked ? 0.55 : 0.28);
    for (let i = 0; i < steps; i += 2) {
      g.beginPath();
      g.moveTo(midPts[i].x, midPts[i].y);
      g.lineTo(midPts[i + 1].x, midPts[i + 1].y);
      g.strokePath();
    }

    // 2. TOP BOUNDARY: INNERMOST D-RING GOLDEN ARCH
    g.fillStyle(0x1f1912, 0.86);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(w, 0);
    for (let i = steps; i >= 0; i--) g.lineTo(topPts[i].x, topPts[i].y);
    g.closePath();
    g.fillPath();

    // Layered shimmering golden ringlet bands inside D-ring
    const ringOffsets = [
      { dy: -56, color: 0xc99642, alpha: 0.25, width: 14 },
      { dy: -34, color: 0xf5bf5b, alpha: 0.38, width: 10 },
      { dy: -16, color: 0xffe6a6, alpha: 0.52, width: 7 },
      { dy: -3, color: 0xfff3cc, alpha: 0.85, width: 3.2 }
    ];
    for (const band of ringOffsets) {
      g.lineStyle(band.width, band.color, band.alpha);
      g.beginPath();
      g.moveTo(topPts[0].x, topPts[0].y + band.dy);
      for (let i = 1; i <= steps; i++) g.lineTo(topPts[i].x, topPts[i].y + band.dy);
      g.strokePath();
    }

    // 3. BOTTOM BOUNDARY: SATURN GOLDEN-AMBER CLOUD TOPS
    g.fillStyle(0x3a200b, 0.92);
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(w, h);
    for (let i = steps; i >= 0; i--) g.lineTo(botPts[i].x, botPts[i].y);
    g.closePath();
    g.fillPath();

    const cloudLayers = [
      { dy: 44, color: 0x9c5319, alpha: 0.55, width: 22 },
      { dy: 22, color: 0xd98026, alpha: 0.65, width: 16 },
      { dy: 8, color: 0xf5b041, alpha: 0.78, width: 9 },
      { dy: 1, color: 0xffe49e, alpha: 0.92, width: 3.5 }
    ];
    for (const layer of cloudLayers) {
      g.lineStyle(layer.width, layer.color, layer.alpha);
      g.beginPath();
      g.moveTo(botPts[0].x, botPts[0].y + layer.dy);
      for (let i = 1; i <= steps; i++) g.lineTo(botPts[i].x, botPts[i].y + layer.dy);
      g.strokePath();
    }

    // 4. SHIFTABLE MAGNETIC STORM AURORAL BANDS
    for (const band of this.stormBands) {
      if (band.x < -band.width || band.x > w + band.width) continue;
      const b = this.getCorridorBoundsAtX(Phaser.Math.Clamp(band.x, 0, w));
      const shiftedGapCenter =
        b.top + b.gap * Phaser.Math.Clamp(band.gapCenterRatio + Math.sin(band.phase) * band.shiftAmp, 0.2, 0.8);
      const gapHalf = b.gap * band.gapHeightRatio * 0.5;
      const x0 = band.x - band.width * 0.5;

      // Top magnetic curtain (from D-ring to safe gap top)
      const topCurtainH = Math.max(0, shiftedGapCenter - gapHalf - b.top);
      if (topCurtainH > 4) {
        g.fillStyle(0xb94cff, 0.24);
        g.fillRect(x0, b.top, band.width, topCurtainH);
        g.lineStyle(2, 0xe899ff, 0.75);
        g.strokeRect(x0 + 2, b.top, band.width - 4, topCurtainH);
      }

      // Bottom magnetic curtain (from safe gap bottom to Saturn clouds)
      const botCurtainY = shiftedGapCenter + gapHalf;
      const botCurtainH = Math.max(0, b.bottom - botCurtainY);
      if (botCurtainH > 4) {
        g.fillStyle(0xb94cff, 0.24);
        g.fillRect(x0, botCurtainY, band.width, botCurtainH);
        g.lineStyle(2, 0xe899ff, 0.75);
        g.strokeRect(x0 + 2, botCurtainY, band.width - 4, botCurtainH);
      }

      // Animated auroral shimmer lines
      g.lineStyle(1.5, 0xff7ae5, 0.55);
      const shimmerX = band.x + Math.sin(this.worldTime * 8 + band.phase) * (band.width * 0.28);
      if (topCurtainH > 10) {
        g.beginPath();
        g.moveTo(shimmerX, b.top + 4);
        g.lineTo(shimmerX + 6, b.top + topCurtainH - 4);
        g.strokePath();
      }
      if (botCurtainH > 10) {
        g.beginPath();
        g.moveTo(shimmerX, botCurtainY + 4);
        g.lineTo(shimmerX - 6, b.bottom - 4);
        g.strokePath();
      }
    }

    // 5. PRE-DIVE TRAJECTORY PREVIEW ARC (Aiming phase)
    if (this.screenState === 'aiming' || this.screenState === 'briefing') {
      fx.lineStyle(2.5, 0xffe29a, 0.75);
      for (let step = 1; step <= 12; step++) {
        const px = this.craftX + step * 34;
        if (px > w - 20) break;
        const b = this.getCorridorBoundsAtX(px);
        const blend = Math.min(1, step / 8);
        const py = Phaser.Math.Linear(this.craftY, b.center, blend * 0.65);
        fx.fillStyle(0xffe29a, 0.85 - step * 0.05);
        fx.fillCircle(px, py, 3.2);
      }
    }

    // 6. HIGH-GAIN ANTENNA (HGA) DUST SHIELD ARC INDICATOR
    if (this.screenState === 'playing' || this.screenState === 'aiming') {
      const shieldRadius = 46;
      const halfArc = Phaser.Math.DegToRad(58);
      const shieldColor = this.shieldFlash > 0.1 ? 0xfff7cc : 0x4de2ff;
      const shieldAlpha = 0.34 + this.shieldFlash * 0.62;
      fx.lineStyle(3 + this.shieldFlash * 3.5, shieldColor, shieldAlpha);
      fx.beginPath();
      fx.arc(
        this.craftX,
        this.craftY,
        shieldRadius,
        this.dishAngleRad - halfArc,
        this.dishAngleRad + halfArc,
        false
      );
      fx.strokePath();
    }

    // 7. SPARKS & DEFLECTION PARTICLES
    for (const s of this.sparks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      fx.fillStyle(s.color, alpha);
      fx.fillCircle(s.x, s.y, s.size * alpha);
    }
  }
}
