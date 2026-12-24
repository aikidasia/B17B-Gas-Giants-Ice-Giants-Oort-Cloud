import Phaser from 'phaser';
import { BAND_LABELS, CONCEPT_POPUPS, MILESTONES } from '../data/milestones';
import { sfx } from '../systems/sfx';
import { loadVoyageSave, saveVoyageProgress } from '../systems/storage';
import {
  CalibrationState,
  CarrierBand,
  GameScreen,
  GameStateSnapshot,
  PersistentSave,
  VoyagePhase,
} from '../types';
import { HudController } from '../ui/HudController';

interface DataPacketObj {
  gfx: Phaser.GameObjects.Container;
  band: CarrierBand;
  x: number;
  y: number;
  collected: boolean;
}

interface HazardObj {
  sprite: Phaser.GameObjects.Image;
  warnLine: Phaser.GameObjects.Rectangle;
  band: CarrierBand;
  x: number;
  y: number;
  hit: boolean;
}

interface TrailDot {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  boost: boolean;
}

export class VoyageScene extends Phaser.Scene {
  private hud!: HudController;
  private saveData: PersistentSave = {
    schemaVersion: 1,
    highScore: 0,
    unlockedMilestones: ['sun'],
    bestCompletedCount: 0,
  };

  // Visual layers
  private bgSpace!: Phaser.GameObjects.TileSprite;
  private bgNebula!: Phaser.GameObjects.TileSprite;
  private railGraphics!: Phaser.GameObjects.Graphics;
  private trailGraphics!: Phaser.GameObjects.Graphics;
  private bloomGraphics!: Phaser.GameObjects.Graphics;
  private bandLabelsText: Phaser.GameObjects.Text[] = [];
  private sunSprite!: Phaser.GameObjects.Image;
  private photonSprite!: Phaser.GameObjects.Image;
  private targetPlanetSprite!: Phaser.GameObjects.Image;
  private targetPlanetLabel!: Phaser.GameObjects.Text;
  private targetPlanetRing!: Phaser.GameObjects.Graphics;

  // Dynamic entities
  private packets: DataPacketObj[] = [];
  private hazards: HazardObj[] = [];
  private trailDots: TrailDot[] = [];
  private floatingTexts: Array<{
    text: Phaser.GameObjects.Text;
    vy: number;
    life: number;
  }> = [];

  // Layout geometry
  private viewW = 1280;
  private viewH = 720;
  private railCenterY = 360;
  private laneSpacing = 96;
  private playerX = 220;

  // Simulation state
  private phase: VoyagePhase = 'title';
  private pausedByArchive = false;
  private pausedExternal = false;
  private score = 0;
  private legScore = 0;
  private lives = 3;
  private fuel = 100;
  private speedFactor = 1.0;
  private boostTimer = 0;
  private speedResetTimer = 0;
  private damageFlashTimer = 0;
  private bloomFlashTimer = 0;
  private bloomOrigin = { x: 640, y: 360 };
  private scrollDistance = 0;

  private milestoneIndex = 0; // 0 = Sun, 1 = Mercury ... 10 = Voyager 1
  private legDistanceTraveled = 0;
  private currentBand: CarrierBand = 1;
  private playerY = 360;
  private spawnTimerPacket = 0;
  private spawnTimerHazard = 0;

  private seenConcepts = new Set<string>();
  private conceptReturnPhase: VoyagePhase = 'transit';

  private calibration: CalibrationState = {
    active: false,
    milestoneIndex: 1,
    needlePos: 0.1,
    needleDir: 1,
    targetStart: 0.36,
    targetEnd: 0.64,
    requiredBand: 1,
    requireBandLock: false,
    hitsCompleted: 0,
    hitsRequired: 1,
    misses: 0,
    maxMisses: 3,
    snrDb: 18.4,
  };

  // Gamepad edge-detection state
  private gpPrevUp = false;
  private gpPrevDown = false;
  private gpPrevA = false;

