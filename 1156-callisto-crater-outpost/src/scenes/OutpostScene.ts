import Phaser from 'phaser';
import { GRID_COLS, GRID_ROWS, MODULE_CONFIGS } from '../data';
import type { OutpostSimulation } from '../sim';
import type { ActiveShuttle, GameSnapshot, PlacedModule } from '../types';

const WORLD_W = 1280;
const WORLD_H = 720;
const TILE_SIZE = 74;
const GRID_W = GRID_COLS * TILE_SIZE;
const GRID_H = GRID_ROWS * TILE_SIZE;
const GRID_ORIGIN_X = Math.round((WORLD_W - GRID_W) * 0.5) - 48;
const GRID_ORIGIN_Y = Math.round((WORLD_H - GRID_H) * 0.5) + 10;

interface ModuleVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  pulseRing: Phaser.GameObjects.Arc;
  lvlBadge: Phaser.GameObjects.Text;
  type: PlacedModule['type'];
  level: 1 | 2;
}

interface FlyingShuttleVisual {
  sprite: Phaser.GameObjects.Image;
  exhaust: Phaser.GameObjects.Arc;
  progress: number;
  goingUp: boolean;
  startX: number;
  startY: number;
}

export class OutpostScene extends Phaser.Scene {
  private sim!: OutpostSimulation;
  private surfaceImg!: Phaser.GameObjects.Image;
  private starfieldGfx!: Phaser.GameObjects.Graphics;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private hoverGfx!: Phaser.GameObjects.Graphics;
  private stormOverlay!: Phaser.GameObjects.Rectangle;
  private shieldOverlayGfx!: Phaser.GameObjects.Graphics;

  private moduleVisuals = new Map<string, ModuleVisual>();
  private flyingShuttles: FlyingShuttleVisual[] = [];
  private hoverTile: { col: number; row: number } | null = null;
  private lastSnap: GameSnapshot | null = null;

  private starSeeds: Array<{ x: number; y: number; r: number; phase: number }> = [];
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private onSimStateBound?: (snap: GameSnapshot) => void;
  private onFloatTextBound?: (p: { col: number; row: number; text: string; color: string }) => void;
  private onUploadBeamBound?: (p: { col: number; row: number; bonus: number }) => void;
  private onShuttleLaunchBound?: (p: { shuttle: ActiveShuttle }) => void;
  private onShuttleReturnBound?: (p: { shuttle: ActiveShuttle }) => void;

  constructor() {
    super({ key: 'OutpostScene' });
  }

  setSimulation(sim: OutpostSimulation): void {
    this.sim = sim;
  }

  preload(): void {
    this.load.image('callisto_surface', 'assets/backgrounds/callisto_surface.png');
    this.load.image('mod_hub', 'assets/sprites/mod_hub.png');
    this.load.image('mod_power', 'assets/sprites/mod_power.png');
    this.load.image('mod_battery', 'assets/sprites/mod_battery.png');
    this.load.image('mod_drill', 'assets/sprites/mod_drill.png');
    this.load.image('mod_shelter', 'assets/sprites/mod_shelter.png');
    this.load.image('mod_pad', 'assets/sprites/mod_pad.png');
    this.load.image('mod_lab', 'assets/sprites/mod_lab.png');
    this.load.image('shuttle', 'assets/sprites/shuttle.png');
  }

