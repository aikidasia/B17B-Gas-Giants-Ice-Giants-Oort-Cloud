import { BADGE_DEFS, CONCEPT_POPUPS, GLOSSARY_TERMS, TUTORIAL_STEPS } from './data';
import type { CommandAudio } from './audio';
import type { GrandTourSimulation } from './simulation';
import type { CrisisEvent, MissionId, ViewportRect } from './types';

export class CommandDeckUI {
  private sim: GrandTourSimulation;
  private audio: CommandAudio;
  private onSaveRequest: () => void;

  private activeMobileMission: MissionId = 'europa';
  private toastTimer: number | null = null;
  private modalMode: 'none' | 'tutorial' | 'concept' | 'glossary' | 'crisis' | 'end' = 'none';

  // Cached DOM references
  private vpElements: Record<MissionId, HTMLElement>;
  private cardElements: Record<MissionId, HTMLElement>;

  constructor(sim: GrandTourSimulation, audio: CommandAudio, onSaveRequest: () => void) {
    this.sim = sim;
    this.audio = audio;
    this.onSaveRequest = onSaveRequest;

    this.vpElements = {
      europa: document.getElementById('vp-europa')!,
      titan: document.getElementById('vp-titan')!,
      uranus: document.getElementById('vp-uranus')!,
      voyager: document.getElementById('vp-voyager')!
    };

    this.cardElements = {
      europa: document.getElementById('card-europa')!,
      titan: document.getElementById('card-titan')!,
      uranus: document.getElementById('card-uranus')!,
      voyager: document.getElementById('card-voyager')!
    };

    this.buildStaticStrips();
    this.bindControls();
    this.bindSimEvents();
  }

  public getViewportRects(): Record<MissionId, ViewportRect> {
    const out = {} as Record<MissionId, ViewportRect>;
    (['europa', 'titan', 'uranus', 'voyager'] as MissionId[]).forEach((m) => {
      const el = this.vpElements[m];
      const r = el.getBoundingClientRect();
      out[m] = {
        x: r.left,
        y: r.top,
        w: r.width,
        h: r.height,
        visible: r.width > 10 && r.height > 10
      };
    });
    return out;
  }

