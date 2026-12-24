import EventEmitter from 'eventemitter3';
import { BADGE_DEFS, CONCEPT_POPUPS } from './data';
import type { SfxName } from './audio';
import type { CrisisEvent, MissionId, SimulationState } from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function angleDiff(a: number, b: number): number {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

export interface SimEvents {
  sfx: (name: SfxName) => void;
  toast: (msg: string) => void;
  concept: (conceptId: string) => void;
  crisisStarted: (crisis: CrisisEvent) => void;
  crisisEnded: (resolved: boolean) => void;
  badgeUnlocked: (badgeId: string) => void;
  ended: (victory: boolean, reason: string) => void;
}

export class GrandTourSimulation extends EventEmitter<SimEvents> {
  public state: SimulationState;
  private crisisCounter = 0;

  constructor(initialHighScore = 0, initialBadges: string[] = []) {
    super();
    this.state = this.createInitialState(initialHighScore, initialBadges);
  }

  public createInitialState(highScore: number, unlockedBadges: string[]): SimulationState {
    return {
      screen: 'title',
      paused: false,
      elapsed: 0,
      score: 0,
      highScore,
      dsnTotal: 3,
      dsnAssigned: { europa: 0, titan: 0, uranus: 0, voyager: 0 },
      europa: {
        science: 0,
        health: 100,
        rtg: 85,
        orbitAngle: 0,
        innerOrbit: true,
        plumeAngle: 1.15,
        radBeltAngle: 3.9,
        radSpikeActive: false,
        gravWindowAngle: 5.1,
        gravWindowActive: false,
        gravWindowTimer: 11,
        radarPulseTimer: 0,
        inPlume: false,
        inRadiation: false,
        complete: false
      },
      titan: {
        science: 0,
        health: 100,
        rtg: 90,
        x: 0.24,
        y: 0.62,
        targetSite: 0,
        flying: false,
        windAngle: 0.4,
        windStrength: 0.25,
        squallActive: false,
        sites: [
          { id: 0, name: 'Kraken Shore', nx: 0.24, ny: 0.62, sampled: 0 },
          { id: 1, name: 'Shangri-La Dunes', nx: 0.56, ny: 0.34, sampled: 0 },
          { id: 2, name: 'Selk Crater', nx: 0.78, ny: 0.68, sampled: 0 }
        ],
        complete: false
      },
      uranus: {
        science: 0,
        health: 100,
        rtg: 88,
        altitude: 100,
        entryAngle: 0.04,
        targetCorridorCenter: 0,
        chuteDeployed: false,
        chuteCooldown: 0,
        heatLevel: 0.2,
        packetPulseTimer: 0,
        complete: false
      },
      voyager: {
        science: 0,
        health: 100,
        rtg: 82,
        targetFreq: 0.55,
        dishFreq: 0.48,
        driftVel: 0.045,
        aligned: true,
        lockPulseTimer: 0,
        complete: false
      },
      activeCrisis: null,
      crisisCooldown: 26,
      gravAssistsHit: 0,
      crisesResolved: 0,
      unlockedBadges: [...unlockedBadges],
      seenConcepts: [],
      logMessage: 'Fleet standing by. Assign DSN dishes and begin Outer Solar System science!',
      failReason: '',
      tutorialActive: false,
      tutorialStep: 0
    };
  }

  public startNewRun(showTutorial: boolean): void {
    const prevHigh = Math.max(this.state.highScore, this.state.score);
    const prevBadges = [...this.state.unlockedBadges];
    this.state = this.createInitialState(prevHigh, prevBadges);
    this.state.screen = 'playing';
    this.state.tutorialActive = showTutorial;
    this.state.tutorialStep = 0;
    this.state.paused = false;
    // Start with 1 dish on Voyager so new players aren't immediately punished
    this.state.dsnAssigned.voyager = 1;
    this.state.logMessage = 'Grand Tour launched! 1 DSN dish linked to Voyager; 2 dishes free to assign.';
  }

  public getDsnUsed(): number {
    const a = this.state.dsnAssigned;
    return a.europa + a.titan + a.uranus + a.voyager;
  }

  public getDsnFree(): number {
    return Math.max(0, this.state.dsnTotal - this.getDsnUsed());
  }

  public getTourProgress(): number {
    const s = this.state;
    return Math.round((s.europa.science + s.titan.science + s.uranus.science + s.voyager.science) / 4);
  }

  public cycleDish(mission: MissionId): void {
    if (this.state.screen !== 'playing') return;
    const current = this.state.dsnAssigned[mission];
    const free = this.getDsnFree();
    if (current < 2 && free > 0) {
      this.state.dsnAssigned[mission] = current + 1;
      this.emit('sfx', 'dish');
      this.state.logMessage = `DSN Dish linked to ${mission.toUpperCase()} (${this.state.dsnAssigned[mission]} active).`;
    } else if (current > 0) {
      this.state.dsnAssigned[mission] = 0;
      this.emit('sfx', 'click');
      this.state.logMessage = `DSN Dishes released from ${mission.toUpperCase()} back to pool.`;
    } else {
      this.emit('sfx', 'error');
      this.emit('toast', 'All 3 DSN Dishes are in use! Click a linked console to release one.');
    }
  }

  public assignDish(mission: MissionId, delta: number): void {
    if (delta > 0 && this.getDsnFree() > 0 && this.state.dsnAssigned[mission] < 2) {
      this.state.dsnAssigned[mission] += 1;
      this.emit('sfx', 'dish');
    } else if (delta < 0 && this.state.dsnAssigned[mission] > 0) {
      this.state.dsnAssigned[mission] -= 1;
      this.emit('sfx', 'click');
    }
  }

  // --- Console 1: Europa Controls ---
  public europaToggleOrbit(): void {
    if (this.state.screen !== 'playing' || this.state.europa.complete) return;
    const eu = this.state.europa;
    if (eu.rtg < 6) {
      this.emit('sfx', 'error');
      this.emit('toast', 'Europa RTG low! Wait a moment to recharge.');
      return;
    }
    eu.innerOrbit = !eu.innerOrbit;
    eu.rtg = clamp(eu.rtg - 6, 0, 100);
    this.emit('sfx', 'click');
    this.state.logMessage = eu.innerOrbit
      ? 'Europa Clipper dropped to INNER ORBIT — ready for ice-plume radar scans!'
      : 'Europa Clipper climbed to OUTER ORBIT — shielded from Jupiter radiation.';
  }

  public europaPulseRadar(): void {
    if (this.state.screen !== 'playing' || this.state.europa.complete) return;
    const eu = this.state.europa;
    if (eu.rtg < 10) {
      this.emit('sfx', 'error');
      this.emit('toast', 'Europa RTG power too low for Radar Pulse!');
      return;
    }
    eu.rtg = clamp(eu.rtg - 10, 0, 100);
    eu.radarPulseTimer = 0.7;
    const dsnMult = 1 + this.state.dsnAssigned.europa * 0.65;
    if (eu.inPlume && eu.innerOrbit) {
      const gain = 18 * dsnMult;
      eu.science = clamp(eu.science + gain, 0, 100);
      this.state.score += Math.round(gain * 12);
      eu.plumeAngle = (eu.plumeAngle + 1.9 + Math.random() * 1.6) % (Math.PI * 2);
      this.emit('sfx', 'radar');
      this.state.logMessage = `ICE PLUME SAMPLED! +${Math.round(gain)}% Europa Science uploaded.`;
    } else {
      const gain = (eu.innerOrbit ? 5 : 2.5) * dsnMult;
      eu.science = clamp(eu.science + gain, 0, 100);
      this.state.score += Math.round(gain * 6);
      this.emit('sfx', 'click');
      this.state.logMessage = eu.innerOrbit
        ? 'Surface ice scanned. Wait until Clipper passes the glowing cyan plume for huge science!'
        : 'Distant scan from Outer Orbit. Drop to Inner Orbit to catch plumes.';
    }
    this.checkMilestones();
  }

  public europaGravAssist(): void {
    if (this.state.screen !== 'playing' || this.state.europa.complete) return;
    const eu = this.state.europa;
    const inZone = eu.gravWindowActive && angleDiff(eu.orbitAngle, eu.gravWindowAngle) < 0.75;
    if (inZone) {
      eu.gravWindowActive = false;
      eu.gravWindowTimer = 17;
      eu.rtg = clamp(eu.rtg + 38, 0, 100);
      eu.health = clamp(eu.health + 12, 0, 100);
      const gain = 16 * (1 + this.state.dsnAssigned.europa * 0.4);
      eu.science = clamp(eu.science + gain, 0, 100);
      this.state.score += 320;
      this.state.gravAssistsHit += 1;
      this.emit('sfx', 'grav');
      this.emit('toast', 'GRAVITY ASSIST NAILED! +38% RTG Power & Science Boost!');
      this.state.logMessage = 'Perfect Jupiter-Europa slingshot burn! Free velocity and RTG recharge!';
      if (this.state.gravAssistsHit >= 2) {
        this.unlockBadge('slingshot_nav');
      }
      this.checkMilestones();
    } else {
      this.emit('sfx', 'error');
      this.emit('toast', 'Wait until Clipper enters the glowing GOLD Gravity-Assist arc!');
    }
  }

  // --- Console 2: Titan Controls ---
  public titanSelectSite(siteIndex?: number): void {
    if (this.state.screen !== 'playing' || this.state.titan.complete) return;
    const ti = this.state.titan;
    if (ti.rtg < 14) {
      this.emit('sfx', 'error');
      this.emit('toast', 'Rotorcraft RTG battery low! Stay landed to recharge.');
      return;
    }
    if (typeof siteIndex === 'number' && siteIndex >= 0 && siteIndex < ti.sites.length) {
      ti.targetSite = siteIndex;
    } else {
      // Pick next incomplete site
      const next = ti.sites.findIndex((s, i) => i !== ti.targetSite && s.sampled < 100);
      ti.targetSite = next >= 0 ? next : (ti.targetSite + 1) % ti.sites.length;
    }
    ti.flying = true;
    this.emit('sfx', 'rotor');
    this.state.logMessage = `Titan Rotorcraft lifting off toward ${ti.sites[ti.targetSite].name}!`;
  }

  public titanLandOrSample(): void {
    if (this.state.screen !== 'playing' || this.state.titan.complete) return;
    const ti = this.state.titan;
    ti.flying = false;
    const site = ti.sites[ti.targetSite];
    const dist = Math.hypot(ti.x - site.nx, ti.y - site.ny);
    if (dist < 0.14) {
      const dsnMult = 1 + this.state.dsnAssigned.titan * 0.55;
      const gain = 14 * dsnMult;
      site.sampled = clamp(site.sampled + gain * 1.4, 0, 100);
      ti.science = clamp(ti.science + gain, 0, 100);
      ti.rtg = clamp(ti.rtg + 12, 0, 100);
      this.state.score += Math.round(gain * 11);
      this.emit('sfx', 'lock');
      this.state.logMessage = `Drilled methane-ice core at ${site.name}! +${Math.round(gain)}% Titan Science.`;
      this.checkMilestones();
    } else {
      this.emit('sfx', 'click');
      this.state.logMessage = 'Rotorcraft touched down safely to shelter from winds and recharge RTG.';
    }
  }

  // --- Console 3: Uranus Controls ---
  public uranusPitch(delta: number): void {
    if (this.state.screen !== 'playing' || this.state.uranus.complete) return;
    const ur = this.state.uranus;
    ur.entryAngle = clamp(ur.entryAngle + delta, -1, 1);
    ur.rtg = clamp(ur.rtg - 2.5, 0, 100);
    this.emit('sfx', 'click');
  }

  public uranusDeployChuteOrBeam(): void {
    if (this.state.screen !== 'playing' || this.state.uranus.complete) return;
    const ur = this.state.uranus;
    if (ur.chuteCooldown > 0) {
      this.emit('sfx', 'error');
      return;
    }
    if (ur.rtg < 10) {
      this.emit('sfx', 'error');
      this.emit('toast', 'Uranus RTG capacitor charging — wait 1 second.');
      return;
    }
    ur.rtg = clamp(ur.rtg - 10, 0, 100);
    ur.chuteDeployed = true;
    ur.chuteCooldown = 1.6;
    ur.packetPulseTimer = 0.85;
    const inCorridor = Math.abs(ur.entryAngle - ur.targetCorridorCenter) < 0.34;
    const dsnMult = 1 + this.state.dsnAssigned.uranus * 0.65;
    const gain = (inCorridor ? 16 : 7) * dsnMult;
    ur.science = clamp(ur.science + gain, 0, 100);
    ur.health = clamp(ur.health + (inCorridor ? 7 : 0), 0, 100);
    this.state.score += Math.round(gain * 12);
    this.emit('sfx', 'chute');
    this.state.logMessage = inCorridor
      ? `Chute stabilized! Beamed +${Math.round(gain)}% Uranus cloud chemistry to Earth!`
      : `Packet transmitted (+${Math.round(gain)}%). Pitch into the green corridor for full signal!`;
    this.checkMilestones();
  }

  // --- Console 4: Voyager Controls ---
  public voyagerTune(delta: number): void {
    if (this.state.screen !== 'playing' || this.state.voyager.complete) return;
    const vo = this.state.voyager;
    vo.dishFreq = clamp(vo.dishFreq + delta, 0.08, 0.92);
    this.emit('sfx', 'click');
  }

  public voyagerSetFreq(freq: number): void {
    if (this.state.screen !== 'playing' || this.state.voyager.complete) return;
    this.state.voyager.dishFreq = clamp(freq, 0.08, 0.92);
  }

  public voyagerLockPing(): void {
    if (this.state.screen !== 'playing' || this.state.voyager.complete) return;
    const vo = this.state.voyager;
    const diff = Math.abs(vo.dishFreq - vo.targetFreq);
    const dishes = this.state.dsnAssigned.voyager;
    if (diff < 0.12) {
      const mult = dishes === 0 ? 0.65 : 1 + dishes * 0.8;
      const gain = 14 * mult;
      vo.science = clamp(vo.science + gain, 0, 100);
      vo.health = clamp(vo.health + (dishes > 0 ? 18 : 8), 0, 100);
      vo.rtg = clamp(vo.rtg - 6, 0, 100);
      vo.lockPulseTimer = 0.8;
      this.state.score += Math.round(gain * 13);
      this.emit('sfx', 'lock');
      this.state.logMessage =
        dishes > 0
          ? `INTERSTELLAR WHISPER LOCKED! +${Math.round(gain)}% Voyager Heliopause data!`
          : `Faint whisper caught (+${Math.round(gain)}%). Assign a DSN Dish to Console 4 for stronger lock!`;
      this.checkMilestones();
    } else {
      this.emit('sfx', 'error');
      this.emit('toast', 'Use TUNE - / TUNE + to line up the cyan wave with Voyager’s gold wave!');
    }
  }

  // --- Crisis Mini-Game ---
  public clickCrisisNode(index: number): void {
    const crisis = this.state.activeCrisis;
    if (!crisis || crisis.resolved) return;
    const node = crisis.nodes[index];
    if (!node || node.cleared) return;
    node.cleared = true;
    this.emit('sfx', 'dish');

    if (crisis.nodes.every((n) => n.cleared)) {
      crisis.resolved = true;
      this.state.crisesResolved += 1;
      this.state.score += 350;
      // Reward fleet health & RTG
      (['europa', 'titan', 'uranus', 'voyager'] as MissionId[]).forEach((m) => {
        this.state[m].health = clamp(this.state[m].health + 10, 0, 100);
        this.state[m].rtg = clamp(this.state[m].rtg + 12, 0, 100);
      });
      this.state.europa.radSpikeActive = false;
      this.state.titan.squallActive = false;
      this.state.activeCrisis = null;
      this.state.crisisCooldown = 32;
      this.emit('sfx', 'badge');
      this.emit('toast', 'CRISIS RESOLVED! +350 Score & Fleet Stabilized!');
      this.state.logMessage = `Emergency Scramble cleared! All outer-system spacecraft nominal.`;
      this.emit('crisisEnded', true);
      if (this.state.crisesResolved >= 2) {
        this.unlockBadge('storm_commander');
      }
    }
  }

  private triggerConceptOnce(conceptId: string): void {
    if (this.state.tutorialActive) return;
    if (!CONCEPT_POPUPS[conceptId]) return;
    if (this.state.seenConcepts.includes(conceptId)) return;
    this.state.seenConcepts.push(conceptId);
    this.state.paused = true;
    this.emit('concept', conceptId);
  }

  private unlockBadge(badgeId: string): void {
    if (this.state.unlockedBadges.includes(badgeId)) return;
    this.state.unlockedBadges.push(badgeId);
    const def = BADGE_DEFS.find((b) => b.id === badgeId);
    this.emit('sfx', 'badge');
    if (def) {
      this.emit('toast', `BADGE UNLOCKED: ${def.icon} ${def.name}!`);
    }
    this.emit('badgeUnlocked', badgeId);
  }

  private checkMilestones(): void {
    const s = this.state;
    const checks: [MissionId, string][] = [
      ['europa', 'europa_complete'],
      ['titan', 'titan_complete'],
      ['uranus', 'uranus_complete'],
      ['voyager', 'voyager_complete']
    ];
    for (const [m, badgeId] of checks) {
      if (!s[m].complete && s[m].science >= 100) {
        s[m].complete = true;
        s[m].science = 100;
        s[m].health = Math.max(s[m].health, 80);
        // Auto-release DSN dishes from completed missions!
        if (s.dsnAssigned[m] > 0) {
          s.dsnAssigned[m] = 0;
        }
        s.score += 500;
        this.unlockBadge(badgeId);
        s.logMessage = `${m.toUpperCase()} MISSION COMPLETE! DSN dishes freed for remaining voyages!`;
      }
    }

    if (s.europa.complete && s.titan.complete && s.uranus.complete && s.voyager.complete) {
      s.screen = 'victory';
      s.score += 1000;
      s.highScore = Math.max(s.highScore, s.score);
      this.emit('sfx', 'victory');
      this.emit('ended', true, 'All four Outer Solar System flagship missions achieved 100% science!');
    }
  }

  private spawnCrisis(): void {
    const types: CrisisEvent['type'][] = ['solar_storm', 'rad_spike', 'methane_squall', 'signal_fade'];
    const pick = types[this.crisisCounter % types.length];
    this.crisisCounter += 1;

    let crisis: CrisisEvent;
    if (pick === 'solar_storm') {
      crisis = {
        id: `crisis_${this.crisisCounter}`,
        type: 'solar_storm',
        eyebrow: 'EMERGENCY SCRAMBLE • SOLAR STORM',
        title: 'Coronal Mass Ejection Reroute!',
        description:
          'A fast wave of charged solar particles is sweeping past Jupiter and Saturn! Tap all 3 magnetic-shield relay nodes below before the timer runs out to protect fleet electronics.',
        realWorld:
          'Space weather forecasters watch the Sun constantly so NASA can place deep-space probes into Safe Mode before a solar storm hits.',
        mission: 'all',
        timeLeft: 14,
        duration: 14,
        nodes: [
          { label: 'SHIELD BUS A', cleared: false },
          { label: 'REROUTE RTG', cleared: false },
          { label: 'SAFE ANTENNA', cleared: false }
        ],
        resolved: false
      };
    } else if (pick === 'rad_spike') {
      this.state.europa.radSpikeActive = true;
      crisis = {
        id: `crisis_${this.crisisCounter}`,
        type: 'rad_spike',
        eyebrow: 'EMERGENCY SCRAMBLE • JUPITER',
        title: 'Europa Radiation Belt Surge!',
        description:
          'Jupiter’s magnetic field just surged around Europa! Activate the 3 radiation-vault safeguards below to keep Clipper’s ice-radar computer safe.',
        realWorld:
          'Jupiter’s magnetosphere is the largest structure in the solar system—if you could see it from Earth, it would look bigger than the full Moon!',
        mission: 'europa',
        timeLeft: 13,
        duration: 13,
        nodes: [
          { label: 'VAULT SEAL', cleared: false },
          { label: 'DUMP CHARGE', cleared: false },
          { label: 'TRIM ORBIT', cleared: false }
        ],
        resolved: false
      };
    } else if (pick === 'methane_squall') {
      this.state.titan.squallActive = true;
      crisis = {
        id: `crisis_${this.crisisCounter}`,
        type: 'methane_squall',
        eyebrow: 'EMERGENCY SCRAMBLE • TITAN',
        title: 'Kraken Mare Methane Squall!',
        description:
          'Sudden dense methane gusts are buffeting the Titan Rotorcraft! Engage all 3 rotor stabilization relays below to steady the drone.',
        realWorld:
          'Titan’s thick haze hides seasonal storms that can drop liquid methane rain and carve canyons into water-ice bedrock.',
        mission: 'titan',
        timeLeft: 13,
        duration: 13,
        nodes: [
          { label: 'GYRO LOCK', cleared: false },
          { label: 'ROTOR TRIM', cleared: false },
          { label: 'DUNE SHELTER', cleared: false }
        ],
        resolved: false
      };
    } else {
      crisis = {
        id: `crisis_${this.crisisCounter}`,
        type: 'signal_fade',
        eyebrow: 'EMERGENCY SCRAMBLE • HELIOPAUSE',
        title: 'Interstellar Plasma Signal Fade!',
        description:
          'A pocket of dense interstellar plasma is scattering Voyager’s faint whisper! Boost all 3 Deep Space Network receiver amplifiers below to restore lock.',
        realWorld:
          'When Voyager’s radio waves pass through interstellar plasma, scientists actually measure the distortion to calculate how dense space is between stars!',
        mission: 'voyager',
        timeLeft: 13,
        duration: 13,
        nodes: [
          { label: 'GOLDSTONE AMP', cleared: false },
          { label: 'MADRID ARRAY', cleared: false },
          { label: 'CANBERRA LOCK', cleared: false }
        ],
        resolved: false
      };
    }

    this.state.activeCrisis = crisis;
    this.emit('sfx', 'alarm');
    this.state.logMessage = `ALERT: ${crisis.title} Click the red banner to respond!`;
    this.emit('crisisStarted', crisis);
  }

  public step(dt: number): void {
    const s = this.state;
    if (s.screen !== 'playing' || s.paused) return;

    const clampedDt = Math.min(dt, 0.1);
    s.elapsed += clampedDt;

    // 1. Update Europa (Console 1)
    const eu = s.europa;
    if (!eu.complete) {
      const orbitSpeed = eu.innerOrbit ? 0.92 : 0.48;
      eu.orbitAngle = (eu.orbitAngle + orbitSpeed * clampedDt) % (Math.PI * 2);
      eu.radBeltAngle = (eu.radBeltAngle + 0.34 * clampedDt) % (Math.PI * 2);
      eu.radarPulseTimer = Math.max(0, eu.radarPulseTimer - clampedDt);

      eu.inPlume = eu.innerOrbit && angleDiff(eu.orbitAngle, eu.plumeAngle) < 0.48;
      eu.inRadiation = eu.innerOrbit && angleDiff(eu.orbitAngle, eu.radBeltAngle) < (eu.radSpikeActive ? 0.85 : 0.58);

      // RTG steady trickle recharge
      eu.rtg = clamp(eu.rtg + (eu.innerOrbit ? 5.2 : 8.0) * clampedDt, 0, 100);

      // Passive science trickle when DSN linked
      if (s.dsnAssigned.europa > 0) {
        eu.science = clamp(eu.science + (1.1 + s.dsnAssigned.europa * 0.9) * clampedDt, 0, 100);
      }

      if (eu.inRadiation) {
        const dmg = eu.radSpikeActive ? 6.5 : 3.2;
        eu.health = clamp(eu.health - dmg * clampedDt, 0, 100);
        if (s.elapsed > 14 && !s.seenConcepts.includes('radiation_belt')) {
          this.triggerConceptOnce('radiation_belt');
        }
      } else {
        eu.health = clamp(eu.health + 1.2 * clampedDt, 0, 100);
      }

      // Gravity Assist Window cycle
      eu.gravWindowTimer -= clampedDt;
      if (eu.gravWindowTimer <= 0) {
        eu.gravWindowActive = !eu.gravWindowActive;
        eu.gravWindowTimer = eu.gravWindowActive ? 9.5 : 14;
        if (eu.gravWindowActive) {
          eu.gravWindowAngle = (eu.orbitAngle + 1.45) % (Math.PI * 2);
          this.state.logMessage = 'GOLDEN GRAVITY-ASSIST WINDOW open at Europa! Hit GRAV ASSIST inside the gold arc!';
          this.triggerConceptOnce('grav_assist');
        }
      }
    }

    // 2. Update Titan (Console 2)
    const ti = s.titan;
    if (!ti.complete) {
      ti.windAngle = (ti.windAngle + 0.18 * clampedDt) % (Math.PI * 2);
      ti.windStrength = ti.squallActive
        ? 0.92
        : 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(s.elapsed * 0.45));

      if (ti.windStrength > 0.58 && s.elapsed > 20 && !s.seenConcepts.includes('titan_squall')) {
        this.triggerConceptOnce('titan_squall');
      }

      const target = ti.sites[ti.targetSite];
      if (ti.flying) {
        const dx = target.nx - ti.x;
        const dy = target.ny - ti.y;
        const dist = Math.hypot(dx, dy);
        const speed = 0.24 * (1 - ti.windStrength * 0.28);
        if (dist < 0.025) {
          ti.x = target.nx;
          ti.y = target.ny;
          ti.flying = false;
          this.state.logMessage = `Titan Rotorcraft arrived at ${target.name}! Click LAND / SAMPLE to drill!`;
        } else {
          ti.x += (dx / dist) * speed * clampedDt;
          ti.y += (dy / dist) * speed * clampedDt;
        }
        const drain = 7.5 + ti.windStrength * 7.5;
        ti.rtg = clamp(ti.rtg - drain * clampedDt, 0, 100);
        if (ti.windStrength > 0.72) {
          ti.health = clamp(ti.health - 3.6 * clampedDt, 0, 100);
        }
        if (ti.rtg <= 2) {
          ti.flying = false;
          ti.health = clamp(ti.health - 5, 0, 100);
          this.state.logMessage = 'Titan Rotorcraft auto-landed on low RTG battery to recharge!';
        }
      } else {
        // Landed: steady nuclear RTG recharge & passive sampling if at a site
        ti.rtg = clamp(ti.rtg + 12.5 * clampedDt, 0, 100);
        ti.health = clamp(ti.health + 1.8 * clampedDt, 0, 100);
        const dist = Math.hypot(ti.x - target.nx, ti.y - target.ny);
        if (dist < 0.12 && target.sampled < 100) {
          const dsnMult = 1 + s.dsnAssigned.titan * 0.8;
          const passive = 2.0 * dsnMult * clampedDt;
          target.sampled = clamp(target.sampled + passive * 1.4, 0, 100);
          ti.science = clamp(ti.science + passive, 0, 100);
        }
      }
    }

    // 3. Update Uranus (Console 3)
    const ur = s.uranus;
    if (!ur.complete) {
      ur.chuteCooldown = Math.max(0, ur.chuteCooldown - clampedDt);
      ur.packetPulseTimer = Math.max(0, ur.packetPulseTimer - clampedDt);
      ur.rtg = clamp(ur.rtg + 7.5 * clampedDt, 0, 100);

      // Gentle atmospheric turbulence drifts entry angle slowly
      ur.targetCorridorCenter = 0.25 * Math.sin(s.elapsed * 0.32);
      const windPush = 0.16 * Math.sin(s.elapsed * 0.75 + 1.2);
      ur.entryAngle = clamp(ur.entryAngle + windPush * clampedDt, -1, 1);

      const err = Math.abs(ur.entryAngle - ur.targetCorridorCenter);
      const inCorridor = err < 0.34;

      if (inCorridor) {
        ur.heatLevel = clamp(ur.heatLevel - 0.35 * clampedDt, 0.12, 1);
        ur.health = clamp(ur.health + 1.0 * clampedDt, 0, 100);
        const dsnMult = 1 + s.dsnAssigned.uranus * 0.85;
        ur.science = clamp(ur.science + 1.8 * dsnMult * clampedDt, 0, 100);
      } else {
        ur.heatLevel = clamp(ur.heatLevel + 0.45 * clampedDt, 0.12, 1);
        ur.health = clamp(ur.health - (3.0 + err * 3.8) * clampedDt, 0, 100);
      }

      // Altitude descends smoothly and loops through cloud layers
      const fallRate = ur.chuteDeployed ? 2.8 : 5.2;
      ur.altitude -= fallRate * clampedDt;
      if (ur.altitude < 68 && !s.seenConcepts.includes('uranus_chute') && s.elapsed > 8) {
        this.triggerConceptOnce('uranus_chute');
      }
      if (ur.altitude < 12) {
        ur.altitude = 92;
        ur.chuteDeployed = false;
      }
    }

    // 4. Update Voyager (Console 4)
    const vo = s.voyager;
    if (!vo.complete) {
      vo.lockPulseTimer = Math.max(0, vo.lockPulseTimer - clampedDt);
      vo.rtg = clamp(vo.rtg + 5.5 * clampedDt, 0, 100);

      // Slowly drift interstellar target frequency
      vo.targetFreq += vo.driftVel * clampedDt;
      if (vo.targetFreq > 0.86 || vo.targetFreq < 0.14) {
        vo.driftVel = -vo.driftVel;
        vo.targetFreq = clamp(vo.targetFreq, 0.14, 0.86);
      }

      const diff = Math.abs(vo.dishFreq - vo.targetFreq);
      vo.aligned = diff < 0.12;
      const dishes = s.dsnAssigned.voyager;

      if (vo.aligned && dishes > 0) {
        const gain = (2.1 + dishes * 1.4) * clampedDt;
        vo.science = clamp(vo.science + gain, 0, 100);
        vo.health = clamp(vo.health + 2.8 * clampedDt, 0, 100);
      } else if (vo.aligned && dishes === 0) {
        vo.science = clamp(vo.science + 0.65 * clampedDt, 0, 100);
        vo.health = clamp(vo.health - 1.2 * clampedDt, 0, 100);
      } else {
        const decay = dishes > 0 ? 1.5 : 3.1;
        vo.health = clamp(vo.health - decay * clampedDt, 0, 100);
      }
    }

    // 5. Update Active Crisis or Cooldown
    if (s.activeCrisis && !s.activeCrisis.resolved) {
      s.activeCrisis.timeLeft -= clampedDt;
      if (s.activeCrisis.timeLeft <= 0) {
        const failed = s.activeCrisis;
        s.activeCrisis = null;
        s.crisisCooldown = 28;
        s.europa.radSpikeActive = false;
        s.titan.squallActive = false;
        // Apply crisis penalty
        if (failed.mission === 'all') {
          (['europa', 'titan', 'uranus', 'voyager'] as MissionId[]).forEach((m) => {
            if (!s[m].complete) s[m].health = clamp(s[m].health - 14, 0, 100);
          });
        } else if (!s[failed.mission].complete) {
          s[failed.mission].health = clamp(s[failed.mission].health - 20, 0, 100);
        }
        this.emit('sfx', 'error');
        this.emit('toast', `${failed.title} hit the fleet! Check probe health!`);
        this.emit('crisisEnded', false);
      }
    } else {
      s.crisisCooldown -= clampedDt;
      if (s.crisisCooldown <= 0) {
        this.spawnCrisis();
      }
    }

    // 6. Check Milestones & Failure
    this.checkMilestones();
    if (s.screen !== 'playing') return;

    const probes: [MissionId, string][] = [
      ['europa', 'Europa Clipper electronics were overwhelmed by Jupiter’s radiation belts.'],
      ['titan', 'Titan Rotorcraft lost structural integrity in a methane squall.'],
      ['uranus', 'Uranus Entry Probe heat shield burned through outside the green entry corridor.'],
      ['voyager', 'Voyager’s faint interstellar signal was lost beyond the Heliopause.']
    ];

    for (const [m, reason] of probes) {
      if (!s[m].complete && s[m].health <= 0) {
        s.screen = 'gameover';
        s.failReason = reason;
        s.highScore = Math.max(s.highScore, s.score);
        this.emit('sfx', 'error');
        this.emit('ended', false, reason);
        break;
      }
    }
  }
}
