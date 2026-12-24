import Phaser from 'phaser';
import { SoundController } from '../audio';
import { TUTORIAL_STEPS } from '../education';
import {
  ChannelId,
  ChannelState,
  CircuitConfig,
  ConceptId,
  GameMode,
  GameScreen,
  RunStats,
  SafeModeState,
  TelemetrySnapshot,
} from '../types';

interface DataPacket {
  id: number;
  channel: ChannelId | 'VOTED' | 'SCRUB';
  targetChannel?: ChannelId;
  corrupted: boolean;
  bits: string;
  progress: number; // 0..1 along segment
  speed: number;
  segment: 'cpu_to_voter' | 'voter_to_watchdog' | 'watchdog_to_science' | 'voter_to_cpu';
  resolved: boolean;
}

interface CosmicRayBolt {
  channel: ChannelId;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number; // 0..1
  duration: number;
  sprite: Phaser.GameObjects.Image;
}

interface FloatingLabel {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface RippleEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

interface BoardLayout {
  width: number;
  height: number;
  compact: boolean;
  cpuX: number;
  voterX: number;
  watchdogX: number;
  rightX: number;
  yA: number;
  yB: number;
  yC: number;
  scienceY: number;
  antennaY: number;
  earthX: number;
  earthY: number;
  unitScale: number;
}

export interface SceneHooks {
  onStateChanged: () => void;
  onTriggerConcept: (concept: ConceptId) => void;
  onGameOver: (stats: RunStats) => void;
  onTutorialCompleted: () => void;
}

const NOMINAL_WORDS = ['1011', '0110', '1101', '1001', '0101', '1110'];
const CHANNELS: ChannelId[] = ['A', 'B', 'C'];

function flipOneBit(word: string): string {
  const chars = word.split('');
  const idx = chars.length - 1;
  chars[idx] = chars[idx] === '1' ? '0' : '1';
  return chars.join('');
}

export class AvionicsScene extends Phaser.Scene {
  private soundCtrl!: SoundController;
  private hooks!: SceneHooks;

  public screen: GameScreen = 'title';
  public mode: GameMode = 'tutorial';
  public simPaused = false;
  public tutorialStep = 0;
  public tutorialFinished = false;

  public config: CircuitConfig = {
    voterEnabled: true,
    autoScrubEnabled: true,
    watchdogEnabled: true,
    autoEarthLockEnabled: false,
  };

  public stats: RunStats = {
    score: 0,
    science: 0,
    integrity: 100,
    bitFlipsOutvoted: 0,
    manualScrubs: 0,
    cleanReboots: 0,
    phase: 1,
    victory: false,
  };

  public safeMode: SafeModeState = {
    active: false,
    antennaLocked: false,
    antennaAngle: -0.9,
    targetAngle: -0.35,
    rebootProgress: 0,
    reason: 'CRITICAL FAULT',
  };

  public channels: Record<ChannelId, ChannelState> = {
    A: { id: 'A', corrupted: false, bits: '1011', scrubTimer: 0, hitFlash: 0 },
    B: { id: 'B', corrupted: false, bits: '1011', scrubTimer: 0, hitFlash: 0 },
    C: { id: 'C', corrupted: false, bits: '1011', scrubTimer: 0, hitFlash: 0 },
  };

  public lastTelemetry: TelemetrySnapshot = {
    bitsA: '1011',
    bitsB: '1011',
    bitsC: '1011',
    corruptedA: false,
    corruptedB: false,
    corruptedC: false,
    voteOutput: '1011',
    voteStatus: 'clean',
    voteDetail: '3/3 CLEAN',
  };

  // Visual objects
  private bgImage!: Phaser.GameObjects.Image;
  private traceGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private cpuSprites!: Record<ChannelId, Phaser.GameObjects.Image>;
  private cpuLabels!: Record<ChannelId, Phaser.GameObjects.Text>;
  private cpuBitLabels!: Record<ChannelId, Phaser.GameObjects.Text>;
  private voterSprite!: Phaser.GameObjects.Image;
  private voterLabel!: Phaser.GameObjects.Text;
  private watchdogSprite!: Phaser.GameObjects.Image;
  private watchdogLabel!: Phaser.GameObjects.Text;
  private scienceSprite!: Phaser.GameObjects.Image;
  private scienceLabel!: Phaser.GameObjects.Text;
  private antennaSprite!: Phaser.GameObjects.Image;
  private antennaLabel!: Phaser.GameObjects.Text;
  private earthLabel!: Phaser.GameObjects.Text;

  private layout!: BoardLayout;
  private packets: DataPacket[] = [];
  private cosmicRays: CosmicRayBolt[] = [];
  private floatingLabels: FloatingLabel[] = [];
  private ripples: RippleEffect[] = [];

