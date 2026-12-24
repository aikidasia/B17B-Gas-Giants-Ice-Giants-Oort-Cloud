import EventEmitter from 'eventemitter3';
import {
  GRID_COLS,
  GRID_ROWS,
  MODULE_CONFIGS,
  SHUTTLE_DESTINATIONS,
  TUTORIAL_STEPS,
} from './data';
import type {
  ActiveShuttle,
  GameSnapshot,
  GridTile,
  MissionStats,
  ModuleType,
  PlacedModule,
  PopupEventId,
  ScreenMode,
  ShuttleDestinationId,
  StormPhase,
  TileTerrain,
} from './types';

export interface SimEvents {
  state: (snap: GameSnapshot) => void;
  sfx: (key: 'select' | 'build' | 'upgrade' | 'launch' | 'upload' | 'storm_warn' | 'power_low' | 'victory') => void;
  floatText: (payload: { col: number; row: number; text: string; color: string }) => void;
  uploadBeam: (payload: { col: number; row: number; bonus: number }) => void;
  shuttleLaunch: (payload: { shuttle: ActiveShuttle }) => void;
  shuttleReturn: (payload: { shuttle: ActiveShuttle; researchGain: number; sampleGain: number }) => void;
  toast: (payload: { text: string; tone: 'info' | 'good' | 'warn' | 'alert' }) => void;
}

const ICE_RIM_COORDS = new Set([
  '1,1', '3,1', '2,2', '5,2', '6,2', '7,1', '8,2', '2,5', '3,5', '7,5',
]);

const RIDGE_COORDS = new Set([
  '4,1', '5,1', '6,3', '5,4', '6,5', '8,4', '1,3', '1,4', '4,5',
]);

const PIT_COORDS = new Set(['2,1', '8,1', '7,4']);

const STORM_WARNING_SEC = 10;
const STORM_DURATION_SEC = 14;
const STORM_INTERVAL_SEC = 48;

export class OutpostSimulation extends EventEmitter<SimEvents> {
  private screen: ScreenMode = 'title';
  private simTimeSec = 0;
  private speed: 0 | 1 | 2 = 1;
  private pausedByModal = false;

  private ice = 95;
  private battery = 52;
  private maxBattery = 60;
  private powerGen = 5;
  private powerUse = 1;
  private netPower = 4;
  private sampleBuffer = 0;
  private research = 0;
  private integrity = 100;
  private shieldRating = 20;

  private powerOutage = false;
  private lockdownActive = false;
  private stormPhase: StormPhase = 'calm';
  private stormTimerSec = 52;
  private stormCount = 0;

  private tiles: GridTile[] = [];
  private modules: PlacedModule[] = [];
  private shuttles: ActiveShuttle[] = [];
  private selectedBuild: ModuleType | null = null;
  private selectedTile: { col: number; row: number } | null = null;

  private tutorialActive = true;
  private tutorialStepIndex = 0;
  private activePopup: PopupEventId | null = null;
  private seenPopups = new Set<PopupEventId>();
  private victory = false;

  private nextModuleUid = 1;
  private nextShuttleUid = 1;

  private stats: MissionStats = {
    missionDays: 1,
    modulesBuilt: 0,
    modulesUpgraded: 0,
    shuttlesGanymede: 0,
    shuttlesEuropa: 0,
    sampleUploads: 0,
    stormsSurvived: 0,
    outageSeconds: 0,
  };

  constructor() {
    super();
    this.resetWorld('title');
  }

