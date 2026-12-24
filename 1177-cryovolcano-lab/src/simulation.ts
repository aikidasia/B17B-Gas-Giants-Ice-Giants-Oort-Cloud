import EventEmitter from 'eventemitter3';
import { CONCEPTS, DEFAULT_SAVE, TECH_UPGRADES, TUTORIAL_STEPS, WORLDS } from './data';
import {
  ConceptId,
  EruptionSummary,
  Fracture,
  GameStateSnapshot,
  MixState,
  SaveData,
  TechId,
  WorldConfig,
  WorldId,
} from './types';

export type MixStatus = 'optimal' | 'frost_risk' | 'too_fluid';

export interface SimEvents {
  stateChanged: () => void;
  conceptTriggered: (id: ConceptId) => void;
  sfx: (name: string) => void;
  eruptionStarted: (intensity: number) => void;
  eruptionComplete: (summary: EruptionSummary) => void;
  iceQuake: (fracture: Fracture) => void;
  fracturePatched: (fracture: Fracture) => void;
  coldFlashStarted: () => void;
  frostLocked: () => void;
  saveRequested: () => void;
}

export class CryoSimulation extends EventEmitter<SimEvents> {
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public paused = false;
  public modalOpen = false;

  public worldId: WorldId = 'ceres';
  public mix: MixState = { water: 85, ammonia: 10, salt: 5 };
  public pumpLevel = 0; // 0=OFF, 1=LOW, 2=MED, 3=HIGH

  public chamberFill = 0; // 0..100
  public rimExpansion = 0; // 0..100 (visual freezing rim thickness)
  public pressureMpa = 0;
  public frostLock = 0; // 0..100
  public isFrostLocked = false;

  // Hazards & Defense
  public coldFlashActive = false;
  public coldFlashTimer = 0;
  public nextColdFlashIn = 22;

  public thermalShieldActive = false;
  public thermalShieldEnergy = 100; // 0..100

  public fractures: Fracture[] = [];
  private nextFractureId = 1;
  private nextQuakeIn = 14;

  // Eruption state
  public erupting = false;
  public eruptionTimer = 0;
  public currentPlumeIntensity = 0;
  private pendingSummary: EruptionSummary | null = null;

  // Progression & Save
  public save: SaveData = structuredClone(DEFAULT_SAVE);
  public score = 0;
  public tutorialStep = 0; // 0, 1, 2, or 3 (done)
  private expansionConceptShownThisRun = false;
  private pumpSfxAccum = 0;

  public get world(): WorldConfig {
    return WORLDS[this.worldId];
  }

