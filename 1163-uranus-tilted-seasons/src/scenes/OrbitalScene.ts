import Phaser from 'phaser';
import { AudioManager } from '@pillowfort/web-kit/audio';
import { UranusSimulation } from '../sim/UranusPhysics';
import { ProbeType, ViewMode } from '../types';

export interface OrbitalSceneCallbacks {
  sim: UranusSimulation;
  audio: AudioManager;
  onSceneReady: () => void;
  onStateChanged: () => void;
}

export class OrbitalScene extends Phaser.Scene {
  private sim!: UranusSimulation;
  private audio!: AudioManager;
  private onSceneReady?: () => void;
  private onStateChanged?: () => void;

  public viewMode: ViewMode = 'orbit';
  private viewBlend = 0; // 0 = orbit, 1 = closeup
  private isPlaying = false;

  // Layout coordinates
  private centerX = 640;
  private centerY = 360;
  private orbitRadiusX = 240;
  private orbitRadiusY = 180;
  private uranusScreenX = 880;
  private uranusScreenY = 360;
  private uranusVisualRadius = 38;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private sunSprite!: Phaser.GameObjects.Image;
  private uranusSprite!: Phaser.GameObjects.Image;
  private backdropGfx!: Phaser.GameObjects.Graphics;
  private magnetBackGfx!: Phaser.GameObjects.Graphics;
  private ringBackGfx!: Phaser.GameObjects.Graphics;
  private planetOverlayGfx!: Phaser.GameObjects.Graphics;
  private ringFrontGfx!: Phaser.GameObjects.Graphics;
  private magnetFrontGfx!: Phaser.GameObjects.Graphics;
  private tracerGfx!: Phaser.GameObjects.Graphics;

  private labelNorth!: Phaser.GameObjects.Text;
  private labelSouth!: Phaser.GameObjects.Text;
  private labelTilt!: Phaser.GameObjects.Text;
  private labelSun!: Phaser.GameObjects.Text;
  private milestoneLabels: Phaser.GameObjects.Text[] = [];

  private sensorSprites = new Map<number, Phaser.GameObjects.Image>();
  private probeSprites = new Map<number, Phaser.GameObjects.Image>();

  // Pointer drag tracing
  private isDraggingTrace = false;
  private traceTrail: Array<{ x: number; y: number; life: number }> = [];
  private lastTraceDistCheck = 0;

  // Bound resize handler for clean teardown
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyV?: Phaser.Input.Keyboard.Key;
  private keyR?: Phaser.Input.Keyboard.Key;
  private keyM?: Phaser.Input.Keyboard.Key;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;

  constructor() {
    super({ key: 'OrbitalScene' });
  }

  public init(data?: OrbitalSceneCallbacks): void {
    if (data) {
      this.sim = data.sim;
      this.audio = data.audio;
      this.onSceneReady = data.onSceneReady;
      this.onStateChanged = data.onStateChanged;
    }
    this.isDraggingTrace = false;
    this.traceTrail = [];
    this.sensorSprites.clear();
    this.probeSprites.clear();
    this.milestoneLabels = [];
  }

  public preload(): void {
    this.load.image('deep_space', 'assets/backgrounds/deep_space.png');
    this.load.image('sun', 'assets/sprites/sun.png');
    this.load.image('uranus', 'assets/sprites/uranus.png');
    this.load.image('probe_methane', 'assets/sprites/probe_methane.png');
    this.load.image('probe_solar', 'assets/sprites/probe_solar.png');
    this.load.image('probe_mantle', 'assets/sprites/probe_mantle.png');
    this.load.image('mag_sensor', 'assets/sprites/mag_sensor.png');
  }

  public create(): void {
    this.bgImage = this.add.image(0, 0, 'deep_space').setOrigin(0.5, 0.5).setDepth(0);
    this.backdropGfx = this.add.graphics().setDepth(2);

    this.sunSprite = this.add.image(0, 0, 'sun').setOrigin(0.5, 0.5).setDepth(4);
    this.labelSun = this.add
      .text(0, 0, 'SUN', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fde68a',
        stroke: '#04101d',
        strokeThickness: 3
      })
      .setOrigin(0.5, 0)
      .setDepth(6);

