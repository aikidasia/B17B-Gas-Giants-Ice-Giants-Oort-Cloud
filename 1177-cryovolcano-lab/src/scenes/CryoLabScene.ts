import Phaser from 'phaser';
import { CryoSimulation } from '../simulation';
import { Fracture } from '../types';

interface Bubble {
  x: number;
  y: number;
  r: number;
  speed: number;
  alpha: number;
}

interface PlumeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: number;
}

interface ColdCrystal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

interface FractureVisual {
  id: number;
  zone: Phaser.GameObjects.Zone;
  label: Phaser.GameObjects.Text;
  x: number;
  y: number;
}

export class CryoLabScene extends Phaser.Scene {
  private sim!: CryoSimulation;
  private onReadyCallback?: () => void;

  // Layout geometry (recomputed on resize)
  private viewW = 1280;
  private viewH = 720;
  private volcanoX = 460;
  private surfaceY = 310;
  private chamberY = 540;
  private chamberRx = 115;
  private chamberRy = 72;
  private conduitW = 34;
  private summitY = 200;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private cutawayGfx!: Phaser.GameObjects.Graphics;
  private slushGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private pumpRig!: Phaser.GameObjects.Image;
  private worldLabel!: Phaser.GameObjects.Text;
  private chamberLabel!: Phaser.GameObjects.Text;

  // Interactive fracture overlays
  private fractureVisuals = new Map<number, FractureVisual>();

  // Ambient particles
  private bubbles: Bubble[] = [];
  private plumeParticles: PlumeParticle[] = [];
  private coldCrystals: ColdCrystal[] = [];
  private animTime = 0;

  // Listeners to clean up on shutdown
  private boundResize?: (gameSize: Phaser.Structs.Size) => void;
  private boundIceQuake?: () => void;
  private boundEruption?: () => void;

  constructor() {
    super('CryoLabScene');
  }

  public bindSimulation(sim: CryoSimulation, onReady?: () => void): void {
    this.sim = sim;
    this.onReadyCallback = onReady;
  }

  public preload(): void {
    this.load.image('space_ceres', 'assets/backgrounds/space_ceres.png');
    this.load.image('space_pluto', 'assets/backgrounds/space_pluto.png');
    this.load.image('space_enceladus', 'assets/backgrounds/space_enceladus.png');
    this.load.image('pump_rig', 'assets/sprites/pump_rig.png');
  }

