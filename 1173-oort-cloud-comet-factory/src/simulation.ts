import EventEmitter from 'eventemitter3';
import {
  ActiveComet,
  ConceptId,
  DormantNucleus,
  GalacticTideWave,
  GameScreen,
  MissionId,
  PassingStar,
  Planet,
  SolarFlareWave,
  TelemetryLogEntry,
} from './types';
import { MISSIONS } from './education';

const MU_SUN = 39.4784176; // 4 * pi^2 AU^3 / yr^2
const FROST_LINE_AU = 3.5;
const INNER_PHYSICS_AU = 24.0;
const STAR_NAMES = [
  'Wanderer HD-4091',
  'Red Dwarf K-17',
  'Amber Star V-88',
  'Drifter Gl-719',
  'Halo Star M-42',
  'Neighbor L-204',
];

export interface SimEvents {
  concept: (id: ConceptId) => void;
  mission: (id: MissionId, points: number) => void;
  sfx: (name: string) => void;
  log: (entry: TelemetryLogEntry) => void;
  stateChanged: () => void;
}

export class OrbitalSimulation extends EventEmitter<SimEvents> {
  screen: GameScreen = 'title';
  simYears = 0;
  timeWarp = 100;
  pausedByModal = false;
  score = 0;
  signalIntegrity = 100;
  tutorialStep = 0; // 0, 1, 2, 3 (done)

  dormantNuclei: DormantNucleus[] = [];
  planets: Planet[] = [];
  activeComets: ActiveComet[] = [];
  passingStars: PassingStar[] = [];
  galacticWaves: GalacticTideWave[] = [];
  solarFlares: SolarFlareWave[] = [];
  logs: TelemetryLogEntry[] = [];

  seenConcepts = new Set<ConceptId>();
  completedMissions = new Set<MissionId>();
  selectedCometId: string | null = null;

  private cometCounter = 1;
  private starCounter = 1;
  private waveCounter = 1;
  private flareCounter = 1;
  private logCounter = 1;
  private flareCooldown = 26; // seconds of active gameplay before first flare
  private shieldBoostTimer = 0;

  constructor() {
    super();
    this.initPlanets();
    this.initDormantCloud();
    // Seed one gentle background demo comet on title screen so the cosmos feels alive immediately
    this.spawnDemoComet();
  }

  private initPlanets(): void {
    this.planets = [
      {
        name: 'Mercury',
        orbitAU: 0.39,
        angle: 0.5,
        angularSpeed: (Math.PI * 2) / 0.241,
        radiusPx: 2.5,
        color: '#b8b2a6',
        glowColor: 'rgba(184, 178, 166, 0.45)',
        mu: 0,
      },
      {
        name: 'Venus',
        orbitAU: 0.72,
        angle: 2.1,
        angularSpeed: (Math.PI * 2) / 0.615,
        radiusPx: 3.5,
        color: '#f2d399',
        glowColor: 'rgba(242, 211, 153, 0.5)',
        mu: 0,
      },
      {
        name: 'Earth',
        orbitAU: 1.0,
        angle: 3.8,
        angularSpeed: Math.PI * 2,
        radiusPx: 4.0,
        color: '#5ecbff',
        glowColor: 'rgba(94, 203, 255, 0.65)',
        mu: 0,
      },
      {
        name: 'Mars',
        orbitAU: 1.52,
        angle: 5.0,
        angularSpeed: (Math.PI * 2) / 1.881,
        radiusPx: 3.2,
        color: '#e87a58',
        glowColor: 'rgba(232, 122, 88, 0.55)',
        mu: 0,
      },
      {
        name: 'Jupiter',
        orbitAU: 5.2,
        angle: 1.15,
        angularSpeed: (Math.PI * 2) / 11.86,
        radiusPx: 8.5,
        color: '#f0b878',
        glowColor: 'rgba(240, 184, 120, 0.72)',
        mu: MU_SUN * 0.16, // Enhanced educational gravity well for visible slingshots/captures
        isJupiter: true,
      },
      {
        name: 'Saturn',
        orbitAU: 9.54,
        angle: 4.3,
        angularSpeed: (Math.PI * 2) / 29.45,
        radiusPx: 7.0,
        color: '#e5d4a1',
        glowColor: 'rgba(229, 212, 161, 0.5)',
        mu: 0,
      },
    ];
  }

