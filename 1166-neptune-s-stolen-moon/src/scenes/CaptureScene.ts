import Phaser from 'phaser';
import { gameAudio } from '../audio';
import { gameStore } from '../store';

interface OrigMoon {
  sprite: Phaser.GameObjects.Image;
  radius: number;
  angle: number;
  speed: number;
  scattered: boolean;
  vx: number;
  vy: number;
  x: number;
  y: number;
  trail: Array<{ x: number; y: number }>;
}

interface Vec2 {
  x: number;
  y: number;
}

export class CaptureScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private orbitGfx!: Phaser.GameObjects.Graphics;
  private trailGfx!: Phaser.GameObjects.Graphics;
  private neptune!: Phaser.GameObjects.Image;
  private triton!: Phaser.GameObjects.Image;
  private twin!: Phaser.GameObjects.Image;
  private labelNeptune!: Phaser.GameObjects.Text;
  private labelTriton!: Phaser.GameObjects.Text;
  private labelTwin!: Phaser.GameObjects.Text;
  private labelHint!: Phaser.GameObjects.Text;

  private origMoons: OrigMoon[] = [];

  // Layout coordinates (virtual world centered at 0,0, mapped to screen center)
  private centerX = 640;
  private centerY = 360;
  private worldScale = 1;

  // Physics constants (virtual world units)
  private readonly GM = 9800000;
  private readonly neptuneRadius = 56;
  private readonly spawnX = -320;
  private readonly spawnY = -145;

  // Player controls
  public angleDeg = -32;
  public launchSpeed = 248;
  public showHint = false;

  // Simulation state
  private simMode: 'aiming' | 'approaching' | 'split' | 'captured' | 'failed' = 'aiming';
  private pairPos: Vec2 = { x: -320, y: -145 };
  private pairVel: Vec2 = { x: 0, y: 0 };
  private pairSpin = 0;

  private tritonPos: Vec2 = { x: -320, y: -145 };
  private tritonVel: Vec2 = { x: 0, y: 0 };
  private twinPos: Vec2 = { x: -320, y: -145 };
  private twinVel: Vec2 = { x: 0, y: 0 };

  private tritonTrail: Vec2[] = [];
  private twinTrail: Vec2[] = [];
  private elapsedSinceSplit = 0;
  private orbitSweepRad = 0;
  private lastTritonAngle = 0;
  private draggingAim = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'CaptureScene' });
  }

  init(): void {
    this.simMode = 'aiming';
    this.origMoons = [];
    this.tritonTrail = [];
    this.twinTrail = [];
    this.elapsedSinceSplit = 0;
    this.orbitSweepRad = 0;
    this.draggingAim = false;
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.bgTile = this.add.tileSprite(0, 0, w, h, 'space_cobalt').setOrigin(0, 0).setDepth(0);
    this.orbitGfx = this.add.graphics().setDepth(2);
    this.trailGfx = this.add.graphics().setDepth(3);

    this.neptune = this.add.image(0, 0, 'neptune').setDepth(5);
    this.triton = this.add.image(0, 0, 'triton').setDepth(7);
    this.twin = this.add.image(0, 0, 'twin_dwarf').setDepth(6);

    const moonSpecs = [
      { radius: 112, angle: 0.4, speed: 0.92, scale: 0.085 },
      { radius: 152, angle: 2.1, speed: 0.68, scale: 0.095 },
      { radius: 196, angle: 3.9, speed: 0.52, scale: 0.08 },
      { radius: 244, angle: 5.4, speed: 0.41, scale: 0.1 },
    ];
    for (const spec of moonSpecs) {
      const sprite = this.add.image(0, 0, 'orig_moon').setDepth(5).setScale(spec.scale);
      this.origMoons.push({
        sprite,
        radius: spec.radius,
        angle: spec.angle,
        speed: spec.speed,
        scattered: false,
        vx: 0,
        vy: 0,
        x: Math.cos(spec.angle) * spec.radius,
        y: Math.sin(spec.angle) * spec.radius,
        trail: [],
      });
    }

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#F3F8FF',
      stroke: '#07112B',
      strokeThickness: 3,
    };

    this.labelNeptune = this.add.text(0, 0, 'NEPTUNE', { ...labelStyle, color: '#38E8FF' }).setOrigin(0.5).setDepth(10);
    this.labelTriton = this.add.text(0, 0, 'TRITON', { ...labelStyle, color: '#FFD1E8' }).setOrigin(0.5).setDepth(10);
    this.labelTwin = this.add.text(0, 0, 'TWIN', { ...labelStyle, color: '#B6C9E8' }).setOrigin(0.5).setDepth(10);
    this.labelHint = this.add
      .text(0, 0, 'RETROGRADE CAPTURE ZONE ↻', { ...labelStyle, fontSize: '12px', color: '#38E8FF' })
      .setOrigin(0.5)
      .setDepth(10)
      .setVisible(false);

    // Direct canvas drag-to-aim interaction
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.simMode !== 'aiming' || gameStore.screen !== 'playing' || gameStore.modalOpen) return;
      const world = this.screenToWorld(pointer.x, pointer.y);
      const dist = Phaser.Math.Distance.Between(world.x, world.y, this.spawnX, this.spawnY);
      if (dist < 170) {
        this.draggingAim = true;
        this.updateAimFromPointer(pointer);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingAim || this.simMode !== 'aiming') return;
      this.updateAimFromPointer(pointer);
    });

    this.input.on('pointerup', () => {
      this.draggingAim = false;
    });

    this.resetBinary();
    this.applyLayout(w, h);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });
  }

  private applyLayout(width: number, height: number): void {
    this.bgTile.setSize(width, height);
    this.centerX = width * 0.52;
    this.centerY = height * 0.5;
    const minDim = Math.min(width / 820, height / 580);
    this.worldScale = Phaser.Math.Clamp(minDim, 0.42, 1.25);

    this.neptune.setPosition(this.centerX, this.centerY);
    this.neptune.setDisplaySize(this.neptuneRadius * 2.12 * this.worldScale, this.neptuneRadius * 2.12 * this.worldScale);
    this.labelNeptune.setPosition(this.centerX, this.centerY + this.neptuneRadius * 1.18 * this.worldScale);

    const tritonPx = 38 * this.worldScale;
    this.triton.setDisplaySize(tritonPx, tritonPx);
    const twinPx = 33 * this.worldScale;
    this.twin.setDisplaySize(twinPx, twinPx);

    for (const m of this.origMoons) {
      const sz = 20 * this.worldScale;
      m.sprite.setDisplaySize(sz, sz);
    }
  }

  private worldToScreen(wx: number, wy: number): Vec2 {
    return {
      x: this.centerX + wx * this.worldScale,
      y: this.centerY + wy * this.worldScale,
    };
  }

  private screenToWorld(sx: number, sy: number): Vec2 {
    return {
      x: (sx - this.centerX) / this.worldScale,
      y: (sy - this.centerY) / this.worldScale,
    };
  }

  private updateAimFromPointer(pointer: Phaser.Input.Pointer): void {
    const world = this.screenToWorld(pointer.x, pointer.y);
    const dx = world.x - this.spawnX;
    const dy = world.y - this.spawnY;
    if (Math.hypot(dx, dy) < 18) return;
    // Base direction points toward Neptune from spawn
    const baseAngle = Math.atan2(-this.spawnY, -this.spawnX);
    const aimAngle = Math.atan2(dy, dx);
    let diffDeg = Phaser.Math.RadToDeg(Phaser.Math.Angle.Wrap(aimAngle - baseAngle));
    diffDeg = Phaser.Math.Clamp(Math.round(diffDeg), -55, 55);
    const speed = Phaser.Math.Clamp(Math.round(Math.hypot(dx, dy) * 1.45), 150, 310);
    this.angleDeg = diffDeg;
    this.launchSpeed = speed;
    gameStore.emit('stateChanged');
  }

  public setAimParams(angleDeg: number, speed: number): void {
    this.angleDeg = Phaser.Math.Clamp(angleDeg, -55, 55);
    this.launchSpeed = Phaser.Math.Clamp(speed, 150, 310);
  }

  public toggleHint(): boolean {
    this.showHint = !this.showHint;
    return this.showHint;
  }

  public resetBinary(): void {
    this.simMode = 'aiming';
    this.pairPos = { x: this.spawnX, y: this.spawnY };
    this.pairVel = { x: 0, y: 0 };
    this.tritonTrail = [];
    this.twinTrail = [];
    this.elapsedSinceSplit = 0;
    this.orbitSweepRad = 0;

    for (const m of this.origMoons) {
      m.scattered = false;
      m.trail = [];
      m.x = Math.cos(m.angle) * m.radius;
      m.y = Math.sin(m.angle) * m.radius;
    }

    gameStore.emit(
      'captureStatus',
      'Aim the Kuiper Belt binary pair past Neptune’s lower side so Triton gets captured backwards (clockwise)!'
    );
  }

  public launchBinary(): void {
    if (this.simMode === 'approaching' || this.simMode === 'split') return;
    this.resetBinary();
    const baseAngle = Math.atan2(-this.spawnY, -this.spawnX);
    // Positive angleDeg aims below Neptune (retrograde clockwise side)
    // Wait: let's check sign! Spawn is (-320, -145). Vector to Neptune is (+320, +145), angle ~ +24.4 deg.
    // To pass BELOW Neptune (y > 0 when x ~ 0), we want a MORE POSITIVE angle (+15° to +45° offset? Let's check!).
    // Actually let's check: at (0, +150) moving right (+vx, 0): rx*vy - ry*vx = 0 - 150*vx < 0 (COUNTER-CLOCKWISE!).
    // At (0, -150) moving right (+vx, 0): rx*vy - ry*vx = 0 - (-150)*vx > 0 (CLOCKWISE = RETROGRADE!).
    // AHA! Good thing we checked the math!
    // Passing ABOVE Neptune (y < 0) while moving left-to-right (+vx) curves downward around the right side = CLOCKWISE (Retrograde)!
    // Passing BELOW Neptune (y > 0) while moving left-to-right (+vx) curves upward around the right side = COUNTER-CLOCKWISE (Prograde)!
    // So negative angleDeg (-24° default) aims ABOVE Neptune → CLOCKWISE (Retrograde)! That matches our default slider value -24°!
    const launchRad = baseAngle + Phaser.Math.DegToRad(this.angleDeg);
    this.pairVel = {
      x: Math.cos(launchRad) * this.launchSpeed,
      y: Math.sin(launchRad) * this.launchSpeed,
    };
    this.simMode = 'approaching';
    gameAudio.playSfx('launch');
    gameStore.emit('captureStatus', 'Binary dwarf-planet pair approaching Neptune’s gravity well...');
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSim(dt);
  }

  public stepSim(dt: number): void {
    this.bgTile.tilePositionX += 5 * dt;
    this.bgTile.tilePositionY += 2 * dt;
    this.neptune.rotation += 0.05 * dt;
    this.pairSpin += 2.8 * dt;

    // Update Neptune's original prograde moons (counter-clockwise: angle decreases in screen coords)
    for (const m of this.origMoons) {
      if (!m.scattered) {
        m.angle -= m.speed * dt;
        m.x = Math.cos(m.angle) * m.radius;
        m.y = Math.sin(m.angle) * m.radius;
      } else {
        const r = Math.hypot(m.x, m.y);
        if (r > 35) {
          const acc = -this.GM / (r * r * r);
          m.vx += m.x * acc * dt;
          m.vy += m.y * acc * dt;
        }
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.trail.length === 0 || Phaser.Math.Distance.Between(m.trail[m.trail.length - 1].x, m.trail[m.trail.length - 1].y, m.x, m.y) > 8) {
          m.trail.push({ x: m.x, y: m.y });
          if (m.trail.length > 42) m.trail.shift();
        }
      }
      const sp = this.worldToScreen(m.x, m.y);
      m.sprite.setPosition(sp.x, sp.y);
    }

    if (this.simMode === 'aiming') {
      const sep = 19;
      this.tritonPos = {
        x: this.pairPos.x + Math.cos(this.pairSpin) * sep,
        y: this.pairPos.y + Math.sin(this.pairSpin) * sep,
      };
      this.twinPos = {
        x: this.pairPos.x - Math.cos(this.pairSpin) * sep,
        y: this.pairPos.y - Math.sin(this.pairSpin) * sep,
      };
    } else if (this.simMode === 'approaching') {
      const subSteps = 4;
      const h = dt / subSteps;
      for (let i = 0; i < subSteps; i++) {
        const r = Math.hypot(this.pairPos.x, this.pairPos.y);
        if (r < this.neptuneRadius + 12) {
          this.handleFailure('Crash! The binary pair plunged straight into Neptune. Aim wider around the planet!');
          break;
        }
        const acc = -this.GM / (r * r * r);
        this.pairVel.x += this.pairPos.x * acc * h;
        this.pairVel.y += this.pairPos.y * acc * h;
        this.pairPos.x += this.pairVel.x * h;
        this.pairPos.y += this.pairVel.y * h;

        // Tidal disruption zone triggers binary split!
        if (r < 198) {
          this.triggerBinarySplit();
          break;
        }
        if (r > 640) {
          this.handleFailure('Missed Neptune! Aim closer toward the upper side of Neptune so gravity can pull the binary pair in.');
          break;
        }
      }

      const sep = 19;
      this.tritonPos = {
        x: this.pairPos.x + Math.cos(this.pairSpin) * sep,
        y: this.pairPos.y + Math.sin(this.pairSpin) * sep,
      };
      this.twinPos = {
        x: this.pairPos.x - Math.cos(this.pairSpin) * sep,
        y: this.pairPos.y - Math.sin(this.pairSpin) * sep,
      };
      this.pushTrail(this.tritonTrail, this.tritonPos, 110);
      this.pushTrail(this.twinTrail, this.twinPos, 80);
    } else if (this.simMode === 'split' || this.simMode === 'captured') {
      this.elapsedSinceSplit += dt;
      const subSteps = 4;
      const h = dt / subSteps;

      for (let i = 0; i < subSteps; i++) {
        // Triton gravity
        const rt = Math.hypot(this.tritonPos.x, this.tritonPos.y);
        if (rt < this.neptuneRadius + 10) {
          this.handleFailure('Too close! Triton spiraled into Neptune’s atmosphere. Try slightly higher speed or a wider angle.');
          break;
        }
        const accT = -this.GM / (rt * rt * rt);
        this.tritonVel.x += this.tritonPos.x * accT * h;
        this.tritonVel.y += this.tritonPos.y * accT * h;
        this.tritonPos.x += this.tritonVel.x * h;
        this.tritonPos.y += this.tritonVel.y * h;

        // Twin gravity (escaping)
        const rw = Math.hypot(this.twinPos.x, this.twinPos.y);
        if (rw > 30 && rw < 1400) {
          const accW = -this.GM / (rw * rw * rw);
          this.twinVel.x += this.twinPos.x * accW * h;
          this.twinVel.y += this.twinPos.y * accW * h;
          this.twinPos.x += this.twinVel.x * h;
          this.twinPos.y += this.twinVel.y * h;
        }
      }

      this.pushTrail(this.tritonTrail, this.tritonPos, 180);
      this.pushTrail(this.twinTrail, this.twinPos, 110);

      if (this.simMode === 'split') {
        const curAngle = Math.atan2(this.tritonPos.y, this.tritonPos.x);
        const deltaAngle = Phaser.Math.Angle.Wrap(curAngle - this.lastTritonAngle);
        this.lastTritonAngle = curAngle;
        this.orbitSweepRad += deltaAngle; // Positive = clockwise = retrograde

        const rt = Math.hypot(this.tritonPos.x, this.tritonPos.y);
        const speedSq = this.tritonVel.x * this.tritonVel.x + this.tritonVel.y * this.tritonVel.y;
        const energy = 0.5 * speedSq - this.GM / rt;
        const angMom = this.tritonPos.x * this.tritonVel.y - this.tritonPos.y * this.tritonVel.x;

        if (rt > 580 && energy >= 0) {
          this.handleFailure('Too fast! Both dwarf planets escaped Neptune’s gravity. Lower the Entry Speed and try again.');
        } else if (this.elapsedSinceSplit > 1.8 && angMom < 0 && energy < 0) {
          this.handleFailure('Captured forward (prograde)! Real Triton orbits backwards (clockwise). Aim higher (negative angle) above Neptune!');
        } else if (energy < 0 && angMom > 0 && this.orbitSweepRad > Math.PI * 1.15) {
          this.handleCaptureSuccess();
        }
      }
    }

    // Update sprites & labels
    const ts = this.worldToScreen(this.tritonPos.x, this.tritonPos.y);
    const ws = this.worldToScreen(this.twinPos.x, this.twinPos.y);
    this.triton.setPosition(ts.x, ts.y);
    this.twin.setPosition(ws.x, ws.y);
    this.labelTriton.setPosition(ts.x, ts.y - 24 * this.worldScale);
    this.labelTwin.setPosition(ws.x, ws.y - 22 * this.worldScale);
    this.labelTwin.setVisible(Math.hypot(this.twinPos.x, this.twinPos.y) < 520);

    gameStore.playerPos = {
      x: Math.round(this.tritonPos.x),
      y: Math.round(this.tritonPos.y),
      vx: Math.round(this.tritonVel.x),
      vy: Math.round(this.tritonVel.y),
    };

    this.renderGuidesAndTrails();
  }

  private triggerBinarySplit(): void {
    this.simMode = 'split';
    this.elapsedSinceSplit = 0;
    this.orbitSweepRad = 0;

    // Position Triton slightly closer to Neptune and Twin slightly farther
    const r = Math.hypot(this.pairPos.x, this.pairPos.y);
    const nx = this.pairPos.x / r;
    const ny = this.pairPos.y / r;

    this.tritonPos = { x: this.pairPos.x - nx * 12, y: this.pairPos.y - ny * 12 };
    this.twinPos = { x: this.pairPos.x + nx * 16, y: this.pairPos.y + ny * 16 };

    // Energy exchange: Twin steals kinetic energy and gets flung out; Triton slows down into retrograde capture!
    const speed = Math.hypot(this.pairVel.x, this.pairVel.y);
    const vxUnit = this.pairVel.x / Math.max(speed, 1);
    const vyUnit = this.pairVel.y / Math.max(speed, 1);

    // Tangential direction (clockwise around Neptune if passing above)
    const angMomSign = this.pairPos.x * this.pairVel.y - this.pairPos.y * this.pairVel.x >= 0 ? 1 : -1;
    const txUnit = -ny * angMomSign;
    const tyUnit = nx * angMomSign;

    // Triton loses ~22% speed (transferred to its twin!) and deflects slightly tangentially
    const tritonSpeed = speed * 0.78;
    this.tritonVel = {
      x: vxUnit * tritonSpeed * 0.85 + txUnit * tritonSpeed * 0.25,
      y: vyUnit * tritonSpeed * 0.85 + tyUnit * tritonSpeed * 0.25,
    };

    // Twin gains +55% speed and slingshots outward
    const twinSpeed = speed * 1.55;
    this.twinVel = {
      x: vxUnit * twinSpeed + nx * 85,
      y: vyUnit * twinSpeed + ny * 85,
    };

    this.lastTritonAngle = Math.atan2(this.tritonPos.y, this.tritonPos.x);
    gameAudio.playSfx('geyser_blast', { volume: 0.45, rate: 1.25 });
    gameStore.emit('captureStatus', 'Gravity ripped the binary pair apart! Twin ejected — watching Triton’s orbit...');

    // Scatter Neptune's original moons!
    for (const m of this.origMoons) {
      m.scattered = true;
      const tangAngle = m.angle - Math.PI / 2;
      const baseV = Math.sqrt(this.GM / m.radius);
      const kick = 1.25 + Math.random() * 0.45;
      m.vx = Math.cos(tangAngle) * baseV * kick + (Math.random() - 0.5) * 90;
      m.vy = Math.sin(tangAngle) * baseV * kick + (Math.random() - 0.5) * 90;
    }
  }

  private handleCaptureSuccess(): void {
    this.simMode = 'captured';
    gameAudio.playSfx('capture_success');

    const firstTime = !gameStore.save.captureCompleted;
    gameStore.save.captureCompleted = true;
    gameStore.addReward(firstTime ? 100 : 30, firstTime ? 250 : 80);
    gameStore.unlockChapter(1);
    gameStore.emit(
      'captureStatus',
      'RETROGRADE CAPTURE! Triton now orbits Neptune backwards while its twin escaped & original moons scattered! Ready for Phase 2: Crust.'
    );
    gameStore.emit('toast', 'Retrograde Capture Achieved! +100 Data • Phase 2 Ready');
  }

  private handleFailure(reason: string): void {
    this.simMode = 'failed';
    gameStore.emit('captureStatus', reason);
  }

  private pushTrail(arr: Vec2[], p: Vec2, maxLen: number): void {
    if (arr.length === 0 || Phaser.Math.Distance.Between(arr[arr.length - 1].x, arr[arr.length - 1].y, p.x, p.y) > 6) {
      arr.push({ x: p.x, y: p.y });
      if (arr.length > maxLen) arr.shift();
    }
  }

  private renderGuidesAndTrails(): void {
    this.orbitGfx.clear();
    this.trailGfx.clear();

    // Subtle Neptune rings & prograde moon rings
    for (const m of this.origMoons) {
      this.orbitGfx.lineStyle(1, 0x38e8ff, m.scattered ? 0.08 : 0.2);
      this.orbitGfx.strokeCircle(this.centerX, this.centerY, m.radius * this.worldScale);
    }

    // Sweet spot retrograde zone guide (shown when Hint is active or while aiming)
    const hintAlpha = this.showHint ? 0.55 : 0.16;
    const zonePos = this.worldToScreen(0, -155);
    this.orbitGfx.lineStyle(2, 0x38e8ff, hintAlpha);
    this.orbitGfx.strokeCircle(zonePos.x, zonePos.y, 44 * this.worldScale);
    this.labelHint.setVisible(this.showHint && this.simMode === 'aiming');
    this.labelHint.setPosition(zonePos.x, zonePos.y - 52 * this.worldScale);

    // Predicted approach trajectory while aiming
    if (this.simMode === 'aiming') {
      const baseAngle = Math.atan2(-this.spawnY, -this.spawnX);
      const launchRad = baseAngle + Phaser.Math.DegToRad(this.angleDeg);
      let px = this.spawnX;
      let py = this.spawnY;
      let vx = Math.cos(launchRad) * this.launchSpeed;
      let vy = Math.sin(launchRad) * this.launchSpeed;

      // Draw aim vector handle
      const handleWorld = {
        x: this.spawnX + Math.cos(launchRad) * (this.launchSpeed / 1.45),
        y: this.spawnY + Math.sin(launchRad) * (this.launchSpeed / 1.45),
      };
      const startS = this.worldToScreen(this.spawnX, this.spawnY);
      const handleS = this.worldToScreen(handleWorld.x, handleWorld.y);

      this.orbitGfx.lineStyle(2.5, 0x38e8ff, 0.85);
      this.orbitGfx.beginPath();
      this.orbitGfx.moveTo(startS.x, startS.y);
      this.orbitGfx.lineTo(handleS.x, handleS.y);
      this.orbitGfx.strokePath();

      this.orbitGfx.fillStyle(0x38e8ff, 0.95);
      this.orbitGfx.fillCircle(handleS.x, handleS.y, 7 * this.worldScale);

      // Dotted orbital preview
      const dtStep = 0.04;
      for (let step = 0; step < 52; step++) {
        const r = Math.hypot(px, py);
        if (r < this.neptuneRadius + 8) break;
        const acc = -this.GM / (r * r * r);
        vx += px * acc * dtStep;
        vy += py * acc * dtStep;
        px += vx * dtStep;
        py += vy * dtStep;
        if (step % 2 === 0) {
          const sp = this.worldToScreen(px, py);
          const alpha = Math.max(0.12, 0.8 - step * 0.014);
          this.orbitGfx.fillStyle(0xffd1e8, alpha);
          this.orbitGfx.fillCircle(sp.x, sp.y, 2.5 * this.worldScale);
        }
      }
    }

    // Draw scattered moon trails
    for (const m of this.origMoons) {
      if (m.trail.length > 1) {
        this.trailGfx.lineStyle(1.5, 0x7cb8ff, 0.35);
        this.trailGfx.beginPath();
        const p0 = this.worldToScreen(m.trail[0].x, m.trail[0].y);
        this.trailGfx.moveTo(p0.x, p0.y);
        for (let i = 1; i < m.trail.length; i++) {
          const pi = this.worldToScreen(m.trail[i].x, m.trail[i].y);
          this.trailGfx.lineTo(pi.x, pi.y);
        }
        this.trailGfx.strokePath();
      }
    }

    // Draw Twin escape trail
    if (this.twinTrail.length > 1) {
      this.trailGfx.lineStyle(2, 0xb6c9e8, 0.55);
      this.trailGfx.beginPath();
      const p0 = this.worldToScreen(this.twinTrail[0].x, this.twinTrail[0].y);
      this.trailGfx.moveTo(p0.x, p0.y);
      for (let i = 1; i < this.twinTrail.length; i++) {
        const pi = this.worldToScreen(this.twinTrail[i].x, this.twinTrail[i].y);
        this.trailGfx.lineTo(pi.x, pi.y);
      }
      this.trailGfx.strokePath();
    }

    // Draw Triton glowing frosty-pink + cyan trail
    if (this.tritonTrail.length > 1) {
      this.trailGfx.lineStyle(3, this.simMode === 'captured' ? 0x38e8ff : 0xf4b8d4, 0.88);
      this.trailGfx.beginPath();
      const p0 = this.worldToScreen(this.tritonTrail[0].x, this.tritonTrail[0].y);
      this.trailGfx.moveTo(p0.x, p0.y);
      for (let i = 1; i < this.tritonTrail.length; i++) {
        const pi = this.worldToScreen(this.tritonTrail[i].x, this.tritonTrail[i].y);
        this.trailGfx.lineTo(pi.x, pi.y);
      }
      this.trailGfx.strokePath();
    }
  }
}
