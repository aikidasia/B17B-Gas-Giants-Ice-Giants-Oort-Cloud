import Phaser from 'phaser';
import { MuseumAudio } from '../audio';
import {
  BINS,
  DETECTIVE_TOOLS,
  getBinById,
  getRankForScore,
  MOON_PROFILES,
  SPECIMEN_CLUES,
} from '../data/scienceData';
import {
  BinConfig,
  BinId,
  DetectiveTool,
  GameScreen,
  HudSnapshot,
  MoonId,
  SpecimenClue,
  ToolId,
} from '../types';

export interface GallerySceneHooks {
  audio: MuseumAudio;
  onHudUpdate: (snap: HudSnapshot) => void;
  onSceneReady: () => void;
  onShowMoonDiscovery: (moonId: MoonId) => void;
  onShowToolUnlock: (tool: DetectiveTool) => void;
  onShowRewindHint: (moonId: MoonId, customHint?: string) => void;
  onShiftComplete: (snap: HudSnapshot) => void;
  onCheckpointSave: (score: number, bestStreak: number, sortedDelta: number, discoveredMoons: MoonId[]) => void;
  initialHighScore: number;
  initialBestStreak: number;
}

interface SpecimenEntity {
  id: number;
  clue: SpecimenClue;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Arc;
  selectRing: Phaser.GameObjects.Arc;
  labelBg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  sensorText: Phaser.GameObjects.Text;
  beltT: number; // 0..1 along conveyor track
  dragging: boolean;
  resolving: boolean;
  spinSpeed: number;
  wobblePhase: number;
}

interface BinView {
  config: BinConfig;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  glow: Phaser.GameObjects.Graphics;
  titleText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
  keyBadge: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Rectangle;
  x: number;
  y: number;
  w: number;
  h: number;
  highlighted: boolean;
}

interface StarDot {
  dot: Phaser.GameObjects.Arc;
  baseAlpha: number;
  speed: number;
  phase: number;
}

export class GalleryScene extends Phaser.Scene {
  private hooks!: GallerySceneHooks;

  // Visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private saturnBadge!: Phaser.GameObjects.Image;
  private stars: StarDot[] = [];
  private beltGraphics!: Phaser.GameObjects.Graphics;
  private beltChevronGraphics!: Phaser.GameObjects.Graphics;
  private beltIntakeText!: Phaser.GameObjects.Text;
  private beltLoopText!: Phaser.GameObjects.Text;
  private guideArrowGraphics!: Phaser.GameObjects.Graphics;

  private bins: BinView[] = [];
  private specimens: SpecimenEntity[] = [];
  private selectedSpecimenId: number | null = null;
  private nextSpecimenId = 1;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private beltLeftX = 120;
  private beltRightX = 1160;
  private beltY = 300;
  private beltHeight = 116;
  private specimenScale = 0.23;
  private isPortrait = false;
  private isCoarsePointer = false;

  // Simulation state
  private screen: GameScreen = 'title';
  private paused = false;
  private modalPaused = false;
  private score = 0;
  private highScore = 0;
  private streak = 0;
  private bestStreak = 0;
  private sortedCount = 0;
  private readonly shiftGoal = 15;
  private endlessMode = false;
  private tutorialStep = 1; // 1 = Iapetus, 2 = Mimas, 3 = Hyperion, 0 = complete
  private unlockedTools: ToolId[] = [];
  private discoveredMoons: Set<MoonId> = new Set();

  private beltScrollOffset = 0;
  private spawnTimer = 0;
  private simTime = 0;
  private lastMoonSpawned: MoonId | null = null;
  private activeDragSpecimen: SpecimenEntity | null = null;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keyHandler?: (e: KeyboardEvent) => void;

  constructor(hooks: GallerySceneHooks) {
    super({ key: 'GalleryScene' });
    this.hooks = hooks;
  }

  init(): void {
    this.screen = 'title';
    this.paused = false;
    this.modalPaused = false;
    this.score = 0;
    this.highScore = this.hooks.initialHighScore;
    this.streak = 0;
    this.bestStreak = this.hooks.initialBestStreak;
    this.sortedCount = 0;
    this.endlessMode = false;
    this.tutorialStep = 1;
    this.unlockedTools = [];
    this.discoveredMoons = new Set(['iapetus']);
    this.specimens = [];
    this.bins = [];
    this.stars = [];
    this.selectedSpecimenId = null;
    this.activeDragSpecimen = null;
    this.beltScrollOffset = 0;
    this.spawnTimer = 0;
    this.simTime = 0;
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches === true;
  }

  preload(): void {
    this.load.image('museum_gallery_bg', 'assets/backgrounds/museum_gallery_bg.png');
    this.load.image('moon_iapetus', 'assets/sprites/moon_iapetus.png');
    this.load.image('moon_mimas', 'assets/sprites/moon_mimas.png');
    this.load.image('moon_hyperion', 'assets/sprites/moon_hyperion.png');
    this.load.image('detective_badge', 'assets/sprites/detective_badge.png');
    this.load.image('saturn_globe', 'assets/sprites/saturn_globe.png');
  }