    const milestoneTexts = ['N. SUMMER (Yr 0)', 'EQUINOX (Yr 21)', 'S. SUMMER (Yr 42)', 'EQUINOX (Yr 63)'];
    this.milestoneLabels = milestoneTexts.map((txt) =>
      this.add
        .text(0, 0, txt, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#7dd3fc',
          stroke: '#04101d',
          strokeThickness: 3
        })
        .setOrigin(0.5, 0.5)
        .setDepth(5)
    );

    this.magnetBackGfx = this.add.graphics().setDepth(6);
    this.ringBackGfx = this.add.graphics().setDepth(8);

    // Uranus sprite rotated 90° so its horizontal cloud bands run vertically (perpendicular to the horizontal sideways spin axis!)
    this.uranusSprite = this.add.image(0, 0, 'uranus').setOrigin(0.5, 0.5).setDepth(10);
    this.uranusSprite.setRotation(Math.PI / 2);

    this.planetOverlayGfx = this.add.graphics().setDepth(12);
    this.ringFrontGfx = this.add.graphics().setDepth(14);
    this.magnetFrontGfx = this.add.graphics().setDepth(16);
    this.tracerGfx = this.add.graphics().setDepth(22);

    this.labelNorth = this.add
      .text(0, 0, 'N', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fef08a',
        stroke: '#04101d',
        strokeThickness: 4
      })
      .setOrigin(0.5, 0.5)
      .setDepth(24);

    this.labelSouth = this.add
      .text(0, 0, 'S', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#a5f3fc',
        stroke: '#04101d',
        strokeThickness: 4
      })
      .setOrigin(0.5, 0.5)
      .setDepth(24);

    this.labelTilt = this.add
      .text(0, 0, '98° TILT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#99f6e4',
        stroke: '#04101d',
        strokeThickness: 3
      })
      .setOrigin(0.5, 0.5)
      .setDepth(24);

    this.setupInput();
    this.updateLayout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.sensorSprites.forEach((s) => s.destroy());
      this.sensorSprites.clear();
      this.probeSprites.forEach((p) => p.destroy());
      this.probeSprites.clear();
    });

    this.onSceneReady?.();
  }

  private setupInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPlaying) return;
      this.audio.unlock();

      const dx = pointer.x - this.uranusScreenX;
      const dy = pointer.y - this.uranusScreenY;
      const dist = Math.hypot(dx, dy);

      if (this.sim.activeTool === 'tracer') {
        this.isDraggingTrace = true;
        this.lastTraceDistCheck = 0;
        this.traceTrail.push({ x: pointer.x, y: pointer.y, life: 1 });
        if (this.sim.recordFieldTrace(dx, dy, this.uranusVisualRadius)) {
          this.audio.playSfx('sensor', { rate: 0.95 + Math.random() * 0.15 });
          this.onStateChanged?.();
        } else if (dist > this.uranusVisualRadius * 5.2 && this.viewMode === 'orbit') {
          // Clicking near Uranus's orbit jumps Uranus gently toward that angle!
          const ang = Math.atan2(
            (pointer.y - this.centerY) / Math.max(this.orbitRadiusY, 1),
            (pointer.x - this.centerX) / Math.max(this.orbitRadiusX, 1)
          );
          const normAng = (ang + Math.PI * 2) % (Math.PI * 2);
          const year = (normAng / (Math.PI * 2)) * 84;
          const orbDist = Math.hypot(
            (pointer.x - this.centerX) / Math.max(this.orbitRadiusX, 1),
            (pointer.y - this.centerY) / Math.max(this.orbitRadiusY, 1)
          );
          if (Math.abs(orbDist - 1) < 0.24) {
            this.sim.setOrbitalYear(year);
            this.audio.playSfx('time');
            this.onStateChanged?.();
          }
        }
      } else {
        // Launch selected atmospheric probe toward Uranus
        const probeType = this.sim.activeTool as ProbeType;
        if (this.sim.launchProbe(probeType, pointer.x, pointer.y)) {
          this.audio.playSfx('launch');
          this.onStateChanged?.();
        }
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPlaying || !this.isDraggingTrace || !pointer.isDown) return;
      if (this.sim.activeTool !== 'tracer') return;

      this.traceTrail.push({ x: pointer.x, y: pointer.y, life: 1 });
      if (this.traceTrail.length > 48) {
        this.traceTrail.shift();
      }

      this.lastTraceDistCheck += Math.hypot(pointer.x - pointer.prevPosition.x, pointer.y - pointer.prevPosition.y);
      if (this.lastTraceDistCheck >= 26) {
        this.lastTraceDistCheck = 0;
        const dx = pointer.x - this.uranusScreenX;
        const dy = pointer.y - this.uranusScreenY;
        if (this.sim.recordFieldTrace(dx, dy, this.uranusVisualRadius)) {
          this.audio.playSfx('trace', { rate: 0.9 + Math.random() * 0.25 });
          this.onStateChanged?.();
        }
      }
    });

    this.input.on('pointerup', () => {
      this.isDraggingTrace = false;
    });

    if (this.input.keyboard) {
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyV = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.V);
      this.keyR = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
      this.keyM = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
      this.cursors = this.input.keyboard.createCursorKeys();
    }
  }

  public setPlaying(playing: boolean): void {
    this.isPlaying = playing;
  }

  public setViewMode(mode: ViewMode): void {
    this.viewMode = mode;
    this.onStateChanged?.();
  }

  public deploySensorOffset(offsetX: number, offsetY: number): void {
    if (this.sim.recordFieldTrace(offsetX, offsetY, this.uranusVisualRadius)) {
      this.audio.playSfx('sensor');
      this.onStateChanged?.();
    }
  }

  public launchProbeFromCenter(type: ProbeType): boolean {
    const ok = this.sim.launchProbe(type, this.centerX, this.centerY);
    if (ok) {
      this.audio.playSfx('launch');
      this.onStateChanged?.();
    }
    return ok;
  }

  private updateLayout(width: number, height: number): void {
    if (!this.bgImage) return;

    // Cover background cleanly
    const bgScale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
    this.bgImage.setPosition(width / 2, height / 2).setScale(bgScale);

    // Offset orbital center slightly right on wide desktop to balance left telemetry card
    const isWideDesktop = width >= 900 && height >= 520;
    const isCompact = width < 720 || height < 500;
    this.centerX = isWideDesktop ? width * 0.56 : width * 0.5;
    this.centerY = isCompact ? height * 0.43 : height * 0.47;

    const availW = isWideDesktop ? width * 0.66 : width * 0.84;
    const availH = isCompact ? height * 0.44 : height * 0.54;
    this.orbitRadiusX = Math.max(95, Math.min(availW * 0.44, 310));
    this.orbitRadiusY = Math.max(72, Math.min(availH * 0.44, 210));
  }

  public stepSimulation(dtSeconds: number): void {
    this.sim.step(dtSeconds, true);
    this.renderSimulation(dtSeconds);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);

    if (this.isPlaying) {
      this.handleKeyboardAndGamepad(dt);
    }

    this.sim.step(dt, this.isPlaying);
    this.renderSimulation(dt);
  }

  private handleKeyboardAndGamepad(dt: number): void {
    if (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) {
      this.sim.paused = !this.sim.paused;
      this.audio.playSfx('click');
      this.onStateChanged?.();
    }
    if (this.keyV && Phaser.Input.Keyboard.JustDown(this.keyV)) {
      this.viewMode = this.viewMode === 'orbit' ? 'closeup' : 'orbit';
      this.audio.playSfx('click');
      this.onStateChanged?.();
    }
    if (this.keyR && Phaser.Input.Keyboard.JustDown(this.keyR)) {
      this.sim.setRingScanner(!this.sim.ringScanner);
      this.audio.playSfx('scan');
      this.onStateChanged?.();
    }
    if (this.keyM && Phaser.Input.Keyboard.JustDown(this.keyM)) {
      this.audio.toggleMute();
      this.onStateChanged?.();
    }

    // Left/Right arrows scrub orbital year smoothly
    if (this.cursors?.right?.isDown) {
      this.sim.setOrbitalYear(this.sim.orbitalYear + dt * 12);
      this.onStateChanged?.();
    } else if (this.cursors?.left?.isDown) {
      this.sim.setOrbitalYear(this.sim.orbitalYear - dt * 12);
      this.onStateChanged?.();
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      const axisX = pad.axes[0] ?? 0;
      if (Math.abs(axisX) > 0.25) {
        this.sim.setOrbitalYear(this.sim.orbitalYear + axisX * dt * 14);
        this.onStateChanged?.();
      }
    }
  }

  private renderSimulation(dt: number): void {
    const tel = this.sim.getTelemetry();
    const targetBlend = this.viewMode === 'closeup' ? 1 : 0;
    this.viewBlend += (targetBlend - this.viewBlend) * Math.min(1, dt * 6.5);

    const w = this.scale.width;
    const h = this.scale.height;

    // Orbital coordinates of Uranus
    const orbX = this.centerX + Math.cos(tel.orbitalAngle) * this.orbitRadiusX;
    const orbY = this.centerY + Math.sin(tel.orbitalAngle) * this.orbitRadiusY;

    // Blend between Orbit View and Close-Up View
    const closeX = this.centerX;
    const closeY = this.centerY;
    this.uranusScreenX = Phaser.Math.Linear(orbX, closeX, this.viewBlend);
    this.uranusScreenY = Phaser.Math.Linear(orbY, closeY, this.viewBlend);

    const baseOrbitRadius = Math.max(26, Math.min(42, Math.min(w, h) * 0.056));
    const closeRadius = Math.max(66, Math.min(106, Math.min(w, h) * 0.145));
    this.uranusVisualRadius = Phaser.Math.Linear(baseOrbitRadius, closeRadius, this.viewBlend);

    // Direction vector from Uranus toward Sun
    const sunDirX = -Math.cos(tel.orbitalAngle);
    const sunDirY = -Math.sin(tel.orbitalAngle);

    // 1. Backdrop graphics: Orbital ring, solar rays, solar wind stream
    this.backdropGfx.clear();

    const orbitAlpha = Math.max(0, 1 - this.viewBlend * 1.25);
    if (orbitAlpha > 0.02) {
      // Subtle orbital track
      this.backdropGfx.lineStyle(1.5, 0x5eead4, 0.22 * orbitAlpha);
      this.backdropGfx.strokeEllipse(this.centerX, this.centerY, this.orbitRadiusX * 2, this.orbitRadiusY * 2);

      // Faint inner reference grid circle
      this.backdropGfx.lineStyle(1, 0x38bdf8, 0.1 * orbitAlpha);
      this.backdropGfx.strokeEllipse(
        this.centerX,
        this.centerY,
        this.orbitRadiusX * 1.15,
        this.orbitRadiusY * 1.15
      );

      // Milestone dots on orbit
      const milestoneAngles = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];
      milestoneAngles.forEach((ang, idx) => {
        const mx = this.centerX + Math.cos(ang) * this.orbitRadiusX;
        const my = this.centerY + Math.sin(ang) * this.orbitRadiusY;
        this.backdropGfx.fillStyle(idx % 2 === 0 ? 0xfcd34d : 0x5eead4, 0.7 * orbitAlpha);
        this.backdropGfx.fillCircle(mx, my, 4);

        const lbl = this.milestoneLabels[idx];
        if (lbl) {
          const offsetY = idx === 1 ? 18 : idx === 3 ? -18 : 26;
          const offsetX = idx === 0 ? 12 : idx === 2 ? -12 : 0;
          lbl.setPosition(mx + offsetX, my + offsetY);
          lbl.setAlpha(0.85 * orbitAlpha);
        }
      });

      // Soft sunbeam line toward Uranus
      this.backdropGfx.lineStyle(2, 0xfde68a, 0.16 * orbitAlpha);
      this.backdropGfx.beginPath();
      this.backdropGfx.moveTo(this.centerX, this.centerY);
      this.backdropGfx.lineTo(orbX, orbY);
      this.backdropGfx.strokePath();
    } else {
      this.milestoneLabels.forEach((l) => l.setAlpha(0));
    }

    // Sun sprite & radial glow
    const sunVisibleAlpha = Math.max(0, 1 - this.viewBlend * 1.35);
    const sunPulse = 1 + Math.sin(this.sim.spinAngle * 0.7) * 0.03;
    const sunSize = Math.max(66, Math.min(96, Math.min(w, h) * 0.13)) * sunPulse;
    this.sunSprite
      .setPosition(this.centerX, this.centerY)
      .setDisplaySize(sunSize, sunSize)
      .setAlpha(sunVisibleAlpha);
    this.labelSun.setPosition(this.centerX, this.centerY + sunSize * 0.45).setAlpha(0.9 * sunVisibleAlpha);

    if (sunVisibleAlpha > 0.02) {
      this.backdropGfx.fillStyle(0xfcd34d, 0.08 * sunVisibleAlpha);
      this.backdropGfx.fillCircle(this.centerX, this.centerY, sunSize * 0.85);
      this.backdropGfx.fillStyle(0xfef08a, 0.05 * sunVisibleAlpha);
      this.backdropGfx.fillCircle(this.centerX, this.centerY, sunSize * 1.25);
    }

    // Solar Wind Particles (radial in Orbit View; streaming from Sun direction in Close-Up View!)
    this.drawSolarWind(sunDirX, sunDirY, orbitAlpha);

    // 2. Uranus sprite placement (body is 384/512 = 0.75 of texture)
    const uranusDisplaySize = (this.uranusVisualRadius * 2) / 0.75;
    this.uranusSprite
      .setPosition(this.uranusScreenX, this.uranusScreenY)
      .setDisplaySize(uranusDisplaySize, uranusDisplaySize);

    // 3. Faint Vertical Dark Rings (Back half behind Uranus, Front half in front)
    this.drawDarkRings();

    // 4. Tumbling Corkscrew Magnetosphere (Back & Front layers)
    this.drawCorkscrewMagnetosphere(sunDirX, sunDirY);

    // 5. Planet Illumination Terminator & 98° Spin Axis Arrow + N/S Markers
    this.drawPlanetLightingAndAxis(sunDirX, sunDirY);

    // 6. Sync deployed Magnetic Sensor buoys & Atmospheric Probes
    this.syncSensorsAndProbes();

    // 7. Interactive Tracer Trail
    this.drawTracerTrail(dt);
  }

  private drawSolarWind(sunDirX: number, sunDirY: number, orbitAlpha: number): void {
    const ux = this.uranusScreenX;
    const uy = this.uranusScreenY;
    const bowR = this.uranusVisualRadius * 2.15;

    for (const p of this.sim.windParticles) {
      let px: number;
      let py: number;
      let vx: number;
      let vy: number;

      if (this.viewBlend < 0.5) {
        // Radial from Sun
        px = this.centerX + Math.cos(p.angle) * this.orbitRadiusX * p.dist;
        py = this.centerY + Math.sin(p.angle) * this.orbitRadiusY * p.dist;
        vx = Math.cos(p.angle);
        vy = Math.sin(p.angle);
      } else {
        // Streaming from Sun direction across Close-Up view
        const flowX = -sunDirX;
        const flowY = -sunDirY;
        const perpX = -flowY;
        const perpY = flowX;
        const along = (p.dist - 0.8) * this.uranusVisualRadius * 7.5;
        const across = Math.sin(p.angle * 3) * this.uranusVisualRadius * 3.8;
        px = ux + flowX * along + perpX * across;
        py = uy + flowY * along + perpY * across;
        vx = flowX;
        vy = flowY;
      }

      // Deflect particles around Uranus's magnetosphere bow shock!
      const dx = px - ux;
      const dy = py - uy;
      const distU = Math.hypot(dx, dy);
      let color = 0xfde68a;
      let alpha = p.alpha * (0.45 + 0.45 * (1 - orbitAlpha));

      if (distU < bowR && distU > 1) {
        const push = (bowR - distU) * 1.15;
        px += (dx / distU) * push;
        py += (dy / distU) * push;
        color = 0x5eead4; // Highlighted cyan deflection at bow shock!
        alpha = Math.min(0.95, alpha + 0.38);
      }

      this.backdropGfx.lineStyle(p.size, color, alpha);
      this.backdropGfx.beginPath();
      this.backdropGfx.moveTo(px - vx * 7, py - vy * 7);
      this.backdropGfx.lineTo(px + vx * 5, py + vy * 5);
      this.backdropGfx.strokePath();
    }
  }

  private drawDarkRings(): void {
    this.ringBackGfx.clear();
    this.ringFrontGfx.clear();

    const ux = this.uranusScreenX;
    const uy = this.uranusScreenY;
    const r = this.uranusVisualRadius;

    // Rings lie in Uranus's equatorial plane (vertical since spin axis is horizontal!).
    // Drawn as thin vertical ellipses slightly tilted by 8° (98° axial tilt).
    const ringScales = [1.34, 1.48, 1.66, 1.84];
    const highlighted = this.sim.ringScanner;

    for (let i = 0; i < ringScales.length; i++) {
      const ry = r * ringScales[i];
      const rx = ry * 0.24; // Slight perspective opening
      const isEpsilon = i === ringScales.length - 1;
      const lineW = highlighted ? (isEpsilon ? 2.6 : 1.7) : isEpsilon ? 1.5 : 1.0;
      const color = highlighted ? (isEpsilon ? 0x99f6e4 : 0x5eead4) : 0x64748b;
      const alpha = highlighted ? (isEpsilon ? 0.88 : 0.62) : isEpsilon ? 0.34 : 0.22;

      // Back half (left side of ellipse: PI/2 to 3*PI/2)
      this.ringBackGfx.lineStyle(lineW, color, alpha * 0.78);
      this.ringBackGfx.beginPath();
      for (let step = 0; step <= 24; step++) {
        const a = Math.PI / 2 + (step / 24) * Math.PI;
        const x = ux + Math.cos(a) * rx;
        const y = uy + Math.sin(a) * ry;
        if (step === 0) this.ringBackGfx.moveTo(x, y);
        else this.ringBackGfx.lineTo(x, y);
      }
      this.ringBackGfx.strokePath();

      // Front half (right side of ellipse: -PI/2 to PI/2)
      this.ringFrontGfx.lineStyle(lineW, color, alpha);
      this.ringFrontGfx.beginPath();
      for (let step = 0; step <= 24; step++) {
        const a = -Math.PI / 2 + (step / 24) * Math.PI;
        const x = ux + Math.cos(a) * rx;
        const y = uy + Math.sin(a) * ry;
        if (step === 0) this.ringFrontGfx.moveTo(x, y);
        else this.ringFrontGfx.lineTo(x, y);
      }
      this.ringFrontGfx.strokePath();
    }

    if (highlighted) {
      // Subtle scanning shimmer ring
      const pulse = 0.5 + 0.5 * Math.sin(this.sim.spinAngle * 2.5);
      this.ringFrontGfx.lineStyle(1, 0xfcd34d, 0.35 + pulse * 0.3);
      this.ringFrontGfx.strokeEllipse(ux, uy, r * 1.84 * 0.48, r * 1.84 * 2);
    }
  }

  private drawCorkscrewMagnetosphere(sunDirX: number, sunDirY: number): void {
    this.magnetBackGfx.clear();
    this.magnetFrontGfx.clear();

    const ux = this.uranusScreenX;
    const uy = this.uranusScreenY;
    const r = this.uranusVisualRadius;
    const dipole = this.sim.getMagneticDipole();
    const mappedFactor = Math.max(0.18, this.sim.progress.magMappedPct / 100);

    // Off-center magnetic dipole origin
    const mx = ux + dipole.offsetX * r;
    const my = uy + dipole.offsetY * r;

    // Draw bow shock curve facing the Sun
    const bowAngle = Math.atan2(sunDirY, sunDirX);
    const bowRadius = r * 2.15;
    this.magnetBackGfx.lineStyle(1.6, 0x38bdf8, 0.16 + mappedFactor * 0.28);
    this.magnetBackGfx.beginPath();
    for (let i = -12; i <= 12; i++) {
      const a = bowAngle + (i / 12) * 1.35;
      const distMod = bowRadius * (1 + Math.abs(i / 12) * 0.35);
      const bx = ux + Math.cos(a) * distMod;
      const by = uy + Math.sin(a) * distMod;
      if (i === -12) this.magnetBackGfx.moveTo(bx, by);
      else this.magnetBackGfx.lineTo(bx, by);
    }
    this.magnetBackGfx.strokePath();

    // Draw tumbling dipole loops (59° tilted & off-center!)
    const dipoleAng = Math.atan2(dipole.axisY, dipole.axisX);
    const perpX = -Math.sin(dipoleAng);
    const perpY = Math.cos(dipoleAng);
    const dirX = Math.cos(dipoleAng);
    const dirY = Math.sin(dipoleAng);

    const loopRadii = [1.55, 2.25, 2.95];
    for (let li = 0; li < loopRadii.length; li++) {
      const lr = r * loopRadii[li];
      const baseAlpha = (0.14 + mappedFactor * 0.56) * (1 - li * 0.15);
      const gfx = dipole.tumbleZ >= 0 ? this.magnetFrontGfx : this.magnetBackGfx;

      for (const side of [-1, 1]) {
        gfx.lineStyle(1.4 + mappedFactor * 0.9, li === 0 ? 0x99f6e4 : 0x2dd4bf, baseAlpha);
        gfx.beginPath();
        for (let s = 0; s <= 20; s++) {
          const t = (s / 20) * Math.PI;
          const sinT = Math.sin(t);
          const along = Math.cos(t) * r * 0.72;
          const out = sinT * sinT * lr * side;
          const px = mx + dirX * along + perpX * out;
          const py = my + dirY * along + perpY * out;
          if (s === 0) gfx.moveTo(px, py);
          else gfx.lineTo(px, py);
        }
        gfx.strokePath();
      }
    }

    // Draw the twisting CORKSCREW magnetotail streaming away from the Sun!
    const tailDirX = -sunDirX;
    const tailDirY = -sunDirY;
    const tailPerpX = -tailDirY;
    const tailPerpY = tailDirX;
    const tailLen = r * (3.6 + mappedFactor * 2.2);

    for (let strand = 0; strand < 2; strand++) {
      const phaseShift = strand * Math.PI;
      const color = strand === 0 ? 0x5eead4 : 0x7dd3fc;
      this.magnetFrontGfx.lineStyle(1.5 + mappedFactor * 1.1, color, 0.22 + mappedFactor * 0.58);
      this.magnetFrontGfx.beginPath();
      for (let i = 0; i <= 28; i++) {
        const u = i / 28;
        const distAlong = r * 0.9 + u * tailLen;
        const helixPhase = u * Math.PI * 3.6 - this.sim.spinAngle * 1.5 + phaseShift;
        const helixAmp = r * (0.45 + u * 0.75);
        const hx = mx + tailDirX * distAlong + tailPerpX * Math.sin(helixPhase) * helixAmp;
        const hy = my + tailDirY * distAlong + tailPerpY * Math.sin(helixPhase) * helixAmp;
        if (i === 0) this.magnetFrontGfx.moveTo(hx, hy);
        else this.magnetFrontGfx.lineTo(hx, hy);
      }
      this.magnetFrontGfx.strokePath();
    }

    // Highlight off-center magnetic dipole bar marker in Close-Up or once mapped > 15%
    if (this.viewBlend > 0.35 || mappedFactor > 0.2) {
      const markerAlpha = Math.max(this.viewBlend * 0.75, mappedFactor * 0.65);
      this.magnetFrontGfx.lineStyle(2, 0xf472b6, markerAlpha * 0.85);
      this.magnetFrontGfx.beginPath();
      this.magnetFrontGfx.moveTo(mx - dirX * r * 0.55, my - dirY * r * 0.55);
      this.magnetFrontGfx.lineTo(mx + dirX * r * 0.55, my + dirY * r * 0.55);
      this.magnetFrontGfx.strokePath();
      this.magnetFrontGfx.fillStyle(0xf472b6, markerAlpha);
      this.magnetFrontGfx.fillCircle(mx, my, 3.5);
    }
  }

  private drawPlanetLightingAndAxis(sunDirX: number, sunDirY: number): void {
    this.planetOverlayGfx.clear();

    const ux = this.uranusScreenX;
    const uy = this.uranusScreenY;
    const r = this.uranusVisualRadius;

    // Night-side terminator shadow (opposite the Sun direction)
    const nightAngle = Math.atan2(-sunDirY, -sunDirX);
    this.planetOverlayGfx.fillStyle(0x030c18, 0.56);
    this.planetOverlayGfx.beginPath();
    this.planetOverlayGfx.arc(ux, uy, r * 1.01, nightAngle - Math.PI / 2, nightAngle + Math.PI / 2, false);
    this.planetOverlayGfx.closePath();
    this.planetOverlayGfx.fillPath();

    // Subtle sunlit rim highlight on day side
    const dayAngle = Math.atan2(sunDirY, sunDirX);
    this.planetOverlayGfx.lineStyle(2.2, 0xfef08a, 0.45);
    this.planetOverlayGfx.beginPath();
    this.planetOverlayGfx.arc(ux, uy, r * 1.02, dayAngle - 0.95, dayAngle + 0.95, false);
    this.planetOverlayGfx.strokePath();

    // 98° Sideways Spin Axis Arrow (horizontal inertial axis: Left = North Pole, Right = South Pole)
    const axisLen = r * 1.62;
    const nX = ux - axisLen;
    const nY = uy;
    const sX = ux + axisLen;
    const sY = uy;

    this.planetOverlayGfx.lineStyle(2.2, 0xfef08a, 0.82);
    this.planetOverlayGfx.beginPath();
    this.planetOverlayGfx.moveTo(sX, sY);
    this.planetOverlayGfx.lineTo(nX, nY);
    this.planetOverlayGfx.strokePath();

    // Arrowhead at North Pole
    this.planetOverlayGfx.fillStyle(0xfef08a, 0.95);
    this.planetOverlayGfx.fillTriangle(nX - 7, nY, nX + 5, nY - 5, nX + 5, nY + 5);

    // Subtle spin-rotation arc around the axis
    this.planetOverlayGfx.lineStyle(1.4, 0x99f6e4, 0.55);
    this.planetOverlayGfx.beginPath();
    this.planetOverlayGfx.arc(ux - r * 1.24, uy, 8, -Math.PI * 0.65, Math.PI * 0.65, false);
    this.planetOverlayGfx.strokePath();

    this.labelNorth.setPosition(nX - 15, nY);
    this.labelSouth.setPosition(sX + 15, sY);
    this.labelTilt.setPosition(ux, uy - r * 1.18 - 10);
  }

  private syncSensorsAndProbes(): void {
    const ux = this.uranusScreenX;
    const uy = this.uranusScreenY;
    const r = this.uranusVisualRadius;

    // Sync Magnetic Sensor sprites
    const activeSensorIds = new Set<number>();
    for (const s of this.sim.sensors) {
      activeSensorIds.add(s.id);
      let spr = this.sensorSprites.get(s.id);
      if (!spr) {
        spr = this.add.image(ux, uy, 'mag_sensor').setDepth(18);
        this.sensorSprites.set(s.id, spr);
      }
      const orbitDrift = Math.sin(this.sim.spinAngle * 0.5 + s.phaseOffset) * 0.08;
      const sx = ux + Math.cos(s.localAngle + orbitDrift) * s.localDist * r;
      const sy = uy + Math.sin(s.localAngle + orbitDrift) * s.localDist * r;
      const sz = Math.max(18, Math.min(30, r * 0.44));
      spr.setPosition(sx, sy).setDisplaySize(sz, sz).setRotation(s.localAngle + Math.PI / 2);

      // Pulse ring around sensor
      const pAlpha = 0.5 * (1 - s.pulse / (Math.PI * 2));
      const pRad = sz * (0.45 + (s.pulse / (Math.PI * 2)) * 0.9);
      this.magnetFrontGfx.lineStyle(1.4, 0x99f6e4, pAlpha);
      this.magnetFrontGfx.strokeCircle(sx, sy, pRad);
    }

    for (const [id, spr] of this.sensorSprites.entries()) {
      if (!activeSensorIds.has(id)) {
        spr.destroy();
        this.sensorSprites.delete(id);
      }
    }

    // Sync Atmospheric Probe sprites
    const activeProbeIds = new Set<number>();
    const texMap: Record<ProbeType, string> = {
      methane: 'probe_methane',
      solar: 'probe_solar',
      mantle: 'probe_mantle'
    };

    for (const pr of this.sim.probes) {
      activeProbeIds.add(pr.id);
      let spr = this.probeSprites.get(pr.id);
      if (!spr) {
        spr = this.add.image(pr.startX, pr.startY, texMap[pr.type]).setDepth(20);
        this.probeSprites.set(pr.id, spr);
      }

      const targetX = ux + Math.cos(pr.orbitAngle) * r * pr.orbitRadius;
      const targetY = uy + Math.sin(pr.orbitAngle) * r * pr.orbitRadius;
      const t = Phaser.Math.Easing.Cubic.Out(pr.progress);
      const px = Phaser.Math.Linear(pr.startX, targetX, t);
      const py = Phaser.Math.Linear(pr.startY, targetY, t);
      const sz = Math.max(28, Math.min(44, r * 0.65));

      const heading =
        pr.progress < 1
          ? Math.atan2(targetY - pr.startY, targetX - pr.startX) + Math.PI / 2
          : pr.orbitAngle + Math.PI;

      spr.setPosition(px, py).setDisplaySize(sz, sz).setRotation(heading);

      // Flight trail or active orbital scanner ring
      if (pr.progress < 1) {
        this.magnetFrontGfx.lineStyle(1.5, 0xfcd34d, 0.5);
        this.magnetFrontGfx.beginPath();
        this.magnetFrontGfx.moveTo(pr.startX, pr.startY);
        this.magnetFrontGfx.lineTo(px, py);
        this.magnetFrontGfx.strokePath();
      } else {
        const wave = (pr.scanPulse / (Math.PI * 2)) * sz * 1.1;
        this.magnetFrontGfx.lineStyle(1.6, 0xfcd34d, 0.65 * (1 - pr.scanPulse / (Math.PI * 2)));
        this.magnetFrontGfx.strokeCircle(px, py, sz * 0.35 + wave);
      }
    }

    for (const [id, spr] of this.probeSprites.entries()) {
      if (!activeProbeIds.has(id)) {
        spr.destroy();
        this.probeSprites.delete(id);
      }
    }
  }

  private drawTracerTrail(dt: number): void {
    this.tracerGfx.clear();
    for (let i = this.traceTrail.length - 1; i >= 0; i--) {
      this.traceTrail[i].life -= dt * 2.1;
      if (this.traceTrail[i].life <= 0) {
        this.traceTrail.splice(i, 1);
      }
    }

    if (this.traceTrail.length >= 2) {
      for (let i = 1; i < this.traceTrail.length; i++) {
        const a = this.traceTrail[i - 1];
        const b = this.traceTrail[i];
        this.tracerGfx.lineStyle(3.2 * b.life, 0x99f6e4, b.life * 0.85);
        this.tracerGfx.beginPath();
        this.tracerGfx.moveTo(a.x, a.y);
        this.tracerGfx.lineTo(b.x, b.y);
        this.tracerGfx.strokePath();
      }
    }
  }
}