  public create(): void {
    this.fractureVisuals.clear();
    this.bubbles = [];
    this.plumeParticles = [];
    this.coldCrystals = [];
    this.animTime = 0;

    // Seed ambient bubbles for the magma chamber
    for (let i = 0; i < 22; i++) {
      this.bubbles.push({
        x: (Math.random() - 0.5) * 1.4,
        y: Math.random(),
        r: 2.5 + Math.random() * 4.5,
        speed: 0.15 + Math.random() * 0.25,
        alpha: 0.35 + Math.random() * 0.45,
      });
    }

    // Seed ambient cold flash crystals
    for (let i = 0; i < 36; i++) {
      this.coldCrystals.push({
        x: Math.random(),
        y: Math.random(),
        vx: -0.06 - Math.random() * 0.08,
        vy: 0.12 + Math.random() * 0.14,
        size: 2 + Math.random() * 3.5,
        alpha: 0.35 + Math.random() * 0.5,
      });
    }

    this.bgImage = this.add.image(0, 0, this.sim ? this.sim.world.bgKey : 'space_ceres').setOrigin(0.5, 0.5);
    this.cutawayGfx = this.add.graphics();
    this.slushGfx = this.add.graphics();
    this.pumpRig = this.add.image(0, 0, 'pump_rig').setOrigin(0.5, 0.88);
    this.fxGfx = this.add.graphics();

    this.worldLabel = this.add
      .text(0, 0, 'AHUNA MONS • CERES', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#a5f3fc',
        stroke: '#070b1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);

    this.chamberLabel = this.add
      .text(0, 0, 'SUBSURFACE CRYOMAGMA CHAMBER', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#e9d5ff',
        stroke: '#070b1a',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    this.updateLayout(this.scale.width, this.scale.height);

    this.boundResize = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResize);

    if (this.sim) {
      this.boundIceQuake = () => {
        this.cameras.main.shake(320, 0.008);
      };
      this.boundEruption = () => {
        this.cameras.main.shake(480, 0.012);
      };
      this.sim.on('iceQuake', this.boundIceQuake);
      this.sim.on('eruptionStarted', this.boundEruption);
    }

    this.events.once('shutdown', () => {
      if (this.boundResize) this.scale.off('resize', this.boundResize);
      if (this.sim && this.boundIceQuake) this.sim.off('iceQuake', this.boundIceQuake);
      if (this.sim && this.boundEruption) this.sim.off('eruptionStarted', this.boundEruption);
      for (const fv of this.fractureVisuals.values()) {
        fv.zone.destroy();
        fv.label.destroy();
      }
      this.fractureVisuals.clear();
    });

    if (this.onReadyCallback) {
      this.onReadyCallback();
    }
  }

  private updateLayout(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(320, height);

    const isPortraitPhone = this.viewW <= 760 && this.viewH > this.viewW;
    const consoleReserveW = isPortraitPhone ? 0 : Math.min(352, this.viewW * 0.34);
    const consoleReserveH = isPortraitPhone ? this.viewH * 0.48 : 0;

    const stageW = this.viewW - consoleReserveW;
    const stageH = this.viewH - consoleReserveH;

    this.volcanoX = stageW * (isPortraitPhone ? 0.56 : 0.52);
    if (isPortraitPhone) {
      this.surfaceY = Math.max(175, stageH * 0.52);
      this.summitY = this.surfaceY - Math.min(68, stageH * 0.16);
      this.chamberY = Math.min(stageH - 36, this.surfaceY + Math.max(82, stageH * 0.28));
      this.chamberRx = Math.max(54, Math.min(82, stageW * 0.19));
      this.chamberRy = Math.max(32, Math.min(46, stageH * 0.11));
    } else {
      this.surfaceY = stageH * 0.47;
      this.summitY = this.surfaceY - Math.min(110, stageH * 0.17);
      this.chamberY = Math.min(stageH - 68, this.surfaceY + Math.max(125, stageH * 0.31));
      this.chamberRx = Math.max(66, Math.min(130, stageW * 0.15));
      this.chamberRy = Math.max(44, Math.min(80, stageH * 0.12));
    }
    this.conduitW = Math.max(20, Math.min(38, this.chamberRx * 0.3));

    // Scale background to cover full viewport cleanly
    if (this.bgImage) {
      this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.44);
      const scaleX = this.viewW / Math.max(1, this.bgImage.width);
      const scaleY = this.viewH / Math.max(1, this.bgImage.height);
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    // Position cryogenic pump rig beside the volcano slope
    if (this.pumpRig) {
      const rigScale = isPortraitPhone ? 0.32 : Math.max(0.32, Math.min(0.56, stageW / 1450));
      const rigX = Math.max(52, this.volcanoX - this.chamberRx * 1.48);
      this.pumpRig.setPosition(rigX, this.surfaceY + 6);
      this.pumpRig.setScale(rigScale);
    }

    if (this.worldLabel) {
      this.worldLabel.setPosition(this.volcanoX, Math.max(isPortraitPhone ? 96 : 62, this.summitY - 22));
    }

    if (this.chamberLabel) {
      this.chamberLabel.setPosition(this.volcanoX, this.chamberY + this.chamberRy + 16);
      this.chamberLabel.setVisible(!isPortraitPhone);
    }

    this.syncFractureZones();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.animTime += dt;

    if (this.sim) {
      this.sim.step(dt);
      const targetBg = this.sim.world.bgKey;
      if (this.bgImage && this.bgImage.texture.key !== targetBg) {
        this.bgImage.setTexture(targetBg);
      }
      if (this.worldLabel) {
        this.worldLabel.setText(
          `${this.sim.world.volcanoName.toUpperCase()} • ${this.sim.world.name.toUpperCase()}`
        );
      }
    }

    this.drawCutawayWorld();
    this.drawSlushAndConduit(dt);
    this.drawHazardsAndPlume(dt);
    this.syncFractureZones();
  }

  private drawCutawayWorld(): void {
    const g = this.cutawayGfx;
    g.clear();

    const w = this.sim ? this.sim.world : null;
    const surfaceCol = w ? w.surfaceColor : 0x3b4d7a;
    const topCol = w ? w.bedrockTopColor : 0x1e355e;
    const midCol = w ? w.bedrockMidColor : 0x18254d;
    const deepCol = w ? w.bedrockDeepColor : 0x16143b;
    const accentCol = w ? w.accentColor : 0x67e8f9;
    const shape = w ? w.volcanoShape : 'dome';

    // 1. Deep ice bedrock layers (full width cutaway)
    g.fillStyle(topCol, 0.96);
    g.fillRect(0, this.surfaceY, this.viewW, this.viewH - this.surfaceY);

    g.fillStyle(midCol, 0.96);
    g.fillRect(0, this.surfaceY + 46, this.viewW, this.viewH - (this.surfaceY + 46));

    g.fillStyle(deepCol, 0.98);
    g.fillRect(0, this.chamberY - 20, this.viewW, this.viewH - (this.chamberY - 20));

    // Luminous crystalline strata lines inside the icy bedrock
    g.lineStyle(1.5, accentCol, 0.22);
    for (let i = 0; i < 4; i++) {
      const y = this.surfaceY + 34 + i * 54;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= this.viewW; x += 64) {
        g.lineTo(x, y + Math.sin(x * 0.012 + i * 1.4) * 6);
      }
      g.strokePath();
    }

    // 2. Cryovolcano Cone Silhouette
    const baseHalfW = this.chamberRx * 1.75;
    const craterHalfW = this.conduitW * 0.85;
    g.fillStyle(surfaceCol, 1);
    g.beginPath();
    if (shape === 'dome') {
      // Ahuna Mons: steep-sided cryovolcanic dome
      g.moveTo(this.volcanoX - baseHalfW, this.surfaceY + 4);
      g.lineTo(this.volcanoX - baseHalfW * 0.62, this.summitY + 18);
      g.lineTo(this.volcanoX - craterHalfW, this.summitY);
      g.lineTo(this.volcanoX + craterHalfW, this.summitY);
      g.lineTo(this.volcanoX + baseHalfW * 0.62, this.summitY + 18);
      g.lineTo(this.volcanoX + baseHalfW, this.surfaceY + 4);
    } else if (shape === 'shield') {
      // Wright Mons: broad icy shield mountain with central depression
      g.moveTo(this.volcanoX - baseHalfW * 1.18, this.surfaceY + 4);
      g.lineTo(this.volcanoX - baseHalfW * 0.55, this.summitY + 8);
      g.lineTo(this.volcanoX - craterHalfW * 1.3, this.summitY);
      g.lineTo(this.volcanoX + craterHalfW * 1.3, this.summitY);
      g.lineTo(this.volcanoX + baseHalfW * 0.55, this.summitY + 8);
      g.lineTo(this.volcanoX + baseHalfW * 1.18, this.surfaceY + 4);
    } else {
      // Enceladus Tiger Stripes: jagged crystalline icy ridge
      g.moveTo(this.volcanoX - baseHalfW * 1.05, this.surfaceY + 4);
      g.lineTo(this.volcanoX - baseHalfW * 0.7, this.summitY + 26);
      g.lineTo(this.volcanoX - craterHalfW * 1.5, this.summitY + 4);
      g.lineTo(this.volcanoX - craterHalfW, this.summitY + 14);
      g.lineTo(this.volcanoX + craterHalfW, this.summitY + 14);
      g.lineTo(this.volcanoX + craterHalfW * 1.5, this.summitY + 4);
      g.lineTo(this.volcanoX + baseHalfW * 0.7, this.summitY + 26);
      g.lineTo(this.volcanoX + baseHalfW * 1.05, this.surfaceY + 4);
    }
    g.closePath();
    g.fillPath();

    // Rim frost highlight along horizon and cone
    g.lineStyle(2.5, accentCol, 0.72);
    g.beginPath();
    g.moveTo(0, this.surfaceY);
    g.lineTo(this.volcanoX - baseHalfW, this.surfaceY);
    g.moveTo(this.volcanoX + baseHalfW, this.surfaceY);
    g.lineTo(this.viewW, this.surfaceY);
    g.strokePath();

    // 3. Injection Pipe from Pump Rig into the Subsurface Chamber
    if (this.pumpRig) {
      const pipeStartX = this.pumpRig.x + 12;
      const pipeStartY = this.surfaceY + 2;
      const pipeEndX = this.volcanoX - this.chamberRx * 0.72;
      const pipeEndY = this.chamberY - this.chamberRy * 0.15;

      g.lineStyle(10, 0x1e293b, 1);
      g.beginPath();
      g.moveTo(pipeStartX, pipeStartY);
      g.lineTo(pipeStartX, pipeEndY);
      g.lineTo(pipeEndX, pipeEndY);
      g.strokePath();

      g.lineStyle(4, accentCol, 0.55);
      g.beginPath();
      g.moveTo(pipeStartX, pipeStartY);
      g.lineTo(pipeStartX, pipeEndY);
      g.lineTo(pipeEndX, pipeEndY);
      g.strokePath();

      // Animated fluid pulses along the injection pipe while pumping
      if (this.sim && this.sim.pumpLevel > 0 && !this.sim.isFrostLocked) {
        const pulseSpeed = 0.8 + this.sim.pumpLevel * 0.55;
        for (let i = 0; i < 4; i++) {
          const p = (this.animTime * pulseSpeed + i * 0.25) % 1;
          let px: number;
          let py: number;
          if (p < 0.65) {
            const t = p / 0.65;
            px = pipeStartX;
            py = pipeStartY + (pipeEndY - pipeStartY) * t;
          } else {
            const t = (p - 0.65) / 0.35;
            px = pipeStartX + (pipeEndX - pipeStartX) * t;
            py = pipeEndY;
          }
          g.fillStyle(0xa5f3fc, 0.92);
          g.fillCircle(px, py, 4.5);
        }
      }
    }

    // 4. Cutaway Conduit & Subsurface Chamber Cavity
    g.fillStyle(0x090d24, 0.96);
    g.fillRect(
      this.volcanoX - this.conduitW * 0.5,
      this.summitY + 4,
      this.conduitW,
      this.chamberY - this.summitY
    );
    g.fillEllipse(this.volcanoX, this.chamberY, this.chamberRx * 2, this.chamberRy * 2);

    // Subtle crystalline chamber wall outline
    g.lineStyle(2.5, accentCol, 0.5);
    g.strokeEllipse(this.volcanoX, this.chamberY, this.chamberRx * 2, this.chamberRy * 2);
  }

