import Phaser from 'phaser';
import { OPTIMAL_MAX_TEMP, OPTIMAL_MIN_TEMP } from '../data/education';
import { SoundManager } from '../audio/SoundManager';
import { BAY_IDS, ThermalSim } from '../sim/ThermalSim';
import { BayId } from '../types';

interface BayVisual {
  id: BayId;
  root: Phaser.GameObjects.Container;
  bgPanel: Phaser.GameObjects.Graphics;
  heatmapOverlay: Phaser.GameObjects.Graphics;
  louverGraphics: Phaser.GameObjects.Graphics;
  thermometerGfx: Phaser.GameObjects.Graphics;
  titleText: Phaser.GameObjects.Text;
  tempText: Phaser.GameObjects.Text;
  statusText: Phaser.GameObjects.Text;
  louverPctText: Phaser.GameObjects.Text;
  btnClose: Phaser.GameObjects.Container;
  btnOpen: Phaser.GameObjects.Container;
  rhuZone: Phaser.GameObjects.Graphics;
  rhuSlotCenter: { x: number; y: number };
  faultBadge: Phaser.GameObjects.Container;
  boostGlow: Phaser.GameObjects.Graphics;
  width: number;
  height: number;
  worldRect: Phaser.Geom.Rectangle;
}

interface RhuVisual {
  id: string;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
  dragging: boolean;
}

interface HeatParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class SpacecraftScene extends Phaser.Scene {
  private sim!: ThermalSim;
  private soundMgr!: SoundManager;

  private bgImage!: Phaser.GameObjects.Image;
  private starGraphics!: Phaser.GameObjects.Graphics;
  private stars: { x: number; y: number; r: number; phase: number; speed: number }[] = [];
  private planetJupiter!: Phaser.GameObjects.Image;
  private planetPluto!: Phaser.GameObjects.Image;
  private eclipseTint!: Phaser.GameObjects.Rectangle;

  private hullImage!: Phaser.GameObjects.Image;
  private conduitGraphics!: Phaser.GameObjects.Graphics;
  private particleGraphics!: Phaser.GameObjects.Graphics;
  private particles: HeatParticle[] = [];

  private bayVisuals!: Record<BayId, BayVisual>;
  private dockContainer!: Phaser.GameObjects.Container;
  private dockBg!: Phaser.GameObjects.Graphics;
  private dockLabel!: Phaser.GameObjects.Text;
  private dockSlotWorldPositions: { x: number; y: number }[] = [];
  private dockWorldRect = new Phaser.Geom.Rectangle();

  private rhuVisuals: RhuVisual[] = [];
  private selectedRhuId: string | null = null;
  private heatmapLegend!: Phaser.GameObjects.Container;

  private clock = 0;

  constructor() {
    super({ key: 'SpacecraftScene' });
  }

  public init(data: { sim: ThermalSim; soundMgr: SoundManager }): void {
    this.sim = data.sim;
    this.soundMgr = data.soundMgr;
    this.selectedRhuId = null;
    this.particles = [];
  }

  public preload(): void {
    this.load.image('deep_space', 'assets/backgrounds/deep_space.png');
    this.load.image('spacecraft_hull', 'assets/sprites/spacecraft_hull.png');
    this.load.image('rhu_pellet', 'assets/sprites/rhu_pellet.png');
    this.load.image('planet_jupiter', 'assets/sprites/planet_jupiter.png');
    this.load.image('planet_pluto', 'assets/sprites/planet_pluto.png');
  }

