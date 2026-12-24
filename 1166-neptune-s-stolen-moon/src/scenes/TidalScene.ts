import Phaser from 'phaser';
import { gameAudio } from '../audio';
import { gameStore } from '../store';

interface RingShard {
  radius: number;
  angle: number;
  speed: number;
  size: number;
  color: number;
  alpha: number;
}

export class TidalScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private gfx!: Phaser.GameObjects.Graphics;
  private neptune!: Phaser.GameObjects.Image;
  private triton!: Phaser.GameObjects.Image;

  private labelRoche!: Phaser.GameObjects.Text;
  private labelTelemetry!: Phaser.GameObjects.Text;

  private centerX = 640;
  private centerY = 360;
  private worldScale = 1;

  // Orbital parameters (normalized virtual units)
  private readonly neptuneRadius = 58;
  private readonly rocheRadius = 114;
  private readonly initialOrbitRadius = 248;

  private orbitRadius = 248;
  private orbitAngle = -0.6;
  private yearsByr = 0; // Billions of years elapsed (target ~3.6 Byr at 1.0x drag)
  private spiralTrail: Array<{ x: number; y: number }> = [];
  private ringShards: RingShard[] = [];

  public running = false;
  public shattered = false;
  public tidalDrag = 1.0;
  public timeScale = 1.0;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'TidalScene' });
  }

  init(): void {
    this.running = false;
    this.shattered = false;
    this.orbitRadius = this.initialOrbitRadius;
    this.orbitAngle = -0.6;
    this.yearsByr = 0;
    this.spiralTrail = [];
    this.ringShards = [];
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.bgTile = this.add.tileSprite(0, 0, w, h, 'space_cobalt').setOrigin(0, 0).setDepth(0);
    this.gfx = this.add.graphics().setDepth(3);
    this.neptune = this.add.image(0, 0, 'neptune').setDepth(5);
    this.triton = this.add.image(0, 0, 'triton').setDepth(6);

    const textStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#38E8FF',
      stroke: '#07112B',
      strokeThickness: 3,
    };

    this.labelRoche = this.add.text(0, 0, 'ROCHE LIMIT (60,000 km)', { ...textStyle, color: '#FF6B9D' }).setOrigin(0.5).setDepth(8);
    this.labelTelemetry = this.add
      .text(0, 0, '', { ...textStyle, fontSize: '14px', color: '#FFD1E8', align: 'center' })
      .setOrigin(0.5)
      .setDepth(8);

    this.applyLayout(w, h);
    this.emitTelemetry();

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
    });
  }

  private applyLayout(width: number, height: number): void {
    this.bgTile.setSize(width, height);
    this.centerX = width * 0.5;
    this.centerY = height * 0.49;
    this.worldScale = Phaser.Math.Clamp(Math.min(width / 680, height / 560), 0.46, 1.25);

    this.neptune.setPosition(this.centerX, this.centerY);
    this.neptune.setDisplaySize(this.neptuneRadius * 2.1 * this.worldScale, this.neptuneRadius * 2.1 * this.worldScale);

    const tSize = 36 * this.worldScale;
    this.triton.setDisplaySize(tSize, tSize);

    this.labelRoche.setPosition(this.centerX, this.centerY - (this.rocheRadius + 16) * this.worldScale);
    this.labelTelemetry.setPosition(this.centerX, this.centerY + (this.initialOrbitRadius + 24) * this.worldScale);
  }

  public setParams(tidalDrag: number, timeScale: number): void {
    this.tidalDrag = Phaser.Math.Clamp(tidalDrag, 0.4, 2.6);
    this.timeScale = Phaser.Math.Clamp(timeScale, 0.5, 4.0);
  }

  public toggleRunning(): boolean {
    if (this.shattered) {
      this.resetOrbit();
    }
    this.running = !this.running;
    if (this.running) {
      gameAudio.playSfx('launch', { rate: 0.9 });
    }
    return this.running;
  }

  public startProjection(): void {
    if (this.shattered) {
      this.resetOrbit();
    }
    this.running = true;
  }

  public resetOrbit(): void {
    this.running = false;
    this.shattered = false;
    this.orbitRadius = this.initialOrbitRadius;
    this.orbitAngle = -0.6;
    this.yearsByr = 0;
    this.spiralTrail = [];
    this.ringShards = [];
    this.triton.setVisible(true);
    this.emitTelemetry();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSim(dt);
  }

  public stepSim(dt: number): void {
    this.bgTile.tilePositionX += 4 * dt;
    this.neptune.rotation -= 0.14 * dt; // Neptune spins prograde (counter-clockwise)

    if (!this.shattered) {
      // Triton orbits retrograde (clockwise -> angle increases in screen coords)
      const keplerSpeed = 1.25 * Math.pow(this.initialOrbitRadius / Math.max(this.orbitRadius, 60), 1.35);
      const effectiveSpeed = this.running ? keplerSpeed * (1 + this.timeScale * 0.75) : keplerSpeed * 0.45;
      this.orbitAngle += effectiveSpeed * dt;

      if (this.running) {
        // Tidal decay accelerates as Triton gets closer to Neptune (inverse power law)
        const proximityFactor = Math.pow(this.initialOrbitRadius / Math.max(this.orbitRadius, 80), 1.45);
        const decayRate = 11.5 * this.tidalDrag * this.timeScale * proximityFactor;
        this.orbitRadius = Math.max(this.rocheRadius - 2, this.orbitRadius - decayRate * dt);
        this.yearsByr += 0.36 * this.timeScale * dt;

        const wx = Math.cos(this.orbitAngle) * this.orbitRadius;
        const wy = Math.sin(this.orbitAngle) * this.orbitRadius;
        if (
          this.spiralTrail.length === 0 ||
          Phaser.Math.Distance.Between(
            this.spiralTrail[this.spiralTrail.length - 1].x,
            this.spiralTrail[this.spiralTrail.length - 1].y,
            wx,
            wy
          ) > 6
        ) {
          this.spiralTrail.push({ x: wx, y: wy });
          if (this.spiralTrail.length > 260) this.spiralTrail.shift();
        }

        if (this.orbitRadius <= this.rocheRadius) {
          this.shatterIntoRings();
        }
      }

      const tx = this.centerX + Math.cos(this.orbitAngle) * this.orbitRadius * this.worldScale;
      const ty = this.centerY + Math.sin(this.orbitAngle) * this.orbitRadius * this.worldScale;
      this.triton.setPosition(tx, ty);
      this.triton.setVisible(true);

      gameStore.playerPos = {
        x: Math.round(Math.cos(this.orbitAngle) * this.orbitRadius),
        y: Math.round(Math.sin(this.orbitAngle) * this.orbitRadius),
        vx: 0,
        vy: 0,
      };
    } else {
      for (const s of this.ringShards) {
        s.angle += s.speed * dt;
      }
    }

    this.renderOrbitalDiagram();
    this.emitTelemetry();
  }

  private shatterIntoRings(): void {
    this.shattered = true;
    this.running = false;
    this.triton.setVisible(false);
    gameAudio.playSfx('roche_shatter');
    this.cameras.main.shake(320, 0.01);

    // Spawn 180 frosty-pink & cyan icy ring fragments
    this.ringShards = [];
    for (let i = 0; i < 180; i++) {
      const band = this.rocheRadius + (Math.random() - 0.5) * 34;
      const spread = (Math.random() - 0.5) * Math.PI * 2;
      this.ringShards.push({
        radius: band,
        angle: this.orbitAngle + spread * 0.25 + (i / 180) * Math.PI * 2,
        speed: 1.55 + Math.random() * 0.75,
        size: 1.8 + Math.random() * 2.8,
        color: Math.random() < 0.62 ? 0xffd1e8 : 0x38e8ff,
        alpha: 0.55 + Math.random() * 0.45,
      });
    }

    const firstTime = !gameStore.save.rocheReached;
    gameStore.save.rocheReached = true;
    gameStore.addReward(firstTime ? 120 : 35, firstTime ? 300 : 90);
    gameStore.unlockChapter(5);
    gameStore.emit('toast', 'Roche Limit Crossed! Triton formed a dazzling new ring system around Neptune!');
  }

  private renderOrbitalDiagram(): void {
    this.gfx.clear();

    // Initial orbit reference ring
    this.gfx.lineStyle(1, 0x38e8ff, 0.22);
    this.gfx.strokeCircle(this.centerX, this.centerY, this.initialOrbitRadius * this.worldScale);

    // Glowing Roche Limit danger ring
    this.gfx.lineStyle(2.5, 0xff6b9d, 0.75);
    this.gfx.strokeCircle(this.centerX, this.centerY, this.rocheRadius * this.worldScale);

    // Spiral decay trail
    if (this.spiralTrail.length > 1) {
      this.gfx.lineStyle(2.2, 0x38e8ff, 0.72);
      this.gfx.beginPath();
      this.gfx.moveTo(
        this.centerX + this.spiralTrail[0].x * this.worldScale,
        this.centerY + this.spiralTrail[0].y * this.worldScale
      );
      for (let i = 1; i < this.spiralTrail.length; i++) {
        this.gfx.lineTo(
          this.centerX + this.spiralTrail[i].x * this.worldScale,
          this.centerY + this.spiralTrail[i].y * this.worldScale
        );
      }
      this.gfx.strokePath();
    }

    // Tidal drag tether arc showing Neptune's backward tidal bulge pulling on Triton
    if (!this.shattered) {
      const tx = this.centerX + Math.cos(this.orbitAngle) * this.orbitRadius * this.worldScale;
      const ty = this.centerY + Math.sin(this.orbitAngle) * this.orbitRadius * this.worldScale;
      const bulgeAngle = this.orbitAngle - 0.32;
      const bx = this.centerX + Math.cos(bulgeAngle) * this.neptuneRadius * this.worldScale;
      const by = this.centerY + Math.sin(bulgeAngle) * this.neptuneRadius * this.worldScale;

      this.gfx.lineStyle(2, 0xf4b8d4, 0.45);
      this.gfx.beginPath();
      this.gfx.moveTo(bx, by);
      this.gfx.lineTo(tx, ty);
      this.gfx.strokePath();
    } else {
      // Render new Triton ring system!
      this.gfx.lineStyle(14 * this.worldScale, 0xf4b8d4, 0.16);
      this.gfx.strokeCircle(this.centerX, this.centerY, this.rocheRadius * this.worldScale);

      for (const s of this.ringShards) {
        const sx = this.centerX + Math.cos(s.angle) * s.radius * this.worldScale;
        const sy = this.centerY + Math.sin(s.angle) * s.radius * this.worldScale;
        this.gfx.fillStyle(s.color, s.alpha);
        this.gfx.fillCircle(sx, sy, s.size * this.worldScale);
      }
    }
  }

  private emitTelemetry(): void {
    const frac = Phaser.Math.Clamp(
      (this.orbitRadius - this.rocheRadius) / (this.initialOrbitRadius - this.rocheRadius),
      0,
      1
    );
    const distanceKm = Math.round(60000 + frac * (354759 - 60000));
    const stressPct = Math.round((1 - frac) * 100);

    if (this.shattered) {
      this.labelTelemetry.setText(
        `RING SYSTEM FORMED • Elapsed: ${this.yearsByr.toFixed(2)} Billion Years • Tidal Stress: 100%`
      );
    } else {
      this.labelTelemetry.setText(
        `Orbit Distance: ${distanceKm.toLocaleString()} km  •  Elapsed: ${this.yearsByr.toFixed(2)} Byr  •  Tidal Stress: ${stressPct}%`
      );
    }

    gameStore.emit('tidalTelemetry', distanceKm, this.yearsByr, stressPct, this.shattered);
  }
}
