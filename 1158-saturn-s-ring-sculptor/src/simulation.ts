import EventEmitter from 'eventemitter3';
import {
  MOON_CATALOG,
  RING_BANDS,
  RING_GAPS,
  SATURN_RADIUS,
  type ConceptId,
  type IceBoulder,
  type MoonId,
  type ResonanceRipple,
  type RingPropeller,
  type RingSpoke,
  type ScreenState,
  type ShepherdMoon,
  type SimTelemetry,
} from './types';

export interface SimEvents {
  conceptUnlocked: (id: ConceptId) => void;
  missionAdvanced: (newStep: number) => void;
  rippleReleased: (ripple: ResonanceRipple, moonId: MoonId) => void;
  moonPlaced: (moonId: MoonId, inTargetGap: boolean) => void;
  tensionPulse: (tension: number) => void;
  toast: (message: string) => void;
  stateChanged: () => void;
}

const RING_MIN_R = 0.28;
const RING_MAX_R = 0.93;
export const DUST_RADIAL = 24;
export const DUST_ANGULAR = 48;

const RING_EDGES = [0.37, 0.56, 0.605, 0.724, 0.768, 0.822, 0.850, 0.870, 0.902, 0.922];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class RingSimulation extends EventEmitter<SimEvents> {
  public screen: ScreenState = 'title';
  public paused = false;
  public modalPaused = false;
  public simTime = 0;
  public speedMultiplier = 1;
  public score = 0;
  public highScore = 0;
  public missionStep = 1;
  public sandboxMode = false;
  public selectedMoon: MoonId = 'pan';
  public ripplesTriggered = 0;
  public calibrationsCompleted = 0;

  public moons: Record<MoonId, ShepherdMoon>;
  public boulders: IceBoulder[] = [];
  public ripples: ResonanceRipple[] = [];
  public spokes: RingSpoke[] = [];
  public propellers: RingPropeller[] = [];
  public dustGrid: Float32Array;
  public unlockedConcepts = new Set<ConceptId>();

  private nextRippleId = 1;
  private pulseTimer = 0;
  private spokeTimer = 3.5;
  private rng = mulberry32(11582026);

  constructor() {
    super();
    this.dustGrid = new Float32Array(DUST_RADIAL * DUST_ANGULAR);
    this.moons = this.createInitialMoons();
    this.initDust(0.18);
    this.initBoulders();
    this.initPropellers();
    this.initSpokes();
  }

  private createInitialMoons(): Record<MoonId, ShepherdMoon> {
    const make = (id: MoonId, defaultR: number): ShepherdMoon => ({
      id,
      placed: false,
      r: defaultR,
      theta: -Math.PI * 0.25,
      omega: this.keplerOmega(defaultR),
      tension: 0,
      edgeProximity: 0,
      nearestEdgeR: defaultR,
      waveHeightKm: 0,
      ridgePulsePhase: 0,
      rippleCooldown: 0,
    });
    return {
      pan: make('pan', 0.746),
      daphnis: make('daphnis', 0.836),
      prometheus: make('prometheus', 0.887),
    };
  }

  public keplerOmega(r: number): number {
    const clamped = Math.max(0.25, r);
    return 0.24 / Math.pow(clamped, 1.45);
  }

  private initDust(baseLevel: number): void {
    for (let ir = 0; ir < DUST_RADIAL; ir++) {
      for (let ia = 0; ia < DUST_ANGULAR; ia++) {
        const wave = 0.03 * Math.sin(ia * 0.45 + ir * 0.7);
        this.dustGrid[ir * DUST_ANGULAR + ia] = Math.max(0.04, Math.min(0.95, baseLevel + wave));
      }
    }
  }

  private initBoulders(): void {
    this.boulders = [];
    const total = 1800;
    for (const band of RING_BANDS) {
      const count = Math.max(40, Math.round(total * band.particleDensity));
      const zone: 'C' | 'B' | 'A' | 'F' =
        band.id === 'C' ? 'C' : band.id === 'B' ? 'B' : band.id === 'F' ? 'F' : 'A';
      for (let i = 0; i < count; i++) {
        const u = this.rng();
        const r = band.innerR + u * (band.outerR - band.innerR);
        const theta = this.rng() * Math.PI * 2;
        this.boulders.push({
          r,
          theta,
          omega: this.keplerOmega(r) * (0.96 + this.rng() * 0.08),
          size: zone === 'B' ? 1.1 + this.rng() * 1.6 : 0.85 + this.rng() * 1.4,
          baseBrightness: 0.55 + this.rng() * 0.45,
          ringZone: zone,
          shimmerPhase: this.rng() * Math.PI * 2,
        });
      }
    }
  }

  private initPropellers(): void {
    this.propellers = [
      { r: 0.655, theta: 0.8, omega: this.keplerOmega(0.655), size: 0.015 },
      { r: 0.688, theta: 2.75, omega: this.keplerOmega(0.688), size: 0.013 },
      { r: 0.794, theta: 4.5, omega: this.keplerOmega(0.794), size: 0.014 },
    ];
  }

  private initSpokes(): void {
    this.spokes = [
      { theta: 1.1, width: 0.16, alpha: 0, life: 2, maxLife: 11 },
      { theta: 3.9, width: 0.20, alpha: 0, life: 6, maxLife: 13 },
    ];
  }

  public startMission(sandbox = false): void {
    this.screen = 'playing';
    this.sandboxMode = sandbox;
    this.missionStep = sandbox ? 5 : 1;
    this.selectedMoon = 'pan';
    this.paused = false;
    this.modalPaused = false;
    this.emit('stateChanged');
  }

  public resetRun(): void {
    this.score = 0;
    this.ripplesTriggered = 0;
    this.calibrationsCompleted = 0;
    this.missionStep = this.sandboxMode ? 5 : 1;
    this.moons = this.createInitialMoons();
    this.ripples = [];
    this.initDust(0.18);
    this.selectedMoon = 'pan';
    this.emit('stateChanged');
  }

  public getDustAt(r: number, theta: number): number {
    const rNorm = (r - RING_MIN_R) / (RING_MAX_R - RING_MIN_R);
    const ir = Math.max(0, Math.min(DUST_RADIAL - 1, Math.floor(rNorm * DUST_RADIAL)));
    let a = theta % (Math.PI * 2);
    if (a < 0) a += Math.PI * 2;
    const ia = Math.floor((a / (Math.PI * 2)) * DUST_ANGULAR) % DUST_ANGULAR;
    return this.dustGrid[ir * DUST_ANGULAR + ia];
  }

  public addDustShower(amount = 0.16): void {
    for (let i = 0; i < this.dustGrid.length; i++) {
      this.dustGrid[i] = Math.min(0.88, this.dustGrid[i] + amount * (0.75 + this.rng() * 0.5));
    }
    this.emit('toast', 'Micrometeorite dust shower darkened the rings!');
    this.emit('stateChanged');
  }

  public isMoonUnlocked(id: MoonId): boolean {
    if (this.sandboxMode || this.missionStep >= 5) return true;
    const def = MOON_CATALOG.find((m) => m.id === id);
    if (!def) return false;
    return this.missionStep >= def.unlockStep;
  }

  public placeMoonAt(id: MoonId, rawR: number, theta: number, isDrag = false): boolean {
    if (!this.isMoonUnlocked(id)) return false;
    const moon = this.moons[id];
    const def = MOON_CATALOG.find((m) => m.id === id)!;

    let r = Math.max(SATURN_RADIUS + 0.08, Math.min(0.925, rawR));

    // Gentle magnetic snap to gap center on initial click (not while fine-dragging to an edge)
    if (!isDrag) {
      for (const gap of RING_GAPS) {
        if (Math.abs(r - gap.centerR) < 0.036) {
          r = gap.centerR;
          break;
        }
      }
    }

    const wasPlaced = moon.placed;
    moon.placed = true;
    moon.r = r;
    moon.theta = theta;
    moon.omega = this.keplerOmega(r);
    this.selectedMoon = id;

    this.updateMoonEdgeMetrics(moon, def);

    const targetGap = RING_GAPS.find((g) => g.id === def.targetGap)!;
    const inTargetGap = r >= targetGap.innerR - 0.018 && r <= targetGap.outerR + 0.018;

    if (!wasPlaced) {
      this.score += inTargetGap ? 150 : 75;
      this.highScore = Math.max(this.highScore, this.score);
      this.emit('moonPlaced', id, inTargetGap);

      // Unlock educational concepts & advance mission steps
      if (id === 'pan') {
        this.unlockConcept('shepherd_moons');
        if (this.missionStep === 1 && inTargetGap) {
          this.advanceMission(2);
          this.emit('toast', 'Encke Gap sculpted! Pan is carving rhythmic ice-wave wakes.');
        }
      } else if (id === 'daphnis') {
        this.unlockConcept('vertical_ice_waves');
        if (this.missionStep === 2 && inTargetGap) {
          this.advanceMission(3);
          this.emit('toast', 'Keeler Gap sculpted! Now drag a moon near a gap wall to charge a Golden Ripple.');
        }
      } else if (id === 'prometheus') {
        this.unlockConcept('spokes_propellers');
        this.emit('toast', 'Prometheus deployed along the outer F Ring!');
      }
    }

    this.emit('stateChanged');
    return true;
  }

  public unlockConcept(id: ConceptId): void {
    if (this.unlockedConcepts.has(id)) return;
    this.unlockedConcepts.add(id);
    this.emit('conceptUnlocked', id);
  }

  private advanceMission(nextStep: number): void {
    if (nextStep <= this.missionStep) return;
    this.missionStep = nextStep;
    if (this.missionStep >= 5) {
      this.sandboxMode = true;
    }
    this.emit('missionAdvanced', this.missionStep);
    this.emit('stateChanged');
  }

  private updateMoonEdgeMetrics(moon: ShepherdMoon, def: (typeof MOON_CATALOG)[number]): void {
    let minDist = 999;
    let nearestEdge = moon.r;
    for (const edge of RING_EDGES) {
      const d = Math.abs(moon.r - edge);
      if (d < minDist) {
        minDist = d;
        nearestEdge = edge;
      }
    }
    moon.nearestEdgeR = nearestEdge;
    // Proximity ramps smoothly when within 0.025 of any ring edge
    const prox = Math.max(0, Math.min(1, 1 - minDist / 0.026));
    moon.edgeProximity = prox;
    // Live vertical ice-wave height in km (realistic Daphnis up to ~2.5 km)
    moon.waveHeightKm = Number(((0.35 + prox * 1.55) * def.wakeStrength).toFixed(2));
  }

  public triggerResonance(moonId?: MoonId): boolean {
    let target: ShepherdMoon | null = null;
    if (moonId) {
      const m = this.moons[moonId];
      if (m && m.placed && m.tension >= 0.65) target = m;
    } else {
      // Pick highest-tension placed moon
      for (const m of Object.values(this.moons)) {
        if (m.placed && m.tension >= 0.65 && (!target || m.tension > target.tension)) {
          target = m;
        }
      }
    }
    if (!target) return false;

    const ripple: ResonanceRipple = {
      id: this.nextRippleId++,
      originR: target.nearestEdgeR || target.r,
      originTheta: target.theta,
      innerWaveR: target.nearestEdgeR || target.r,
      outerWaveR: target.nearestEdgeR || target.r,
      speed: 0.24,
      age: 0,
      maxAge: 2.9,
      strength: Math.max(0.75, target.tension),
      dustClearedCount: 0,
    };

    target.tension = 0;
    target.rippleCooldown = 2.0;
    this.ripples.push(ripple);
    this.ripplesTriggered += 1;
    this.score += 220;
    this.highScore = Math.max(this.highScore, this.score);

    this.unlockConcept('resonance_ripples');
    if (this.missionStep === 3) {
      this.advanceMission(4);
      this.emit('toast', 'Golden Resonance Ripple released! Dust swept clean—now open Ring Age Lab.');
    } else {
      this.emit('toast', 'Golden Resonance Ripple sweeping micrometeorite dust!');
    }

    this.emit('rippleReleased', ripple, target.id);
    this.emit('stateChanged');
    return true;
  }

  public calibrateAge(playerGuessMyr: number): { ok: boolean; expectedMyr: number; diff: number } {
    const telemetry = this.getTelemetry();
    const expectedMyr = telemetry.estimatedAgeMyr;
    const diff = Math.abs(playerGuessMyr - expectedMyr);
    const ok = diff <= 45;

    if (ok) {
      this.calibrationsCompleted += 1;
      this.score += 300;
      this.highScore = Math.max(this.highScore, this.score);
      this.unlockConcept('micrometeorite_dust');
      if (this.missionStep === 4) {
        this.advanceMission(5);
        this.emit('toast', 'Ring Age calibrated! Free-Sculpt Lab & Prometheus unlocked!');
      } else {
        this.emit('toast', `Calibration logged! Rings appear ~${expectedMyr} Myr old.`);
      }
      this.emit('stateChanged');
    }

    return { ok, expectedMyr, diff };
  }

  public getTelemetry(): SimTelemetry {
    let dustSum = 0;
    for (let i = 0; i < this.dustGrid.length; i++) {
      dustSum += this.dustGrid[i];
    }
    const avgDust = dustSum / this.dustGrid.length;
    const dustPct = Math.round(avgDust * 1000) / 10; // 1 decimal
    const icePurityPct = Math.max(0, Math.round((100 - dustPct) * 10) / 10);
    const estimatedAgeMyr = Math.round(dustPct * 12);

    let maxWave = 0;
    let peakTension = 0;
    let readyRippleMoonId: MoonId | null = null;

    for (const m of Object.values(this.moons)) {
      if (!m.placed) continue;
      if (m.waveHeightKm > maxWave) maxWave = m.waveHeightKm;
      if (m.tension > peakTension) {
        peakTension = m.tension;
        if (m.tension >= 0.72) {
          readyRippleMoonId = m.id;
        }
      }
    }

    return {
      waveHeightKm: Number(maxWave.toFixed(2)),
      dustPct,
      icePurityPct,
      estimatedAgeMyr,
      peakTension,
      readyRippleMoonId,
    };
  }

  public step(rawDt: number): void {
    const dt = Math.min(0.05, Math.max(0, rawDt)) * (this.screen === 'playing' ? this.speedMultiplier : 0.55);
    if (this.paused || dt <= 0) return;

    this.simTime += dt;

    // 1. Orbit water-ice boulders
    for (let i = 0; i < this.boulders.length; i++) {
      const b = this.boulders[i];
      b.theta += b.omega * dt;
      if (b.theta > Math.PI * 2) b.theta -= Math.PI * 2;
    }

    // 2. Orbit propellers
    for (const p of this.propellers) {
      p.theta = (p.theta + p.omega * dt) % (Math.PI * 2);
    }

    // 3. Update transient electrostatic spokes in B Ring
    this.spokeTimer -= dt;
    if (this.spokeTimer <= 0 && this.spokes.length < 3) {
      this.spokeTimer = 6 + this.rng() * 6;
      this.spokes.push({
        theta: this.rng() * Math.PI * 2,
        width: 0.14 + this.rng() * 0.12,
        alpha: 0,
        life: 0,
        maxLife: 10 + this.rng() * 6,
      });
    }
    for (let i = this.spokes.length - 1; i >= 0; i--) {
      const s = this.spokes[i];
      s.life += dt;
      s.theta = (s.theta + 0.18 * dt) % (Math.PI * 2);
      const t = s.life / s.maxLife;
      s.alpha = t < 0.25 ? t / 0.25 : t > 0.75 ? (1 - t) / 0.25 : 1;
      if (s.life >= s.maxLife) {
        this.spokes.splice(i, 1);
      }
    }

    if (this.screen !== 'playing' || this.modalPaused) return;

    // 4. Accumulate subtle micrometeorite dust over time
    const dustRate = 0.0038 * dt;
    for (let i = 0; i < this.dustGrid.length; i++) {
      if (this.dustGrid[i] < 0.85) {
        this.dustGrid[i] = Math.min(0.85, this.dustGrid[i] + dustRate);
      }
    }

    // 5. Orbit placed shepherd moons & update gravitational tension
    let maxPulseTension = 0;
    for (const def of MOON_CATALOG) {
      const moon = this.moons[def.id];
      if (!moon.placed) continue;

      moon.theta = (moon.theta + moon.omega * dt) % (Math.PI * 2);
      moon.ridgePulsePhase += dt * (3.0 + moon.tension * 5.0);
      if (moon.rippleCooldown > 0) {
        moon.rippleCooldown = Math.max(0, moon.rippleCooldown - dt);
      }

      this.updateMoonEdgeMetrics(moon, def);

      // Build tension when shepherd moon drifts close to a ring edge
      if (moon.rippleCooldown <= 0 && moon.edgeProximity > 0.35) {
        const gain = (moon.edgeProximity - 0.25) * def.tensionRate * dt;
        moon.tension = Math.min(1, moon.tension + gain);
        if (moon.tension > maxPulseTension) {
          maxPulseTension = moon.tension;
        }
        // Automatically unleash Golden Resonance Ripple at peak tension!
        if (moon.tension >= 1) {
          this.triggerResonance(moon.id);
        }
      } else {
        moon.tension = Math.max(0, moon.tension - 0.12 * dt);
      }
    }

    if (maxPulseTension > 0.45) {
      this.pulseTimer -= dt;
      if (this.pulseTimer <= 0) {
        this.pulseTimer = Math.max(0.28, 0.85 - maxPulseTension * 0.5);
        this.emit('tensionPulse', maxPulseTension);
      }
    }

    // 6. Advance expanding Resonance Ring Ripples & sweep micrometeorite dust
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rip = this.ripples[i];
      rip.age += dt;
      rip.outerWaveR += rip.speed * dt;
      rip.innerWaveR -= rip.speed * 0.82 * dt;

      // Clear dust in radial bands touched by expanding inner or outer wave fronts
      const bandWidth = 0.032;
      for (let ir = 0; ir < DUST_RADIAL; ir++) {
        const bandR = RING_MIN_R + ((ir + 0.5) / DUST_RADIAL) * (RING_MAX_R - RING_MIN_R);
        const hitOuter = Math.abs(bandR - rip.outerWaveR) < bandWidth;
        const hitInner = Math.abs(bandR - rip.innerWaveR) < bandWidth;
        if (hitOuter || hitInner) {
          const cleanRate = 2.1 * rip.strength * dt;
          for (let ia = 0; ia < DUST_ANGULAR; ia++) {
            const idx = ir * DUST_ANGULAR + ia;
            const prev = this.dustGrid[idx];
            if (prev > 0.03) {
              this.dustGrid[idx] = Math.max(0.03, prev - cleanRate);
              rip.dustClearedCount += 1;
            }
          }
        }
      }

      if (rip.age >= rip.maxAge) {
        this.ripples.splice(i, 1);
      }
    }
  }
}