  public create(): void {
    // 1. Deep space backdrop & twinkling stars
    this.bgImage = this.add.image(0, 0, 'deep_space').setOrigin(0.5);
    this.starGraphics = this.add.graphics();
    this.stars = [];
    for (let i = 0; i < 70; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8
      });
    }

    // 2. Encounter planets gliding in background
    this.planetJupiter = this.add.image(0, 0, 'planet_jupiter').setAlpha(0);
    this.planetPluto = this.add.image(0, 0, 'planet_pluto').setAlpha(0);
    this.eclipseTint = this.add.rectangle(0, 0, 100, 100, 0x020617, 0).setOrigin(0);

    // 3. Gold-foil MLI Spacecraft Hull
    this.hullImage = this.add.image(0, 0, 'spacecraft_hull').setOrigin(0.5).setAlpha(0.92);
    this.conduitGraphics = this.add.graphics();
    this.particleGraphics = this.add.graphics();

    // 4. Create the 3 spacecraft bay schematics
    this.bayVisuals = {
      computer: this.createBayVisual('computer'),
      science: this.createBayVisual('science'),
      comms: this.createBayVisual('comms')
    };

    // 5. RTG Heater Dock (holds unslotted RHUs)
    this.dockContainer = this.add.container(0, 0);
    this.dockBg = this.add.graphics();
    this.dockLabel = this.add
      .text(0, 0, 'RTG HEATER DOCK — Drag or Tap RHU to Route Heat', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fde047'
      })
      .setOrigin(0.5);
    this.dockContainer.add([this.dockBg, this.dockLabel]);

    // 6. Create 3 Draggable RHU Units
    this.rhuVisuals = this.sim.rhus.map((rhu) => this.createRhuVisual(rhu.id, rhu.label));

    // 7. Heatmap Legend Pill (shown when heatmap is active)
    this.heatmapLegend = this.createHeatmapLegend();

    // 8. Drag & Drop Listeners
    this.input.on('dragstart', (_pointer: Phaser.Input.Pointer, go: Phaser.GameObjects.GameObject) => {
      const rhu = this.rhuVisuals.find((r) => r.container === go);
      if (!rhu || this.sim.screen !== 'playing' || this.sim.modalOpen) return;
      rhu.dragging = true;
      this.selectedRhuId = rhu.id;
      rhu.container.setDepth(50);
      rhu.container.setScale(1.14);
      this.soundMgr.play('rhu_pickup', 0.8);
    });

    this.input.on(
      'drag',
      (_pointer: Phaser.Input.Pointer, go: Phaser.GameObjects.GameObject, dragX: number, dragY: number) => {
        const rhu = this.rhuVisuals.find((r) => r.container === go);
        if (!rhu || !rhu.dragging) return;
        rhu.container.setPosition(dragX, dragY);
      }
    );

    this.input.on('dragend', (_pointer: Phaser.Input.Pointer, go: Phaser.GameObjects.GameObject) => {
      const rhu = this.rhuVisuals.find((r) => r.container === go);
      if (!rhu || !rhu.dragging) return;
      rhu.dragging = false;
      rhu.container.setDepth(20);
      rhu.container.setScale(1.0);
      this.handleRhuDrop(rhu.id, rhu.container.x, rhu.container.y);
    });

    // Layout once on create, then subscribe to resize cleanly
    this.layout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private createBayVisual(id: BayId): BayVisual {
    const bay = this.sim.bays[id];
    const root = this.add.container(0, 0).setDepth(10);

    const bgPanel = this.add.graphics();
    const boostGlow = this.add.graphics();
    const louverGraphics = this.add.graphics();
    const thermometerGfx = this.add.graphics();
    const rhuZone = this.add.graphics();
    const heatmapOverlay = this.add.graphics();

    const titleText = this.add
      .text(0, 0, bay.shortName, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fde047'
      })
      .setOrigin(0, 0.5);

    const tempText = this.add
      .text(0, 0, '18.0°C', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#34d399'
      })
      .setOrigin(1, 0.5);

    const statusText = this.add
      .text(0, 0, 'OPTIMAL', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#34d399'
      })
      .setOrigin(0, 0.5);

    const louverPctText = this.add
      .text(0, 0, 'LOUVER 50%', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#cbd5e1'
      })
      .setOrigin(0.5);

    const btnClose = this.createLouverButton('− CLOSE', () => {
      if (this.sim.adjustLouver(id, -1)) {
        this.soundMgr.play('louver', 0.85, 0.9);
      } else {
        this.soundMgr.play('ui', 0.4, 0.7);
      }
    });

    const btnOpen = this.createLouverButton('+ OPEN', () => {
      if (this.sim.adjustLouver(id, 1)) {
        this.soundMgr.play('louver', 0.85, 1.12);
      } else {
        this.soundMgr.play('ui', 0.4, 0.7);
      }
    });

    // Fault badge (clickable to open diagnostic wizard)
    const faultBadge = this.add.container(0, 0).setVisible(false);
    const faultBg = this.add.graphics();
    faultBg.fillStyle(0xf59e0b, 0.95);
    faultBg.fillRoundedRect(-54, -14, 108, 28, 7);
    faultBg.lineStyle(2, 0xfef08a, 1);
    faultBg.strokeRoundedRect(-54, -14, 108, 28, 7);
    const faultTxt = this.add
      .text(0, 0, '🔧 FIX FAULT', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#0b1120'
      })
      .setOrigin(0.5);
    faultBadge.add([faultBg, faultTxt]);
    faultBadge.setInteractive(new Phaser.Geom.Rectangle(-54, -14, 108, 28), Phaser.Geom.Rectangle.Contains);
    faultBadge.on('pointerdown', () => {
      this.soundMgr.play('ui', 0.7);
      this.sim.openDiagnostic(id);
    });

    // Tap bay panel when an RHU is selected (one-handed mobile accessibility)
    root.add([
      bgPanel,
      boostGlow,
      louverGraphics,
      thermometerGfx,
      rhuZone,
      heatmapOverlay,
      titleText,
      tempText,
      statusText,
      louverPctText,
      btnClose,
      btnOpen,
      faultBadge
    ]);

    return {
      id,
      root,
      bgPanel,
      heatmapOverlay,
      louverGraphics,
      thermometerGfx,
      titleText,
      tempText,
      statusText,
      louverPctText,
      btnClose,
      btnOpen,
      rhuZone,
      rhuSlotCenter: { x: 0, y: 0 },
      faultBadge,
      boostGlow,
      width: 220,
      height: 220,
      worldRect: new Phaser.Geom.Rectangle()
    };
  }

  private createLouverButton(label: string, onClick: () => void): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const g = this.add.graphics();
    const w = 78;
    const h = 34;
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(hover ? 0x1e3a5f : 0x0f223d, 0.95);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 7);
      g.lineStyle(1.5, hover ? 0xfde047 : 0x38bdf8, 0.85);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 7);
    };
    draw(false);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f1f5f9'
      })
      .setOrigin(0.5);
    c.add([g, txt]);
    c.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
    c.on('pointerover', () => draw(true));
    c.on('pointerout', () => draw(false));
    c.on('pointerdown', () => {
      if (this.sim.modalOpen || this.sim.screen !== 'playing') return;
      onClick();
    });
    return c;
  }

  private createRhuVisual(id: string, labelText: string): RhuVisual {
    const container = this.add.container(0, 0).setDepth(20);
    const halo = this.add.circle(0, 0, 26, 0xf59e0b, 0.28);
    const sprite = this.add.image(0, 0, 'rhu_pellet').setDisplaySize(44, 44);
    const label = this.add
      .text(0, 26, labelText, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#0b1528cc',
        padding: { x: 4, y: 1 }
      })
      .setOrigin(0.5);
    container.add([halo, sprite, label]);

    container.setInteractive(new Phaser.Geom.Circle(0, 0, 28), Phaser.Geom.Circle.Contains);
    this.input.setDraggable(container);

    container.on('pointerdown', () => {
      if (this.sim.screen !== 'playing' || this.sim.modalOpen) return;
      this.selectedRhuId = this.selectedRhuId === id ? null : id;
    });

    return {
      id,
      container,
      sprite,
      halo,
      label,
      dragging: false
    };
  }

  private createHeatmapLegend(): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0).setDepth(25).setVisible(false);
    const g = this.add.graphics();
    g.fillStyle(0x091120, 0.94);
    g.fillRoundedRect(-156, -15, 312, 30, 8);
    g.lineStyle(1, 0x38bdf8, 0.65);
    g.strokeRoundedRect(-156, -15, 312, 30, 8);

    // Mini gradient swatch
    g.fillStyle(0x38bdf8, 1);
    g.fillRect(-142, -5, 42, 10);
    g.fillStyle(0x34d399, 1);
    g.fillRect(-100, -5, 52, 10);
    g.fillStyle(0xf87171, 1);
    g.fillRect(-48, -5, 42, 10);

    const lbl = this.add
      .text(2, 0, 'COLD | 10–25°C | HOT', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#e2e8f0'
      })
      .setOrigin(0, 0.5);
    c.add([g, lbl]);
    return c;
  }

  private handleRhuDrop(rhuId: string, x: number, y: number): void {
    let targetBay: BayId | null = null;
    for (const id of BAY_IDS) {
      const bv = this.bayVisuals[id];
      if (bv.worldRect.contains(x, y)) {
        targetBay = id;
        break;
      }
    }

    if (targetBay === null && !this.dockWorldRect.contains(x, y)) {
      // Snap to nearest bay if within generous proximity
      let bestDist = 110;
      for (const id of BAY_IDS) {
        const bv = this.bayVisuals[id];
        const d = Phaser.Math.Distance.Between(x, y, bv.worldRect.centerX, bv.worldRect.centerY);
        if (d < bestDist) {
          bestDist = d;
          targetBay = id;
        }
      }
    }

    const changed = this.sim.moveRhu(rhuId, targetBay);
    if (changed) {
      this.soundMgr.play('rhu_snap', 0.9);
      this.spawnParticles(x, y, 0xfbbf24, 12);
    } else {
      this.soundMgr.play('ui', 0.45);
    }
    this.selectedRhuId = null;
  }

  public layout(w: number, h: number): void {
    // 1. Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
    this.eclipseTint.setSize(w, h);

    const isPortrait = w < h * 1.08;
    const topSafe = isPortrait ? 206 : 96;
    const bottomSafe = isPortrait ? 156 : 86;
    const availH = Math.max(220, h - topSafe - bottomSafe);
    const centerY = topSafe + availH / 2;

    // 2. Hull schematic backdrop behind bays
    const hullSize = isPortrait ? Math.min(w * 0.92, availH * 0.68) : Math.min(w * 0.62, availH * 0.96);
    this.hullImage.setPosition(w / 2, centerY - (isPortrait ? 14 : 18)).setDisplaySize(hullSize, hullSize);

    // 3. Layout the 3 Bay Schematics
    if (!isPortrait) {
      const gap = Math.min(18, w * 0.018);
      const bayW = Math.min(255, Math.max(185, (w - 48 - gap * 2) / 3));
      const bayH = Math.min(238, Math.max(182, availH - 86));
      const totalW = bayW * 3 + gap * 2;
      const startX = (w - totalW) / 2 + bayW / 2;
      const bayY = centerY - 26;

      BAY_IDS.forEach((id, idx) => {
        this.layoutBay(this.bayVisuals[id], startX + idx * (bayW + gap), bayY, bayW, bayH, false);
      });

      // RTG Dock below the 3 bays
      const dockW = Math.min(420, totalW);
      const dockH = 66;
      const dockY = bayY + bayH / 2 + 44;
      this.layoutDock(w / 2, dockY, dockW, dockH);
      this.heatmapLegend.setPosition(w / 2, topSafe + 14);
    } else {
      // Portrait phone: clean vertical stack of 3 wide bays + dock at bottom
      const bayW = Math.min(358, w - 24);
      const dockH = 62;
      const gap = 8;
      const bayH = Math.min(148, Math.max(116, (availH - dockH - gap * 3 - 12) / 3));
      const startY = topSafe + 10 + bayH / 2;

      BAY_IDS.forEach((id, idx) => {
        this.layoutBay(this.bayVisuals[id], w / 2, startY + idx * (bayH + gap), bayW, bayH, true);
      });

      const dockY = startY + 3 * (bayH + gap) - bayH / 2 + dockH / 2 + 2;
      this.layoutDock(w / 2, dockY, bayW, dockH);
      this.heatmapLegend.setPosition(w / 2, topSafe - 4);
    }

    // 4. Planets
    const pScale = Math.min(w, h) * 0.00055;
    this.planetJupiter.setScale(Math.max(0.32, pScale));
    this.planetPluto.setScale(Math.max(0.28, pScale));
  }

  private layoutBay(
    bv: BayVisual,
    cx: number,
    cy: number,
    w: number,
    h: number,
    compact: boolean
  ): void {
    bv.width = w;
    bv.height = h;
    bv.root.setPosition(cx, cy);
    bv.worldRect.setTo(cx - w / 2, cy - h / 2, w, h);

    // Panel background & gold-foil corner brackets
    bv.bgPanel.clear();
    bv.bgPanel.fillStyle(0x0a1426, 0.88);
    bv.bgPanel.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    bv.bgPanel.lineStyle(2, 0xeab308, 0.72);
    bv.bgPanel.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);

    // Interactive click target for tap-to-place selected RHU
    bv.root.removeInteractive();
    bv.root.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
    bv.root.off('pointerdown');
    bv.root.on('pointerdown', () => {
      if (this.selectedRhuId && this.sim.screen === 'playing' && !this.sim.modalOpen) {
        const moved = this.sim.moveRhu(this.selectedRhuId, bv.id);
        if (moved) {
          this.soundMgr.play('rhu_snap', 0.9);
          this.spawnParticles(cx, cy, 0xfbbf24, 12);
        }
        this.selectedRhuId = null;
      }
    });

    const padX = 12;
    const topY = -h / 2 + 16;

    bv.titleText.setPosition(-w / 2 + padX, topY).setFontSize(compact ? 13 : 14);
    bv.tempText.setPosition(w / 2 - padX, topY).setFontSize(compact ? 16 : 18);
    bv.statusText.setPosition(-w / 2 + padX, topY + 15);

    if (!compact) {
      bv.louverPctText.setPosition(0, -h / 2 + 56);
      bv.btnClose.setPosition(-44, h / 2 - 24).setScale(1);
      bv.btnOpen.setPosition(44, h / 2 - 24).setScale(1);
      bv.rhuSlotCenter = { x: w / 2 - 44, y: 12 };
      bv.faultBadge.setPosition(0, -10);
    } else {
      bv.louverPctText.setPosition(-w / 2 + 74, -12);
      bv.btnClose.setPosition(-w / 2 + 46, h / 2 - 19).setScale(0.84);
      bv.btnOpen.setPosition(-w / 2 + 124, h / 2 - 19).setScale(0.84);
      bv.rhuSlotCenter = { x: w / 2 - 48, y: 12 };
      bv.faultBadge.setPosition(0, 0);
    }
  }

  private layoutDock(cx: number, cy: number, w: number, h: number): void {
    this.dockContainer.setPosition(cx, cy);
    this.dockWorldRect.setTo(cx - w / 2, cy - h / 2, w, h);

    this.dockBg.clear();
    this.dockBg.fillStyle(0x0b162c, 0.9);
    this.dockBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.dockBg.lineStyle(1.5, 0xf59e0b, 0.55);
    this.dockBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);

    this.dockLabel.setPosition(0, -h / 2 + 11);

    this.dockSlotWorldPositions = [
      { x: cx - 72, y: cy + 3 },
      { x: cx, y: cy + 3 },
      { x: cx + 72, y: cy + 3 }
    ];
  }

  private spawnParticles(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 65;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        color,
        size: 2 + Math.random() * 2.5
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.clock += dt;

    // Step simulation
    this.sim.step(dt);

    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Twinkling stars
    this.starGraphics.clear();
    for (const s of this.stars) {
      const alpha = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(this.clock * s.speed + s.phase));
      this.starGraphics.fillStyle(0xe2e8f0, alpha);
      this.starGraphics.fillCircle(s.x * w, s.y * h, s.r);
    }

    // 2. Encounter planet visuals & eclipse dimming
    const phaseId = this.sim.currentPhase.id;
    const prog = this.sim.phaseProgress;
    if (phaseId === 'jupiter') {
      this.planetJupiter.setAlpha(0.75).setPosition(w * (0.85 - prog * 0.35), h * 0.34);
      this.planetPluto.setAlpha(0);
    } else if (phaseId === 'pluto') {
      this.planetPluto.setAlpha(0.85).setPosition(w * (0.84 - prog * 0.32), h * 0.32);
      this.planetJupiter.setAlpha(0);
    } else {
      this.planetJupiter.setAlpha(phaseId === 'hibernation' ? Math.max(0, 0.4 - prog) : 0);
      this.planetPluto.setAlpha(phaseId === 'hibernation' ? Math.max(0, (prog - 0.65) * 1.4) : 0);
    }

    const isEclipse = this.sim.activeEvent?.tag === 'SOLAR ECLIPSE';
    this.eclipseTint.setFillStyle(0x020617, isEclipse ? 0.38 : 0);

    // 3. Subtle hull float & glowing RTG waste-heat conduits
    this.conduitGraphics.clear();
    const hullX = this.hullImage.x;
    const hullY = this.hullImage.y;
    const pulse = 0.45 + 0.35 * Math.sin(this.clock * 3.5);
    this.conduitGraphics.lineStyle(3, 0xf59e0b, pulse);
    for (const id of BAY_IDS) {
      const bv = this.bayVisuals[id];
      this.conduitGraphics.lineBetween(hullX - 110, hullY, bv.root.x, bv.root.y);
    }

    // 4. Update each spacecraft bay schematic
    const isPortrait = w < h * 1.08;
    for (const id of BAY_IDS) {
      this.renderBayVisual(this.bayVisuals[id], isPortrait, dt);
    }

    // 5. Update RHU positions & warm halos
    this.updateRhus();

    // 6. Update & draw thermal particles
    this.particleGraphics.clear();
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const a = 1 - p.life / p.maxLife;
      this.particleGraphics.fillStyle(p.color, a * 0.85);
      this.particleGraphics.fillCircle(p.x, p.y, p.size);
    }

    // 7. Heatmap legend visibility
    this.heatmapLegend.setVisible(this.sim.heatmapEnabled && this.sim.screen === 'playing');
  }

  private renderBayVisual(bv: BayVisual, compact: boolean, dt: number): void {
    const bay = this.sim.bays[bv.id];
    const t = bay.displayedTemp;
    const trueT = bay.temp;

    const isOptimal = trueT >= OPTIMAL_MIN_TEMP && trueT <= OPTIMAL_MAX_TEMP;
    const isCold = trueT < OPTIMAL_MIN_TEMP;
    const isHot = trueT > OPTIMAL_MAX_TEMP;

    const tempColorHex = isOptimal ? '#34d399' : isCold ? '#38bdf8' : '#f87171';
    const tempColorInt = isOptimal ? 0x34d399 : isCold ? 0x38bdf8 : 0xf87171;

    bv.tempText.setText(`${t.toFixed(1)}°C`).setColor(tempColorHex);

    if (bay.fault && !bay.fault.resolved) {
      bv.statusText.setText(bay.fault.type === 'jammed_louver' ? 'LOUVER JAMMED!' : 'SENSOR DRIFT!').setColor('#fbbf24');
    } else if (bay.boostTimer > 0) {
      bv.statusText.setText(`⚡ BOOST ${bay.boostTimer.toFixed(1)}s`).setColor('#fde047');
    } else if (isOptimal) {
      bv.statusText.setText('OPTIMAL (10–25°C)').setColor('#34d399');
    } else if (isCold) {
      bv.statusText.setText('TOO COLD — CLOSE/HEAT').setColor('#38bdf8');
    } else {
      bv.statusText.setText('OVERHEATING — OPEN!').setColor('#f87171');
    }

    bv.louverPctText.setText(`LOUVER ${Math.round((bay.louverStep / 4) * 100)}%`);

    // Boost glow ring
    bv.boostGlow.clear();
    if (bay.boostTimer > 0) {
      const a = 0.22 + 0.16 * Math.sin(this.clock * 10);
      bv.boostGlow.lineStyle(4, 0xfbbf24, a + 0.4);
      bv.boostGlow.strokeRoundedRect(-bv.width / 2 - 2, -bv.height / 2 - 2, bv.width + 4, bv.height + 4, 13);
    }

    // Thermometer bar with 10–25°C safe zone bracket
    bv.thermometerGfx.clear();
    const barW = bv.width - 24;
    const barX = -bv.width / 2 + 12;
    const barY = -bv.height / 2 + 37;
    const barH = 8;
    bv.thermometerGfx.fillStyle(0x1e293b, 1);
    bv.thermometerGfx.fillRoundedRect(barX, barY, barW, barH, 4);

    // Safe zone band (mapped from -10°C to +45°C)
    const mapT = (val: number) => Phaser.Math.Clamp((val - -10) / 55, 0, 1);
    const safeX0 = barX + mapT(OPTIMAL_MIN_TEMP) * barW;
    const safeX1 = barX + mapT(OPTIMAL_MAX_TEMP) * barW;
    bv.thermometerGfx.fillStyle(0x34d399, 0.35);
    bv.thermometerGfx.fillRect(safeX0, barY - 2, safeX1 - safeX0, barH + 4);

    // Fill to current temp
    const curX = barX + mapT(t) * barW;
    bv.thermometerGfx.fillStyle(tempColorInt, 0.95);
    bv.thermometerGfx.fillRoundedRect(barX, barY, Math.max(4, curX - barX), barH, 4);

    // Motorized Venetian-Blind Louver Assembly
    bv.louverGraphics.clear();
    const lx = compact ? -bv.width / 2 + 14 : -bv.width / 2 + 14;
    const ly = compact ? -2 : -30;
    const lw = compact ? 120 : bv.width - 102;
    const lh = compact ? 28 : 82;

    // Dark radiator backing cavity behind blades
    bv.louverGraphics.fillStyle(0x020617, 0.95);
    bv.louverGraphics.fillRoundedRect(lx, ly, lw, lh, 6);
    // Warm infrared glow visible through open louvers
    if (bay.louverAngle > 0.05) {
      bv.louverGraphics.fillStyle(isHot ? 0xf87171 : 0x38bdf8, bay.louverAngle * 0.25);
      bv.louverGraphics.fillRoundedRect(lx + 2, ly + 2, lw - 4, lh - 4, 4);
    }

    const bladeCount = compact ? 4 : 6;
    const slotH = lh / bladeCount;
    for (let i = 0; i < bladeCount; i++) {
      const by = ly + i * slotH + slotH / 2;
      // Blade thickness shrinks as louver opens (tilting edge-on to space!)
      const bladeH = Math.max(2.2, (slotH - 2.5) * (1 - bay.louverAngle * 0.82));
      bv.louverGraphics.fillStyle(0xd4af37, 0.92);
      bv.louverGraphics.fillRect(lx + 4, by - bladeH / 2, lw - 8, bladeH);
      bv.louverGraphics.fillStyle(0xfef08a, 0.45);
      bv.louverGraphics.fillRect(lx + 4, by - bladeH / 2, lw - 8, Math.max(1, bladeH * 0.25));
    }
    bv.louverGraphics.lineStyle(1.5, 0x94a3b8, 0.7);
    bv.louverGraphics.strokeRoundedRect(lx, ly, lw, lh, 6);

    // Emit infrared heat-vent particles when louver is open and bay is warm
    if (this.sim.isRunning && bay.louverAngle > 0.25 && Math.random() < dt * bay.louverAngle * 5.5) {
      this.particles.push({
        x: bv.root.x + lx + Math.random() * lw,
        y: bv.root.y + ly + Math.random() * lh,
        vx: (Math.random() - 0.5) * 18,
        vy: -16 - Math.random() * 24,
        life: 0,
        maxLife: 0.7,
        color: isHot ? 0xf87171 : 0x38bdf8,
        size: 2.2
      });
    }

    // RHU Drop Slot visual
    bv.rhuZone.clear();
    const rx = bv.rhuSlotCenter.x;
    const ry = bv.rhuSlotCenter.y;
    const highlightDrop = this.selectedRhuId !== null;
    bv.rhuZone.fillStyle(0x0f1e36, 0.85);
    bv.rhuZone.fillCircle(rx, ry, 28);
    bv.rhuZone.lineStyle(highlightDrop ? 2.5 : 1.5, highlightDrop ? 0xfde047 : 0xf59e0b, highlightDrop ? 1 : 0.55);
    bv.rhuZone.strokeCircle(rx, ry, 28);

    // Thermal Heatmap Overlay (toggleable false-color view)
    bv.heatmapOverlay.clear();
    if (this.sim.heatmapEnabled) {
      const heatAlpha = 0.28;
      bv.heatmapOverlay.fillStyle(tempColorInt, heatAlpha);
      bv.heatmapOverlay.fillRoundedRect(-bv.width / 2 + 2, -bv.height / 2 + 2, bv.width - 4, bv.height - 4, 11);
      // Isotherm schematic contour rings
      bv.heatmapOverlay.lineStyle(1.2, tempColorInt, 0.75);
      bv.heatmapOverlay.strokeRoundedRect(-bv.width / 2 + 8, -bv.height / 2 + 8, bv.width - 16, bv.height - 16, 8);
      bv.heatmapOverlay.strokeCircle(rx, ry, 34);
    }

    // Fault Badge visibility & pulse
    const hasFault = bay.fault !== null && !bay.fault.resolved;
    bv.faultBadge.setVisible(hasFault);
    if (hasFault) {
      bv.faultBadge.setScale(1 + 0.05 * Math.sin(this.clock * 8));
    }
  }

  private updateRhus(): void {
    const baySlotOffsets: Record<BayId, number> = { computer: 0, science: 0, comms: 0 };
    let dockIdx = 0;

    for (const rv of this.rhuVisuals) {
      const model = this.sim.rhus.find((r) => r.id === rv.id);
      if (!model) continue;

      // Halo glow pulse
      const isSelected = this.selectedRhuId === rv.id;
      rv.halo.setFillStyle(isSelected ? 0xfde047 : 0xf59e0b, isSelected ? 0.55 : 0.26 + 0.1 * Math.sin(this.clock * 4));
      rv.halo.setRadius(isSelected ? 30 : 25);

      if (rv.dragging) continue;

      let targetX = 0;
      let targetY = 0;
      if (model.bayId) {
        const bv = this.bayVisuals[model.bayId];
        const stackIdx = baySlotOffsets[model.bayId]++;
        targetX = bv.root.x + bv.rhuSlotCenter.x + (stackIdx % 2 === 1 ? -14 : stackIdx === 2 ? 14 : 0);
        targetY = bv.root.y + bv.rhuSlotCenter.y + (stackIdx > 0 ? -10 : 0);
      } else {
        const slot = this.dockSlotWorldPositions[dockIdx % this.dockSlotWorldPositions.length];
        dockIdx++;
        if (slot) {
          targetX = slot.x;
          targetY = slot.y;
        }
      }

      rv.container.x += (targetX - rv.container.x) * 0.25;
      rv.container.y += (targetY - rv.container.y) * 0.25;
    }
  }
}
