import Phaser from 'phaser';
import { WORLDS } from '../data/solarData';
import { WorldSpec } from '../types';

interface WeatherParticle {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  alpha: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  kind: 'drop' | 'flake' | 'streak' | 'diamond' | 'vortex';
}

export class WeatherRadarScene extends Phaser.Scene {
  private backdrop!: Phaser.GameObjects.Image;
  private planetSprite!: Phaser.GameObjects.Image;
  private radarGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  private currentWorld: WorldSpec = WORLDS[0];
  private radarCenterX = 320;
  private radarCenterY = 360;
  private radarRadius = 140;
  private sweepAngle = 0;
  private satAngle = 0;
  private pulseTime = 0;
  private spikeFlash = 0;
  private successBurst = 0;
  private particles: WeatherParticle[] = [];

  private resizeHandler?: () => void;

  constructor() {
    super('WeatherRadarScene');
  }

  public preload(): void {
    this.load.image('studio_backdrop', 'assets/backgrounds/studio_backdrop.png');
    for (const w of WORLDS) {
      this.load.image(w.spriteKey, `assets/sprites/${w.spriteKey}.png`);
    }
  }

  public create(): void {
    this.particles = [];
    this.sweepAngle = 0;
    this.satAngle = 0;
    this.pulseTime = 0;
    this.spikeFlash = 0;
    this.successBurst = 0;

    this.backdrop = this.add.image(0, 0, 'studio_backdrop').setOrigin(0.5, 0.5);
    this.radarGfx = this.add.graphics();
    this.planetSprite = this.add
      .image(this.radarCenterX, this.radarCenterY, this.currentWorld.spriteKey)
      .setOrigin(0.5, 0.5);
    this.fxGfx = this.add.graphics();

    this.seedParticles();
    this.updateLayout();

    this.resizeHandler = () => this.updateLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });
  }

  public setWorld(world: WorldSpec): void {
    this.currentWorld = world;
    if (this.planetSprite && this.textures.exists(world.spriteKey)) {
      this.planetSprite.setTexture(world.spriteKey);
      this.planetSprite.setAngle(0);
    }
    this.seedParticles();
    this.updateLayout();
  }

  public triggerSpikeAlert(): void {
    this.spikeFlash = 1.0;
    if (this.cameras?.main) {
      this.cameras.main.shake(260, 0.006);
    }
  }

  public triggerSuccessBurst(): void {
    this.successBurst = 1.0;
  }

  public updateLayout(): void {
    if (!this.backdrop || !this.planetSprite) return;
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover-scale backdrop
    const bgScale = Math.max(w / this.backdrop.width, h / this.backdrop.height);
    this.backdrop.setPosition(w / 2, h / 2).setScale(bgScale);

    // Measure DOM #radar-viewport-slot so the planet aligns cleanly in the open radar stage
    const slot = document.getElementById('radar-viewport-slot');
    if (slot) {
      const rect = slot.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        this.radarCenterX = rect.left + rect.width * 0.5;
        this.radarCenterY = rect.top + rect.height * 0.5;
        const minDim = Math.min(rect.width, rect.height);
        this.radarRadius = Math.max(46, Math.min(185, minDim * 0.44));
      } else {
        this.fallbackLayout(w, h);
      }
    } else {
      this.fallbackLayout(w, h);
    }

    this.planetSprite.setPosition(this.radarCenterX, this.radarCenterY);
    const targetDiameter = this.radarRadius * 1.56 * this.currentWorld.spriteScale;
    const texW = this.planetSprite.width || 512;
    this.planetSprite.setScale(targetDiameter / texW);
  }

  private fallbackLayout(w: number, h: number): void {
    const portrait = h > w;
    this.radarCenterX = portrait ? w * 0.5 : w * 0.27;
    this.radarCenterY = portrait ? h * 0.23 : h * 0.5;
    this.radarRadius = Math.max(54, Math.min(w, h) * (portrait ? 0.19 : 0.25));
  }

  private seedParticles(): void {
    this.particles = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      this.particles.push(this.makeParticle(true));
    }
  }

  private makeParticle(randomPhase: boolean): WeatherParticle {
    const eff = this.currentWorld.weatherEffect;
    const angle = Math.random() * Math.PI * 2;
    const rFactor = 0.25 + Math.random() * 0.85;
    const maxLife = 1.1 + Math.random() * 1.3;
    const life = randomPhase ? Math.random() * maxLife : 0;

    switch (eff) {
      case 'water_rain':
        return {
          angle,
          radius: rFactor,
          speed: 0.9 + Math.random() * 0.7,
          size: 3 + Math.random() * 2,
          alpha: 0.8,
          vx: -14,
          vy: 56,
          life,
          maxLife,
          color: 0x38bdf8,
          kind: 'drop'
        };
      case 'dust_dryice':
        return {
          angle,
          radius: rFactor,
          speed: 1.4 + Math.random() * 1.2,
          size: 2.5 + Math.random() * 2.5,
          alpha: 0.85,
          vx: 25,
          vy: 15,
          life,
          maxLife,
          color: Math.random() > 0.45 ? 0xfb923c : 0xe0f2fe,
          kind: Math.random() > 0.45 ? 'vortex' : 'flake'
        };
      case 'acid_virga':
        return {
          angle,
          radius: rFactor,
          speed: 1.8 + Math.random() * 0.8,
          size: 3.5,
          alpha: 0.9,
          vx: 38,
          vy: 30,
          life,
          maxLife: 0.9 + Math.random() * 0.6,
          color: 0xfacc15,
          kind: 'streak'
        };
      case 'methane_monsoon':
        return {
          angle,
          radius: rFactor,
          speed: 0.65 + Math.random() * 0.4,
          size: 4 + Math.random() * 2,
          alpha: 0.85,
          vx: -8,
          vy: 34,
          life,
          maxLife,
          color: 0xf59e0b,
          kind: 'drop'
        };
      case 'ammonia_mushball':
        return {
          angle,
          radius: rFactor,
          speed: 1.5 + Math.random() * 1.0,
          size: 4 + Math.random() * 3,
          alpha: 0.85,
          vx: 44,
          vy: 22,
          life,
          maxLife,
          color: Math.random() > 0.35 ? 0xe9d5ff : 0xfb7185,
          kind: 'flake'
        };
      case 'helium_hex':
        return {
          angle,
          radius: 0.55 + Math.random() * 0.5,
          speed: 1.3 + Math.random() * 0.6,
          size: 3 + Math.random() * 2,
          alpha: 0.85,
          vx: 0,
          vy: 0,
          life,
          maxLife,
          color: 0xfde047,
          kind: 'vortex'
        };
      case 'uranus_diamond':
        return {
          angle,
          radius: rFactor,
          speed: 1.1 + Math.random() * 0.7,
          size: 4 + Math.random() * 2,
          alpha: 0.9,
          vx: 16,
          vy: 42,
          life,
          maxLife,
          color: 0x5eead4,
          kind: 'diamond'
        };
      case 'neptune_supersonic':
      default:
        return {
          angle,
          radius: rFactor,
          speed: 3.1 + Math.random() * 1.6,
          size: 4.5 + Math.random() * 2.5,
          alpha: 0.95,
          vx: 95,
          vy: 38,
          life,
          maxLife: 0.85 + Math.random() * 0.6,
          color: Math.random() > 0.4 ? 0xbae6fd : 0x60a5fa,
          kind: Math.random() > 0.4 ? 'diamond' : 'streak'
        };
    }
  }

  public stepSimulation(dt: number): void {
    this.pulseTime += dt;
    this.sweepAngle = (this.sweepAngle + dt * 1.35) % (Math.PI * 2);
    this.satAngle = (this.satAngle + dt * 0.55) % (Math.PI * 2);

    if (this.spikeFlash > 0) {
      this.spikeFlash = Math.max(0, this.spikeFlash - dt * 1.4);
    }
    if (this.successBurst > 0) {
      this.successBurst = Math.max(0, this.successBurst - dt * 1.2);
    }

    if (this.planetSprite) {
      const spinRate =
        this.currentWorld.id === 'venus'
          ? 7.5
          : this.currentWorld.id === 'neptune'
            ? 9.5
            : 3.2;
      this.planetSprite.angle += dt * spinRate;
    }

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life += dt;
      p.angle += dt * p.speed;
      if (p.life >= p.maxLife) {
        this.particles[i] = this.makeParticle(false);
      }
    }

    this.drawRadar();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private drawRadar(): void {
    if (!this.radarGfx || !this.fxGfx) return;

    const cx = this.radarCenterX;
    const cy = this.radarCenterY;
    const r = this.radarRadius;
    const tint = this.spikeFlash > 0.1 ? 0xef4444 : this.currentWorld.radarTint;

    // Behind-planet radar rings & grid
    this.radarGfx.clear();

    // Outer glow ring
    this.radarGfx.lineStyle(2, tint, 0.45 + 0.25 * Math.sin(this.pulseTime * 3));
    this.radarGfx.strokeCircle(cx, cy, r * 1.06);

    // Concentric range rings
    this.radarGfx.lineStyle(1, tint, 0.22);
    this.radarGfx.strokeCircle(cx, cy, r * 0.85);
    this.radarGfx.strokeCircle(cx, cy, r * 1.24);

    // Crosshairs
    this.radarGfx.lineStyle(1, tint, 0.2);
    this.radarGfx.lineBetween(cx - r * 1.28, cy, cx + r * 1.28, cy);
    this.radarGfx.lineBetween(cx, cy - r * 1.28, cx, cy + r * 1.28);

    // Orbiting Weather Satellite
    const satX = cx + Math.cos(this.satAngle) * r * 1.16;
    const satY = cy + Math.sin(this.satAngle) * r * 1.16;
    this.radarGfx.fillStyle(0xfbbf24, 0.95);
    this.radarGfx.fillCircle(satX, satY, 4.5);
    this.radarGfx.lineStyle(1.5, 0xfef08a, 0.7);
    this.radarGfx.strokeCircle(satX, satY, 8 + Math.sin(this.pulseTime * 6) * 2);

    // Foreground radar sweep + exotic weather particles
    this.fxGfx.clear();

    // Sweeping Doppler wedge
    const wedgeSpan = 0.45;
    this.fxGfx.fillStyle(tint, 0.14);
    this.fxGfx.slice(
      cx,
      cy,
      r * 1.05,
      this.sweepAngle - wedgeSpan,
      this.sweepAngle,
      false
    );
    this.fxGfx.fillPath();

    // Leading sweep line
    this.fxGfx.lineStyle(2, tint, 0.72);
    this.fxGfx.lineBetween(
      cx,
      cy,
      cx + Math.cos(this.sweepAngle) * r * 1.05,
      cy + Math.sin(this.sweepAngle) * r * 1.05
    );

    // Exotic weather particles orbiting / precipitating across the globe
    for (const p of this.particles) {
      const progress = p.life / p.maxLife;
      const fade = Math.sin(progress * Math.PI);
      const a = p.alpha * fade;

      const baseR = p.radius * r * 0.78;
      let px = cx + Math.cos(p.angle) * baseR;
      let py = cy + Math.sin(p.angle) * baseR;

      if (p.kind === 'drop' || p.kind === 'streak' || p.kind === 'diamond') {
        px += p.vx * (progress - 0.5) * 0.55;
        py += p.vy * (progress - 0.5) * 0.55;
      }

      if (p.kind === 'drop') {
        this.fxGfx.lineStyle(2, p.color, a);
        this.fxGfx.lineBetween(px, py, px + p.vx * 0.12, py + p.vy * 0.16);
      } else if (p.kind === 'streak') {
        // Virga / supersonic streaks fade out quickly
        this.fxGfx.lineStyle(2.2, p.color, a * (1 - progress * 0.5));
        this.fxGfx.lineBetween(px, py, px - p.vx * 0.18, py - p.vy * 0.12);
      } else if (p.kind === 'diamond') {
        // Sparkling diamond hailstone
        const s = p.size;
        this.fxGfx.fillStyle(0xffffff, a);
        this.fxGfx.lineStyle(1, p.color, a);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(px, py - s);
        this.fxGfx.lineTo(px + s * 0.7, py);
        this.fxGfx.lineTo(px, py + s);
        this.fxGfx.lineTo(px - s * 0.7, py);
        this.fxGfx.closePath();
        this.fxGfx.fillPath();
        this.fxGfx.strokePath();
      } else {
        // Flake or vortex speck
        this.fxGfx.fillStyle(p.color, a);
        this.fxGfx.fillCircle(px, py, p.size * 0.65);
      }
    }

    // Sudden Pressure Spike expanding red pulse ring
    if (this.spikeFlash > 0) {
      const expand = (1 - this.spikeFlash) * r * 0.55;
      this.fxGfx.lineStyle(4, 0xef4444, this.spikeFlash * 0.9);
      this.fxGfx.strokeCircle(cx, cy, r * 0.9 + expand);
    }

    // Broadcast Success expanding emerald pulse ring
    if (this.successBurst > 0) {
      const expand = (1 - this.successBurst) * r * 0.65;
      this.fxGfx.lineStyle(4, 0x34d399, this.successBurst * 0.95);
      this.fxGfx.strokeCircle(cx, cy, r * 0.85 + expand);
    }
  }
}