  // Bound resize listener reference for clean shutdown
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'VoyageScene' });
  }

  public preload(): void {
    this.load.image('deep_space_bg', 'assets/backgrounds/deep_space_bg.png');
    this.load.image('nebula_mid', 'assets/backgrounds/nebula_mid.png');
    this.load.image('photon_probe', 'assets/sprites/photon_probe.png');
    this.load.image('solar_hazard', 'assets/sprites/solar_hazard.png');
    for (const m of MILESTONES) {
      this.load.image(m.spriteKey, m.spritePath);
    }
  }

  public create(): void {
    // Reset per-run flags cleanly on singleton scene reuse
    this.phase = 'title';
    this.pausedByArchive = false;
    this.pausedExternal = false;
    this.packets = [];
    this.hazards = [];
    this.trailDots = [];
    this.floatingTexts = [];
    this.seenConcepts.clear();

    this.viewW = this.scale.width || window.innerWidth || 1280;
    this.viewH = this.scale.height || window.innerHeight || 720;

    // 1. Parallax Space Backdrops
    this.bgSpace = this.add
      .tileSprite(0, 0, this.viewW, this.viewH, 'deep_space_bg')
      .setOrigin(0, 0)
      .setDepth(0);
    this.bgNebula = this.add
      .tileSprite(0, 0, this.viewW, this.viewH, 'nebula_mid')
      .setOrigin(0, 0)
      .setAlpha(0.68)
      .setDepth(1);

    // 2. Milestone Rail Graphics
    this.railGraphics = this.add.graphics().setDepth(2);
    this.trailGraphics = this.add.graphics().setDepth(4);
    this.targetPlanetRing = this.add.graphics().setDepth(5);
    this.bloomGraphics = this.add.graphics().setDepth(20);

    // Band Labels on left edge of rail
    this.bandLabelsText = BAND_LABELS.map((label) =>
      this.add
        .text(20, 0, label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#7dd3fc',
        })
        .setOrigin(0, 0.5)
        .setAlpha(0.75)
        .setDepth(3)
    );

    // 3. Departure Sun on left
    this.sunSprite = this.add
      .image(-40, this.railCenterY, 'sun')
      .setDepth(3)
      .setScale(0.85);

    // 4. Target Planet Sprite (slides in on milestone approach)
    this.targetPlanetSprite = this.add
      .image(this.viewW + 260, this.railCenterY, 'mercury')
      .setDepth(6)
      .setVisible(false);

    this.targetPlanetLabel = this.add
      .text(this.viewW + 260, this.railCenterY, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fef08a',
        stroke: '#020617',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5, 0)
      .setDepth(7)
      .setVisible(false);

    // 5. Player Photon Navigator
    this.photonSprite = this.add
      .image(this.playerX, this.railCenterY, 'photon_probe')
      .setDepth(10)
      .setScale(0.36);

    // 6. Initialize HUD Controller
    this.hud = new HudController({
      onStartGame: () => this.startNewVoyage(),
      onTutorialComplete: () => this.finishTutorial(),
      onDismissConcept: () => this.dismissConceptPopup(),
      onContinueFromDossier: () => this.continueAfterDossier(),
      onRetryMilestone: () => this.retryCurrentMilestone(),
      onRestartVoyage: () => this.startNewVoyage(),
      onActionButton: () => this.triggerPrimaryAction(),
      onToggleMute: () => sfx.toggleMute(),
      onSelectBand: (b) => this.setBand(b),
      onPauseForArchive: (paused) => {
        this.pausedByArchive = paused;
      },
    });
    this.hud.setMutedVisual(sfx.isMuted());

    // Load saved progress asynchronously
    void loadVoyageSave().then((saved) => {
      this.saveData = saved;
      this.hud.setUnlockedMilestones(saved.unlockedMilestones);
    });

    // 7. Layout & Resize Listener
    this.applyLayout(this.viewW, this.viewH);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    // 8. Input Bindings (Keyboard + Direct Touch/Pointer)
    this.setupInput();

    // Update initial HUD state
    this.hud.update(this.getSnapshot());
  }

  private setupInput(): void {
    const kb = this.input.keyboard;
    if (kb) {
      kb.on('keydown-UP', () => this.shiftBand(-1));
      kb.on('keydown-W', () => this.shiftBand(-1));
      kb.on('keydown-DOWN', () => this.shiftBand(1));
      kb.on('keydown-S', () => this.shiftBand(1));
      kb.on('keydown-SPACE', () => this.handleSpaceOrEnter());
      kb.on('keydown-ENTER', () => this.handleSpaceOrEnter());
    }

    // Direct touch/mouse lane steering on canvas
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      sfx.unlockAndStartBgm();
      if (this.phase !== 'transit' && this.phase !== 'calibrating') return;
      if (this.pausedByArchive) return;

      // Map Y to closest frequency band (0, 1, or 2)
      const relY = pointer.y - this.railCenterY;
      let targetBand: CarrierBand = 1;
      if (relY < -this.laneSpacing * 0.45) {
        targetBand = 0;
      } else if (relY > this.laneSpacing * 0.45) {
        targetBand = 2;
      }
      this.setBand(targetBand);
    });
  }

  private handleSpaceOrEnter(): void {
    sfx.unlockAndStartBgm();
    if (this.phase === 'title') {
      this.startNewVoyage();
      return;
    }
    if (
      this.phase === 'tutorial' ||
      this.phase === 'concept_popup' ||
      this.phase === 'dossier' ||
      this.phase === 'retry' ||
      this.phase === 'victory'
    ) {
      this.hud.advanceActiveModal();
      return;
    }
    this.triggerPrimaryAction();
  }

  private applyLayout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(320, h);

    const isPortrait = this.viewH > this.viewW;
    this.railCenterY = isPortrait ? this.viewH * 0.5 : this.viewH * 0.52;
    this.laneSpacing = Phaser.Math.Clamp(this.viewH * 0.135, 58, 108);
    this.playerX = isPortrait
      ? Math.max(76, this.viewW * 0.22)
      : Phaser.Math.Clamp(this.viewW * 0.22, 130, 270);

    // Resize tileSprites to fill viewport cleanly
    this.bgSpace.setSize(this.viewW, this.viewH);
    const bgScaleY = Math.max(1, this.viewH / 1024);
    this.bgSpace.setTileScale(bgScaleY, bgScaleY);

    this.bgNebula.setSize(this.viewW, this.viewH);
    const nebScaleY = Math.max(0.85, this.viewH / 1024);
    this.bgNebula.setTileScale(nebScaleY, nebScaleY);

    // Scale photon probe proportionally
    const probeScale = Phaser.Math.Clamp(Math.min(this.viewW, this.viewH) / 1500, 0.26, 0.42);
    this.photonSprite.setScale(probeScale);
    this.photonSprite.x = this.playerX;

    // Position band labels
    this.bandLabelsText.forEach((txt, idx) => {
      txt.setPosition(isPortrait ? 10 : 22, this.getBandY(idx as CarrierBand));
      txt.setFontSize(isPortrait ? '10px' : '12px');
    });

    this.playerY = this.getBandY(this.currentBand);
    this.photonSprite.y = this.playerY;

    if (this.phase === 'title' || this.milestoneIndex === 0) {
      this.sunSprite.setPosition(isPortrait ? -30 : 20, this.railCenterY);
    }
  }

  private getBandY(band: CarrierBand): number {
    return this.railCenterY + (band - 1) * this.laneSpacing;
  }

  // --- Public API for window.game & HUD ---

  public startNewVoyage(): void {
    sfx.unlockAndStartBgm();
    sfx.playUiClick();

    this.clearDynamicEntities();
    this.score = 0;
    this.legScore = 0;
    this.lives = 3;
    this.fuel = 100;
    this.speedFactor = 1.0;
    this.boostTimer = 0;
    this.speedResetTimer = 0;
    this.milestoneIndex = 0;
    this.legDistanceTraveled = 0;
    this.currentBand = 1;
    this.playerY = this.getBandY(1);
    this.photonSprite.setPosition(this.playerX, this.playerY);
    this.photonSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    this.targetPlanetSprite.setVisible(false);
    this.targetPlanetLabel.setVisible(false);
    this.sunSprite.setVisible(true).setPosition(20, this.railCenterY);

    // Start interactive onboarding tutorial at Sun Departure
    this.phase = 'tutorial';
    this.hud.showTutorial(0);
    this.hud.update(this.getSnapshot());
  }

  private finishTutorial(): void {
    sfx.playPulseBoost();
    this.milestoneIndex = 1; // Head toward Mercury (3.2 min)
    this.legDistanceTraveled = 0;
    this.legScore = 0;
    this.prepareNextTargetPlanet();

    // Show automatic Light-Time & AU concept pop-up once
    if (!this.seenConcepts.has('light_time_intro')) {
      this.triggerConceptPopup('light_time_intro', 'transit');
    } else {
      this.phase = 'transit';
    }
    this.hud.update(this.getSnapshot());
  }

  private triggerConceptPopup(id: string, returnPhase: VoyagePhase): void {
    const data = CONCEPT_POPUPS[id];
    if (!data) {
      this.phase = returnPhase;
      return;
    }
    this.seenConcepts.add(id);
    this.conceptReturnPhase = returnPhase;
    this.phase = 'concept_popup';
    this.hud.showConceptPopup(data);
    this.hud.update(this.getSnapshot());
  }

  private dismissConceptPopup(): void {
    sfx.playUiClick();
    this.phase = this.conceptReturnPhase;
    this.hud.update(this.getSnapshot());
  }

  public setBand(band: CarrierBand): void {
    if (this.currentBand === band) return;
    this.currentBand = band;
    sfx.playBandSwitch(band);
  }

  private shiftBand(delta: -1 | 1): void {
    sfx.unlockAndStartBgm();
    if (this.phase !== 'transit' && this.phase !== 'calibrating') return;
    if (this.pausedByArchive) return;
    const next = Phaser.Math.Clamp(this.currentBand + delta, 0, 2) as CarrierBand;
    this.setBand(next);
  }

  public triggerPrimaryAction(): void {
    sfx.unlockAndStartBgm();
    if (this.pausedByArchive) return;

    if (this.phase === 'transit') {
      // Photon Pulse Boost
      if (this.fuel >= 8) {
        this.fuel = Math.max(0, this.fuel - 6);
        this.boostTimer = 0.75;
        this.speedResetTimer = 0;
        sfx.playPulseBoost();
        this.spawnFloatingText(this.playerX + 24, this.playerY - 28, 'PULSE BOOST!', '#38bdf8');
      } else {
        sfx.playWarningPing();
        this.hud.showToast('Low Photon Fuel — collect gold Data Packets!', 'warn');
      }
    } else if (this.phase === 'calibrating') {
      this.attemptCalibrationSync();
    }
  }

  private prepareNextTargetPlanet(): void {
    const m = MILESTONES[this.milestoneIndex];
    if (!m) return;
    this.targetPlanetSprite.setTexture(m.spriteKey);
    const scaleBase = Math.min(this.viewW, this.viewH) / 720;
    this.targetPlanetSprite.setScale(m.displayScale * Phaser.Math.Clamp(scaleBase, 0.65, 1.05));
    this.targetPlanetSprite.setPosition(this.viewW + 240, this.railCenterY);
    this.targetPlanetSprite.setVisible(true);

    this.targetPlanetLabel.setText(`${m.name}\n${m.lightTimeLabel} • ${m.auDistance}`);
    this.targetPlanetLabel.setVisible(false);
    this.spawnTimerPacket = 0.6;
    this.spawnTimerHazard = 1.6;
  }

  private enterCalibration(): void {
    const m = MILESTONES[this.milestoneIndex];
    if (!m) return;

    // Clear transit clutter cleanly
    this.clearDynamicEntities();

    const width = m.targetWidth;
    const center = 0.35 + Math.random() * 0.3;
    const reqBand = m.requireBandLock ? ((Math.floor(Math.random() * 3)) as CarrierBand) : 1;

    this.calibration = {
      active: true,
      milestoneIndex: this.milestoneIndex,
      needlePos: 0.05,
      needleDir: 1,
      targetStart: Phaser.Math.Clamp(center - width * 0.5, 0.14, 0.86 - width),
      targetEnd: Phaser.Math.Clamp(center + width * 0.5, 0.14 + width, 0.86),
      requiredBand: reqBand,
      requireBandLock: m.requireBandLock,
      hitsCompleted: 0,
      hitsRequired: m.syncHitsRequired,
      misses: 0,
      maxMisses: 3,
      snrDb: Math.max(4.5, 22 - this.milestoneIndex * 1.6),
    };

    // Position planet prominently on right
    const targetX = this.viewW > this.viewH ? this.viewW * 0.76 : this.viewW * 0.72;
    this.targetPlanetSprite.setPosition(targetX, this.railCenterY);
    this.targetPlanetLabel
      .setPosition(targetX, this.railCenterY + this.targetPlanetSprite.displayHeight * 0.52 + 8)
      .setVisible(true);

    // Automatic concept pop-ups on first calibration (Mercury) and DSN unlock (Jupiter)
    if (this.milestoneIndex === 1 && !this.seenConcepts.has('first_calibration')) {
      this.triggerConceptPopup('first_calibration', 'calibrating');
      return;
    }
    if (this.milestoneIndex === 5 && !this.seenConcepts.has('dsn_upgrade')) {
      this.triggerConceptPopup('dsn_upgrade', 'calibrating');
      return;
    }

    this.phase = 'calibrating';
    this.hud.update(this.getSnapshot());
  }

  private attemptCalibrationSync(): void {
    const cal = this.calibration;
    const m = MILESTONES[cal.milestoneIndex];
    if (!m) return;

    const inWindow = cal.needlePos >= cal.targetStart && cal.needlePos <= cal.targetEnd;
    const bandOk = !cal.requireBandLock || this.currentBand === cal.requiredBand;

    if (inWindow && bandOk) {
      cal.hitsCompleted += 1;
      const bonus = 150 + cal.milestoneIndex * 30;
      this.score += bonus;
      this.legScore += bonus;
      this.fuel = Math.min(100, this.fuel + 12);

      // Visual beam flash toward planet
      this.bloomOrigin = { x: this.targetPlanetSprite.x, y: this.targetPlanetSprite.y };
      this.bloomFlashTimer = 0.65;

      if (cal.hitsCompleted >= cal.hitsRequired) {
        // Milestone Relay Sync Complete!
        sfx.playMilestoneComplete();
        this.cameras.main.flash(320, 120, 235, 255, false);
        this.spawnFloatingText(
          this.targetPlanetSprite.x,
          this.targetPlanetSprite.y - 50,
          'RELAY SYNCED!',
          '#fde047'
        );
        this.completeCurrentMilestone();
      } else {
        sfx.playSyncHit(cal.hitsCompleted);
        this.spawnFloatingText(
          this.playerX + 40,
          this.playerY - 36,
          `PHASE LOCK ${cal.hitsCompleted}/${cal.hitsRequired}`,
          '#4ade80'
        );
        // Shift target window & required band for next pulse
        const width = m.targetWidth;
        const center = 0.28 + Math.random() * 0.44;
        cal.targetStart = Phaser.Math.Clamp(center - width * 0.5, 0.14, 0.86 - width);
        cal.targetEnd = Phaser.Math.Clamp(center + width * 0.5, 0.14 + width, 0.86);
        if (cal.requireBandLock) {
          cal.requiredBand = ((cal.requiredBand + 1 + Math.floor(Math.random() * 2)) % 3) as CarrierBand;
        }
      }
    } else {
      // Missed sync -> Energy drain + warning ping + potential mission penalty
      cal.misses += 1;
      this.fuel = Math.max(0, this.fuel - 20);
      this.damageFlashTimer = 0.28;
      this.speedResetTimer = 0.9;
      sfx.playWarningPing();
      this.cameras.main.shake(180, 0.006);

      const msg = !bandOk
        ? `WRONG BAND! Align to ${BAND_LABELS[cal.requiredBand]}`
        : 'OUT OF PHASE! -20% Fuel';
      this.spawnFloatingText(this.playerX + 30, this.playerY - 36, msg, '#fb7185');
      this.hud.showToast(msg, 'warn');

      if (this.fuel <= 0 || cal.misses >= cal.maxMisses) {
        this.triggerMissionPenalty(
          !bandOk
            ? `Carrier band mismatch caused too much signal static at ${m.name}.`
            : `Photon fuel depleted after ${cal.misses} missed phase locks at ${m.name}.`
        );
      }
    }
    this.hud.update(this.getSnapshot());
  }

  private completeCurrentMilestone(): void {
    const m = MILESTONES[this.milestoneIndex];
    if (!m) return;

    this.calibration.active = false;
    const isFinal = this.milestoneIndex >= MILESTONES.length - 1;

    // Persist unlocked dossier & high score
    if (!this.saveData.unlockedMilestones.includes(m.id)) {
      this.saveData.unlockedMilestones.push(m.id);
    }
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    this.saveData.bestCompletedCount = Math.max(
      this.saveData.bestCompletedCount,
      this.milestoneIndex + 1
    );
    this.hud.setUnlockedMilestones(this.saveData.unlockedMilestones);
    void saveVoyageProgress(this.saveData);

    const earned = Math.max(150, this.legScore);
    this.phase = 'dossier';
    this.hud.showDossier(m, earned, isFinal);
    this.hud.update(this.getSnapshot());
  }

  private continueAfterDossier(): void {
    sfx.playPulseBoost();
    if (this.milestoneIndex >= MILESTONES.length - 1) {
      this.phase = 'victory';
      this.hud.showVictoryModal(
        this.score,
        this.saveData.highScore,
        this.saveData.unlockedMilestones.length
      );
      this.hud.update(this.getSnapshot());
      return;
    }

    this.milestoneIndex += 1;
    this.legDistanceTraveled = 0;
    this.legScore = 0;
    this.fuel = Math.min(100, this.fuel + 25);
    this.prepareNextTargetPlanet();
    this.phase = 'transit';
    this.hud.update(this.getSnapshot());
  }

  private triggerMissionPenalty(reason: string): void {
    const m = MILESTONES[this.milestoneIndex] ?? MILESTONES[1];
    const lost = this.legScore;
    this.score = Math.max(0, this.score - lost);
    this.legScore = 0;
    this.lives = Math.max(1, this.lives - 1);
    this.calibration.active = false;
    this.phase = 'retry';
    sfx.playHazardHit();
    this.hud.showRetryModal(m, lost, reason);
    this.hud.update(this.getSnapshot());
  }

  private retryCurrentMilestone(): void {
    sfx.playUiClick();
    this.fuel = 100;
    this.speedFactor = 1.0;
    this.speedResetTimer = 0;
    this.lives = 3;
    this.enterCalibration();
  }

  public jumpToMilestone(index: number): void {
    const clamped = Phaser.Math.Clamp(index, 1, MILESTONES.length - 1);
    this.clearDynamicEntities();
    this.sunSprite.setVisible(false);
    this.milestoneIndex = clamped;
    this.legDistanceTraveled = 0;
    this.legScore = 0;
    this.fuel = 100;
    this.prepareNextTargetPlanet();
    this.enterCalibration();
  }

  public setExternalPause(paused: boolean): void {
    this.pausedExternal = paused;
  }

  // --- Main Frame Loop & Deterministic Step ---

  public update(_time: number, deltaMs: number): void {
    this.pollHardwareGamepad();
    if (this.pausedExternal || this.pausedByArchive) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
  }

  private pollHardwareGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = Array.from(pads).find((p) => p && p.connected);
    if (!pad) return;

    const up = (pad.buttons[12]?.pressed ?? false) || (pad.axes[1] ?? 0) < -0.5;
    const down = (pad.buttons[13]?.pressed ?? false) || (pad.axes[1] ?? 0) > 0.5;
    const aBtn = pad.buttons[0]?.pressed ?? false;

    if (up && !this.gpPrevUp) this.shiftBand(-1);
    if (down && !this.gpPrevDown) this.shiftBand(1);
    if (aBtn && !this.gpPrevA) this.handleSpaceOrEnter();

    this.gpPrevUp = up;
    this.gpPrevDown = down;
    this.gpPrevA = aBtn;
  }

  private stepSimulation(dt: number): void {
    // 1. Background parallax & idle cruise motion even on title screen
    const baseScroll =
      this.phase === 'title'
        ? 90
        : this.phase === 'transit'
          ? 290 * this.speedFactor
          : this.phase === 'calibrating'
            ? 45
            : 25;

    this.scrollDistance += baseScroll * dt;
    this.bgSpace.tilePositionX += baseScroll * 0.14 * dt;
    this.bgNebula.tilePositionX += baseScroll * 0.34 * dt;

    // 2. Smooth player band glide & tilt
    const targetY = this.getBandY(this.currentBand);
    const dy = targetY - this.playerY;
    this.playerY += dy * Math.min(1, dt * 14);
    this.photonSprite.setPosition(this.playerX, this.playerY);
    this.photonSprite.setRotation(Phaser.Math.Clamp(dy * 0.004, -0.25, 0.25));

    // Damage tint flash (Phaser 4 FILL tint mode)
    if (this.damageFlashTimer > 0) {
      this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
      if (this.damageFlashTimer > 0) {
        this.photonSprite.setTint(0xff4d6d).setTintMode(Phaser.TintModes.FILL);
      } else {
        this.photonSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    // 3. Photon Pulse Trail
    this.trailDots.push({
      x: this.playerX - 24,
      y: this.playerY + (Math.random() - 0.5) * 6,
      age: 0,
      maxAge: this.boostTimer > 0 ? 0.55 : 0.42,
      boost: this.boostTimer > 0,
    });
    for (let i = this.trailDots.length - 1; i >= 0; i--) {
      const dot = this.trailDots[i];
      dot.age += dt;
      dot.x -= Math.max(120, baseScroll * 1.15) * dt;
      if (dot.age >= dot.maxAge) {
        this.trailDots.splice(i, 1);
      }
    }
    if (this.trailDots.length > 48) {
      this.trailDots.splice(0, this.trailDots.length - 48);
    }

    // 4. Transit Gameplay Logic
    if (this.phase === 'transit') {
      if (this.boostTimer > 0) {
        this.boostTimer = Math.max(0, this.boostTimer - dt);
      }
      if (this.speedResetTimer > 0) {
        this.speedResetTimer = Math.max(0, this.speedResetTimer - dt);
        this.speedFactor = Phaser.Math.Linear(0.32, 1.0, 1 - this.speedResetTimer / 1.8);
      } else {
        this.speedFactor = this.boostTimer > 0 ? 1.55 : 1.0;
      }

      const m = MILESTONES[this.milestoneIndex] ?? MILESTONES[1];
      const stepDist = 175 * this.speedFactor * dt;
      this.legDistanceTraveled += stepDist;

      // Slide Sun off to the left after departure
      if (this.sunSprite.visible) {
        this.sunSprite.x -= stepDist * 1.3;
        if (this.sunSprite.x < -220) {
          this.sunSprite.setVisible(false);
        }
      }

      // Gentle passive fuel trickle recharge so player never gets soft-locked in transit
      this.fuel = Math.min(100, this.fuel + 1.8 * dt);

      const legProgress = Phaser.Math.Clamp(this.legDistanceTraveled / m.legDistance, 0, 1);

      // Slide approaching target planet into view during final 22% of leg
      if (legProgress > 0.78) {
        const t = (legProgress - 0.78) / 0.22;
        const endX = this.viewW > this.viewH ? this.viewW * 0.76 : this.viewW * 0.72;
        this.targetPlanetSprite.setPosition(
          Phaser.Math.Linear(this.viewW + 220, endX, t),
          this.railCenterY
        );
      }

      // Spawn Data Packets & Solar Hazards before planet arrival
      if (legProgress < 0.82) {
        this.spawnTimerPacket -= dt;
        if (this.spawnTimerPacket <= 0) {
          this.spawnDataPacket();
          this.spawnTimerPacket = 1.15 + Math.random() * 0.65;
        }

        // Introduce Space-Weather Solar Storms starting from leg 2 (Venus onward)
        if (this.milestoneIndex >= 2) {
          this.spawnTimerHazard -= dt;
          if (this.spawnTimerHazard <= 0) {
            if (!this.seenConcepts.has('solar_weather')) {
              this.triggerConceptPopup('solar_weather', 'transit');
              this.spawnTimerHazard = 1.4;
              return;
            }
            this.spawnSolarHazard();
            const pace = Math.max(1.25, 2.5 - this.milestoneIndex * 0.12);
            this.spawnTimerHazard = pace + Math.random() * 0.7;
          }
        }
      }

      this.updatePacketsAndHazards(dt, stepDist);

      // Arrival at milestone!
      if (legProgress >= 1) {
        this.enterCalibration();
      }
    }

    // 5. Calibration Oscilloscope Needle Sweep
    if (this.phase === 'calibrating' && this.calibration.active) {
      const m = MILESTONES[this.calibration.milestoneIndex] ?? MILESTONES[1];
      this.calibration.needlePos += this.calibration.needleDir * m.needleSpeed * dt;
      if (this.calibration.needlePos >= 1) {
        this.calibration.needlePos = 1;
        this.calibration.needleDir = -1;
      } else if (this.calibration.needlePos <= 0) {
        this.calibration.needlePos = 0;
        this.calibration.needleDir = 1;
      }
      // Subtle live SNR shimmer based on band lock
      const baseSnr = Math.max(5.5, 21 - this.milestoneIndex * 1.4);
      const bandMatch =
        !this.calibration.requireBandLock || this.currentBand === this.calibration.requiredBand;
      this.calibration.snrDb =
        (bandMatch ? baseSnr : baseSnr * 0.42) + Math.sin(this.scrollDistance * 0.08) * 0.4;
    }

    // 6. Floating combat/pickup texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.text.y += ft.vy * dt;
      ft.text.setAlpha(Math.max(0, ft.life / 0.9));
      if (ft.life <= 0) {
        ft.text.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }

    // 7. Burst Bloom Flash Timer
    if (this.bloomFlashTimer > 0) {
      this.bloomFlashTimer = Math.max(0, this.bloomFlashTimer - dt);
    }

    // 8. Redraw Vector Overlays (Milestone Rail, Photon Trail, Orbital Ring, Bloom Burst)
    this.drawMilestoneRail();
    this.drawPhotonTrail();
    this.drawTargetPlanetRing();
    this.drawBloomBurst();

    // 9. Sync HUD
    this.hud.update(this.getSnapshot());
  }

  private spawnDataPacket(): void {
    const band = Math.floor(Math.random() * 3) as CarrierBand;
    const x = this.viewW + 50;
    const y = this.getBandY(band);

    const container = this.add.container(x, y).setDepth(8);
    const outer = this.add.circle(0, 0, 15, 0xfbbf24, 0.24);
    const core = this.add.polygon(0, 0, [0, -10, 10, 0, 0, 10, -10, 0], 0xfde047, 1);
    const inner = this.add.circle(0, 0, 4, 0xffffff, 0.95);
    container.add([outer, core, inner]);

    this.packets.push({ gfx: container, band, x, y, collected: false });
  }

  private spawnSolarHazard(): void {
    const band = Math.floor(Math.random() * 3) as CarrierBand;
    const x = this.viewW + 70;
    const y = this.getBandY(band);

    const warnLine = this.add
      .rectangle(this.viewW * 0.5, y, this.viewW, 24, 0xf43f5e, 0.14)
      .setDepth(3);
    const sprite = this.add
      .image(x, y, 'solar_hazard')
      .setScale(0.26)
      .setDepth(9);

    sfx.playWarningPing();
    this.hazards.push({ sprite, warnLine, band, x, y, hit: false });
  }

  private updatePacketsAndHazards(dt: number, stepDist: number): void {
    const moveSpeed = Math.max(190, stepDist * 1.95 / Math.max(0.001, dt));

    // Data Packets
    for (let i = this.packets.length - 1; i >= 0; i--) {
      const p = this.packets[i];
      p.x -= moveSpeed * dt;
      p.y = this.getBandY(p.band);
      p.gfx.setPosition(p.x, p.y);
      p.gfx.rotation += 2.2 * dt;

      if (
        !p.collected &&
        Math.abs(p.x - this.playerX) < 38 &&
        Math.abs(p.y - this.playerY) < 34
      ) {
        p.collected = true;
        this.score += 50;
        this.legScore += 50;
        this.fuel = Math.min(100, this.fuel + 14);
        sfx.playCollectPacket();
        this.spawnFloatingText(p.x, p.y - 22, '+50 DATA', '#fde047');
        p.gfx.destroy();
        this.packets.splice(i, 1);
        continue;
      }

      if (p.x < -60) {
        p.gfx.destroy();
        this.packets.splice(i, 1);
      }
    }

    // Solar Weather Hazards
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      h.x -= moveSpeed * 1.12 * dt;
      h.y = this.getBandY(h.band);
      h.sprite.setPosition(h.x, h.y);
      h.sprite.rotation -= 3.8 * dt;
      h.warnLine.setPosition(this.viewW * 0.5, h.y);
      h.warnLine.setAlpha(h.x > this.playerX ? 0.16 : 0.04);

      if (
        !h.hit &&
        Math.abs(h.x - this.playerX) < 40 &&
        Math.abs(h.y - this.playerY) < 34
      ) {
        h.hit = true;
        this.fuel = Math.max(8, this.fuel - 22);
        this.speedResetTimer = 1.8;
        this.boostTimer = 0;
        this.damageFlashTimer = 0.32;
        sfx.playHazardHit();
        this.cameras.main.shake(220, 0.008);
        this.spawnFloatingText(this.playerX + 18, this.playerY - 30, 'SPEED RESET! -22% FUEL', '#fb7185');
        this.hud.showToast('Solar Plasma Interference! Fuel drained & speed reset.', 'warn');
        h.sprite.destroy();
        h.warnLine.destroy();
        this.hazards.splice(i, 1);
        continue;
      }

      if (h.x < -80) {
        h.sprite.destroy();
        h.warnLine.destroy();
        this.hazards.splice(i, 1);
      }
    }
  }

  private clearDynamicEntities(): void {
    for (const p of this.packets) p.gfx.destroy();
    for (const h of this.hazards) {
      h.sprite.destroy();
      h.warnLine.destroy();
    }
    this.packets = [];
    this.hazards = [];
  }

  private spawnFloatingText(x: number, y: number, label: string, color: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#020617',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(18);
    this.floatingTexts.push({ text, vy: -42, life: 0.9 });
  }

  private drawMilestoneRail(): void {
    const g = this.railGraphics;
    g.clear();

    for (let b = 0; b < 3; b++) {
      const y = this.getBandY(b as CarrierBand);
      const isPlayerBand = b === this.currentBand;
      const isReqBand =
        this.phase === 'calibrating' &&
        this.calibration.requireBandLock &&
        b === this.calibration.requiredBand;

      // Subtle glowing lane strip
      if (isReqBand) {
        g.fillStyle(0x22c55e, 0.12);
        g.fillRect(0, y - 22, this.viewW, 44);
      } else if (isPlayerBand) {
        g.fillStyle(0x38bdf8, 0.08);
        g.fillRect(0, y - 18, this.viewW, 36);
      }

      // Main rail line
      const color = isReqBand ? 0x4ade80 : isPlayerBand ? 0x38bdf8 : 0x334155;
      const alpha = isReqBand ? 0.85 : isPlayerBand ? 0.65 : 0.45;
      g.lineStyle(isPlayerBand || isReqBand ? 2 : 1, color, alpha);
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(this.viewW, y);
      g.strokePath();
    }

    // Scrolling relativistic AU tick markers along center rail
    const tickSpacing = 90;
    const offset = this.scrollDistance % tickSpacing;
    g.lineStyle(1, 0x38bdf8, 0.28);
    for (let x = this.viewW - offset; x >= 0; x -= tickSpacing) {
      g.beginPath();
      g.moveTo(x, this.railCenterY - this.laneSpacing - 16);
      g.lineTo(x, this.railCenterY - this.laneSpacing - 8);
      g.moveTo(x, this.railCenterY + this.laneSpacing + 8);
      g.lineTo(x, this.railCenterY + this.laneSpacing + 16);
      g.strokePath();
    }
  }

  private drawPhotonTrail(): void {
    const g = this.trailGraphics;
    g.clear();

    // Luminous ribbon behind photon
    for (const dot of this.trailDots) {
      const t = 1 - dot.age / dot.maxAge;
      const radius = (dot.boost ? 13 : 9) * t;
      g.fillStyle(dot.boost ? 0xfde047 : 0x38bdf8, 0.22 * t);
      g.fillCircle(dot.x, dot.y, radius * 1.7);
      g.fillStyle(0xe0f2fe, 0.65 * t);
      g.fillCircle(dot.x, dot.y, radius * 0.7);
    }

    // Active relay beam during calibration
    if (this.phase === 'calibrating' && this.targetPlanetSprite.visible) {
      const bandOk =
        !this.calibration.requireBandLock || this.currentBand === this.calibration.requiredBand;
      g.lineStyle(bandOk ? 3 : 1.5, bandOk ? 0x38bdf8 : 0xf43f5e, bandOk ? 0.55 : 0.35);
      g.beginPath();
      g.moveTo(this.playerX + 30, this.playerY);
      g.lineTo(this.targetPlanetSprite.x, this.targetPlanetSprite.y);
      g.strokePath();
    }
  }

  private drawTargetPlanetRing(): void {
    const g = this.targetPlanetRing;
    g.clear();
    if (!this.targetPlanetSprite.visible || this.targetPlanetSprite.x > this.viewW + 100) return;

    const r = Math.max(46, this.targetPlanetSprite.displayWidth * 0.58);
    const cx = this.targetPlanetSprite.x;
    const cy = this.targetPlanetSprite.y;
    const pulse = 1 + Math.sin(this.scrollDistance * 0.05) * 0.04;

    g.lineStyle(2, 0x38bdf8, this.phase === 'calibrating' ? 0.85 : 0.45);
    g.strokeCircle(cx, cy, r * pulse);

    if (this.phase === 'calibrating') {
      g.lineStyle(1.5, 0xfde047, 0.65);
      g.strokeCircle(cx, cy, r * 1.18);
    }
  }

  private drawBloomBurst(): void {
    const g = this.bloomGraphics;
    g.clear();
    if (this.bloomFlashTimer <= 0) return;

    const progress = 1 - this.bloomFlashTimer / 0.65;
    const maxR = Math.max(this.viewW, this.viewH) * 0.55;
    const r = 30 + maxR * progress;
    const alpha = Math.max(0, 1 - progress);

    g.fillStyle(0xfef08a, alpha * 0.25);
    g.fillCircle(this.bloomOrigin.x, this.bloomOrigin.y, r * 0.6);

    g.lineStyle(10 * alpha + 2, 0x38bdf8, alpha * 0.9);
    g.strokeCircle(this.bloomOrigin.x, this.bloomOrigin.y, r);

    g.lineStyle(5 * alpha + 1, 0xfde047, alpha * 0.95);
    g.strokeCircle(this.bloomOrigin.x, this.bloomOrigin.y, r * 0.78);
  }

  public getSnapshot(): GameStateSnapshot {
    const prevM = MILESTONES[Math.max(0, this.milestoneIndex - 1)] ?? MILESTONES[0];
    const currM = MILESTONES[this.milestoneIndex] ?? MILESTONES[0];
    const legProgress =
      this.milestoneIndex === 0
        ? 0
        : this.phase === 'calibrating' || this.phase === 'dossier' || this.phase === 'victory'
          ? 1
          : Phaser.Math.Clamp(this.legDistanceTraveled / Math.max(1, currM.legDistance), 0, 1);

    const prevMin = prevM.lightTimeMinutes;
    const currMin = currM.lightTimeMinutes;
    const interpMin =
      this.milestoneIndex === 0 ? 0 : Phaser.Math.Linear(prevMin, currMin, legProgress);

    const prevAu = parseFloat(prevM.auDistance) || 0;
    const currAu = parseFloat(currM.auDistance) || 0;
    const interpAu =
      this.milestoneIndex === 0 ? 0 : Phaser.Math.Linear(prevAu, currAu, legProgress);

    let screen: GameScreen = 'playing';
    if (this.phase === 'title') screen = 'title';
    else if (this.phase === 'retry') screen = 'gameover';
    else if (this.phase === 'victory') screen = 'victory';

    return {
      screen,
      phase: this.phase,
      score: this.score,
      legScore: this.legScore,
      highScore: Math.max(this.saveData.highScore, this.score),
      lives: this.lives,
      fuel: this.fuel,
      speedFactor: this.speedFactor,
      milestoneIndex: this.milestoneIndex,
      milestoneName: currM.name,
      legProgress,
      currentLightTimeMin: interpMin,
      currentAu: interpAu,
      dsnUnlocked: this.milestoneIndex >= 5,
      snrDb: this.calibration.snrDb,
      player: {
        x: Math.round(this.playerX),
        y: Math.round(this.playerY),
        band: this.currentBand,
        boosting: this.boostTimer > 0,
      },
      calibration: { ...this.calibration },
      unlockedCount: this.saveData.unlockedMilestones.length,
      totalMilestones: MILESTONES.length,
    };
  }
}
