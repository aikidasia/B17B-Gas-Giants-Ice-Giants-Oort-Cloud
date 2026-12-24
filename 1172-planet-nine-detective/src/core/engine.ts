import EventEmitter from 'eventemitter3';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import {
  ActiveTool,
  ConceptCard,
  EtnoOrbit,
  FloatingTag,
  GameMode,
  GameScreen,
  GameStateSnapshot,
  GravityWellState,
  MissionId,
  RadarBlip,
  RubinSurveyState,
  SaveData,
  SkyBiasState,
} from '../types';
import {
  EDUCATIONAL_CONCEPTS,
  IDEAL_P9_ANGLE_DEG,
  IDEAL_P9_DIST_AU,
  IDEAL_P9_MASS,
  INITIAL_ETNOS,
  INITIAL_SURVEY_CONES,
  MAX_RADAR_AU,
} from './constants';
import {
  angleDiffDeg,
  computeGravityAlignment,
  createRubinSectors,
  degToRad,
  generateBiasSimulationPoints,
  getOrbitPointAu,
  radToDeg,
  updateEtnoShepherding,
} from './physics';
import { ObservatoryAudio } from './audio';

export interface EngineEvents {
  stateChanged: (snapshot: GameStateSnapshot) => void;
  conceptModal: (card: ConceptCard | null) => void;
  toast: (msg: string, tone: 'cyan' | 'amber' | 'violet' | 'green') => void;
  missionComplete: (mission: MissionId) => void;
  victory: (summary: { score: number; scansUsed: number; rank: string }) => void;
}

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  missionsCompleted: 0,
  bestRank: 'Cadet',
  muted: false,
};

export class RadarEngine extends EventEmitter<EngineEvents> {
  public screen: GameScreen = 'title';
  public mode: GameMode = 'guided';
  public mission: MissionId = 1;
  public activeTool: ActiveTool = 'scan';
  public paused = false;

  public score = 0;
  public highScore = 0;
  public bestRank = 'Cadet';
  public filteredNoiseCount = 0;
  public time = 0;
  public sweepAngleRad = 0;

  public etnos: EtnoOrbit[] = [];
  public blips: RadarBlip[] = [];
  public floatingTags: FloatingTag[] = [];
  public gravityWell: GravityWellState;
  public skyBias: SkyBiasState;
  public rubin: RubinSurveyState;

  public activeModalConceptId: string | null = null;
  public seenConcepts = new Set<string>();
  public hoveredAu: { x: number; y: number } | null = null;
  public draggingGravity = false;
  public sandboxBlipsEnabled = true;

  public audio: ObservatoryAudio;
  private blipSpawnTimer = 0;
  private nextId = 1;
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private unsubAutoSave: (() => void) | null = null;

  constructor() {
    super();
    this.audio = new ObservatoryAudio();
    this.gravityWell = this.makeInitialGravityWell();
    this.skyBias = this.makeInitialSkyBias();
    this.rubin = this.makeInitialRubin();
    this.resetWorldObjects(false);
  }

  async initStorage(): Promise<void> {
    const raw = await loadState<SaveData>('p9_save_v1', DEFAULT_SAVE);
    this.saveData = {
      ...DEFAULT_SAVE,
      ...(raw && typeof raw === 'object' ? raw : {}),
      highScore: Number.isFinite(raw?.highScore) ? raw.highScore : 0,
      missionsCompleted: Number.isFinite(raw?.missionsCompleted) ? raw.missionsCompleted : 0,
      bestRank: typeof raw?.bestRank === 'string' ? raw.bestRank : 'Cadet',
      muted: Boolean(raw?.muted),
    };
    this.highScore = this.saveData.highScore;
    this.bestRank = this.saveData.bestRank;
    this.audio.setMuted(this.saveData.muted);
    this.unsubAutoSave = registerAutoSave(() => ({
      p9_save_v1: {
        ...this.saveData,
        highScore: Math.max(this.highScore, this.score),
        bestRank: this.bestRank,
        muted: this.audio.isMuted(),
      },
    }));
    this.emitState();
  }

