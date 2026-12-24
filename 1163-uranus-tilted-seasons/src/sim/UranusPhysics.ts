import {
  ActiveTool,
  ConceptId,
  LaunchedProbe,
  MagSensor,
  MissionProgress,
  OrbitalTelemetry,
  ProbeType,
  SeasonPhaseId,
  TracedFieldArc
} from '../types';

export const ORBITAL_PERIOD_YEARS = 84;
export const AXIAL_TILT_DEG = 98;
export const MAG_TILT_DEG = 59;
export const MAG_OFFSET_RATIO = 0.33; // Off-center by ~1/3 planet radius

export interface SolarWindParticle {
  angle: number;
  dist: number;
  speed: number;
  alpha: number;
  size: number;
  deflected: boolean;
}

export class UranusSimulation {
  public orbitalYear = 0; // 0..84 (0 = North Pole Summer)
  public spinAngle = 0; // radians
  public paused = false;
  public speedMultiplier = 1; // 1, 5, 20
  public activeTool: ActiveTool = 'tracer';
  public ringScanner = false;

  public sensors: MagSensor[] = [];
  public tracedArcs: TracedFieldArc[] = [];
  public probes: LaunchedProbe[] = [];
  public windParticles: SolarWindParticle[] = [];

  public progress: MissionProgress = {
    score: 0,
    magMappedPct: 0,
    sensorsDeployed: 0,
    seasonsLogged: ['north_summer'],
    ringScannerUsed: false,
    probesUnlocked: {
      methane: false,
      solar: false,
      mantle: false
    },
    probesLaunched: {
      methane: false,
      solar: false,
      mantle: false
    },
    conceptsSeen: [],
    tutorialDone: false,
    missionCompleteShown: false
  };

  private nextId = 1;
  private onConceptTrigger?: (id: ConceptId) => void;
  private onToast?: (msg: string) => void;
  private onUnlock?: (probe: ProbeType) => void;
  private onScoreChange?: () => void;

  constructor(callbacks?: {
    onConceptTrigger?: (id: ConceptId) => void;
    onToast?: (msg: string) => void;
    onUnlock?: (probe: ProbeType) => void;
    onScoreChange?: () => void;
  }) {
    this.onConceptTrigger = callbacks?.onConceptTrigger;
    this.onToast = callbacks?.onToast;
    this.onUnlock = callbacks?.onUnlock;
    this.onScoreChange = callbacks?.onScoreChange;
    this.initSolarWind();
  }

  private initSolarWind(): void {
    this.windParticles = [];
    for (let i = 0; i < 64; i++) {
      this.windParticles.push({
        angle: (i / 64) * Math.PI * 2 + (i % 3) * 0.03,
        dist: 0.16 + ((i * 37) % 100) / 100 * 1.35,
        speed: 0.18 + (i % 5) * 0.025,
        alpha: 0.25 + (i % 4) * 0.12,
        size: 1.5 + (i % 3) * 0.7,
        deflected: false
      });
    }
  }

  public step(dtSeconds: number, allowOrbitAdvance = true): void {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.1);

    // Planet rotation (17.24 hr period visualized smoothly even at 1x)
    const spinSpeed = this.paused ? 0.35 : 0.9 + this.speedMultiplier * 0.14;
    this.spinAngle = (this.spinAngle + dt * spinSpeed) % (Math.PI * 2);

    // Advance orbital year when running
    if (!this.paused && allowOrbitAdvance) {
      // Base rate: 1x = 1.2 Earth years per second (full 84-yr orbit in 70s at 1x, 14s at 5x, 3.5s at 20x)
      const yearsPerSec = 1.2 * this.speedMultiplier;
      this.orbitalYear = (this.orbitalYear + dt * yearsPerSec) % ORBITAL_PERIOD_YEARS;
      this.checkSeasonalMilestone();
    }

    // Update solar wind particles
    for (const p of this.windParticles) {
      p.dist += dt * p.speed;
      if (p.dist > 1.52) {
        p.dist = 0.15;
        p.angle = (p.angle + 0.19) % (Math.PI * 2);
      }
    }

    // Pulse deployed magnetic sensors
    for (const s of this.sensors) {
      s.pulse = (s.pulse + dt * 1.9) % (Math.PI * 2);
    }

