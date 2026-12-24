import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SpaceAudioController } from './audio';
import { CONCEPT_ORDER, CONCEPTS, DEFAULT_SAVE, MISSIONS } from './data';
import { StarTrackerRenderer } from './renderer';
import { StarTrackerSim, type MissionSummary } from './simulation';
import type { ConceptId, SaveData } from './types';

function $(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing DOM element #${id}`);
  return el;
}

class StarTrackerApp {
  private sim: StarTrackerSim;
  private renderer: StarTrackerRenderer;
  private audio: SpaceAudioController;
  private save: SaveData = structuredClone(DEFAULT_SAVE);

  private selectedTitleMissionId = 1;
  private conceptQueue: ConceptId[] = [];
  private activeConcept: ConceptId | null = null;
  private toastTimer = 0;

  // Input state
  private keys = new Set<string>();
  private padTorqueX = 0;
  private padTorqueY = 0;
  private padDesat = false;
  private scriptTorqueX: number | null = null;
  private scriptTorqueY: number | null = null;

  private lastFrameMs = 0;
  private hudThrottle = 0;
  private rafId = 0;

  constructor() {
    this.audio = new SpaceAudioController();
    const canvas = $('tracker-canvas') as HTMLCanvasElement;
    this.renderer = new StarTrackerRenderer(canvas);

    this.sim = new StarTrackerSim({
      onSfx: (key) => this.audio.play(key),
      onTriggerConcept: (id) => this.enqueueConcept(id),
      onToast: (msg, tone) => this.showToast(msg, tone),
      onMissionComplete: (_m, summary) => this.handleMissionComplete(summary),
      onGameOver: (reason) => this.handleGameOver(reason),
    });

    this.bindUI();
    this.buildCatalogUI();
    this.buildGlossaryUI();
    this.renderMissionSelect();
    this.exposeWindowGame();
  }

  async init(): Promise<void> {
    // Load fonts, sprites, audio, and saved progress in parallel
    const [loadedSave] = await Promise.all([
      loadState<SaveData>('star_tracker_save', DEFAULT_SAVE).catch(() =>
        structuredClone(DEFAULT_SAVE)
      ),
      this.renderer.loadSprites(),
      this.audio.preload(),
      document.fonts?.ready ?? Promise.resolve(),
    ]);

    this.save = {
      ...structuredClone(DEFAULT_SAVE),
      ...(loadedSave && typeof loadedSave === 'object' ? loadedSave : {}),
      seenConcepts: Array.isArray(loadedSave?.seenConcepts) ? loadedSave.seenConcepts : [],
      completedMissions: Array.isArray(loadedSave?.completedMissions)
        ? loadedSave.completedMissions
        : [],
    };
    this.renderMissionSelect();

    registerAutoSave(
      () => ({
        star_tracker_save: this.save,
      }),
      { intervalMs: 15000 }
    );

    this.renderer.resize();
    this.updateHUD();
    this.lastFrameMs = performance.now();
    this.loop(this.lastFrameMs);
  }

  private bindUI(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    // Coarse-pointer copy tweak for phones/tablets
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      $('control-hint-mode').textContent = 'TOUCH PAD';
      $('btn-desat').textContent = 'FIRE DESAT THRUSTERS';
    }