  private persistSave(): void {
    this.highScore = Math.max(this.highScore, this.score);
    this.saveData.highScore = this.highScore;
    this.saveData.bestRank = this.bestRank;
    this.saveData.muted = this.audio.isMuted();
    void saveState('p9_save_v1', this.saveData);
  }

  private makeInitialGravityWell(): GravityWellState {
    return {
      enabled: false,
      distanceAu: 410,
      angleDeg: 110,
      massEarths: 5.5,
      alignmentScore: 18,
      lockedIn: false,
    };
  }

  private makeInitialSkyBias(): SkyBiasState {
    return {
      overlayVisible: false,
      simulationRun: false,
      simulatedPoints: [],
      cones: INITIAL_SURVEY_CONES.map((c) => ({ ...c, audited: false })),
      biasExplainedPct: 26,
    };
  }

  private makeInitialRubin(): RubinSurveyState {
    // Hidden Planet Nine placed near the physics-predicted anti-aligned zone
    const angleDeg = IDEAL_P9_ANGLE_DEG - 8 + ((this.nextId * 7) % 16);
    const dist = IDEAL_P9_DIST_AU - 20 + ((this.nextId * 13) % 40);
    const rad = degToRad(angleDeg);
    return {
      active: false,
      budgetRemaining: 6,
      maxBudget: 6,
      sectors: createRubinSectors(dist, angleDeg),
      planetNineFound: false,
      planetNineAu: {
        x: Math.cos(rad) * dist,
        y: Math.sin(rad) * dist,
        dist,
        angleDeg: ((angleDeg % 360) + 360) % 360,
      },
      lastScanMessage: 'Select a glowing outer-system sector to begin Vera Rubin sky sweep.',
    };
  }

  private resetWorldObjects(mapAll: boolean): void {
    this.etnos = INITIAL_ETNOS.map((e) => ({
      ...e,
      currentPerihelionRad: e.basePerihelionRad,
      mapped: mapAll,
      mapProgress: mapAll ? 1 : 0,
    }));
    this.blips = [];
    this.floatingTags = [];
    this.gravityWell = this.makeInitialGravityWell();
    this.skyBias = this.makeInitialSkyBias();
    this.rubin = this.makeInitialRubin();
    this.filteredNoiseCount = 0;
    this.blipSpawnTimer = 0.2;
  }

  public startGuided(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.screen = 'playing';
    this.mode = 'guided';
    this.mission = 1;
    this.activeTool = 'scan';
    this.score = 0;
    this.paused = false;
    this.seenConcepts.clear();
    this.resetWorldObjects(false);
    // Spawn initial blips immediately so the radar is alive right away
    this.spawnInitialMission1Blips();
    this.showConcept('au_etno');
    this.emitState();
  }

  public startSandbox(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.screen = 'playing';
    this.mode = 'sandbox';
    this.mission = 1;
    this.activeTool = 'gravity';
    this.score = 0;
    this.paused = false;
    this.resetWorldObjects(true);
    this.gravityWell.enabled = true;
    this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
    this.rubin.active = false;
    this.activeModalConceptId = null;
    this.emit('conceptModal', null);
    this.emit('toast', 'Sandbox Training Grid ready! Experiment freely with every tool.', 'cyan');
    this.emitState();
  }

  public returnToTitle(): void {
    this.audio.play('click');
    this.screen = 'title';
    this.activeModalConceptId = null;
    this.emit('conceptModal', null);
    this.resetWorldObjects(true);
    this.emitState();
  }

  public setTool(tool: ActiveTool): void {
    if (this.mode === 'guided' && !this.isToolUnlocked(tool)) {
      this.emit('toast', 'Complete the current investigation phase to unlock this tool!', 'amber');
      return;
    }
    this.activeTool = tool;
    this.audio.play('click');

    if (tool === 'gravity') {
      this.gravityWell.enabled = true;
      this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
    }
    if (tool === 'bias') {
      this.skyBias.overlayVisible = true;
    }
    if (tool === 'rubin') {
      this.rubin.active = true;
    }
    this.emitState();
  }

  public isToolUnlocked(tool: ActiveTool): boolean {
    if (this.mode === 'sandbox') return true;
    if (tool === 'scan') return true;
    if (tool === 'gravity') return this.mission >= 2;
    if (tool === 'bias') return this.mission >= 3;
    if (tool === 'rubin') return this.mission >= 4;
    return false;
  }