  create(): void {
    this.viewW = this.scale.width;
    this.viewH = this.scale.height;

    // 1. Background image
    this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, 'museum_gallery_bg').setDepth(0);

    // 2. Twinkling starlight layer
    for (let i = 0; i < 34; i++) {
      const r = Phaser.Math.FloatBetween(1.2, 2.8);
      const color = i % 3 === 0 ? 0xf5c869 : i % 3 === 1 ? 0x58d5ff : 0xfff7e6;
      const dot = this.add
        .circle(
          Phaser.Math.FloatBetween(0, this.viewW),
          Phaser.Math.FloatBetween(0, this.viewH),
          r,
          color,
          0.6
        )
        .setDepth(1);
      this.stars.push({
        dot,
        baseAlpha: Phaser.Math.FloatBetween(0.25, 0.85),
        speed: Phaser.Math.FloatBetween(1.1, 2.8),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // 3. Decorative floating Saturn museum globe badge
    this.saturnBadge = this.add
      .image(this.viewW - 80, 120, 'saturn_globe')
      .setDepth(2)
      .setAlpha(0.88);

    // 4. Conveyor belt graphics
    this.beltGraphics = this.add.graphics().setDepth(5);
    this.beltChevronGraphics = this.add.graphics().setDepth(6);
    this.guideArrowGraphics = this.add.graphics().setDepth(14);

    this.beltIntakeText = this.add
      .text(0, 0, 'SPECIMEN INTAKE', {
        fontFamily: 'LilitaOne, Georgia, serif',
        fontSize: '13px',
        color: '#f5c869',
      })
      .setOrigin(0, 0.5)
      .setDepth(7);

    this.beltLoopText = this.add
      .text(0, 0, 'SAFE REWIND ↺', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#9db2e0',
      })
      .setOrigin(1, 0.5)
      .setDepth(7);

    // 5. Diagnostic sorting bins
    this.createBins();

    // 6. Global pointer drag & release handlers
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.activeDragSpecimen || this.screen !== 'playing' || this.isSimPaused()) return;
      this.activeDragSpecimen.container.setPosition(pointer.x, pointer.y);
      this.updateBinHighlights(pointer.x, pointer.y);
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.activeDragSpecimen) return;
      const spec = this.activeDragSpecimen;
      this.activeDragSpecimen = null;
      this.finishSpecimenDrag(spec, pointer.x, pointer.y);
    });

    // 7. Keyboard shortcuts (1, 2, 3 for bins, M for mute)
    this.keyHandler = (e: KeyboardEvent) => {
      if (this.screen !== 'playing' || this.isSimPaused()) return;
      if (e.key === '1') this.sortFrontTo('dust_ice');
      else if (e.key === '2') this.sortFrontTo('impact_ocean');
      else if (e.key === '3') this.sortFrontTo('chaotic_tumble');
    };
    window.addEventListener('keydown', this.keyHandler);

    // 8. Responsive resize listener
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.keyHandler) {
        window.removeEventListener('keydown', this.keyHandler);
      }
    });

    // Initial layout
    this.layoutScene(this.viewW, this.viewH);

    // Spawn a gentle decorative preview specimen on title screen? No, keep title clean over the museum gallery!
    this.emitHud();
    this.hooks.onSceneReady();
  }

  private createBins(): void {
    this.bins = BINS.map((cfg) => {
      const container = this.add.container(0, 0).setDepth(10);
      const glow = this.add.graphics();
      const bg = this.add.graphics();

      const titleText = this.add
        .text(0, -14, `${cfg.iconSymbol} ${cfg.title}`, {
          fontFamily: 'LilitaOne, Georgia, serif',
          fontSize: '20px',
          color: '#fff7e6',
          align: 'center',
          wordWrap: { width: 220 },
        })
        .setOrigin(0.5, 0.5);

      const subText = this.add
        .text(0, 22, cfg.subtitle, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '13px',
          color: cfg.colorHex,
          align: 'center',
          wordWrap: { width: 220 },
        })
        .setOrigin(0.5, 0.5);

      const keyBadge = this.add
        .text(0, 0, `[${cfg.shortcutKey}]`, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#121836',
          backgroundColor: cfg.colorHex,
          padding: { left: 6, right: 6, top: 2, bottom: 2 },
        })
        .setOrigin(1, 0);

      const hitZone = this.add
        .rectangle(0, 0, 220, 120, 0xffffff, 0.001)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.isSimPaused()) return;
        this.hooks.audio.unlockAndStartBgm();
        this.sortSelectedOrFrontTo(cfg.id);
      });

      hitZone.on('pointerover', () => {
        if (this.screen !== 'playing') return;
        const binView = this.bins.find((b) => b.config.id === cfg.id);
        if (binView) {
          binView.highlighted = true;
          this.redrawBin(binView);
        }
      });

      hitZone.on('pointerout', () => {
        const binView = this.bins.find((b) => b.config.id === cfg.id);
        if (binView && !this.activeDragSpecimen) {
          binView.highlighted = false;
          this.redrawBin(binView);
        }
      });

      container.add([glow, bg, titleText, subText, keyBadge, hitZone]);

      return {
        config: cfg,
        container,
        bg,
        glow,
        titleText,
        subText,
        keyBadge,
        hitZone,
        x: 0,
        y: 0,
        w: 220,
        h: 120,
        highlighted: false,
      };
    });
  }

  private layoutScene(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(320, h);
    this.isPortrait = this.viewH > this.viewW * 1.08;

    // 1. Cover background cleanly
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgImage.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);

    // 2. Saturn globe ornament
    const compact = this.viewW < 640 || this.viewH < 440;
    const saturnScale = compact ? 0.14 : 0.21;
    this.saturnBadge
      .setScale(saturnScale)
      .setPosition(this.viewW - (compact ? 42 : 76), this.isPortrait ? 128 : compact ? 88 : 118)
      .setVisible(!compact || this.isPortrait);

    // 3. Conveyor belt geometry
    const marginX = Math.max(16, Math.min(64, this.viewW * 0.05));
    this.beltLeftX = marginX;
    this.beltRightX = this.viewW - marginX;
    const topSafe = compact ? 114 : 148;
    const bottomSafe = compact ? 16 : 24;

    if (this.isPortrait) {
      this.beltY = Math.max(topSafe + 72, this.viewH * 0.34);
      this.beltHeight = Math.min(110, Math.max(88, this.viewH * 0.13));
      this.specimenScale = Math.min(0.24, Math.max(0.16, (this.beltHeight * 0.98) / 512));
    } else {
      const availH = this.viewH - topSafe - bottomSafe;
      this.beltY = topSafe + availH * 0.34;
      this.beltHeight = Math.min(126, Math.max(82, availH * 0.28));
      this.specimenScale = Math.min(0.26, Math.max(0.15, (this.beltHeight * 1.06) / 512));
    }

    this.drawBeltBase();
    this.beltIntakeText.setPosition(this.beltLeftX + 10, this.beltY - this.beltHeight / 2 - 14);
    this.beltLoopText.setPosition(this.beltRightX - 10, this.beltY - this.beltHeight / 2 - 14);

    // 4. Layout 3 diagnostic sorting bins
    if (this.isPortrait) {
      // Stack 3 spacious horizontal gate bars in portrait mode for super easy thumb tapping!
      const binW = Math.min(360, this.viewW - 28);
      const startY = this.beltY + this.beltHeight / 2 + 54;
      const availBinH = Math.max(210, this.viewH - startY - bottomSafe);
      const gap = 12;
      const binH = Math.min(106, Math.max(66, (availBinH - gap * 2) / 3));

      this.bins.forEach((b, idx) => {
        b.w = binW;
        b.h = binH;
        b.x = this.viewW / 2;
        b.y = startY + binH / 2 + idx * (binH + gap);
        this.applyBinLayout(b, true);
      });
    } else {
      // 3 side-by-side museum sorting gates below conveyor belt
      const gap = Math.max(12, Math.min(26, this.viewW * 0.02));
      const totalW = Math.min(1080, this.viewW - marginX * 2);
      const binW = (totalW - gap * 2) / 3;
      const binTop = this.beltY + this.beltHeight / 2 + (compact ? 26 : 44);
      const binH = Math.min(150, Math.max(88, this.viewH - binTop - bottomSafe));
      const startX = (this.viewW - totalW) / 2;

      this.bins.forEach((b, idx) => {
        b.w = binW;
        b.h = binH;
        b.x = startX + binW / 2 + idx * (binW + gap);
        b.y = binTop + binH / 2;
        this.applyBinLayout(b, false);
      });
    }

    // 5. Reposition existing specimens cleanly onto resized belt
    for (const s of this.specimens) {
      if (!s.dragging && !s.resolving) {
        s.container.setPosition(this.beltTToX(s.beltT), this.beltY);
      }
      s.sprite.setScale(this.specimenScale);
      const haloR = (512 * this.specimenScale) * 0.42;
      s.halo.setRadius(haloR);
      s.selectRing.setRadius(haloR + 6);
      const labelY = haloR + 14;
      s.labelText.setPosition(0, labelY);
      s.sensorText.setPosition(0, -haloR - 14);
      this.redrawSpecimenLabelBg(s);
    }
  }

  private applyBinLayout(b: BinView, stackedPortrait: boolean): void {
    b.container.setPosition(b.x, b.y);
    b.hitZone.setSize(b.w, b.h);

    const compact = b.h < 92 || b.w < 210;
    const titleSize = stackedPortrait ? 18 : compact ? 15 : 20;
    const subSize = stackedPortrait ? 13 : compact ? 11.5 : 13.5;

    b.titleText
      .setFontSize(`${titleSize}px`)
      .setWordWrapWidth(b.w - 28)
      .setText(b.w < 190 ? b.config.shortTitle : b.config.title)
      .setPosition(0, stackedPortrait ? -12 : -15);

    b.subText
      .setFontSize(`${subSize}px`)
      .setWordWrapWidth(b.w - 24)
      .setPosition(0, stackedPortrait ? 14 : 20);

    b.keyBadge
      .setVisible(!this.isCoarsePointer && !stackedPortrait)
      .setPosition(b.w / 2 - 10, -b.h / 2 + 10);

    this.redrawBin(b);
  }

  private redrawBin(b: BinView): void {
    const hw = b.w / 2;
    const hh = b.h / 2;
    const radius = 18;

    b.glow.clear();
    if (b.highlighted) {
      b.glow.lineStyle(6, b.config.colorNum, 0.45);
      b.glow.strokeRoundedRect(-hw - 3, -hh - 3, b.w + 6, b.h + 6, radius + 3);
    }

    b.bg.clear();
    b.bg.fillStyle(b.config.darkBgNum, b.highlighted ? 0.96 : 0.88);
    b.bg.fillRoundedRect(-hw, -hh, b.w, b.h, radius);

    // Top accent brass/color bar
    b.bg.fillStyle(b.config.colorNum, b.highlighted ? 0.95 : 0.72);
    b.bg.fillRoundedRect(-hw + 14, -hh + 6, b.w - 28, 5, 3);

    // Outer brass/color frame
    b.bg.lineStyle(b.highlighted ? 3.5 : 2.2, b.config.colorNum, b.highlighted ? 1 : 0.8);
    b.bg.strokeRoundedRect(-hw, -hh, b.w, b.h, radius);
  }

  private drawBeltBase(): void {
    const g = this.beltGraphics;
    g.clear();

    const left = this.beltLeftX;
    const width = this.beltRightX - this.beltLeftX;
    const top = this.beltY - this.beltHeight / 2;

    // Outer brass rail shadow
    g.fillStyle(0x090d22, 0.85);
    g.fillRoundedRect(left - 4, top - 6, width + 8, this.beltHeight + 12, 20);

    // Track bed
    g.fillStyle(0x162047, 0.92);
    g.fillRoundedRect(left, top, width, this.beltHeight, 16);

    // Brass guide rails top and bottom
    g.lineStyle(3, 0xd9a84e, 0.9);
    g.strokeRoundedRect(left, top, width, this.beltHeight, 16);

    g.lineStyle(1.5, 0xf5c869, 0.35);
    g.beginPath();
    g.moveTo(left + 16, this.beltY);
    g.lineTo(left + width - 16, this.beltY);
    g.strokePath();
  }

  private drawBeltChevrons(): void {
    const g = this.beltChevronGraphics;
    g.clear();

    const spacing = 46;
    const left = this.beltLeftX + 18;
    const right = this.beltRightX - 18;
    const halfH = this.beltHeight * 0.28;
    const offset = this.beltScrollOffset % spacing;

    g.lineStyle(2.5, 0x3cd6c8, 0.24);
    for (let x = left + offset; x < right; x += spacing) {
      g.beginPath();
      g.moveTo(x - 8, this.beltY - halfH);
      g.lineTo(x + 6, this.beltY);
      g.lineTo(x - 8, this.beltY + halfH);
      g.strokePath();
    }
  }

  private drawTutorialGuideArrow(): void {
    const g = this.guideArrowGraphics;
    g.clear();
    if (this.screen !== 'playing' || this.tutorialStep === 0 || this.isSimPaused()) return;
    if (this.specimens.length === 0) return;

    const spec = this.specimens[0];
    if (spec.dragging || spec.resolving) return;

    const targetBin = this.bins.find((b) => b.config.id === spec.clue.correctBin);
    if (!targetBin) return;

    const sx = spec.container.x;
    const sy = spec.container.y + 38;
    const tx = targetBin.x;
    const ty = targetBin.y - targetBin.h / 2 - 6;

    const pulse = 0.55 + 0.35 * Math.sin(this.simTime * 5.2);
    g.lineStyle(3, targetBin.config.colorNum, pulse);

    // Dotted/dashed guide line from specimen to target bin
    const steps = 9;
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 0.55) / steps;
      g.beginPath();
      g.moveTo(Phaser.Math.Linear(sx, tx, t0), Phaser.Math.Linear(sy, ty, t0));
      g.lineTo(Phaser.Math.Linear(sx, tx, t1), Phaser.Math.Linear(sy, ty, t1));
      g.strokePath();
    }

    // Small arrowhead at target bin
    g.fillStyle(targetBin.config.colorNum, pulse);
    g.fillTriangle(tx, ty + 6, tx - 8, ty - 7, tx + 8, ty - 7);
  }

  private beltTToX(t: number): number {
    const pad = Math.max(46, this.beltHeight * 0.45);
    return Phaser.Math.Linear(this.beltLeftX + pad, this.beltRightX - pad, t);
  }

  // --- Public Game Lifecycle API ---

  startShift(): void {
    this.hooks.audio.unlockAndStartBgm();
    this.hooks.audio.playClick();

    this.clearSpecimens();
    this.screen = 'playing';
    this.paused = false;
    this.modalPaused = false;
    this.score = 0;
    this.streak = 0;
    this.sortedCount = 0;
    this.endlessMode = false;
    this.tutorialStep = 1;
    this.unlockedTools = [];
    this.discoveredMoons = new Set(['iapetus']);
    this.spawnTimer = 0;
    this.selectedSpecimenId = null;

    // Spawn tutorial specimen #1 (Iapetus)
    this.spawnSpecimenForMoon('iapetus', 0.16);
    this.emitHud();
  }

  continueEndless(): void {
    this.hooks.audio.playClick();
    this.endlessMode = true;
    this.screen = 'playing';
    this.modalPaused = false;
    this.spawnTimer = 0.6;
    this.emitHud();
  }

  setModalPaused(paused: boolean): void {
    this.modalPaused = paused;
    this.emitHud();
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.emitHud();
  }

  private isSimPaused(): boolean {
    return this.paused || this.modalPaused;
  }

  // --- Specimen Spawning & Interaction ---

  private spawnSpecimenForMoon(moonId: MoonId, startT = 0): SpecimenEntity {
    const variants = SPECIMEN_CLUES.filter((c) => c.moonId === moonId);
    const clue = variants[Phaser.Math.Between(0, variants.length - 1)];
    const profile = MOON_PROFILES[moonId];

    const startX = this.beltTToX(startT);
    const container = this.add.container(startX, this.beltY).setDepth(20);

    const haloR = 512 * this.specimenScale * 0.42;
    const halo = this.add
      .circle(0, 0, haloR, profile.accentNum, this.unlockedTools.includes('thermal_imager') ? 0.28 : 0)
      .setStrokeStyle(
        3,
        profile.accentNum,
        this.unlockedTools.includes('thermal_imager') ? 0.9 : 0
      );

    const selectRing = this.add
      .circle(0, 0, haloR + 6, 0x000000, 0)
      .setStrokeStyle(3.5, 0xffe49c, 0);

    const sprite = this.add
      .image(0, 0, profile.spriteKey)
      .setScale(this.specimenScale)
      .setInteractive({ useHandCursor: true });

    const labelBg = this.add.graphics();
    const labelText = this.add
      .text(0, haloR + 14, clue.shortLabel, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12.5px',
        color: '#fff7e6',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    const sensorText = this.add
      .text(0, -haloR - 14, this.getSensorReadout(clue), {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '11px',
        color: '#8cf5ec',
        backgroundColor: 'rgba(11, 20, 46, 0.88)',
        padding: { left: 6, right: 6, top: 2, bottom: 2 },
      })
      .setOrigin(0.5, 0.5);
    sensorText.setVisible(this.getSensorReadout(clue).length > 0);

    container.add([halo, selectRing, sprite, labelBg, labelText, sensorText]);

    const entity: SpecimenEntity = {
      id: this.nextSpecimenId++,
      clue,
      container,
      sprite,
      halo,
      selectRing,
      labelBg,
      labelText,
      sensorText,
      beltT: startT,
      dragging: false,
      resolving: false,
      spinSpeed: moonId === 'hyperion' ? 1.55 : moonId === 'iapetus' ? 0.22 : 0.08,
      wobblePhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
    };

    this.redrawSpecimenLabelBg(entity);

    sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.isSimPaused() || entity.resolving) return;
      this.hooks.audio.unlockAndStartBgm();
      this.hooks.audio.playPickup();
      this.selectSpecimen(entity.id);
      entity.dragging = true;
      this.activeDragSpecimen = entity;
      entity.container.setDepth(35);
      this.tweens.add({
        targets: entity.container,
        scaleX: 1.12,
        scaleY: 1.12,
        duration: 110,
        ease: 'Back.easeOut',
      });
      entity.container.setPosition(pointer.x, pointer.y);
      this.updateBinHighlights(pointer.x, pointer.y);
    });

    // Subtle pop-in animation
    container.setScale(0.4);
    this.tweens.add({
      targets: container,
      scaleX: 1,
      scaleY: 1,
      duration: 240,
      ease: 'Back.easeOut',
    });

    this.specimens.push(entity);
    this.hooks.audio.playTick();

    // Auto-select first specimen if none selected
    if (this.selectedSpecimenId === null) {
      this.selectSpecimen(entity.id);
    }

    return entity;
  }

  private getSensorReadout(clue: SpecimenClue): string {
    if (this.unlockedTools.includes('thermal_imager')) return clue.thermalReadout;
    if (this.unlockedTools.includes('tidal_sensor')) return clue.tidalReadout;
    if (this.unlockedTools.includes('spectroscopy')) return clue.spectroReadout;
    return '';
  }

  private refreshSpecimenSensors(): void {
    const hasThermal = this.unlockedTools.includes('thermal_imager');
    for (const s of this.specimens) {
      const readout = this.getSensorReadout(s.clue);
      s.sensorText.setText(readout).setVisible(readout.length > 0);
      const profile = MOON_PROFILES[s.clue.moonId];
      s.halo.setFillStyle(profile.accentNum, hasThermal ? 0.28 : 0);
      s.halo.setStrokeStyle(3, profile.accentNum, hasThermal ? 0.9 : 0);
    }
  }

  private redrawSpecimenLabelBg(s: SpecimenEntity): void {
    const padX = 8;
    const padY = 4;
    const w = Math.max(82, s.labelText.width + padX * 2);
    const h = s.labelText.height + padY * 2;
    s.labelBg.clear();
    s.labelBg.fillStyle(0x0d1433, 0.9);
    s.labelBg.fillRoundedRect(-w / 2, s.labelText.y - h / 2, w, h, 8);
    s.labelBg.lineStyle(1.5, 0xd9a84e, 0.78);
    s.labelBg.strokeRoundedRect(-w / 2, s.labelText.y - h / 2, w, h, 8);
  }

  private selectSpecimen(id: number | null): void {
    this.selectedSpecimenId = id;
    for (const s of this.specimens) {
      const selected = s.id === id;
      s.selectRing.setStrokeStyle(3.5, 0xffe49c, selected ? 0.95 : 0);
    }
  }

  private updateBinHighlights(px: number, py: number): void {
    for (const b of this.bins) {
      const inside =
        px >= b.x - b.w / 2 &&
        px <= b.x + b.w / 2 &&
        py >= b.y - b.h / 2 &&
        py <= b.y + b.h / 2;
      if (b.highlighted !== inside) {
        b.highlighted = inside;
        this.redrawBin(b);
      }
    }
  }

  private clearBinHighlights(): void {
    for (const b of this.bins) {
      if (b.highlighted) {
        b.highlighted = false;
        this.redrawBin(b);
      }
    }
  }

  private finishSpecimenDrag(spec: SpecimenEntity, px: number, py: number): void {
    spec.dragging = false;
    spec.container.setDepth(20);
    this.clearBinHighlights();

    const targetBin = this.bins.find(
      (b) =>
        px >= b.x - b.w / 2 - 12 &&
        px <= b.x + b.w / 2 + 12 &&
        py >= b.y - b.h / 2 - 12 &&
        py <= b.y + b.h / 2 + 12
    );

    if (targetBin) {
      this.evaluateSort(spec, targetBin.config.id);
    } else {
      // Dropped outside a bin -> gently snap back to belt (keeps specimen selected for tap-to-sort!)
      this.tweens.add({
        targets: spec.container,
        x: this.beltTToX(spec.beltT),
        y: this.beltY,
        scaleX: 1,
        scaleY: 1,
        duration: 180,
        ease: 'Quad.easeOut',
      });
    }
  }

  sortSelectedOrFrontTo(binId: BinId): boolean {
    if (this.screen !== 'playing' || this.isSimPaused()) return false;
    const active = this.specimens.filter((s) => !s.resolving && !s.dragging);
    if (active.length === 0) return false;

    let target = active.find((s) => s.id === this.selectedSpecimenId);
    if (!target) {
      // Pick front-most specimen on conveyor
      target = active.reduce((best, cur) => (cur.beltT > best.beltT ? cur : best), active[0]);
    }
    this.evaluateSort(target, binId);
    return true;
  }

  sortFrontTo(binId: BinId): boolean {
    return this.sortSelectedOrFrontTo(binId);
  }

  private evaluateSort(spec: SpecimenEntity, chosenBinId: BinId): void {
    if (spec.resolving) return;
    spec.resolving = true;
    const binView = this.bins.find((b) => b.config.id === chosenBinId);
    if (!binView) {
      spec.resolving = false;
      return;
    }

    if (spec.clue.correctBin === chosenBinId) {
      // CORRECT DIAGNOSIS!
      this.streak += 1;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      const mult = this.getMultiplier();
      const gained = 100 * mult;
      const prevRank = getRankForScore(this.score).title;
      this.score += gained;
      if (this.score > this.highScore) this.highScore = this.score;
      this.sortedCount += 1;
      const nextRank = getRankForScore(this.score).title;

      if (nextRank !== prevRank) {
        this.hooks.audio.playLevelUp();
      } else {
        this.hooks.audio.playCorrect(this.streak);
      }

      if (navigator.vibrate) {
        try {
          navigator.vibrate(14);
        } catch {
          // ignore
        }
      }

      // Glide into bin & burst stars
      this.tweens.add({
        targets: spec.container,
        x: binView.x,
        y: binView.y,
        scaleX: 0.35,
        scaleY: 0.35,
        alpha: 0,
        duration: 240,
        ease: 'Back.easeIn',
        onComplete: () => {
          this.removeSpecimen(spec);
          this.spawnSuccessBurst(binView.x, binView.y, binView.config.colorNum);
          this.spawnFloatingText(
            binView.x,
            binView.y - 26,
            `+${gained}${mult > 1 ? ` (${mult}x!)` : ''}`,
            binView.config.colorHex
          );
          if (nextRank !== prevRank) {
            this.spawnFloatingText(this.viewW / 2, this.beltY - 56, `RANK UP: ${nextRank}!`, '#f5c869');
          }
          this.onAfterCorrectSort();
        },
      });
    } else {
      // GENTLE REWIND — No Penalty!
      this.streak = 0;
      this.hooks.audio.playRewind();
      this.hooks.onShowRewindHint(spec.clue.moonId);
      this.emitHud();

      // Rewind specimen smoothly back toward intake of conveyor belt
      const rewindT = Math.max(0.08, spec.beltT - 0.32);
      spec.beltT = rewindT;
      this.spawnFloatingText(binView.x, binView.y - 22, 'Gentle Rewind ↺', '#f5c869');

      this.tweens.add({
        targets: spec.container,
        x: this.beltTToX(rewindT),
        y: this.beltY,
        scaleX: 1,
        scaleY: 1,
        angle: -360,
        duration: 420,
        ease: 'Cubic.easeInOut',
        onComplete: () => {
          spec.container.setAngle(0);
          spec.resolving = false;
          this.selectSpecimen(spec.id);
        },
      });
    }
  }

  private onAfterCorrectSort(): void {
    // Save checkpoint
    this.hooks.onCheckpointSave(
      this.score,
      this.bestStreak,
      1,
      Array.from(this.discoveredMoons)
    );

    // Handle tutorial progression
    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.discoveredMoons.add('mimas');
      this.spawnSpecimenForMoon('mimas', 0.14);
      this.modalPaused = true;
      this.hooks.onShowMoonDiscovery('mimas');
      this.emitHud();
      return;
    }

    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this.discoveredMoons.add('hyperion');
      this.spawnSpecimenForMoon('hyperion', 0.14);
      this.modalPaused = true;
      this.hooks.onShowMoonDiscovery('hyperion');
      this.emitHud();
      return;
    }

    if (this.tutorialStep === 3) {
      this.tutorialStep = 0;
      this.spawnTimer = 0.4;
    }

    // Check real-world Detective Tool unlocks
    for (const tool of DETECTIVE_TOOLS) {
      if (this.sortedCount >= tool.unlockSorts && !this.unlockedTools.includes(tool.id)) {
        this.unlockedTools.push(tool.id);
        this.hooks.audio.playScan();
        this.refreshSpecimenSensors();
        this.modalPaused = true;
        this.hooks.onShowToolUnlock(tool);
        this.emitHud();
        return;
      }
    }

    // Check Shift Complete milestone
    if (!this.endlessMode && this.sortedCount >= this.shiftGoal) {
      this.screen = 'gameover';
      this.hooks.audio.playLevelUp();
      this.emitHud();
      this.hooks.onShiftComplete(this.buildHudSnapshot());
      return;
    }

    // Keep conveyor lively if empty
    if (this.specimens.length === 0) {
      this.spawnTimer = Math.min(this.spawnTimer, 0.35);
    }

    this.emitHud();
  }

  private removeSpecimen(spec: SpecimenEntity): void {
    const idx = this.specimens.indexOf(spec);
    if (idx !== -1) this.specimens.splice(idx, 1);
    spec.container.destroy(true);

    if (this.selectedSpecimenId === spec.id) {
      const next = this.specimens[0];
      this.selectSpecimen(next ? next.id : null);
    }
  }

  private clearSpecimens(): void {
    for (const s of this.specimens) {
      s.container.destroy(true);
    }
    this.specimens = [];
    this.selectedSpecimenId = null;
    this.activeDragSpecimen = null;
  }

  private spawnSuccessBurst(x: number, y: number, color: number): void {
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12 + Phaser.Math.FloatBetween(-0.18, 0.18);
      const dist = Phaser.Math.FloatBetween(32, 74);
      const star = this.add.circle(x, y, Phaser.Math.FloatBetween(3, 5.5), color, 1).setDepth(32);
      this.tweens.add({
        targets: star,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scaleX: 0.2,
        scaleY: 0.2,
        duration: 420,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, message: string, colorHex: string): void {
    const txt = this.add
      .text(x, y, message, {
        fontFamily: 'LilitaOne, Georgia, serif',
        fontSize: '22px',
        color: colorHex,
        stroke: '#0b1028',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(36);

    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 820,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  // --- Update & Deterministic Simulation ---

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  stepSimulation(dt: number): void {
    this.simTime += dt;

    // Twinkle background stars even on title screen
    for (const st of this.stars) {
      st.dot.setAlpha(st.baseAlpha * (0.6 + 0.4 * Math.sin(this.simTime * st.speed + st.phase)));
    }

    // Gentle bob on decorative Saturn globe
    if (this.saturnBadge) {
      this.saturnBadge.setAngle(Math.sin(this.simTime * 0.9) * 4);
    }

    // Scroll conveyor chevrons smoothly
    const activeBelt = this.screen === 'playing' && !this.isSimPaused();
    const beltSpeedPx = activeBelt ? 46 + Math.min(34, this.sortedCount * 2.2) : 14;
    this.beltScrollOffset += beltSpeedPx * dt;
    this.drawBeltChevrons();

    if (!activeBelt) {
      this.guideArrowGraphics.clear();
      return;
    }

    // Move specimens along conveyor belt
    const baseBeltRate = this.tutorialStep > 0 ? 0.045 : 0.075 + Math.min(0.045, this.sortedCount * 0.0028);
    for (const s of this.specimens) {
      if (s.dragging || s.resolving) continue;

      // Unique planetary physics animation on each moon portrait!
      if (s.clue.moonId === 'hyperion') {
        // Chaotic irregular spin-orbit tumble
        s.sprite.rotation += (s.spinSpeed + Math.sin(this.simTime * 3.1 + s.wobblePhase) * 1.1) * dt;
      } else if (s.clue.moonId === 'mimas') {
        // Subtle ocean-slosh libration wobble
        s.sprite.rotation = Math.sin(this.simTime * 2.8 + s.wobblePhase) * 0.14;
      } else {
        // Slow steady tidally locked rotation
        s.sprite.rotation += s.spinSpeed * dt;
      }

      // Advance along conveyor
      s.beltT += baseBeltRate * dt;
      if (s.beltT >= 0.96) {
        // Gentle belt-end safety loop (no penalty!)
        s.beltT = 0.04;
        this.hooks.audio.playRewind();
        this.spawnFloatingText(this.beltRightX - 60, this.beltY - 36, 'Belt Loop ↺', '#58d5ff');
      }
      s.container.setPosition(this.beltTToX(s.beltT), this.beltY);
    }

    // Spawn incoming specimens after tutorial completes
    if (this.tutorialStep === 0) {
      this.spawnTimer -= dt;
      const maxOnBelt = this.isPortrait ? 2 : 3;
      const leftmostT = this.specimens.reduce((min, s) => (s.dragging ? min : Math.min(min, s.beltT)), 1);

      if (this.spawnTimer <= 0 && this.specimens.length < maxOnBelt && leftmostT > 0.24) {
        const pool: MoonId[] = ['iapetus', 'mimas', 'hyperion'];
        const filtered = pool.filter((m) => m !== this.lastMoonSpawned);
        const nextMoon = filtered[Phaser.Math.Between(0, filtered.length - 1)];
        this.lastMoonSpawned = nextMoon;
        this.spawnSpecimenForMoon(nextMoon, 0.02);
        this.spawnTimer = Math.max(1.8, 3.1 - this.sortedCount * 0.06);
      }
    }

    this.drawTutorialGuideArrow();
  }

  getMultiplier(): number {
    return Math.min(5, 1 + Math.floor(this.streak / 2));
  }

  buildHudSnapshot(): HudSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      streak: this.streak,
      bestStreak: this.bestStreak,
      multiplier: this.getMultiplier(),
      sortedCount: this.sortedCount,
      shiftGoal: this.shiftGoal,
      endlessMode: this.endlessMode,
      rankTitle: getRankForScore(this.score).title,
      unlockedTools: [...this.unlockedTools],
      tutorialStep: this.tutorialStep,
      muted: this.hooks.audio.isMuted(),
      isCoarsePointer: this.isCoarsePointer,
      paused: this.isSimPaused(),
    };
  }

  emitHud(): void {
    this.hooks.onHudUpdate(this.buildHudSnapshot());
  }

  getDebugState() {
    return {
      screen: this.screen,
      score: this.score,
      lives: 3, // Friendly museum mode (gentle rewind, never loses lives)
      streak: this.streak,
      multiplier: this.getMultiplier(),
      sortedCount: this.sortedCount,
      tutorialStep: this.tutorialStep,
      activeSpecimens: this.specimens.length,
      unlockedTools: [...this.unlockedTools],
      player: {
        x: Math.round(this.viewW / 2),
        y: Math.round(this.beltY),
        rank: getRankForScore(this.score).title,
      },
    };
  }
}
