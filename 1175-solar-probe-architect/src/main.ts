import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio/soundEngine';
import { COMPONENT_MAP, COMPONENTS, CONCEPT_POPUPS, HAZARDS } from './data/components';
import { MISSIONS } from './data/missions';
import { BlueprintCanvas } from './render/blueprintCanvas';
import { drawComponentSchematic } from './render/componentIcons';
import { DryRunCanvas } from './render/dryRunCanvas';
import { HoloWireframeRenderer } from './render/holoWireframe';
import { buildDryRunChecks, computeTelemetry, getEffectivePowerW } from './sim/telemetry';
import {
  ComponentCategory,
  ComponentId,
  DryRunCheck,
  HazardId,
  MissionBrief,
  PlacedModule,
  SaveData,
} from './types';

const SAVE_KEY = 'solar_probe_architect_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentMissionIndex: 0,
  tutorialCompleted: false,
  seenConcepts: [],
  results: {},
  totalScore: 0,
};

const TUTORIAL_STEPS = [
  {
    title: 'Step 1 of 4: Read the Mission Brief',
    body: 'Every world in the Solar System has different challenges! Check the Mission Brief on the right (or the "3. Brief" tab on phones) to see your target planet, its sunlight strength, hazards, and required scientific instruments.',
    tip: 'Tip: Click any Hazard chip or any "i" button to read a plain-language explanation and a real-world NASA mission example!',
  },
  {
    title: 'Step 2 of 4: Snap Power & Comms onto the Grid',
    body: 'The center bay holds your Core Flight Computer. Pick a Power module (like a Solar Array Wing near the Sun, or an RTG Nuclear Battery in deep space) and a Communications antenna, then click or drag them onto any open blueprint bay.',
    tip: 'Tip: To remove a module, right-click it—or simply click/tap an occupied bay with the same part selected.',
  },
  {
    title: 'Step 3 of 4: Watch Mass & Net Power Budgets',
    body: 'Look at the top gauges! Your spacecraft must stay at or below the rocket’s Launch Mass limit (kg) and maintain Net Power of 0 W or higher. Watch the Pre-Flight Checklist turn green as you match every requirement.',
    tip: 'Tip: Lighter probes with healthy power margins earn higher scores and 3-Star Hall of Fame badges!',
  },
  {
    title: 'Step 4 of 4: Inspect 3D Wireframe & Run Dry-Run',
    body: 'Orbit the live Holographic 3D Wireframe to inspect your build from every angle. When ready, press "RUN DRY-RUN SIMULATION" to test your probe at the target world!',
    tip: 'Ready to engineer your first lunar orbiter? Let’s build!',
  },
];

class SolarProbeArchitectApp {
  private sound = new SoundEngine();
  private save: SaveData = structuredClone(DEFAULT_SAVE);

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private missionIdx = 0;
  private activeCategory: ComponentCategory = 'power';
  private selectedComponent: ComponentId = 'solar_array';
  private modules: PlacedModule[] = [];
  private cursorRow = 2;
  private cursorCol = 1;
  private tutorialStep = -1;
  private paused = false;

  private blueprint!: BlueprintCanvas;
  private miniHolo!: HoloWireframeRenderer;
  private fullHolo!: HoloWireframeRenderer;
  private dryRunCanvas!: DryRunCanvas;

  private dryRunActive = false;
  private dryRunTimer = 0;
  private dryRunChecks: DryRunCheck[] = [];
  private dryRunPassed = false;
  private dryRunSummary = '';
  private dryRunStars = 0;
  private dryRunScore = 0;
  private dryRunRevealed = 0;
  private dryRunFinished = false;

  private rafId = 0;
  private lastTs = 0;

  public async boot(): Promise<void> {
    await Promise.all([this.loadSave(), this.sound.init(), this.waitForFonts()]);

    const bpCanvas = document.getElementById('blueprint-canvas') as HTMLCanvasElement;
    const miniHoloCanvas = document.getElementById('mini-holo-canvas') as HTMLCanvasElement;
    const fullHoloCanvas = document.getElementById('full-holo-canvas') as HTMLCanvasElement;
    const dryCanvas = document.getElementById('dryrun-canvas') as HTMLCanvasElement;

    this.blueprint = new BlueprintCanvas(bpCanvas, {
      onCellClick: (row, col) => this.handleCellClick(row, col),
      onCellRightClick: (row, col) => this.handleCellRemove(row, col),
      onCellHover: () => {},
    });
    this.miniHolo = new HoloWireframeRenderer(miniHoloCanvas);
    this.fullHolo = new HoloWireframeRenderer(fullHoloCanvas);
    this.dryRunCanvas = new DryRunCanvas(dryCanvas);

    this.bindUI();
    this.loadMission(this.save.currentMissionIndex, false);
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());

