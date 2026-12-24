import Phaser from 'phaser';
import { gameAudio } from '../audio';
import { gameStore } from '../store';

interface GeyserSite {
  id: number;
  x: number;
  y: number;
  sprite: Phaser.GameObjects.Image;
  hiddenUntilNear: boolean;
  scanned: boolean;
  scanProgress: number; // 0..1
  cycleTimer: number;
  cyclePeriod: number;
  state: 'dormant' | 'telegraph' | 'erupting';
  blastDirX: number;
  blastDirY: number;
  blastHitCooldown: number;
}

interface GasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

export class SurfaceScene extends Phaser.Scene {
  private terrainTile!: Phaser.GameObjects.TileSprite;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private hudGfx!: Phaser.GameObjects.Graphics;
  private probe!: Phaser.GameObjects.Image;

  private readonly worldSize = 1800;
  private probeX = 900;
  private probeY = 900;
  private probeVx = 0;
  private probeVy = 0;
  private probeAngle = -Math.PI / 2;

  private hull = 100;
  private energy = 100;
  private streaksScanned = 0;
  private readonly streaksTarget = 5;
  private damageFlashTimer = 0;
  private chimeCooldown = 0;

  private geysers: GeyserSite[] = [];
  private particles: GasParticle[] = [];

  // Input state
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyShift!: Phaser.Input.Keyboard.Key;

  public touchBoostHeld = false;
  private pointerSteerActive = false;
  private pointerTargetX = 0;
  private pointerTargetY = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private upgradeListener?: () => void;

  constructor() {
    super({ key: 'SurfaceScene' });
  }

  init(): void {
    this.probeX = this.worldSize / 2;
    this.probeY = this.worldSize / 2;
    this.probeVx = 0;
    this.probeVy = 0;
    this.probeAngle = -Math.PI / 2;
    this.hull = 100;
    this.energy = 100;
    this.streaksScanned = 0;
    this.damageFlashTimer = 0;
    this.chimeCooldown = 0;
    this.touchBoostHeld = false;
    this.pointerSteerActive = false;
    this.geysers = [];
    this.particles = [];
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.cameras.main.setBounds(0, 0, this.worldSize, this.worldSize);

    // Seamless cantaloupe nitrogen crust
    this.terrainTile = this.add
      .tileSprite(0, 0, this.worldSize, this.worldSize, 'cantaloupe_terrain')
      .setOrigin(0, 0)
      .setTileScale(0.65, 0.65)
      .setDepth(0);

    // Spawn 8 nitrogen geyser sites across the crust
    const placements = [
      { x: 640, y: 740, hidden: false, period: 5.4, offset: 1.2 },
      { x: 1180, y: 720, hidden: false, period: 6.0, offset: 3.1 },
      { x: 1240, y: 1120, hidden: true, period: 5.2, offset: 0.4 },
      { x: 620, y: 1140, hidden: false, period: 5.8, offset: 2.4 },
      { x: 920, y: 500, hidden: true, period: 4.9, offset: 4.0 },
      { x: 1460, y: 920, hidden: true, period: 5.5, offset: 1.8 },
      { x: 420, y: 900, hidden: true, period: 5.1, offset: 2.9 },
      { x: 920, y: 1360, hidden: false, period: 6.2, offset: 0.8 },
    ];

    placements.forEach((p, idx) => {
      const windAngle = -0.35 + (idx % 3) * 0.14;
      const sprite = this.add
        .image(p.x, p.y, 'geyser_vent')
        .setDepth(2)
        .setDisplaySize(108, 108)
        .setRotation(windAngle);

      this.geysers.push({
        id: idx,
        x: p.x,
        y: p.y,
        sprite,
        hiddenUntilNear: p.hidden,
        scanned: false,
        scanProgress: 0,
        cycleTimer: p.offset,
        cyclePeriod: p.period,
        state: 'dormant',
        blastDirX: Math.sin(windAngle),
        blastDirY: -Math.cos(windAngle),
        blastHitCooldown: 0,
      });
    });

    this.fxGfx = this.add.graphics().setDepth(4);

    // Probe sprite (swaps to probe_sails when Solar Sails upgrade is equipped)
    this.probe = this.add.image(this.probeX, this.probeY, 'probe').setDepth(6);
    this.syncProbeTexture();

    // Screen-space radar HUD graphics (scrollFactor 0)
    this.hudGfx = this.add.graphics().setScrollFactor(0).setDepth(9);

    this.cameras.main.startFollow(this.probe, true, 0.12, 0.12);

    // Keyboard bindings
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyShift = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    }

