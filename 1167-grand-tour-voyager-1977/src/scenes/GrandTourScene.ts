import Phaser from 'phaser';
import {
  formatLightDelay,
  getPlanetPosition,
  INTERSTELLAR_WORLD_RADIUS,
  PLANET_BY_ID,
  PLANETS,
} from '../data/solarSystem';
import { OrbitalSimulation } from '../systems/simulation';
import { PlanetId } from '../types';

interface FloatingCallout {
  text: Phaser.GameObjects.Text;
  age: number;
  maxAge: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class GrandTourScene extends Phaser.Scene {
  private sim!: OrbitalSimulation;
  private onReadyCb?: () => void;

  private bgImage!: Phaser.GameObjects.Image;
  private orbitGraphics!: Phaser.GameObjects.Graphics;
  private dynamicGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  private sunSprite!: Phaser.GameObjects.Image;
  private voyagerSprite!: Phaser.GameObjects.Image;
  private planetSprites!: Map<PlanetId, Phaser.GameObjects.Image>;
  private planetLabels!: Map<PlanetId, Phaser.GameObjects.Text>;
  private orbitLabels: Phaser.GameObjects.Text[] = [];
  private interstellarLabel!: Phaser.GameObjects.Text;
  private radioWaveLabel!: Phaser.GameObjects.Text;

  private callouts: FloatingCallout[] = [];
  private particles: BurstParticle[] = [];

  private userZoom = 1;
  private pulsePhase = 0;
  private draggingAim = false;
  private boundResize?: (gameSize: Phaser.Structs.Size) => void;
  private simListeners: Array<() => void> = [];

  constructor() {
    super({ key: 'GrandTourScene' });
  }

  setDependencies(sim: OrbitalSimulation, onReady?: () => void): void {
    this.sim = sim;
    this.onReadyCb = onReady;
  }

  preload(): void {
    this.load.image('space_bg', 'assets/backgrounds/space_poster_bg.png');
    this.load.image('sun', 'assets/sprites/sun.png');
    this.load.image('earth', 'assets/sprites/earth.png');
    this.load.image('jupiter', 'assets/sprites/jupiter.png');
    this.load.image('saturn', 'assets/sprites/saturn.png');
    this.load.image('uranus', 'assets/sprites/uranus.png');
    this.load.image('neptune', 'assets/sprites/neptune.png');
    this.load.image('voyager', 'assets/sprites/voyager.png');
    this.load.image('golden_record', 'assets/sprites/golden_record.png');
  }

  create(): void {
    this.callouts = [];
    this.particles = [];
    this.orbitLabels = [];
    this.planetSprites = new Map();
    this.planetLabels = new Map();
    this.userZoom = 1;
    this.draggingAim = false;

    // 1. Background image pinned to camera viewport (scrollFactor 0)
    this.bgImage = this.add.image(0, 0, 'space_bg').setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(-20);

    // 2. Static orbital rings & poster grid
    this.orbitGraphics = this.add.graphics().setDepth(-10);
    this.drawStaticPosterOrbits();

    // 3. Dynamic trajectories, SOI highlights, radio pulses
    this.dynamicGraphics = this.add.graphics().setDepth(0);

    // 4. Sun at world origin (0, 0)
    this.sunSprite = this.add.image(0, 0, 'sun').setDisplaySize(68, 68).setDepth(2);

    // 5. Planets & labels
    for (const p of PLANETS) {
      const sprite = this.add.image(0, 0, p.spriteKey).setDisplaySize(p.displaySize, p.displaySize).setDepth(5);
      this.planetSprites.set(p.id, sprite);

      const label = this.add
        .text(0, 0, p.name.toUpperCase(), {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#f4f1de',
          stroke: '#0b1026',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0)
        .setDepth(8);
      this.planetLabels.set(p.id, label);
    }

    // 6. Voyager 2 probe sprite
    this.voyagerSprite = this.add.image(0, 0, 'voyager').setDisplaySize(34, 34).setDepth(12);

    // 7. FX particles graphics
    this.fxGraphics = this.add.graphics().setDepth(14);

    // 8. Radio wave light-delay floating label
    this.radioWaveLabel = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#5ec2c6',
        backgroundColor: 'rgba(11, 16, 38, 0.85)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(16)
      .setVisible(false);

    // 9. Camera & responsive layout
    this.cameras.main.centerOn(0, 0);
    this.applyResponsiveLayout(this.scale.width, this.scale.height);

    this.boundResize = (gameSize: Phaser.Structs.Size) => {
      this.applyResponsiveLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResize);

    // 10. Interactive direct-touch / mouse aiming & wheel zoom
    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _go: unknown, _dx: number, dy: number) => {
      if (this.sim.screen !== 'playing' || this.sim.pausedByModal) return;
      this.userZoom = Phaser.Math.Clamp(this.userZoom * (dy > 0 ? 0.92 : 1.09), 0.75, 2.6);
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing' || this.sim.pausedByModal) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const d = Phaser.Math.Distance.Between(worldPt.x, worldPt.y, this.sim.vxPos, this.sim.vyPos);
      // Allow dragging anywhere in the orbital field to steer the aim angle smoothly
      if (d < 520) {
        this.draggingAim = true;
        this.updateAimFromPointer(worldPt.x, worldPt.y);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingAim || !pointer.isDown) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.updateAimFromPointer(worldPt.x, worldPt.y);
    });

    this.input.on('pointerup', () => {
      this.draggingAim = false;
    });

    // 11. Bind simulation FX events
    const onSlingshot = (planetId: PlanetId, boostKmS: number, x: number, y: number) => {
      this.spawnBurst(x, y, 24, 0xf4b942, 70);
      this.spawnCallout(x, y - 26, `+${boostKmS.toFixed(1)} km/s ${PLANET_BY_ID[planetId].name.toUpperCase()} SLINGSHOT!`, '#f4b942');
    };
    const onBurn = (x: number, y: number) => {
      this.spawnBurst(x, y, 16, 0xe07a5f, 55);
      this.spawnCallout(x, y - 22, 'THRUSTER BURN', '#e07a5f');
    };
    const onTapeCapture = (planetId: PlanetId, _disc: string) => {
      const p = getPlanetPosition(PLANET_BY_ID[planetId], this.sim.missionYear);
      this.spawnBurst(p.x, p.y, 10, 0x5ec2c6, 40);
      this.spawnCallout(this.sim.vxPos, this.sim.vyPos - 24, '📼 DATA RECORDED', '#72d687');
    };

    this.sim.on('slingshot', onSlingshot);
    this.sim.on('burn', onBurn);
    this.sim.on('tapeCapture', onTapeCapture);
    this.simListeners = [
      () => this.sim.off('slingshot', onSlingshot),
      () => this.sim.off('burn', onBurn),
      () => this.sim.off('tapeCapture', onTapeCapture),
    ];

    this.events.once('shutdown', () => {
      if (this.boundResize) this.scale.off('resize', this.boundResize);
      this.simListeners.forEach((unsub) => unsub());
      this.simListeners = [];
    });

    // Initial render
    this.syncVisuals(0.016);

    if (this.onReadyCb) {
      this.onReadyCb();
    }
  }