  public showConcept(conceptId: string, force = false): void {
    if (!force && this.seenConcepts.has(conceptId)) return;
    const card = EDUCATIONAL_CONCEPTS[conceptId];
    if (!card) return;
    this.seenConcepts.add(conceptId);
    this.activeModalConceptId = conceptId;
    this.audio.play('modal');
    this.emit('conceptModal', card);
    this.emitState();
  }

  public dismissModal(): void {
    if (!this.activeModalConceptId) return;
    this.activeModalConceptId = null;
    this.audio.play('click');
    this.emit('conceptModal', null);
    this.emitState();
  }

  private spawnInitialMission1Blips(): void {
    // Guarantee 2 real ETNO blips + 2 noise/asteroid blips immediately visible
    this.spawnEtnoBlip();
    this.spawnEtnoBlip();
    this.spawnNoiseBlip('asteroid');
    this.spawnNoiseBlip('static');
  }

  private spawnEtnoBlip(): void {
    const unmapped = this.etnos.filter(
      (e) => !e.mapped && !this.blips.some((b) => !b.resolved && b.etnoId === e.id),
    );
    if (unmapped.length === 0) return;
    const target = unmapped[0];
    const pt = getOrbitPointAu(
      target.semiMajorAu,
      target.eccentricity,
      target.currentPerihelionRad,
      target.meanAnomalyRad,
    );
    // Keep within visible radar bounds
    const r = Math.hypot(pt.x, pt.y);
    const scale = r > 540 ? 520 / r : r < 150 ? 185 / Math.max(1, r) : 1;
    this.blips.push({
      id: `blip_${this.nextId++}`,
      kind: 'etno',
      xAu: pt.x * scale,
      yAu: pt.y * scale,
      vxAu: -pt.y * 0.012,
      vyAu: pt.x * 0.012,
      etnoId: target.id,
      age: 0,
      maxAge: 28,
      resolved: false,
      pulsePhase: Math.random() * Math.PI * 2,
    });
  }

  private spawnNoiseBlip(kind: 'asteroid' | 'static'): void {
    const activeNoise = this.blips.filter((b) => !b.resolved && b.kind !== 'etno').length;
    if (activeNoise >= 5) return;
    const angle = Math.random() * Math.PI * 2;
    const dist = kind === 'asteroid' ? 110 + Math.random() * 260 : 180 + Math.random() * 390;
    const speed = kind === 'asteroid' ? 42 + Math.random() * 28 : 0;
    const tangent = angle + Math.PI * 0.5 + (Math.random() - 0.5) * 0.7;
    this.blips.push({
      id: `blip_${this.nextId++}`,
      kind,
      xAu: Math.cos(angle) * dist,
      yAu: Math.sin(angle) * dist,
      vxAu: Math.cos(tangent) * speed,
      vyAu: Math.sin(tangent) * speed,
      age: 0,
      maxAge: kind === 'asteroid' ? 12 : 10,
      resolved: false,
      pulsePhase: Math.random() * Math.PI * 2,
    });
  }

  public addFloatingTag(xAu: number, yAu: number, text: string, color: string): void {
    this.floatingTags.push({
      id: `tag_${this.nextId++}`,
      xAu,
      yAu,
      text,
      color,
      age: 0,
      maxAge: 1.9,
    });
  }

