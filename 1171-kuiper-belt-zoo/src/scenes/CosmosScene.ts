import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { SPECIMENS } from '../data/specimens';
import { MiniLabType, Specimen } from '../types';
import { sound } from '../audio';

export type SceneMode = 'title' | 'scanner' | 'haumea_spin' | 'sedna_orbit';

interface DebrisDot {
  angle: number;
  speed: number;
  radiusOffset: number;
  size: number;
  color: number;
}

interface ConfettiPiece {
  gfx: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
}

interface SednaWaypoint {
  angle: number;
  x: number;
  y: number;
  hit: boolean;
}

export class CosmosScene extends Phaser.Scene {
  public bus!: EventEmitter;

  private mode: SceneMode = 'title';
  private simTime = 0;

  // Background & starfield
  private bgImage!: Phaser.GameObjects.Image;
  private stars: { obj: Phaser.GameObjects.Arc; baseAlpha: number; phase: number; speed: number }[] = [];

  // Title mode live solar system
  private titleGroup!: Phaser.GameObjects.Container;
  private titleOrbitGfx!: Phaser.GameObjects.Graphics;
  private titlePlanets: { sprite: Phaser.GameObjects.Image; rx: number; ry: number; offsetX: number; speed: number; angle: number }[] = [];

  // Scanner mode objects
  private scannerGroup!: Phaser.GameObjects.Container;
  private scannerGfx!: Phaser.GameObjects.Graphics;
  private specimenSprite!: Phaser.GameObjects.Image;
  private hostMiniSprite!: Phaser.GameObjects.Image;
  private activeSpecimen: Specimen | null = null;
  private debrisDots: DebrisDot[] = [];
  private scanSlideOffset = 0;
  private shakeTimer = 0;

  // Stamp overlay (in-canvas glowing scientific stamp)
  private stampContainer!: Phaser.GameObjects.Container;
  private stampBg!: Phaser.GameObjects.Graphics;
  private stampText!: Phaser.GameObjects.Text;
  private stampTimer = 0;

  // Haumea Spin Lab objects
  private haumeaGroup!: Phaser.GameObjects.Container;
  private haumeaRingBack!: Phaser.GameObjects.Graphics;
  private haumeaRingFront!: Phaser.GameObjects.Graphics;
  private haumeaSprite!: Phaser.GameObjects.Image;
  private haumeaMoonsGfx!: Phaser.GameObjects.Graphics;
  private haumeaLabel!: Phaser.GameObjects.Text;
  private haumeaProgress = 0; // 0 -> 1 (24.0h -> 3.9h)
  private haumeaAngle = 0;
  private haumeaCompleted = false;
  private dragSpinActive = false;
  private lastPointerX = 0;

  // Sedna Orbit Mapper objects
  private sednaGroup!: Phaser.GameObjects.Container;
  private sednaGfx!: Phaser.GameObjects.Graphics;
  private sednaSprite!: Phaser.GameObjects.Image;
  private sednaSunLabel!: Phaser.GameObjects.Text;
  private sednaAphelionLabel!: Phaser.GameObjects.Text;
  private sednaWaypoints: SednaWaypoint[] = [];
  private sednaNextIdx = 0;
  private sednaCompleted = false;
  private sednaOrbitAngle = 0;
  private sednaEllipse = { cx: 0, cy: 0, rx: 180, ry: 80, focusX: 0, focusY: 0 };

  // Cosmic confetti
  private confetti: ConfettiPiece[] = [];

  // Stage geometry cache
  private stageX = 400;
  private stageY = 360;
  private stageRadius = 150;

  constructor() {
    super({ key: 'CosmosScene' });
  }

  public init(data: { bus?: EventEmitter }): void {
    this.bus = data?.bus ?? new EventEmitter();
    this.mode = 'title';
    this.simTime = 0;
    this.stars = [];
    this.titlePlanets = [];
    this.debrisDots = [];
    this.confetti = [];
    this.activeSpecimen = null;
    this.haumeaProgress = 0;
    this.haumeaCompleted = false;
    this.sednaWaypoints = [];
    this.sednaNextIdx = 0;
    this.sednaCompleted = false;
    this.stampTimer = 0;
    this.shakeTimer = 0;
  }

  public preload(): void {
    this.load.image('cosmos_bg', 'assets/backgrounds/cosmos_bg.png');
    for (const sp of SPECIMENS) {
      this.load.image(sp.spriteKey, `assets/sprites/${sp.spriteKey}.png`);
    }
  }

