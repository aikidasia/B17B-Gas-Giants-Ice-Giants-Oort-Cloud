import Phaser from 'phaser';
import { MissionAudio } from '../audio';
import { CHUTE_WINDOWS, PENETROMETER_SAMPLES, SCIENCE_CARDS } from '../scienceContent';
import { loadMissionRecords, saveMissionRecords } from '../storage';
import type { ChuteStage, MissionScreen, MissionStats, SavedRecords } from '../types';
import { UIManager } from '../uiManager';

interface InversionBand {
  altKm: number;
  triggered: boolean;
  rect: Phaser.GameObjects.Rectangle;
  waveGfx: Phaser.GameObjects.Graphics;
}

export class DescentScene extends Phaser.Scene {
  private audio!: MissionAudio;
  private ui!: UIManager;
  private records: SavedRecords = {
    schemaVersion: 1,
    bestScore: 0,
    bestGrade: '',
    missionsCompleted: 0,
    tutorialSeen: false,
  };

  // Visual layers
  private bgHaze!: Phaser.GameObjects.TileSprite;
  private bgClouds!: Phaser.GameObjects.TileSprite;
  private bgTerrainFar!: Phaser.GameObjects.TileSprite;
  private bgGround!: Phaser.GameObjects.TileSprite;
  private hazeOverlay!: Phaser.GameObjects.Rectangle;

