import { ChronologistAudio } from './audio';
import { CONCEPT_ROCHE_LIMIT, PLANET_ORDER, PLANETS } from './planets';
import {
  BalanceZone,
  ConceptCard,
  FloatingLabel,
  GameScreen,
  GameStateSnapshot,
  IceMoonlet,
  PlanetConfig,
  PlanetId,
  RainParticle,
  SaveData,
  Shockwave,
  SpaceDebris,
  SparkParticle
} from './types';

export const GOLDEN_MIN = 35;
export const GOLDEN_MAX = 75;
export const SHEPHERD_COOLDOWN = 7.5;

export interface SimulationCallbacks {
  onHudUpdate: () => void;
  onCardChanged: (card: ConceptCard | null) => void;
  onPlanetComplete: (planet: PlanetConfig) => void;
  onGameOver: () => void;
  onSaveRequested: () => void;
}

export class RingSimulation {
  screen: GameScreen = 'title';
  planetId: PlanetId = 'saturn';
  planet: PlanetConfig = PLANETS.saturn;

  ringMass = 54;
  lifespanMyr = 0;
  score = 0;
  lives = 1;
  streak = 0;
  capturesCount = 0;
  deflectsCount = 0;
  timeLapse = false;
  paused = false;
  planetComplete = false;

  // Tutorial: 0 = done/inactive, 1..4 = active Saturn walkthrough steps
  tutorialStep = 0;
  tutorialDone = false;
  seenConcepts: Set<string> = new Set();
  activeCard: ConceptCard | null = null;

  unlockedPlanets: PlanetId[] = ['saturn'];
  completedPlanets: PlanetId[] = [];
  bestScore = 0;

  // Dynamic gameplay entities
  moonlets: IceMoonlet[] = [];
  debris: SpaceDebris[] = [];
  rainParticles: RainParticle[] = [];
  sparks: SparkParticle[] = [];
  shockwaves: Shockwave[] = [];
  labels: FloatingLabel[] = [];

  // Reticle for keyboard / gamepad play
  reticle = { x: 0.45, y: 0, active: false };
  draggedMoonletId: number | null = null;

  // Timers & state
  elapsedTime = 0;
  surgeIntensity = 0; // 0..1 magnetic storm surge
  shepherdCooldown = 0;
  private moonletTimer = 1.2;
  private debrisTimer = 3.0;
  private nextEntityId = 1;

  private audio: ChronologistAudio;
  private callbacks: SimulationCallbacks;

  constructor(audio: ChronologistAudio, callbacks: SimulationCallbacks) {
    this.audio = audio;
    this.callbacks = callbacks;
    this.initRainParticles();
  }

  hydrateSave(save: SaveData): void {
    const validUnlocked = save.unlockedPlanets.filter((p): p is PlanetId => p in PLANETS);
    this.unlockedPlanets = validUnlocked.length > 0 ? Array.from(new Set(['saturn', ...validUnlocked])) : ['saturn'];
    this.completedPlanets = save.completedPlanets.filter((p): p is PlanetId => p in PLANETS);
    this.bestScore = Number.isFinite(save.bestScore) ? Math.max(0, save.bestScore) : 0;
    this.tutorialDone = Boolean(save.tutorialDone);
    this.seenConcepts = new Set(Array.isArray(save.seenConcepts) ? save.seenConcepts : []);
  }

  buildSaveData(): SaveData {
    return {
      schemaVersion: 1,
      unlockedPlanets: [...this.unlockedPlanets],
      completedPlanets: [...this.completedPlanets],
      bestScore: Math.max(this.bestScore, Math.floor(this.score)),
      tutorialDone: this.tutorialDone,
      seenConcepts: Array.from(this.seenConcepts)
    };
  }

  private initRainParticles(): void {
    this.rainParticles = [];
    const total = 46;
    for (let i = 0; i < total; i++) {
      this.rainParticles.push({
        arcIndex: i % 6,
        t: Math.random(),
        speed: 0.22 + Math.random() * 0.24,
        size: 1.6 + Math.random() * 2.2,
        northPole: i % 2 === 0,
        alpha: 0.55 + Math.random() * 0.45
      });
    }
  }

  getBalanceZone(): BalanceZone {
    if (this.ringMass < GOLDEN_MIN) return 'eroding';
    if (this.ringMass > GOLDEN_MAX) return 'overloaded';
    return 'golden';
  }