  public create(): void {
    this.createProceduralTextures();

    // 1. Deep cosmos backdrop
    this.bgImage = this.add.image(0, 0, 'cosmos_bg').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Twinkling parallax starfield
    const rng = this.makeRng(1171);
    for (let i = 0; i < 65; i++) {
      const sx = rng() * this.scale.width;
      const sy = rng() * this.scale.height;
      const r = 0.8 + rng() * 1.8;
      const colors = [0xffffff, 0xbae6fd, 0xfef08a, 0xc4b5fd];
      const col = colors[Math.floor(rng() * colors.length)];
      const star = this.add.circle(sx, sy, r, col, 0.5).setDepth(1);
      this.stars.push({
        obj: star,
        baseAlpha: 0.28 + rng() * 0.55,
        phase: rng() * Math.PI * 2,
        speed: 0.9 + rng() * 2.1
      });
    }

    // 3. Title Live Outer Solar System
    this.titleGroup = this.add.container(0, 0).setDepth(3);
    this.titleOrbitGfx = this.add.graphics();
    this.titleGroup.add(this.titleOrbitGfx);

    const orbitSpecs = [
      { key: 'neptune', rx: 115, ry: 72, offsetX: 0, speed: 0.32, scale: 0.12, angle: 0.8 },
      { key: 'pluto', rx: 165, ry: 105, offsetX: 18, speed: 0.22, scale: 0.1, angle: 2.3 },
      { key: 'haumea', rx: 210, ry: 132, offsetX: -12, speed: 0.18, scale: 0.095, angle: 4.1 },
      { key: 'makemake', rx: 255, ry: 160, offsetX: 10, speed: 0.15, scale: 0.095, angle: 5.2 },
      { key: 'eris', rx: 310, ry: 190, offsetX: -28, speed: 0.11, scale: 0.105, angle: 1.5 },
      { key: 'sedna', rx: 390, ry: 195, offsetX: 130, speed: 0.075, scale: 0.1, angle: 0.25 }
    ];
    for (const o of orbitSpecs) {
      const sprite = this.add.image(0, 0, o.key).setOrigin(0.5, 0.5).setScale(o.scale);
      this.titleGroup.add(sprite);
      this.titlePlanets.push({
        sprite,
        rx: o.rx,
        ry: o.ry,
        offsetX: o.offsetX,
        speed: o.speed,
        angle: o.angle
      });
    }

    // 4. Scanner Stage Container
    this.scannerGroup = this.add.container(0, 0).setDepth(5).setVisible(false);
    this.scannerGfx = this.add.graphics();
    this.hostMiniSprite = this.add.image(0, 0, 'pluto').setOrigin(0.5, 0.5).setVisible(false).setAlpha(0.85);
    this.specimenSprite = this.add.image(0, 0, 'pluto').setOrigin(0.5, 0.5);
    this.scannerGroup.add([this.scannerGfx, this.hostMiniSprite, this.specimenSprite]);

    // 5. Glowing Scientific Stamp Overlay
    this.stampContainer = this.add.container(0, 0).setDepth(15).setVisible(false);
    this.stampBg = this.add.graphics();
    this.stampText = this.add
      .text(0, 0, 'DWARF PLANET VERIFIED', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#fde68a',
        align: 'center'
      })
      .setOrigin(0.5, 0.5);
    this.stampContainer.add([this.stampBg, this.stampText]);