  resetWorld(targetScreen: ScreenMode = 'playing'): void {
    this.screen = targetScreen;
    this.simTimeSec = 0;
    this.speed = 1;
    this.pausedByModal = false;

    this.ice = 95;
    this.battery = 52;
    this.sampleBuffer = 0;
    this.research = 0;
    this.integrity = 100;

    this.powerOutage = false;
    this.lockdownActive = false;
    this.stormPhase = 'calm';
    this.stormTimerSec = 52;
    this.stormCount = 0;

    this.modules = [];
    this.shuttles = [];
    this.selectedBuild = null;
    this.selectedTile = null;

    this.tutorialActive = true;
    this.tutorialStepIndex = 0;
    this.activePopup = null;
    this.seenPopups.clear();
    this.victory = false;
    this.nextModuleUid = 1;
    this.nextShuttleUid = 1;

    this.stats = {
      missionDays: 1,
      modulesBuilt: 0,
      modulesUpgraded: 0,
      shuttlesGanymede: 0,
      shuttlesEuropa: 0,
      sampleUploads: 0,
      stormsSurvived: 0,
      outageSeconds: 0,
    };

    // Build 10x7 grid aligned with Callisto Valhalla artwork
    this.tiles = [];
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const key = `${col},${row}`;
        let terrain: TileTerrain = 'basin';
        if (PIT_COORDS.has(key)) terrain = 'pit';
        else if (ICE_RIM_COORDS.has(key)) terrain = 'ice_rim';
        else if (RIDGE_COORDS.has(key)) terrain = 'ridge';
        this.tiles.push({ col, row, terrain, moduleId: null });
      }
    }

    // Place starting Command Hub at (4, 3)
    this.placeInitialHub(4, 3);
    this.recomputeDerived();
    this.emitState();
  }

  private placeInitialHub(col: number, row: number): void {
    const tile = this.getTile(col, row);
    if (!tile) return;
    const id = `mod_${this.nextModuleUid++}`;
    this.modules.push({
      id,
      type: 'hub',
      col,
      row,
      level: 1,
      builtAtSec: 0,
    });
    tile.moduleId = id;
  }

  startMission(): void {
    if (this.screen === 'title') {
      this.screen = 'playing';
      this.selectedBuild = 'power';
      this.emitState();
    } else if (this.screen === 'gameover') {
      this.resetWorld('playing');
      this.selectedBuild = 'power';
      this.emitState();
    }
  }

  getTile(col: number, row: number): GridTile | undefined {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return undefined;
    return this.tiles[row * GRID_COLS + col];
  }

  getModuleById(id: string | null): PlacedModule | undefined {
    if (!id) return undefined;
    return this.modules.find((m) => m.id === id);
  }

  setSpeed(speed: 0 | 1 | 2): void {
    this.speed = speed;
    this.emit('sfx', 'select');
    this.emitState();
  }

  setModalPaused(paused: boolean): void {
    this.pausedByModal = paused;
    this.emitState();
  }

  selectBuild(type: ModuleType | null): void {
    this.selectedBuild = this.selectedBuild === type ? null : type;
    if (this.selectedBuild) {
      this.selectedTile = null;
    }
    this.emit('sfx', 'select');
    this.emitState();
  }

  selectTile(col: number, row: number): void {
    const tile = this.getTile(col, row);
    if (!tile) return;

    // If a build tool is active and tile is empty & buildable, try placing!
    if (this.selectedBuild && !tile.moduleId && tile.terrain !== 'pit') {
      const ok = this.placeModule(this.selectedBuild, col, row);
      if (ok) return;
    }

    this.selectedTile = { col, row };
    this.emit('sfx', 'select');
    this.emitState();
  }

  clearSelection(): void {
    this.selectedBuild = null;
    this.selectedTile = null;
    this.emitState();
  }

  placeModule(type: ModuleType, col: number, row: number): boolean {
    if (this.screen !== 'playing') return false;
    const cfg = MODULE_CONFIGS[type];
    if (!cfg || !cfg.buildable) return false;

    const tile = this.getTile(col, row);
    if (!tile) return false;
    if (tile.terrain === 'pit') {
      this.emit('toast', { text: 'Deep crater pit cannot support foundations.', tone: 'warn' });
      return false;
    }
    if (tile.moduleId) {
      this.emit('toast', { text: 'Tile already occupied by a module.', tone: 'warn' });
      return false;
    }
    if (this.ice < cfg.costIce) {
      this.emit('toast', { text: `Need ${cfg.costIce} Ice/Fuel to build ${cfg.name}.`, tone: 'warn' });
      return false;
    }

    this.ice -= cfg.costIce;
    const id = `mod_${this.nextModuleUid++}`;
    this.modules.push({
      id,
      type,
      col,
      row,
      level: 1,
      builtAtSec: this.simTimeSec,
    });
    tile.moduleId = id;
    this.stats.modulesBuilt += 1;
    this.selectedTile = { col, row };

    let bonusNote = '';
    if (type === 'drill' && tile.terrain === 'ice_rim') {
      bonusNote = ' (+50% ICE RIM!)';
    } else if ((type === 'power' || type === 'lab') && tile.terrain === 'ridge') {
      bonusNote = ' (+25% RIDGE!)';
    }

    this.recomputeDerived();
    this.emit('sfx', 'build');
    this.emit('floatText', {
      col,
      row,
      text: `${cfg.shortName} Built${bonusNote}`,
      color: '#4be1ff',
    });

    this.checkTutorialProgress(type);
    this.emitState();
    return true;
  }

  upgradeModule(moduleId: string): boolean {
    if (this.screen !== 'playing') return false;
    const mod = this.getModuleById(moduleId);
    if (!mod || mod.level >= 2) return false;
    const cfg = MODULE_CONFIGS[mod.type];
    if (this.ice < cfg.upgradeCostIce) {
      this.emit('toast', { text: `Need ${cfg.upgradeCostIce} Ice/Fuel to upgrade.`, tone: 'warn' });
      return false;
    }

    this.ice -= cfg.upgradeCostIce;
    mod.level = 2;
    this.stats.modulesUpgraded += 1;
    this.recomputeDerived();
    this.emit('sfx', 'upgrade');
    this.emit('floatText', {
      col: mod.col,
      row: mod.row,
      text: 'UPGRADED LVL 2!',
      color: '#ffd166',
    });
    this.emitState();
    return true;
  }

  demolishModule(moduleId: string): boolean {
    if (this.screen !== 'playing') return false;
    const mod = this.getModuleById(moduleId);
    if (!mod || mod.type === 'hub') return false;

    const busy = this.shuttles.some((s) => s.padId === mod.id);
    if (busy) {
      this.emit('toast', { text: 'Cannot dismantle pad while its shuttle is in flight.', tone: 'warn' });
      return false;
    }

    const cfg = MODULE_CONFIGS[mod.type];
    const refund = Math.round(cfg.costIce * 0.5);
    this.ice += refund;
    const tile = this.getTile(mod.col, mod.row);
    if (tile) tile.moduleId = null;
    this.modules = this.modules.filter((m) => m.id !== mod.id);
    this.recomputeDerived();
    this.emit('sfx', 'select');
    this.emit('floatText', {
      col: mod.col,
      row: mod.row,
      text: `+${refund} Ice Salvaged`,
      color: '#94d2ff',
    });
    this.emitState();
    return true;
  }

  toggleLockdown(): void {
    if (this.screen !== 'playing') return;
    this.lockdownActive = !this.lockdownActive;
    this.recomputeDerived();
    this.emit('sfx', 'select');
    this.emit('toast', {
      text: this.lockdownActive
        ? 'Radiation Shelter Lockdown ACTIVE — extra battery draw engaged.'
        : 'Radiation Shelter Lockdown disengaged — normal power mode.',
      tone: this.lockdownActive ? 'info' : 'good',
    });
    this.emitState();
  }

  launchShuttle(destination: ShuttleDestinationId, preferredPadId?: string): boolean {
    if (this.screen !== 'playing') return false;
    const destCfg = SHUTTLE_DESTINATIONS[destination];
    if (!destCfg) return false;

    const pads = this.modules.filter((m) => m.type === 'pad');
    if (pads.length === 0) {
      this.emit('toast', { text: 'Build a Shuttle Pad first to launch orbital missions!', tone: 'warn' });
      return false;
    }

    const busyPadIds = new Set(this.shuttles.map((s) => s.padId));
    let pad = preferredPadId ? pads.find((p) => p.id === preferredPadId && !busyPadIds.has(p.id)) : undefined;
    if (!pad) {
      pad = pads.find((p) => !busyPadIds.has(p.id));
    }
    if (!pad) {
      this.emit('toast', { text: 'All Shuttle Pads have shuttles currently in transit!', tone: 'warn' });
      return false;
    }
    if (this.powerOutage) {
      this.emit('toast', { text: 'Power Outage! Restore battery above 10% before launch.', tone: 'alert' });
      return false;
    }
    if (this.ice < destCfg.fuelCostIce) {
      this.emit('toast', { text: `Need ${destCfg.fuelCostIce} Ice/Fuel for ${destCfg.name} Δv burn.`, tone: 'warn' });
      return false;
    }

    this.ice -= destCfg.fuelCostIce;
    const durationMult = pad.level === 2 ? 0.75 : 1.0;
    const shuttle: ActiveShuttle = {
      id: `sh_${this.nextShuttleUid++}`,
      padId: pad.id,
      padCol: pad.col,
      padRow: pad.row,
      destination,
      elapsedSec: 0,
      durationSec: Math.round(destCfg.durationSec * durationMult),
      phase: 'outbound',
    };
    this.shuttles.push(shuttle);

    this.emit('sfx', 'launch');
    this.emit('shuttleLaunch', { shuttle });
    this.emit('floatText', {
      col: pad.col,
      row: pad.row,
      text: `LAUNCH -> ${destCfg.name.toUpperCase()}`,
      color: '#4be1ff',
    });

    if (this.tutorialActive && this.tutorialStepIndex === 3) {
      this.tutorialActive = false;
      this.emit('toast', {
        text: 'Onboarding Complete! Reach 100% Research Readiness to complete the mission.',
        tone: 'good',
      });
    }

    if (destination === 'europa') {
      this.triggerPopupOnce('first_europa_launch');
    } else {
      this.triggerPopupOnce('first_shuttle_launch');
    }

    this.emitState();
    return true;
  }

  skipTutorial(): void {
    this.tutorialActive = false;
    this.emit('sfx', 'select');
    this.emitState();
  }

  dismissPopup(): void {
    if (!this.activePopup) return;
    this.activePopup = null;
    this.emit('sfx', 'select');
    this.emitState();
  }

  triggerStormNow(): void {
    if (this.screen !== 'playing') return;
    this.stormPhase = 'warning';
    this.stormTimerSec = STORM_WARNING_SEC;
    this.emit('sfx', 'storm_warn');
    this.triggerPopupOnce('first_storm_warning');
    this.emitState();
  }

  private triggerPopupOnce(id: PopupEventId): void {
    if (this.seenPopups.has(id)) return;
    this.seenPopups.add(id);
    this.activePopup = id;
  }

  private checkTutorialProgress(builtType: ModuleType): void {
    if (!this.tutorialActive) return;
    const step = TUTORIAL_STEPS[this.tutorialStepIndex];
    if (!step) {
      this.tutorialActive = false;
      return;
    }
    if (this.tutorialStepIndex === 0 && builtType === 'power') {
      this.tutorialStepIndex = 1;
      this.selectedBuild = 'drill';
    } else if (this.tutorialStepIndex === 1 && builtType === 'drill') {
      this.tutorialStepIndex = 2;
      this.selectedBuild = 'lab';
    } else if (this.tutorialStepIndex === 2 && builtType === 'lab') {
      this.tutorialStepIndex = 3;
      this.selectedBuild = 'pad';
    } else if (this.tutorialStepIndex === 3 && builtType === 'pad') {
      this.selectedBuild = null;
    }
  }

  private recomputeDerived(): void {
    let gen = 0;
    let use = 0;
    let cap = 0;
    let shield = 0;

    for (const mod of this.modules) {
      const cfg = MODULE_CONFIGS[mod.type];
      const tile = this.getTile(mod.col, mod.row);
      const lvlMult = mod.level === 2 ? 1.6 : 1.0;

      let pGen = cfg.powerGen * lvlMult;
      if (mod.type === 'power' && tile?.terrain === 'ridge') {
        pGen *= 1.25;
      }
      gen += pGen;
      use += cfg.powerUse * (mod.level === 2 ? 1.25 : 1.0);
      cap += cfg.batteryCap * lvlMult;
      shield += cfg.shieldRating * lvlMult;
    }

    // Lockdown power draw is reduced by Radiation Shelters
    if (this.lockdownActive) {
      const shelterCount = this.modules
        .filter((m) => m.type === 'shelter')
        .reduce((acc, m) => acc + (m.level === 2 ? 1.5 : 1), 0);
      const lockdownDraw = Math.max(3.5, 9.5 - shelterCount * 2.2);
      use += lockdownDraw;
    }

    this.powerGen = Math.round(gen * 10) / 10;
    this.powerUse = Math.round(use * 10) / 10;
    this.netPower = Math.round((this.powerGen - this.powerUse) * 10) / 10;
    this.maxBattery = Math.round(cap);
    this.battery = Math.min(this.battery, this.maxBattery);
    this.shieldRating = Math.min(100, Math.round(shield));
  }

  step(rawDt: number): void {
    if (this.screen !== 'playing') return;
    if (this.speed === 0 || this.pausedByModal || this.activePopup !== null) return;

    const dt = Math.min(rawDt, 0.25) * this.speed;
    if (dt <= 0) return;

    this.simTimeSec += dt;
    this.stats.missionDays = Math.max(1, Math.floor(this.simTimeSec / 5) + 1);
    this.recomputeDerived();

    // 1. Battery & Power Outage
    this.battery = Math.max(0, Math.min(this.maxBattery, this.battery + this.netPower * dt));
    if (this.battery <= 0.01 && !this.powerOutage) {
      this.powerOutage = true;
      this.emit('sfx', 'power_low');
      this.emit('toast', {
        text: 'POWER OUTAGE! Research paused until Battery recovers above 10%.',
        tone: 'alert',
      });
      this.triggerPopupOnce('first_power_outage');
    } else if (this.powerOutage && this.battery >= this.maxBattery * 0.1 && this.netPower > 0) {
      this.powerOutage = false;
      this.emit('toast', { text: 'Power restored! Science labs & uploads resumed.', tone: 'good' });
    }

    if (this.powerOutage) {
      this.stats.outageSeconds += dt;
    }

    // 2. Solar Particle Storm cycle (pause countdown during early tutorial steps 0-1)
    const stormAllowed = !this.tutorialActive || this.tutorialStepIndex >= 2;
    if (stormAllowed) {
      this.stormTimerSec -= dt;
      if (this.stormPhase === 'calm' && this.stormTimerSec <= 0) {
        this.stormPhase = 'warning';
        this.stormTimerSec = STORM_WARNING_SEC;
        this.emit('sfx', 'storm_warn');
        this.emit('toast', {
          text: 'SOLAR PARTICLE STORM in 10s! Prepare batteries & Radiation Lockdown.',
          tone: 'warn',
        });
        this.triggerPopupOnce('first_storm_warning');
      } else if (this.stormPhase === 'warning' && this.stormTimerSec <= 0) {
        this.stormPhase = 'storm';
        this.stormTimerSec = STORM_DURATION_SEC;
        this.stormCount += 1;
        this.emit('sfx', 'storm_warn');
        this.emit('toast', {
          text: this.lockdownActive
            ? 'Solar Particle Storm hitting! Lockdown shields holding strong.'
            : 'Solar Particle Storm hitting! Activate Radiation Lockdown to protect outpost!',
          tone: this.lockdownActive ? 'info' : 'alert',
        });
      } else if (this.stormPhase === 'storm' && this.stormTimerSec <= 0) {
        this.stormPhase = 'calm';
        this.stormTimerSec = STORM_INTERVAL_SEC;
        this.stats.stormsSurvived += 1;
        if (this.lockdownActive) {
          this.lockdownActive = false;
          this.recomputeDerived();
        }
        this.emit('toast', {
          text: 'Solar Particle Storm cleared! Lockdown automatically disengaged.',
          tone: 'good',
        });
      }
    }

    // 3. Storm impact on Integrity
    if (this.stormPhase === 'storm') {
      if (this.lockdownActive && !this.powerOutage) {
        // Shielded during active lockdown
        const leak = Math.max(0, (40 - this.shieldRating) * 0.012);
        this.integrity = Math.max(25, this.integrity - leak * dt);
      } else {
        // Unshielded storm exposure drains integrity & slows work
        const damage = Math.max(0.4, 2.2 - this.shieldRating * 0.015);
        this.integrity = Math.max(20, this.integrity - damage * dt);
      }
    } else if (!this.powerOutage && this.integrity < 100) {
      // Gradual automated hull self-repair in calm weather
      this.integrity = Math.min(100, this.integrity + 0.8 * dt);
    }

    // 4. Resource Production (Ice/Fuel & Ice Core Samples)
    const stormEfficiency = this.stormPhase === 'storm' && !this.lockdownActive ? 0.55 : 1.0;
    const powerEfficiency = this.powerOutage ? 0.25 : 1.0;

    let iceGain = 0;
    let sampleGain = 0;
    let labSpeed = 0;
    let primaryLab: PlacedModule | null = null;

    for (const mod of this.modules) {
      const cfg = MODULE_CONFIGS[mod.type];
      const tile = this.getTile(mod.col, mod.row);
      const lvlMult = mod.level === 2 ? 1.6 : 1.0;

      if (cfg.iceRate > 0) {
        const rimMult = mod.type === 'drill' && tile?.terrain === 'ice_rim' ? 1.5 : 1.0;
        iceGain += cfg.iceRate * lvlMult * rimMult * stormEfficiency * powerEfficiency;
      }
      if (cfg.sampleRate > 0) {
        const rimMult = mod.type === 'drill' && tile?.terrain === 'ice_rim' ? 1.5 : 1.0;
        sampleGain += cfg.sampleRate * lvlMult * rimMult * stormEfficiency * powerEfficiency;
      }
      if (cfg.labUploadSpeed > 0) {
        const ridgeMult = tile?.terrain === 'ridge' ? 1.25 : 1.0;
        labSpeed += cfg.labUploadSpeed * lvlMult * ridgeMult;
        if (!primaryLab) primaryLab = mod;
      }
    }

    this.ice = Math.min(999, this.ice + iceGain * dt);

    // 5. Sample Analysis Bonus Upload (Pauses during Power Outage!)
    if (!this.powerOutage) {
      if (labSpeed > 0) {
        // Lab processes collected samples + baseline telemetry analysis
        const analysisRate = (sampleGain * 1.45 + labSpeed * 0.72) * stormEfficiency;
        this.sampleBuffer += analysisRate * dt;

        // Gentle continuous baseline research while lab is powered
        this.research = Math.min(100, this.research + 0.14 * dt);

        if (this.sampleBuffer >= 100 && primaryLab) {
          this.sampleBuffer -= 100;
          const uploadBonus = 8;
          this.research = Math.min(100, this.research + uploadBonus);
          this.stats.sampleUploads += 1;
          this.emit('sfx', 'upload');
          this.emit('uploadBeam', {
            col: primaryLab.col,
            row: primaryLab.row,
            bonus: uploadBonus,
          });
          this.emit('floatText', {
            col: primaryLab.col,
            row: primaryLab.row,
            text: `+${uploadBonus}% SAMPLE UPLOAD!`,
            color: '#6bf178',
          });
          this.triggerPopupOnce('first_sample_upload');
        }
      } else {
        // Without a lab dish, samples accumulate up to 85% waiting for analysis
        this.sampleBuffer = Math.min(85, this.sampleBuffer + sampleGain * dt);
      }
    }

    // 6. Active Orbital Shuttles
    const finished: ActiveShuttle[] = [];
    for (const sh of this.shuttles) {
      sh.elapsedSec += dt;
      const frac = sh.elapsedSec / sh.durationSec;
      if (frac < 0.42) sh.phase = 'outbound';
      else if (frac < 0.58) sh.phase = 'collecting';
      else sh.phase = 'returning';

      if (sh.elapsedSec >= sh.durationSec) {
        finished.push(sh);
      }
    }

    for (const sh of finished) {
      this.shuttles = this.shuttles.filter((s) => s.id !== sh.id);
      const destCfg = SHUTTLE_DESTINATIONS[sh.destination];
      if (sh.destination === 'ganymede') this.stats.shuttlesGanymede += 1;
      else this.stats.shuttlesEuropa += 1;

      const researchGain = this.powerOutage ? Math.round(destCfg.researchReward * 0.5) : destCfg.researchReward;
      this.research = Math.min(100, this.research + researchGain);
      this.sampleBuffer = Math.min(99, this.sampleBuffer + destCfg.sampleReward);

      this.emit('sfx', 'upload');
      this.emit('shuttleReturn', {
        shuttle: sh,
        researchGain,
        sampleGain: destCfg.sampleReward,
      });
      this.emit('floatText', {
        col: sh.padCol,
        row: sh.padRow,
        text: `+${researchGain}% ${destCfg.name.toUpperCase()} DATA!`,
        color: '#ffd166',
      });
      this.emit('toast', {
        text: `${destCfg.name} shuttle returned! +${researchGain}% Research & +${destCfg.sampleReward} Ice Samples.`,
        tone: 'good',
      });
    }

    // 7. Victory check
    if (this.research >= 100 && !this.victory) {
      this.research = 100;
      this.victory = true;
      this.screen = 'gameover';
      this.emit('sfx', 'victory');
    }

    this.emitState();
  }

  getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      simTimeSec: this.simTimeSec,
      missionDays: this.stats.missionDays,
      speed: this.speed,
      pausedByModal: this.pausedByModal,
      ice: this.ice,
      battery: this.battery,
      maxBattery: this.maxBattery,
      powerGen: this.powerGen,
      powerUse: this.powerUse,
      netPower: this.netPower,
      sampleBuffer: this.sampleBuffer,
      research: this.research,
      integrity: this.integrity,
      shieldRating: this.shieldRating,
      powerOutage: this.powerOutage,
      lockdownActive: this.lockdownActive,
      stormPhase: this.stormPhase,
      stormTimerSec: this.stormTimerSec,
      stormCount: this.stormCount,
      cols: GRID_COLS,
      rows: GRID_ROWS,
      tiles: this.tiles,
      modules: this.modules,
      shuttles: this.shuttles,
      selectedBuild: this.selectedBuild,
      selectedTile: this.selectedTile,
      tutorialActive: this.tutorialActive,
      tutorialStepIndex: this.tutorialStepIndex,
      activePopup: this.activePopup,
      stats: { ...this.stats },
      victory: this.victory,
    };
  }

  private emitState(): void {
    this.emit('state', this.getSnapshot());
  }
}