  /**
   * Handles a click/tap on the 2D radar chart in AU coordinates.
   */
  public handleRadarTap(xAu: number, yAu: number): void {
    if (this.screen !== 'playing' || this.activeModalConceptId) return;
    this.audio.unlockAndStartBgm();

    // 1. Check active radar blips first when in Scan mode (or Sandbox with blips)
    if (this.activeTool === 'scan' || (this.mode === 'sandbox' && this.sandboxBlipsEnabled)) {
      let bestBlip: RadarBlip | null = null;
      let bestDist = 56; // Generous tap tolerance in AU (~36-48px)
      for (const b of this.blips) {
        if (b.resolved) continue;
        const d = Math.hypot(b.xAu - xAu, b.yAu - yAu);
        if (d < bestDist) {
          bestDist = d;
          bestBlip = b;
        }
      }
      if (bestBlip) {
        this.resolveBlip(bestBlip);
        return;
      }
    }

    // 2. Gravity Well placement on tap/click
    if (this.activeTool === 'gravity') {
      this.setGravityWellFromPoint(xAu, yAu, true);
      return;
    }

    // 3. Sky-Bias Audit cone inspection
    if (this.activeTool === 'bias') {
      const dist = Math.hypot(xAu, yAu);
      const ang = radToDeg(Math.atan2(yAu, xAu));
      const cone = this.skyBias.cones.find(
        (c) => angleDiffDeg(ang, c.centerDeg) <= c.halfWidthDeg && dist <= c.maxAu + 35 && dist >= 55,
      );
      if (cone) {
        const wasAudited = cone.audited;
        cone.audited = true;
        this.audio.play('ping');
        if (!wasAudited) {
          this.score += 75;
          this.addFloatingTag(xAu, yAu, 'CONE AUDITED +75', '#fbbf24');
        }
        this.emit('toast', `${cone.name}: ${cone.summary}`, 'amber');
        this.checkMissionProgress();
        this.emitState();
      }
      return;
    }

    // 4. Vera Rubin Observatory sector scan
    if (this.activeTool === 'rubin') {
      this.scanSectorAt(xAu, yAu);
    }
  }

  private resolveBlip(blip: RadarBlip): void {
    blip.resolved = true;
    if (blip.kind === 'etno' && blip.etnoId) {
      const etno = this.etnos.find((e) => e.id === blip.etnoId);
      if (etno && !etno.mapped) {
        etno.mapped = true;
        etno.mapProgress = 0.02;
        this.score += 120;
        this.audio.play('anomaly');
        this.addFloatingTag(blip.xAu, blip.yAu, `${etno.name} MAPPED! +120`, '#38f2ff');
        this.emit('toast', `Orbit Mapped: ${etno.name} — ${etno.fact}`, 'cyan');
        this.checkMissionProgress();
      }
    } else if (blip.kind === 'asteroid') {
      this.filteredNoiseCount++;
      this.score += 30;
      this.audio.play('filter');
      this.addFloatingTag(blip.xAu, blip.yAu, 'ASTEROID FILTERED +30', '#fbbf24');
      this.emit('toast', 'Background inner-system asteroid filtered out of ETNO dataset.', 'amber');
      this.checkMissionProgress();
    } else {
      this.filteredNoiseCount++;
      this.score += 25;
      this.audio.play('filter');
      this.addFloatingTag(blip.xAu, blip.yAu, 'STATIC CLEARED +25', '#c084fc');
      this.emit('toast', 'Sensor static glitch filtered! Keep scanning for steady cyan ETNOs.', 'violet');
      this.checkMissionProgress();
    }
    this.emitState();
  }

  public setGravityWellFromPoint(xAu: number, yAu: number, playSfx = false): void {
    const dist = Math.max(350, Math.min(640, Math.hypot(xAu, yAu)));
    const ang = radToDeg(Math.atan2(yAu, xAu));
    this.gravityWell.enabled = true;
    this.gravityWell.distanceAu = Math.round(dist);
    this.gravityWell.angleDeg = Math.round(ang);
    this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
    if (playSfx) {
      this.audio.play('gravity', { volume: 0.45 });
    }
    this.emitState();
  }

  public updateGravityParams(params: { distanceAu?: number; angleDeg?: number; massEarths?: number; enabled?: boolean }): void {
    if (params.enabled !== undefined) this.gravityWell.enabled = params.enabled;
    if (params.distanceAu !== undefined) {
      this.gravityWell.distanceAu = Math.max(350, Math.min(650, params.distanceAu));
    }
    if (params.angleDeg !== undefined) {
      this.gravityWell.angleDeg = ((params.angleDeg % 360) + 360) % 360;
    }
    if (params.massEarths !== undefined) {
      this.gravityWell.massEarths = Math.max(5, Math.min(10, params.massEarths));
    }
    this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
    this.emitState();
  }

