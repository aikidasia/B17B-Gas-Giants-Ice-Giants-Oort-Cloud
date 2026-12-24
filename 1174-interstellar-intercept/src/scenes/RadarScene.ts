import Phaser from 'phaser';
import { CURATED_MISSIONS, generateProceduralMission, PAINT_THEMES } from '../data';
import { gameEvents } from '../events';
import { computeFitMatchPercent, evaluateOrbitAt, sampleOrbitPoints } from '../orbits';
import { playSfx } from '../audio';
import { getSave, persistSave } from '../storage';
import type { GameScreen, MissionData, MissionPhase, OrbitClass, PaintTheme, PaintThemeId } from '../types';

interface Meteoroid {
  sprite: Phaser.GameObjects.Image;
  xAU: number;
  yAU: number;
  vxAU: number;
  vyAU: number;
  radiusAU: number;
  rotSpeed: number;
}

interface TrailParticle {
  xAU: number;
  yAU: number;
  vxAU: number;
  vyAU: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

export class RadarScene extends Phaser.Scene {
  public screen: GameScreen = 'title';
  public phase: MissionPhase = 'plot';
  public missionIndex = 0;
  public currentMission: MissionData = CURATED_MISSIONS[0];
  public score = 0;
  public highScore = 0;
  public paused = false;

  // Radar projection
  private cx = 640;
  private cy = 340;
  private auScale = 75;
  private readonly maxRadarAU = 4.2;

  // Theme
  private themeId: PaintThemeId = 'cyan';
  private theme: PaintTheme = PAINT_THEMES.cyan;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private orbitGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private sunSprite!: Phaser.GameObjects.Image;
  private targetSprite!: Phaser.GameObjects.Image;
  private probeSprite!: Phaser.GameObjects.Image;
  private auLabels: Phaser.GameObjects.Text[] = [];
  private earthLabel!: Phaser.GameObjects.Text;
  private targetLabel!: Phaser.GameObjects.Text;

  // Simulation state
  private simTime = 0;
  private radarAngle = 0;
  private earthAngle = 0.8;

  // Target state
  private targetU = -0.35;
  public targetXAU = 1.5;
  public targetYAU = -1.2;
  public targetRAU = 1.9;
  public targetSpeedKmS = 42;
  private targetVxDir = 1;
  private targetVyDir = 0;

  // Phase 1: Plot state
  private playerE = 0.65;
  private playerQ = 1.0;
  public plotMatchPct = 0;

  // Phase 2: Scan wave state
  private scanWaveRadiusAU = -1;
  private scanWaveAlpha = 0;

  // Phase 3: Intercept state
  public probeXAU = 1.0;
  public probeYAU = 0.0;
  public probeVxAU = 0;
  public probeVyAU = 0;
  private probeAngle = 0;
  public probeShields = 3;
  private readonly maxShields = 3;
  private probeInvuln = 0;
  public boostEnergy = 1.0;
  private boostActiveTimer = 0;
  private lockProgress = 0;
  private readonly lockDuration = 1.0;
  private interceptElapsed = 0;
  private readonly interceptMaxTime = 42;
  private meteoroids: Meteoroid[] = [];
  private particles: TrailParticle[] = [];

  // Input state
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
  };
  private pointerDown = false;
  private pointerTargetAU: { x: number; y: number } | null = null;
  private telemetryEmitAccum = 0;

  constructor() {
    super('RadarScene');
  }

  init(): void {
    this.screen = 'title';
    this.phase = 'plot';
    this.paused = false;
    this.simTime = 0;
    this.meteoroids = [];
    this.particles = [];
    this.pointerDown = false;
    this.pointerTargetAU = null;

    const save = getSave();
    this.highScore = save.highScore;
    this.themeId = save.activePaint;
    this.theme = PAINT_THEMES[this.themeId] || PAINT_THEMES.cyan;
  }

  preload(): void {
    this.load.image('space_bg', 'assets/backgrounds/space_bg.png');
    this.load.image('sun', 'assets/sprites/sun.png');
    this.load.image('oumuamua', 'assets/sprites/oumuamua.png');
    this.load.image('borisov', 'assets/sprites/borisov.png');
    this.load.image('probe', 'assets/sprites/probe.png');
    this.load.image('meteoroid', 'assets/sprites/meteoroid.png');
  }