  private initDormantCloud(): void {
    this.dormantNuclei = [];
    const count = 340;
    for (let i = 0; i < count; i++) {
      // Distribute in spherical shell projection between 2,400 AU and 98,000 AU
      const t = Math.random();
      const rAU = 2400 * Math.pow(98000 / 2400, Math.pow(t, 0.78));
      const angle = Math.random() * Math.PI * 2;
      const layerZ = (Math.random() - 0.5) * 2;
      this.dormantNuclei.push({
        id: i + 1,
        rAU,
        angle,
        angularSpeed: (0.008 + Math.random() * 0.015) * (Math.random() < 0.85 ? 1 : -1),
        size: 1.0 + Math.random() * 1.6,
        brightness: 0.35 + Math.random() * 0.65,
        layerZ,
        nudged: false,
      });
    }
  }

  private spawnDemoComet(): void {
    // A scenic background comet approaching the Frost Line so twin tails shine early
    this.createDivingComet(4.5, 0.85, 0.72, true);
  }

  startGame(): void {
    this.screen = 'playing';
    this.seenConcepts.add('oort_cloud');
    this.addLog('Observatory online. Scanning Oort Cloud shell out to 100,000 AU (1 AU = Earth-Sun distance).', 'cyan');
    this.emit('stateChanged');
  }

  setTimeWarp(warp: number): void {
    this.timeWarp = warp;
    if (this.tutorialStep === 1 && warp >= 100) {
      this.tutorialStep = 2;
    }
    this.emit('stateChanged');
  }