    registerAutoSave(() => this.save, { intervalMs: 12000, key: SAVE_KEY });

    this.registerWindowHandle();
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private async waitForFonts(): Promise<void> {
    try {
      await Promise.race([
        document.fonts?.ready ?? Promise.resolve(),
        new Promise((res) => setTimeout(res, 600)),
      ]);
    } catch {
      // ignore
    }
  }

  private async loadSave(): Promise<void> {
    const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    if (raw && typeof raw === 'object') {
      const idx = Number.isFinite(raw.currentMissionIndex)
        ? Math.max(0, Math.min(MISSIONS.length - 1, Number(raw.currentMissionIndex)))
        : 0;
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...raw,
        currentMissionIndex: idx,
        seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
        results: raw.results && typeof raw.results === 'object' ? raw.results : {},
        totalScore: Number.isFinite(raw.totalScore) ? Number(raw.totalScore) : 0,
      };
    }
  }

  private persistSave(): void {
    void saveState(SAVE_KEY, this.save);
  }

  private get mission(): MissionBrief {
    return MISSIONS[this.missionIdx] ?? MISSIONS[0];
  }

  private resetGridToCore(): void {
    this.modules = [{ row: 2, col: 2, componentId: 'core', placedAt: performance.now() }];
  }

  public loadMission(index: number, showConceptPopups = true): void {
    this.missionIdx = Math.max(0, Math.min(MISSIONS.length - 1, index));
    this.save.currentMissionIndex = this.missionIdx;
    this.resetGridToCore();
    this.syncAllViews();

    if (showConceptPopups && this.screen === 'playing') {
      this.checkAndShowNewConcepts();
    }
  }

  private checkAndShowNewConcepts(): void {
    const unseen = this.mission.introducesConcepts.filter(
      (cid) => !this.save.seenConcepts.includes(cid) && CONCEPT_POPUPS[cid],
    );
    if (unseen.length === 0) return;

    const conceptId = unseen[0];
    this.save.seenConcepts.push(conceptId);
    this.persistSave();

    const c = CONCEPT_POPUPS[conceptId];
    this.openInfoModal(
      c.title,
      `
        <div style="font-size:13px;color:${c.accentColor};font-weight:700;letter-spacing:0.4px;">${c.subtitle}</div>
        <p class="brief-text" style="font-size:14px;">${c.body}</p>
        <div class="edu-callout">
          <strong>Real-World Aerospace Connection</strong>
          ${c.realWorldExample}
        </div>
      `,
      `<button class="btn-primary" id="concept-ok-btn">Got It! Let’s Design</button>`,
      () => {
        document.getElementById('concept-ok-btn')?.addEventListener('click', () => {
          this.sound.playClick();
          this.closeInfoModal();
        });
      },
    );
  }

  private handleCellClick(row: number, col: number): void {
    if (this.screen !== 'playing') return;
    if (row === 2 && col === 2) {
      this.sound.playClick();
      this.showComponentInfoModal('core');
      return;
    }

    const existingIdx = this.modules.findIndex((m) => m.row === row && m.col === col);
    if (existingIdx >= 0) {
      const existing = this.modules[existingIdx];
      if (existing.componentId === this.selectedComponent) {
        this.modules.splice(existingIdx, 1);
        this.sound.playRemove();
        this.blueprint.triggerRipple(row, col, '#94a3b8');
      } else {
        this.modules[existingIdx] = {
          row,
          col,
          componentId: this.selectedComponent,
          placedAt: performance.now(),
        };
        this.sound.playSnap();
        this.blueprint.triggerRipple(row, col, COMPONENT_MAP[this.selectedComponent].accentColor);
      }
    } else {
      this.modules.push({
        row,
        col,
        componentId: this.selectedComponent,
        placedAt: performance.now(),
      });
      this.sound.playSnap();
      this.blueprint.triggerRipple(row, col, COMPONENT_MAP[this.selectedComponent].accentColor);
    }

    navigator.vibrate?.(12);
    this.syncAllViews();
  }

  private handleCellRemove(row: number, col: number): void {
    if (this.screen !== 'playing') return;
    if (row === 2 && col === 2) return;
    const idx = this.modules.findIndex((m) => m.row === row && m.col === col);
    if (idx >= 0) {
      this.modules.splice(idx, 1);
      this.sound.playRemove();
      this.blueprint.triggerRipple(row, col, '#f43f5e');
      this.syncAllViews();
    }
  }

  private bindUI(): void {
    // Title CTA (also allow clicking/tapping title overlay button)
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      this.startFromTitle();
    });

    // Category tabs
    const catTabs = document.getElementById('cat-tabs');
    catTabs?.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.cat-tab');
      if (!btn || !btn.dataset.cat) return;
      this.sound.playClick();
      this.activeCategory = btn.dataset.cat as ComponentCategory;
      const firstInCat = COMPONENTS.find((c) => c.category === this.activeCategory);
      if (firstInCat) this.selectedComponent = firstInCat.id;
      this.renderPalette();
      this.blueprint.setState(this.modules, this.mission, this.selectedComponent);
    });

    // Mobile panel tabs
    document.getElementById('mobile-tabs')?.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.mobile-tab-btn');
      if (!btn || !btn.dataset.tab) return;
      this.sound.playClick();
      const ws = document.getElementById('workspace');
      if (ws) ws.dataset.mobileTab = btn.dataset.tab;
      document.querySelectorAll('.mobile-tab-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      this.handleResize();
    });

    // Clear bays
    document.getElementById('btn-clear')?.addEventListener('click', () => {
      this.sound.playRemove();
      this.resetGridToCore();
      this.syncAllViews();
    });

    // Holo 3D modal
    const openHolo = () => {
      this.sound.playRadarPing();
      document.getElementById('holo-modal')?.classList.remove('hidden');
      const t = computeTelemetry(this.modules, this.mission);
      const line = document.getElementById('holo-stats-line');
      if (line) {
        line.textContent = `Assembled Probe: ${t.moduleCount} modules • Launch Mass: ${t.totalMassKg}/${t.maxMassKg} kg • Net Power: ${t.netPowerW >= 0 ? '+' : ''}${t.netPowerW} W. Drag anywhere on the hologram to orbit.`;
      }
      requestAnimationFrame(() => this.fullHolo.resize());
    };
    document.getElementById('btn-holo-modal')?.addEventListener('click', openHolo);
    document.getElementById('holo-modal-close')?.addEventListener('click', () => {
      this.sound.playClick();
      document.getElementById('holo-modal')?.classList.add('hidden');
    });
    document.getElementById('holo-modal-ok')?.addEventListener('click', () => {
      this.sound.playClick();
      document.getElementById('holo-modal')?.classList.add('hidden');
    });

    // Run Dry-Run Simulation
    document.getElementById('btn-launch')?.addEventListener('click', () => {
      this.startDryRun();
    });
    document.getElementById('dryrun-modal-close')?.addEventListener('click', () => this.closeDryRun());
    document.getElementById('dryrun-edit-btn')?.addEventListener('click', () => this.closeDryRun());
    document.getElementById('dryrun-next-btn')?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeDryRun();
      if (this.missionIdx + 1 < MISSIONS.length) {
        this.loadMission(this.missionIdx + 1, true);
      } else {
        this.openMissionsModal();
      }
    });

    // Missions / Hall of Fame modal
    document.getElementById('btn-missions')?.addEventListener('click', () => {
      this.sound.playClick();
      this.openMissionsModal();
    });
    document.getElementById('missions-modal-close')?.addEventListener('click', () => {
      this.sound.playClick();
      document.getElementById('missions-modal')?.classList.add('hidden');
    });
    document.getElementById('missions-modal-ok')?.addEventListener('click', () => {
      this.sound.playClick();
      document.getElementById('missions-modal')?.classList.add('hidden');
    });

    // Real-world mission button
    document.getElementById('btn-real-mission')?.addEventListener('click', () => {
      this.sound.playClick();
      this.openInfoModal(
        `Real-World Mission: ${this.mission.realMissionName}`,
        `
          <p class="brief-text" style="font-size:14px;">${this.mission.realMissionSummary}</p>
          <div class="edu-callout">
            <strong>Target World: ${this.mission.targetBody} (${this.mission.distanceAU})</strong>
            Sunlight intensity here is <b>${Math.round(this.mission.solarFactor * 100)}%</b> of Earth’s sunlight.
            Launch mass budget: <b>${this.mission.maxMassKg} kg</b>.
          </div>
        `,
        `<button class="btn-primary" id="rm-ok">Back to Blueprint</button>`,
        () => {
          document.getElementById('rm-ok')?.addEventListener('click', () => {
            this.sound.playClick();
            this.closeInfoModal();
          });
        },
      );
    });

    // Tutorial Help button
    document.getElementById('btn-help')?.addEventListener('click', () => {
      this.sound.playClick();
      this.openTutorialStep(0);
    });

    // Info modal close
    document.getElementById('info-modal-close')?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeInfoModal();
    });

    // Mute toggle
    const muteBtn = document.getElementById('btn-mute');
    const syncMuteIcon = () => {
      if (muteBtn) muteBtn.textContent = this.sound.isMuted() ? '🔇' : '🔊';
    };
    syncMuteIcon();
    muteBtn?.addEventListener('click', () => {
      this.sound.toggleMute();
      syncMuteIcon();
    });

    // Tutorial coach buttons
    document.getElementById('tut-coach-skip')?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeTutorialCoach();
    });
    document.getElementById('tut-coach-next')?.addEventListener('click', () => {
      this.sound.playClick();
      if (this.tutorialStep + 1 >= TUTORIAL_STEPS.length) {
        this.closeTutorialCoach();
      } else {
        this.openTutorialStep(this.tutorialStep + 1);
      }
    });

    // Keyboard shortcuts & blueprint grid cursor controls
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeInfoModal();
        this.closeDryRun();
        this.closeTutorialCoach();
        document.getElementById('holo-modal')?.classList.add('hidden');
        document.getElementById('missions-modal')?.classList.add('hidden');
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && this.screen === 'title') {
        e.preventDefault();
        this.startFromTitle();
        return;
      }
      if (this.screen !== 'playing' || this.dryRunActive) return;

      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        this.cursorRow = (this.cursorRow + 4) % 5;
        this.syncAllViews();
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        this.cursorRow = (this.cursorRow + 1) % 5;
        this.syncAllViews();
      } else if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        this.cursorCol = (this.cursorCol + 4) % 5;
        this.syncAllViews();
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        this.cursorCol = (this.cursorCol + 1) % 5;
        this.syncAllViews();
      } else if (k === ' ' || k === 'enter') {
        if ((document.activeElement as HTMLElement)?.tagName === 'BUTTON') return;
        e.preventDefault();
        this.handleCellClick(this.cursorRow, this.cursorCol);
      } else if (k === '1' || k === '2' || k === '3' || k === '4') {
        const cats: ComponentCategory[] = ['power', 'protection', 'comms', 'science'];
        this.activeCategory = cats[Number(k) - 1];
        const first = COMPONENTS.find((c) => c.category === this.activeCategory);
        if (first) this.selectedComponent = first.id;
        this.sound.playClick();
        this.syncAllViews();
      }
    });
  }

  private startFromTitle(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playLaunch();
    this.screen = 'playing';
    document.body.classList.remove('on-title');
    document.getElementById('title-overlay')?.classList.add('hidden');
    this.handleResize();
    this.syncAllViews();

    if (!this.save.tutorialCompleted) {
      this.openTutorialStep(0);
    } else {
      this.checkAndShowNewConcepts();
    }
  }

  private openTutorialStep(stepIndex: number): void {
    const step = TUTORIAL_STEPS[stepIndex];
    if (!step) return;
    this.tutorialStep = stepIndex;
    const isLast = stepIndex === TUTORIAL_STEPS.length - 1;

    const coach = document.getElementById('tutorial-coach');
    const titleEl = document.getElementById('tut-coach-title');
    const bodyEl = document.getElementById('tut-coach-body');
    const nextBtn = document.getElementById('tut-coach-next');
    if (titleEl) titleEl.textContent = step.title;
    if (bodyEl) bodyEl.textContent = step.body;
    if (nextBtn) nextBtn.textContent = isLast ? 'Got It! ✓' : 'Next ▶';
    coach?.classList.remove('hidden');
  }

  private closeTutorialCoach(): void {
    this.tutorialStep = -1;
    this.save.tutorialCompleted = true;
    this.persistSave();
    document.getElementById('tutorial-coach')?.classList.add('hidden');
    this.checkAndShowNewConcepts();
  }

  private showComponentInfoModal(id: ComponentId): void {
    const def = COMPONENT_MAP[id];
    const effP = getEffectivePowerW(id, this.mission);
    this.openInfoModal(
      def.name,
      `
        <div style="display:flex;gap:10px;flex-wrap:wrap;font-family:'Space Mono',monospace;font-size:12px;">
          <span class="mission-badge">MASS: ${def.massKg} kg</span>
          <span class="mission-badge" style="border-color:${effP >= 0 ? '#34d399' : '#38bdf8'};color:${effP >= 0 ? '#34d399' : '#38bdf8'};">
            POWER HERE: ${effP >= 0 ? '+' : ''}${effP} W
          </span>
        </div>
        <p class="brief-text" style="font-size:14px;"><strong>What it does:</strong> ${def.kidSummary}</p>
        <p class="brief-text" style="font-size:13.5px;color:#cbd5e1;"><strong>How it works:</strong> ${def.howItWorks}</p>
        <div class="edu-callout">
          <strong>Real-World Mission: ${def.realWorldMission}</strong>
          ${def.realWorldFact}
        </div>
      `,
      `<button class="btn-primary" id="comp-info-ok">Close</button>`,
      () => {
        document.getElementById('comp-info-ok')?.addEventListener('click', () => {
          this.sound.playClick();
          this.closeInfoModal();
        });
      },
    );
  }

  private showHazardInfoModal(hazardId: HazardId): void {
    const h = HAZARDS[hazardId];
    this.openInfoModal(
      `Hazard: ${h.name}`,
      `
        <p class="brief-text" style="font-size:14px;">${h.kidSummary}</p>
        <div class="edu-callout" style="border-left-color:#34d399;">
          <strong style="color:#34d399;">Engineering Solution</strong>
          ${h.solutionHint}
        </div>
        <div class="edu-callout">
          <strong>Real-World Space Fact</strong>
          ${h.realWorldNote}
        </div>
      `,
      `<button class="btn-primary" id="haz-info-ok">Got It</button>`,
      () => {
        document.getElementById('haz-info-ok')?.addEventListener('click', () => {
          this.sound.playClick();
          this.closeInfoModal();
        });
      },
    );
  }

  private openInfoModal(title: string, bodyHtml: string, footHtml: string, onMount?: () => void): void {
    const modal = document.getElementById('info-modal');
    const titleEl = document.getElementById('info-modal-title');
    const bodyEl = document.getElementById('info-modal-body');
    const footEl = document.getElementById('info-modal-foot');
    if (!modal || !titleEl || !bodyEl || !footEl) return;

    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    footEl.innerHTML = footHtml;
    modal.classList.remove('hidden');
    onMount?.();
  }

  private closeInfoModal(): void {
    document.getElementById('info-modal')?.classList.add('hidden');
  }

  private openMissionsModal(): void {
    const modal = document.getElementById('missions-modal');
    const grid = document.getElementById('mission-grid');
    const banner = document.getElementById('hof-rank-banner');
    if (!modal || !grid || !banner) return;

    const completedCount = Object.values(this.save.results).filter((r) => r.completed).length;
    const totalStars = Object.values(this.save.results).reduce((s, r) => s + (r.stars || 0), 0);
    let rank = 'Junior Systems Apprentice';
    if (completedCount >= 10) rank = 'Grand Flagship Probe Architect';
    else if (completedCount >= 7) rank = 'Deep Space Chief Engineer';
    else if (completedCount >= 4) rank = 'Planetary Systems Architect';
    else if (completedCount >= 1) rank = 'Orbital Flight Engineer';

    banner.innerHTML = `
      <strong>Architect Rank: ${rank}</strong>
      Completed: <b>${completedCount}/10</b> Missions • Stars Earned: <b>${totalStars}/30 ★</b> • Hall of Fame Score: <b>${this.save.totalScore}</b>
    `;

    grid.innerHTML = '';
    for (let i = 0; i < MISSIONS.length; i++) {
      const m = MISSIONS[i];
      const rec = this.save.results[m.id];
      const tile = document.createElement('button');
      tile.className = `mission-tile${i === this.missionIdx ? ' active' : ''}${rec?.completed ? ' done' : ''}`;
      const starsStr = rec?.completed
        ? '★'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars)
        : '☆☆☆';
      tile.innerHTML = `
        <div class="mission-tile-head">
          <span>MISSION ${String(m.index).padStart(2, '0')} • ${m.distanceAU}</span>
          <span class="stars-row">${starsStr}</span>
        </div>
        <div class="mission-tile-title">${m.title}</div>
        <div class="mission-tile-sub">${m.targetBody} • Cap: ${m.maxMassKg} kg • Sun: ${Math.round(m.solarFactor * 100)}%</div>
      `;
      tile.addEventListener('click', () => {
        this.sound.playClick();
        modal.classList.add('hidden');
        this.loadMission(i, true);
      });
      grid.appendChild(tile);
    }

    modal.classList.remove('hidden');
  }

  public startDryRun(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playLaunch();

    const evalRes = buildDryRunChecks(this.modules, this.mission);
    this.dryRunChecks = evalRes.checks;
    this.dryRunPassed = evalRes.passed;
    this.dryRunSummary = evalRes.summaryMessage;
    this.dryRunStars = evalRes.stars;
    this.dryRunScore = evalRes.score;
    this.dryRunTimer = 0;
    this.dryRunRevealed = 0;
    this.dryRunFinished = false;
    this.dryRunActive = true;

    const modal = document.getElementById('dryrun-modal');
    const title = document.getElementById('dryrun-modal-title');
    const summaryEl = document.getElementById('dryrun-summary');
    const checksEl = document.getElementById('dryrun-checks');
    const nextBtn = document.getElementById('dryrun-next-btn');

    if (title) title.textContent = `Dry-Run: ${this.mission.title} (${this.mission.targetBody})`;
    if (summaryEl) summaryEl.classList.add('hidden');
    if (nextBtn) nextBtn.classList.add('hidden');
    if (checksEl) checksEl.innerHTML = '';

    modal?.classList.remove('hidden');
    this.dryRunCanvas.start(this.mission, this.modules, this.dryRunChecks, this.dryRunPassed);
    requestAnimationFrame(() => this.dryRunCanvas.resize());
  }

  private closeDryRun(): void {
    this.dryRunActive = false;
    document.getElementById('dryrun-modal')?.classList.add('hidden');
  }

  private updateDryRun(dt: number): void {
    if (!this.dryRunActive) return;
    this.dryRunCanvas.update(dt);
    this.dryRunTimer += dt;

    const stepInterval = 0.55;
    const targetReveal = Math.min(this.dryRunChecks.length, Math.floor(this.dryRunTimer / stepInterval) + 1);

    if (targetReveal > this.dryRunRevealed) {
      const checksEl = document.getElementById('dryrun-checks');
      while (this.dryRunRevealed < targetReveal) {
        const chk = this.dryRunChecks[this.dryRunRevealed];
        this.dryRunRevealed++;
        if (chk.passed) this.sound.playStagePass();
        else this.sound.playStageFail();

        if (checksEl) {
          const div = document.createElement('div');
          div.className = `dryrun-item ${chk.passed ? 'pass' : 'fail'}`;
          div.innerHTML = `
            <div class="dryrun-item-title">
              <span>${chk.label}</span>
              <span>${chk.passed ? 'PASS ✓' : 'FAIL ✕'}</span>
            </div>
            <div style="font-size:12px;color:#cbd5e1;">${chk.detail}</div>
          `;
          checksEl.appendChild(div);
        }
      }
      this.dryRunCanvas.setStage(this.dryRunRevealed - 1, false);
    }

    if (!this.dryRunFinished && this.dryRunRevealed >= this.dryRunChecks.length && this.dryRunTimer >= this.dryRunChecks.length * stepInterval + 0.35) {
      this.dryRunFinished = true;
      this.dryRunCanvas.setStage(this.dryRunChecks.length - 1, true);

      const summaryEl = document.getElementById('dryrun-summary');
      const nextBtn = document.getElementById('dryrun-next-btn');
      if (summaryEl) {
        summaryEl.className = `dryrun-summary ${this.dryRunPassed ? 'pass' : 'fail'}`;
        summaryEl.textContent = this.dryRunSummary;
        summaryEl.classList.remove('hidden');
      }

      if (this.dryRunPassed) {
        this.sound.playSuccess();
        const telemetry = computeTelemetry(this.modules, this.mission);
        const prev = this.save.results[this.mission.id];
        this.save.results[this.mission.id] = {
          completed: true,
          bestScore: Math.max(prev?.bestScore ?? 0, this.dryRunScore),
          stars: Math.max(prev?.stars ?? 0, this.dryRunStars),
          bestMassKg: prev ? Math.min(prev.bestMassKg, telemetry.totalMassKg) : telemetry.totalMassKg,
        };
        this.save.totalScore = Object.values(this.save.results).reduce((s, r) => s + r.bestScore, 0);
        this.persistSave();
        this.syncWindowState();

        if (nextBtn) {
          nextBtn.textContent =
            this.missionIdx + 1 < MISSIONS.length ? 'Next Mission ▶' : 'View Hall of Fame ★';
          nextBtn.classList.remove('hidden');
        }
      } else {
        this.sound.playError();
      }
    }
  }

  private renderPalette(): void {
    const list = document.getElementById('palette-list');
    const tipEl = document.getElementById('selected-tip');
    if (!list) return;

    document.querySelectorAll<HTMLButtonElement>('.cat-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === this.activeCategory);
    });

    list.innerHTML = '';
    const filtered = COMPONENTS.filter((c) => c.category === this.activeCategory);
    for (const comp of filtered) {
      const effP = getEffectivePowerW(comp.id, this.mission);
      const card = document.createElement('div');
      card.className = `comp-card${this.selectedComponent === comp.id ? ' selected' : ''}`;
      card.draggable = true;

      const powerClass =
        comp.powerW > 0 ? (effP < 35 ? 'stat-warn' : 'stat-pos') : 'stat-neg';

      card.innerHTML = `
        <canvas class="comp-icon-canvas" width="44" height="44"></canvas>
        <div class="comp-meta">
          <div class="comp-name">${comp.name}</div>
          <div class="comp-stats">
            <span>${comp.massKg} kg</span>
            <span class="${powerClass}">${effP >= 0 ? '+' : ''}${effP} W</span>
          </div>
        </div>
        <button class="info-pill" title="Learn how ${comp.name} works">i</button>
      `;

      // Render crisp CAD schematic icon into mini canvas
      const miniCanvas = card.querySelector('canvas');
      if (miniCanvas) {
        const ctx = miniCanvas.getContext('2d');
        if (ctx) {
          drawComponentSchematic(ctx, comp.id, 22, 22, 16, 0);
        }
      }

      card.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('.info-pill')) return;
        this.sound.playClick();
        this.selectedComponent = comp.id;
        this.renderPalette();
        this.blueprint.setState(this.modules, this.mission, this.selectedComponent);
      });

      card.addEventListener('dragstart', () => {
        this.selectedComponent = comp.id;
        this.blueprint.setState(this.modules, this.mission, this.selectedComponent);
      });

      card.querySelector('.info-pill')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.sound.playClick();
        this.showComponentInfoModal(comp.id);
      });

      list.appendChild(card);
    }

    const sel = COMPONENT_MAP[this.selectedComponent];
    if (tipEl && sel) {
      tipEl.innerHTML = `<strong>${sel.name}:</strong> ${sel.kidSummary}`;
    }
  }

  private renderMissionPanel(): void {
    const m = this.mission;
    const t = computeTelemetry(this.modules, m);

    const setTxt = (id: string, txt: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };

    setTxt('hdr-mission-num', `MISSION ${String(m.index).padStart(2, '0')}/10`);
    setTxt('hdr-mission-title', m.title);
    setTxt('solar-eff-badge', `SUN ${Math.round(m.solarFactor * 100)}%`);
    setTxt('brief-target', `TARGET: ${m.targetBody.toUpperCase()}`);
    setTxt('brief-dist', m.distanceAU);
    setTxt('brief-summary', m.briefSummary);
    setTxt('brief-tip', `Tip: ${m.engineeringTip}`);

    // Top Mass & Power meters
    setTxt('hdr-mass-text', `${t.totalMassKg} / ${t.maxMassKg} kg`);
    const massBar = document.getElementById('hdr-mass-bar');
    if (massBar) {
      const pct = Math.min(100, (t.totalMassKg / t.maxMassKg) * 100);
      massBar.style.width = `${pct}%`;
      massBar.className = `meter-fill${!t.massOk ? ' danger' : pct > 85 ? ' warn' : ''}`;
    }

    setTxt('hdr-power-text', `${t.netPowerW >= 0 ? '+' : ''}${t.netPowerW} W`);
    const powerBar = document.getElementById('hdr-power-bar');
    if (powerBar) {
      const ratio =
        t.powerConsumedW > 0 ? Math.min(100, (t.powerGeneratedW / t.powerConsumedW) * 100) : 100;
      powerBar.style.width = `${ratio}%`;
      powerBar.className = `meter-fill${!t.powerOk ? ' danger' : t.netPowerW < 25 ? ' warn' : ''}`;
    }

    // Hazard chips
    const chips = document.getElementById('hazard-chips');
    if (chips) {
      chips.innerHTML = '';
      if (m.hazards.length === 0) {
        chips.innerHTML = `<span class="hazard-chip mitigated">✓ Mild Space Environment</span>`;
      } else {
        for (const hId of m.hazards) {
          const h = HAZARDS[hId];
          const mitigated =
            hId === 'dim_sunlight' ? t.powerOk : !t.unmitigatedHazards.includes(hId);
          const btn = document.createElement('button');
          btn.className = `hazard-chip${mitigated ? ' mitigated' : ''}`;
          btn.innerHTML = `<span>${h.icon} ${h.name}</span><span>${mitigated ? '✓' : '?'}</span>`;
          btn.addEventListener('click', () => {
            this.sound.playClick();
            this.showHazardInfoModal(hId);
          });
          chips.appendChild(btn);
        }
      }
    }

    // Pre-flight checklist
    const checklist = document.getElementById('preflight-checklist');
    if (checklist) {
      checklist.innerHTML = '';
      const addRow = (label: string, ok: boolean, statusText: string) => {
        const row = document.createElement('div');
        row.className = `check-row ${ok ? 'ok' : 'fail'}`;
        row.innerHTML = `<span>${label}</span><span class="check-status">${statusText}</span>`;
        checklist.appendChild(row);
      };

      addRow(`Mass ≤ ${m.maxMassKg} kg`, t.massOk, t.massOk ? 'OK' : 'OVER');
      addRow('Net Power ≥ 0 W', t.powerOk, t.powerOk ? 'OK' : 'LOW');
      addRow(
        m.requiredCommsTier === 2 ? 'High-Gain Dish (Deep Space)' : 'Radio Comms Antenna',
        t.commsOk,
        t.commsOk ? 'OK' : 'NEED',
      );

      for (const reqId of m.requiredComponents) {
        if (reqId === 'high_gain_dish') continue; // already shown above
        const def = COMPONENT_MAP[reqId];
        const has = !t.missingRequired.includes(reqId);
        addRow(def.name, has, has ? 'OK' : 'NEED');
      }
    }

    // Launch button highlight
    const launchBtn = document.getElementById('btn-launch');
    if (launchBtn) {
      launchBtn.classList.toggle('ready', t.readyForLaunch);
    }
  }

  private syncAllViews(): void {
    this.blueprint.setState(
      this.modules,
      this.mission,
      this.selectedComponent,
      this.screen === 'playing' ? { row: this.cursorRow, col: this.cursorCol } : null,
    );
    this.miniHolo.setModules(this.modules);
    this.fullHolo.setModules(this.modules);
    this.renderPalette();
    this.renderMissionPanel();
    this.syncWindowState();
  }

  private handleResize(): void {
    this.blueprint.resize();
    this.miniHolo.resize();
    if (!document.getElementById('holo-modal')?.classList.contains('hidden')) {
      this.fullHolo.resize();
    }
    if (this.dryRunActive) {
      this.dryRunCanvas.resize();
    }
  }

  private step(dt: number): void {
    if (this.paused) return;
    this.blueprint.update(dt);
    this.miniHolo.update(dt);
    if (!document.getElementById('holo-modal')?.classList.contains('hidden')) {
      this.fullHolo.update(dt);
    }
    if (this.dryRunActive) {
      this.updateDryRun(dt);
    }
  }

  private renderAll(): void {
    this.blueprint.render();
    this.miniHolo.render();
    if (!document.getElementById('holo-modal')?.classList.contains('hidden')) {
      this.fullHolo.render();
    }
    if (this.dryRunActive) {
      this.dryRunCanvas.render();
    }
  }

  private loop(ts: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.step(dt);
    this.renderAll();
    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private syncWindowState(): void {
    const t = computeTelemetry(this.modules, this.mission);
    if (!window.game) return;
    window.game.state = {
      screen: this.screen,
      score: this.save.totalScore,
      lives: 3,
      missionIndex: this.missionIdx + 1,
      missionId: this.mission.id,
      moduleCount: t.moduleCount,
      totalMassKg: t.totalMassKg,
      netPowerW: t.netPowerW,
      readyForLaunch: t.readyForLaunch,
      player: { x: this.cursorCol, y: this.cursorRow },
    };
  }

  private registerWindowHandle(): void {
    const t = computeTelemetry(this.modules, this.mission);
    window.game = {
      state: {
        screen: this.screen,
        score: this.save.totalScore,
        lives: 3,
        missionIndex: this.missionIdx + 1,
        missionId: this.mission.id,
        moduleCount: t.moduleCount,
        totalMassKg: t.totalMassKg,
        netPowerW: t.netPowerW,
        readyForLaunch: t.readyForLaunch,
        player: { x: 2, y: 2 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.renderAll();
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startMission: (index: number) => {
        this.loadMission(index, false);
      },
      placeComponent: (row: number, col: number, id: ComponentId) => {
        if (row === 2 && col === 2) return false;
        this.selectedComponent = id;
        this.handleCellClick(row, col);
        return true;
      },
      runDryRun: () => {
        this.startDryRun();
      },
    };
  }
}

const app = new SolarProbeArchitectApp();
void app.boot();