  private updateAimFromPointer(wx: number, wy: number): void {
    const dx = wx - this.sim.vxPos;
    const dy = wy - this.sim.vyPos;
    if (Math.hypot(dx, dy) < 12) return;
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    this.sim.setAim(Math.round(deg * 2) / 2, this.sim.aimThrustPct);
  }

  private drawStaticPosterOrbits(): void {
    const g = this.orbitGraphics;
    g.clear();

    // Subtle radial coordinate crosshairs (retro astronomical poster grid)
    g.lineStyle(1, 0x263566, 0.35);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      g.beginPath();
      g.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
      g.lineTo(Math.cos(a) * (INTERSTELLAR_WORLD_RADIUS + 20), Math.sin(a) * (INTERSTELLAR_WORLD_RADIUS + 20));
      g.strokePath();
    }

    // Concentric planetary orbit rings
    for (const p of PLANETS) {
      g.lineStyle(1.3, 0xf4b942, p.id === 'earth' ? 0.36 : 0.28);
      g.strokeCircle(0, 0, p.worldRadius);

      const auTxt = this.add
        .text(p.worldRadius + 4, 4, `${p.au.toFixed(1)} AU`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '10px',
          color: '#a6b2d4',
        })
        .setAlpha(0.75)
        .setDepth(-8);
      this.orbitLabels.push(auTxt);
    }

    // Interstellar Space boundary dashed circle
    g.lineStyle(1.8, 0x5ec2c6, 0.38);
    const segments = 72;
    for (let i = 0; i < segments; i += 2) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      g.beginPath();
      g.arc(0, 0, INTERSTELLAR_WORLD_RADIUS, a0, a1, false);
      g.strokePath();
    }

    this.interstellarLabel = this.add
      .text(0, -INTERSTELLAR_WORLD_RADIUS - 14, '✦ INTERSTELLAR SPACE BOUNDARY (36 AU) ✦', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#5ec2c6',
      })
      .setOrigin(0.5, 1)
      .setAlpha(0.85)
      .setDepth(-8);
  }

  private applyResponsiveLayout(width: number, height: number): void {
    const cam = this.cameras.main;
    if (!cam) return;

    // Cover background image across entire viewport cleanly
    if (this.bgImage) {
      this.bgImage.setPosition(width * 0.5, height * 0.5);
      const scaleX = width / this.bgImage.width;
      const scaleY = height / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    // Compute base overview zoom so the entire 960-unit solar system fits comfortably above bottom HUD
    const hudReserveH = width < 640 ? 225 : 210;
    const availH = Math.max(240, height - hudReserveH);
    const availW = Math.max(260, width - 32);
    const baseZoom = Math.min(availW / 980, availH / 960);
    cam.setZoom(Phaser.Math.Clamp(baseZoom * this.userZoom, 0.28, 2.4));
  }

  private spawnBurst(x: number, y: number, count: number, color: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.35 + Math.random() * 0.85);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        color,
        size: 2.2 + Math.random() * 2.8,
      });
    }
  }

  private spawnCallout(x: number, y: number, message: string, colorHex: string): void {
    const t = this.add
      .text(x, y, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: colorHex,
        stroke: '#0b1026',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20);
    this.callouts.push({ text: t, age: 0, maxAge: 2.0 });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.pulsePhase += dt * 3.0;

    // Gentle title screen ambient animation
    if (this.sim.screen === 'title') {
      this.sunSprite.rotation += dt * 0.08;
      this.syncVisuals(dt);
      return;
    }

    this.sim.step(dt);
    this.syncVisuals(dt);
  }

  public syncVisuals(dt: number): void {
    const g = this.dynamicGraphics;
    g.clear();

    // Rotate Sun corona slowly
    this.sunSprite.rotation += dt * 0.1;

    // Update planet positions & SOI rings
    const targetLeg = this.sim.targetLeg;
    for (const p of PLANETS) {
      const pos = getPlanetPosition(p, this.sim.missionYear);
      const sprite = this.planetSprites.get(p.id);
      const label = this.planetLabels.get(p.id);
      if (sprite) {
        sprite.setPosition(pos.x, pos.y);
      }
      if (label) {
        label.setPosition(pos.x, pos.y + p.displaySize * 0.5 + 4);
      }

      // Draw Sphere of Influence (SOI) ring for outer planets
      if (p.id !== 'earth') {
        const isTarget = targetLeg === p.id;
        const isVisited = this.sim.visitedPlanets.includes(p.id);
        const isInside = this.sim.inSoiOf === p.id;
        const locked = isTarget && this.sim.trajectoryLocked;

        const ringColor = isInside
          ? 0xf4b942
          : locked
            ? 0x72d687
            : isVisited
              ? 0x5ec2c6
              : isTarget
                ? 0xf4b942
                : 0x4b5c8c;
        const ringAlpha = isInside
          ? 0.85
          : locked
            ? 0.72 + Math.sin(this.pulsePhase * 2) * 0.15
            : isTarget
              ? 0.45 + Math.sin(this.pulsePhase) * 0.12
              : 0.2;

        g.lineStyle(isInside || locked ? 2.4 : 1.4, ringColor, ringAlpha);
        g.strokeCircle(pos.x, pos.y, p.soiRadius);

        if (isInside || locked) {
          g.fillStyle(ringColor, isInside ? 0.16 : 0.08);
          g.fillCircle(pos.x, pos.y, p.soiRadius);
        }
      }
    }

    // Draw Voyager's historical flight trail (gold, glowing amber during gravity-assist slingshots)
    if (this.sim.trail.length > 1) {
      for (let i = 1; i < this.sim.trail.length; i++) {
        const prev = this.sim.trail[i - 1];
        const curr = this.sim.trail[i];
        g.lineStyle(curr.boost ? 4.2 : 2.6, curr.boost ? 0xe07a5f : 0xf4b942, curr.boost ? 0.95 : 0.82);
        g.beginPath();
        g.moveTo(prev.x, prev.y);
        g.lineTo(curr.x, curr.y);
        g.strokePath();
      }
    }

    // Draw live predicted trajectory arc (dotted gold or emerald-green when locked!)
    const pred = this.sim.lastPrediction;
    if (this.sim.screen === 'playing' && pred.points.length > 1) {
      const predColor = pred.lockedTarget ? 0x72d687 : 0xf4b942;
      g.lineStyle(2.0, predColor, pred.lockedTarget ? 0.85 : 0.55);
      for (let i = 0; i < pred.points.length - 1; i += 2) {
        const a = pred.points[i];
        const b = pred.points[i + 1];
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.strokePath();
      }

      // Draw ghost future planet intercept position so player can aim ahead of moving planet!
      if (pred.ghostTargetPos && targetLeg !== 'interstellar') {
        const tp = PLANET_BY_ID[targetLeg];
        const gx = pred.ghostTargetPos.x;
        const gy = pred.ghostTargetPos.y;
        g.lineStyle(1.8, pred.lockedTarget ? 0x72d687 : 0xf4b942, 0.7);
        g.strokeCircle(gx, gy, tp.soiRadius * 0.72);
        // Small crosshair at intercept point
        g.beginPath();
        g.moveTo(gx - 7, gy);
        g.lineTo(gx + 7, gy);
        g.moveTo(gx, gy - 7);
        g.lineTo(gx, gy + 7);
        g.strokePath();
      }
    }

    // Aim vector arrow extending from Voyager when pre-launch or paused
    if (this.sim.screen === 'playing' && (!this.sim.launched || this.sim.timeWarp === 0 || this.draggingAim)) {
      const rad = (this.sim.aimAngleDeg * Math.PI) / 180;
      const len = 34 + (this.sim.aimThrustPct - 40) * 0.35;
      const ax = this.sim.vxPos + Math.cos(rad) * len;
      const ay = this.sim.vyPos + Math.sin(rad) * len;
      g.lineStyle(2.5, 0xe07a5f, 0.9);
      g.beginPath();
      g.moveTo(this.sim.vxPos, this.sim.vyPos);
      g.lineTo(ax, ay);
      g.strokePath();
      g.fillStyle(0xe07a5f, 1);
      g.fillCircle(ax, ay, 4);
    }

    // Draw active DSN Radio Wave Pulses traveling back to Earth!
    const earthPos = getPlanetPosition(PLANET_BY_ID.earth, this.sim.missionYear);
    let showedWaveLabel = false;
    for (const pulse of this.sim.radioPulses) {
      const px = Phaser.Math.Linear(pulse.originX, earthPos.x, pulse.progress);
      const py = Phaser.Math.Linear(pulse.originY, earthPos.y, pulse.progress);

      // Faint beam line
      g.lineStyle(1.4, 0x5ec2c6, 0.32);
      g.beginPath();
      g.moveTo(pulse.originX, pulse.originY);
      g.lineTo(earthPos.x, earthPos.y);
      g.strokePath();

      // Traveling glowing radio wave packet
      const waveAngle = Math.atan2(earthPos.y - pulse.originY, earthPos.x - pulse.originX);
      for (let w = 0; w < 3; w++) {
        g.lineStyle(2.4 - w * 0.5, 0x5ec2c6, 0.92 - w * 0.24);
        g.beginPath();
        g.arc(px, py, 10 + w * 7, waveAngle - 0.7, waveAngle + 0.7, false);
        g.strokePath();
      }
      g.fillStyle(0xf4f1de, 0.95);
      g.fillCircle(px, py, 4);

      if (!showedWaveLabel) {
        showedWaveLabel = true;
        this.radioWaveLabel
          .setPosition(px, py - 18)
          .setText(`📡 DSN SIGNAL · ${formatLightDelay(pulse.lightDelayMin)}`)
          .setVisible(true);
      }
    }
    if (!showedWaveLabel) {
      this.radioWaveLabel.setVisible(false);
    }

    // Update Voyager 2 sprite position & rotation
    this.voyagerSprite.setPosition(this.sim.vxPos, this.sim.vyPos);
    this.voyagerSprite.setRotation(this.sim.launched ? this.sim.headingRad : (this.sim.aimAngleDeg * Math.PI) / 180);

    // Update particles
    this.fxGraphics.clear();
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      const alpha = 1 - pt.life / pt.maxLife;
      this.fxGraphics.fillStyle(pt.color, alpha);
      this.fxGraphics.fillCircle(pt.x, pt.y, pt.size * alpha);
    }

    // Update floating callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.age += dt;
      if (c.age >= c.maxAge) {
        c.text.destroy();
        this.callouts.splice(i, 1);
        continue;
      }
      c.text.y -= dt * 18;
      c.text.setAlpha(Math.min(1, (1 - c.age / c.maxAge) * 1.6));
    }

    // Smooth camera tracking
    const cam = this.cameras.main;
    const width = this.scale.width;
    const height = this.scale.height;
    const hudReserveH = width < 640 ? 255 : 265;
    const availH = Math.max(220, height - hudReserveH);
    const availW = Math.max(240, width - 36);
    const overviewZoom = Math.min(availW / 980, availH / 980);

    if (this.sim.cameraMode === 'follow' && this.sim.screen === 'playing') {
      const targetZoom = Phaser.Math.Clamp(overviewZoom * 2.1 * this.userZoom, 0.7, 2.8);
      cam.setZoom(Phaser.Math.Linear(cam.zoom, targetZoom, Math.min(1, dt * 6)));
      const targetScrollX = this.sim.vxPos - width * 0.5;
      const targetScrollY = this.sim.vyPos - height * 0.5 + 32 / cam.zoom;
      cam.scrollX = Phaser.Math.Linear(cam.scrollX, targetScrollX, Math.min(1, dt * 6));
      cam.scrollY = Phaser.Math.Linear(cam.scrollY, targetScrollY, Math.min(1, dt * 6));
    } else {
      const targetZoom = Phaser.Math.Clamp(overviewZoom * this.userZoom, 0.28, 2.4);
      cam.setZoom(Phaser.Math.Linear(cam.zoom, targetZoom, Math.min(1, dt * 6)));
      // Center solar system cleanly in the open band between top HUD (~96px) and bottom deck (~175px)
      const centerOffsetY = (width < 640 ? 26 : 36) / Math.max(0.3, cam.zoom);
      const targetScrollX = -width * 0.5;
      const targetScrollY = -height * 0.5 + centerOffsetY;
      cam.scrollX = Phaser.Math.Linear(cam.scrollX, targetScrollX, Math.min(1, dt * 6));
      cam.scrollY = Phaser.Math.Linear(cam.scrollY, targetScrollY, Math.min(1, dt * 6));
    }

    // Keep full-bleed background filling 100% of viewport regardless of camera zoom
    if (this.bgImage) {
      this.bgImage.setPosition(width * 0.5, height * 0.5);
      const baseScale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
      this.bgImage.setScale(baseScale / Math.max(0.25, cam.zoom));
    }
  }
}