  public lockInGravityHypothesis(): void {
    if (this.gravityWell.alignmentScore < 85 && this.mode === 'guided') {
      this.emit(
        'toast',
        `Alignment is ${this.gravityWell.alignmentScore}%. Place Planet Nine opposite the cluster (~215°, 450–540 AU) to reach 85%+!`,
        'amber',
      );
      this.audio.play('filter');
      return;
    }
    this.gravityWell.lockedIn = true;
    this.score += 200;
    this.audio.play('anomaly');
    this.emit('toast', 'Gravity Well model locked in! Now let’s audit Telescope Sky Bias.', 'green');
    this.checkMissionProgress();
    this.emitState();
  }

  public toggleSkyBiasOverlay(visible?: boolean): void {
    this.skyBias.overlayVisible = visible ?? !this.skyBias.overlayVisible;
    this.audio.play('click');
    this.emitState();
  }

  public runSkyBiasSimulation(): void {
    this.skyBias.overlayVisible = true;
    this.skyBias.simulationRun = true;
    this.skyBias.simulatedPoints = generateBiasSimulationPoints(this.skyBias.cones);
    this.score += 150;
    this.audio.play('scan');
    this.emit(
      'toast',
      'Bias Audit Complete: Telescope blind spots explain ~26% of clustering—not enough to rule out Planet Nine!',
      'amber',
    );
    this.checkMissionProgress();
    this.emitState();
  }

  public scanSectorAt(xAu: number, yAu: number): void {
    if (this.rubin.planetNineFound && this.mode === 'guided') return;
    const dist = Math.hypot(xAu, yAu);
    const ang = radToDeg(Math.atan2(yAu, xAu));
    const sector = this.rubin.sectors.find(
      (s) => dist >= s.innerAu && dist < s.outerAu && ang >= s.startDeg && ang < s.endDeg,
    );
    if (!sector) {
      this.emit('toast', 'Click a glowing outer-system sector (350–650 AU) to run a Rubin Observatory sweep.', 'cyan');
      return;
    }
    if (sector.scanned) {
      this.emit('toast', `Sector ${sector.id} was already scanned.`, 'amber');
      return;
    }
    if (this.mode === 'guided' && this.rubin.budgetRemaining <= 0) {
      this.emit('toast', 'Out of survey nights! Click "Request Bonus Nights" in the control panel.', 'amber');
      return;
    }

    sector.scanned = true;
    sector.scanAnim = 0.01;
    if (this.mode === 'guided') {
      this.rubin.budgetRemaining = Math.max(0, this.rubin.budgetRemaining - 1);
    }

    const midDeg = (sector.startDeg + sector.endDeg) * 0.5;
    const midAu = (sector.innerAu + sector.outerAu) * 0.5;
    const midRad = degToRad(midDeg);
    const tx = Math.cos(midRad) * midAu;
    const ty = Math.sin(midRad) * midAu;

    if (sector.hasPlanetNine) {
      this.rubin.planetNineFound = true;
      const bonus = this.rubin.budgetRemaining * 100;
      this.score += 500 + bonus;
      this.audio.play('victory');
      this.addFloatingTag(this.rubin.planetNineAu.x, this.rubin.planetNineAu.y, 'PLANET NINE DETECTED!', '#7bf1a8');
      this.rubin.lastScanMessage = `DIRECT DETECTION in ${sector.id}! Moving icy super-Earth confirmed at ${Math.round(this.rubin.planetNineAu.dist)} AU!`;
      this.emit('toast', this.rubin.lastScanMessage, 'green');

      if (this.mode === 'guided') {
        const scansUsed = this.rubin.maxBudget - this.rubin.budgetRemaining;
        const rank =
          scansUsed <= 2 ? 'Lead Planet Hunter' : scansUsed <= 4 ? 'Senior Orbital Analyst' : 'Outer-System Detective';
        this.bestRank = rank;
        this.saveData.missionsCompleted = Math.max(this.saveData.missionsCompleted, 4);
        this.persistSave();
        this.screen = 'gameover';
        this.emit('victory', { score: this.score, scansUsed, rank });
      }
    } else {
      this.audio.play('scan');
      const pct = Math.round(sector.signalStrength * 100);
      const label =
        pct >= 65 ? 'HOT SIGNAL!' : pct >= 35 ? 'WARM SIGNAL' : 'COLD SECTOR';
      const color = pct >= 65 ? '#fbbf24' : pct >= 35 ? '#38f2ff' : '#94a3b8';
      this.score += pct >= 65 ? 50 : 20;
      this.addFloatingTag(tx, ty, `${label} (${pct}%)`, color);
      this.rubin.lastScanMessage = `${sector.id}: ${label} — Gravitational residual ${pct}%. ${
        pct >= 65 ? 'You are very close!' : 'Try scanning opposite the ETNO cluster (~180°–250°).'
      }`;
      this.emit('toast', this.rubin.lastScanMessage, pct >= 65 ? 'amber' : 'cyan');
    }

    this.emitState();
  }