  private nextPacketId = 1;
  private wordIndex = 0;
  private emitTimer = 0;
  private radiationTimer = 2.4;
  private elapsedTime = 0;
  private tutorialStepTimer = 0;
  private tutorialRaySent = false;
  private voterFlash = 0;
  private watchdogPulse = 0;
  private scienceFlash = 0;
  private safeModeAutoTimer = 0;
  private rebootSweep = -1;
  private resizeBound?: (size: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'AvionicsScene' });
  }

  public bindExternal(soundCtrl: SoundController, hooks: SceneHooks): void {
    this.soundCtrl = soundCtrl;
    this.hooks = hooks;
  }

  preload(): void {
    this.load.image('bg_pcb', 'assets/backgrounds/avionics_pcb.png');
    this.load.image('cpu_module', 'assets/sprites/cpu_module.png');
    this.load.image('voter_gate', 'assets/sprites/voter_gate.png');
    this.load.image('watchdog_module', 'assets/sprites/watchdog_module.png');
    this.load.image('antenna_module', 'assets/sprites/antenna_module.png');
    this.load.image('science_payload', 'assets/sprites/science_payload.png');
    this.load.image('cosmic_ray', 'assets/sprites/cosmic_ray.png');
  }

  create(): void {
    this.packets = [];
    this.cosmicRays = [];
    this.floatingLabels = [];
    this.ripples = [];

    this.bgImage = this.add.image(0, 0, 'bg_pcb').setOrigin(0.5, 0.5).setDepth(0);
    this.traceGfx = this.add.graphics().setDepth(2);
    this.fxGfx = this.add.graphics().setDepth(15);

    const fontStyle = {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#e2e8f0',
      stroke: '#060c18',
      strokeThickness: 4,
    };

    const bitStyle = {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#7dd3fc',
      backgroundColor: '#091528',
      padding: { x: 6, y: 2 },
    };

    this.cpuSprites = {} as Record<ChannelId, Phaser.GameObjects.Image>;
    this.cpuLabels = {} as Record<ChannelId, Phaser.GameObjects.Text>;
    this.cpuBitLabels = {} as Record<ChannelId, Phaser.GameObjects.Text>;

    for (const ch of CHANNELS) {
      const sp = this.add
        .image(0, 0, 'cpu_module')
        .setDepth(6)
        .setInteractive({ useHandCursor: true });
      sp.on('pointerdown', () => this.handleCpuClick(ch));
      this.cpuSprites[ch] = sp;

      this.cpuLabels[ch] = this.add.text(0, 0, `CPU ${ch}`, fontStyle).setOrigin(0.5).setDepth(10);
      this.cpuBitLabels[ch] = this.add.text(0, 0, '1011', bitStyle).setOrigin(0.5).setDepth(11);
    }

    this.voterSprite = this.add
      .image(0, 0, 'voter_gate')
      .setDepth(7)
      .setInteractive({ useHandCursor: true });
    this.voterSprite.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.simPaused) return;
      this.soundCtrl?.playUiClick();
      this.toggleConfig('voterEnabled');
    });
    this.voterLabel = this.add
      .text(0, 0, 'TMR VOTER', fontStyle)
      .setOrigin(0.5)
      .setDepth(10);

    this.watchdogSprite = this.add
      .image(0, 0, 'watchdog_module')
      .setDepth(7)
      .setInteractive({ useHandCursor: true });
    this.watchdogSprite.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.simPaused) return;
      this.soundCtrl?.playUiClick();
      this.toggleConfig('watchdogEnabled');
    });
    this.watchdogLabel = this.add
      .text(0, 0, 'WATCHDOG', fontStyle)
      .setOrigin(0.5)
      .setDepth(10);

    this.scienceSprite = this.add.image(0, 0, 'science_payload').setDepth(7);
    this.scienceLabel = this.add
      .text(0, 0, 'SCIENCE PAYLOAD', fontStyle)
      .setOrigin(0.5)
      .setDepth(10);

    this.antennaSprite = this.add
      .image(0, 0, 'antenna_module')
      .setDepth(7)
      .setInteractive({ useHandCursor: true });
    this.antennaSprite.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.simPaused) return;
      if (this.safeMode.active) {
        this.lockEarthAntenna();
      } else {
        this.soundCtrl?.playUiClick();
        this.toggleConfig('autoEarthLockEnabled');
      }
    });
    this.antennaLabel = this.add
      .text(0, 0, 'EARTH ANTENNA', fontStyle)
      .setOrigin(0.5)
      .setDepth(10);

    this.earthLabel = this.add
      .text(0, 0, 'EARTH\n(9H+)', {
        ...fontStyle,
        fontSize: '11px',
        color: '#7dd3fc',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.applyLayout(this.scale.width, this.scale.height);

    this.resizeBound = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeBound);
    this.events.once('shutdown', () => {
      if (this.resizeBound) {
        this.scale.off('resize', this.resizeBound);
      }
    });

    this.hooks?.onStateChanged();
  }

  private applyLayout(width: number, height: number): void {
    const compact = width < 720 || height < 500;
    const topSafe = compact ? 94 : 118;
    const bottomSafe = compact ? 116 : 96;
    const availH = Math.max(180, height - topSafe - bottomSafe);
    const centerY = topSafe + availH * 0.5;
    const spreadY = Math.min(availH * 0.36, compact ? 86 : 142);

    const padX = Math.max(46, width * 0.08);
    const usableW = Math.max(260, width - padX * 2);

    const cpuX = padX + usableW * 0.1;
    const voterX = padX + usableW * 0.38;
    const watchdogX = padX + usableW * 0.64;
    const rightX = padX + usableW * 0.87;

    const unitScale = Phaser.Math.Clamp(
      Math.min(usableW / 860, availH / 420) * 0.4,
      0.18,
      0.42,
    );

    this.layout = {
      width,
      height,
      compact,
      cpuX,
      voterX,
      watchdogX,
      rightX,
      yA: centerY - spreadY,
      yB: centerY,
      yC: centerY + spreadY,
      scienceY: centerY - spreadY * 0.56,
      antennaY: centerY + spreadY * 0.6,
      earthX: Math.min(width - 28, rightX + Math.max(54, usableW * 0.11)),
      earthY: centerY + spreadY * 0.35,
      unitScale,
    };

    // Cover background
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    const ys: Record<ChannelId, number> = {
      A: this.layout.yA,
      B: this.layout.yB,
      C: this.layout.yC,
    };

    const labelOffset = Math.max(28, 128 * unitScale + 10);
    const cpuTopOffset = Math.max(24, 92 * unitScale + 12);
    const cpuBotOffset = Math.max(24, 92 * unitScale + 14);

    for (const ch of CHANNELS) {
      this.cpuSprites[ch].setPosition(cpuX, ys[ch]).setScale(unitScale);
      this.cpuLabels[ch].setPosition(cpuX, ys[ch] - cpuTopOffset);
      this.cpuBitLabels[ch].setPosition(cpuX, ys[ch] + cpuBotOffset);
    }

    this.voterSprite.setPosition(voterX, centerY).setScale(unitScale * 1.18);
    this.voterLabel.setPosition(voterX, centerY + labelOffset * 1.12);

    this.watchdogSprite.setPosition(watchdogX, centerY).setScale(unitScale * 1.05);
    this.watchdogLabel.setPosition(watchdogX, centerY + labelOffset * 1.06);

    this.scienceSprite.setPosition(rightX, this.layout.scienceY).setScale(unitScale * 1.02);
    this.scienceLabel.setPosition(rightX, this.layout.scienceY - labelOffset * 0.88);

    this.antennaSprite.setPosition(rightX, this.layout.antennaY).setScale(unitScale * 0.98);
    this.antennaLabel.setPosition(rightX, this.layout.antennaY + labelOffset * 1.04);

    this.earthLabel.setPosition(this.layout.earthX, this.layout.earthY - 34);
    this.safeMode.targetAngle = Phaser.Math.Angle.Between(
      rightX,
      this.layout.antennaY,
      this.layout.earthX,
      this.layout.earthY,
    );
  }

  public startMode(mode: GameMode): void {
    this.mode = mode;
    this.screen = 'playing';
    this.simPaused = false;
    this.tutorialStep = 0;
    this.tutorialFinished = false;
    this.tutorialStepTimer = 0;
    this.tutorialRaySent = false;

    this.clearDynamicVisuals();
    this.resetChannels();

    this.stats = {
      score: 0,
      science: 0,
      integrity: 100,
      bitFlipsOutvoted: 0,
      manualScrubs: 0,
      cleanReboots: 0,
      phase: 1,
      victory: false,
    };

    this.safeMode = {
      active: false,
      antennaLocked: false,
      antennaAngle: -0.9,
      targetAngle: this.safeMode.targetAngle,
      rebootProgress: 0,
      reason: 'CRITICAL FAULT',
    };

    this.emitTimer = 0.25;
    this.radiationTimer = 2.6;
    this.rebootSweep = -1;

    if (mode === 'tutorial') {
      this.config = {
        voterEnabled: false,
        autoScrubEnabled: true,
        watchdogEnabled: false,
        autoEarthLockEnabled: false,
      };
      // Trigger step 1 scripted cosmic ray immediately
      this.spawnCosmicRay('B', true);
      this.hooks?.onTriggerConcept('bit_flip');
    } else if (mode === 'mission') {
      this.config = {
        voterEnabled: true,
        autoScrubEnabled: true,
        watchdogEnabled: true,
        autoEarthLockEnabled: false,
      };
      this.radiationTimer = 2.2;
    } else {
      // Sandbox Lab
      this.config = {
        voterEnabled: true,
        autoScrubEnabled: true,
        watchdogEnabled: true,
        autoEarthLockEnabled: false,
      };
    }

    this.refreshTelemetry();
    this.hooks?.onStateChanged();
  }

  public returnToTitle(): void {
    this.screen = 'title';
    this.simPaused = false;
    this.clearDynamicVisuals();
    this.resetChannels();
    this.safeMode.active = false;
    this.config = {
      voterEnabled: true,
      autoScrubEnabled: true,
      watchdogEnabled: true,
      autoEarthLockEnabled: true,
    };
    this.hooks?.onStateChanged();
  }

  private clearDynamicVisuals(): void {
    for (const r of this.cosmicRays) {
      r.sprite.destroy();
    }
    this.cosmicRays = [];
    for (const fl of this.floatingLabels) {
      fl.text.destroy();
    }
    this.floatingLabels = [];
    this.packets = [];
    this.ripples = [];
  }

  private resetChannels(): void {
    const word = NOMINAL_WORDS[this.wordIndex];
    for (const ch of CHANNELS) {
      this.channels[ch] = {
        id: ch,
        corrupted: false,
        bits: word,
        scrubTimer: 0,
        hitFlash: 0,
      };
    }
  }

  public toggleConfig(key: keyof CircuitConfig): void {
    this.config[key] = !this.config[key];
    this.addRipple(
      key === 'watchdogEnabled' ? this.layout.watchdogX : this.layout.voterX,
      this.layout.yB,
      this.config[key] ? 0x34d399 : 0x94a3b8,
      58,
    );

    if (this.mode === 'tutorial' && !this.tutorialFinished) {
      if (this.tutorialStep === 1 && key === 'voterEnabled' && this.config.voterEnabled) {
        this.advanceTutorialStep(2);
      } else if (
        this.tutorialStep === 3 &&
        key === 'watchdogEnabled' &&
        this.config.watchdogEnabled
      ) {
        this.advanceTutorialStep(4);
      }
    }

    this.refreshTelemetry();
    this.hooks?.onStateChanged();
  }

  private handleCpuClick(ch: ChannelId): void {
    if (this.screen !== 'playing' || this.simPaused) return;
    if (this.safeMode.active) return;

    const state = this.channels[ch];
    if (state.corrupted) {
      this.scrubChannel(ch, true);
    } else if (this.mode === 'sandbox') {
      this.spawnCosmicRay(ch, false);
    } else {
      this.soundCtrl?.playUiClick();
      this.spawnFloatingText(this.layout.cpuX, this.getChannelY(ch) - 12, 'CHANNEL NOMINAL', '#7dd3fc');
    }
  }

  public scrubChannel(ch: ChannelId, manual: boolean): void {
    const state = this.channels[ch];
    if (!state.corrupted) return;
    state.corrupted = false;
    state.bits = NOMINAL_WORDS[this.wordIndex];
    state.scrubTimer = 0.7;

    const y = this.getChannelY(ch);
    this.addRipple(this.layout.cpuX, y, 0x34d399, 54);
    this.spawnFloatingText(
      this.layout.cpuX,
      y - 16,
      manual ? 'SCRUBBED! +50' : 'AUTO-REPAIRED',
      '#6ee7b7',
    );

    if (manual) {
      this.soundCtrl?.playScrub();
      this.stats.manualScrubs += 1;
      this.stats.score += 50;
      if (this.mode === 'tutorial' && this.tutorialStep === 0) {
        this.advanceTutorialStep(1);
      }
    }

    this.refreshTelemetry();
    this.hooks?.onStateChanged();
  }

  public injectBitFlip(ch: ChannelId): void {
    if (this.screen !== 'playing' || this.safeMode.active) return;
    this.spawnCosmicRay(ch, false);
  }

  public injectDualStorm(): void {
    if (this.screen !== 'playing' || this.safeMode.active) return;
    this.spawnCosmicRay('A', false);
    this.spawnCosmicRay('C', false);
  }

  public triggerSafeMode(reason: string): void {
    if (this.safeMode.active) return;
    this.safeMode.active = true;
    this.safeMode.antennaLocked = false;
    this.safeMode.antennaAngle = this.safeMode.targetAngle - 1.35;
    this.safeMode.rebootProgress = 0;
    this.safeMode.reason = reason;
    this.safeModeAutoTimer = 0;
    this.packets = [];

    this.soundCtrl?.playSafeMode();
    this.cameras.main.shake(220, 0.008);
    this.spawnFloatingText(this.layout.watchdogX, this.layout.yB - 36, 'SAFE MODE TRIGGERED!', '#fde68a');

    if (this.mode !== 'sandbox') {
      this.hooks?.onTriggerConcept('safe_mode');
    }
    this.hooks?.onStateChanged();
  }

  public lockEarthAntenna(): void {
    if (!this.safeMode.active || this.safeMode.antennaLocked) return;
    this.safeMode.antennaLocked = true;
    this.safeMode.antennaAngle = this.safeMode.targetAngle;
    this.soundCtrl?.playAntennaLock();
    this.addRipple(this.layout.rightX, this.layout.antennaY, 0x38bdf8, 72);
    this.spawnFloatingText(this.layout.rightX, this.layout.antennaY - 24, 'EARTH LOCKED!', '#7dd3fc');
    this.hooks?.onStateChanged();
  }

  private advanceTutorialStep(nextStep: number): void {
    this.tutorialStep = nextStep;
    this.tutorialStepTimer = 0;
    this.tutorialRaySent = false;

    const def = TUTORIAL_STEPS[nextStep];
    if (def?.conceptToShow) {
      this.hooks?.onTriggerConcept(def.conceptToShow);
    }

    if (nextStep === 2) {
      // Send a single cosmic ray to demonstrate TMR majority voting + auto-scrub
      this.spawnCosmicRay('A', true);
    } else if (nextStep === 4) {
      // Trigger a dual-bit storm so Watchdog + Safe Mode activates!
      this.spawnCosmicRay('A', true);
      this.spawnCosmicRay('C', true);
    }

    this.hooks?.onStateChanged();
  }

  private spawnCosmicRay(ch: ChannelId, immediateImpact: boolean): void {
    const targetX = this.layout.cpuX;
    const targetY = this.getChannelY(ch);
    const startX = Math.max(10, targetX - 180);
    const startY = Math.max(10, targetY - 120);

    const sprite = this.add
      .image(startX, startY, 'cosmic_ray')
      .setDepth(14)
      .setScale(this.layout.unitScale * 0.95);
    sprite.setRotation(Phaser.Math.Angle.Between(startX, startY, targetX, targetY));

    this.cosmicRays.push({
      channel: ch,
      startX,
      startY,
      targetX,
      targetY,
      progress: immediateImpact ? 0.55 : 0,
      duration: 0.45,
      sprite,
    });
  }

  private applyBitFlipImpact(ch: ChannelId): void {
    const state = this.channels[ch];
    const baseWord = NOMINAL_WORDS[this.wordIndex];
    state.corrupted = true;
    state.bits = flipOneBit(baseWord);
    state.hitFlash = 0.85;

    const y = this.getChannelY(ch);
    this.soundCtrl?.playBitFlip();
    this.addRipple(this.layout.cpuX, y, 0xf43f5e, 60);
    this.spawnFloatingText(this.layout.cpuX, y - 16, 'BIT FLIP!', '#fda4af');
    this.cameras.main.shake(120, 0.004);

    this.refreshTelemetry();
    this.hooks?.onStateChanged();
  }

  public getChannelY(ch: ChannelId): number {
    if (ch === 'A') return this.layout.yA;
    if (ch === 'B') return this.layout.yB;
    return this.layout.yC;
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const text = this.add
      .text(x, y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#040914',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(18);
    this.floatingLabels.push({ text, vy: -34, life: 0, maxLife: 1.15 });
  }

  private addRipple(x: number, y: number, color: number, maxRadius: number): void {
    this.ripples.push({ x, y, radius: 10, maxRadius, color, alpha: 0.9 });
  }

  private refreshTelemetry(): void {
    const a = this.channels.A;
    const b = this.channels.B;
    const c = this.channels.C;
    const corruptedCount = (a.corrupted ? 1 : 0) + (b.corrupted ? 1 : 0) + (c.corrupted ? 1 : 0);
    const nominal = NOMINAL_WORDS[this.wordIndex];

    let voteOutput = nominal;
    let voteStatus: TelemetrySnapshot['voteStatus'] = 'clean';
    let voteDetail = '3/3 CLEAN';

    if (!this.config.voterEnabled) {
      if (corruptedCount > 0) {
        voteOutput = flipOneBit(nominal);
        voteStatus = 'bypassed';
        voteDetail = 'VOTER OFF • ERROR!';
      } else {
        voteDetail = 'VOTER BYPASSED';
      }
    } else if (corruptedCount === 0) {
      voteStatus = 'clean';
      voteDetail = '3/3 CLEAN';
    } else if (corruptedCount === 1) {
      voteStatus = 'masked';
      voteDetail = '2/3 OUTVOTED!';
    } else {
      voteOutput = flipOneBit(nominal);
      voteStatus = 'critical';
      voteDetail = `${corruptedCount}/3 CRITICAL!`;
    }

    this.lastTelemetry = {
      bitsA: a.bits,
      bitsB: b.bits,
      bitsC: c.bits,
      corruptedA: a.corrupted,
      corruptedB: b.corrupted,
      corruptedC: c.corrupted,
      voteOutput,
      voteStatus,
      voteDetail,
    };
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.simStep(dt);
  }

  public simStep(dt: number): void {
    if (this.simPaused) {
      this.renderBoard();
      return;
    }

    this.elapsedTime += dt;
    this.voterFlash = Math.max(0, this.voterFlash - dt * 2.2);
    this.scienceFlash = Math.max(0, this.scienceFlash - dt * 2.2);
    this.watchdogPulse = (this.watchdogPulse + dt * 1.4) % 1;
    if (this.rebootSweep >= 0) {
      this.rebootSweep += dt * 1.4;
      if (this.rebootSweep > 1.2) this.rebootSweep = -1;
    }

    for (const ch of CHANNELS) {
      this.channels[ch].hitFlash = Math.max(0, this.channels[ch].hitFlash - dt * 2);
      this.channels[ch].scrubTimer = Math.max(0, this.channels[ch].scrubTimer - dt);
    }

    this.updateCosmicRays(dt);
    this.updateRipplesAndLabels(dt);

    // Title attract mode: gentle automated packets + occasional demo bit flip
    if (this.screen === 'title') {
      this.emitTimer -= dt;
      if (this.emitTimer <= 0) {
        this.emitTimer = 1.4;
        this.emitChannelBatch();
      }
      this.radiationTimer -= dt;
      if (this.radiationTimer <= 0) {
        this.radiationTimer = 5.2;
        const ch = CHANNELS[Math.floor(this.elapsedTime) % 3];
        this.spawnCosmicRay(ch, false);
      }
      this.updatePackets(dt);
      this.renderBoard();
      return;
    }

    if (this.screen === 'gameover') {
      this.renderBoard();
      return;
    }

    // Playing state
    if (this.safeMode.active) {
      this.updateSafeMode(dt);
      this.renderBoard();
      return;
    }

    // Normal packet emission
    this.emitTimer -= dt;
    if (this.emitTimer <= 0) {
      this.emitTimer = this.mode === 'mission' ? 1.15 : 1.3;
      this.emitChannelBatch();
    }

    this.updatePackets(dt);

    // Mode-specific radiation scheduling
    if (this.mode === 'mission') {
      this.updateMissionRadiation(dt);
    } else if (this.mode === 'tutorial' && !this.tutorialFinished) {
      this.tutorialStepTimer += dt;
      if (this.tutorialStep === 2 && !this.tutorialRaySent && this.tutorialStepTimer > 2.2) {
        this.tutorialRaySent = true;
        this.advanceTutorialStep(3);
      }
    }

    this.renderBoard();
  }

  private updateSafeMode(dt: number): void {
    if (!this.safeMode.antennaLocked) {
      // Gently oscillate antenna while searching for Earth
      this.safeMode.antennaAngle =
        this.safeMode.targetAngle - 0.95 + Math.sin(this.elapsedTime * 2.8) * 0.35;

      if (this.config.autoEarthLockEnabled) {
        this.safeModeAutoTimer += dt;
        if (this.safeModeAutoTimer >= 1.25) {
          this.lockEarthAntenna();
        }
      }
    } else {
      // Smoothly advance Clean Reboot progress
      this.safeMode.rebootProgress = Math.min(1, this.safeMode.rebootProgress + dt * 0.58);
      if (this.safeMode.rebootProgress >= 1) {
        this.completeCleanReboot();
      }
    }
    this.hooks?.onStateChanged();
  }

  private completeCleanReboot(): void {
    this.safeMode.active = false;
    this.safeMode.rebootProgress = 0;
    this.rebootSweep = 0;
    this.resetChannels();
    this.stats.cleanReboots += 1;
    this.stats.score += 200;
    this.soundCtrl?.playReboot();
    this.spawnFloatingText(this.layout.voterX, this.layout.yB - 28, 'CLEAN REBOOT COMPLETE!', '#34d399');

    if (this.mode === 'tutorial' && this.tutorialStep === 4) {
      this.tutorialFinished = true;
      this.hooks?.onTutorialCompleted();
    }

    this.refreshTelemetry();
    this.hooks?.onStateChanged();
  }

  private updateMissionRadiation(dt: number): void {
    // Update phase based on science %
    const prevPhase = this.stats.phase;
    if (this.stats.science >= 66) {
      this.stats.phase = 3;
    } else if (this.stats.science >= 33) {
      this.stats.phase = 2;
    } else {
      this.stats.phase = 1;
    }
    if (this.stats.phase !== prevPhase) {
      this.spawnFloatingText(
        this.layout.voterX,
        this.layout.yA - 28,
        this.stats.phase === 2 ? 'PHASE 2: SOLAR SQUALL!' : 'PHASE 3: PLUTO PEAK SCIENCE!',
        '#fbbf24',
      );
      this.hooks?.onStateChanged();
    }

    this.radiationTimer -= dt;
    if (this.radiationTimer <= 0) {
      const interval = this.stats.phase === 1 ? 3.4 : this.stats.phase === 2 ? 2.5 : 1.95;
      this.radiationTimer = interval;

      const cleanChannels = CHANNELS.filter((c) => !this.channels[c].corrupted);
      const target =
        cleanChannels.length > 0
          ? cleanChannels[Math.floor(Math.random() * cleanChannels.length)]
          : CHANNELS[Math.floor(Math.random() * 3)];

      this.spawnCosmicRay(target, false);

      // Phase 2 & 3 occasional dual-bit storm!
      const dualChance = this.stats.phase === 1 ? 0 : this.stats.phase === 2 ? 0.24 : 0.36;
      if (Math.random() < dualChance) {
        const others = CHANNELS.filter((c) => c !== target);
        const second = others[Math.floor(Math.random() * others.length)];
        this.spawnCosmicRay(second, false);
      }
    }
  }

  private emitChannelBatch(): void {
    this.wordIndex = (this.wordIndex + 1) % NOMINAL_WORDS.length;
    const baseWord = NOMINAL_WORDS[this.wordIndex];

    for (const ch of CHANNELS) {
      const st = this.channels[ch];
      st.bits = st.corrupted ? flipOneBit(baseWord) : baseWord;
      this.packets.push({
        id: this.nextPacketId++,
        channel: ch,
        corrupted: st.corrupted,
        bits: st.bits,
        progress: 0,
        speed: 0.92,
        segment: 'cpu_to_voter',
        resolved: false,
      });
    }
    this.refreshTelemetry();
    this.hooks?.onStateChanged();
  }

  private updatePackets(dt: number): void {
    const arrivedBatches = new Set<number>();

    for (const p of this.packets) {
      p.progress += p.speed * dt;
      if (p.progress >= 1 && !p.resolved) {
        p.resolved = true;
        if (p.segment === 'cpu_to_voter' && p.channel === 'B') {
          arrivedBatches.add(p.id);
        } else if (p.segment === 'voter_to_watchdog') {
          this.handleWatchdogArrival(p);
        } else if (p.segment === 'watchdog_to_science') {
          this.handleScienceArrival(p);
        } else if (p.segment === 'voter_to_cpu' && p.targetChannel) {
          this.scrubChannel(p.targetChannel, false);
        }
      }
    }

    if (arrivedBatches.size > 0) {
      this.evaluateVoterGate();
    }

    this.packets = this.packets.filter((p) => !p.resolved);
  }

  private evaluateVoterGate(): void {
    const corruptedList = CHANNELS.filter((c) => this.channels[c].corrupted);
    const count = corruptedList.length;
    const nominal = NOMINAL_WORDS[this.wordIndex];

    let outCorrupted = false;

    if (!this.config.voterEnabled) {
      outCorrupted = count > 0;
    } else if (count === 0) {
      outCorrupted = false;
    } else if (count === 1) {
      // TMR 2-to-1 Majority Vote!
      outCorrupted = false;
      this.voterFlash = 1;
      this.addRipple(this.layout.voterX, this.layout.yB, 0x38bdf8, 66);
      if (this.screen === 'playing') {
        this.soundCtrl?.playVoteRepair();
        this.stats.bitFlipsOutvoted += 1;
        this.stats.score += 100;
        this.spawnFloatingText(this.layout.voterX, this.layout.yB - 28, '2/3 OUTVOTED! +100', '#38bdf8');
      }

      if (this.config.autoScrubEnabled) {
        this.packets.push({
          id: this.nextPacketId++,
          channel: 'SCRUB',
          targetChannel: corruptedList[0],
          corrupted: false,
          bits: nominal,
          progress: 0,
          speed: 1.35,
          segment: 'voter_to_cpu',
          resolved: false,
        });
      }
    } else {
      // 2 or 3 channels corrupted -> critical error slips past voter!
      outCorrupted = true;
      this.voterFlash = 1;
      this.addRipple(this.layout.voterX, this.layout.yB, 0xf43f5e, 70);
      if (this.screen === 'playing') {
        this.spawnFloatingText(this.layout.voterX, this.layout.yB - 28, 'VOTER OVERWHELMED!', '#fda4af');
      }
    }

    this.packets.push({
      id: this.nextPacketId++,
      channel: 'VOTED',
      corrupted: outCorrupted,
      bits: outCorrupted ? flipOneBit(nominal) : nominal,
      progress: 0,
      speed: 1.25,
      segment: 'voter_to_watchdog',
      resolved: false,
    });

    this.refreshTelemetry();
    this.hooks?.onStateChanged();
  }

  private handleWatchdogArrival(p: DataPacket): void {
    if (p.corrupted) {
      if (this.screen === 'playing' && this.config.watchdogEnabled) {
        this.triggerSafeMode('CRITICAL ERROR CAUGHT BY WATCHDOG');
        return;
      }
      // Watchdog disabled -> critical error hits payload!
      if (this.screen === 'playing' && this.mode === 'mission') {
        this.applyIntegrityDamage(22);
      } else if (this.screen === 'playing' && this.mode === 'sandbox') {
        this.spawnFloatingText(
          this.layout.watchdogX,
          this.layout.yB - 24,
          'WATCHDOG OFF • FAULT PASSED!',
          '#fda4af',
        );
      }
    }

    this.packets.push({
      id: this.nextPacketId++,
      channel: 'VOTED',
      corrupted: p.corrupted,
      bits: p.bits,
      progress: 0,
      speed: 1.35,
      segment: 'watchdog_to_science',
      resolved: false,
    });
  }

  private handleScienceArrival(p: DataPacket): void {
    if (this.screen !== 'playing') return;

    if (!p.corrupted) {
      this.scienceFlash = 0.85;
      this.soundCtrl?.playVoteOk();
      if (this.mode === 'mission') {
        this.stats.science = Math.min(100, this.stats.science + 3.4);
        this.stats.score += 25;
        if (this.stats.science >= 100) {
          this.finishMission(true);
          return;
        }
      } else if (this.mode === 'sandbox') {
        this.stats.score += 10;
      }
    } else {
      this.addRipple(this.layout.rightX, this.layout.scienceY, 0xf43f5e, 58);
      this.spawnFloatingText(
        this.layout.rightX,
        this.layout.scienceY - 22,
        'CORRUPTED DATA!',
        '#fda4af',
      );
    }
    this.hooks?.onStateChanged();
  }

  private applyIntegrityDamage(amount: number): void {
    this.stats.integrity = Math.max(0, this.stats.integrity - amount);
    this.cameras.main.shake(200, 0.01);
    this.soundCtrl?.playBitFlip();
    this.spawnFloatingText(
      this.layout.rightX,
      this.layout.scienceY - 26,
      `-${amount}% INTEGRITY!`,
      '#fda4af',
    );
    if (this.stats.integrity <= 0) {
      this.finishMission(false);
    } else {
      this.hooks?.onStateChanged();
    }
  }

  private finishMission(victory: boolean): void {
    this.screen = 'gameover';
    this.stats.victory = victory;
    if (victory) {
      this.stats.score += Math.round(this.stats.integrity * 10);
      this.soundCtrl?.playVictory();
    } else {
      this.soundCtrl?.playSafeMode();
    }
    this.hooks?.onGameOver({ ...this.stats });
    this.hooks?.onStateChanged();
  }

  private updateCosmicRays(dt: number): void {
    for (const r of this.cosmicRays) {
      r.progress += dt / r.duration;
      const t = Math.min(1, r.progress);
      r.sprite.setPosition(
        Phaser.Math.Linear(r.startX, r.targetX, t),
        Phaser.Math.Linear(r.startY, r.targetY, t),
      );
      if (t >= 1) {
        r.sprite.destroy();
        this.applyBitFlipImpact(r.channel);
      }
    }
    this.cosmicRays = this.cosmicRays.filter((r) => r.progress < 1);
  }

  private updateRipplesAndLabels(dt: number): void {
    for (const rp of this.ripples) {
      rp.radius += (rp.maxRadius - rp.radius) * Math.min(1, dt * 8);
      rp.alpha -= dt * 1.6;
    }
    this.ripples = this.ripples.filter((rp) => rp.alpha > 0.02);

    for (const fl of this.floatingLabels) {
      fl.life += dt;
      fl.text.y += fl.vy * dt;
      fl.text.setAlpha(Math.max(0, 1 - fl.life / fl.maxLife));
      if (fl.life >= fl.maxLife) {
        fl.text.destroy();
      }
    }
    this.floatingLabels = this.floatingLabels.filter((fl) => fl.life < fl.maxLife);
  }

  private renderBoard(): void {
    const L = this.layout;
    this.traceGfx.clear();
    this.fxGfx.clear();

    // 1. Draw circuit traces between modules
    const ys: Record<ChannelId, number> = { A: L.yA, B: L.yB, C: L.yC };
    const midX = (L.cpuX + L.voterX) * 0.54;

    for (const ch of CHANNELS) {
      const st = this.channels[ch];
      const traceColor = st.corrupted ? 0xf43f5e : 0x38bdf8;
      const traceAlpha = st.corrupted ? 0.85 : 0.45;
      this.traceGfx.lineStyle(4, traceColor, traceAlpha);
      this.traceGfx.beginPath();
      this.traceGfx.moveTo(L.cpuX, ys[ch]);
      this.traceGfx.lineTo(midX, ys[ch]);
      this.traceGfx.lineTo(L.voterX, L.yB);
      this.traceGfx.strokePath();
    }

    // Voter -> Watchdog trace
    const voterActiveColor = this.config.voterEnabled ? 0x38bdf8 : 0x64748b;
    this.traceGfx.lineStyle(5, voterActiveColor, 0.6);
    this.traceGfx.lineBetween(L.voterX, L.yB, L.watchdogX, L.yB);

    // Watchdog -> Science Payload trace
    this.traceGfx.lineStyle(4, this.safeMode.active ? 0x475569 : 0x34d399, 0.55);
    this.traceGfx.beginPath();
    this.traceGfx.moveTo(L.watchdogX, L.yB);
    this.traceGfx.lineTo((L.watchdogX + L.rightX) * 0.5, L.yB);
    this.traceGfx.lineTo((L.watchdogX + L.rightX) * 0.5, L.scienceY);
    this.traceGfx.lineTo(L.rightX, L.scienceY);
    this.traceGfx.strokePath();

    // Watchdog -> High-Gain Antenna trace
    this.traceGfx.lineStyle(4, this.safeMode.active ? 0xfbbf24 : 0x64748b, this.safeMode.active ? 0.9 : 0.4);
    this.traceGfx.beginPath();
    this.traceGfx.moveTo(L.watchdogX, L.yB);
    this.traceGfx.lineTo((L.watchdogX + L.rightX) * 0.5, L.yB);
    this.traceGfx.lineTo((L.watchdogX + L.rightX) * 0.5, L.antennaY);
    this.traceGfx.lineTo(L.rightX, L.antennaY);
    this.traceGfx.strokePath();

    // 2. Earth beacon & antenna beam
    this.fxGfx.fillStyle(0x38bdf8, 0.95);
    this.fxGfx.fillCircle(L.earthX, L.earthY, 9);
    this.fxGfx.lineStyle(2, 0x7dd3fc, 0.55 + Math.sin(this.elapsedTime * 4) * 0.25);
    this.fxGfx.strokeCircle(L.earthX, L.earthY, 15 + Math.sin(this.elapsedTime * 3) * 2);

    this.antennaSprite.setRotation(this.safeMode.active ? this.safeMode.antennaAngle : -0.35);

    if (this.safeMode.active) {
      const beamColor = this.safeMode.antennaLocked ? 0x34d399 : 0xfbbf24;
      const beamLen = Phaser.Math.Distance.Between(L.rightX, L.antennaY, L.earthX, L.earthY);
      const bx = L.rightX + Math.cos(this.safeMode.antennaAngle) * beamLen;
      const by = L.antennaY + Math.sin(this.safeMode.antennaAngle) * beamLen;
      this.fxGfx.lineStyle(this.safeMode.antennaLocked ? 5 : 3, beamColor, 0.85);
      this.fxGfx.lineBetween(L.rightX, L.antennaY, bx, by);
    }

    // 3. Update module tints & labels
    for (const ch of CHANNELS) {
      const st = this.channels[ch];
      const sp = this.cpuSprites[ch];
      if (st.corrupted) {
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 10);
        sp.setTint(pulse > 0.5 ? 0xfb7185 : 0xf43f5e);
        this.cpuBitLabels[ch].setText(`${st.bits} ERR`).setColor('#fecdd3');
      } else if (st.scrubTimer > 0) {
        sp.setTint(0x6ee7b7);
        this.cpuBitLabels[ch].setText(`${st.bits} OK`).setColor('#6ee7b7');
      } else {
        sp.clearTint();
        this.cpuBitLabels[ch].setText(st.bits).setColor('#7dd3fc');
      }
    }

    if (!this.config.voterEnabled) {
      this.voterSprite.setTint(0x64748b);
      this.voterLabel.setText('VOTER (OFF)').setColor('#94a3b8');
    } else if (this.voterFlash > 0.1) {
      this.voterSprite.setTint(0x7dd3fc);
      this.voterLabel.setText('TMR VOTER').setColor('#7dd3fc');
    } else {
      this.voterSprite.clearTint();
      this.voterLabel.setText('TMR VOTER').setColor('#e2e8f0');
    }

    if (!this.config.watchdogEnabled) {
      this.watchdogSprite.setTint(0x64748b);
      this.watchdogLabel.setText('WATCHDOG (OFF)').setColor('#94a3b8');
    } else {
      this.watchdogSprite.clearTint();
      this.watchdogLabel.setText('WATCHDOG').setColor(this.safeMode.active ? '#fde68a' : '#e2e8f0');
      // Animated amber heartbeat arc
      const r = 105 * L.unitScale;
      this.fxGfx.lineStyle(3, this.safeMode.active ? 0xfbbf24 : 0x34d399, 0.8);
      this.fxGfx.beginPath();
      this.fxGfx.arc(
        L.watchdogX,
        L.yB,
        r,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * this.watchdogPulse,
        false,
      );
      this.fxGfx.strokePath();
    }

    if (this.scienceFlash > 0.1) {
      this.scienceSprite.setTint(0x6ee7b7);
    } else {
      this.scienceSprite.clearTint();
    }

    // 4. Draw travelling data packets & auto-scrub pulses
    for (const p of this.packets) {
      const pos = this.getPacketPosition(p);
      const col =
        p.channel === 'SCRUB' ? 0x34d399 : p.corrupted ? 0xf43f5e : 0x38bdf8;
      this.fxGfx.fillStyle(col, 0.28);
      this.fxGfx.fillCircle(pos.x, pos.y, 12);
      this.fxGfx.fillStyle(col, 1);
      this.fxGfx.fillCircle(pos.x, pos.y, 6);
      this.fxGfx.fillStyle(0xffffff, 0.9);
      this.fxGfx.fillCircle(pos.x, pos.y, 2.5);
    }

    // 5. Draw ripples
    for (const rp of this.ripples) {
      this.fxGfx.lineStyle(3, rp.color, rp.alpha);
      this.fxGfx.strokeCircle(rp.x, rp.y, rp.radius);
    }

    // 6. Clean reboot emerald sweep wave
    if (this.rebootSweep >= 0 && this.rebootSweep <= 1) {
      const sx = Phaser.Math.Linear(L.cpuX - 60, L.rightX + 60, this.rebootSweep);
      this.fxGfx.lineStyle(6, 0x34d399, 0.65 * (1 - this.rebootSweep));
      this.fxGfx.lineBetween(sx, L.yA - 60, sx, L.yC + 60);
    }

    // 7. Safe-Mode amber alert frame
    if (this.safeMode.active) {
      const pulse = 0.25 + 0.25 * Math.sin(this.elapsedTime * 6);
      this.fxGfx.lineStyle(6, 0xfbbf24, pulse);
      this.fxGfx.strokeRect(4, 4, L.width - 8, L.height - 8);
    }
  }

  private getPacketPosition(p: DataPacket): { x: number; y: number } {
    const L = this.layout;
    const t = Phaser.Math.Clamp(p.progress, 0, 1);

    if (p.segment === 'cpu_to_voter' && p.channel !== 'VOTED' && p.channel !== 'SCRUB') {
      const startY = this.getChannelY(p.channel);
      const midX = (L.cpuX + L.voterX) * 0.54;
      if (t < 0.55) {
        const lt = t / 0.55;
        return { x: Phaser.Math.Linear(L.cpuX, midX, lt), y: startY };
      }
      const lt = (t - 0.55) / 0.45;
      return {
        x: Phaser.Math.Linear(midX, L.voterX, lt),
        y: Phaser.Math.Linear(startY, L.yB, lt),
      };
    }

    if (p.segment === 'voter_to_cpu' && p.targetChannel) {
      const endY = this.getChannelY(p.targetChannel);
      const midX = (L.cpuX + L.voterX) * 0.54;
      if (t < 0.45) {
        const lt = t / 0.45;
        return {
          x: Phaser.Math.Linear(L.voterX, midX, lt),
          y: Phaser.Math.Linear(L.yB, endY, lt),
        };
      }
      const lt = (t - 0.45) / 0.55;
      return { x: Phaser.Math.Linear(midX, L.cpuX, lt), y: endY };
    }

    if (p.segment === 'voter_to_watchdog') {
      return { x: Phaser.Math.Linear(L.voterX, L.watchdogX, t), y: L.yB };
    }

    // watchdog_to_science
    const midX = (L.watchdogX + L.rightX) * 0.5;
    if (t < 0.35) {
      return { x: Phaser.Math.Linear(L.watchdogX, midX, t / 0.35), y: L.yB };
    }
    if (t < 0.65) {
      return { x: midX, y: Phaser.Math.Linear(L.yB, L.scienceY, (t - 0.35) / 0.3) };
    }
    return { x: Phaser.Math.Linear(midX, L.rightX, (t - 0.65) / 0.35), y: L.scienceY };
  }
}