  create(): void {
    this.moduleVisuals.clear();
    this.flyingShuttles = [];
    this.hoverTile = null;

    // Subtle deep-space starfield behind Callisto surface
    this.starfieldGfx = this.add.graphics().setDepth(0);
    this.starSeeds = [];
    for (let i = 0; i < 90; i++) {
      const seed = (i * 9301 + 49297) % 233280;
      const sx = ((seed * 17) % WORLD_W);
      const sy = ((seed * 31) % WORLD_H);
      this.starSeeds.push({
        x: sx,
        y: sy,
        r: (i % 3 === 0 ? 1.8 : 1.1),
        phase: (i * 0.7) % (Math.PI * 2),
      });
    }

    // Callisto Valhalla surface background
    this.surfaceImg = this.add
      .image(WORLD_W * 0.5, WORLD_H * 0.5, 'callisto_surface')
      .setDepth(1);
    const bgScale = Math.max(WORLD_W / this.surfaceImg.width, WORLD_H / this.surfaceImg.height) * 1.04;
    this.surfaceImg.setScale(bgScale);

    // Tactical grid & hover overlays
    this.gridGfx = this.add.graphics().setDepth(2);
    this.hoverGfx = this.add.graphics().setDepth(5);
    this.shieldOverlayGfx = this.add.graphics().setDepth(18);

    // Storm tint overlay
    this.stormOverlay = this.add
      .rectangle(WORLD_W * 0.5, WORLD_H * 0.5, WORLD_W * 1.6, WORLD_H * 1.6, 0xff7b29, 0)
      .setDepth(19);

    // Input handling (click / tap on Callisto grid)
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      const cell = this.worldToTile(pointer.worldX, pointer.worldY);
      this.hoverTile = cell;
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.sim) return;
      const snap = this.sim.getSnapshot();
      if (snap.screen !== 'playing' || snap.activePopup) return;
      const cell = this.worldToTile(pointer.worldX, pointer.worldY);
      if (cell) {
        this.sim.selectTile(cell.col, cell.row);
      }
    });

    // Responsive camera framing
    this.onResizeBound = () => this.updateCameraLayout();
    this.scale.on('resize', this.onResizeBound);
    this.updateCameraLayout();

    // Subscribe to simulation events
    if (this.sim) {
      this.onSimStateBound = (snap) => this.syncFromSnapshot(snap);
      this.onFloatTextBound = (p) => this.spawnFloatText(p.col, p.row, p.text, p.color);
      this.onUploadBeamBound = (p) => this.spawnUploadBeam(p.col, p.row);
      this.onShuttleLaunchBound = (p) => this.spawnShuttleAnimation(p.shuttle.padCol, p.shuttle.padRow, true);
      this.onShuttleReturnBound = (p) => this.spawnShuttleAnimation(p.shuttle.padCol, p.shuttle.padRow, false);

      this.sim.on('state', this.onSimStateBound);
      this.sim.on('floatText', this.onFloatTextBound);
      this.sim.on('uploadBeam', this.onUploadBeamBound);
      this.sim.on('shuttleLaunch', this.onShuttleLaunchBound);
      this.sim.on('shuttleReturn', this.onShuttleReturnBound);

      this.syncFromSnapshot(this.sim.getSnapshot());
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      if (this.sim) {
        if (this.onSimStateBound) this.sim.off('state', this.onSimStateBound);
        if (this.onFloatTextBound) this.sim.off('floatText', this.onFloatTextBound);
        if (this.onUploadBeamBound) this.sim.off('uploadBeam', this.onUploadBeamBound);
        if (this.onShuttleLaunchBound) this.sim.off('shuttleLaunch', this.onShuttleLaunchBound);
        if (this.onShuttleReturnBound) this.sim.off('shuttleReturn', this.onShuttleReturnBound);
      }
    });
  }

  private updateCameraLayout(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const vw = this.scale.width;
    const vh = this.scale.height;

    // Fit the tactical grid + generous Callisto margin cleanly on desktop, editor pane, and phones
    const isPortrait = vh > vw;
    const targetW = isPortrait ? GRID_W + 120 : GRID_W + 390;
    const targetH = isPortrait ? GRID_H + 340 : GRID_H + 225;
    const zoom = Math.min(vw / targetW, vh / targetH);
    cam.setZoom(Math.max(0.42, Math.min(1.65, zoom)));

    // Center slightly left on wide screens so right-side Jovian Orbital Panel never obscures the outpost
    const centerX = GRID_ORIGIN_X + GRID_W * 0.5 + (isPortrait ? 0 : 95);
    const centerY = GRID_ORIGIN_Y + GRID_H * 0.5 + (isPortrait ? 18 : 8);
    cam.centerOn(centerX, centerY);
  }

  private tileToWorld(col: number, row: number): { x: number; y: number } {
    return {
      x: GRID_ORIGIN_X + col * TILE_SIZE + TILE_SIZE * 0.5,
      y: GRID_ORIGIN_Y + row * TILE_SIZE + TILE_SIZE * 0.5,
    };
  }

  private worldToTile(wx: number, wy: number): { col: number; row: number } | null {
    const col = Math.floor((wx - GRID_ORIGIN_X) / TILE_SIZE);
    const row = Math.floor((wy - GRID_ORIGIN_Y) / TILE_SIZE);
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return { col, row };
  }

  private syncFromSnapshot(snap: GameSnapshot): void {
    this.lastSnap = snap;

    // Remove deleted modules
    const activeIds = new Set(snap.modules.map((m) => m.id));
    for (const [id, vis] of this.moduleVisuals.entries()) {
      if (!activeIds.has(id)) {
        vis.container.destroy();
        this.moduleVisuals.delete(id);
      }
    }

    // Add or update placed modules
    for (const mod of snap.modules) {
      const existing = this.moduleVisuals.get(mod.id);
      if (!existing) {
        this.createModuleVisual(mod);
      } else if (existing.level !== mod.level) {
        existing.level = mod.level;
        existing.lvlBadge.setText('LVL 2').setVisible(true);
        this.tweens.add({
          targets: existing.container,
          scale: { from: 1.18, to: 1.0 },
          duration: 280,
          ease: 'Back.easeOut',
        });
      }
    }

    this.drawGrid(snap);
  }

  private createModuleVisual(mod: PlacedModule): void {
    const pos = this.tileToWorld(mod.col, mod.row);
    const cfg = MODULE_CONFIGS[mod.type];

    const container = this.add.container(pos.x, pos.y).setDepth(10);

    // Subtle glowing pad ring underneath
    const ringColor =
      mod.type === 'hub'
        ? 0x4be1ff
        : mod.type === 'power'
          ? 0xffb84d
          : mod.type === 'shelter'
            ? 0x6bf178
            : 0x58c4ff;
    const pulseRing = this.add
      .circle(0, 0, TILE_SIZE * 0.43, ringColor, 0.14)
      .setStrokeStyle(1.5, ringColor, 0.55);

    const sprite = this.add.image(0, 0, cfg.spriteKey);
    const maxDim = Math.max(sprite.width, sprite.height);
    const targetSize = mod.type === 'hub' ? TILE_SIZE * 0.94 : TILE_SIZE * 0.86;
    sprite.setScale(targetSize / maxDim);

    const lvlBadge = this.add
      .text(TILE_SIZE * 0.28, -TILE_SIZE * 0.34, 'LVL 2', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#0b1424',
        backgroundColor: '#ffd166',
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5)
      .setVisible(mod.level === 2);

    container.add([pulseRing, sprite, lvlBadge]);

    // Pop-in placement animation
    container.setScale(0.3);
    this.tweens.add({
      targets: container,
      scale: 1,
      duration: 260,
      ease: 'Back.easeOut',
    });

    this.moduleVisuals.set(mod.id, {
      container,
      sprite,
      pulseRing,
      lvlBadge,
      type: mod.type,
      level: mod.level,
    });
  }

  private drawGrid(snap: GameSnapshot): void {
    const g = this.gridGfx;
    g.clear();

    const placing = snap.selectedBuild !== null;

    for (const tile of snap.tiles) {
      const x = GRID_ORIGIN_X + tile.col * TILE_SIZE;
      const y = GRID_ORIGIN_Y + tile.row * TILE_SIZE;
      const pad = 2;

      if (tile.terrain === 'pit') {
        g.fillStyle(0x060b16, 0.36);
        g.fillRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
        g.lineStyle(1.2, 0xff6b6b, placing ? 0.45 : 0.2);
        g.strokeRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
        continue;
      }

      if (tile.terrain === 'ice_rim') {
        g.fillStyle(0x4be1ff, placing && snap.selectedBuild === 'drill' ? 0.24 : 0.11);
        g.fillRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
        g.lineStyle(1.4, 0x7ef2ff, placing && snap.selectedBuild === 'drill' ? 0.85 : 0.36);
        g.strokeRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
      } else if (tile.terrain === 'ridge') {
        g.fillStyle(0xffb84d, placing && (snap.selectedBuild === 'power' || snap.selectedBuild === 'lab') ? 0.22 : 0.08);
        g.fillRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
        g.lineStyle(1.4, 0xffc870, placing && (snap.selectedBuild === 'power' || snap.selectedBuild === 'lab') ? 0.82 : 0.3);
        g.strokeRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
      } else {
        g.fillStyle(0x0c1a30, placing && !tile.moduleId ? 0.14 : 0.06);
        g.fillRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
        g.lineStyle(1, 0x89b6e0, placing && !tile.moduleId ? 0.32 : 0.16);
        g.strokeRoundedRect(x + pad, y + pad, TILE_SIZE - pad * 2, TILE_SIZE - pad * 2, 8);
      }

      // Highlight selected tile
      if (snap.selectedTile && snap.selectedTile.col === tile.col && snap.selectedTile.row === tile.row) {
        g.lineStyle(2.8, 0xffffff, 0.95);
        g.strokeRoundedRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2, 8);
      }
    }
  }

  private spawnFloatText(col: number, row: number, text: string, color: string): void {
    const pos = this.tileToWorld(col, row);
    const label = this.add
      .text(pos.x, pos.y - 26, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#07111f',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(25);

    this.tweens.add({
      targets: label,
      y: pos.y - 68,
      alpha: 0,
      duration: 1350,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private spawnUploadBeam(col: number, row: number): void {
    const pos = this.tileToWorld(col, row);
    const ring = this.add.circle(pos.x, pos.y, 12, 0x6bf178, 0.25).setDepth(22);
    ring.setStrokeStyle(3, 0x6bf178, 0.95);
    this.tweens.add({
      targets: ring,
      radius: 90,
      alpha: 0,
      duration: 820,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    // Data beam shooting upward toward Earth/Deep Space Network
    const beam = this.add.rectangle(pos.x, pos.y - 160, 6, 320, 0x4be1ff, 0.7).setDepth(21);
    this.tweens.add({
      targets: beam,
      scaleX: 0.1,
      alpha: 0,
      duration: 700,
      ease: 'Quad.easeOut',
      onComplete: () => beam.destroy(),
    });
  }

  private spawnShuttleAnimation(col: number, row: number, goingUp: boolean): void {
    const pos = this.tileToWorld(col, row);
    const sprite = this.add.image(pos.x, pos.y, 'shuttle').setDepth(20);
    const baseScale = (TILE_SIZE * 0.72) / Math.max(sprite.width, sprite.height);
    sprite.setScale(baseScale);
    if (!goingUp) {
      sprite.setPosition(pos.x + 120, pos.y - 240);
      sprite.setAngle(205);
    } else {
      sprite.setAngle(24);
    }

    const exhaust = this.add.circle(sprite.x, sprite.y, 10, 0x4be1ff, 0.75).setDepth(19);
    this.flyingShuttles.push({
      sprite,
      exhaust,
      progress: 0,
      goingUp,
      startX: pos.x,
      startY: pos.y,
    });
  }

  update(time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    if (this.sim) {
      this.sim.step(dt);
    }

    // Subtle star twinkle
    const tSec = time * 0.001;
    this.starfieldGfx.clear();
    for (const s of this.starSeeds) {
      const alpha = 0.25 + 0.45 * Math.abs(Math.sin(tSec * 1.1 + s.phase));
      this.starfieldGfx.fillStyle(0xd8f3ff, alpha);
      this.starfieldGfx.fillCircle(s.x, s.y, s.r);
    }

    // Hover highlight
    this.hoverGfx.clear();
    if (this.hoverTile && this.lastSnap?.screen === 'playing') {
      const tile = this.lastSnap.tiles[this.hoverTile.row * GRID_COLS + this.hoverTile.col];
      if (tile) {
        const x = GRID_ORIGIN_X + tile.col * TILE_SIZE;
        const y = GRID_ORIGIN_Y + tile.row * TILE_SIZE;
        const canPlace = this.lastSnap.selectedBuild !== null && !tile.moduleId && tile.terrain !== 'pit';
        const color =
          this.lastSnap.selectedBuild !== null
            ? canPlace
              ? 0x6bf178
              : 0xff6b6b
            : 0x4be1ff;
        this.hoverGfx.lineStyle(2.4, color, 0.9);
        this.hoverGfx.strokeRoundedRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4, 8);
      }
    }

    // Animate module indicators & storm/lockdown shields
    const snap = this.lastSnap;
    const powered = snap ? !snap.powerOutage : true;
    for (const vis of this.moduleVisuals.values()) {
      const pulse = powered ? 0.12 + 0.12 * Math.sin(tSec * 3.2) : 0.04;
      vis.pulseRing.setFillStyle(vis.pulseRing.fillColor, pulse);
      if (vis.type === 'lab' && powered) {
        vis.sprite.setRotation(Math.sin(tSec * 0.7) * 0.16);
      }
      if (snap?.powerOutage) {
        vis.sprite.setAlpha(0.72);
      } else {
        vis.sprite.setAlpha(1);
      }
    }

    // Storm atmosphere & Lockdown protective dome rings
    this.shieldOverlayGfx.clear();
    if (snap) {
      if (snap.stormPhase === 'storm') {
        const shimmer = 0.13 + 0.08 * Math.sin(tSec * 7.5);
        this.stormOverlay.setFillStyle(0xff6b2b, shimmer);
      } else if (snap.stormPhase === 'warning') {
        const shimmer = 0.05 + 0.04 * Math.sin(tSec * 4.5);
        this.stormOverlay.setFillStyle(0xffb84d, shimmer);
      } else {
        this.stormOverlay.setFillStyle(0xff7b29, 0);
      }

      if (snap.lockdownActive && !snap.powerOutage) {
        const shieldAlpha = 0.32 + 0.18 * Math.sin(tSec * 4.0);
        for (const mod of snap.modules) {
          const pos = this.tileToWorld(mod.col, mod.row);
          this.shieldOverlayGfx.lineStyle(2.2, 0x4be1ff, shieldAlpha);
          this.shieldOverlayGfx.strokeCircle(pos.x, pos.y, TILE_SIZE * 0.5);
          this.shieldOverlayGfx.fillStyle(0x4be1ff, 0.08);
          this.shieldOverlayGfx.fillCircle(pos.x, pos.y, TILE_SIZE * 0.5);
        }
      }
    }

    // Animate launching / returning shuttles
    for (let i = this.flyingShuttles.length - 1; i >= 0; i--) {
      const fs = this.flyingShuttles[i];
      fs.progress += dt * 0.65;
      const p = Math.min(1, fs.progress);
      const eased = fs.goingUp ? p * p : 1 - (1 - p) * (1 - p);

      if (fs.goingUp) {
        fs.sprite.setPosition(fs.startX + eased * 145, fs.startY - eased * 310);
        fs.sprite.setAlpha(1 - Math.max(0, (p - 0.65) / 0.35));
        fs.exhaust.setPosition(fs.sprite.x - 10, fs.sprite.y + 18);
        fs.exhaust.setScale(0.8 + 0.6 * Math.sin(tSec * 30));
        fs.exhaust.setAlpha(fs.sprite.alpha * 0.8);
      } else {
        fs.sprite.setPosition(fs.startX + (1 - eased) * 145, fs.startY - (1 - eased) * 310);
        fs.sprite.setAlpha(Math.min(1, p * 2.5));
        fs.exhaust.setPosition(fs.sprite.x + 8, fs.sprite.y - 16);
        fs.exhaust.setAlpha((1 - p) * 0.75);
      }

      if (fs.progress >= 1) {
        fs.sprite.destroy();
        fs.exhaust.destroy();
        this.flyingShuttles.splice(i, 1);
      }
    }
  }
}