  private buildStaticStrips(): void {
    const glossStrip = document.getElementById('glossary-strip')!;
    glossStrip.innerHTML = '';
    for (const term of GLOSSARY_TERMS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'glossary-chip';
      btn.textContent = term.shortLabel;
      btn.title = term.definition;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('click');
        this.openGlossary(term.id);
      });
      glossStrip.appendChild(btn);
    }

    const badgeStrip = document.getElementById('badges-strip')!;
    badgeStrip.innerHTML = '';
    for (const b of BADGE_DEFS) {
      const pip = document.createElement('div');
      pip.className = 'badge-pip';
      pip.id = `badge-pip-${b.id}`;
      pip.textContent = b.icon;
      pip.title = `${b.name}: ${b.description}`;
      pip.addEventListener('click', () => {
        this.showToast(`${b.icon} ${b.name} — ${b.description}`);
      });
      badgeStrip.appendChild(pip);
    }
  }

  private bindControls(): void {
    // Title CTA (button and tap-anywhere on title overlay)
    const startBtn = document.getElementById('btn-start-mission')!;
    startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.startMissionFlow(false);
    });
    document.getElementById('title-overlay')!.addEventListener('click', () => {
      if (this.sim.state.screen === 'title') {
        this.startMissionFlow(false);
      }
    });

    // Top bar actions
    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.openGlossary();
    });

    document.getElementById('btn-tutorial')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.sim.state.tutorialActive = true;
      this.sim.state.tutorialStep = 0;
      this.sim.state.paused = true;
      this.renderTutorialModal();
    });

    document.getElementById('btn-pause')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      if (this.sim.state.screen !== 'playing' || this.modalMode !== 'none') return;
      this.sim.state.paused = !this.sim.state.paused;
      this.audio.playSfx('click');
      this.sync();
    });

    document.getElementById('btn-mute')!.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      document.getElementById('btn-mute')!.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    });

    // Mobile portrait switcher tabs
    document.querySelectorAll<HTMLButtonElement>('#mobile-tabs .mobile-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        const mission = btn.dataset.mission as MissionId;
        this.setMobileMission(mission);
        this.audio.playSfx('click');
      });
    });

    // DSN Dish buttons
    (['europa', 'titan', 'uranus', 'voyager'] as MissionId[]).forEach((m) => {
      document.getElementById(`dsn-btn-${m}`)!.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.sim.cycleDish(m);
        this.sync();
      });
    });

    // Console 1: Europa
    document.getElementById('act-europa-orbit')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.europaToggleOrbit();
    });
    document.getElementById('act-europa-radar')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.europaPulseRadar();
    });
    document.getElementById('act-europa-grav')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.europaGravAssist();
    });
    this.vpElements.europa.addEventListener('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.sim.state.europa.gravWindowActive) {
        this.sim.europaGravAssist();
      } else {
        this.sim.europaPulseRadar();
      }
    });

    // Console 2: Titan
    document.getElementById('act-titan-next')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.titanSelectSite();
    });
    document.getElementById('act-titan-land')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.titanLandOrSample();
    });
    this.vpElements.titan.addEventListener('pointerdown', (e) => {
      this.audio.unlockAndStartBgm();
      const rect = this.vpElements.titan.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
      // Find closest site
      let bestIdx = 0;
      let bestDist = Infinity;
      this.sim.state.titan.sites.forEach((s, idx) => {
        const d = Math.hypot(s.nx - nx, s.ny - ny);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      this.sim.titanSelectSite(bestIdx);
    });

    // Console 3: Uranus
    document.getElementById('act-uranus-up')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.uranusPitch(-0.18);
    });
    document.getElementById('act-uranus-dn')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.uranusPitch(0.18);
    });
    document.getElementById('act-uranus-chute')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.uranusDeployChuteOrBeam();
    });
    this.vpElements.uranus.addEventListener('pointerdown', (e) => {
      this.audio.unlockAndStartBgm();
      const rect = this.vpElements.uranus.getBoundingClientRect();
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
      if (ny < 0.45) this.sim.uranusPitch(-0.18);
      else if (ny > 0.55) this.sim.uranusPitch(0.18);
      else this.sim.uranusDeployChuteOrBeam();
    });

    // Console 4: Voyager
    document.getElementById('act-voyager-left')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.voyagerTune(-0.07);
    });
    document.getElementById('act-voyager-right')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.voyagerTune(0.07);
    });
    document.getElementById('act-voyager-lock')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.voyagerLockPing();
    });
    this.vpElements.voyager.addEventListener('pointerdown', (e) => {
      this.audio.unlockAndStartBgm();
      const rect = this.vpElements.voyager.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      this.sim.voyagerSetFreq(nx);
      if (this.sim.state.voyager.aligned) {
        this.sim.voyagerLockPing();
      }
    });

    // Crisis Banner Click
    document.getElementById('crisis-banner')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      if (this.sim.state.activeCrisis) {
        this.openCrisisModal(this.sim.state.activeCrisis);
      }
    });

    // Keyboard shortcuts for desktop commanders
    window.addEventListener('keydown', (e) => {
      if (this.sim.state.screen !== 'playing' || this.modalMode !== 'none') return;
      const k = e.key.toLowerCase();
      if (k === '1') this.sim.cycleDish('europa');
      else if (k === '2') this.sim.cycleDish('titan');
      else if (k === '3') this.sim.cycleDish('uranus');
      else if (k === '4') this.sim.cycleDish('voyager');
      else if (k === 'q') this.sim.europaPulseRadar();
      else if (k === 'a') this.sim.europaToggleOrbit();
      else if (k === 'g') this.sim.europaGravAssist();
      else if (k === 'w') this.sim.titanSelectSite();
      else if (k === 's') this.sim.titanLandOrSample();
      else if (k === 'e' || k === 'arrowup') this.sim.uranusPitch(-0.16);
      else if (k === 'r' || k === 'arrowdown') this.sim.uranusPitch(0.16);
      else if (k === ' ') {
        e.preventDefault();
        this.sim.uranusDeployChuteOrBeam();
      } else if (k === 'arrowleft') this.sim.voyagerTune(-0.06);
      else if (k === 'arrowright') this.sim.voyagerTune(0.06);
      else if (k === 'enter') this.sim.voyagerLockPing();
    });
  }

  private bindSimEvents(): void {
    this.sim.on('sfx', (name) => this.audio.playSfx(name));
    this.sim.on('toast', (msg) => this.showToast(msg));
    this.sim.on('concept', (id) => this.openConceptModal(id));
    this.sim.on('crisisStarted', (crisis) => {
      const banner = document.getElementById('crisis-banner')!;
      document.getElementById('crisis-banner-title')!.textContent = crisis.title;
      banner.classList.add('show');
    });
    this.sim.on('crisisEnded', () => {
      document.getElementById('crisis-banner')!.classList.remove('show');
      if (this.modalMode === 'crisis') {
        this.closeModal();
      }
    });
    this.sim.on('badgeUnlocked', () => {
      this.onSaveRequest();
      this.sync();
    });
    this.sim.on('ended', (victory, reason) => {
      this.onSaveRequest();
      this.openEndModal(victory, reason);
    });
  }

  public startMissionFlow(skipTutorial = false): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('dish');
    document.getElementById('title-overlay')!.classList.remove('show');
    document.getElementById('hud-root')!.classList.remove('hidden-on-title');
    document.getElementById('crisis-banner')!.classList.remove('show');
    this.closeModal();
    this.sim.startNewRun(!skipTutorial);
    if (!skipTutorial) {
      this.renderTutorialModal();
    }
    this.sync();
  }

  private setMobileMission(mission: MissionId): void {
    this.activeMobileMission = mission;
    (['europa', 'titan', 'uranus', 'voyager'] as MissionId[]).forEach((m) => {
      this.cardElements[m].classList.toggle('mobile-active', m === mission);
    });
    document.querySelectorAll<HTMLButtonElement>('#mobile-tabs .mobile-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mission === mission);
    });
  }

  public showToast(msg: string): void {
    const el = document.getElementById('toast-bar')!;
    el.textContent = msg;
    el.classList.add('show');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      el.classList.remove('show');
    }, 3200);
  }

  private clearHighlights(): void {
    Object.values(this.cardElements).forEach((el) => el.classList.remove('tutorial-highlight'));
  }

  private closeModal(): void {
    this.modalMode = 'none';
    this.clearHighlights();
    document.getElementById('modal-overlay')!.classList.remove('show');
    document.getElementById('modal-card')!.classList.remove('crisis-card');
    document.getElementById('tutorial-dock')!.classList.remove('show');
    if (this.sim.state.screen === 'playing') {
      this.sim.state.tutorialActive = false;
      this.sim.state.paused = false;
    }
  }

  private renderTutorialModal(): void {
    const stepIdx = this.sim.state.tutorialStep;
    const step = TUTORIAL_STEPS[stepIdx];
    if (!step) {
      this.closeModal();
      return;
    }
    this.modalMode = 'none';
    document.getElementById('modal-overlay')!.classList.remove('show');
    this.clearHighlights();
    if (step.highlightMission && step.highlightMission !== 'dsn') {
      this.cardElements[step.highlightMission].classList.add('tutorial-highlight');
    }

    const dock = document.getElementById('tutorial-dock')!;
    document.getElementById('tut-eyebrow')!.textContent = `${step.eyebrow} — ${step.title}`;
    document.getElementById('tut-body')!.textContent = step.body;

    const skipBtn = document.getElementById('tut-skip')!;
    const nextBtn = document.getElementById('tut-next')!;
    nextBtn.textContent = stepIdx < TUTORIAL_STEPS.length - 1 ? 'NEXT →' : 'DONE';

    skipBtn.onclick = () => {
      this.audio.playSfx('click');
      this.closeModal();
    };
    nextBtn.onclick = () => {
      this.audio.playSfx('dish');
      if (stepIdx < TUTORIAL_STEPS.length - 1) {
        this.sim.state.tutorialStep += 1;
        this.renderTutorialModal();
      } else {
        this.closeModal();
      }
    };

    dock.classList.add('show');
  }

  private openConceptModal(conceptId: string): void {
    const c = CONCEPT_POPUPS[conceptId];
    if (!c) return;
    this.modalMode = 'concept';
    const overlay = document.getElementById('modal-overlay')!;
    document.getElementById('modal-card')!.classList.remove('crisis-card');
    document.getElementById('modal-eyebrow')!.textContent = c.eyebrow;
    document.getElementById('modal-title')!.textContent = c.title;
    document.getElementById('modal-body')!.textContent = c.body;

    const rw = document.getElementById('modal-real-world')!;
    rw.style.display = 'block';
    rw.innerHTML = `<strong>Real-World Connection:</strong> ${c.realWorld}`;

    document.getElementById('modal-custom-area')!.innerHTML = '';

    const footer = document.getElementById('modal-footer')!;
    footer.innerHTML = '';
    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'btn-deck accent-emerald';
    okBtn.textContent = 'GOT IT — RESUME';
    okBtn.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
    footer.appendChild(okBtn);
    overlay.classList.add('show');
  }

  private openGlossary(focusTermId?: string): void {
    this.modalMode = 'glossary';
    if (this.sim.state.screen === 'playing') {
      this.sim.state.paused = true;
    }
    const overlay = document.getElementById('modal-overlay')!;
    document.getElementById('modal-card')!.classList.remove('crisis-card');
    document.getElementById('modal-eyebrow')!.textContent = 'K–12 MISSION GLOSSARY';
    document.getElementById('modal-title')!.textContent = 'Outer Solar System Field Guide';
    document.getElementById('modal-body')!.textContent =
      'Plain-language explanations of the spacecraft engineering and planetary science powering your four voyages:';
    document.getElementById('modal-real-world')!.style.display = 'none';

    const custom = document.getElementById('modal-custom-area')!;
    const list = document.createElement('div');
    list.className = 'glossary-list';

    const ordered = focusTermId
      ? [
          ...GLOSSARY_TERMS.filter((t) => t.id === focusTermId),
          ...GLOSSARY_TERMS.filter((t) => t.id !== focusTermId)
        ]
      : GLOSSARY_TERMS;

    for (const item of ordered) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `<h4>${item.term}</h4><p>${item.definition}<br/><strong style="color:#7dd3fc">Real World:</strong> ${item.realWorld}</p>`;
      list.appendChild(div);
    }
    custom.innerHTML = '';
    custom.appendChild(list);

    const footer = document.getElementById('modal-footer')!;
    footer.innerHTML = '';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-deck accent-emerald';
    closeBtn.textContent = 'CLOSE GLOSSARY';
    closeBtn.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
    footer.appendChild(closeBtn);
    overlay.classList.add('show');
  }

  private openCrisisModal(crisis: CrisisEvent): void {
    this.modalMode = 'crisis';
    const overlay = document.getElementById('modal-overlay')!;
    document.getElementById('modal-card')!.classList.add('crisis-card');
    document.getElementById('modal-eyebrow')!.textContent = crisis.eyebrow;
    document.getElementById('modal-title')!.textContent = crisis.title;
    document.getElementById('modal-body')!.textContent = crisis.description;

    const rw = document.getElementById('modal-real-world')!;
    rw.style.display = 'block';
    rw.innerHTML = `<strong>Real-World Context:</strong> ${crisis.realWorld}`;

    const custom = document.getElementById('modal-custom-area')!;
    custom.innerHTML = `
      <div class="crisis-timer-bar"><div class="crisis-timer-fill" id="crisis-modal-timer" style="width:100%"></div></div>
      <div class="scramble-grid" id="crisis-scramble-grid"></div>
    `;
    const grid = document.getElementById('crisis-scramble-grid')!;
    crisis.nodes.forEach((node, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `scramble-node${node.cleared ? ' cleared' : ''}`;
      btn.textContent = node.cleared ? `✓ ${node.label}` : node.label;
      btn.addEventListener('click', () => {
        this.sim.clickCrisisNode(idx);
        if (this.sim.state.activeCrisis) {
          btn.classList.add('cleared');
          btn.textContent = `✓ ${node.label}`;
        }
      });
      grid.appendChild(btn);
    });

    const footer = document.getElementById('modal-footer')!;
    footer.innerHTML = '';
    const hideBtn = document.createElement('button');
    hideBtn.type = 'button';
    hideBtn.className = 'btn-deck';
    hideBtn.textContent = 'MINIMIZE';
    hideBtn.addEventListener('click', () => {
      this.modalMode = 'none';
      document.getElementById('modal-overlay')!.classList.remove('show');
    });
    footer.appendChild(hideBtn);

    overlay.classList.add('show');
  }

  private openEndModal(victory: boolean, reason: string): void {
    this.modalMode = 'end';
    const overlay = document.getElementById('modal-overlay')!;
    const card = document.getElementById('modal-card')!;
    card.classList.toggle('crisis-card', !victory);

    document.getElementById('modal-eyebrow')!.textContent = victory
      ? 'GRAND TOUR ACHIEVED'
      : 'MISSION ANOMALY DEBRIEF';
    document.getElementById('modal-title')!.textContent = victory
      ? 'Outer Solar System Conquered!'
      : 'Voyage Interrupted';
    document.getElementById('modal-body')!.textContent = `${reason} Final Score: ${this.sim.state.score} (Best: ${this.sim.state.highScore}). Badges Earned: ${this.sim.state.unlockedBadges.length}/${BADGE_DEFS.length}.`;

    const rw = document.getElementById('modal-real-world')!;
    rw.style.display = 'block';
    rw.innerHTML = victory
      ? '<strong>Commander Commendation:</strong> Just like NASA’s real outer-planet teams, you balanced Deep Space Network antennas, RTG nuclear power, and gravity assists across billions of kilometers!'
      : '<strong>Flight Director Tip:</strong> Keep at least 1 DSN dish on Voyager, pull Europa Clipper to Outer Orbit during red radiation spikes, and pitch Uranus into the green corridor!';

    document.getElementById('modal-custom-area')!.innerHTML = '';

    const footer = document.getElementById('modal-footer')!;
    footer.innerHTML = '';
    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn-primary-cta';
    retryBtn.textContent = victory ? 'FLY NEW GRAND TOUR' : 'RETRY MISSION';
    retryBtn.addEventListener('click', () => {
      this.startMissionFlow(true);
    });
    footer.appendChild(retryBtn);

    overlay.classList.add('show');
  }

  public sync(): void {
    const s = this.sim.state;
    const free = this.sim.getDsnFree();
    const used = this.sim.getDsnUsed();

    document.getElementById('hud-tour-pct')!.textContent = `${this.sim.getTourProgress()}%`;
    document.getElementById('hud-score')!.textContent = `${s.score}`;
    document.getElementById('title-best-score')!.textContent = `${Math.max(s.highScore, s.score)}`;
    document.getElementById('dsn-free-label')!.textContent = `${free}/${s.dsnTotal} FREE`;
    document.getElementById('btn-pause')!.textContent = s.paused ? 'RESUME' : 'PAUSE';
    document.getElementById('log-text')!.textContent = s.logMessage;

    const dots = document.querySelectorAll('#dsn-dish-dots .dish-dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('used', i < used);
    });

    // Update each console's meters, badges, DSN buttons, and status chips
    (['europa', 'titan', 'uranus', 'voyager'] as MissionId[]).forEach((m) => {
      const data = s[m];
      const dishes = s.dsnAssigned[m];
      const sciEl = document.getElementById(`bar-${m}-sci`)!;
      const hpEl = document.getElementById(`bar-${m}-hp`)!;
      const rtgEl = document.getElementById(`bar-${m}-rtg`)!;

      sciEl.style.width = `${Math.round(data.science)}%`;
      hpEl.style.width = `${Math.round(data.health)}%`;
      hpEl.classList.toggle('low', data.health < 35);
      rtgEl.style.width = `${Math.round(data.rtg)}%`;

      const dsnBtn = document.getElementById(`dsn-btn-${m}`)!;
      dsnBtn.textContent = dishes > 0 ? `DISH ×${dishes}` : '+DISH';
      dsnBtn.classList.toggle('active', dishes > 0);

      const card = this.cardElements[m];
      card.classList.toggle('dsn-linked', dishes > 0 && !data.complete);
      card.classList.toggle('complete-state', data.complete);
      card.classList.toggle('alert-state', !data.complete && data.health < 35);

      document.getElementById(`done-${m}`)!.classList.toggle('show', data.complete);

      // Mobile tab summary
      const mtab = document.getElementById(`mtab-${m}`);
      if (mtab) {
        mtab.textContent = data.complete ? 'DONE' : `${Math.round(data.science)}%`;
        const tabBtn = mtab.parentElement!;
        tabBtn.classList.toggle('alert', !data.complete && data.health < 35);
        tabBtn.classList.toggle('done', data.complete);
      }
    });

    // Individual console status chips & glowing action buttons
    const eu = s.europa;
    document.getElementById('status-europa')!.textContent = eu.gravWindowActive
      ? '★ GRAVITY-ASSIST WINDOW OPEN!'
      : eu.inRadiation
        ? '⚠ RADIATION BELT — PULL OUT!'
        : eu.inPlume
          ? 'ICE PLUME DETECTED — PULSE RADAR!'
          : `${eu.innerOrbit ? 'INNER' : 'OUTER'} ORBIT • ${Math.round(eu.science)}% SCI`;
    document.getElementById('act-europa-grav')!.classList.toggle('glow-pulse', eu.gravWindowActive);

    const ti = s.titan;
    const site = ti.sites[ti.targetSite];
    document.getElementById('status-titan')!.textContent = ti.squallActive
      ? '⚠ METHANE SQUALL — LAND NOW!'
      : ti.flying
        ? `FLYING TO ${site.name.toUpperCase()}`
        : `AT ${site.name.toUpperCase()} • ${Math.round(site.sampled)}%`;

    const ur = s.uranus;
    const inCorr = Math.abs(ur.entryAngle - ur.targetCorridorCenter) < 0.34;
    document.getElementById('status-uranus')!.textContent = inCorr
      ? `GREEN CORRIDOR • ALT ${Math.round(ur.altitude)}KM`
      : ur.entryAngle > ur.targetCorridorCenter
        ? '⚠ TOO STEEP — PITCH UP!'
        : '⚠ TOO SHALLOW — PITCH DN!';

    const vo = s.voyager;
    document.getElementById('status-voyager')!.textContent = vo.aligned
      ? `WAVE ALIGNED! ${s.dsnAssigned.voyager > 0 ? 'LOCKING SIGNAL' : 'ADD DSN DISH!'}`
      : `TUNE WAVE • ${s.dsnAssigned.voyager} DISH LINKED`;

    // Badges strip
    for (const b of BADGE_DEFS) {
      const pip = document.getElementById(`badge-pip-${b.id}`);
      if (pip) {
        pip.classList.toggle('unlocked', s.unlockedBadges.includes(b.id));
      }
    }

    // Crisis modal timer bar
    if (this.modalMode === 'crisis' && s.activeCrisis) {
      const timerEl = document.getElementById('crisis-modal-timer');
      if (timerEl) {
        const pct = Math.max(0, (s.activeCrisis.timeLeft / s.activeCrisis.duration) * 100);
        timerEl.style.width = `${pct}%`;
      }
    }
  }
}