  private drawSlushAndConduit(dt: number): void {
    const g = this.slushGfx;
    g.clear();

    const fill = this.sim ? this.sim.chamberFill : 38;
    const rim = this.sim ? this.sim.rimExpansion : 20;
    const pressureRatio = this.sim
      ? Math.min(1.2, this.sim.pressureMpa / Math.max(1, this.sim.world.targetPressureMpa))
      : 0.25;
    const frostLock = this.sim ? this.sim.frostLock : 0;
    const ammonia = this.sim ? this.sim.mix.ammonia : 25;

    // Slush color shifts from icy pale blue (low ammonia) -> luminous cyan-amethyst (optimal eutectic!)
    const slushColor =
      frostLock > 70
        ? 0x93c5fd
        : ammonia >= 18
          ? 0x38bdf8
          : 0x67e8f9;
    const glowColor = ammonia >= 18 ? 0xc084fc : 0x38bdf8;

    // 1. Expanding Water-Ice Rim around the chamber interior (demonstrating freezing expansion!)
    if (rim > 2) {
      const rimScale = Math.min(1, rim / 100);
      g.lineStyle(4 + rimScale * 14, 0xbae6fd, 0.26 + rimScale * 0.32);
      g.strokeEllipse(
        this.volcanoX,
        this.chamberY,
        this.chamberRx * 1.92,
        this.chamberRy * 1.9
      );
    }

    // 2. Chamber Slush Glow & Fill
    const fillFrac = Math.max(0.08, fill / 100);
    const rx = this.chamberRx * (0.35 + fillFrac * 0.56);
    const ry = this.chamberRy * (0.32 + fillFrac * 0.56);

    // Outer luminous amethyst aura
    g.fillStyle(glowColor, 0.24 + pressureRatio * 0.25);
    g.fillEllipse(this.volcanoX, this.chamberY + this.chamberRy * (1 - fillFrac) * 0.28, rx * 2.15, ry * 2.1);

    // Core cryomagma slush
    g.fillStyle(slushColor, 0.85);
    g.fillEllipse(this.volcanoX, this.chamberY + this.chamberRy * (1 - fillFrac) * 0.28, rx * 1.85, ry * 1.8);

    // 3. Rising Conduit Slush Column (rises with pressure!)
    const conduitHeight = this.chamberY - this.chamberRy * 0.65 - (this.summitY + 6);
    const columnH = conduitHeight * Math.min(1, Math.max(0.06, pressureRatio));
    const colTopY = this.chamberY - this.chamberRy * 0.65 - columnH;

    g.fillStyle(glowColor, 0.35);
    g.fillRect(
      this.volcanoX - this.conduitW * 0.44,
      colTopY,
      this.conduitW * 0.88,
      columnH + 14
    );
    g.fillStyle(slushColor, 0.9);
    g.fillRect(
      this.volcanoX - this.conduitW * 0.28,
      colTopY,
      this.conduitW * 0.56,
      columnH + 14
    );

    // 4. Rising Convection Bubbles inside chamber & conduit
    for (const b of this.bubbles) {
      b.y -= b.speed * dt * (1 + pressureRatio * 1.4);
      if (b.y < 0) {
        b.y = 1;
        b.x = (Math.random() - 0.5) * 1.3;
      }
      const bx = this.volcanoX + b.x * rx * 0.72;
      const by = this.chamberY + (b.y - 0.5) * ry * 1.3;
      g.fillStyle(0xe0f2fe, b.alpha * fillFrac);
      g.fillCircle(bx, by, b.r * (0.7 + 0.3 * Math.sin(this.animTime * 4 + b.r)));
    }

    // 5. Frost-Lock Jagged Ice Crystals inside the conduit if freezing!
    if (frostLock > 15) {
      const fFrac = Math.min(1, frostLock / 100);
      const spikeCount = Math.floor(3 + fFrac * 7);
      g.fillStyle(0xe0f2fe, 0.45 + fFrac * 0.48);
      for (let i = 0; i < spikeCount; i++) {
        const sy = this.summitY + 26 + (i / Math.max(1, spikeCount)) * (conduitHeight - 20);
        const side = i % 2 === 0 ? -1 : 1;
        const spikeLen = this.conduitW * (0.35 + fFrac * 0.52);
        const baseX = this.volcanoX + side * (this.conduitW * 0.5);
        g.fillTriangle(baseX, sy - 8, baseX, sy + 8, baseX - side * spikeLen, sy);
      }
    }
  }