    // 6. Haumea Spin Lab Container
    this.haumeaGroup = this.add.container(0, 0).setDepth(6).setVisible(false);
    this.haumeaRingBack = this.add.graphics();
    this.haumeaSprite = this.add.image(0, 0, 'haumea').setOrigin(0.5, 0.5);
    this.haumeaRingFront = this.add.graphics();
    this.haumeaMoonsGfx = this.add.graphics();
    this.haumeaLabel = this.add
      .text(0, 0, 'DRAG OR TAP TO SPIN HAUMEA', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        color: '#67e8f9',
        align: 'center'
      })
      .setOrigin(0.5, 0.5);
    this.haumeaGroup.add([this.haumeaRingBack, this.haumeaSprite, this.haumeaRingFront, this.haumeaMoonsGfx, this.haumeaLabel]);

    // 7. Sedna Orbit Mapper Container
    this.sednaGroup = this.add.container(0, 0).setDepth(6).setVisible(false);
    this.sednaGfx = this.add.graphics();
    this.sednaSprite = this.add.image(0, 0, 'sedna').setOrigin(0.5, 0.5).setScale(0.11);
    this.sednaSunLabel = this.add
      .text(0, 0, 'SUN & KUIPER BELT\n(30–50 AU)', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#7dd3fc',
        align: 'center'
      })
      .setOrigin(0.5, 0);
    this.sednaAphelionLabel = this.add
      .text(0, 0, 'SEDNA APHELION\n937 AU • 11,400 YRS', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        color: '#fda4af',
        align: 'center'
      })
      .setOrigin(0.5, 0);
    this.sednaGroup.add([this.sednaGfx, this.sednaSprite, this.sednaSunLabel, this.sednaAphelionLabel]);

    // Pointer interaction for Mini-Labs directly on the canvas
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);

    // Responsive layout
    this.layout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.off('pointerdown', this.handlePointerDown, this);
      this.input.off('pointermove', this.handlePointerMove, this);
      this.input.off('pointerup', this.handlePointerUp, this);
    });

    this.bus.emit('scene:ready');
  }

  private createProceduralTextures(): void {
    if (!this.textures.exists('confetti_spark')) {
      const c = this.textures.createCanvas('confetti_spark', 16, 16);
      if (c) {
        const ctx = c.getContext();
        ctx.clearRect(0, 0, 16, 16);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(8, 1);
        ctx.lineTo(10.5, 5.5);
        ctx.lineTo(15, 8);
        ctx.lineTo(10.5, 10.5);
        ctx.lineTo(8, 15);
        ctx.lineTo(5.5, 10.5);
        ctx.lineTo(1, 8);
        ctx.lineTo(5.5, 5.5);
        ctx.closePath();
        ctx.fill();
        c.refresh();
      }
    }
  }

  private makeRng(seed: number): () => number {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  public layout(w: number, h: number): void {
    if (!this.bgImage) return;

    // Cover background
    const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Determine unobstructed stage zone based on portrait vs landscape
    const isPortrait = h >= w || w < 680;
    if (this.mode === 'title') {
      this.stageX = w * 0.5;
      this.stageY = h * 0.5;
      this.stageRadius = Math.min(w, h) * 0.26;
    } else if (isPortrait) {
      this.stageX = w * 0.5;
      this.stageY = Math.max(175, h * 0.28);
      this.stageRadius = Math.min(w * 0.27, h * 0.14);
    } else {
      const panelW = w <= 820 ? Math.min(330, w * 0.48) : Math.min(405, w * 0.44);
      const availW = Math.max(240, w - panelW - 24);
      this.stageX = availW * 0.5 + 12;
      this.stageY = h * 0.53;
      this.stageRadius = Math.min(availW * 0.36, h * 0.31);
    }

    this.titleGroup.setPosition(w * 0.5, h * 0.5);
    this.scannerGroup.setPosition(this.stageX, this.stageY);
    this.stampContainer.setPosition(this.stageX, this.stageY);
    this.haumeaGroup.setPosition(this.stageX, this.stageY);
    this.sednaGroup.setPosition(this.stageX, this.stageY);

    // Scale active specimen sprite nicely to stageRadius
    const spriteScale = Math.max(0.28, Math.min(0.66, (this.stageRadius * 1.48) / 320));
    this.specimenSprite.setScale(spriteScale);
    this.hostMiniSprite.setScale(spriteScale * 0.46);

    // Recompute Sedna ellipse geometry to fit stage cleanly
    this.recomputeSednaGeometry(isPortrait);

    if (this.haumeaLabel) {
      this.haumeaLabel.setPosition(0, -this.stageRadius * 1.18);
    }
    if (this.sednaSunLabel && this.sednaAphelionLabel) {
      this.sednaSunLabel.setPosition(this.sednaEllipse.focusX, this.sednaEllipse.ry + 18);
      this.sednaAphelionLabel.setPosition(this.sednaEllipse.cx + this.sednaEllipse.rx * 0.55, this.sednaEllipse.ry + 18);
    }
  }

  private recomputeSednaGeometry(isPortrait: boolean): void {
    const rx = isPortrait ? Math.min(this.scale.width * 0.38, 165) : Math.min(this.stageRadius * 1.45, 240);
    const ry = rx * 0.44;
    // Focus (Sun) sits near left edge of the ellipse (extreme eccentricity ~0.85)
    const cx = rx * 0.14;
    const cy = 0;
    const focusX = cx - rx * 0.78;
    const focusY = cy;
    this.sednaEllipse = { cx, cy, rx, ry, focusX, focusY };

    if (this.sednaWaypoints.length === 0) {
      const angles = [Math.PI * 0.92, Math.PI * 0.58, Math.PI * 0.24, -Math.PI * 0.14, -Math.PI * 0.52, -Math.PI * 0.86];
      this.sednaWaypoints = angles.map((angle) => ({
        angle,
        x: cx + Math.cos(angle) * rx,
        y: cy + Math.sin(angle) * ry,
        hit: false
      }));
    } else {
      for (const wp of this.sednaWaypoints) {
        wp.x = cx + Math.cos(wp.angle) * rx;
        wp.y = cy + Math.sin(wp.angle) * ry;
      }
    }
  }

  // ===== PUBLIC API CALLED BY HUD CONTROLLER =====

  public setMode(mode: SceneMode): void {
    this.mode = mode;
    this.titleGroup.setVisible(mode === 'title');
    this.scannerGroup.setVisible(mode === 'scanner');
    this.haumeaGroup.setVisible(mode === 'haumea_spin');
    this.sednaGroup.setVisible(mode === 'sedna_orbit');
    if (mode !== 'scanner') {
      this.stampContainer.setVisible(false);
    }
    this.layout(this.scale.width, this.scale.height);
  }

  public showSpecimen(specimen: Specimen): void {
    this.activeSpecimen = specimen;
    this.setMode('scanner');
    this.specimenSprite.setTexture(specimen.spriteKey);
    this.specimenSprite.setRotation(0);

    // If Haumea was already spun in the lab, keep a subtle oblate shape!
    const baseScale = Math.max(0.28, Math.min(0.66, (this.stageRadius * 1.48) / 320));
    if (specimen.id === 'haumea') {
      this.specimenSprite.setScale(baseScale * 1.38, baseScale * 0.8);
    } else {
      this.specimenSprite.setScale(baseScale, baseScale);
    }

    this.hostMiniSprite.setVisible(Boolean(specimen.orbitsHostBody));
    this.scanSlideOffset = -180;
    this.stampContainer.setVisible(false);
    this.stampTimer = 0;

    // Build orbital debris dots for visual neighborhood clue
    this.debrisDots = [];
    if (specimen.hasDebrisLane) {
      const rng = this.makeRng(specimen.id.length * 97 + 13);
      for (let i = 0; i < 16; i++) {
        this.debrisDots.push({
          angle: (i / 16) * Math.PI * 2 + rng() * 0.35,
          speed: 0.28 + rng() * 0.35,
          radiusOffset: (rng() - 0.5) * 26,
          size: 2.2 + rng() * 3.2,
          color: i % 3 === 0 ? 0x94a3b8 : 0x67e8f9
        });
      }
    }
    sound.playSfx('scan');
  }

  public triggerVerifiedStamp(label: string, colorHex: string, colorInt: number): void {
    this.stampText.setText(label);
    this.stampText.setColor(colorHex);
    const padX = 24;
    const padY = 14;
    const w = Math.max(220, this.stampText.width + padX * 2);
    const h = this.stampText.height + padY * 2;

    this.stampBg.clear();
    this.stampBg.fillStyle(0x060c1a, 0.9);
    this.stampBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.stampBg.lineStyle(3, colorInt, 1);
    this.stampBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.stampBg.lineStyle(1, 0xffffff, 0.35);
    this.stampBg.strokeRoundedRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7);

    this.stampContainer
      .setPosition(this.stageX, this.stageY)
      .setVisible(true)
      .setAlpha(1)
      .setAngle(-8)
      .setScale(1.65);
    this.stampTimer = 1.45;

    this.spawnCosmicConfetti(this.stageX, this.stageY, 46);
    sound.playSfx('stamp_ok');
    sound.playSfx('confetti');
  }

  public triggerWrongFeedback(): void {
    this.shakeTimer = 0.35;
    sound.playSfx('error');
  }

  // ===== HAUMEA SPIN LAB =====

  public startHaumeaLab(): void {
    this.haumeaProgress = 0;
    this.haumeaAngle = 0;
    this.haumeaCompleted = false;
    this.setMode('haumea_spin');
    this.emitHaumeaStatus();
  }

  public boostHaumeaSpin(delta = 0.16): void {
    if (this.mode !== 'haumea_spin' || this.haumeaCompleted) return;
    this.haumeaProgress = Math.min(1, this.haumeaProgress + delta);
    sound.playSfx('spin', 0.85 + this.haumeaProgress * 0.65);
    if (this.haumeaProgress >= 1 && !this.haumeaCompleted) {
      this.haumeaCompleted = true;
      this.spawnCosmicConfetti(this.stageX, this.stageY, 52);
      sound.playSfx('stamp_ok');
      sound.playSfx('confetti');
    }
    this.emitHaumeaStatus();
  }

  private emitHaumeaStatus(): void {
    // Map progress 0..1 -> 24.0 hrs down to 3.9 hrs
    const hours = 24.0 - this.haumeaProgress * 20.1;
    this.bus.emit('lab:haumea', {
      progress: this.haumeaProgress,
      hours: Number(hours.toFixed(1)),
      completed: this.haumeaCompleted
    });
  }

  // ===== SEDNA ORBIT MAPPER =====

  public startSednaLab(): void {
    this.sednaWaypoints = [];
    this.sednaNextIdx = 0;
    this.sednaCompleted = false;
    this.sednaOrbitAngle = Math.PI * 0.92;
    this.setMode('sedna_orbit');
    this.emitSednaStatus();
  }

  public plotNextSednaWaypoint(): void {
    if (this.mode !== 'sedna_orbit' || this.sednaCompleted) return;
    if (this.sednaNextIdx < this.sednaWaypoints.length) {
      this.sednaWaypoints[this.sednaNextIdx].hit = true;
      const wp = this.sednaWaypoints[this.sednaNextIdx];
      this.sednaOrbitAngle = wp.angle;
      this.sednaNextIdx++;
      sound.playSfx('waypoint', 0.85 + (this.sednaNextIdx / this.sednaWaypoints.length) * 0.5);
      if (this.sednaNextIdx >= this.sednaWaypoints.length) {
        this.sednaCompleted = true;
        this.spawnCosmicConfetti(this.stageX + this.sednaEllipse.cx, this.stageY, 52);
        sound.playSfx('stamp_ok');
        sound.playSfx('confetti');
      }
      this.emitSednaStatus();
    }
  }

  private emitSednaStatus(): void {
    this.bus.emit('lab:sedna', {
      plotted: this.sednaNextIdx,
      total: this.sednaWaypoints.length,
      completed: this.sednaCompleted
    });
  }

  public getActiveLab(): MiniLabType {
    if (this.mode === 'haumea_spin') return 'haumea_spin';
    if (this.mode === 'sedna_orbit') return 'sedna_orbit';
    return null;
  }

  // ===== POINTER INTERACTION FOR CANVAS LABS =====

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.mode === 'haumea_spin' && !this.haumeaCompleted) {
      const dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.stageX, this.stageY);
      if (dist < this.stageRadius * 1.45) {
        this.dragSpinActive = true;
        this.lastPointerX = pointer.x;
        this.boostHaumeaSpin(0.11);
      }
    } else if (this.mode === 'sedna_orbit' && !this.sednaCompleted) {
      this.tryHitSednaWaypoint(pointer.x, pointer.y);
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.mode === 'haumea_spin' && this.dragSpinActive && !this.haumeaCompleted) {
      const dx = Math.abs(pointer.x - this.lastPointerX);
      if (dx > 12) {
        this.lastPointerX = pointer.x;
        this.boostHaumeaSpin(Math.min(0.09, dx * 0.0022));
      }
    } else if (this.mode === 'sedna_orbit' && pointer.isDown && !this.sednaCompleted) {
      this.tryHitSednaWaypoint(pointer.x, pointer.y);
    }
  }

  private handlePointerUp(): void {
    this.dragSpinActive = false;
  }

  private tryHitSednaWaypoint(px: number, py: number): void {
    if (this.sednaNextIdx >= this.sednaWaypoints.length) return;
    const wp = this.sednaWaypoints[this.sednaNextIdx];
    const wx = this.stageX + wp.x;
    const wy = this.stageY + wp.y;
    const dist = Phaser.Math.Distance.Between(px, py, wx, wy);
    if (dist < 46) {
      this.plotNextSednaWaypoint();
    }
  }

  // ===== COSMIC CONFETTI =====

  public spawnCosmicConfetti(x: number, y: number, count: number): void {
    const palette = [0x4de2ff, 0xfbbf24, 0x34d399, 0xa78bfa, 0xfb7185, 0xffffff];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 110 + Math.random() * 240;
      const img = this.add
        .image(x, y, 'confetti_spark')
        .setDepth(20)
        .setTint(palette[i % palette.length])
        .setScale(0.55 + Math.random() * 0.85);
      this.confetti.push({
        gfx: img,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        rotSpeed: (Math.random() - 0.5) * 8,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.65
      });
    }
  }

  // ===== SIMULATION UPDATE =====

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;

    // 1. Twinkle stars
    for (const s of this.stars) {
      const tw = 0.55 + 0.45 * Math.sin(this.simTime * s.speed + s.phase);
      s.obj.setAlpha(s.baseAlpha * tw);
    }

    // 2. Title orbital showcase
    if (this.mode === 'title') {
      this.updateTitleOrbits(dt);
    }

    // 3. Scanner stage
    if (this.mode === 'scanner') {
      this.updateScannerStage(dt);
    }

    // 4. Haumea Spin Lab
    if (this.mode === 'haumea_spin') {
      this.updateHaumeaLab(dt);
    }

    // 5. Sedna Orbit Mapper
    if (this.mode === 'sedna_orbit') {
      this.updateSednaLab(dt);
    }

    // 6. Stamp animation easing
    if (this.stampTimer > 0) {
      this.stampTimer = Math.max(0, this.stampTimer - dt);
      const curScale = this.stampContainer.scaleX;
      this.stampContainer.setScale(Phaser.Math.Linear(curScale, 1.0, Math.min(1, dt * 14)));
      if (this.stampTimer < 0.25) {
        this.stampContainer.setAlpha(this.stampTimer / 0.25);
      }
      if (this.stampTimer === 0) {
        this.stampContainer.setVisible(false);
      }
    }

    // 7. Cosmic confetti physics
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const p = this.confetti[i];
      p.life += dt;
      p.vx *= 1 - dt * 1.4;
      p.vy += 240 * dt;
      p.gfx.x += p.vx * dt;
      p.gfx.y += p.vy * dt;
      p.gfx.rotation += p.rotSpeed * dt;
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      p.gfx.setAlpha(alpha);
      if (p.life >= p.maxLife) {
        p.gfx.destroy();
        this.confetti.splice(i, 1);
      }
    }
  }

  private updateTitleOrbits(dt: number): void {
    const scaleFactor = Math.min(this.scale.width / 1000, this.scale.height / 640);
    const g = this.titleOrbitGfx;
    g.clear();

    // Soft glowing Sun at center
    g.fillStyle(0xfef08a, 0.16);
    g.fillCircle(0, 0, 26 * scaleFactor);
    g.fillStyle(0xfbbf24, 0.85);
    g.fillCircle(0, 0, 11 * scaleFactor);

    for (const p of this.titlePlanets) {
      p.angle += p.speed * dt;
      const rx = p.rx * scaleFactor;
      const ry = p.ry * scaleFactor;
      const ox = p.offsetX * scaleFactor;

      g.lineStyle(1.2, p.sprite.texture.key === 'sedna' ? 0xfb7185 : 0x4de2ff, 0.26);
      g.strokeEllipse(ox, 0, rx * 2, ry * 2);

      const x = ox + Math.cos(p.angle) * rx;
      const y = Math.sin(p.angle) * ry;
      p.sprite.setPosition(x, y);
    }
  }

  private updateScannerStage(dt: number): void {
    // Smooth conveyor slide-in
    if (Math.abs(this.scanSlideOffset) > 0.5) {
      this.scanSlideOffset = Phaser.Math.Linear(this.scanSlideOffset, 0, Math.min(1, dt * 10));
    } else {
      this.scanSlideOffset = 0;
    }

    let shakeX = 0;
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      shakeX = Math.sin(this.shakeTimer * 52) * 9 * (this.shakeTimer / 0.35);
    }

    this.specimenSprite.setPosition(this.scanSlideOffset + shakeX, Math.sin(this.simTime * 1.8) * 4);
    this.specimenSprite.rotation += dt * 0.08;

    const g = this.scannerGfx;
    g.clear();

    const r = this.stageRadius;
    const accent = this.shakeTimer > 0 ? 0xfb7185 : this.activeSpecimen?.accentColor ?? 0x4de2ff;

    // Outer telemetry ring
    g.lineStyle(1.5, accent, 0.35);
    g.strokeCircle(0, 0, r * 1.12);

    // Rotating dashed scanner arc
    const arcStart = this.simTime * 0.55;
    g.lineStyle(2.5, accent, 0.72);
    g.beginPath();
    g.arc(0, 0, r * 1.0, arcStart, arcStart + 1.1);
    g.strokePath();

    g.beginPath();
    g.arc(0, 0, r * 1.0, arcStart + Math.PI, arcStart + Math.PI + 1.1);
    g.strokePath();

    // Inner subtle orbital lane ellipse
    g.lineStyle(1.2, 0x94a3b8, 0.25);
    g.strokeEllipse(0, 0, r * 2.55, r * 1.05);

    // Visual neighborhood clue: debris belt vs clear lane vs host moon orbit
    if (this.activeSpecimen?.hasDebrisLane) {
      for (const d of this.debrisDots) {
        d.angle += d.speed * dt;
        const dx = Math.cos(d.angle) * (r * 1.24 + d.radiusOffset);
        const dy = Math.sin(d.angle) * (r * 0.52 + d.radiusOffset * 0.38);
        g.fillStyle(d.color, 0.72);
        g.fillCircle(dx, dy, d.size);
      }
    } else if (this.activeSpecimen?.orbitsHostBody) {
      // Show Charon orbiting Pluto barycenter!
      const bx = -r * 0.95;
      const by = -r * 0.42;
      this.hostMiniSprite.setPosition(bx, by);
      g.lineStyle(1.5, 0x34d399, 0.55);
      g.lineBetween(bx, by, this.specimenSprite.x, this.specimenSprite.y);
      g.strokeCircle(bx, by, r * 1.06);
    } else if (this.activeSpecimen?.criteria.clearedOrbit) {
      // Crisp clear glowing orbit halo for Neptune!
      g.lineStyle(2, 0x38bdf8, 0.55);
      g.strokeEllipse(0, 0, r * 2.55, r * 1.05);
    }
  }

  private updateHaumeaLab(dt: number): void {
    const p = this.haumeaProgress;
    // Slight gentle decay if not yet complete so player feels momentum, but never below 0
    if (!this.haumeaCompleted && !this.dragSpinActive && p > 0) {
      this.haumeaProgress = Math.max(0, this.haumeaProgress - dt * 0.045);
      this.emitHaumeaStatus();
    }

    const spinRate = 0.6 + p * 8.5;
    this.haumeaAngle += spinRate * dt;

    const baseScale = Math.max(0.32, Math.min(0.68, (this.stageRadius * 1.45) / 320));
    const stretchX = 1.0 + p * 0.58;
    const squashY = 1.0 - p * 0.27;

    this.haumeaSprite.setScale(baseScale * stretchX, baseScale * squashY);
    this.haumeaSprite.setRotation(Math.sin(this.haumeaAngle * 0.25) * 0.08);
    // Subtle shimmer of surface spin
    this.haumeaSprite.setFlipX(Math.cos(this.haumeaAngle) < 0);

    // Draw Haumea's faint icy ring (back half behind planet, front half in front!)
    this.haumeaRingBack.clear();
    this.haumeaRingFront.clear();
    this.haumeaMoonsGfx.clear();

    const ringAlpha = Phaser.Math.Clamp((p - 0.45) / 0.55, 0, 0.92);
    const rx = this.stageRadius * (1.28 + p * 0.24);
    const ry = this.stageRadius * 0.34;

    if (ringAlpha > 0.02) {
      this.haumeaRingBack.lineStyle(5, 0x67e8f9, ringAlpha * 0.55);
      this.haumeaRingBack.beginPath();
      this.haumeaRingBack.arc(0, 0, rx, Math.PI, Math.PI * 2, false);
      this.haumeaRingBack.strokePath();
      this.haumeaRingBack.setScale(1, ry / rx);

      this.haumeaRingFront.lineStyle(5, 0xbae6fd, ringAlpha * 0.88);
      this.haumeaRingFront.beginPath();
      this.haumeaRingFront.arc(0, 0, rx, 0, Math.PI, false);
      this.haumeaRingFront.strokePath();
      this.haumeaRingFront.setScale(1, ry / rx);

      // Orbiting moons Hiʻiaka & Namaka
      const m1a = this.simTime * 1.4;
      const m2a = this.simTime * 2.3 + 2.1;
      this.haumeaMoonsGfx.fillStyle(0xe0f2fe, ringAlpha);
      this.haumeaMoonsGfx.fillCircle(Math.cos(m1a) * rx * 1.18, Math.sin(m1a) * ry * 1.25, 5);
      this.haumeaMoonsGfx.fillStyle(0xfef08a, ringAlpha * 0.9);
      this.haumeaMoonsGfx.fillCircle(Math.cos(m2a) * rx * 0.92, Math.sin(m2a) * ry * 0.92, 3.5);
    }

    // Spin guide ring
    this.haumeaMoonsGfx.lineStyle(1.5, 0xfbbf24, 0.35 + p * 0.4);
    this.haumeaMoonsGfx.strokeCircle(0, 0, this.stageRadius * 1.05);

    this.haumeaLabel.setText(
      this.haumeaCompleted
        ? '3.9h JACOBI ELLIPSOID • RING & MOONS REVEALED'
        : p > 0.5
        ? 'RING EMERGING — KEEP SPINNING!'
        : 'DRAG OR TAP TO SPIN HAUMEA'
    );
    this.haumeaLabel.setColor(this.haumeaCompleted ? '#34d399' : '#67e8f9');
  }

  private updateSednaLab(dt: number): void {
    const { cx, cy, rx, ry, focusX, focusY } = this.sednaEllipse;
    const g = this.sednaGfx;
    g.clear();

    // 1. Sun at focus
    g.fillStyle(0xfef08a, 0.22);
    g.fillCircle(focusX, focusY, 18);
    g.fillStyle(0xfbbf24, 1);
    g.fillCircle(focusX, focusY, 7);

    // 2. Neptune Orbit (30 AU) & Kuiper Belt ring (30–50 AU) — tiny inner circle to show scale!
    const nepR = Math.max(20, rx * 0.14);
    const kbR = Math.max(30, rx * 0.21);
    g.lineStyle(1.6, 0x38bdf8, 0.7);
    g.strokeCircle(focusX, focusY, nepR);
    g.lineStyle(5, 0x4de2ff, 0.18);
    g.strokeCircle(focusX, focusY, kbR);

    // 3. Faint target guide for Sedna's extreme 11,400-year detached ellipse
    g.lineStyle(1.5, 0xfb7185, 0.25);
    g.strokeEllipse(cx, cy, rx * 2, ry * 2);

    // 4. Drawn plotted segments between hit waypoints
    const hitCount = this.sednaNextIdx;
    if (hitCount > 1) {
      g.lineStyle(3.2, 0xfb7185, 0.92);
      g.beginPath();
      for (let i = 0; i < hitCount; i++) {
        const wp = this.sednaWaypoints[i];
        if (i === 0) g.moveTo(wp.x, wp.y);
        else g.lineTo(wp.x, wp.y);
      }
      if (this.sednaCompleted) {
        g.closePath();
      }
      g.strokePath();
    }

    if (this.sednaCompleted) {
      g.lineStyle(3, 0x34d399, 0.85);
      g.strokeEllipse(cx, cy, rx * 2, ry * 2);
      this.sednaOrbitAngle -= dt * 0.85;
    }

    // 5. Render interactive waypoints
    for (let i = 0; i < this.sednaWaypoints.length; i++) {
      const wp = this.sednaWaypoints[i];
      const isNext = i === this.sednaNextIdx && !this.sednaCompleted;
      if (wp.hit) {
        g.fillStyle(0x34d399, 0.95);
        g.fillCircle(wp.x, wp.y, 7);
      } else if (isNext) {
        const pulse = 13 + Math.sin(this.simTime * 6) * 4;
        g.lineStyle(2.5, 0xfbbf24, 0.9);
        g.strokeCircle(wp.x, wp.y, pulse);
        g.fillStyle(0xfbbf24, 1);
        g.fillCircle(wp.x, wp.y, 8);
      } else {
        g.lineStyle(1.5, 0x94a3b8, 0.55);
        g.strokeCircle(wp.x, wp.y, 8);
      }
    }

    // 6. Position Sedna sprite along ellipse
    const sx = cx + Math.cos(this.sednaOrbitAngle) * rx;
    const sy = cy + Math.sin(this.sednaOrbitAngle) * ry;
    this.sednaSprite.setPosition(sx, sy);
  }
}