  public grantBonusSurveyNights(): void {
    this.rubin.budgetRemaining += 3;
    this.rubin.maxBudget += 3;
    this.audio.play('modal');
    this.emit('toast', 'Vera Rubin Observatory granted +3 Bonus Observing Nights!', 'cyan');
    this.emitState();
  }

  public applySandboxPreset(preset: 'cluster' | 'random' | 'shepherd' | 'reset'): void {
    this.audio.play('click');
    if (preset === 'cluster') {
      this.etnos.forEach((e) => {
        e.mapped = true;
        e.mapProgress = 1;
        e.currentPerihelionRad = e.basePerihelionRad;
      });
      this.gravityWell.enabled = false;
      this.emit('toast', 'Loaded real clustered ETNO orbits (aligned near ~35°).', 'cyan');
    } else if (preset === 'random') {
      this.etnos.forEach((e, idx) => {
        e.mapped = true;
        e.mapProgress = 1;
        e.currentPerihelionRad = degToRad(idx * 60 + 15);
      });
      this.gravityWell.enabled = false;
      this.emit('toast', 'Scattered ETNOs into a random unclustered sky for comparison.', 'violet');
    } else if (preset === 'shepherd') {
      this.etnos.forEach((e) => {
        e.mapped = true;
        e.mapProgress = 1;
      });
      this.gravityWell.enabled = true;
      this.gravityWell.angleDeg = IDEAL_P9_ANGLE_DEG;
      this.gravityWell.distanceAu = IDEAL_P9_DIST_AU;
      this.gravityWell.massEarths = 8.5;
      this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
      this.emit('toast', 'Activated 8.5 M⊕ Planet Nine shepherd at 490 AU, 215°!', 'green');
    } else {
      this.resetWorldObjects(false);
      this.spawnInitialMission1Blips();
      this.activeTool = 'scan';
      this.emit('toast', 'Cleared radar chart — scan incoming blips to remap orbits.', 'cyan');
    }
    this.emitState();
  }

  private checkMissionProgress(): void {
    if (this.mode !== 'guided') return;
    const mappedCount = this.etnos.filter((e) => e.mapped).length;

    if (this.mission === 1 && mappedCount >= 4 && this.filteredNoiseCount >= 2) {
      // Map the remaining 2 ETNOs automatically with a cool reveal so the full cluster shines
      this.etnos.forEach((e) => {
        if (!e.mapped) {
          e.mapped = true;
          e.mapProgress = 0.05;
        }
      });
      this.mission = 2;
      this.activeTool = 'gravity';
      this.gravityWell.enabled = true;
      this.gravityWell.alignmentScore = computeGravityAlignment(this.gravityWell);
      this.saveData.missionsCompleted = Math.max(this.saveData.missionsCompleted, 1);
      this.persistSave();
      this.emit('missionComplete', 1);
      this.showConcept('gravity_well');
      return;
    }

    if (this.mission === 2 && this.gravityWell.lockedIn && this.gravityWell.alignmentScore >= 85) {
      this.mission = 3;
      this.activeTool = 'bias';
      this.skyBias.overlayVisible = true;
      this.saveData.missionsCompleted = Math.max(this.saveData.missionsCompleted, 2);
      this.persistSave();
      this.emit('missionComplete', 2);
      this.showConcept('selection_bias');
      return;
    }

    const auditedCount = this.skyBias.cones.filter((c) => c.audited).length;
    if (this.mission === 3 && auditedCount >= 2 && this.skyBias.simulationRun) {
      this.mission = 4;
      this.activeTool = 'rubin';
      this.rubin.active = true;
      this.skyBias.overlayVisible = false;
      this.saveData.missionsCompleted = Math.max(this.saveData.missionsCompleted, 3);
      this.persistSave();
      this.emit('missionComplete', 3);
      this.showConcept('rubin_sweep');
    }
  }