  private drawHazardsAndPlume(dt: number): void {
    const g = this.fxGfx;
    g.clear();

    // 1. Thermal Shield Dome around Pump Rig
    if (this.sim && this.sim.thermalShieldActive && this.pumpRig) {
      const pulse = 0.88 + 0.12 * Math.sin(this.animTime * 7);
      const domeR = Math.max(52, this.pumpRig.displayWidth * 0.65);
      g.fillStyle(0x38bdf8, 0.16 * pulse);
      g.fillCircle(this.pumpRig.x, this.pumpRig.y - domeR * 0.25, domeR);
      g.lineStyle(3, 0x67e8f9, 0.85 * pulse);
      g.strokeCircle(this.pumpRig.x, this.pumpRig.y - domeR * 0.25, domeR);
      g.lineStyle(1.5, 0xe9d5ff, 0.65 * pulse);
      g.strokeCircle(this.pumpRig.x, this.pumpRig.y - domeR * 0.25, domeR * 0.86);
    }

    // 2. Ice Quake Bedrock Fractures (glowing cracks + leaking vapor jets)
    if (this.sim) {
      for (const f of this.sim.fractures) {
        const pos = this.getFractureWorldPos(f);
        const pulse = 0.7 + 0.3 * Math.sin(this.animTime * 9 + f.id);

        // Pulsing target ring
        g.lineStyle(2.5, 0xfb7185, 0.75 * pulse);
        g.strokeCircle(pos.x, pos.y, 26 + pulse * 6);
        g.fillStyle(0xfb7185, 0.16 * pulse);
        g.fillCircle(pos.x, pos.y, 24);

        // Jagged glowing crack
        const dir = f.side === 'left' ? -1 : 1;
        g.lineStyle(3.5, 0xfef08a, 0.95);
        g.beginPath();
        g.moveTo(pos.x - dir * 14, pos.y - 4);
        g.lineTo(pos.x - dir * 2, pos.y + 4);
        g.lineTo(pos.x + dir * 10, pos.y - 6);
        g.lineTo(pos.x + dir * 20, pos.y + 5);
        g.strokePath();

        // Escaping vapor wisps
        g.fillStyle(0xa5f3fc, 0.55 * pulse);
        for (let k = 0; k < 3; k++) {
          const drift = ((this.animTime * 40 + k * 14) % 36) * dir;
          g.fillCircle(pos.x + drift, pos.y - k * 4, 3 + k);
        }
      }
    }

    // 3. Cold Flash Cryogenic Snowstorm
    if (this.sim && this.sim.coldFlashActive) {
      g.fillStyle(0x0284c7, 0.14 + 0.05 * Math.sin(this.animTime * 6));
      g.fillRect(0, 0, this.viewW, this.viewH);

      g.fillStyle(0xe0f2fe, 0.85);
      for (const c of this.coldCrystals) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        if (c.x < 0) c.x += 1;
        if (c.y > 1) c.y -= 1;
        g.fillCircle(c.x * this.viewW, c.y * this.viewH, c.size);
      }
    }