  // Probe & chutes
  private probeContainer!: Phaser.GameObjects.Container;
  private probeSprite!: Phaser.GameObjects.Image;
  private activeChute!: Phaser.GameObjects.Image | null;
  private jettisonedShield!: Phaser.GameObjects.Graphics | null;
  private windStreaks: Phaser.GameObjects.Rectangle[] = [];
  private inversionBands: InversionBand[] = [];
  private dustParticles: Phaser.GameObjects.Arc[] = [];

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    space: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
  };
  private dragPointerX: number | null = null;

  // Mission state
  private screen: MissionScreen = 'title';
  private pausedForModal = false;
  private seenCards = new Set<string>();
  private stats!: MissionStats;

  // Sensor & physics tracking
  private targetWaveVal = 50;
  private playerWaveVal = 50;
  private wavePhase = 0;
  private probeDriftX = 0; // -1..1 normalized offset
  private probeVelX = 0;
  private swayAngle = 0;
  private linkSampleSum = 0;
  private linkSampleCount = 0;
  private touchdownAnimTimer = 0;
  private isTouchdownSettling = false;
  private lockBeepCooldown = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'DescentScene' });
  }

  init(): void {
    this.screen = 'title';
    this.pausedForModal = false;
    this.seenCards = new Set();
    this.activeChute = null;
    this.jettisonedShield = null;
    this.windStreaks = [];
    this.inversionBands = [];
    this.dustParticles = [];
    this.isTouchdownSettling = false;
    this.touchdownAnimTimer = 0;
    this.resetStats();
  }

  private resetStats(): void {
    this.stats = {
      altitudeKm: 160.0,
      verticalSpeedMs: 310,
      dataLinkPct: 100,
      avgDataLinkPct: 100,
      score: 0,
      chuteStage: 'none',
      chuteTimings: {},
      inversionActive: false,
      sensorScrambled: false,
      sensorMatchQuality: 1,
      temperatureC: -120,
      pressureBar: 0.02,
      missionClockMinutes: 0,
      penetrometerCorrect: 0,
      penetrometerTotal: PENETROMETER_SAMPLES.length,
      touchdownSpeedMs: 0,
      landingGrade: 'A',
    };
    this.targetWaveVal = 50;
    this.playerWaveVal = 50;
    this.wavePhase = 0;
    this.probeDriftX = 0;
    this.probeVelX = 0;
    this.linkSampleSum = 100;
    this.linkSampleCount = 1;
  }

  preload(): void {
    this.load.image('bg_haze', 'assets/backgrounds/titan_upper_haze.png');
    this.load.image('bg_clouds', 'assets/backgrounds/titan_cloud_layer.png');
    this.load.image('bg_terrain_far', 'assets/backgrounds/titan_terrain_far.png');
    this.load.image('bg_ground', 'assets/backgrounds/titan_surface_ground.png');
    this.load.image('probe', 'assets/sprites/huygens_probe.png');
    this.load.image('chute_drogue', 'assets/sprites/chute_drogue.png');
    this.load.image('chute_main', 'assets/sprites/chute_main.png');
    this.load.image('chute_stabilizer', 'assets/sprites/chute_stabilizer.png');
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Initialize Audio & UI once (singleton-safe across restarts)
    if (!this.audio) {
      this.audio = new MissionAudio();
      void this.audio.init();
    }
    if (!this.ui) {
      this.ui = new UIManager({
        onStartClicked: () => this.handleStartClicked(),
        onTutorialComplete: () => this.beginActiveDescent(),
        onScienceContinue: () => this.handleScienceContinue(),
        onDeployChute: () => this.deployNextChute(),
        onSensorChange: (val) => {
          this.playerWaveVal = Phaser.Math.Clamp(val, 0, 100);
        },
        onRecalibrate: () => this.recalibrateSensor(),
        onToggleMute: () => this.audio.toggleMute(),
        onOpenGuide: () => {
          if (this.screen === 'playing' && !this.pausedForModal) {
            this.audio.playClick();
            this.pausedForModal = true;
            this.ui.showScienceCard(this.ui.getGlossaryCard());
          }
        },
        onPenetrometerAnswer: (correct) => {
          if (correct) {
            this.stats.penetrometerCorrect += 1;
            this.stats.score += 300;
            this.audio.playSuccess();
          } else {
            this.stats.score += 75;
            this.audio.playWarn();
          }
        },
        onPenetrometerComplete: () => this.finishMission(),
        onReplay: () => this.restartMission(),
      });
    }

    // Build layered Titan atmospheric scene
    this.bgHaze = this.add.tileSprite(w / 2, h / 2, w, h, 'bg_haze').setDepth(0);
    this.bgClouds = this.add.tileSprite(w / 2, h * 0.52, w, h, 'bg_clouds').setDepth(2).setAlpha(0.78);
    this.bgTerrainFar = this.add.tileSprite(w / 2, h + h * 0.45, w, h, 'bg_terrain_far').setDepth(4).setAlpha(0);
    this.bgGround = this.add.tileSprite(w / 2, h + h * 0.6, w, h, 'bg_ground').setDepth(6).setAlpha(0);

    // Subtle atmospheric haze tint veil
    this.hazeOverlay = this.add
      .rectangle(w / 2, h / 2, w, h, 0xc96224, 0.14)
      .setDepth(7);

    // Wind streaks for motion feel
    for (let i = 0; i < 18; i++) {
      const streak = this.add
        .rectangle(
          Phaser.Math.Between(0, w),
          Phaser.Math.Between(0, h),
          Phaser.Math.Between(2, 4),
          Phaser.Math.Between(28, 74),
          0xffd7a8,
          Phaser.Math.FloatBetween(0.08, 0.22)
        )
        .setDepth(5);
      this.windStreaks.push(streak);
    }

    // Thermal Inversion atmospheric shimmer bands
    const inversionAlts = [106, 76, 44];
    for (const altKm of inversionAlts) {
      const rect = this.add
        .rectangle(w / 2, -200, w, 92, 0xa855f7, 0.2)
        .setDepth(8)
        .setVisible(false);
      const waveGfx = this.add.graphics().setDepth(9).setVisible(false);
      this.inversionBands.push({ altKm, triggered: false, rect, waveGfx });
    }

    // Huygens Probe Container
    this.probeContainer = this.add.container(w * 0.5, h * 0.42).setDepth(12);
    this.probeSprite = this.add.image(0, 0, 'probe').setOrigin(0.5, 0.72);
    this.probeContainer.add(this.probeSprite);

    // Keyboard & pointer bindings
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = {
      space: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      w: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      s: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      a: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      r: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.R),
      m: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      enter: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
    };

    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.screen === 'playing' && !this.pausedForModal) {
        this.dragPointerX = ptr.x;
      }
    });
    this.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (this.dragPointerX !== null && ptr.isDown && this.screen === 'playing' && !this.pausedForModal) {
        const dx = ptr.x - this.dragPointerX;
        this.dragPointerX = ptr.x;
        this.probeDriftX = Phaser.Math.Clamp(this.probeDriftX + dx / Math.max(300, this.scale.width * 0.6), -0.85, 0.85);
      }
    });
    this.input.on('pointerup', () => {
      this.dragPointerX = null;
    });

    // Layout & resize listener
    this.applyLayout(w, h);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Expose deterministic window.game handle
    this.registerWindowHandle();

    // Hydrate saved records and enable Start CTA
    void loadMissionRecords().then((rec) => {
      this.records = rec;
      this.ui.setReadyForStart(this.records, this.audio.isMuted());
    });
  }

  private applyLayout(w: number, h: number): void {
    const scaleH = Math.max(h / 1024, w / 2048);

    this.bgHaze.setPosition(w / 2, h / 2).setSize(w, h).setTileScale(scaleH, scaleH);
    this.bgClouds.setPosition(w / 2, h * 0.5).setSize(w, h).setTileScale(scaleH * 0.9, scaleH * 0.9);
    this.bgTerrainFar.setSize(w, h).setTileScale(scaleH, scaleH);
    this.bgGround.setSize(w, h).setTileScale(scaleH, scaleH);
    this.hazeOverlay.setPosition(w / 2, h / 2).setSize(w, h);

    // Responsive probe scale
    const minDim = Math.min(w, h);
    const probeScale = Phaser.Math.Clamp((minDim * 0.19) / 258, 0.24, 0.48);
    this.probeSprite.setScale(probeScale);

    if (this.activeChute) {
      this.positionActiveChute();
    }

    for (const band of this.inversionBands) {
      band.rect.setSize(w, 92).setX(w / 2);
    }
  }

  private handleStartClicked(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.resetStats();
    this.screen = 'tutorial';
    this.pausedForModal = true;
    this.ui.showTutorial();
  }

  private beginActiveDescent(): void {
    this.audio.playClick();
    this.screen = 'playing';
    this.pausedForModal = false;
    this.ui.showGameplayHUD();
    this.ui.syncSliderValue(this.playerWaveVal);
    this.triggerScienceCard('upper_haze');
  }

  private handleScienceContinue(): void {
    this.audio.playClick();
    this.pausedForModal = false;
    if (this.screen === 'penetrometer') {
      this.ui.startPenetrometerLab();
    } else if (this.screen === 'playing') {
      this.ui.showGameplayHUD();
    }
  }

  private triggerScienceCard(cardId: string): void {
    if (this.seenCards.has(cardId)) return;
    const card = SCIENCE_CARDS[cardId];
    if (!card) return;
    this.seenCards.add(cardId);
    this.pausedForModal = true;
    this.ui.showScienceCard(card);
  }

  public deployNextChute(): void {
    if (this.screen !== 'playing' || this.pausedForModal || this.isTouchdownSettling) return;

    const order: ChuteStage[] = ['none', 'drogue', 'main', 'stabilizer'];
    const idx = order.indexOf(this.stats.chuteStage);
    const win = CHUTE_WINDOWS[idx];
    if (!win) return;

    const alt = this.stats.altitudeKm;
    let timing: 'perfect' | 'good' | 'early' | 'late';
    if (Math.abs(alt - win.idealAltKm) <= 7) {
      timing = 'perfect';
      this.stats.score += 250;
      this.ui.showAlert(`Perfect ${win.label} Timing! +250 Research`, false, 2.4);
      this.audio.playSuccess();
    } else if (alt <= win.maxAltKm && alt >= win.minAltKm) {
      timing = 'good';
      this.stats.score += 150;
      this.ui.showAlert(`${win.label} Deployed in Window! +150 Research`, false, 2.2);
      this.audio.playChute();
    } else if (alt > win.maxAltKm) {
      timing = 'early';
      this.stats.score += 60;
      this.stats.dataLinkPct = Math.max(25, this.stats.dataLinkPct - 6);
      this.ui.showAlert(`Deployed ${win.label} Early — High Dynamic Pressure!`, false, 2.5);
      this.audio.playWarn();
    } else {
      timing = 'late';
      this.stats.score += 80;
      this.ui.showAlert(`${win.label} Deployed Late — Braking Hard!`, false, 2.4);
      this.audio.playChute();
    }

    this.audio.playChute();
    this.stats.chuteStage = win.stage;
    this.stats.chuteTimings[win.stage] = timing;
    this.attachChuteSprite(win.stage);

    if (win.stage === 'main') {
      this.spawnHeatShieldJettison();
    }
  }

  private attachChuteSprite(stage: Exclude<ChuteStage, 'none'>): void {
    if (this.activeChute) {
      this.activeChute.destroy();
      this.activeChute = null;
    }
    const key =
      stage === 'drogue'
        ? 'chute_drogue'
        : stage === 'main'
          ? 'chute_main'
          : 'chute_stabilizer';

    const chute = this.add.image(0, 0, key).setOrigin(0.5, 0.96);
    this.probeContainer.addAt(chute, 0);
    this.activeChute = chute;
    const targetScale = this.positionActiveChute();

    // Springy inflation juice
    chute.setScale(targetScale * 0.2, targetScale * 0.1);
    this.tweens.add({
      targets: chute,
      scaleX: targetScale,
      scaleY: targetScale,
      duration: 380,
      ease: 'Back.easeOut',
    });
  }

  private positionActiveChute(): number {
    if (!this.activeChute) return 0.35;
    const probeH = this.probeSprite.displayHeight;
    // Attach neatly to top of Huygens probe body
    this.activeChute.setPosition(0, -probeH * 0.24);
    const stageMult =
      this.stats.chuteStage === 'main'
        ? 0.62
        : this.stats.chuteStage === 'stabilizer'
          ? 0.5
          : 0.72;
    const targetScale = this.probeSprite.scale * stageMult;
    this.activeChute.setScale(targetScale);
    return targetScale;
  }

  private spawnHeatShieldJettison(): void {
    if (this.jettisonedShield) {
      this.jettisonedShield.destroy();
    }
    const g = this.add.graphics().setDepth(11);
    g.fillStyle(0x4b4a4d, 1);
    g.lineStyle(2, 0x1c1410, 1);
    g.fillEllipse(0, 0, this.probeSprite.displayWidth * 0.62, 18);
    g.strokeEllipse(0, 0, this.probeSprite.displayWidth * 0.62, 18);
    g.setPosition(this.probeContainer.x, this.probeContainer.y + this.probeSprite.displayHeight * 0.22);
    this.jettisonedShield = g;
    this.tweens.add({
      targets: g,
      y: this.scale.height + 120,
      x: g.x - 90,
      angle: -35,
      alpha: 0.2,
      duration: 1800,
      ease: 'Quad.easeIn',
      onComplete: () => {
        g.destroy();
        if (this.jettisonedShield === g) this.jettisonedShield = null;
      },
    });
  }

  public recalibrateSensor(): void {
    if (this.screen !== 'playing' || !this.stats.sensorScrambled) return;
    this.stats.sensorScrambled = false;
    this.stats.score += 100;
    this.stats.dataLinkPct = Math.min(100, this.stats.dataLinkPct + 12);
    this.audio.playLock();
    this.ui.showAlert('Sensor Recalibrated! +100 Research', false, 2.0);
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Global keyboard shortcuts
    if (Phaser.Input.Keyboard.JustDown(this.keys.m)) {
      const muted = this.audio.toggleMute();
      this.ui.updateMuteLabel(muted);
    }

    if (this.pausedForModal) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.enter) || Phaser.Input.Keyboard.JustDown(this.keys.space)) {
        this.ui.dismissActiveScienceCard();
      }
      if (this.screen === 'penetrometer') {
        this.ui.updatePenetrometerAnimation(dt);
      }
      return;
    }

    // Idle atmospheric drift on title screen
    if (this.screen === 'title') {
      this.wavePhase += dt * 1.4;
      this.bgHaze.tilePositionX += dt * 12;
      this.bgClouds.tilePositionX += dt * 28;
      const sideX = w > 760 ? w * 0.14 : w * 0.5;
      const sideY = w > 760 ? h * 0.34 : h * 0.12;
      this.probeContainer.setPosition(
        sideX + Math.sin(this.wavePhase * 0.7) * 14,
        sideY + Math.cos(this.wavePhase) * 9
      );
      this.probeContainer.setRotation(Math.sin(this.wavePhase * 0.9) * 0.06);
      return;
    }

    if (this.screen === 'penetrometer') {
      this.ui.updatePenetrometerAnimation(dt);
      return;
    }

    if (this.screen !== 'playing') return;

    // Handle active gameplay keyboard input
    if (Phaser.Input.Keyboard.JustDown(this.keys.space)) {
      this.deployNextChute();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.r)) {
      this.recalibrateSensor();
    }

    const tuneSpeed = 52;
    if (this.cursors.up.isDown || this.keys.w.isDown) {
      this.playerWaveVal = Phaser.Math.Clamp(this.playerWaveVal + tuneSpeed * dt, 0, 100);
      this.ui.syncSliderValue(this.playerWaveVal);
    } else if (this.cursors.down.isDown || this.keys.s.isDown) {
      this.playerWaveVal = Phaser.Math.Clamp(this.playerWaveVal - tuneSpeed * dt, 0, 100);
      this.ui.syncSliderValue(this.playerWaveVal);
    }

    let steerInput = 0;
    if (this.cursors.left.isDown || this.keys.a.isDown) steerInput -= 1;
    if (this.cursors.right.isDown || this.keys.d.isDown) steerInput += 1;

    // Touchdown settle animation
    if (this.isTouchdownSettling) {
      this.touchdownAnimTimer += dt;
      this.updateDustParticles(dt);
      if (this.touchdownAnimTimer >= 1.25) {
        this.isTouchdownSettling = false;
        this.screen = 'penetrometer';
        this.triggerScienceCard('touchdown_penetrometer');
      }
      this.ui.updateHUD(this.stats, this.targetWaveVal, this.playerWaveVal, this.wavePhase, dt);
      return;
    }

    // 1. Descent Physics (160 km -> 0 km over ~115s compressed)
    const targetSpeedByStage: Record<ChuteStage, number> = {
      none: 290,
      drogue: 112,
      main: 38,
      stabilizer: 5.4,
    };
    const desiredSpeed = targetSpeedByStage[this.stats.chuteStage];
    this.stats.verticalSpeedMs = Phaser.Math.Linear(
      this.stats.verticalSpeedMs,
      desiredSpeed,
      Math.min(1, dt * 1.9)
    );

    // Compressed altitude drop rate (km/sec) tuned for ~2 min total descent
    const altRateByStage: Record<ChuteStage, number> = {
      none: 2.65,
      drogue: 1.85,
      main: 1.45,
      stabilizer: 0.95,
    };
    const altDrop = altRateByStage[this.stats.chuteStage] * dt;
    this.stats.altitudeKm = Math.max(0, this.stats.altitudeKm - altDrop);
    const progress = 1 - this.stats.altitudeKm / 160;
    this.stats.missionClockMinutes = progress * 147; // 2h 27m real descent time

    // Auto-backup parachute deployment if player completely missed a window
    if (this.stats.chuteStage === 'none' && this.stats.altitudeKm < 128) {
      this.deployNextChute();
    } else if (this.stats.chuteStage === 'drogue' && this.stats.altitudeKm < 90) {
      this.deployNextChute();
    } else if (this.stats.chuteStage === 'main' && this.stats.altitudeKm < 26) {
      this.deployNextChute();
    }

    // 2. Educational milestone pop-ups
    if (this.stats.altitudeKm <= 138 && !this.seenCards.has('hasi_sensors')) {
      this.triggerScienceCard('hasi_sensors');
    } else if (this.stats.altitudeKm <= 124 && !this.seenCards.has('main_chute')) {
      this.triggerScienceCard('main_chute');
    } else if (this.stats.altitudeKm <= 62 && !this.seenCards.has('stabilizer_channels')) {
      this.triggerScienceCard('stabilizer_channels');
    }

    // 3. Atmospheric temperature & pressure profile (realistic Titan curve)
    const alt = this.stats.altitudeKm;
    // Upper stratosphere ~-120C, tropopause (~40 km) ~-201C, surface ~-179C
    if (alt > 42) {
      this.stats.temperatureC = -201 + ((alt - 42) / 118) * 81;
    } else {
      this.stats.temperatureC = -179 - (alt / 42) * 22;
    }
    this.stats.pressureBar = Number((1.47 * Math.exp(-alt / 42)).toFixed(2));

    // 4. Sensor waveform target & matching
    this.wavePhase += dt * 3.1;
    this.targetWaveVal =
      50 +
      Math.sin(progress * Math.PI * 6.5 + 0.4) * 28 +
      Math.cos(progress * Math.PI * 13) * 11;

    // Thermal inversion pocket checks
    let insideBand = false;
    for (const band of this.inversionBands) {
      const distKm = alt - band.altKm;
      if (Math.abs(distKm) < 10) {
        band.rect.setVisible(true);
        band.waveGfx.setVisible(true);
        const bandY = h * 0.46 + distKm * (h * 0.055);
        band.rect.setY(bandY);
        this.drawInversionShimmer(band.waveGfx, w, bandY);

        if (Math.abs(distKm) < 2.4) {
          insideBand = true;
          if (!band.triggered) {
            band.triggered = true;
            this.stats.sensorScrambled = true;
            this.audio.playThermalStatic();
            this.ui.showAlert('Thermal Inversion Pocket! Recalibrate Sensor!', true, 3.0);
            this.triggerScienceCard('thermal_inversion');
          }
        }
      } else {
        band.rect.setVisible(false);
        band.waveGfx.setVisible(false);
      }
    }
    this.stats.inversionActive = insideBand;

    // Match accuracy & data link
    const diff = Math.abs(this.targetWaveVal - this.playerWaveVal);
    this.stats.sensorMatchQuality = this.stats.sensorScrambled
      ? 0.15
      : Phaser.Math.Clamp(1 - diff / 34, 0, 1);

    if (this.stats.sensorScrambled) {
      this.stats.dataLinkPct = Math.max(15, this.stats.dataLinkPct - 7.5 * dt);
    } else if (this.stats.sensorMatchQuality >= 0.68) {
      this.stats.dataLinkPct = Math.min(100, this.stats.dataLinkPct + 6.5 * dt);
      this.stats.score += 18 * dt;
      this.lockBeepCooldown -= dt;
      if (this.lockBeepCooldown <= 0) {
        this.lockBeepCooldown = 3.2;
        this.audio.playLock();
      }
    } else {
      this.stats.dataLinkPct = Math.max(20, this.stats.dataLinkPct - 4.2 * dt);
    }

    this.linkSampleSum += this.stats.dataLinkPct;
    this.linkSampleCount += 1;
    this.stats.avgDataLinkPct = this.linkSampleSum / this.linkSampleCount;

    // 5. Probe motion, wind drift & parallax visuals
    const windGust = Math.sin(this.wavePhase * 0.45) * 0.24;
    this.probeVelX = Phaser.Math.Linear(this.probeVelX, windGust + steerInput * 0.72, dt * 3);
    this.probeDriftX = Phaser.Math.Clamp(this.probeDriftX + this.probeVelX * dt, -0.78, 0.78);
    this.swayAngle = Phaser.Math.Linear(
      this.swayAngle,
      -this.probeVelX * 0.18 + Math.sin(this.wavePhase * 1.1) * 0.04,
      dt * 4
    );

    const probeX = w * 0.5 + this.probeDriftX * (w * 0.26);
    // Keep probe nicely framed in the upper-middle playfield above bottom HUD panels
    let probeY = h * 0.39 + Math.sin(this.wavePhase * 0.8) * 6;

    // Scroll background parallax
    const scrollHoriz = (26 + this.probeVelX * 38) * dt;
    this.bgHaze.tilePositionX += scrollHoriz * 0.22;
    this.bgClouds.tilePositionX += scrollHoriz * 0.85;
    this.bgClouds.tilePositionY -= this.stats.verticalSpeedMs * 0.16 * dt;

    // Atmospheric color shift: deep amber upper haze -> murky burnt orange near surface
    const tintR = Math.round(Phaser.Math.Linear(215, 255, progress));
    const tintG = Math.round(Phaser.Math.Linear(195, 225, progress));
    const tintB = Math.round(Phaser.Math.Linear(180, 195, progress));
    this.bgHaze.setTint(Phaser.Display.Color.GetColor(tintR, tintG, tintB));
    this.hazeOverlay.setAlpha(Phaser.Math.Linear(0.08, 0.22, progress));

    // Distant dendritic terrain rises into view below 68 km
    if (alt < 68) {
      const tProg = Phaser.Math.Clamp((68 - alt) / 68, 0, 1);
      this.bgTerrainFar.setAlpha(Phaser.Math.Clamp(tProg * 1.5, 0, 0.95));
      this.bgTerrainFar.setY(Phaser.Math.Linear(h * 1.18, h * 0.56, tProg));
      this.bgTerrainFar.tilePositionX += scrollHoriz * 0.55;
    } else {
      this.bgTerrainFar.setAlpha(0);
    }

    // Close-up ice-cobble ground rises into view below 22 km
    if (alt < 22) {
      const gProg = Phaser.Math.Clamp((22 - alt) / 22, 0, 1);
      this.bgGround.setAlpha(Phaser.Math.Clamp(gProg * 2.2, 0, 1));
      this.bgGround.setY(Phaser.Math.Linear(h * 1.28, h * 0.54, gProg));
      this.bgGround.tilePositionX += scrollHoriz * 1.25;
      if (gProg > 0.65) {
        const landT = (gProg - 0.65) / 0.35;
        probeY = Phaser.Math.Linear(h * 0.39, h * 0.64, landT);
      }
    } else {
      this.bgGround.setAlpha(0);
    }

    this.probeContainer.setPosition(probeX, probeY);
    this.probeContainer.setRotation(this.swayAngle);

    // Update falling wind streaks
    const streakSpeed = Math.max(90, this.stats.verticalSpeedMs * 2.1);
    for (const s of this.windStreaks) {
      s.y -= streakSpeed * dt;
      s.x -= scrollHoriz * 1.1;
      if (s.y < -80) {
        s.y = h + 60;
        s.x = Phaser.Math.Between(0, w);
      }
    }

    // 6. Check Touchdown!
    if (this.stats.altitudeKm <= 0) {
      this.triggerTouchdown();
    }

    this.ui.updateHUD(this.stats, this.targetWaveVal, this.playerWaveVal, this.wavePhase, dt);
  }

  private drawInversionShimmer(g: Phaser.GameObjects.Graphics, w: number, centerY: number): void {
    g.clear();
    g.lineStyle(2.5, 0xe879f9, 0.65);
    for (let row = -1; row <= 1; row++) {
      g.beginPath();
      const baseY = centerY + row * 24;
      for (let x = 0; x <= w; x += 28) {
        const y = baseY + Math.sin(x * 0.025 + this.wavePhase * 3 + row) * 7;
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
    }
  }

  private triggerTouchdown(): void {
    this.isTouchdownSettling = true;
    this.touchdownAnimTimer = 0;
    this.stats.touchdownSpeedMs = Math.max(3.8, Math.min(18, this.stats.verticalSpeedMs));
    this.audio.playImpact();

    // Gentle landing bounce tween
    const groundY = this.probeContainer.y;
    this.tweens.add({
      targets: this.probeContainer,
      y: groundY - 14,
      rotation: 0.08,
      duration: 180,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.probeContainer.setRotation(0.03);
      },
    });

    // Spawn methane-sand dust puff on impact
    for (let i = 0; i < 16; i++) {
      const p = this.add
        .circle(
          this.probeContainer.x + Phaser.Math.Between(-36, 36),
          this.probeContainer.y + this.probeSprite.displayHeight * 0.24,
          Phaser.Math.Between(4, 10),
          i % 3 === 0 ? 0x8ecae6 : 0xd97736,
          0.75
        )
        .setDepth(13);
      p.setData('vx', Phaser.Math.FloatBetween(-95, 95));
      p.setData('vy', Phaser.Math.FloatBetween(-80, -20));
      this.dustParticles.push(p);
    }

    if (this.activeChute) {
      this.tweens.add({
        targets: this.activeChute,
        alpha: 0.35,
        angle: 28,
        y: this.activeChute.y + 24,
        duration: 900,
        ease: 'Quad.easeOut',
      });
    }
  }

  private updateDustParticles(dt: number): void {
    for (const p of this.dustParticles) {
      if (!p.active) continue;
      const vx = (p.getData('vx') as number) || 0;
      const vy = ((p.getData('vy') as number) || 0) + 120 * dt;
      p.setData('vy', vy);
      p.x += vx * dt;
      p.y += vy * dt;
      p.alpha = Math.max(0, p.alpha - dt * 0.75);
    }
  }

  private finishMission(): void {
    this.screen = 'gameover';
    this.pausedForModal = true;

    // Bonus points for safe touchdown & high data link
    if (this.stats.touchdownSpeedMs <= 7.5) this.stats.score += 350;
    this.stats.score += Math.round(this.stats.avgDataLinkPct * 3);

    const s = this.stats.score;
    this.stats.landingGrade = s >= 2300 ? 'S' : s >= 1800 ? 'A' : s >= 1300 ? 'B' : 'C';

    this.records = {
      schemaVersion: 1,
      bestScore: Math.max(this.records.bestScore, Math.round(s)),
      bestGrade:
        !this.records.bestGrade || this.stats.landingGrade < this.records.bestGrade
          ? this.stats.landingGrade
          : this.records.bestGrade,
      missionsCompleted: this.records.missionsCompleted + 1,
      tutorialSeen: true,
    };
    void saveMissionRecords(this.records);
    this.audio.playSuccess();
    this.ui.showSummary(this.stats, this.records);
  }

  private restartMission(): void {
    this.audio.playClick();
    this.dustParticles.forEach((p) => p.destroy());
    this.dustParticles = [];
    if (this.activeChute) {
      this.activeChute.destroy();
      this.activeChute = null;
    }
    this.seenCards.clear();
    this.inversionBands.forEach((b) => {
      b.triggered = false;
      b.rect.setVisible(false);
      b.waveGfx.setVisible(false);
    });
    this.resetStats();
    this.isTouchdownSettling = false;
    this.screen = 'playing';
    this.pausedForModal = false;
    this.ui.showGameplayHUD();
    this.ui.syncSliderValue(this.playerWaveVal);
    this.ui.showAlert('New Descent Initiated — Watch Altitude for Drogue Chute!', false, 2.5);
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return {
          screen: self.screen,
          score: Math.round(self.stats.score),
          lives: 1,
          altitudeKm: Number(self.stats.altitudeKm.toFixed(1)),
          chuteStage: self.stats.chuteStage,
          dataLinkPct: Math.round(self.stats.dataLinkPct),
          paused: self.pausedForModal,
          player: {
            x: Math.round(self.probeContainer?.x ?? 0),
            y: Math.round(self.probeContainer?.y ?? 0),
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
      },
      pause() {
        self.pausedForModal = true;
      },
      resume() {
        self.pausedForModal = false;
      },
      deployChute() {
        self.deployNextChute();
      },
      setSensorValue(val: number) {
        self.playerWaveVal = Phaser.Math.Clamp(val, 0, 100);
        self.ui.syncSliderValue(self.playerWaveVal);
      },
      recalibrateSensor() {
        self.recalibrateSensor();
      },
      skipToTouchdown() {
        self.seenCards.add('upper_haze');
        self.seenCards.add('hasi_sensors');
        self.seenCards.add('main_chute');
        self.seenCards.add('thermal_inversion');
        self.seenCards.add('stabilizer_channels');
        self.pausedForModal = false;
        self.stats.chuteStage = 'stabilizer';
        self.attachChuteSprite('stabilizer');
        self.stats.altitudeKm = 1.2;
        self.stats.verticalSpeedMs = 5.4;
      },
    };
  }
}