  create(): void {
    this.bgImage = this.add.image(0, 0, 'space_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.gridGfx = this.add.graphics().setDepth(1);
    this.orbitGfx = this.add.graphics().setDepth(2);
    this.fxGfx = this.add.graphics().setDepth(4);

    this.sunSprite = this.add.image(0, 0, 'sun').setDepth(3);
    this.targetSprite = this.add.image(0, 0, 'oumuamua').setDepth(5);
    this.probeSprite = this.add.image(0, 0, 'probe').setDepth(6).setVisible(false);

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '12px',
      color: '#7dd3fc',
      stroke: '#030712',
      strokeThickness: 3,
    };

    this.auLabels = [1, 2, 3, 4].map((au) =>
      this.add.text(0, 0, `${au} AU`, labelStyle).setOrigin(0.5, 0.5).setDepth(2).setAlpha(0.7)
    );

    this.earthLabel = this.add
      .text(0, 0, 'EARTH', { ...labelStyle, fontSize: '11px', color: '#93c5fd' })
      .setOrigin(0.5, 0)
      .setDepth(3);

    this.targetLabel = this.add
      .text(0, 0, "1I/'Oumuamua", {
        ...labelStyle,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5, 1)
      .setDepth(7);

    // Keyboard controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        SHIFT: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      };
    }

    // Pointer steering for both mouse & mobile touch
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) return;
      if (this.phase === 'intercept') {
        this.pointerDown = true;
        this.pointerTargetAU = this.screenToAU(p.x, p.y);
      }
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.pointerDown && this.phase === 'intercept' && !this.paused) {
        this.pointerTargetAU = this.screenToAU(p.x, p.y);
      }
    });
    this.input.on('pointerup', () => {
      this.pointerDown = false;
      this.pointerTargetAU = null;
    });

    // Wire UI events
    const onStartGame = () => this.startNewSession();
    const onPlotChanged = (e: number, q: number) => this.handlePlotChanged(e, q);
    const onLockOrbit = (selectedClass: OrbitClass) => this.handleLockOrbit(selectedClass);
    const onRunScan = () => this.handleRunScan();
    const onHypothesisPassed = (bonus: number) => this.handleHypothesisPassed(bonus);
    const onTriggerBoost = () => this.triggerBoost();
    const onNextMission = () => this.loadMission(this.missionIndex + 1);
    const onRetryIntercept = () => this.startInterceptPhase();
    const onSetPaint = (paintId: PaintThemeId) => this.applyTheme(paintId);
    const onSetPaused = (paused: boolean) => {
      this.paused = paused;
    };

    gameEvents.on('ui:startGame', onStartGame);
    gameEvents.on('ui:plotChanged', onPlotChanged);
    gameEvents.on('ui:lockOrbit', onLockOrbit);
    gameEvents.on('ui:runScan', onRunScan);
    gameEvents.on('ui:hypothesisPassed', onHypothesisPassed);
    gameEvents.on('ui:triggerBoost', onTriggerBoost);
    gameEvents.on('ui:nextMission', onNextMission);
    gameEvents.on('ui:retryIntercept', onRetryIntercept);
    gameEvents.on('ui:setPaint', onSetPaint);
    gameEvents.on('ui:setPaused', onSetPaused);

    const onResize = () => this.updateLayout();
    this.scale.on('resize', onResize);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      gameEvents.off('ui:startGame', onStartGame);
      gameEvents.off('ui:plotChanged', onPlotChanged);
      gameEvents.off('ui:lockOrbit', onLockOrbit);
      gameEvents.off('ui:runScan', onRunScan);
      gameEvents.off('ui:hypothesisPassed', onHypothesisPassed);
      gameEvents.off('ui:triggerBoost', onTriggerBoost);
      gameEvents.off('ui:nextMission', onNextMission);
      gameEvents.off('ui:retryIntercept', onRetryIntercept);
      gameEvents.off('ui:setPaint', onSetPaint);
      gameEvents.off('ui:setPaused', onSetPaused);
      this.clearMeteoroids();
    });

    this.updateLayout();
    this.renderFrame();
  }

  private applyTheme(paintId: PaintThemeId): void {
    if (!(paintId in PAINT_THEMES)) return;
    this.themeId = paintId;
    this.theme = PAINT_THEMES[paintId];
    persistSave({ activePaint: paintId });
  }

  private startNewSession(): void {
    this.screen = 'playing';
    this.score = 0;
    gameEvents.emit('game:scoreChanged', this.score, this.highScore);
    this.loadMission(0);
  }

  private loadMission(index: number): void {
    this.missionIndex = index;
    this.currentMission =
      index < CURATED_MISSIONS.length
        ? CURATED_MISSIONS[index]
        : generateProceduralMission(index + 1);

    this.phase = 'plot';
    this.clearMeteoroids();
    this.particles = [];
    this.probeSprite.setVisible(false);
    this.scanWaveRadiusAU = -1;
    this.scanWaveAlpha = 0;

    // Set visitor sprite
    this.targetSprite.setTexture(this.currentMission.spriteKey);
    this.targetSprite.setVisible(true);
    this.targetLabel.setText(this.currentMission.name).setVisible(true);

    // Start player sliders intentionally offset so player actively fits the curve
    this.playerE = this.currentMission.orbitClass === 'interstellar' ? 0.68 : 1.48;
    this.playerQ = Number(
      Math.max(0.35, Math.min(2.0, this.currentMission.perihelionAU + 0.45)).toFixed(2)
    );
    this.targetU = -0.32;
    this.updateTargetPosition();
    this.plotMatchPct = computeFitMatchPercent(
      this.playerE,
      this.playerQ,
      this.currentMission.eccentricity,
      this.currentMission.perihelionAU
    );

    this.updateLayout();
    gameEvents.emit('game:missionLoaded', this.currentMission, index);
    gameEvents.emit('game:phaseChanged', 'plot');
    gameEvents.emit(
      'game:plotTelemetry',
      this.plotMatchPct,
      this.targetSpeedKmS,
      this.playerE,
      this.playerQ
    );
  }

  private handlePlotChanged(e: number, q: number): void {
    if (this.phase !== 'plot') return;
    this.playerE = e;
    this.playerQ = q;
    this.plotMatchPct = computeFitMatchPercent(
      this.playerE,
      this.playerQ,
      this.currentMission.eccentricity,
      this.currentMission.perihelionAU
    );
    gameEvents.emit(
      'game:plotTelemetry',
      this.plotMatchPct,
      this.targetSpeedKmS,
      this.playerE,
      this.playerQ
    );
  }

  private handleLockOrbit(selectedClass: OrbitClass): void {
    if (this.phase !== 'plot') return;
    if (selectedClass !== this.currentMission.orbitClass) {
      playSfx('error', 0.65);
      return;
    }
    const accuracyBonus = Math.round(50 + this.plotMatchPct * 0.5);
    this.addScore(accuracyBonus);
    playSfx('lock', 0.75);

    this.phase = 'scan';
    this.updateLayout();
    gameEvents.emit('game:phaseChanged', 'scan');
  }

  private handleRunScan(): void {
    if (this.phase !== 'scan') return;
    this.scanWaveRadiusAU = 0.2;
    this.scanWaveAlpha = 1.0;
    playSfx('scan', 0.75);
  }

  private handleHypothesisPassed(bonusPoints: number): void {
    if (this.phase !== 'scan') return;
    this.addScore(bonusPoints);
    playSfx('lock', 0.75);
    this.startInterceptPhase();
  }

  private startInterceptPhase(): void {
    this.phase = 'intercept';
    this.probeShields = this.maxShields;
    this.probeInvuln = 0;
    this.boostEnergy = 1.0;
    this.boostActiveTimer = 0;
    this.lockProgress = 0;
    this.interceptElapsed = 0;
    this.particles = [];
    this.pointerDown = false;
    this.pointerTargetAU = null;

    // Place target approaching perihelion so player has a dramatic intercept window
    this.targetU = -0.52;
    this.updateTargetPosition();

    // Launch probe from Earth's 1 AU staging orbit
    const startAngle = this.earthAngle;
    this.probeXAU = Math.cos(startAngle) * 1.0;
    this.probeYAU = Math.sin(startAngle) * 1.0;
    this.probeVxAU = 0;
    this.probeVyAU = 0;
    this.probeAngle = Math.atan2(this.targetYAU - this.probeYAU, this.targetXAU - this.probeXAU);

    this.probeSprite.setVisible(true);
    this.probeSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);

    this.spawnMeteoroids(this.currentMission.meteoroidCount);
    this.updateLayout();
    gameEvents.emit('game:phaseChanged', 'intercept');
  }

  private spawnMeteoroids(count: number): void {
    this.clearMeteoroids();
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + 0.4;
      const dist = 1.55 + (i % 3) * 0.72;
      const xAU = Math.cos(angle) * dist;
      const yAU = Math.sin(angle) * dist;
      const speed = 0.24 + (i % 4) * 0.08;
      const moveAngle = angle + Math.PI * 0.65 + (i % 2 === 0 ? 0.25 : -0.25);

      const sprite = this.add.image(0, 0, 'meteoroid').setDepth(5);
      this.meteoroids.push({
        sprite,
        xAU,
        yAU,
        vxAU: Math.cos(moveAngle) * speed,
        vyAU: Math.sin(moveAngle) * speed,
        radiusAU: 0.14 + (i % 2) * 0.03,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.9 + (i % 3) * 0.4),
      });
    }
  }

  private clearMeteoroids(): void {
    for (const m of this.meteoroids) {
      if (m.sprite && m.sprite.scene) {
        m.sprite.destroy();
      }
    }
    this.meteoroids = [];
  }

  private triggerBoost(): void {
    if (this.screen !== 'playing' || this.phase !== 'intercept' || this.paused) return;
    if (this.boostEnergy < 0.35 || this.boostActiveTimer > 0) return;
    this.boostEnergy = Math.max(0, this.boostEnergy - 0.42);
    this.boostActiveTimer = 0.48;
    playSfx('boost', 0.7);
  }

  private addScore(points: number): void {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      persistSave({ highScore: this.highScore });
    }
    gameEvents.emit('game:scoreChanged', this.score, this.highScore);
  }

  private auToScreen(xAU: number, yAU: number): { x: number; y: number } {
    return {
      x: this.cx + xAU * this.auScale,
      y: this.cy + yAU * this.auScale,
    };
  }

  private screenToAU(x: number, y: number): { x: number; y: number } {
    return {
      x: (x - this.cx) / this.auScale,
      y: (y - this.cy) / this.auScale,
    };
  }

  public updateLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    if (this.bgImage) {
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    const isCompactH = h < 480;
    const topSafe = this.screen === 'title' ? 20 : isCompactH ? 48 : 66;
    let bottomSafe = 20;
    if (this.screen === 'playing') {
      if (this.phase === 'plot') bottomSafe = isCompactH ? 116 : w < 560 ? 275 : 168;
      else if (this.phase === 'scan') bottomSafe = isCompactH ? 130 : w < 560 ? 290 : 210;
      else if (this.phase === 'intercept') bottomSafe = isCompactH ? 88 : 118;
    }

    const availW = Math.max(200, w - 32);
    const availH = Math.max(160, h - topSafe - bottomSafe);
    this.cx = w * 0.5;
    this.cy = topSafe + availH * 0.5;
    this.auScale = Math.min(availW, availH) / (this.maxRadarAU * 2.08);

    // Scale sprites proportionally to radar size
    const sunDisplay = Math.max(30, Math.min(62, this.auScale * 0.68));
    if (this.sunSprite) {
      this.sunSprite.setPosition(this.cx, this.cy).setDisplaySize(sunDisplay, sunDisplay);
    }

    const targetBase = Math.max(24, Math.min(48, this.auScale * 0.54));
    if (this.targetSprite) {
      if (this.currentMission.spriteKey === 'oumuamua') {
        this.targetSprite.setDisplaySize(targetBase * 1.15, targetBase * 0.32);
      } else {
        this.targetSprite.setDisplaySize(targetBase * 1.2, targetBase * 0.62);
      }
    }

    const probeDisplay = Math.max(24, Math.min(44, this.auScale * 0.52));
    if (this.probeSprite) {
      this.probeSprite.setDisplaySize(probeDisplay, probeDisplay);
    }

    for (const m of this.meteoroids) {
      const mSize = Math.max(18, Math.min(34, m.radiusAU * 2.2 * this.auScale));
      m.sprite.setDisplaySize(mSize, mSize);
    }

    // Position AU ring labels along top vertical axis
    this.auLabels.forEach((lbl, idx) => {
      const au = idx + 1;
      lbl.setPosition(this.cx + 16, this.cy - au * this.auScale + 8);
      lbl.setVisible(this.auScale * au > 26);
    });
  }

  private updateTargetPosition(): void {
    const pos = evaluateOrbitAt(
      this.currentMission.eccentricity,
      this.currentMission.perihelionAU,
      this.currentMission.omegaRad,
      this.targetU,
      this.currentMission.direction,
      this.maxRadarAU
    );
    this.targetXAU = pos.xAU;
    this.targetYAU = pos.yAU;
    this.targetRAU = pos.rAU;
    this.targetSpeedKmS = pos.speedKmS;
    this.targetVxDir = pos.vxDir;
    this.targetVyDir = pos.vyDir;
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.paused) {
      this.renderFrame();
      return;
    }

    this.simTime += dt;
    this.radarAngle = (this.radarAngle + dt * 0.65) % (Math.PI * 2);
    this.earthAngle = (this.earthAngle + dt * 0.14) % (Math.PI * 2);

    if (this.screen === 'title') {
      // Animate live demo visitor on title screen
      this.targetU += dt * 0.16;
      if (this.targetU > 0.85) this.targetU = -0.85;
      this.updateTargetPosition();
      this.renderFrame();
      return;
    }

    // Scan wave animation
    if (this.scanWaveAlpha > 0) {
      this.scanWaveRadiusAU += dt * 3.4;
      this.scanWaveAlpha = Math.max(0, this.scanWaveAlpha - dt * 0.85);
    }

    if (this.phase === 'plot' || this.phase === 'scan') {
      // Gentle orbital sweep preview
      this.targetU += dt * 0.12;
      if (this.targetU > 0.58) this.targetU = -0.58;
      this.updateTargetPosition();

      // Emit coma particles if icy comet
      if (this.currentMission.hasComa && Math.random() < 0.35) {
        this.particles.push({
          xAU: this.targetXAU,
          yAU: this.targetYAU,
          vxAU: -this.targetVxDir * 0.25 + (Math.random() - 0.5) * 0.08,
          vyAU: -this.targetVyDir * 0.25 + (Math.random() - 0.5) * 0.08,
          life: 0.7,
          maxLife: 0.7,
          size: 3.5,
          color: 0x67e8f9,
        });
      }
    } else if (this.phase === 'intercept') {
      this.stepIntercept(dt);
    }

    // Update lightweight trail particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.xAU += p.vxAU * dt;
      p.yAU += p.vyAU * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    this.renderFrame();
  }

  private stepIntercept(dt: number): void {
    this.interceptElapsed += dt;

    // Advance target visitor along its orbit toward escape
    const speedRate = 0.036 * this.currentMission.targetSpeedFactor;
    this.targetU += dt * speedRate;
    this.updateTargetPosition();

    // Check escape failure (hyperbolic exits outer ring, or timer expires)
    const remainingSec = Math.max(0, this.interceptMaxTime - this.interceptElapsed);
    if (this.targetU >= 0.96 || remainingSec <= 0) {
      this.finishIntercept(false, 'The visitor escaped past the outer radar perimeter!');
      return;
    }

    // Recharge boost
    if (this.boostActiveTimer > 0) {
      this.boostActiveTimer = Math.max(0, this.boostActiveTimer - dt);
    } else {
      this.boostEnergy = Math.min(1, this.boostEnergy + dt * 0.24);
    }

    if (this.probeInvuln > 0) {
      this.probeInvuln = Math.max(0, this.probeInvuln - dt);
      if (this.probeInvuln === 0) {
        this.probeSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    // Read keyboard + gamepad + pointer steering
    let ax = 0;
    let ay = 0;

    if (this.cursors?.left.isDown || this.wasd?.A.isDown) ax -= 1;
    if (this.cursors?.right.isDown || this.wasd?.D.isDown) ax += 1;
    if (this.cursors?.up.isDown || this.wasd?.W.isDown) ay -= 1;
    if (this.cursors?.down.isDown || this.wasd?.S.isDown) ay += 1;

    if (
      (this.wasd?.SPACE && Phaser.Input.Keyboard.JustDown(this.wasd.SPACE)) ||
      (this.wasd?.SHIFT && Phaser.Input.Keyboard.JustDown(this.wasd.SHIFT))
    ) {
      this.triggerBoost();
    }

    // Hardware Gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      if (Math.abs(pad.axes[0] || 0) > 0.2) ax += pad.axes[0];
      if (Math.abs(pad.axes[1] || 0) > 0.2) ay += pad.axes[1];
      if (pad.buttons[0]?.pressed) this.triggerBoost();
    }

    // Pointer/touch drag-to-steer
    if (ax === 0 && ay === 0 && this.pointerDown && this.pointerTargetAU) {
      const dx = this.pointerTargetAU.x - this.probeXAU;
      const dy = this.pointerTargetAU.y - this.probeYAU;
      const d = Math.hypot(dx, dy);
      if (d > 0.08) {
        ax = dx / d;
        ay = dy / d;
      }
    }

    const mag = Math.hypot(ax, ay);
    if (mag > 0.01) {
      ax /= mag;
      ay /= mag;
      const accel = this.boostActiveTimer > 0 ? 5.2 : 2.9;
      this.probeVxAU += ax * accel * dt;
      this.probeVyAU += ay * accel * dt;
      this.probeAngle = Math.atan2(ay, ax);

      // Thruster exhaust particle
      this.particles.push({
        xAU: this.probeXAU - Math.cos(this.probeAngle) * 0.14,
        yAU: this.probeYAU - Math.sin(this.probeAngle) * 0.14,
        vxAU: -Math.cos(this.probeAngle) * (this.boostActiveTimer > 0 ? 1.4 : 0.7) + (Math.random() - 0.5) * 0.2,
        vyAU: -Math.sin(this.probeAngle) * (this.boostActiveTimer > 0 ? 1.4 : 0.7) + (Math.random() - 0.5) * 0.2,
        life: 0.35,
        maxLife: 0.35,
        size: this.boostActiveTimer > 0 ? 4.5 : 3,
        color: this.boostActiveTimer > 0 ? this.theme.secondaryHex : this.theme.primaryHex,
      });
    }

    // Smooth telemetry damping & max speed cap
    const damping = Math.exp(-2.1 * dt);
    this.probeVxAU *= damping;
    this.probeVyAU *= damping;
    const maxSpeed = this.boostActiveTimer > 0 ? 2.4 : 1.38;
    const speed = Math.hypot(this.probeVxAU, this.probeVyAU);
    if (speed > maxSpeed) {
      this.probeVxAU = (this.probeVxAU / speed) * maxSpeed;
      this.probeVyAU = (this.probeVyAU / speed) * maxSpeed;
    }

    this.probeXAU += this.probeVxAU * dt;
    this.probeYAU += this.probeVyAU * dt;

    // Keep probe inside radar bounds and outside the Sun's corona
    const probeR = Math.hypot(this.probeXAU, this.probeYAU);
    if (probeR > this.maxRadarAU - 0.15) {
      const k = (this.maxRadarAU - 0.15) / probeR;
      this.probeXAU *= k;
      this.probeYAU *= k;
    } else if (probeR < 0.36) {
      const k = 0.36 / (probeR || 0.01);
      this.probeXAU *= k;
      this.probeYAU *= k;
    }

    // Move micro-meteoroids and check collisions
    for (const m of this.meteoroids) {
      m.xAU += m.vxAU * dt;
      m.yAU += m.vyAU * dt;
      m.sprite.rotation += m.rotSpeed * dt;

      // Wrap meteoroids around the outer radar boundary
      const mr = Math.hypot(m.xAU, m.yAU);
      if (mr > this.maxRadarAU + 0.25) {
        m.xAU = -m.xAU * 0.9;
        m.yAU = -m.yAU * 0.9;
      }

      if (this.probeInvuln <= 0) {
        const dist = Math.hypot(m.xAU - this.probeXAU, m.yAU - this.probeYAU);
        if (dist < m.radiusAU * 0.78 + 0.12) {
          this.handleProbeHit(m);
          if (this.phase !== 'intercept') return;
        }
      }
    }

    // Check intercept ring rendezvous
    const distToTarget = Math.hypot(this.targetXAU - this.probeXAU, this.targetYAU - this.probeYAU);
    const interceptRadius = 0.44;
    if (distToTarget <= interceptRadius) {
      this.lockProgress = Math.min(this.lockDuration, this.lockProgress + dt);
      if (this.lockProgress >= this.lockDuration) {
        this.finishIntercept(true, this.currentMission.summaryText);
        return;
      }
    } else {
      this.lockProgress = Math.max(0, this.lockProgress - dt * 0.45);
    }

    // Emit HUD telemetry at ~15 Hz
    this.telemetryEmitAccum += dt;
    if (this.telemetryEmitAccum >= 0.065) {
      this.telemetryEmitAccum = 0;
      gameEvents.emit('game:interceptTelemetry', {
        shields: this.probeShields,
        maxShields: this.maxShields,
        distAU: distToTarget,
        escapeSec: Math.ceil(remainingSec),
        lockPct: Math.round((this.lockProgress / this.lockDuration) * 100),
        boostPct: Math.round(this.boostEnergy * 100),
      });
    }
  }

  private handleProbeHit(m: Meteoroid): void {
    this.probeShields = Math.max(0, this.probeShields - 1);
    this.probeInvuln = 1.1;
    playSfx('hit', 0.8);
    this.cameras.main.shake(160, 0.008);
    this.probeSprite.setTint(0xff4466).setTintMode(Phaser.TintModes.FILL);

    // Knockback away from meteoroid
    const dx = this.probeXAU - m.xAU;
    const dy = this.probeYAU - m.yAU;
    const d = Math.hypot(dx, dy) || 1;
    this.probeVxAU = (dx / d) * 1.1;
    this.probeVyAU = (dy / d) * 1.1;

    // Impact sparks
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      this.particles.push({
        xAU: this.probeXAU,
        yAU: this.probeYAU,
        vxAU: Math.cos(a) * 0.9,
        vyAU: Math.sin(a) * 0.9,
        life: 0.4,
        maxLife: 0.4,
        size: 3.5,
        color: 0xfb7185,
      });
    }

    if (this.probeShields <= 0) {
      this.finishIntercept(
        false,
        'Micro-meteoroid impacts depleted the probe shields! Re-launching from Earth L2.'
      );
    }
  }

  private finishIntercept(success: boolean, reason: string): void {
    this.pointerDown = false;
    this.pointerTargetAU = null;

    if (!success) {
      this.phase = 'failed';
      playSfx('error', 0.75);
      gameEvents.emit('game:phaseChanged', 'failed');
      gameEvents.emit('game:missionResult', {
        success: false,
        scoreGained: 0,
        newlyUnlockedLogs: [],
        newlyUnlockedPaints: [],
        reason,
      });
      return;
    }

    this.phase = 'complete';
    playSfx('complete', 0.85);
    const shieldBonus = this.probeShields * 30;
    const missionPoints = 120 + shieldBonus;
    this.addScore(missionPoints);

    // Unlock encyclopedia logs & paint jobs
    const save = getSave();
    const newlyUnlockedLogs: string[] = [];
    for (const logId of this.currentMission.unlockLogIds) {
      if (!save.unlockedLogs.includes(logId)) {
        save.unlockedLogs.push(logId);
        newlyUnlockedLogs.push(logId);
      }
    }

    const newlyUnlockedPaints: PaintThemeId[] = [];
    for (const theme of Object.values(PAINT_THEMES)) {
      if (this.score >= theme.unlockScore && !save.unlockedPaints.includes(theme.id)) {
        save.unlockedPaints.push(theme.id);
        newlyUnlockedPaints.push(theme.id);
      }
    }

    persistSave({
      highScore: this.highScore,
      missionsCompleted: save.missionsCompleted + 1,
      unlockedLogs: save.unlockedLogs,
      unlockedPaints: save.unlockedPaints,
    });

    gameEvents.emit('game:phaseChanged', 'complete');
    gameEvents.emit('game:missionResult', {
      success: true,
      scoreGained: missionPoints,
      newlyUnlockedLogs,
      newlyUnlockedPaints,
      reason,
    });
  }

  private renderFrame(): void {
    this.gridGfx.clear();
    this.orbitGfx.clear();
    this.fxGfx.clear();

    // 1. Coordinate Radar Grid
    for (let au = 1; au <= 4; au++) {
      const rPx = au * this.auScale;
      const isEarthRing = au === 1;
      this.gridGfx.lineStyle(
        isEarthRing ? 1.5 : 1,
        isEarthRing ? 0x60a5fa : this.theme.gridHex,
        isEarthRing ? 0.38 : 0.18
      );
      this.gridGfx.strokeCircle(this.cx, this.cy, rPx);
    }

    // Radial bearing lines every 30 degrees
    const outerR = this.maxRadarAU * this.auScale;
    this.gridGfx.lineStyle(1, this.theme.gridHex, 0.1);
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      this.gridGfx.beginPath();
      this.gridGfx.moveTo(this.cx + Math.cos(rad) * 24, this.cy + Math.sin(rad) * 24);
      this.gridGfx.lineTo(this.cx + Math.cos(rad) * outerR, this.cy + Math.sin(rad) * outerR);
      this.gridGfx.strokePath();
    }

    // Sweeping radar beam wedge
    this.gridGfx.fillStyle(this.theme.primaryHex, 0.06);
    this.gridGfx.slice(
      this.cx,
      this.cy,
      outerR,
      this.radarAngle - 0.28,
      this.radarAngle,
      false
    );
    this.gridGfx.fillPath();
    this.gridGfx.lineStyle(1.5, this.theme.primaryHex, 0.28);
    this.gridGfx.beginPath();
    this.gridGfx.moveTo(this.cx, this.cy);
    this.gridGfx.lineTo(
      this.cx + Math.cos(this.radarAngle) * outerR,
      this.cy + Math.sin(this.radarAngle) * outerR
    );
    this.gridGfx.strokePath();

    // Earth marker at 1 AU
    const earthPos = this.auToScreen(Math.cos(this.earthAngle), Math.sin(this.earthAngle));
    this.gridGfx.fillStyle(0x60a5fa, 1);
    this.gridGfx.fillCircle(earthPos.x, earthPos.y, 4.5);
    this.gridGfx.lineStyle(1.5, 0x93c5fd, 0.55);
    this.gridGfx.strokeCircle(earthPos.x, earthPos.y, 8);
    this.earthLabel.setPosition(earthPos.x, earthPos.y + 10);

    // Subtle Sun pulse halo
    const sunPulse = 1 + Math.sin(this.simTime * 3) * 0.07;
    this.fxGfx.fillStyle(0xf59e0b, 0.14);
    this.fxGfx.fillCircle(this.cx, this.cy, this.auScale * 0.48 * sunPulse);

    // 2. Luminous Orbital Arcs
    if (this.screen === 'title') {
      // Showcase both an interstellar hyperbola and a bound ellipse on the title screen
      this.drawLuminousOrbit(1.2, 0.55, -0.65, this.theme.hyperbolaHex, 0.9, false);
      this.drawLuminousOrbit(0.62, 0.95, 0.9, this.theme.ellipseHex, 0.65, true);
    } else if (this.phase === 'plot') {
      // Observed radar blips along the true hidden orbit
      const blipUs = [-0.84, -0.42, 0.08, 0.64];
      for (const u of blipUs) {
        const pt = evaluateOrbitAt(
          this.currentMission.eccentricity,
          this.currentMission.perihelionAU,
          this.currentMission.omegaRad,
          u,
          this.currentMission.direction,
          this.maxRadarAU
        );
        const s = this.auToScreen(pt.xAU, pt.yAU);
        const pulse = 7 + Math.sin(this.simTime * 5 + u * 8) * 2;
        this.orbitGfx.lineStyle(1.5, 0xfbbf24, 0.85);
        this.orbitGfx.strokeCircle(s.x, s.y, pulse);
        this.orbitGfx.fillStyle(0xfef08a, 1);
        this.orbitGfx.fillCircle(s.x, s.y, 3.2);
      }

      // Player's live fitted conic curve
      const playerColor =
        this.playerE >= 1.0 ? this.theme.hyperbolaHex : this.theme.ellipseHex;
      this.drawLuminousOrbit(
        this.playerE,
        this.playerQ,
        this.currentMission.omegaRad,
        playerColor,
        0.95,
        true
      );
    } else {
      // Locked true luminous orbit
      const orbitColor =
        this.currentMission.orbitClass === 'interstellar'
          ? this.theme.hyperbolaHex
          : this.theme.ellipseHex;
      this.drawLuminousOrbit(
        this.currentMission.eccentricity,
        this.currentMission.perihelionAU,
        this.currentMission.omegaRad,
        orbitColor,
        0.95,
        false
      );
    }

    // 3. Target Visitor Sprite + Doppler Velocity Vector Arrow
    const targetScreen = this.auToScreen(this.targetXAU, this.targetYAU);
    this.targetSprite.setPosition(targetScreen.x, targetScreen.y);
    if (this.currentMission.tumbleRate > 1) {
      this.targetSprite.rotation = this.simTime * this.currentMission.tumbleRate;
    } else {
      this.targetSprite.rotation = Math.atan2(this.targetVyDir, this.targetVxDir);
    }
    this.targetLabel.setPosition(targetScreen.x, targetScreen.y - 22);

    // Doppler velocity arrow (blue-cyan when approaching Sun, warm amber-red when receding)
    const radialDot =
      (this.targetXAU * this.targetVxDir + this.targetYAU * this.targetVyDir) /
      (this.targetRAU || 1);
    const dopplerColor = radialDot < 0 ? 0x38bdf8 : 0xfb923c;
    const arrowLen = Math.min(54, Math.max(26, this.targetSpeedKmS * 0.65));
    const ax2 = targetScreen.x + this.targetVxDir * arrowLen;
    const ay2 = targetScreen.y + this.targetVyDir * arrowLen;
    this.fxGfx.lineStyle(2.5, dopplerColor, 0.9);
    this.fxGfx.beginPath();
    this.fxGfx.moveTo(targetScreen.x, targetScreen.y);
    this.fxGfx.lineTo(ax2, ay2);
    this.fxGfx.strokePath();
    // Arrowhead
    const ang = Math.atan2(this.targetVyDir, this.targetVxDir);
    this.fxGfx.fillStyle(dopplerColor, 0.95);
    this.fxGfx.fillTriangle(
      ax2,
      ay2,
      ax2 - Math.cos(ang - 0.5) * 8,
      ay2 - Math.sin(ang - 0.5) * 8,
      ax2 - Math.cos(ang + 0.5) * 8,
      ay2 - Math.sin(ang + 0.5) * 8
    );

    // 4. Spectroscopic Scan Wave (Phase 2)
    if (this.scanWaveAlpha > 0) {
      this.fxGfx.lineStyle(3, this.theme.primaryHex, this.scanWaveAlpha);
      this.fxGfx.strokeCircle(this.cx, this.cy, this.scanWaveRadiusAU * this.auScale);
      this.fxGfx.lineStyle(1.5, 0xffffff, this.scanWaveAlpha * 0.6);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(earthPos.x, earthPos.y);
      this.fxGfx.lineTo(targetScreen.x, targetScreen.y);
      this.fxGfx.strokePath();
    }

    // 5. Phase 3 Intercept Visuals (Target Ring, Probe, Data Lock Beam, Meteoroids)
    if (this.phase === 'intercept' || this.phase === 'complete') {
      const ringR = 0.44 * this.auScale;
      const pulse = 1 + Math.sin(this.simTime * 6) * 0.06;
      const locking = this.lockProgress > 0.02;
      this.fxGfx.lineStyle(2.2, locking ? 0x34d399 : this.theme.primaryHex, 0.85);
      this.fxGfx.strokeCircle(targetScreen.x, targetScreen.y, ringR * pulse);

      if (locking) {
        const arcEnd = -Math.PI / 2 + (this.lockProgress / this.lockDuration) * Math.PI * 2;
        this.fxGfx.lineStyle(4.5, 0x34d399, 1);
        this.fxGfx.beginPath();
        this.fxGfx.arc(targetScreen.x, targetScreen.y, ringR + 6, -Math.PI / 2, arcEnd, false);
        this.fxGfx.strokePath();
      }

      const probeScreen = this.auToScreen(this.probeXAU, this.probeYAU);
      this.probeSprite.setPosition(probeScreen.x, probeScreen.y);
      this.probeSprite.rotation = this.probeAngle;

      if (locking) {
        this.fxGfx.lineStyle(3, 0x34d399, 0.8);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(probeScreen.x, probeScreen.y);
        this.fxGfx.lineTo(targetScreen.x, targetScreen.y);
        this.fxGfx.strokePath();
      }

      // Draw meteoroids and subtle motion warning vectors
      for (const m of this.meteoroids) {
        const ms = this.auToScreen(m.xAU, m.yAU);
        m.sprite.setPosition(ms.x, ms.y);
        this.fxGfx.lineStyle(1, 0xfb7185, 0.35);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(ms.x, ms.y);
        this.fxGfx.lineTo(ms.x + m.vxAU * this.auScale * 0.55, ms.y + m.vyAU * this.auScale * 0.55);
        this.fxGfx.strokePath();
      }
    }

    // 6. Lightweight trail & impact particles
    for (const p of this.particles) {
      const ps = this.auToScreen(p.xAU, p.yAU);
      const alpha = Math.max(0, p.life / p.maxLife);
      this.fxGfx.fillStyle(p.color, alpha);
      this.fxGfx.fillCircle(ps.x, ps.y, p.size * alpha);
    }
  }

  private drawLuminousOrbit(
    e: number,
    qAU: number,
    omega: number,
    color: number,
    alpha: number,
    dashed: boolean
  ): void {
    const pts = sampleOrbitPoints(e, qAU, omega, this.maxRadarAU, 92);
    if (pts.length < 2) return;

    const strokeCurve = (lineWidth: number, lineAlpha: number) => {
      this.orbitGfx.lineStyle(lineWidth, color, lineAlpha);
      for (let i = 0; i < pts.length - 1; i++) {
        if (dashed && i % 3 === 2) continue;
        const p1 = this.auToScreen(pts[i].xAU, pts[i].yAU);
        const p2 = this.auToScreen(pts[i + 1].xAU, pts[i + 1].yAU);
        this.orbitGfx.beginPath();
        this.orbitGfx.moveTo(p1.x, p1.y);
        this.orbitGfx.lineTo(p2.x, p2.y);
        this.orbitGfx.strokePath();
      }
    };

    // Outer neon bloom pass + crisp luminous core
    strokeCurve(6, alpha * 0.2);
    strokeCurve(2.2, alpha);
  }
}