    // Canvas star click/tap selection
    const canvas = $('tracker-canvas') as HTMLCanvasElement;
    canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlockAndStartBgm();
      if (this.sim.screen !== 'playing' || this.sim.paused) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const star = this.renderer.findStarAt(this.sim, x, y);
      if (star) {
        this.sim.selectStar(star.id);
        this.updateCatalogSelectionState();
      }
    });

    // Title launch CTA
    $('btn-start').addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('ui_click');
      this.startMission(this.selectedTitleMissionId);
    });

    // Concept wizard dismiss
    $('btn-concept-ok').addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('ui_click');
      this.dismissActiveConcept();
    });

    // Glossary open/close
    $('btn-glossary').addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('ui_click');
      this.sim.paused = true;
      $('overlay-glossary').classList.remove('hidden');
    });
    $('btn-glossary-close').addEventListener('click', () => {
      this.audio.play('ui_click');
      $('overlay-glossary').classList.add('hidden');
      if (!this.activeConcept && this.sim.screen === 'playing') {
        this.sim.paused = false;
      }
    });

    // Audio mute toggle
    const updateMuteLabel = () => {
      $('btn-mute').textContent = this.audio.isMuted() ? 'MUTED' : 'AUDIO ON';
    };
    updateMuteLabel();
    $('btn-mute').addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      updateMuteLabel();
    });

    // Mobile landscape WHEELS / CATALOG tab switcher
    $('tab-wheels').addEventListener('click', () => {
      this.audio.play('ui_click');
      $('control-deck').classList.remove('show-catalog');
      $('tab-wheels').classList.add('active');
      $('tab-catalog').classList.remove('active');
    });
    $('tab-catalog').addEventListener('click', () => {
      this.audio.play('ui_click');
      $('control-deck').classList.add('show-catalog');
      $('tab-catalog').classList.add('active');
      $('tab-wheels').classList.remove('active');
    });

    // Mission Complete buttons
    $('btn-next-mission').addEventListener('click', () => {
      this.audio.play('ui_click');
      const nextId = Math.min(MISSIONS.length, this.sim.mission.id + 1);
      this.startMission(nextId);
    });
    $('btn-replay-mission').addEventListener('click', () => {
      this.audio.play('ui_click');
      this.startMission(this.sim.mission.id);
    });
    $('btn-retry-gameover').addEventListener('click', () => {
      this.audio.play('ui_click');
      this.startMission(this.sim.mission.id);
    });

    // Reaction Wheel Slew Pad buttons (mouse + touch)
    const dirButtons = document.querySelectorAll<HTMLButtonElement>('.slew-btn[data-dir]');
    const setDir = (dir: string, pressed: boolean) => {
      if (dir === 'left') this.padTorqueX = pressed ? -1 : 0;
      if (dir === 'right') this.padTorqueX = pressed ? 1 : 0;
      if (dir === 'up') this.padTorqueY = pressed ? 1 : 0;
      if (dir === 'down') this.padTorqueY = pressed ? -1 : 0;
    };

    dirButtons.forEach((btn) => {
      const dir = btn.dataset.dir ?? '';
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        btn.setPointerCapture(e.pointerId);
        btn.classList.add('active');
        setDir(dir, true);
      });
      const release = () => {
        btn.classList.remove('active');
        setDir(dir, false);
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
    });

    // Hold / Zero Rate button
    $('btn-zero-rate').addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.zeroRates();
    });

    // Desat Thruster button (supports both tap pulse and hold!)
    const desatBtn = $('btn-desat');
    desatBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.audio.unlockAndStartBgm();
      desatBtn.setPointerCapture(e.pointerId);
      desatBtn.classList.add('firing');
      this.padDesat = true;
      this.sim.triggerDesatPulse(0.45);
    });
    const endDesat = () => {
      desatBtn.classList.remove('firing');
      this.padDesat = false;
    };
    desatBtn.addEventListener('pointerup', endDesat);
    desatBtn.addEventListener('pointercancel', endDesat);

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        e.preventDefault();
      }
      this.audio.unlockAndStartBgm();

      if (code === 'Enter' && this.activeConcept) {
        this.dismissActiveConcept();
        return;
      }

      if (code === 'Space' && !this.keys.has('Space') && this.sim.screen === 'playing') {
        this.sim.triggerDesatPulse(0.45);
      }
      if ((code === 'KeyH' || code === 'ShiftLeft') && this.sim.screen === 'playing') {
        this.sim.zeroRates();
      }
      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.padTorqueX = 0;
      this.padTorqueY = 0;
      this.padDesat = false;
    });
  }

  private renderMissionSelect(): void {
    const list = $('mission-select-list');
    list.innerHTML = '';
    for (const m of MISSIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mission-option${m.id === this.selectedTitleMissionId ? ' selected' : ''}`;
      const done = this.save.completedMissions.includes(m.id);
      btn.innerHTML = `
        <div>
          <div class="mission-option-title">${m.code}: ${m.title}${done ? ' ✓' : ''}</div>
          <div class="mission-option-desc">${m.isTutorial ? 'Interactive Guided Tutorial' : `${m.targets.length} Moon Targets${m.hasGlare ? ' • Comet Glare' : ''}`}</div>
        </div>
        <span class="mission-code">${m.id === this.selectedTitleMissionId ? 'READY' : 'SELECT'}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('ui_click');
        this.selectedTitleMissionId = m.id;
        this.renderMissionSelect();
      });
      list.appendChild(btn);
    }
  }

  private buildCatalogUI(): void {
    const grid = $('catalog-grid');
    grid.innerHTML = '';

    for (const c of this.sim.constellations) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-item';
      btn.dataset.constId = c.id;

      const pts = c.previewPoints
        .map((p) => `${(p.x * 34).toFixed(1)},${(p.y * 34).toFixed(1)}`)
        .join(' ');
      const circles = c.previewPoints
        .map(
          (p) =>
            `<circle cx="${(p.x * 34).toFixed(1)}" cy="${(p.y * 34).toFixed(1)}" r="2.2" fill="#e0f2fe" />`
        )
        .join('');

      const sector = `${c.centerYaw >= 0 ? 'E' : 'W'}${Math.abs(Math.round(c.centerYaw))}° ${
        c.centerPitch >= 0 ? 'N' : 'S'
      }${Math.abs(Math.round(c.centerPitch))}°`;

      btn.innerHTML = `
        <svg class="cat-svg" viewBox="0 0 34 34" aria-hidden="true">
          <polygon points="${pts}" fill="rgba(34,211,238,0.14)" stroke="#22d3ee" stroke-width="1.2" />
          ${circles}
        </svg>
        <div class="cat-meta">
          <span class="cat-name">${c.name}</span>
          <span class="cat-sector">${sector}</span>
        </div>
      `;

      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('ui_click');
        this.sim.activeCatalogHintId = c.id;
        this.showToast(`${c.name} (${sector}) — ${c.description}`, 'cyan');
        this.updateCatalogSelectionState();
      });

      grid.appendChild(btn);
    }
    this.updateCatalogSelectionState();
  }

  private updateCatalogSelectionState(): void {
    const items = document.querySelectorAll<HTMLButtonElement>('.cat-item');
    items.forEach((el) => {
      const id = el.dataset.constId;
      el.classList.toggle('active', id === this.sim.activeCatalogHintId);
      el.classList.toggle(
        'locked',
        this.sim.attitudeStatus === 'LOCKED' && id === this.sim.lockedConstellationId
      );
    });
  }

  private buildGlossaryUI(): void {
    const list = $('glossary-list');
    list.innerHTML = '';
    for (const id of CONCEPT_ORDER) {
      const c = CONCEPTS[id];
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `
        <div class="title-eyebrow" style="margin-bottom:2px;">${c.badge}</div>
        <h4>${c.title}</h4>
        <p>${c.plainExplanation}</p>
        <div class="mini-fact"><strong>Space Fact:</strong> ${c.realWorldFact}</div>
      `;
      list.appendChild(div);
    }
  }

  startMission(missionId = 1): void {
    document.body.classList.remove('screen-title');
    $('overlay-title').classList.add('hidden');
    $('overlay-complete').classList.add('hidden');
    $('overlay-gameover').classList.add('hidden');
    $('overlay-glossary').classList.add('hidden');
    this.conceptQueue = [];
    this.activeConcept = null;
    $('overlay-concept').classList.add('hidden');

    this.sim.loadMission(missionId, true);
    this.renderer.resize();
    this.updateCatalogSelectionState();
    this.updateHUD();
  }

  private enqueueConcept(id: ConceptId): void {
    if (this.save.seenConcepts.includes(id)) return;
    if (this.activeConcept === id || this.conceptQueue.includes(id)) return;
    this.conceptQueue.push(id);
    if (!this.activeConcept) {
      this.showNextConcept();
    }
  }

  private showNextConcept(): void {
    const next = this.conceptQueue.shift();
    if (!next) {
      this.activeConcept = null;
      $('overlay-concept').classList.add('hidden');
      if (this.sim.screen === 'playing') this.sim.paused = false;
      return;
    }
    this.activeConcept = next;
    const entry = CONCEPTS[next];
    $('concept-badge').textContent = entry.badge;
    $('concept-title').textContent = entry.title;
    $('concept-body').textContent = entry.plainExplanation;
    $('concept-fact').textContent = entry.realWorldFact;
    $('overlay-concept').classList.remove('hidden');
    this.sim.paused = true;
  }

  dismissActiveConcept(): void {
    if (!this.activeConcept) return;
    if (!this.save.seenConcepts.includes(this.activeConcept)) {
      this.save.seenConcepts.push(this.activeConcept);
      void saveState('star_tracker_save', this.save);
    }
    this.showNextConcept();
  }

  private showToast(msg: string, tone: 'cyan' | 'emerald' | 'amber' | 'red' = 'cyan'): void {
    const el = $('toast');
    el.textContent = msg;
    el.className = `show ${tone}`;
    this.toastTimer = 3.4;
  }

  private handleMissionComplete(summary: MissionSummary): void {
    if (!this.save.completedMissions.includes(summary.missionId)) {
      this.save.completedMissions.push(summary.missionId);
    }
    this.save.highestMissionUnlocked = Math.max(
      this.save.highestMissionUnlocked,
      Math.min(MISSIONS.length, summary.missionId + 1)
    );
    this.save.bestScore = Math.max(this.save.bestScore, summary.totalScore);
    void saveState('star_tracker_save', this.save);

    $('complete-title').textContent = `${this.sim.mission.code}: ${summary.missionTitle}`;
    $('sum-arcsec').textContent = `±${summary.bestArcsec.toFixed(1)}″`;
    $('sum-fuel').textContent = `${summary.fuelRemaining}%`;
    $('sum-earned').textContent = `+${summary.scoreEarned}`;
    $('sum-total').textContent = `${summary.totalScore}`;

    const nextBtn = $('btn-next-mission');
    nextBtn.style.display = summary.hasNextMission ? 'block' : 'none';
    $('overlay-complete').classList.remove('hidden');
    this.renderMissionSelect();
  }

  private handleGameOver(reason: string): void {
    $('gameover-reason').textContent = reason;
    $('overlay-gameover').classList.remove('hidden');
  }

  private pollInputs(): void {
    let tx = this.padTorqueX;
    let ty = this.padTorqueY;
    let desat = this.padDesat;

    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) tx -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) tx += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) ty += 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) ty -= 1;
    if (this.keys.has('Space')) desat = true;

    // Hardware gamepad support (left stick = wheel torque, A = desat, B = zero rate)
    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const gp of pads) {
        if (!gp) continue;
        const ax = Math.abs(gp.axes[0] ?? 0) > 0.18 ? gp.axes[0] : 0;
        const ay = Math.abs(gp.axes[1] ?? 0) > 0.18 ? -gp.axes[1] : 0;
        tx += ax;
        ty += ay;
        if (gp.buttons[0]?.pressed) desat = true;
        if (gp.buttons[1]?.pressed) this.sim.zeroRates();
        break;
      }
    }

    if (this.scriptTorqueX !== null) tx = this.scriptTorqueX;
    if (this.scriptTorqueY !== null) ty = this.scriptTorqueY;

    this.sim.input.torqueX = Math.max(-1, Math.min(1, tx));
    this.sim.input.torqueY = Math.max(-1, Math.min(1, ty));
    this.sim.input.desat = desat;
  }

  private updateBipolarBar(el: HTMLElement, pct: number): void {
    const abs = Math.min(100, Math.abs(pct));
    const halfW = abs * 0.5;
    if (pct >= 0) {
      el.style.left = '50%';
      el.style.width = `${halfW}%`;
    } else {
      el.style.left = `${50 - halfW}%`;
      el.style.width = `${halfW}%`;
    }
    el.style.backgroundColor =
      abs >= 90 ? 'var(--red)' : abs >= 65 ? 'var(--amber)' : 'var(--emerald)';
  }

  private updateHUD(): void {
    const s = this.sim;
    $('hud-mission-code').textContent = s.mission.code;
    $('hud-mission-title').textContent = s.mission.title;
    $('hud-score').textContent = `${Math.round(s.score)}`;
    const captured = s.targets.filter((t) => t.captured).length;
    $('hud-targets').textContent = `${captured}/${s.targets.length}`;

    const attDot = $('hud-att-dot');
    const attVal = $('hud-att-val');
    if (s.attitudeStatus === 'LOCKED') {
      attDot.className = 'status-dot locked';
      attVal.textContent = `LOCKED ±${s.arcsecondError.toFixed(1)}″`;
      attVal.style.color = '#6ee7b7';
    } else if (s.attitudeStatus === 'DRIFTING') {
      attDot.className = 'status-dot uncalibrated';
      attVal.textContent = `DRIFT ±${s.arcsecondError.toFixed(0)}″`;
      attVal.style.color = '#fde68a';
    } else {
      attDot.className = 'status-dot uncalibrated';
      attVal.textContent = 'UNCALIBRATED';
      attVal.style.color = '#fde68a';
    }

    $('tel-yaw').textContent = `${s.yaw >= 0 ? '+' : ''}${s.yaw.toFixed(1)}°`;
    $('tel-pitch').textContent = `${s.pitch >= 0 ? '+' : ''}${s.pitch.toFixed(1)}°`;
    $('tel-arcsec').textContent = `±${s.arcsecondError.toFixed(1)}″`;
    $('tel-rate').textContent = `${Math.hypot(s.yawRate, s.pitchRate).toFixed(1)}°/s`;

    const rpmX = Math.round((s.wheelX / 100) * 6000);
    const rpmY = Math.round((s.wheelY / 100) * 6000);
    $('tel-wx-rpm').textContent = `${rpmX >= 0 ? '+' : ''}${rpmX} RPM (${Math.round(Math.abs(s.wheelX))}%)`;
    $('tel-wy-rpm').textContent = `${rpmY >= 0 ? '+' : ''}${rpmY} RPM (${Math.round(Math.abs(s.wheelY))}%)`;
    this.updateBipolarBar($('bar-wx'), s.wheelX);
    this.updateBipolarBar($('bar-wy'), s.wheelY);

    $('tel-fuel').textContent = `${Math.round(s.fuel)}%`;
    $('bar-fuel').style.width = `${Math.max(0, Math.min(100, s.fuel))}%`;

    const highSat = Math.abs(s.wheelX) >= 75 || Math.abs(s.wheelY) >= 75;
    $('btn-desat').classList.toggle('warn', highSat);

    // Tutorial / objective banner
    const banner = $('tutorial-banner');
    const tut = s.getTutorialInfo();
    if (tut) {
      banner.classList.add('visible');
      $('tutorial-title').textContent = tut.title;
      $('tutorial-text').textContent = tut.instruction;
      $('card-wheels').classList.toggle('highlight-pulse', tut.highlightElement === 'wheels');
      $('card-desat').classList.toggle('highlight-pulse', tut.highlightElement === 'desat');
    } else if (s.screen === 'playing') {
      banner.classList.add('visible');
      const nextTarget = s.targets.find((t) => !t.captured);
      $('tutorial-title').textContent =
        s.attitudeStatus !== 'LOCKED'
          ? 'OBJECTIVE: CALIBRATE STAR TRACKER'
          : `OBJECTIVE: CAPTURE ${nextTarget ? nextTarget.name.toUpperCase() : 'SCIENCE'}`;
      $('tutorial-text').textContent =
        s.attitudeStatus !== 'LOCKED'
          ? 'Select 3 stars matching an onboard Star Catalog triangle outside any glare zone to lock arcsecond precision.'
          : nextTarget
          ? `Slew reaction wheels onto ${nextTarget.name} and hold steady until Science Capture reaches 100%.`
          : 'All targets acquired!';
      $('card-wheels').classList.remove('highlight-pulse');
      $('card-desat').classList.remove('highlight-pulse');
    } else {
      banner.classList.remove('visible');
      $('card-wheels').classList.remove('highlight-pulse');
      $('card-desat').classList.remove('highlight-pulse');
    }

    this.updateCatalogSelectionState();
  }

  private loop = (nowMs: number): void => {
    const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    this.pollInputs();
    this.sim.step(dt);

    const isTorquing =
      Math.abs(this.sim.input.torqueX) > 0.05 || Math.abs(this.sim.input.torqueY) > 0.05;
    this.audio.updateWheelHum(
      this.sim.wheelX,
      this.sim.wheelY,
      isTorquing,
      this.sim.screen === 'playing' && !this.sim.paused
    );

    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
      if (this.toastTimer === 0) {
        $('toast').classList.remove('show');
      }
    }

    this.renderer.render(this.sim, dt);

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.05) {
      this.hudThrottle = 0;
      this.updateHUD();
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private exposeWindowGame(): void {
    const self = this;
    window.game = {
      get state() {
        return self.sim.getSnapshot();
      },
      sim(seconds: number) {
        const stepSize = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(stepSize, remaining);
          self.pollInputs();
          self.sim.step(dt);
          remaining -= dt;
        }
        self.renderer.render(self.sim, 0);
        self.updateHUD();
      },
      pause() {
        self.sim.paused = true;
      },
      resume() {
        self.sim.paused = false;
      },
      startMission(missionId = 1) {
        self.startMission(missionId);
      },
      selectStar(starId: string) {
        self.sim.selectStar(starId);
        self.updateHUD();
      },
      triggerDesat(seconds = 0.55) {
        self.sim.triggerDesatPulse(seconds);
      },
      setTorque(tx: number, ty: number) {
        self.scriptTorqueX = tx === 0 ? null : tx;
        self.scriptTorqueY = ty === 0 ? null : ty;
      },
      dismissConcept() {
        self.dismissActiveConcept();
      },
    };
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.audio.dispose();
  }
}

const app = new StarTrackerApp();
void app.init();