    // 4. Cryovolcanic Eruption Plume Particles (gravity-responsive!)
    if (this.sim && this.sim.erupting) {
      const intensity = this.sim.currentPlumeIntensity || 1.1;
      const worldG = this.sim.world.gravityMs2;
      // Lower gravity = slower fall & taller plume!
      const gravAccel = 95 + worldG * 340;
      const spawnCount = Math.ceil(6 * intensity);

      for (let i = 0; i < spawnCount; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.48;
        const speed = (220 + Math.random() * 190) * Math.min(1.45, intensity);
        this.plumeParticles.push({
          x: this.volcanoX + (Math.random() - 0.5) * this.conduitW * 0.65,
          y: this.summitY + 4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 4 + Math.random() * 7,
          alpha: 0.95,
          life: 0,
          maxLife: 1.2 + Math.random() * 1.1,
          color: Math.random() < 0.35 ? 0xd8b4fe : Math.random() < 0.7 ? 0x67e8f9 : 0xf0f9ff,
        });
      }

      // Luminous summit jet core
      g.fillStyle(0xa5f3fc, 0.55);
      g.fillTriangle(
        this.volcanoX - this.conduitW * 0.45,
        this.summitY + 6,
        this.volcanoX + this.conduitW * 0.45,
        this.summitY + 6,
        this.volcanoX,
        this.summitY - 95 * intensity
      );

      // Update particles with world gravity
      this.updatePlumeParticles(dt, gravAccel);
    } else if (this.plumeParticles.length > 0) {
      const worldG = this.sim ? this.sim.world.gravityMs2 : 0.28;
      this.updatePlumeParticles(dt, 95 + worldG * 340);
    } else if (this.sim && this.sim.canErupt()) {
      // Gentle pre-eruption steam wisps from summit vent when ready!
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 8);
      g.fillStyle(0xa5f3fc, 0.35 + pulse * 0.35);
      g.fillCircle(this.volcanoX, this.summitY - 6 - pulse * 10, 10 + pulse * 5);
    }
  }

  private updatePlumeParticles(dt: number, gravAccel: number): void {
    const g = this.fxGfx;
    for (let i = this.plumeParticles.length - 1; i >= 0; i--) {
      const p = this.plumeParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.plumeParticles.splice(i, 1);
        continue;
      }
      p.vy += gravAccel * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const frac = 1 - p.life / p.maxLife;
      g.fillStyle(p.color, frac * p.alpha);
      g.fillCircle(p.x, p.y, p.size * (0.6 + (1 - frac) * 1.1));
    }
  }

  private getFractureWorldPos(f: Fracture): { x: number; y: number } {
    const dir = f.side === 'left' ? -1 : 1;
    const x = this.volcanoX + dir * (this.conduitW * 0.5 + 24 + (1 - f.normY) * 18);
    const y = this.summitY + 40 + f.normY * (this.chamberY - this.summitY - 40);
    return { x, y };
  }

  private syncFractureZones(): void {
    if (!this.sim) return;
    const activeIds = new Set(this.sim.fractures.map((f) => f.id));

    // Remove patched fractures
    for (const [id, vis] of this.fractureVisuals.entries()) {
      if (!activeIds.has(id)) {
        vis.zone.destroy();
        vis.label.destroy();
        this.fractureVisuals.delete(id);
      }
    }

    // Add or reposition active fractures
    for (const f of this.sim.fractures) {
      const pos = this.getFractureWorldPos(f);
      let vis = this.fractureVisuals.get(f.id);
      if (!vis) {
        const hitRadius = this.sim.hasTech('nanofoam_seal') ? 68 : 56;
        const zone = this.add
          .zone(pos.x, pos.y, hitRadius * 2, hitRadius * 2)
          .setInteractive({ useHandCursor: true });

        zone.on('pointerdown', () => {
          this.sim.patchFracture(f.id);
        });

        const label = this.add
          .text(pos.x, pos.y - 34, 'SEAL CRACK!', {
            fontFamily: '"Chakra Petch", sans-serif',
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#fef08a',
            backgroundColor: 'rgba(159, 18, 57, 0.88)',
            padding: { x: 6, y: 2 },
          })
          .setOrigin(0.5, 0.5);

        vis = { id: f.id, zone, label, x: pos.x, y: pos.y };
        this.fractureVisuals.set(f.id, vis);
      } else {
        vis.x = pos.x;
        vis.y = pos.y;
        vis.zone.setPosition(pos.x, pos.y);
        vis.label.setPosition(pos.x, pos.y - 34);
      }
    }
  }
}