  getCurrentRainTons(): number {
    const surgeMult = 1 + this.surgeIntensity * 0.85;
    const overloadMult = this.ringMass > GOLDEN_MAX ? 1.35 : 1.0;
    return this.planet.rainTonsPerSec * surgeMult * overloadMult;
  }

  getShepherdReadyRatio(): number {
    return Math.max(0, Math.min(1, 1 - this.shepherdCooldown / SHEPHERD_COOLDOWN));
  }

  startNewGame(planetId: PlanetId = 'saturn'): void {
    this.screen = 'playing';
    this.score = 0;
    this.lives = 1;
    this.loadPlanet(planetId, !this.tutorialDone && planetId === 'saturn');
  }

  loadPlanet(planetId: PlanetId, startTutorial = false): void {
    this.planetId = planetId;
    this.planet = PLANETS[planetId];
    this.ringMass = this.planet.startMass;
    this.lifespanMyr = 0;
    this.streak = 0;
    this.capturesCount = 0;
    this.deflectsCount = 0;
    this.planetComplete = false;
    this.paused = false;
    this.timeLapse = false;
    this.shepherdCooldown = 0;
    this.surgeIntensity = 0;
    this.moonlets = [];
    this.debris = [];
    this.sparks = [];
    this.shockwaves = [];
    this.labels = [];
    this.draggedMoonletId = null;
    this.moonletTimer = 0.9;
    this.debrisTimer = 2.8;
    this.screen = 'playing';

    if (startTutorial && planetId === 'saturn') {
      this.tutorialStep = 1;
      this.activeCard = null;
      this.callbacks.onCardChanged(null);
    } else {
      this.tutorialStep = 0;
      if (!this.seenConcepts.has(this.planet.introCard.id)) {
        this.showConceptCard(this.planet.introCard);
      } else {
        this.activeCard = null;
        this.callbacks.onCardChanged(null);
      }
      // Spawn one friendly starter moonlet immediately so the screen feels alive
      this.spawnMoonlet(false);
    }
    this.callbacks.onHudUpdate();
  }