    // Advance launched probes
    for (const pr of this.probes) {
      if (pr.progress < 1) {
        pr.progress = Math.min(1, pr.progress + dt * 0.65);
        if (pr.progress >= 1 && !pr.completed) {
          pr.completed = true;
          this.progress.score += 150;
          this.onScoreChange?.();
          const conceptMap: Record<ProbeType, ConceptId> = {
            methane: 'probe_methane',
            solar: 'probe_solar',
            mantle: 'probe_mantle'
          };
          this.triggerConcept(conceptMap[pr.type]);
          this.checkUnlocks();
        }
      } else {
        pr.orbitAngle = (pr.orbitAngle + dt * (pr.type === 'methane' ? 1.15 : 0.72)) % (Math.PI * 2);
        pr.scanPulse = (pr.scanPulse + dt * 2.2) % (Math.PI * 2);
      }
    }
  }

  public setOrbitalYear(year: number): void {
    const wrapped = ((year % ORBITAL_PERIOD_YEARS) + ORBITAL_PERIOD_YEARS) % ORBITAL_PERIOD_YEARS;
    this.orbitalYear = wrapped;
    this.checkSeasonalMilestone();
  }

  public getTelemetry(): OrbitalTelemetry {
    const orbitalAngle = (this.orbitalYear / ORBITAL_PERIOD_YEARS) * Math.PI * 2;

    // Spin axis points in a fixed inertial direction (-1, 0) in the orbital plane
    // (representing the 98° sideways tilt: at angle=0, Uranus is at (+R, 0) so Sun is in (-1, 0) direction -> North Pole faces Sun!)
    const dirToSunX = -Math.cos(orbitalAngle);
    const dirToSunY = -Math.sin(orbitalAngle);

    // Inertial North Pole unit vector (slightly inclined 8° from pure 90° -> cos(8°) = 0.9903)
    const tiltFactor = Math.sin((AXIAL_TILT_DEG * Math.PI) / 180); // ~0.9903
    const subSolarCos = Math.max(-1, Math.min(1, -dirToSunX * -1 * tiltFactor));
    // Wait: dirToSunX = -cos(orbitalAngle). When orbitalAngle = 0, dirToSunX = -1.
    // Spin axis N = (-1, 0). Dot(N, dirToSun) = (-1)*(-cos(orbitalAngle)) = +cos(orbitalAngle).
    const northSunDot = Math.cos(orbitalAngle) * tiltFactor;

    const northIllum = Math.max(0, Math.min(1, northSunDot));
    const southIllum = Math.max(0, Math.min(1, -northSunDot));
    const eqIllum = Math.max(0.08, Math.sqrt(Math.max(0, 1 - northSunDot * northSunDot)));

    // Realistic Uranus cloud-top temperatures (-224°C deepest winter to -195°C sunlit summer)
    const northTemp = Math.round(-224 + northIllum * 28);
    const southTemp = Math.round(-224 + southIllum * 28);
    const eqTemp = Math.round(-220 + eqIllum * 16);

    const northState =
      northIllum > 0.65
        ? '42-Yr Continuous Sunlight'
        : northIllum > 0.2
          ? 'Low Sun / Long Twilight'
          : '42-Yr Pitch-Black Winter';

    const southState =
      southIllum > 0.65
        ? '42-Yr Continuous Sunlight'
        : southIllum > 0.2
          ? 'Low Sun / Long Twilight'
          : '42-Yr Pitch-Black Winter';

    const eqState =
      eqIllum > 0.72
        ? 'Direct 17-Hr Day/Night Cycle'
        : eqIllum > 0.38
          ? 'Angled Seasonal Sunlight'
          : 'Grazing Horizon Sun';

    let seasonId: SeasonPhaseId;
    let seasonName: string;
    if (this.orbitalYear < 10.5 || this.orbitalYear >= 73.5) {
      seasonId = 'north_summer';
      seasonName = 'North Pole Summer (Solstice)';
    } else if (this.orbitalYear < 31.5) {
      seasonId = 'spring_equinox';
      seasonName = 'Equinox (Equator Sunlit)';
    } else if (this.orbitalYear < 52.5) {
      seasonId = 'south_summer';
      seasonName = 'South Pole Summer (Solstice)';
    } else {
      seasonId = 'autumn_equinox';
      seasonName = 'Equinox (Equator Sunlit)';
    }

    // Keep unused variable warning away if dirToSunY is needed externally
    void dirToSunY;
    void subSolarCos;

    return {
      orbitalYear: this.orbitalYear,
      orbitalAngle,
      spinAngle: this.spinAngle,
      seasonId,
      seasonName,
      north: { illumination: northIllum, tempC: northTemp, stateLabel: northState },
      equator: { illumination: eqIllum, tempC: eqTemp, stateLabel: eqState },
      south: { illumination: southIllum, tempC: southTemp, stateLabel: southState }
    };
  }

  /**
   * Returns Uranus's 2D projected off-center magnetic dipole position and axis direction
   * in Uranus-local normalized radius units (planet radius = 1).
   */
  public getMagneticDipole(): {
    offsetX: number;
    offsetY: number;
    axisX: number;
    axisY: number;
    tumbleZ: number;
  } {
    // Spin axis is along -X (North) to +X (South).
    // Magnetic axis is tilted 59° from spin axis and rotates around it with spinAngle.
    const magTiltRad = (MAG_TILT_DEG * Math.PI) / 180;
    const axisX = -Math.cos(magTiltRad);
    const axisY = Math.sin(magTiltRad) * Math.cos(this.spinAngle);
    const tumbleZ = Math.sin(magTiltRad) * Math.sin(this.spinAngle);

    // Off-center shift (~0.33R along spin axis + slight rotational wobble)
    const offsetX = 0.24;
    const offsetY = MAG_OFFSET_RATIO * Math.sin(this.spinAngle + 0.6) * 0.72;

    return { offsetX, offsetY, axisX, axisY, tumbleZ };
  }

  public checkSeasonalMilestone(): void {
    const tel = this.getTelemetry();
    if (!this.progress.seasonsLogged.includes(tel.seasonId)) {
      this.progress.seasonsLogged.push(tel.seasonId);
      this.progress.score += 75;
      this.onScoreChange?.();
      this.onToast?.(`Season Logged: ${tel.seasonName} (+75 Data)`);

      if (tel.seasonId === 'south_summer' || this.progress.seasonsLogged.length >= 2) {
        this.triggerConcept('polar_seasons');
      }
      this.checkUnlocks();
    }
  }

  public recordFieldTrace(localDx: number, localDy: number, planetRadius: number): boolean {
    const dist = Math.hypot(localDx, localDy);
    const normDist = dist / Math.max(planetRadius, 1);
    if (normDist < 0.8 || normDist > 5.4) return false;

    const angle = Math.atan2(localDy, localDx);

    // Avoid spamming sensors right on top of an existing one
    const tooClose = this.sensors.some((s) => {
      const sx = Math.cos(s.localAngle) * s.localDist;
      const sy = Math.sin(s.localAngle) * s.localDist;
      const dx = Math.cos(angle) * normDist - sx;
      const dy = Math.sin(angle) * normDist - sy;
      return Math.hypot(dx, dy) < 0.72;
    });

    if (tooClose) return false;

    const clampedDist = Math.max(1.35, Math.min(3.6, normDist));
    this.sensors.push({
      id: this.nextId++,
      localAngle: angle,
      localDist: clampedDist,
      phaseOffset: this.spinAngle,
      pulse: 0
    });

    // Keep max 10 sensors cleanly spaced
    if (this.sensors.length > 10) {
      this.sensors.shift();
    }

    this.tracedArcs.push({
      id: this.nextId++,
      hemisphere: localDy >= 0 ? 1 : -1,
      shellRadius: Math.max(1.7, Math.min(3.8, clampedDist * 1.15)),
      azimuth: angle,
      strength: 1
    });
    if (this.tracedArcs.length > 14) {
      this.tracedArcs.shift();
    }

    this.progress.sensorsDeployed += 1;
    const prevPct = this.progress.magMappedPct;
    this.progress.magMappedPct = Math.min(100, this.progress.magMappedPct + 14);
    this.progress.score += 45;
    this.onScoreChange?.();

    if (prevPct === 0) {
      this.triggerConcept('corkscrew_field');
    } else if (prevPct < 50 && this.progress.magMappedPct >= 50) {
      this.triggerConcept('solar_wind');
    }

    this.checkUnlocks();
    return true;
  }

  public setRingScanner(enabled: boolean): void {
    this.ringScanner = enabled;
    if (enabled && !this.progress.ringScannerUsed) {
      this.progress.ringScannerUsed = true;
      this.progress.score += 60;
      this.onScoreChange?.();
      this.triggerConcept('dark_rings');
    }
  }

  public launchProbe(type: ProbeType, startX: number, startY: number): boolean {
    if (!this.progress.probesUnlocked[type]) {
      this.onToast?.('Complete mapping & seasonal goals to unlock this probe!');
      return false;
    }

    const alreadyLaunched = this.progress.probesLaunched[type];
    this.progress.probesLaunched[type] = true;

    const orbitRadiusMap: Record<ProbeType, number> = {
      methane: 1.32,
      solar: 2.35,
      mantle: 1.75
    };

    // Replace existing probe of same type if re-launched in sandbox
    this.probes = this.probes.filter((p) => p.type !== type);
    this.probes.push({
      id: this.nextId++,
      type,
      progress: 0,
      orbitAngle: Math.random() * Math.PI * 2,
      orbitRadius: orbitRadiusMap[type],
      startX,
      startY,
      scanPulse: 0,
      completed: alreadyLaunched
    });

    if (!alreadyLaunched) {
      this.progress.score += 100;
      this.onScoreChange?.();
    }

    this.checkUnlocks();
    return true;
  }

  public checkUnlocks(): void {
    // 1. Methane Cloud Probe: 35% magnetosphere mapped
    if (!this.progress.probesUnlocked.methane && this.progress.magMappedPct >= 35) {
      this.progress.probesUnlocked.methane = true;
      this.onUnlock?.('methane');
      this.onToast?.('Unlocked: Methane Cloud Probe!');
    }

    // 2. Solar Wind Analyzer: 60% mapped AND 2+ seasons logged
    if (
      !this.progress.probesUnlocked.solar &&
      this.progress.magMappedPct >= 60 &&
      this.progress.seasonsLogged.length >= 2
    ) {
      this.progress.probesUnlocked.solar = true;
      this.onUnlock?.('solar');
      this.onToast?.('Unlocked: Solar Wind Analyzer!');
    }

    // 3. Deep Ice-Mantle Scanner: both Methane & Solar probes launched
    if (
      !this.progress.probesUnlocked.mantle &&
      this.progress.probesLaunched.methane &&
      this.progress.probesLaunched.solar
    ) {
      this.progress.probesUnlocked.mantle = true;
      this.onUnlock?.('mantle');
      this.onToast?.('Unlocked: Deep Ice-Mantle Scanner!');
    }

    // Mission Complete celebration
    const allProbesDone =
      this.progress.probesLaunched.methane &&
      this.progress.probesLaunched.solar &&
      this.progress.probesLaunched.mantle;

    if (
      allProbesDone &&
      this.progress.magMappedPct >= 80 &&
      this.progress.seasonsLogged.length >= 3 &&
      !this.progress.missionCompleteShown
    ) {
      this.progress.missionCompleteShown = true;
      this.progress.score += 250;
      this.onScoreChange?.();
      this.triggerConcept('mission_complete');
    }
  }

  public getCurrentObjectiveText(): string {
    if (this.progress.magMappedPct < 35) {
      return `Trace Uranus's corkscrew magnetic field (${this.progress.magMappedPct}% / 35%)`;
    }
    if (!this.progress.probesLaunched.methane) {
      return 'Select Methane Probe & tap Uranus to launch!';
    }
    if (this.progress.seasonsLogged.length < 2) {
      return 'Scrub or jump to Equinox / S. Summer to log 2 seasons';
    }
    if (this.progress.magMappedPct < 60) {
      return `Map more magnetic field lines (${this.progress.magMappedPct}% / 60%)`;
    }
    if (!this.progress.probesLaunched.solar) {
      return 'Select Solar Analyzer & tap Uranus to launch!';
    }
    if (!this.progress.probesLaunched.mantle) {
      return 'Select Ice Scanner & tap Uranus to scan the interior!';
    }
    if (this.progress.seasonsLogged.length < 3 || this.progress.magMappedPct < 80) {
      return 'Observe all 3 seasonal phases & map 80% of the field!';
    }
    return 'Master Scientist! Explore freely or check the Field Guide.';
  }

  public triggerConcept(id: ConceptId): void {
    if (this.progress.conceptsSeen.includes(id)) return;
    this.progress.conceptsSeen.push(id);
    this.onConceptTrigger?.(id);
  }
}