  public step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(dt, 0.1);
    this.time += clampedDt;
    this.sweepAngleRad = (this.sweepAngleRad + clampedDt * 0.65) % (Math.PI * 2);

    // Update ETNO orbits & gravity shepherding
    updateEtnoShepherding(this.etnos, this.gravityWell, clampedDt);

    // Update Vera Rubin scan animations
    for (const s of this.rubin.sectors) {
      if (s.scanned && s.scanAnim < 1) {
        s.scanAnim = Math.min(1, s.scanAnim + clampedDt * 2.2);
      }
    }

    // Update floating tags
    for (let i = this.floatingTags.length - 1; i >= 0; i--) {
      this.floatingTags[i].age += clampedDt;
      this.floatingTags[i].yAu -= clampedDt * 18;
      if (this.floatingTags[i].age >= this.floatingTags[i].maxAge) {
        this.floatingTags.splice(i, 1);
      }
    }

    // Update & spawn radar blips when playing in Scan mode (or Sandbox with blips on)
    const shouldSpawnBlips =
      this.screen === 'playing' &&
      !this.activeModalConceptId &&
      ((this.mode === 'guided' && this.mission === 1) ||
        (this.mode === 'sandbox' && this.activeTool === 'scan' && this.sandboxBlipsEnabled));

    for (let i = this.blips.length - 1; i >= 0; i--) {
      const b = this.blips[i];
      b.age += clampedDt;
      b.xAu += b.vxAu * clampedDt;
      b.yAu += b.vyAu * clampedDt;
      b.pulsePhase += clampedDt * 4.5;
      const dist = Math.hypot(b.xAu, b.yAu);
      if (b.resolved || b.age >= b.maxAge || dist > MAX_RADAR_AU + 40) {
        this.blips.splice(i, 1);
      }
    }

    if (shouldSpawnBlips) {
      this.blipSpawnTimer -= clampedDt;
      if (this.blipSpawnTimer <= 0) {
        this.blipSpawnTimer = 1.9;
        const activeEtnos = this.blips.filter((b) => !b.resolved && b.kind === 'etno').length;
        const unmappedCount = this.etnos.filter((e) => !e.mapped).length;
        if (activeEtnos < 2 && unmappedCount > 0) {
          this.spawnEtnoBlip();
        } else {
          this.spawnNoiseBlip(Math.random() < 0.55 ? 'asteroid' : 'static');
        }
      }
    }
  }

  public getSnapshot(): GameStateSnapshot {
    const mappedCount = this.etnos.filter((e) => e.mapped).length;
    const auditedCount = this.skyBias.cones.filter((c) => c.audited).length;
    const p9Rad = degToRad(this.gravityWell.angleDeg);
    return {
      screen: this.screen,
      mode: this.mode,
      mission: this.mission,
      activeTool: this.activeTool,
      score: this.score,
      highScore: Math.max(this.highScore, this.score),
      mappedCount,
      totalEtnos: this.etnos.length,
      filteredNoiseCount: this.filteredNoiseCount,
      alignmentScore: this.gravityWell.alignmentScore,
      biasAuditedCount: auditedCount,
      biasSimRun: this.skyBias.simulationRun,
      rubinBudget: this.rubin.budgetRemaining,
      planetNineFound: this.rubin.planetNineFound,
      paused: this.paused,
      activeModalConceptId: this.activeModalConceptId,
      player: {
        x: Math.round(Math.cos(p9Rad) * this.gravityWell.distanceAu),
        y: Math.round(Math.sin(p9Rad) * this.gravityWell.distanceAu),
      },
      lives: this.rubin.budgetRemaining,
    };
  }

  public emitState(): void {
    this.emit('stateChanged', this.getSnapshot());
  }

  public dispose(): void {
    if (this.unsubAutoSave) {
      this.unsubAutoSave();
      this.unsubAutoSave = null;
    }
    this.audio.dispose();
  }
}