  advanceTutorialStep(): void {
    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.moonlets = [];
      this.debris = [];
      // Spawn a clear guided ice moonlet on the right side
      this.spawnTutorialMoonlet(0.76, -0.14);
    } else if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this.moonlets = [];
      this.debris = [];
      // Spawn a moonlet and a rocky debris hazard heading to intercept it
      this.spawnTutorialMoonlet(-0.74, -0.16);
      this.spawnTutorialDebris(-0.56, 0.24, -0.02, -0.08);
    } else if (this.tutorialStep === 3) {
      this.tutorialStep = 4;
    } else if (this.tutorialStep === 4) {
      this.finishTutorial();
    }
    this.callbacks.onHudUpdate();
  }

  skipTutorial(): void {
    this.finishTutorial();
  }

  private finishTutorial(): void {
    this.tutorialStep = 0;
    this.tutorialDone = true;
    this.seenConcepts.add(this.planet.introCard.id);
    this.moonletTimer = 0.7;
    this.debrisTimer = 2.4;
    if (this.moonlets.length === 0) {
      this.spawnMoonlet(false);
    }
    this.callbacks.onSaveRequested();
    this.callbacks.onHudUpdate();
  }

  showConceptCard(card: ConceptCard): void {
    this.activeCard = card;
    this.seenConcepts.add(card.id);
    this.callbacks.onCardChanged(card);
    this.callbacks.onHudUpdate();
  }

  dismissCard(): void {
    if (!this.activeCard) return;
    this.activeCard = null;
    this.callbacks.onCardChanged(null);
    this.callbacks.onHudUpdate();
  }

  toggleTimeLapse(): boolean {
    this.timeLapse = !this.timeLapse;
    this.callbacks.onHudUpdate();
    return this.timeLapse;
  }

  togglePause(): boolean {
    if (this.screen !== 'playing' || this.planetComplete) return this.paused;
    this.paused = !this.paused;
    this.callbacks.onHudUpdate();
    return this.paused;
  }

  triggerShepherdPulse(): boolean {
    if (this.screen !== 'playing' || this.paused || this.activeCard || this.planetComplete) {
      return false;
    }
    if (this.shepherdCooldown > 0) return false;

    this.shepherdCooldown = SHEPHERD_COOLDOWN;
    this.audio.playShepherdPulse();

    this.shockwaves.push({
      x: 0,
      y: 0,
      radius: 0.24,
      maxRadius: 0.92,
      life: 0,
      maxLife: 0.75,
      color: '#7bf5ff',
      lineWidth: 4
    });

    let affected = 0;
    for (const m of this.moonlets) {
      const d = Math.hypot(m.x, m.y);
      if (!m.captured && d < 0.88) {
        m.captured = true;
        affected++;
      }
    }
    for (const deb of this.debris) {
      const d = Math.hypot(deb.x, deb.y);
      if (!deb.deflected && d < 0.82) {
        this.deflectDebrisEntity(deb, true);
        affected++;
      }
    }

    if (this.ringMass > GOLDEN_MAX) {
      this.ringMass = Math.max(62, this.ringMass - 14);
      this.addFloatingLabel(0, -0.35, 'Ring Stabilized!', '#ffd98a');
    } else if (affected > 0) {
      this.addFloatingLabel(0, -0.35, 'Shepherd Pulse!', '#7bf5ff');
    } else {
      this.addFloatingLabel(0, -0.35, 'Harmonic Wave', '#9beeff');
    }

    this.callbacks.onHudUpdate();
    return true;
  }

  /** Handle click/tap in normalized world coordinates */
  handlePointerDown(wx: number, wy: number): { hit: 'moonlet' | 'debris' | 'none'; id?: number } {
    if (this.screen !== 'playing' || this.paused || this.activeCard || this.planetComplete) {
      return { hit: 'none' };
    }

    // During tutorial step 1 or 4, tapping canvas does not accidentally misfire
    if (this.tutorialStep === 1 || this.tutorialStep === 4) {
      return { hit: 'none' };
    }

    // 1. Check Space Debris first if close (protecting moonlets feels crisp)
    let closestDebris: SpaceDebris | null = null;
    let closestDebrisDist = 0.14;
    for (const deb of this.debris) {
      if (deb.deflected) continue;
      const d = Math.hypot(deb.x - wx, deb.y - wy);
      if (d < closestDebrisDist) {
        closestDebrisDist = d;
        closestDebris = deb;
      }
    }

    // 2. Check Ice Moonlets
    let closestMoonlet: IceMoonlet | null = null;
    let closestMoonletDist = 0.15;
    for (const m of this.moonlets) {
      if (m.captured) continue;
      const d = Math.hypot(m.x - wx, m.y - wy);
      if (d < closestMoonletDist) {
        closestMoonletDist = d;
        closestMoonlet = m;
      }
    }

    // In tutorial step 3, prioritize debris target
    if (this.tutorialStep === 3 && closestDebris) {
      this.deflectDebrisEntity(closestDebris, false);
      return { hit: 'debris', id: closestDebris.id };
    }

    if (closestDebris && (!closestMoonlet || closestDebrisDist <= closestMoonletDist + 0.02)) {
      this.deflectDebrisEntity(closestDebris, false);
      return { hit: 'debris', id: closestDebris.id };
    }

    if (closestMoonlet) {
      closestMoonlet.captured = true;
      closestMoonlet.dragged = true;
      this.draggedMoonletId = closestMoonlet.id;
      this.spawnSparks(closestMoonlet.x, closestMoonlet.y, '#8ef5ff', 8);
      this.shockwaves.push({
        x: closestMoonlet.x,
        y: closestMoonlet.y,
        radius: 0.03,
        maxRadius: 0.14,
        life: 0,
        maxLife: 0.35,
        color: '#8ef5ff',
        lineWidth: 2
      });
      this.audio.playUiClick();
      return { hit: 'moonlet', id: closestMoonlet.id };
    }

    return { hit: 'none' };
  }

  handlePointerMove(wx: number, wy: number): void {
    if (this.draggedMoonletId === null) return;
    const m = this.moonlets.find((item) => item.id === this.draggedMoonletId);
    if (!m) {
      this.draggedMoonletId = null;
      return;
    }
    // Smoothly steer dragged moonlet toward pointer
    m.x += (wx - m.x) * 0.45;
    m.y += (wy - m.y) * 0.45;
  }

  handlePointerUp(): void {
    if (this.draggedMoonletId !== null) {
      const m = this.moonlets.find((item) => item.id === this.draggedMoonletId);
      if (m) m.dragged = false;
      this.draggedMoonletId = null;
    }
  }

  private deflectDebrisEntity(deb: SpaceDebris, silent: boolean): void {
    deb.deflected = true;
    const angle = Math.atan2(deb.y, deb.x);
    deb.vx = Math.cos(angle) * 0.95;
    deb.vy = Math.sin(angle) * 0.95;
    deb.spin *= 4;
    this.deflectsCount++;
    this.score += 35;
    this.bestScore = Math.max(this.bestScore, Math.floor(this.score));

    if (!silent) {
      this.audio.playDebrisDeflect();
    }
    this.spawnSparks(deb.x, deb.y, '#ffba75', 14);
    this.shockwaves.push({
      x: deb.x,
      y: deb.y,
      radius: 0.03,
      maxRadius: 0.16,
      life: 0,
      maxLife: 0.38,
      color: '#ffba75',
      lineWidth: 2.5
    });
    this.addFloatingLabel(deb.x, deb.y - 0.05, 'Deflected! +35', '#ffd294');

    if (this.tutorialStep === 3 && deb.tutorialTarget) {
      // Also auto-capture the saved moonlet so the player sees it reach the ring
      for (const m of this.moonlets) {
        m.captured = true;
      }
      this.advanceTutorialStep();
    }
  }

  private spawnTutorialMoonlet(x: number, y: number): void {
    const dist = Math.hypot(x, y);
    const speed = 0.055;
    this.moonlets.push({
      id: this.nextEntityId++,
      x,
      y,
      vx: (-x / dist) * speed,
      vy: (-y / dist) * speed,
      radius: 0.044,
      massGain: 15,
      captured: false,
      dragged: false,
      isComet: true,
      pulsePhase: 0,
      trail: [],
      tutorialTarget: true
    });
  }

  private spawnTutorialDebris(x: number, y: number, vx: number, vy: number): void {
    this.debris.push({
      id: this.nextEntityId++,
      x,
      y,
      vx,
      vy,
      radius: 0.044,
      angle: 0,
      spin: 1.4,
      vertices: this.makeDebrisPolygon(),
      deflected: false,
      alpha: 1,
      tutorialTarget: true
    });
  }

  private spawnMoonlet(isCometForced?: boolean): void {
    const angle = Math.random() * Math.PI * 2;
    const spawnDist = 1.02;
    const x = Math.cos(angle) * spawnDist;
    const y = Math.sin(angle) * spawnDist;

    // Slight tangential orbital drift so it arcs past the Roche zone unless captured
    const tangentOffset = (Math.random() < 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.25);
    const dirAngle = angle + Math.PI + tangentOffset;
    const isComet = isCometForced ?? Math.random() < 0.26;
    const speed = this.planet.moonletSpeed * (isComet ? 1.18 : 0.9 + Math.random() * 0.25);

    this.moonlets.push({
      id: this.nextEntityId++,
      x,
      y,
      vx: Math.cos(dirAngle) * speed,
      vy: Math.sin(dirAngle) * speed,
      radius: isComet ? 0.042 : 0.035,
      massGain: isComet ? 20 : 13,
      captured: false,
      dragged: false,
      isComet,
      pulsePhase: Math.random() * Math.PI * 2,
      trail: []
    });
  }

  private spawnDebris(): void {
    // Occasionally aim across an existing moonlet's path to create fun interception moments
    let x: number;
    let y: number;
    let vx: number;
    let vy: number;

    const targetMoonlet = this.moonlets.find((m) => !m.captured && Math.hypot(m.x, m.y) > 0.55);
    const speed = this.planet.debrisSpeed * (0.88 + Math.random() * 0.25);

    if (targetMoonlet && Math.random() < 0.6) {
      const mAngle = Math.atan2(targetMoonlet.y, targetMoonlet.x);
      const side = Math.random() < 0.5 ? 1 : -1;
      const spawnAngle = mAngle + side * (0.7 + Math.random() * 0.4);
      x = Math.cos(spawnAngle) * 1.04;
      y = Math.sin(spawnAngle) * 1.04;
      // Aim toward a point ahead of the moonlet
      const aimX = targetMoonlet.x + targetMoonlet.vx * 1.3;
      const aimY = targetMoonlet.y + targetMoonlet.vy * 1.3;
      const d = Math.hypot(aimX - x, aimY - y) || 1;
      vx = ((aimX - x) / d) * speed;
      vy = ((aimY - y) / d) * speed;
    } else {
      const angle = Math.random() * Math.PI * 2;
      x = Math.cos(angle) * 1.05;
      y = Math.sin(angle) * 1.05;
      const aimAngle = angle + Math.PI + (Math.random() < 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.35);
      vx = Math.cos(aimAngle) * speed;
      vy = Math.sin(aimAngle) * speed;
    }

    this.debris.push({
      id: this.nextEntityId++,
      x,
      y,
      vx,
      vy,
      radius: 0.036 + Math.random() * 0.01,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() < 0.5 ? -1 : 1) * (1.1 + Math.random() * 1.5),
      vertices: this.makeDebrisPolygon(),
      deflected: false,
      alpha: 1
    });
  }

  private makeDebrisPolygon(): Array<{ a: number; r: number }> {
    const verts: Array<{ a: number; r: number }> = [];
    const count = 7;
    for (let i = 0; i < count; i++) {
      verts.push({
        a: (i / count) * Math.PI * 2,
        r: 0.72 + Math.random() * 0.36
      });
    }
    return verts;
  }

  private spawnSparks(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 0.08 + Math.random() * 0.28;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.4,
        size: 1.8 + Math.random() * 2.5,
        color
      });
    }
  }

  private addFloatingLabel(x: number, y: number, text: string, color: string): void {
    this.labels.push({
      x,
      y,
      text,
      color,
      life: 0,
      maxLife: 1.15
    });
  }

  /** Fixed-step update (safe for both real-time rAF and deterministic sim()) */
  update(rawDt: number): void {
    const dt = Math.min(rawDt, 0.05);
    this.elapsedTime += dt;

    // Always animate gentle magnetic rain & ambient sparkles (including on title screen)
    const rainSpeedScale =
      this.screen === 'playing' && !this.paused && !this.activeCard && !this.planetComplete
        ? (this.timeLapse ? 2.2 : 1.0) * (1 + this.surgeIntensity * 0.7)
        : 0.55;

    for (const rp of this.rainParticles) {
      rp.t += rp.speed * rainSpeedScale * dt;
      if (rp.t >= 1) {
        rp.t -= 1;
        rp.arcIndex = Math.floor(Math.random() * 6);
        rp.northPole = Math.random() < 0.5;
      }
    }

    // Update visual sparks, shockwaves, and floating labels
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.96;
      s.vy *= 0.96;
      if (s.life >= s.maxLife) this.sparks.splice(i, 1);
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life += dt;
      const p = sw.life / sw.maxLife;
      sw.radius = sw.maxRadius * (1 - Math.pow(1 - p, 2.2));
      if (sw.life >= sw.maxLife) this.shockwaves.splice(i, 1);
    }
    for (let i = this.labels.length - 1; i >= 0; i--) {
      const lb = this.labels[i];
      lb.life += dt;
      lb.y -= 0.08 * dt;
      if (lb.life >= lb.maxLife) this.labels.splice(i, 1);
    }

    if (this.screen !== 'playing' || this.paused || this.activeCard || this.planetComplete) {
      return;
    }

    const simScale = this.timeLapse && this.tutorialStep === 0 ? 2.5 : 1.0;
    const sdt = dt * simScale;

    // Shepherd pulse cooldown
    if (this.shepherdCooldown > 0) {
      this.shepherdCooldown = Math.max(0, this.shepherdCooldown - sdt);
    }

    // Periodic magnetic storm surges (Uranus / Neptune)
    if (this.planet.magneticSurgePeriod > 0 && this.tutorialStep === 0) {
      const phase = (this.elapsedTime % this.planet.magneticSurgePeriod) / this.planet.magneticSurgePeriod;
      this.surgeIntensity = phase > 0.72 ? Math.sin(((phase - 0.72) / 0.28) * Math.PI) : 0;
    } else {
      this.surgeIntensity = 0;
    }

    // Ring Mass erosion via Magnetic Ring Rain
    if (this.tutorialStep === 0) {
      const surgeMult = 1 + this.surgeIntensity * 0.8;
      const overloadExtra = this.ringMass > GOLDEN_MAX ? 1.45 : 1.0;
      const erosion = this.planet.baseErosionPerSec * surgeMult * overloadExtra * sdt;
      this.ringMass = Math.max(0, Math.min(100, this.ringMass - erosion));

      // Lifespan Clock progression when balanced in Golden Window!
      const zone = this.getBalanceZone();
      if (zone === 'golden') {
        this.lifespanMyr = Math.min(this.planet.goalMyr, this.lifespanMyr + this.planet.myrPerSecGolden * sdt);
        this.score += 12 * sdt;
        this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
      } else if (zone === 'eroding' && this.ringMass < 24) {
        this.audio.playLowWarning();
      }

      // Check win condition (planet Golden Window sustained!)
      if (this.lifespanMyr >= this.planet.goalMyr) {
        this.completeCurrentPlanet();
        return;
      }

      // Check loss condition (ring completely dissolved into ring rain)
      if (this.ringMass <= 0.1) {
        this.ringMass = 0;
        this.lives = 0;
        this.screen = 'gameover';
        this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
        this.callbacks.onSaveRequested();
        this.callbacks.onGameOver();
        return;
      }

      // Spawning moonlets and debris
      this.moonletTimer -= sdt;
      if (this.moonletTimer <= 0 && this.moonlets.length < 5) {
        this.spawnMoonlet();
        this.moonletTimer = this.planet.moonletInterval * (0.85 + Math.random() * 0.35);
      }

      this.debrisTimer -= sdt;
      if (this.debrisTimer <= 0 && this.debris.length < 4) {
        this.spawnDebris();
        this.debrisTimer = this.planet.debrisInterval * (0.85 + Math.random() * 0.35);
      }
    } else {
      // Gentle tutorial erosion so player sees the meter move without losing
      this.ringMass = Math.max(38, this.ringMass - 0.6 * dt);
    }

    // Update Ice Moonlets
    for (let i = this.moonlets.length - 1; i >= 0; i--) {
      const m = this.moonlets[i];
      m.pulsePhase += dt * 4.2;

      if (m.captured && !m.dragged) {
        // Pull smoothly toward the ring Roche capture zone
        const dist = Math.hypot(m.x, m.y) || 0.001;
        const pullSpeed = 0.72;
        m.vx = (-m.x / dist) * pullSpeed;
        m.vy = (-m.y / dist) * pullSpeed;
      }

      if (!m.dragged) {
        m.x += m.vx * sdt;
        m.y += m.vy * sdt;
      }

      // Record luminous trail
      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > 14) m.trail.shift();

      const dist = Math.hypot(m.x, m.y);

      // Reached the ring Roche zone!
      if (dist <= 0.44 && (m.captured || dist <= 0.36)) {
        this.absorbMoonlet(m);
        this.moonlets.splice(i, 1);
        continue;
      }

      // Drifted off screen
      if (dist > 1.35) {
        if (this.tutorialStep === 2 && m.tutorialTarget) {
          // Respawn tutorial moonlet if it drifted away
          m.x = 0.78;
          m.y = -0.12;
          m.trail = [];
        } else {
          this.moonlets.splice(i, 1);
        }
      }
    }

    // Update Space Debris
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const deb = this.debris[i];
      deb.x += deb.vx * sdt;
      deb.y += deb.vy * sdt;
      deb.angle += deb.spin * sdt;

      if (deb.deflected) {
        deb.alpha = Math.max(0, deb.alpha - dt * 2.2);
        if (deb.alpha <= 0.02) {
          this.debris.splice(i, 1);
        }
        continue;
      }

      // Check collision with un-captured or captured ice moonlets
      let shattered = false;
      for (let j = this.moonlets.length - 1; j >= 0; j--) {
        const m = this.moonlets[j];
        const d = Math.hypot(m.x - deb.x, m.y - deb.y);
        if (d < m.radius + deb.radius * 0.95) {
          // Debris shatters the ice moonlet!
          this.spawnSparks(m.x, m.y, '#ff8570', 16);
          this.addFloatingLabel(m.x, m.y - 0.04, 'Moonlet Shattered!', '#ff9580');
          this.audio.playShatter();
          this.streak = 0;

          if (this.tutorialStep === 3 && deb.tutorialTarget) {
            // Reset step 3 kindly so the student gets to deflect it!
            this.moonlets = [];
            this.debris = [];
            this.spawnTutorialMoonlet(-0.74, -0.16);
            this.spawnTutorialDebris(-0.56, 0.24, -0.02, -0.08);
            return;
          }

          this.moonlets.splice(j, 1);
          shattered = true;
          break;
        }
      }

      if (shattered) {
        deb.deflected = true;
        continue;
      }

      const dist = Math.hypot(deb.x, deb.y);
      // If debris hits inner ring directly, knock off a little mass
      if (dist < 0.34) {
        this.ringMass = Math.max(0, this.ringMass - 6);
        this.spawnSparks(deb.x, deb.y, '#ff8570', 12);
        this.addFloatingLabel(deb.x, deb.y - 0.05, '-6% Ring Impact', '#ff9580');
        this.audio.playShatter();
        this.debris.splice(i, 1);
        continue;
      }

      if (dist > 1.38) {
        if (this.tutorialStep === 3 && deb.tutorialTarget) {
          deb.x = -0.56;
          deb.y = 0.24;
        } else {
          this.debris.splice(i, 1);
        }
      }
    }
  }

  private absorbMoonlet(m: IceMoonlet): void {
    this.ringMass = Math.min(100, this.ringMass + m.massGain);
    this.capturesCount++;
    this.streak++;
    const bonus = (m.isComet ? 120 : 75) + Math.min(this.streak, 6) * 15;
    this.score += bonus;
    this.bestScore = Math.max(this.bestScore, Math.floor(this.score));

    this.audio.playCaptureChime(m.isComet);
    this.spawnSparks(m.x, m.y, m.isComet ? '#ffe28f' : '#8ef5ff', m.isComet ? 20 : 14);
    this.shockwaves.push({
      x: m.x,
      y: m.y,
      radius: 0.04,
      maxRadius: 0.22,
      life: 0,
      maxLife: 0.5,
      color: m.isComet ? '#ffe28f' : '#8ef5ff',
      lineWidth: 2.5
    });
    this.addFloatingLabel(
      m.x,
      m.y - 0.05,
      `+${m.massGain}% Ice  +${bonus}`,
      m.isComet ? '#ffe28f' : '#8ef5ff'
    );

    if (this.tutorialStep === 2 && m.tutorialTarget) {
      this.advanceTutorialStep();
      return;
    }

    // Trigger Roche Limit concept card once after 3rd capture on Saturn
    if (
      this.tutorialStep === 0 &&
      this.capturesCount === 3 &&
      !this.seenConcepts.has(CONCEPT_ROCHE_LIMIT.id)
    ) {
      this.showConceptCard(CONCEPT_ROCHE_LIMIT);
    }
  }

  private completeCurrentPlanet(): void {
    this.planetComplete = true;
    this.score += 500;
    this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
    this.audio.playPlanetComplete();

    if (!this.completedPlanets.includes(this.planetId)) {
      this.completedPlanets.push(this.planetId);
    }

    const nextIdx = PLANET_ORDER.indexOf(this.planetId) + 1;
    if (nextIdx < PLANET_ORDER.length) {
      const nextId = PLANET_ORDER[nextIdx];
      if (!this.unlockedPlanets.includes(nextId)) {
        this.unlockedPlanets.push(nextId);
      }
    }

    this.callbacks.onSaveRequested();
    this.callbacks.onPlanetComplete(this.planet);
    this.callbacks.onHudUpdate();
  }

  getNextPlanetId(): PlanetId | null {
    const idx = PLANET_ORDER.indexOf(this.planetId);
    return idx >= 0 && idx + 1 < PLANET_ORDER.length ? PLANET_ORDER[idx + 1] : null;
  }

  getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: Math.floor(this.score),
      lives: this.lives,
      player: { x: Number(this.reticle.x.toFixed(3)), y: Number(this.reticle.y.toFixed(3)) },
      planet: this.planetId,
      ringMass: Number(this.ringMass.toFixed(1)),
      balanceZone: this.getBalanceZone(),
      lifespanMyr: Number(this.lifespanMyr.toFixed(1)),
      goalMyr: this.planet.goalMyr,
      timeLapse: this.timeLapse,
      paused: this.paused,
      tutorialStep: this.tutorialStep,
      activeCardId: this.activeCard?.id ?? null,
      planetComplete: this.planetComplete,
      unlockedPlanets: [...this.unlockedPlanets],
      completedPlanets: [...this.completedPlanets],
      moonletsCount: this.moonlets.length,
      debrisCount: this.debris.length,
      shepherdReady: Number(this.getShepherdReadyRatio().toFixed(2))
    };
  }
}