  notifyInnerViewOpened(): void {
    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this.addLog('Tutorial complete! Continue tracking comets and logging discoveries.', 'gold');
      this.emit('stateChanged');
    }
  }

  triggerConcept(id: ConceptId): void {
    if (this.seenConcepts.has(id)) return;
    this.seenConcepts.add(id);
    this.pausedByModal = true;
    this.emit('concept', id);
    this.emit('stateChanged');
  }

  dismissConceptModal(): void {
    this.pausedByModal = false;
    this.emit('stateChanged');
  }

  completeMission(id: MissionId): void {
    if (this.completedMissions.has(id)) return;
    this.completedMissions.add(id);
    const def = MISSIONS.find((m) => m.id === id);
    const pts = def ? def.points : 100;
    this.score += pts;
    this.addLog(`Milestone Complete (+${pts} pts): ${def?.title ?? id}`, 'gold');
    this.emit('mission', id, pts);
    this.emit('stateChanged');
  }

  addLog(message: string, tone: TelemetryLogEntry['tone'] = 'cyan'): void {
    const entry: TelemetryLogEntry = {
      id: this.logCounter++,
      yearLabel: this.formatSimYear(),
      message,
      tone,
    };
    this.logs.unshift(entry);
    if (this.logs.length > 24) {
      this.logs.pop();
    }
    this.emit('log', entry);
  }

  formatSimYear(): string {
    const y = Math.floor(this.simYears);
    if (y >= 1_000_000) return `Yr ${(y / 1_000_000).toFixed(2)}M`;
    if (y >= 1000) return `Yr ${(y / 1000).toFixed(1)}k`;
    return `Yr ${y}`;
  }

  triggerPassingStar(angleRad?: number, targetAngleVel?: number): void {
    // When triggered from the HUD button, place along the open left/upper-left arc clear of the telemetry drawer
    const angle = angleRad !== undefined ? angleRad : 2.1 + Math.random() * 2.2;
    // Star glides tangentially past the outer Oort Cloud (~68,000 AU)
    const startR = 82000;
    const tangent = angle + Math.PI * 0.5 * (targetAngleVel !== undefined && targetAngleVel < 0 ? -1 : 1);
    const startX = Math.cos(angle - 0.55) * startR;
    const startY = Math.sin(angle - 0.55) * startR;
    const endX = Math.cos(angle + 0.55) * startR;
    const endY = Math.sin(angle + 0.55) * startR;
    const maxLife = 4.6;
    const vx = (endX - startX) / maxLife;
    const vy = (endY - startY) / maxLife;
    const name = STAR_NAMES[(this.starCounter - 1) % STAR_NAMES.length];
    const palette = ['#ffd479', '#ff9f68', '#9be2ff', '#ffe8a8'];

    const star: PassingStar = {
      id: this.starCounter++,
      name,
      x: startX,
      y: startY,
      vx: vx || Math.cos(tangent) * 18000,
      vy: vy || Math.sin(tangent) * 18000,
      life: 0,
      maxLife,
      color: palette[(this.starCounter - 1) % palette.length],
      influenceAU: 34000,
      nudgedCount: 0,
      pulsePhase: 0,
    };

    this.passingStars.push(star);
    this.emit('sfx', 'star_nudge');
    this.addLog(`Passing star ${name} skimming outer Oort Cloud shell.`, 'cyan');

    // Immediately nudge 1-2 nearest dormant iceballs near the entry point so player gets crisp instant feedback
    this.nudgeNearAngle(angle, 2);

    if (this.tutorialStep === 0) {
      this.tutorialStep = 1;
    }
    this.completeMission('nudge_first');
    this.triggerConcept('gravitational_nudge');
    this.emit('stateChanged');
  }

  triggerGalacticTide(): void {
    const angle = Math.random() * Math.PI;
    this.galacticWaves.push({
      id: this.waveCounter++,
      angle,
      progress: 0,
    });
    this.emit('sfx', 'galactic_tide');
    this.addLog('Galactic Tide pulse squeezing the Oort Cloud — launching a comet shower!', 'violet');

    // Launch 3 comets from opposite tidal lobes
    this.nudgeNearAngle(angle, 2);
    this.nudgeNearAngle(angle + Math.PI, 2);

    if (this.tutorialStep === 0) {
      this.tutorialStep = 1;
    }
    this.completeMission('nudge_first');
    this.completeMission('galactic_shower');
    this.triggerConcept('galactic_tide');
    this.emit('stateChanged');
  }

  private nudgeNearAngle(targetAngle: number, maxCount: number): void {
    // Keep active comets capped at a tidy 12 for crisp readability & performance
    if (this.activeComets.length >= 12) {
      const oldest = this.activeComets.find((c) => c.id !== this.selectedCometId) ?? this.activeComets[0];
      if (oldest) oldest.alive = false;
      this.activeComets = this.activeComets.filter((c) => c.alive);
    }

    const candidates = this.dormantNuclei
      .filter((n) => !n.nudged)
      .map((n) => {
        let diff = Math.abs(n.angle - targetAngle) % (Math.PI * 2);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        return { n, diff };
      })
      .sort((a, b) => a.diff - b.diff);

    let spawned = 0;
    for (const item of candidates) {
      if (spawned >= maxCount) break;
      const n = item.n;
      n.nudged = true;
      // Target perihelion inside the Frost Line (0.45 AU to 2.4 AU), occasionally aiming near Jupiter's lane
      const perihelionTarget = spawned === 0 ? 0.55 + Math.random() * 1.1 : 1.0 + Math.random() * 1.8;
      const comet = this.createDivingComet(n.rAU, n.angle, perihelionTarget, false);
      if (!this.selectedCometId) {
        this.selectedCometId = comet.id;
      }
      spawned++;
    }
  }

  private createDivingComet(
    startRAU: number,
    angle: number,
    targetPerihelionAU: number,
    isDemo: boolean
  ): ActiveComet {
    const x = Math.cos(angle) * startRAU;
    const y = Math.sin(angle) * startRAU;

    // Compute realistic inbound elliptical velocity for aphelion = startRAU, perihelion = targetPerihelionAU
    const a = (startRAU + targetPerihelionAU) * 0.5;
    // Speed at r = startRAU: vis-viva v^2 = mu * (2/r - 1/a)
    // Tangential component h / r where h = sqrt(mu * a * (1 - e^2)) = sqrt(mu * 2 * q * Q / (q + Q))
    const h = Math.sqrt((MU_SUN * 2 * targetPerihelionAU * startRAU) / (targetPerihelionAU + startRAU));
    const vTangential = h / startRAU;
    // Give a gentle inward radial kick if starting far out so the plunge begins smoothly
    const vRadial = startRAU > INNER_PHYSICS_AU ? -Math.sqrt(MU_SUN / startRAU) * 0.65 : -Math.sqrt(Math.max(0.01, MU_SUN * (2 / startRAU - 1 / a) - vTangential * vTangential));

    const dirSign = Math.random() < 0.7 ? 1 : -1;
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const tx = -uy * dirSign;
    const ty = ux * dirSign;

    const vx = ux * vRadial + tx * vTangential;
    const vy = uy * vRadial + ty * vTangential;

    const letter = String.fromCharCode(65 + ((this.cometCounter - 1) % 26));
    const id = isDemo ? 'C/2026-DEMO' : `C/2026-${letter}${this.cometCounter}`;
    if (!isDemo) this.cometCounter++;

    const comet: ActiveComet = {
      id,
      x,
      y,
      vx,
      vy,
      rAU: startRAU,
      perihelionAU: targetPerihelionAU,
      minRecordedAU: startRAU,
      eccentricity: (startRAU - targetPerihelionAU) / (startRAU + targetPerihelionAU),
      periodYears: Math.pow(a, 1.5),
      orbitClass: 'Long-Period',
      tailState: startRAU < FROST_LINE_AU ? 'Twin Tails' : 'Dormant',
      tailIntensity: startRAU < FROST_LINE_AU ? 0.6 : 0,
      ionBuffet: 0,
      trail: [{ x, y }],
      dustTrail: [],
      hasCrossedFrostLine: startRAU < FROST_LINE_AU,
      hasPassedPerihelion: false,
      jupiterInteraction: 'none',
      ageSimYears: 0,
      alive: true,
      colorHue: 192 + Math.random() * 24,
    };

    this.activeComets.push(comet);
    if (!isDemo) {
      this.addLog(
        `Tracking ${id}: nudged at ${Math.round(startRAU).toLocaleString()} AU (target perihelion ${targetPerihelionAU.toFixed(2)} AU).`,
        'cyan'
      );
    }
    return comet;
  }

  triggerSolarFlare(): void {
    const wave: SolarFlareWave = {
      id: this.flareCounter++,
      radiusAU: 0.25,
      maxRadiusAU: 18.0,
      speedAU: 2.8, // AU per real second (visual/gameplay paced)
      active: true,
      shielded: false,
      intensity: 1.0,
    };
    this.solarFlares.push(wave);
    this.emit('sfx', 'solar_flare');
    this.addLog('ALERT: Solar Flare Wave erupting from the Sun! Ion tails buffeting.', 'flare');
    this.triggerConcept('solar_flare');
    this.emit('stateChanged');
  }

  shieldTelemetry(): void {
    const activeFlare = this.solarFlares.find((f) => f.active && !f.shielded);
    if (activeFlare) {
      activeFlare.shielded = true;
      this.shieldBoostTimer = 4.0;
      this.signalIntegrity = Math.min(100, this.signalIntegrity + 35);
      this.score += 50;
      this.emit('sfx', 'shield_recalibrate');
      this.addLog('Telemetry shielded & recalibrated! +50 pts Solar Wind data logged.', 'gold');
      this.completeMission('shield_flare');
      this.emit('stateChanged');
    } else {
      this.signalIntegrity = Math.min(100, this.signalIntegrity + 12);
      this.emit('sfx', 'shield_recalibrate');
      this.emit('stateChanged');
    }
  }

  hasUnshieldedFlare(): boolean {
    return this.solarFlares.some((f) => f.active && !f.shielded);
  }

  selectComet(id: string | null): void {
    this.selectedCometId = id;
    this.emit('stateChanged');
  }

  getJupiter(): Planet {
    return this.planets.find((p) => p.isJupiter) ?? this.planets[4];
  }

  step(realDt: number): void {
    const dt = Math.min(realDt, 0.05);
    if (this.pausedByModal) return;

    const effectiveWarp = this.screen === 'title' ? 20 : this.timeWarp;
    if (effectiveWarp <= 0) return;

    // 1. Advance dormant Oort Cloud shimmer gently
    const dormantSpeed = dt * (0.25 + Math.log10(effectiveWarp + 1) * 0.45);
    for (const n of this.dormantNuclei) {
      n.angle += n.angularSpeed * dormantSpeed;
    }

    // 2. Advance passing stars
    for (const star of this.passingStars) {
      star.life += dt;
      star.pulsePhase += dt * 4.2;
      star.x += star.vx * dt;
      star.y += star.vy * dt;

      // Mid-pass secondary nudge if star hasn't nudged 3 yet
      if (star.nudgedCount < 1 && star.life > star.maxLife * 0.45) {
        star.nudgedCount++;
        const starAngle = Math.atan2(star.y, star.x);
        this.nudgeNearAngle(starAngle, 1);
      }
    }
    this.passingStars = this.passingStars.filter((s) => s.life < s.maxLife);

    // 3. Advance galactic tide waves
    for (const wave of this.galacticWaves) {
      wave.progress += dt * 0.38;
    }
    this.galacticWaves = this.galacticWaves.filter((w) => w.progress < 1.0);

    // 4. Advance planets (in sim-years)
    // At 1x: 0.055 yr/sec -> Earth orbits in ~18s. Cap planet spin visually at high warps so they stay smooth.
    const innerDtYears = dt * Math.min(effectiveWarp, 120) * 0.055;
    for (const p of this.planets) {
      p.angle = (p.angle + p.angularSpeed * innerDtYears) % (Math.PI * 2);
    }

    // Advance displayed simulation clock (incorporates outer Oort Cloud timescale when outer comets are diving)
    const hasOuterComet = this.activeComets.some((c) => c.rAU > INNER_PHYSICS_AU);
    const clockMultiplier = hasOuterComet ? effectiveWarp * 185 : effectiveWarp * 0.4;
    this.simYears += dt * clockMultiplier;

    // 5. Advance Solar Flares & Telemetry Integrity
    if (this.screen === 'playing' && this.tutorialStep >= 1 && this.activeComets.length > 0) {
      this.flareCooldown -= dt;
      if (this.flareCooldown <= 0 && !this.hasUnshieldedFlare()) {
        this.flareCooldown = 34 + Math.random() * 14;
        this.triggerSolarFlare();
      }
    }

    if (this.shieldBoostTimer > 0) {
      this.shieldBoostTimer = Math.max(0, this.shieldBoostTimer - dt);
    }

    let flareDrain = 0;
    for (const flare of this.solarFlares) {
      flare.radiusAU += flare.speedAU * dt;
      flare.intensity = Math.max(0, 1 - flare.radiusAU / flare.maxRadiusAU);
      if (!flare.shielded) {
        flareDrain += 7.5 * dt;
      }
      if (flare.radiusAU >= flare.maxRadiusAU) {
        flare.active = false;
      }
    }
    this.solarFlares = this.solarFlares.filter((f) => f.active);

    if (flareDrain > 0) {
      this.signalIntegrity = Math.max(18, this.signalIntegrity - flareDrain);
    } else {
      this.signalIntegrity = Math.min(100, this.signalIntegrity + 4.5 * dt);
    }

    // 6. Advance Active Comets
    const jupiter = this.getJupiter();
    const jx = Math.cos(jupiter.angle) * jupiter.orbitAU;
    const jy = Math.sin(jupiter.angle) * jupiter.orbitAU;

    for (const comet of this.activeComets) {
      this.stepComet(comet, dt, effectiveWarp, jx, jy, jupiter.mu);
    }
    this.activeComets = this.activeComets.filter((c) => c.alive);
    if (this.selectedCometId && !this.activeComets.some((c) => c.id === this.selectedCometId)) {
      this.selectedCometId = this.activeComets[0]?.id ?? null;
    }
  }

  private stepComet(
    c: ActiveComet,
    realDt: number,
    warp: number,
    jx: number,
    jy: number,
    muJupiter: number
  ): void {
    const r = Math.hypot(c.x, c.y);
    c.rAU = r;

    if (r > INNER_PHYSICS_AU && !c.hasPassedPerihelion) {
      // Smoothly fast-forward outer Oort Cloud plunge along log-radial inward trajectory
      // At 100x: plunges from 50,000 AU to 24 AU in ~5.5 seconds; at 1000x: ~1.8 seconds
      const speedFactor = Math.pow(warp, 0.52) * 0.145;
      const radialShrink = Math.exp(-speedFactor * realDt);
      const nextR = Math.max(INNER_PHYSICS_AU * 0.96, r * radialShrink);
      const angle = Math.atan2(c.y, c.x);
      // Slight gentle spiral drift as it falls
      const nextAngle = angle + 0.04 * realDt * Math.min(warp / 50, 3);

      c.x = Math.cos(nextAngle) * nextR;
      c.y = Math.sin(nextAngle) * nextR;
      c.rAU = nextR;
      c.ageSimYears += realDt * warp * 220;

      // When transitioning into Inner System physics zone, initialize exact vis-viva velocity!
      if (nextR <= INNER_PHYSICS_AU) {
        const q = Math.max(0.42, Math.min(2.6, c.perihelionAU));
        const a = Math.max(nextR * 0.65, 380); // realistic highly elliptical inbound orbit
        const h = Math.sqrt(MU_SUN * 2 * q * (2 * a - q) / (2 * a));
        const vT = h / nextR;
        const v2 = Math.max(vT * vT + 0.25, MU_SUN * (2 / nextR - 1 / a));
        const vR = -Math.sqrt(v2 - vT * vT);
        const ux = Math.cos(nextAngle);
        const uy = Math.sin(nextAngle);
        const dir = c.colorHue % 2 > 1 ? 1 : -1;
        c.vx = ux * vR + -uy * dir * vT;
        c.vy = uy * vR + ux * dir * vT;
      }

      this.recordCometTrail(c);
      return;
    }

    // Exact sub-stepped Velocity Verlet under Sun + Jupiter gravity!
    // Scale inner-system time so 1x is majestic and 1000x is brisk yet crisp
    const innerWarp = warp <= 10 ? warp : 10 + Math.log10(warp / 10) * 14;
    const totalDtYr = realDt * innerWarp * 0.055;
    const subSteps = Math.max(4, Math.min(24, Math.ceil(totalDtYr / 0.008)));
    const h = totalDtYr / subSteps;

    for (let s = 0; s < subSteps; s++) {
      const accel1 = this.computeAccel(c.x, c.y, jx, jy, muJupiter);
      c.x += c.vx * h + 0.5 * accel1.ax * h * h;
      c.y += c.vy * h + 0.5 * accel1.ay * h * h;
      const accel2 = this.computeAccel(c.x, c.y, jx, jy, muJupiter);
      c.vx += 0.5 * (accel1.ax + accel2.ax) * h;
      c.vy += 0.5 * (accel1.ay + accel2.ay) * h;

      // Check close encounter with Jupiter
      const dJup = Math.hypot(c.x - jx, c.y - jy);
      if (dJup < 2.25 && c.jupiterInteraction === 'none' && this.screen === 'playing') {
        this.handleJupiterEncounter(c);
      }
    }

    c.ageSimYears += totalDtYr;
    const newR = Math.hypot(c.x, c.y);
    const prevR = c.rAU;
    c.rAU = newR;
    if (newR < c.minRecordedAU) {
      c.minRecordedAU = newR;
    }

    // Compute live Keplerian orbital elements
    this.updateKeplerElements(c);

    // Check Frost Line crossing -> ignite twin tails!
    if (newR <= FROST_LINE_AU && !c.hasCrossedFrostLine) {
      c.hasCrossedFrostLine = true;
      if (this.screen === 'playing') {
        this.score += 40;
        this.emit('sfx', 'frost_line');
        this.addLog(`${c.id} crossed the Frost Line (3.5 AU) — twin dust & ion tails ignited!`, 'gold');
        this.completeMission('twin_tails');
        this.triggerConcept('frost_line_tails');
      }
    }

    // Check Perihelion swing (radial velocity switches from negative to positive inside 3.2 AU)
    const radialVel = (c.x * c.vx + c.y * c.vy) / Math.max(0.05, newR);
    if (!c.hasPassedPerihelion && prevR < 3.2 && radialVel > 0) {
      c.hasPassedPerihelion = true;
      if (this.screen === 'playing') {
        this.score += 60;
        this.emit('sfx', 'perihelion');
        this.addLog(
          `${c.id} whipped past Perihelion at ${c.minRecordedAU.toFixed(2)} AU from the Sun!`,
          'gold'
        );
        this.completeMission('perihelion_swing');
      }
    }

    // Update tail activity state
    if (newR < 1.35) {
      c.tailState = 'Peak Perihelion';
      c.tailIntensity = 1.0;
    } else if (newR < FROST_LINE_AU) {
      c.tailState = 'Twin Tails';
      c.tailIntensity = Math.min(1, 0.35 + (FROST_LINE_AU - newR) / FROST_LINE_AU);
    } else if (newR < 6.0) {
      c.tailState = 'Sublimating';
      c.tailIntensity = Math.max(0.08, (6.0 - newR) / 6.0);
    } else {
      c.tailState = 'Dormant';
      c.tailIntensity = 0;
    }

    // Solar flare ion-tail buffeting
    let buffeted = false;
    for (const flare of this.solarFlares) {
      if (Math.abs(flare.radiusAU - newR) < 1.8) {
        c.ionBuffet = Math.min(1, c.ionBuffet + realDt * 4.5);
        buffeted = true;
      }
    }
    if (!buffeted) {
      c.ionBuffet = Math.max(0, c.ionBuffet - realDt * 1.4);
    }

    this.recordCometTrail(c);

    // Despawn very distant outbound comets if they escape way past the outer shell
    if (newR > 120000 || (c.hasPassedPerihelion && c.orbitClass === 'Hyperbolic Ejected' && newR > 36)) {
      c.alive = false;
    }
    // Prevent sun collision explosion
    if (newR < 0.16) {
      c.alive = false;
      if (this.screen === 'playing') {
        this.addLog(`${c.id} plunged into the Sun and vaporized!`, 'flare');
      }
    }
  }

  private computeAccel(
    x: number,
    y: number,
    jx: number,
    jy: number,
    muJupiter: number
  ): { ax: number; ay: number } {
    const r2 = x * x + y * y + 0.012;
    const invR3 = 1 / (r2 * Math.sqrt(r2));
    let ax = -MU_SUN * x * invR3;
    let ay = -MU_SUN * y * invR3;

    const dx = x - jx;
    const dy = y - jy;
    const d2 = dx * dx + dy * dy + 0.35; // gentle softening
    if (d2 < 20) {
      const invD3 = 1 / (d2 * Math.sqrt(d2));
      ax -= muJupiter * dx * invD3;
      ay -= muJupiter * dy * invD3;
    }
    return { ax, ay };
  }

  private handleJupiterEncounter(c: ActiveComet): void {
    this.updateKeplerElements(c);
    if (c.eccentricity >= 0.99) {
      c.jupiterInteraction = 'ejected';
      c.orbitClass = 'Hyperbolic Ejected';
      this.addLog(`Jupiter slingshot! ${c.id} accelerated onto a hyperbolic escape path!`, 'violet');
    } else {
      c.jupiterInteraction = 'captured';
      c.orbitClass = 'Jupiter-Captured';
      // Gently dampen energy slightly to showcase a clear shorter-period capture
      c.vx *= 0.88;
      c.vy *= 0.88;
      this.updateKeplerElements(c);
      this.addLog(
        `Jupiter gravity capture! ${c.id} pulled into a shorter-period orbit (e=${c.eccentricity.toFixed(2)}).`,
        'violet'
      );
    }
    this.score += 80;
    this.emit('sfx', 'jupiter_slingshot');
    this.completeMission('jupiter_gravity');
    this.triggerConcept('jupiter_slingshot');
  }

  private updateKeplerElements(c: ActiveComet): void {
    const r = Math.max(0.05, Math.hypot(c.x, c.y));
    const v2 = c.vx * c.vx + c.vy * c.vy;
    const energy = 0.5 * v2 - MU_SUN / r;
    const h = c.x * c.vy - c.y * c.vx;
    const eSq = Math.max(0, 1 + (2 * energy * h * h) / (MU_SUN * MU_SUN));
    const e = Math.sqrt(eSq);
    c.eccentricity = e;

    if (energy < -1e-4) {
      const a = -MU_SUN / (2 * energy);
      c.perihelionAU = Math.max(0.15, a * (1 - e));
      c.periodYears = Math.pow(Math.max(0.1, a), 1.5);
      if (c.periodYears < 45 && c.jupiterInteraction === 'captured') {
        c.orbitClass = 'Jupiter-Captured';
      } else if (c.jupiterInteraction !== 'ejected') {
        c.orbitClass = 'Long-Period';
      }
    } else {
      c.perihelionAU = Math.max(0.15, (h * h) / (MU_SUN * (1 + e)));
      c.periodYears = null;
      c.orbitClass = 'Hyperbolic Ejected';
    }
  }

  private recordCometTrail(c: ActiveComet): void {
    const last = c.trail[c.trail.length - 1];
    const dist = last ? Math.hypot(c.x - last.x, c.y - last.y) : 999;
    const minStep = c.rAU > 20 ? c.rAU * 0.04 : 0.09;
    if (dist >= minStep) {
      c.trail.push({ x: c.x, y: c.y });
      if (c.trail.length > 90) c.trail.shift();
    }

    if (c.tailIntensity > 0.05) {
      const lastD = c.dustTrail[c.dustTrail.length - 1];
      const dDist = lastD ? Math.hypot(c.x - lastD.x, c.y - lastD.y) : 999;
      if (dDist >= 0.045) {
        c.dustTrail.push({ x: c.x, y: c.y });
        if (c.dustTrail.length > 26) c.dustTrail.shift();
      }
    } else if (c.dustTrail.length > 0) {
      c.dustTrail.shift();
    }
  }
}