  public hydrateSave(loaded: Partial<SaveData> | null | undefined): void {
    if (!loaded || typeof loaded !== 'object') {
      this.save = structuredClone(DEFAULT_SAVE);
    } else {
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...loaded,
        researchPoints: Number.isFinite(loaded.researchPoints) ? Math.max(0, loaded.researchPoints!) : 0,
        totalEruptions: Number.isFinite(loaded.totalEruptions) ? Math.max(0, loaded.totalEruptions!) : 0,
        highScore: Number.isFinite(loaded.highScore) ? Math.max(0, loaded.highScore!) : 0,
        unlockedTech: Array.isArray(loaded.unlockedTech) ? [...loaded.unlockedTech] : [],
        seenConcepts: Array.isArray(loaded.seenConcepts) ? [...loaded.seenConcepts] : [],
        completedWorlds: Array.isArray(loaded.completedWorlds) ? [...loaded.completedWorlds] : [],
        tutorialCompleted: Boolean(loaded.tutorialCompleted),
      };
    }
    this.score = this.save.highScore;
    this.tutorialStep = this.save.tutorialCompleted ? TUTORIAL_STEPS.length : 0;
    this.emit('stateChanged');
  }

  public hasTech(id: TechId): boolean {
    return this.save.unlockedTech.includes(id);
  }

  public startLab(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.paused = false;
    this.modalOpen = false;
    this.resetChamber();
    if (!this.save.tutorialCompleted) {
      this.tutorialStep = 0;
      this.mix = { water: 85, ammonia: 10, salt: 5 };
    }
    this.emit('stateChanged');
  }

  public selectWorld(id: WorldId): void {
    if (!WORLDS[id]) return;
    const changed = this.worldId !== id;
    this.worldId = id;
    this.resetChamber();
    if (changed) {
      this.emit('sfx', 'ui');
      if (id !== 'ceres') {
        this.maybeTriggerConcept('gravity_shift');
      }
    }
    this.emit('stateChanged');
  }

  public resetChamber(): void {
    this.pumpLevel = 0;
    this.chamberFill = 0;
    this.rimExpansion = 0;
    this.pressureMpa = 0;
    this.frostLock = 0;
    this.isFrostLocked = false;
    this.coldFlashActive = false;
    this.coldFlashTimer = 0;
    this.nextColdFlashIn = this.world.coldFlashIntervalSec;
    this.thermalShieldActive = false;
    this.thermalShieldEnergy = 100;
    this.fractures = [];
    this.nextQuakeIn = this.world.quakeIntervalSec;
    this.erupting = false;
    this.eruptionTimer = 0;
    this.currentPlumeIntensity = 0;
    this.pendingSummary = null;
    this.expansionConceptShownThisRun = false;
  }

  public setMixChannel(channel: 'water' | 'ammonia' | 'salt', rawVal: number): void {
    let { water, ammonia, salt } = this.mix;
    const val = Math.round(rawVal);

    if (channel === 'ammonia') {
      ammonia = Math.max(0, Math.min(45, val));
      const rem = 100 - ammonia;
      salt = Math.max(0, Math.min(25, Math.min(salt, rem - 40)));
      water = 100 - ammonia - salt;
    } else if (channel === 'salt') {
      salt = Math.max(0, Math.min(25, val));
      const rem = 100 - salt;
      ammonia = Math.max(0, Math.min(45, Math.min(ammonia, rem - 40)));
      water = 100 - ammonia - salt;
    } else {
      water = Math.max(40, Math.min(95, val));
      const other = 100 - water;
      const prevOther = ammonia + salt;
      if (prevOther <= 0) {
        ammonia = Math.round(other * 0.72);
        salt = other - ammonia;
      } else {
        ammonia = Math.max(0, Math.min(45, Math.round((ammonia / prevOther) * other)));
        salt = Math.max(0, Math.min(25, other - ammonia));
        water = 100 - ammonia - salt;
      }
    }

    this.mix = { water, ammonia, salt };
    this.emit('sfx', 'bubble');

    if (this.tutorialStep === 0 && this.getMixStatus() === 'optimal') {
      this.tutorialStep = 1;
      this.maybeTriggerConcept('eutectic');
    }

    this.emit('stateChanged');
  }

  public setMixDirect(water: number, ammonia: number, salt: number): void {
    const sum = Math.max(1, water + ammonia + salt);
    const a = Math.round((ammonia / sum) * 100);
    const s = Math.round((salt / sum) * 100);
    const w = 100 - a - s;
    this.mix = { water: w, ammonia: a, salt: s };
    if (this.tutorialStep === 0 && this.getMixStatus() === 'optimal') {
      this.tutorialStep = 1;
    }
    this.emit('stateChanged');
  }

  public getFreezingPointC(): number {
    // Realistic water-ammonia-salt eutectic curve:
    // Water freezes at 0C; Ammonia drops freezing point down to ~-97C around 33% NH3;
    // Salt adds extra depression (~1.5C per %).
    const a = this.mix.ammonia;
    const s = this.mix.salt;
    const nh3Drop = a <= 34 ? a * 2.85 : 34 * 2.85 - (a - 34) * 1.4;
    const saltDrop = Math.min(22, s) * 1.45;
    return Math.round(Math.max(-128, -(nh3Drop + saltDrop)));
  }

  public getEffectiveCrustTempC(): number {
    return this.world.crustTempC - (this.coldFlashActive && !this.thermalShieldActive ? 45 : 0);
  }

  public getMixStatus(): MixStatus {
    const w = this.world;
    const { ammonia, salt } = this.mix;
    if (ammonia < w.idealAmmoniaMin || salt < w.idealSaltMin) {
      return 'frost_risk';
    }
    if (ammonia > w.idealAmmoniaMax || salt > w.idealSaltMax) {
      return 'too_fluid';
    }
    return 'optimal';
  }

  public getMixEfficiencyPct(): number {
    const w = this.world;
    const midA = (w.idealAmmoniaMin + w.idealAmmoniaMax) * 0.5;
    const midS = (w.idealSaltMin + w.idealSaltMax) * 0.5;
    const errA = Math.abs(this.mix.ammonia - midA);
    const errS = Math.abs(this.mix.salt - midS);
    return Math.max(45, Math.min(100, Math.round(100 - errA * 1.7 - errS * 2.1)));
  }

  public setPumpLevel(level: number): void {
    const clamped = Math.max(0, Math.min(3, Math.round(level)));
    if (this.pumpLevel === clamped) return;
    this.pumpLevel = clamped;
    this.emit('sfx', clamped > 0 ? 'pump' : 'ui');
    if (this.tutorialStep === 1 && clamped >= 2) {
      this.tutorialStep = 2;
    }
    this.emit('stateChanged');
  }

  public toggleThermalShield(): void {
    if (this.thermalShieldActive) {
      this.thermalShieldActive = false;
      this.emit('sfx', 'ui');
    } else if (this.thermalShieldEnergy >= 25) {
      this.thermalShieldActive = true;
      this.emit('sfx', 'shield');
    }
    this.emit('stateChanged');
  }

  public flushFrostLock(): void {
    if (!this.isFrostLocked && this.frostLock < 20) return;
    this.isFrostLocked = false;
    this.frostLock = 0;
    this.pressureMpa = Math.max(0, this.pressureMpa * 0.55);
    this.emit('sfx', 'patch');
    this.emit('stateChanged');
  }

  public patchFracture(id: number): boolean {
    const idx = this.fractures.findIndex((f) => f.id === id);
    if (idx === -1) return false;
    const [removed] = this.fractures.splice(idx, 1);
    this.emit('sfx', 'patch');
    this.emit('fracturePatched', removed);
    this.emit('stateChanged');
    return true;
  }

  public patchAllFractures(): void {
    while (this.fractures.length > 0) {
      const f = this.fractures.pop()!;
      this.emit('fracturePatched', f);
    }
    this.emit('sfx', 'patch');
    this.emit('stateChanged');
  }

  public canErupt(): boolean {
    return (
      !this.erupting &&
      !this.isFrostLocked &&
      this.pressureMpa >= this.world.targetPressureMpa
    );
  }

  public triggerEruption(): boolean {
    if (!this.canErupt()) return false;
    this.erupting = true;
    this.eruptionTimer = 4.2;
    this.pumpLevel = 0;

    const eff = this.getMixEfficiencyPct();
    const pressureRatio = this.pressureMpa / this.world.targetPressureMpa;
    // Plume height scales inversely with world gravity!
    const rawHeight = (12.5 * pressureRatio * (0.7 + 0.3 * (eff / 100))) / Math.max(0.09, this.world.gravityMs2);
    const plumeHeightKm = Math.round(rawHeight * 10) / 10;

    const techMult = this.hasTech('alloy_tanks') ? 1.4 : 1.0;
    const rpEarned = Math.round(this.world.baseRpReward * (0.75 + 0.35 * (eff / 100)) * techMult);

    this.currentPlumeIntensity = Math.min(2.2, 0.9 + (plumeHeightKm / 60));

    this.save.researchPoints += rpEarned;
    this.save.totalEruptions += 1;
    this.score += Math.round(plumeHeightKm * 10 + rpEarned);
    this.save.highScore = Math.max(this.save.highScore, this.score);
    if (!this.save.completedWorlds.includes(this.worldId)) {
      this.save.completedWorlds.push(this.worldId);
    }

    if (this.tutorialStep < TUTORIAL_STEPS.length) {
      this.tutorialStep = TUTORIAL_STEPS.length;
      this.save.tutorialCompleted = true;
    }

    const gravityNote =
      this.worldId === 'enceladus'
        ? `Enceladus's tiny gravity (0.11 m/s²) let your icy plume soar ${plumeHeightKm} km into Saturn's E-ring!`
        : this.worldId === 'pluto'
          ? `Pluto's stronger gravity (0.62 m/s²) and frigid -229°C crust tested your eutectic mix, launching a ${plumeHeightKm} km cryo-plume!`
          : `Water expansion inside Ahuna Mons blasted a ${plumeHeightKm} km icy slush plume above Ceres!`;

    this.pendingSummary = {
      worldId: this.worldId,
      volcanoName: `${this.world.name} — ${this.world.volcanoName}`,
      plumeHeightKm,
      mixEfficiencyPct: eff,
      rpEarned,
      pressureMpa: Math.round(this.pressureMpa * 10) / 10,
      note: gravityNote,
    };

    this.fractures = [];
    this.coldFlashActive = false;
    this.emit('sfx', 'eruption');
    this.emit('eruptionStarted', this.currentPlumeIntensity);
    this.emit('saveRequested');
    this.emit('stateChanged');
    return true;
  }

  public unlockTech(id: TechId): boolean {
    if (this.hasTech(id)) return false;
    const upgrade = TECH_UPGRADES.find((t) => t.id === id);
    if (!upgrade || this.save.researchPoints < upgrade.costRp) return false;
    this.save.researchPoints -= upgrade.costRp;
    this.save.unlockedTech.push(id);
    this.emit('sfx', 'unlock');
    this.emit('saveRequested');
    this.emit('stateChanged');
    return true;
  }

  public skipTutorial(): void {
    this.tutorialStep = TUTORIAL_STEPS.length;
    this.save.tutorialCompleted = true;
    this.emit('sfx', 'ui');
    this.emit('saveRequested');
    this.emit('stateChanged');
  }

  public maybeTriggerConcept(id: ConceptId): void {
    if (this.save.seenConcepts.includes(id)) return;
    if (!CONCEPTS[id]) return;
    this.save.seenConcepts.push(id);
    this.modalOpen = true;
    this.emit('conceptTriggered', id);
    this.emit('saveRequested');
  }

  public step(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.paused || this.modalOpen) return;
    const dt = Math.min(0.1, Math.max(0, dtSeconds));
    if (dt <= 0) return;

    // 1. Eruption animation phase
    if (this.erupting) {
      this.eruptionTimer -= dt;
      this.pressureMpa = Math.max(0, this.pressureMpa - this.world.targetPressureMpa * 0.22 * dt);
      this.chamberFill = Math.max(12, this.chamberFill - 18 * dt);
      this.rimExpansion = Math.max(0, this.rimExpansion - 24 * dt);
      if (this.eruptionTimer <= 0) {
        this.erupting = false;
        const summary = this.pendingSummary;
        this.pendingSummary = null;
        this.resetChamber();
        if (summary) {
          this.modalOpen = true;
          this.emit('eruptionComplete', summary);
        }
      }
      this.emit('stateChanged');
      return;
    }

    // 2. Thermal Shield Energy
    const aegisBonus = this.hasTech('cryo_aegis');
    if (this.thermalShieldActive) {
      const drainRate = aegisBonus ? 7.5 : 15;
      this.thermalShieldEnergy = Math.max(0, this.thermalShieldEnergy - drainRate * dt);
      if (this.thermalShieldEnergy <= 0) {
        this.thermalShieldActive = false;
      }
    } else {
      const rechargeRate = aegisBonus ? 14 : 9;
      this.thermalShieldEnergy = Math.min(100, this.thermalShieldEnergy + rechargeRate * dt);
    }

    // 3. Pumping & Chamber Fill (affected by Gravity!)
    const drillBonus = this.hasTech('advanced_drill') ? 1.35 : 1.0;
    // Higher gravity makes pumping harder, encouraging MED/HIGH pump on Pluto
    const gravityResistance = 1 / (0.68 + this.world.gravityMs2 * 1.15);
    const pumpRates = [0, 5.2, 10.5, 16.5];
    const fillRate = pumpRates[this.pumpLevel] * drillBonus * gravityResistance;

    if (!this.isFrostLocked && this.pumpLevel > 0) {
      this.chamberFill = Math.min(100, this.chamberFill + fillRate * dt);
      this.pumpSfxAccum += dt;
      if (this.pumpSfxAccum >= 0.72) {
        this.pumpSfxAccum = 0;
        this.emit('sfx', 'pump');
      }
    } else {
      this.pumpSfxAccum = 0;
    }

    // 4. Freezing Expansion & Pressure Build
    const mixStatus = this.getMixStatus();
    if (!this.isFrostLocked && this.chamberFill > 10) {
      // Water-rich rim freezes & expands, pressurizing the chamber
      const expansionMult =
        mixStatus === 'optimal' ? 1.0 : mixStatus === 'too_fluid' ? 0.42 : 0.75;
      const pressureGain =
        (0.85 + (this.chamberFill / 100) * 1.75 + this.pumpLevel * 0.45) *
        expansionMult *
        (this.hasTech('alloy_tanks') ? 1.15 : 1.0);

      this.pressureMpa += pressureGain * dt;
      this.rimExpansion = Math.min(100, this.rimExpansion + 9.5 * expansionMult * dt);

      if (
        !this.expansionConceptShownThisRun &&
        this.pressureMpa >= this.world.targetPressureMpa * 0.35
      ) {
        this.expansionConceptShownThisRun = true;
        this.maybeTriggerConcept('expansion');
      }
    } else if (this.chamberFill <= 10) {
      this.pressureMpa = Math.max(0, this.pressureMpa - 0.6 * dt);
    }

    // 5. Frost-Lock Buildup
    const heatedMult = this.hasTech('heated_conduit') ? 0.65 : 1.0;
    let frostDelta = 0;
    if (mixStatus === 'frost_risk' && (this.pumpLevel > 0 || this.chamberFill > 8)) {
      frostDelta += 14.5 * heatedMult;
    } else if (mixStatus === 'optimal') {
      frostDelta -= 8.0;
    } else if (mixStatus === 'too_fluid') {
      frostDelta -= 12.0;
    }

    if (this.coldFlashActive && !this.thermalShieldActive) {
      frostDelta += 16.5 * heatedMult;
    }

    this.frostLock = Math.max(0, Math.min(100, this.frostLock + frostDelta * dt));
    if (this.frostLock >= 100 && !this.isFrostLocked) {
      this.isFrostLocked = true;
      this.pumpLevel = 0;
      this.emit('sfx', 'frostlock');
      this.emit('frostLocked');
      this.maybeTriggerConcept('frost_lock');
    }

    // 6. Active Hazards (once player has started pressurizing past tutorial step 1)
    const hazardsEnabled = this.tutorialStep >= 2 && this.chamberFill >= 18;
    if (hazardsEnabled) {
      // Cold Flash timer
      if (this.coldFlashActive) {
        this.coldFlashTimer -= dt;
        if (this.coldFlashTimer <= 0) {
          this.coldFlashActive = false;
          this.nextColdFlashIn = this.world.coldFlashIntervalSec;
        }
      } else {
        this.nextColdFlashIn -= dt;
        if (this.nextColdFlashIn <= 0) {
          this.coldFlashActive = true;
          this.coldFlashTimer = 7.5;
          this.emit('sfx', 'coldflash');
          this.emit('coldFlashStarted');
          this.maybeTriggerConcept('cold_flash');
        }
      }

      // Ice Quake Fracture Spawning
      if (this.pressureMpa >= this.world.targetPressureMpa * 0.42 && this.fractures.length < 2) {
        this.nextQuakeIn -= dt;
        if (this.nextQuakeIn <= 0) {
          this.nextQuakeIn = this.world.quakeIntervalSec;
          const side: 'left' | 'right' =
            this.fractures.length === 0
              ? Math.random() < 0.5
                ? 'left'
                : 'right'
              : this.fractures[0].side === 'left'
                ? 'right'
                : 'left';
          const fracture: Fracture = {
            id: this.nextFractureId++,
            side,
            normY: 0.28 + Math.random() * 0.48,
            severity: 0.8 + Math.random() * 0.4,
            age: 0,
          };
          this.fractures.push(fracture);
          this.emit('sfx', 'crack');
          this.emit('iceQuake', fracture);
          this.maybeTriggerConcept('ice_quake');
        }
      }
    }

    // 7. Fracture Pressure Leaks
    if (this.fractures.length > 0) {
      const leakMult = this.hasTech('nanofoam_seal') ? 0.5 : 1.0;
      let totalLeak = 0;
      for (const f of this.fractures) {
        f.age += dt;
        totalLeak += 1.65 * f.severity * leakMult;
      }
      this.pressureMpa = Math.max(0, this.pressureMpa - totalLeak * dt);
    }

    // Cap pressure slightly above target & auto-blowout at 122% target
    const maxCap = this.world.targetPressureMpa * 1.22;
    if (this.pressureMpa >= maxCap) {
      this.pressureMpa = maxCap;
      this.triggerEruption();
      return;
    }

    this.emit('stateChanged');
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      worldId: this.worldId,
      researchPoints: this.save.researchPoints,
      totalEruptions: this.save.totalEruptions,
      pressureMpa: Math.round(this.pressureMpa * 10) / 10,
      targetPressureMpa: this.world.targetPressureMpa,
      chamberFill: Math.round(this.chamberFill),
      frostLock: Math.round(this.frostLock),
      isFrostLocked: this.isFrostLocked,
      pumpLevel: this.pumpLevel,
      coldFlashActive: this.coldFlashActive,
      thermalShieldActive: this.thermalShieldActive,
      activeFractures: this.fractures.length,
      erupting: this.erupting,
      tutorialStep: this.tutorialStep,
      player: { ...this.mix },
    };
  }
}