    // Touch / pointer drag-anywhere steering
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (gameStore.modalOpen) return;
      this.pointerSteerActive = true;
      this.pointerTargetX = pointer.worldX;
      this.pointerTargetY = pointer.worldY;
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerSteerActive) return;
      this.pointerTargetX = pointer.worldX;
      this.pointerTargetY = pointer.worldY;
    });
    this.input.on('pointerup', () => {
      this.pointerSteerActive = false;
    });

    this.upgradeListener = () => {
      this.syncProbeTexture();
    };
    gameStore.on('stateChanged', this.upgradeListener);

    this.applyLayout(w, h);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
      if (this.upgradeListener) gameStore.off('stateChanged', this.upgradeListener);
    });

    this.emitTelemetry();
  }

  private syncProbeTexture(): void {
    const hasSails = gameStore.save.upgrades.solarLevel >= 1;
    const key = hasSails ? 'probe_sails' : 'probe';
    if (this.probe.texture.key !== key) {
      this.probe.setTexture(key);
    }
    // Keep core hull 1:1 scale (base body height 225px vs sails body height 199px -> ratio 1.13)
    const baseSize = 72;
    const displaySize = hasSails ? Math.round(baseSize * (225 / 199)) : baseSize;
    this.probe.setDisplaySize(displaySize, displaySize);
  }

  private applyLayout(width: number, height: number): void {
    const zoom = width < 520 || height < 420 ? 0.85 : 1.0;
    this.cameras.main.setZoom(zoom);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSim(dt);
  }

  public stepSim(dt: number): void {
    if (gameStore.modalOpen) return;

    const sensorLvl = gameStore.save.upgrades.sensorLevel;
    const solarLvl = gameStore.save.upgrades.solarLevel;

    // 1. Gather steering input (keyboard + hardware gamepad + touch drag)
    let ix = 0;
    let iy = 0;

    if (this.cursors?.left.isDown || this.keyA?.isDown) ix -= 1;
    if (this.cursors?.right.isDown || this.keyD?.isDown) ix += 1;
    if (this.cursors?.up.isDown || this.keyW?.isDown) iy -= 1;
    if (this.cursors?.down.isDown || this.keyS?.isDown) iy += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    let padBoost = false;
    if (pad) {
      if (Math.abs(pad.axes[0] || 0) > 0.2) ix += pad.axes[0];
      if (Math.abs(pad.axes[1] || 0) > 0.2) iy += pad.axes[1];
      padBoost = Boolean(pad.buttons[0]?.pressed || pad.buttons[7]?.pressed);
    }

    if (ix === 0 && iy === 0 && this.pointerSteerActive) {
      const dx = this.pointerTargetX - this.probeX;
      const dy = this.pointerTargetY - this.probeY;
      const dist = Math.hypot(dx, dy);
      if (dist > 18) {
        ix = dx / dist;
        iy = dy / dist;
      }
    }

    const mag = Math.hypot(ix, iy);
    if (mag > 1) {
      ix /= mag;
      iy /= mag;
    }

    // 2. Ion Thruster Boost
    const boostRequested = Boolean(this.keySpace?.isDown || this.keyShift?.isDown || this.touchBoostHeld || padBoost);
    const isBoosting = boostRequested && this.energy > 4;

    if (isBoosting) {
      this.energy = Math.max(0, this.energy - 34 * dt);
      gameAudio.playSfx('ion_boost', { volume: 0.32, minGapMs: 260, jitter: 0.06 });
      // Spawn glowing cyan ion exhaust particles
      const rearX = this.probeX - Math.cos(this.probeAngle) * 28;
      const rearY = this.probeY - Math.sin(this.probeAngle) * 28;
      this.spawnParticle(
        rearX + (Math.random() - 0.5) * 10,
        rearY + (Math.random() - 0.5) * 10,
        -Math.cos(this.probeAngle) * (120 + Math.random() * 80),
        -Math.sin(this.probeAngle) * (120 + Math.random() * 80),
        0.35,
        5,
        0x38e8ff
      );
    } else {
      // Solar Sails boost distant sunlight harvesting!
      const rechargeRate = solarLvl === 2 ? 32 : solarLvl === 1 ? 25 : 15;
      this.energy = Math.min(100, this.energy + rechargeRate * dt);
      if (solarLvl === 2 && this.hull < 100) {
        this.hull = Math.min(100, this.hull + 3.5 * dt);
      }
    }

    const thrust = isBoosting ? 840 : 490;
    this.probeVx += ix * thrust * dt;
    this.probeVy += iy * thrust * dt;

    // Gentle orbital drag
    const damp = Math.pow(0.14, dt);
    this.probeVx *= damp;
    this.probeVy *= damp;

    const maxSpeed = isBoosting ? 390 : 235;
    const speed = Math.hypot(this.probeVx, this.probeVy);
    if (speed > maxSpeed) {
      this.probeVx = (this.probeVx / speed) * maxSpeed;
      this.probeVy = (this.probeVy / speed) * maxSpeed;
    }

    this.probeX = Phaser.Math.Clamp(this.probeX + this.probeVx * dt, 70, this.worldSize - 70);
    this.probeY = Phaser.Math.Clamp(this.probeY + this.probeVy * dt, 70, this.worldSize - 70);

    if (speed > 14) {
      const targetAngle = Math.atan2(this.probeVy, this.probeVx);
      this.probeAngle = Phaser.Math.Angle.RotateTo(this.probeAngle, targetAngle, 9.5 * dt);
    }

    this.probe.setPosition(this.probeX, this.probeY);
    this.probe.setRotation(this.probeAngle + Math.PI / 2);

    // Damage flash handling (Phaser 4 safe tint mode)
    if (this.damageFlashTimer > 0) {
      this.damageFlashTimer -= dt;
      if (this.damageFlashTimer <= 0) {
        this.probe.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    if (this.chimeCooldown > 0) this.chimeCooldown -= dt;

    // 3. Update Nitrogen Geysers & Scanning
    const scanRange = sensorLvl >= 1 ? 220 : 165;
    const scanRate = sensorLvl >= 2 ? 0.92 : 0.62;
    const telegraphLead = sensorLvl >= 2 ? 2.1 : 1.5;

    this.fxGfx.clear();

    for (const g of this.geysers) {
      if (g.blastHitCooldown > 0) g.blastHitCooldown -= dt;
      g.cycleTimer = (g.cycleTimer + dt) % g.cyclePeriod;

      const eruptStart = g.cyclePeriod - 1.35;
      const telegraphStart = eruptStart - telegraphLead;

      const prevState = g.state;
      if (g.cycleTimer >= eruptStart) {
        g.state = 'erupting';
      } else if (g.cycleTimer >= telegraphStart) {
        g.state = 'telegraph';
      } else {
        g.state = 'dormant';
      }

      const dist = Phaser.Math.Distance.Between(this.probeX, this.probeY, g.x, g.y);

      // Visibility of hidden streaks (Sensor Array reveals all from afar!)
      const revealed = !g.hiddenUntilNear || sensorLvl >= 1 || g.scanned || dist < 260;
      g.sprite.setAlpha(revealed ? (g.scanned ? 0.55 : 0.96) : 0.22);

      // Eruption audio & particles
      if (g.state === 'erupting') {
        if (prevState !== 'erupting' && dist < 520) {
          gameAudio.playSfx('geyser_blast', { volume: Math.max(0.15, 0.55 - dist / 1000) });
        }

        // Frosty nitrogen plume particles
        if (Math.random() < 0.7) {
          this.spawnParticle(
            g.x + (Math.random() - 0.5) * 24,
            g.y + (Math.random() - 0.5) * 24,
            g.blastDirX * 140 + (Math.random() - 0.5) * 110,
            g.blastDirY * 140 + (Math.random() - 0.5) * 110,
            0.55,
            8 + Math.random() * 6,
            Math.random() < 0.5 ? 0xffd1e8 : 0x38e8ff
          );
        }

        // Expanding blast ring
        const blastProg = (g.cycleTimer - eruptStart) / 1.35;
        const blastR = 36 + blastProg * 95;
        this.fxGfx.lineStyle(3, 0xff6b9d, 0.85 * (1 - blastProg));
        this.fxGfx.strokeCircle(g.x, g.y, blastR);

        // Push probe off course if caught in active nitrogen blast!
        if (dist < 118) {
          const pushAngle = Math.atan2(this.probeY - g.y, this.probeX - g.x);
          const pushForce = isBoosting ? 240 : 620;
          this.probeVx += Math.cos(pushAngle) * pushForce * dt;
          this.probeVy += Math.sin(pushAngle) * pushForce * dt;

          if (g.blastHitCooldown <= 0) {
            g.blastHitCooldown = 1.0;
            const dmg = isBoosting ? 5 : 14;
            this.hull = Math.max(0, this.hull - dmg);
            this.damageFlashTimer = 0.22;
            this.probe.setTint(0xff6b9d).setTintMode(Phaser.TintModes.FILL);
            this.cameras.main.shake(150, 0.008);
            if (this.hull <= 0) {
              this.hull = 100;
              gameStore.emit('toast', 'Emergency Stabilizers Engaged! Hull restored — watch for geyser warnings.');
            }
          }
        }
      } else if (g.state === 'telegraph' && revealed) {
        const tProg = (g.cycleTimer - telegraphStart) / telegraphLead;
        this.fxGfx.lineStyle(2, 0xffc46b, 0.35 + tProg * 0.55);
        this.fxGfx.strokeCircle(g.x, g.y, 26 + (1 - tProg) * 52);
      }

      // Scanning dark nitrogen streaks!
      if (!g.scanned && dist <= scanRange) {
        g.scanProgress = Math.min(1, g.scanProgress + scanRate * dt);

        // Glowing cyan data stream beam between probe and geyser streak
        this.fxGfx.lineStyle(3, 0x38e8ff, 0.85);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(this.probeX, this.probeY);
        this.fxGfx.lineTo(g.x, g.y);
        this.fxGfx.strokePath();

        // Data stream pulse dot traveling along beam
        const pulseT = (this.time.now % 500) / 500;
        const px = Phaser.Math.Linear(g.x, this.probeX, pulseT);
        const py = Phaser.Math.Linear(g.y, this.probeY, pulseT);
        this.fxGfx.fillStyle(0x38e8ff, 1);
        this.fxGfx.fillCircle(px, py, 5);

        // Radial scan progress arc around geyser
        this.fxGfx.lineStyle(4, 0x38e8ff, 0.95);
        this.fxGfx.beginPath();
        this.fxGfx.arc(g.x, g.y, 52, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * g.scanProgress, false);
        this.fxGfx.strokePath();

        // Soft resonance chimes while scanning
        if (this.chimeCooldown <= 0) {
          this.chimeCooldown = 0.36;
          gameAudio.playSfx('scan_chime', { volume: 0.45, rate: 0.92 + g.scanProgress * 0.35 });
        }

        if (g.scanProgress >= 1) {
          this.completeGeyserScan(g);
        }
      } else if (!g.scanned && g.scanProgress > 0) {
        g.scanProgress = Math.max(0, g.scanProgress - 0.18 * dt);
      }

      // Highlight unscanned revealed geyser with subtle cyan ring
      if (!g.scanned && revealed) {
        this.fxGfx.lineStyle(1.5, 0x38e8ff, 0.38);
        this.fxGfx.strokeCircle(g.x, g.y, 46);
      }
    }

    // 4. Update & draw gas/ion particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const alpha = p.life / p.maxLife;
      this.fxGfx.fillStyle(p.color, alpha * 0.78);
      this.fxGfx.fillCircle(p.x, p.y, p.size * (0.6 + 0.5 * (1 - alpha)));
    }

    // 5. Screen-space directional radar arrows to unscanned geysers
    this.renderRadarPings(sensorLvl);

    // 6. Sync telemetry
    gameStore.playerPos = {
      x: Math.round(this.probeX),
      y: Math.round(this.probeY),
      vx: Math.round(this.probeVx),
      vy: Math.round(this.probeVy),
    };
    this.emitTelemetry();
  }

  private completeGeyserScan(g: GeyserSite): void {
    g.scanned = true;
    this.streaksScanned += 1;
    gameStore.save.streaksScannedTotal += 1;
    gameAudio.playSfx('scan_complete');

    // Burst cyan telemetry particles
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14;
      this.spawnParticle(g.x, g.y, Math.cos(a) * 110, Math.sin(a) * 110, 0.55, 5, 0x38e8ff);
    }

    gameStore.addReward(35, 120);

    // Unlock historical chapters on scan milestones
    if (this.streaksScanned === 1) {
      gameStore.unlockChapter(2);
    } else if (this.streaksScanned === 3) {
      gameStore.unlockChapter(3);
    } else if (this.streaksScanned === 5) {
      gameStore.addReward(60, 180);
      gameStore.unlockChapter(4);
      gameStore.emit('toast', 'Sector Mapped (5/5)! +60 Bonus Data • Visit Lab or Phase 3: Tidal Doom!');
    } else {
      gameStore.emit('toast', `Nitrogen Geyser Streak Mapped! +35 Data (${this.streaksScanned}/${this.streaksTarget})`);
    }
  }

  private renderRadarPings(sensorLvl: number): void {
    this.hudGfx.clear();
    const cam = this.cameras.main;
    const w = this.scale.width;
    const h = this.scale.height;
    const cx = w / 2;
    const cy = h / 2;
    const padX = Math.min(cx - 48, w * 0.42);
    const padY = Math.min(cy - 92, h * 0.34);

    for (const g of this.geysers) {
      if (g.scanned) continue;
      if (g.hiddenUntilNear && sensorLvl < 1) continue;

      const sx = (g.x - cam.scrollX) * cam.zoom;
      const sy = (g.y - cam.scrollY) * cam.zoom;
      if (sx > 30 && sx < w - 30 && sy > 70 && sy < h - 80) continue;

      const angle = Math.atan2(sy - cy, sx - cx);
      const px = cx + Math.cos(angle) * padX;
      const py = cy + Math.sin(angle) * padY;

      this.hudGfx.fillStyle(0x38e8ff, 0.85);
      this.hudGfx.fillCircle(px, py, 5);
      this.hudGfx.lineStyle(2, 0xffd1e8, 0.85);
      this.hudGfx.strokeCircle(px, py, 9);
    }
  }

  private spawnParticle(x: number, y: number, vx: number, vy: number, life: number, size: number, color: number): void {
    if (this.particles.length > 90) return;
    this.particles.push({ x, y, vx, vy, life, maxLife: life, size, color });
  }

  private emitTelemetry(): void {
    gameStore.hull = Math.round(this.hull);
    gameStore.energy = Math.round(this.energy);
    gameStore.streaksScanned = this.streaksScanned;
    gameStore.streaksTarget = this.streaksTarget;
    gameStore.emit('surfaceTelemetry', gameStore.hull, gameStore.energy, this.streaksScanned, this.streaksTarget);
  }
}
