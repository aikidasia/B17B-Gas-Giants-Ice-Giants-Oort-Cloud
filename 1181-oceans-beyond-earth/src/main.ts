import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { OceanAudio } from './audio';
import { CONCEPT_POPUPS, GLOSSARY_TERMS, TUTORIAL_STEPS } from './data/education';
import { TOTAL_SOLAR_SYSTEM_WATER_X, WORLDS, WORLD_BY_ID } from './data/worlds';
import { OceanRenderer, ScaleFlashEffect, SonarPulse } from './renderer';
import {
  LabMode,
  SaveData,
  ScreenState,
  WorldData,
  WorldId,
  WorldProgress,
} from './types';

const SAVE_KEY = 'oceans_beyond_earth_v1';

function createInitialWorldProgress(): Record<WorldId, WorldProgress> {
  const map = {} as Record<WorldId, WorldProgress>;
  for (const w of WORLDS) {
    map[w.id] = {
      stackedWaterX: 0,
      volumeLogged: false,
      discoveredHotspots: [],
      depthScanned: false,
      quizPassed: false,
    };
  }
  return map;
}

function createDefaultSave(): SaveData {
  return {
    schemaVersion: 1,
    unlockedWorlds: ['earth'],
    activeWorld: 'earth',
    activeMode: 'volume',
    worldProgress: createInitialWorldProgress(),
    seenConcepts: [],
    tutorialDone: false,
    userRanking: ['earth'],
    rankingVerified: false,
    score: 0,
  };
}

class OceansBeyondEarthApp {
  private canvas: HTMLCanvasElement;
  private renderer: OceanRenderer;
  private audio = new OceanAudio();

  private screen: ScreenState = 'title';
  private save: SaveData = createDefaultSave();
  private probeDepthKm = 2;
  private isDraggingProbe = false;
  private lastSonarPingDepth = -999;

  private time = 0;
  private paused = false;
  private lastRafMs = 0;
  private scaleFlash: ScaleFlashEffect = {
    active: false,
    elapsed: 0,
    duration: 2.8,
    label: '',
  };
  private sonarPulses: SonarPulse[] = [];

  // Modal state
  private tutorialStepIndex: number | null = null;
  private activeQuizWorld: WorldId | null = null;
  private activeQuizIndex = 0;
  private quizFeedback: { type: 'hint' | 'correct'; text: string } | null = null;

  // DOM refs
  private titleOverlay: HTMLElement;
  private labPanel: HTMLElement;
  private worldStrip: HTMLElement;
  private hudScore: HTMLElement;
  private hudMissionProgress: HTMLElement;
  private btnMute: HTMLButtonElement;
  private modalBackdrop: HTMLElement;
  private modalCard: HTMLElement;
  private toastBanner: HTMLElement;
  private toastTimer: number | null = null;
  private modeTabs: NodeListOf<HTMLButtonElement>;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.titleOverlay = document.getElementById('title-overlay') as HTMLElement;
    this.labPanel = document.getElementById('lab-panel') as HTMLElement;
    this.worldStrip = document.getElementById('world-strip') as HTMLElement;
    this.hudScore = document.getElementById('hud-score') as HTMLElement;
    this.hudMissionProgress = document.getElementById('hud-mission-progress') as HTMLElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.modalBackdrop = document.getElementById('modal-backdrop') as HTMLElement;
    this.modalCard = document.getElementById('modal-card') as HTMLElement;
    this.toastBanner = document.getElementById('toast-banner') as HTMLElement;
    this.modeTabs = document.querySelectorAll<HTMLButtonElement>('.mode-tab');

    this.renderer = new OceanRenderer(this.canvas);
    this.bindEvents();
    this.registerWindowHandle();
    this.hydrateAndStart();
  }

  private async hydrateAndStart(): Promise<void> {
    this.audio.init();
    try {
      const loaded = await loadState<Partial<SaveData>>(SAVE_KEY, {});
      this.save = this.mergeSave(loaded);
    } catch {
      this.save = createDefaultSave();
    }

    registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12000, key: SAVE_KEY });
    this.syncMuteLabel();
    this.renderAllUI();
    this.syncWindowState();

    this.lastRafMs = performance.now();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  private mergeSave(raw: Partial<SaveData> | null | undefined): SaveData {
    const def = createDefaultSave();
    if (!raw || typeof raw !== 'object') return def;

    const unlocked: WorldId[] = Array.isArray(raw.unlockedWorlds)
      ? raw.unlockedWorlds.filter((id): id is WorldId => Boolean(WORLD_BY_ID[id as WorldId]))
      : ['earth'];
    if (!unlocked.includes('earth')) unlocked.unshift('earth');

    const activeWorld: WorldId =
      raw.activeWorld && unlocked.includes(raw.activeWorld) ? raw.activeWorld : 'earth';
    const activeMode: LabMode =
      raw.activeMode === 'depth' || raw.activeMode === 'habitability' ? raw.activeMode : 'volume';

    const progress = createInitialWorldProgress();
    if (raw.worldProgress && typeof raw.worldProgress === 'object') {
      for (const w of WORLDS) {
        const wp = raw.worldProgress[w.id];
        if (wp && typeof wp === 'object') {
          progress[w.id] = {
            stackedWaterX: Number.isFinite(wp.stackedWaterX) ? Math.max(0, wp.stackedWaterX) : 0,
            volumeLogged: Boolean(wp.volumeLogged),
            discoveredHotspots: Array.isArray(wp.discoveredHotspots) ? [...wp.discoveredHotspots] : [],
            depthScanned: Boolean(wp.depthScanned),
            quizPassed: Boolean(wp.quizPassed),
          };
        }
      }
    }

    const ranking: WorldId[] = [];
    if (Array.isArray(raw.userRanking)) {
      for (const id of raw.userRanking) {
        if (unlocked.includes(id) && !ranking.includes(id)) ranking.push(id);
      }
    }
    for (const id of unlocked) {
      if (!ranking.includes(id)) ranking.push(id);
    }

    const safeScore = typeof raw.score === 'number' && Number.isFinite(raw.score) ? Math.max(0, raw.score) : 0;

    return {
      schemaVersion: 1,
      unlockedWorlds: unlocked,
      activeWorld,
      activeMode,
      worldProgress: progress,
      seenConcepts: Array.isArray(raw.seenConcepts) ? [...raw.seenConcepts] : [],
      tutorialDone: Boolean(raw.tutorialDone),
      userRanking: ranking,
      rankingVerified: Boolean(raw.rankingVerified),
      score: safeScore,
    };
  }

  private persist(): void {
    saveState(SAVE_KEY, this.save).catch(() => {
      // Ignore transient storage write errors
    });
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.renderer.resize());

    document.getElementById('btn-start-mission')?.addEventListener('click', () => {
      this.startMission();
    });

    document.getElementById('btn-title-glossary')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.openGlossaryModal();
    });

    this.modeTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode as LabMode;
        this.setMode(mode);
      });
    });

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.openGlossaryModal();
    });

    document.getElementById('btn-tutorial')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.startTutorial();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.syncMuteLabel();
    });

    // Canvas direct interaction: tap water sphere to stack, or drag Sonar Probe in depth mode
    this.canvas.addEventListener('pointerdown', (e) => this.handleCanvasPointerDown(e));
    window.addEventListener('pointermove', (e) => this.handleCanvasPointerMove(e));
    window.addEventListener('pointerup', () => {
      this.isDraggingProbe = false;
    });

    // Keyboard accessibility & quick shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startMission();
        return;
      }
      if (this.screen !== 'playing') return;
      if (!this.modalBackdrop.classList.contains('hidden')) {
        if (e.key === 'Escape') this.closeModal();
        return;
      }
      if (e.key === '1') this.setMode('volume');
      if (e.key === '2') this.setMode('depth');
      if (e.key === '3') this.setMode('habitability');
      if (this.save.activeMode === 'depth') {
        const w = WORLD_BY_ID[this.save.activeWorld];
        if (e.key === 'ArrowDown' || e.key === 's') {
          this.setProbeDepth(this.probeDepthKm + w.maxDepthKm * 0.08, true);
        } else if (e.key === 'ArrowUp' || e.key === 'w') {
          this.setProbeDepth(this.probeDepthKm - w.maxDepthKm * 0.08, true);
        }
      } else if (this.save.activeMode === 'volume' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        const w = WORLD_BY_ID[this.save.activeWorld];
        this.addWaterSphere(w.sphereStepX);
      }
    });

    // Delegate glossary link clicks inside panel & modals
    document.body.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      const glossaryBtn = target?.closest<HTMLElement>('[data-glossary-id]');
      if (glossaryBtn) {
        const termId = glossaryBtn.dataset.glossaryId;
        if (termId) {
          this.audio.playClick();
          this.openGlossaryModal(termId);
        }
      }
    });
  }

  private handleCanvasPointerDown(e: PointerEvent): void {
    if (this.screen !== 'playing') return;
    if (!this.modalBackdrop.classList.contains('hidden')) return;
    this.audio.unlockAndStartBgm();

    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (this.save.activeMode === 'depth') {
      const col = this.renderer.depthColumnRect;
      if (x >= col.x - 30 && x <= col.x + col.w + 30 && y >= col.y - 16 && y <= col.y + col.h + 16) {
        this.isDraggingProbe = true;
        this.updateProbeFromY(y, true);
      }
    } else if (this.save.activeMode === 'volume') {
      const t = this.renderer.volumeTapTarget;
      const dist = Math.hypot(x - t.x, y - t.y);
      if (dist <= t.r) {
        const w = WORLD_BY_ID[this.save.activeWorld];
        this.addWaterSphere(w.sphereStepX);
      }
    }
  }

  private handleCanvasPointerMove(e: PointerEvent): void {
    if (!this.isDraggingProbe || this.save.activeMode !== 'depth') return;
    const rect = this.canvas.getBoundingClientRect();
    const y = e.clientY - rect.top;
    this.updateProbeFromY(y, false);
  }

  private updateProbeFromY(y: number, forcePing: boolean): void {
    const col = this.renderer.depthColumnRect;
    const frac = Math.max(0, Math.min(1, (y - col.y) / Math.max(1, col.h)));
    const w = WORLD_BY_ID[this.save.activeWorld];
    this.setProbeDepth(frac * w.maxDepthKm, forcePing);
  }

  private setProbeDepth(km: number, forcePing: boolean): void {
    const w = WORLD_BY_ID[this.save.activeWorld];
    this.probeDepthKm = Math.max(0, Math.min(w.maxDepthKm, km));
    const frac = this.probeDepthKm / Math.max(1, w.maxDepthKm);

    if (forcePing || Math.abs(this.probeDepthKm - this.lastSonarPingDepth) >= w.maxDepthKm * 0.14) {
      this.lastSonarPingDepth = this.probeDepthKm;
      this.audio.playSonarPing(frac);
      const col = this.renderer.depthColumnRect;
      this.sonarPulses.push({
        x: col.x + col.w * 0.5,
        y: col.y + frac * col.h,
        age: 0,
        maxAge: 0.9,
      });
    }

    // Check hotspot discovery
    const wp = this.save.worldProgress[w.id];
    const tolerance = Math.max(2.5, w.maxDepthKm * 0.09);
    let newlyFound = false;
    for (const hs of w.hotspots) {
      if (!wp.discoveredHotspots.includes(hs.id) && Math.abs(this.probeDepthKm - hs.depthKm) <= tolerance) {
        wp.discoveredHotspots.push(hs.id);
        this.save.score += 35;
        newlyFound = true;
        this.audio.playQuizCorrect();
        this.showToast(`Sonar Discovery: ${hs.label}! (+35 LOG)`);
      }
    }

    if (!wp.depthScanned && wp.discoveredHotspots.length >= w.hotspots.length) {
      wp.depthScanned = true;
      this.save.score += 50;
      this.showToast(`${w.name} Ocean Profile Complete! Quiz Ready!`);
      this.persist();
    } else if (newlyFound) {
      this.persist();
    }

    this.renderLabPanel();
    this.renderWorldStrip();
    this.syncWindowState();
  }

  private startMission(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playWorldUnlock();
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    document.getElementById('ui-root')?.classList.remove('hud-hidden');
    this.renderAllUI();
    this.syncWindowState();

    if (!this.save.tutorialDone) {
      this.startTutorial();
    } else {
      this.maybeShowConceptPopup(this.save.activeMode);
    }
  }

  private setMode(mode: LabMode): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.save.activeMode = mode;
    if (mode === 'depth') {
      const w = WORLD_BY_ID[this.save.activeWorld];
      this.probeDepthKm = Math.min(w.maxDepthKm * 0.15, w.maxDepthKm);
    }
    this.renderAllUI();
    this.persist();
    this.syncWindowState();
    this.maybeShowConceptPopup(mode);
  }

  private selectWorld(worldId: WorldId): void {
    this.audio.unlockAndStartBgm();
    if (!this.save.unlockedWorlds.includes(worldId)) {
      this.audio.playQuizHint();
      this.showToast(`Complete the previous world’s Habitability Quiz to unlock ${WORLD_BY_ID[worldId].name}!`);
      return;
    }
    this.audio.playClick();
    this.save.activeWorld = worldId;
    const w = WORLD_BY_ID[worldId];
    this.probeDepthKm = Math.min(w.maxDepthKm * 0.15, w.maxDepthKm);
    this.scaleFlash.active = false;
    this.renderAllUI();
    this.persist();
    this.syncWindowState();
  }

  private addWaterSphere(amountX: number): void {
    this.audio.unlockAndStartBgm();
    const w = WORLD_BY_ID[this.save.activeWorld];
    const wp = this.save.worldProgress[w.id];

    const prev = wp.stackedWaterX;
    const next = Math.min(w.waterVolumeEarthX, Math.round((prev + amountX) * 1000) / 1000);
    if (next <= prev && wp.volumeLogged) {
      this.triggerScaleFlash(w);
      return;
    }

    wp.stackedWaterX = next;
    const stepIdx = Math.round(next / Math.max(0.01, w.sphereStepX));
    this.audio.playSphereStack(stepIdx);

    if (next >= w.waterVolumeEarthX - 0.001) {
      wp.stackedWaterX = w.waterVolumeEarthX;
      if (!wp.volumeLogged) {
        wp.volumeLogged = true;
        this.save.score += 60;
        this.showToast(`Logged ${w.name}: ${w.waterRangeLabel} (+60 LOG)`);
      }
      this.triggerScaleFlash(w);
      this.persist();
    }

    this.renderAllUI();
    this.syncWindowState();
  }

  private resetWaterStack(): void {
    const w = WORLD_BY_ID[this.save.activeWorld];
    const wp = this.save.worldProgress[w.id];
    wp.stackedWaterX = 0;
    this.audio.playClick();
    this.renderLabPanel();
    this.syncWindowState();
  }

  private triggerScaleFlash(w: WorldData): void {
    this.audio.playScaleFlash();
    this.scaleFlash = {
      active: true,
      elapsed: 0,
      duration: 2.8,
      label: `${w.name.toUpperCase()}: ${w.waterRangeLabel}`,
    };
  }

  private maybeShowConceptPopup(conceptId: string): void {
    if (!this.save.tutorialDone) return;
    if (this.save.seenConcepts.includes(conceptId)) return;
    const popup = CONCEPT_POPUPS[conceptId];
    if (!popup) return;

    this.save.seenConcepts.push(conceptId);
    this.persist();

    this.modalCard.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="panel-kicker">${popup.kicker}</div>
          <h2 class="modal-title">${popup.title}</h2>
        </div>
      </div>
      <div class="modal-body">
        <p>${popup.body}</p>
        <div class="hint-box"><strong>Plain-Language Picture:</strong> ${popup.analogy}</div>
        <div class="workflow-tag"><strong>Real-World Science Tool:</strong> ${popup.realWorldTool}</div>
      </div>
      <div class="modal-footer">
        <button id="modal-concept-ok" class="btn-primary" type="button">Got It — Continue Lab</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('modal-concept-ok')?.addEventListener('click', () => {
      this.audio.playClick();
      this.closeModal();
    });
  }

  private startTutorial(): void {
    this.tutorialStepIndex = 0;
    this.save.activeMode = 'volume';
    this.renderAllUI();
  }

  private renderTutorialBannerHtml(): string {
    if (this.tutorialStepIndex === null) return '';
    const step = TUTORIAL_STEPS[this.tutorialStepIndex];
    const isLast = this.tutorialStepIndex >= TUTORIAL_STEPS.length - 1;
    return `
      <div class="tutorial-banner" role="region" aria-label="Interactive Tutorial">
        <div class="tut-kicker">${step.kicker}</div>
        <div class="tut-title">${step.title}</div>
        <div class="tut-body">${step.body}</div>
        <div class="tut-actions">
          <button id="tut-skip" class="btn-secondary" type="button">Skip</button>
          <button id="tut-next" class="btn-primary" type="button">${isLast ? 'Finish Guide' : 'Next →'}</button>
        </div>
      </div>
    `;
  }

  private bindTutorialBannerEvents(): void {
    document.getElementById('tut-skip')?.addEventListener('click', () => {
      this.audio.playClick();
      this.finishTutorial();
    });
    document.getElementById('tut-next')?.addEventListener('click', () => {
      this.audio.playClick();
      if (this.tutorialStepIndex === null) return;
      if (this.tutorialStepIndex >= TUTORIAL_STEPS.length - 1) {
        this.finishTutorial();
      } else {
        this.tutorialStepIndex += 1;
        const step = TUTORIAL_STEPS[this.tutorialStepIndex];
        if (step.highlightMode) {
          this.save.activeMode = step.highlightMode;
        }
        this.renderAllUI();
      }
    });
  }

  private finishTutorial(): void {
    this.tutorialStepIndex = null;
    this.save.tutorialDone = true;
    this.save.activeMode = 'volume';
    this.renderAllUI();
    this.persist();
  }

  private openQuizModal(worldId: WorldId): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.activeQuizWorld = worldId;
    this.activeQuizIndex = 0;
    this.quizFeedback = null;
    this.renderQuizModal();
  }

  private renderQuizModal(): void {
    if (!this.activeQuizWorld) return;
    const world = WORLD_BY_ID[this.activeQuizWorld];
    const q = world.quiz[this.activeQuizIndex];
    const total = world.quiz.length;

    const nextWorld = WORLDS[world.order + 1];
    const unlockCopy = nextWorld
      ? `Pass this quiz to unlock ${nextWorld.name}!`
      : 'Final Frontier Quiz — Complete your Solar System Water Inventory!';

    this.modalCard.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="panel-kicker">${world.name} Habitability Quiz • Question ${this.activeQuizIndex + 1} / ${total}</div>
          <h2 class="modal-title">${q.prompt}</h2>
        </div>
      </div>
      <div class="modal-body">
        <p style="font-size:12.5px; color:#7dd3fc;">${unlockCopy}</p>
        <div class="quiz-options">
          ${q.options
            .map(
              (opt, idx) => `
            <button class="quiz-opt ${
              this.quizFeedback?.type === 'correct' && idx === q.correctIndex ? 'correct' : ''
            }" data-opt="${idx}" type="button">${opt}</button>
          `
            )
            .join('')}
        </div>
        ${
          this.quizFeedback
            ? `<div class="hint-box ${this.quizFeedback.type === 'correct' ? 'success' : ''}" style="margin-top:10px;">
                 <strong>${this.quizFeedback.type === 'correct' ? 'Discovery Confirmed!' : 'Gentle Astrobiology Hint:'}</strong> ${this.quizFeedback.text}
               </div>`
            : ''
        }
      </div>
      <div class="modal-footer">
        <button id="quiz-close" class="btn-secondary" type="button">Back to Lab</button>
        ${
          this.quizFeedback?.type === 'correct'
            ? `<button id="quiz-continue" class="btn-primary" type="button">${
                this.activeQuizIndex + 1 < total
                  ? 'Next Question →'
                  : nextWorld
                    ? `Unlock ${nextWorld.name} →`
                    : 'Complete Inventory →'
              }</button>`
            : ''
        }
      </div>
    `;

    this.modalBackdrop.classList.remove('hidden');

    document.getElementById('quiz-close')?.addEventListener('click', () => {
      this.audio.playClick();
      this.closeModal();
    });

    this.modalCard.querySelectorAll<HTMLButtonElement>('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.quizFeedback?.type === 'correct') return;
        const idx = Number(btn.dataset.opt);
        if (idx === q.correctIndex) {
          this.audio.playQuizCorrect();
          this.quizFeedback = { type: 'correct', text: q.explanation };
          this.renderQuizModal();
        } else {
          this.audio.playQuizHint();
          btn.classList.add('wrong-try');
          this.quizFeedback = { type: 'hint', text: q.hint };
          this.renderQuizModal();
        }
      });
    });

    document.getElementById('quiz-continue')?.addEventListener('click', () => {
      if (this.activeQuizIndex + 1 < total) {
        this.audio.playClick();
        this.activeQuizIndex += 1;
        this.quizFeedback = null;
        this.renderQuizModal();
      } else {
        this.completeWorldQuiz(world);
      }
    });
  }

  private completeWorldQuiz(world: WorldData): void {
    const wp = this.save.worldProgress[world.id];
    if (!wp.quizPassed) {
      wp.quizPassed = true;
      this.save.score += 100;
    }

    const nextWorld = WORLDS[world.order + 1];
    this.closeModal();

    if (nextWorld) {
      if (!this.save.unlockedWorlds.includes(nextWorld.id)) {
        this.save.unlockedWorlds.push(nextWorld.id);
        this.save.userRanking.push(nextWorld.id);
        this.save.rankingVerified = false;
      }
      this.save.activeWorld = nextWorld.id;
      this.save.activeMode = 'volume';
      this.audio.playWorldUnlock();
      this.showToast(`Unlocked ${nextWorld.name}! Ready to measure its hidden ocean!`);
    } else {
      this.audio.playWorldUnlock();
      this.openVictoryModal();
    }

    this.persist();
    this.renderAllUI();
    this.syncWindowState();
  }

  private openVictoryModal(): void {
    const totalX = TOTAL_SOLAR_SYSTEM_WATER_X.toFixed(1);
    this.modalCard.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="panel-kicker">Mission Milestone • All 7 Ocean Worlds Surveyed</div>
          <h2 class="modal-title">Solar System Water Inventory Complete!</h2>
        </div>
      </div>
      <div class="modal-body">
        <p>Congratulations, Chief Astrobiology Oceanographer! Across these 7 worlds, you inventoried roughly <strong>${totalX}× Earth’s liquid oceans</strong>—and discovered that Earth holds less than 2% of the liquid water in our Solar System!</p>
        <div class="hint-box success">
          <strong>Key Scientific Takeaway:</strong> Ganymede is the wettest world (25×+ Earth), while Europa and Enceladus lead the search for extraterrestrial life because tidal heating connects their liquid oceans directly to warm, mineral-rich rocky seafloors.
        </div>
        <p style="margin-top:10px;">Keep exploring any world’s Pressure-Depth Diagram or refine your Habitability Ranking in Lab 3!</p>
      </div>
      <div class="modal-footer">
        <button id="victory-hab" class="btn-secondary" type="button">Open Habitability Lab</button>
        <button id="victory-ok" class="btn-primary" type="button">Keep Exploring</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');

    document.getElementById('victory-ok')?.addEventListener('click', () => {
      this.audio.playClick();
      this.closeModal();
    });
    document.getElementById('victory-hab')?.addEventListener('click', () => {
      this.audio.playClick();
      this.closeModal();
      this.setMode('habitability');
    });
  }

  private openGlossaryModal(focusTermId?: string): void {
    const terms = focusTermId
      ? [
          ...GLOSSARY_TERMS.filter((t) => t.id === focusTermId),
          ...GLOSSARY_TERMS.filter((t) => t.id !== focusTermId),
        ]
      : GLOSSARY_TERMS;

    this.modalCard.innerHTML = `
      <div class="modal-header">
        <div>
          <div class="panel-kicker">K–12 Plain-Language Field Guide</div>
          <h2 class="modal-title">Astrobiology & Oceanography Glossary</h2>
        </div>
      </div>
      <div class="modal-body">
        <div class="glossary-grid">
          ${terms
            .map(
              (t) => `
            <div class="glossary-entry" style="${
              t.id === focusTermId ? 'border-color:#fbbf24; background:rgba(245,158,11,0.14);' : ''
            }">
              <div class="term">${t.term}</div>
              <div class="def">${t.shortDef}</div>
              <div class="def" style="color:#fef3c7; margin-top:4px;"><em>Everyday picture:</em> ${t.kidFriendlyAnalogy}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
      <div class="modal-footer">
        <button id="glossary-close" class="btn-primary" type="button">Close Glossary</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');

    document.getElementById('glossary-close')?.addEventListener('click', () => {
      this.audio.playClick();
      this.closeModal();
    });
  }

  private closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
    this.activeQuizWorld = null;
    this.tutorialStepIndex = null;
  }

  private moveRankingItem(index: number, delta: number): void {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= this.save.userRanking.length) return;
    this.audio.playClick();
    const arr = [...this.save.userRanking];
    const tmp = arr[index];
    arr[index] = arr[nextIdx];
    arr[nextIdx] = tmp;
    this.save.userRanking = arr;
    this.save.rankingVerified = false;
    this.renderLabPanel();
    this.persist();
  }

  private verifyRanking(): void {
    const expected = [...this.save.unlockedWorlds].sort(
      (a, b) => WORLD_BY_ID[b].habitabilityScore - WORLD_BY_ID[a].habitabilityScore
    );
    const matches = this.save.userRanking.every((id, i) => id === expected[i]);
    if (matches) {
      this.audio.playWorldUnlock();
      if (!this.save.rankingVerified) {
        this.save.rankingVerified = true;
        this.save.score += 80;
        this.persist();
      }
      this.showToast('Perfect Habitability Ranking! Energy + Water + Rock Chemistry nailed! (+80 LOG)');
    } else {
      this.audio.playQuizHint();
      const topExpected = WORLD_BY_ID[expected[0]];
      this.showToast(
        `Close! Hint: ${topExpected.name} leads right now (${topExpected.habitabilityScore}/100) because of its strong energy + rock-water contact.`
      );
    }
    this.renderLabPanel();
    this.syncWindowState();
  }

  private renderAllUI(): void {
    this.hudScore.textContent = String(this.save.score);
    this.hudMissionProgress.textContent = `${this.save.unlockedWorlds.length} / ${WORLDS.length} Worlds Unlocked`;

    this.modeTabs.forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.mode === this.save.activeMode);
    });

    this.renderLabPanel();
    this.renderWorldStrip();
  }

  private renderWorldStrip(): void {
    this.worldStrip.innerHTML = WORLDS.map((w) => {
      const unlocked = this.save.unlockedWorlds.includes(w.id);
      const active = this.save.activeWorld === w.id;
      const wp = this.save.worldProgress[w.id];
      const completed = wp.volumeLogged && wp.depthScanned && wp.quizPassed;

      const sub = !unlocked
        ? 'Locked'
        : completed
          ? '✓ Surveyed'
          : wp.volumeLogged
            ? `${w.waterVolumeEarthX}× H₂O`
            : 'Ready';

      return `
        <button class="world-chip ${active ? 'active' : ''} ${unlocked ? '' : 'locked'} ${
        completed ? 'completed' : ''
      }" data-world="${w.id}" type="button" role="tab" aria-selected="${active}">
          <img src="${w.spritePath}" alt="${w.name}" />
          <span>
            ${w.name}
            <span class="chip-sub">${sub}</span>
          </span>
        </button>
      `;
    }).join('');

    this.worldStrip.querySelectorAll<HTMLButtonElement>('.world-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.world as WorldId;
        this.selectWorld(id);
      });
    });
  }

  private renderLabPanel(): void {
    const w = WORLD_BY_ID[this.save.activeWorld];
    const wp = this.save.worldProgress[w.id];
    const pct = Math.min(100, Math.round((wp.stackedWaterX / w.waterVolumeEarthX) * 100));

    const tutorialHtml = this.renderTutorialBannerHtml();

    if (this.save.activeMode === 'volume') {
      const stepLabel = w.sphereStepX < 1 ? `+${w.sphereStepX}× Sphere` : `+${w.sphereStepX}× Earth`;
      const bigBtn = w.sphereBigStepX
        ? `<button id="btn-stack-big" class="btn-secondary" type="button">+${w.sphereBigStepX}× Batch</button>`
        : '';

      const nextWorld = WORLDS[w.order + 1];
      const quizReady = wp.volumeLogged && wp.depthScanned;

      this.labPanel.innerHTML = `
        ${tutorialHtml}
        <div class="panel-kicker">${w.parentBody} • Water Volume Lab</div>
        <h2 class="panel-title">${w.name}</h2>
        <p class="panel-desc">${w.waterSummary}</p>

        <div class="metric-grid">
          <div class="metric-box">
            <span class="k">Target Volume</span>
            <span class="v mono">${w.waterRangeLabel.split(' ')[0]}</span>
          </div>
          <div class="metric-box">
            <span class="k">Logged Sphere</span>
            <span class="v mono">${pct}%</span>
          </div>
        </div>

        <div class="progress-bar-wrap" aria-label="Water volume logging progress">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>

        <div class="control-stack">
          <div class="control-row">
            <button id="btn-stack-step" class="btn-primary" type="button">${
              wp.volumeLogged ? 'Trigger Scale Flash' : stepLabel
            }</button>
            ${bigBtn}
          </div>
          ${
            wp.stackedWaterX > 0 && !wp.volumeLogged
              ? `<button id="btn-stack-reset" class="btn-secondary btn-small" type="button">Reset Sphere</button>`
              : ''
          }
        </div>

        <div class="workflow-tag">
          <strong>Spacecraft Data:</strong> ${w.instrumentNote}
          (<button class="glossary-link" data-glossary-id="subsurface-ocean" type="button">subsurface ocean</button>)
        </div>

        <div class="control-stack">
          <div class="checklist-row ${wp.volumeLogged ? 'done' : ''}">
            <span>${wp.volumeLogged ? '✓' : '○'}</span>
            <span>1. Match water sphere volume</span>
          </div>
          <div class="checklist-row ${wp.depthScanned ? 'done' : ''}">
            <span>${wp.depthScanned ? '✓' : '○'}</span>
            <span>2. Scan Ocean Depth hotspots (${wp.discoveredHotspots.length}/${w.hotspots.length})</span>
          </div>
          ${
            !wp.depthScanned
              ? `<button id="btn-go-depth" class="btn-secondary" type="button">Open Ocean Depth Diagram →</button>`
              : `<button id="btn-open-quiz" class="btn-primary ${wp.quizPassed ? 'btn-success' : 'btn-gold'}" type="button">${
                  wp.quizPassed
                    ? 'Replay Habitability Quiz ✓'
                    : nextWorld
                      ? `Take Quiz to Unlock ${nextWorld.name} →`
                      : 'Take Final Habitability Quiz →'
                }</button>`
          }
        </div>
      `;

      document.getElementById('btn-stack-step')?.addEventListener('click', () => {
        this.addWaterSphere(w.sphereStepX);
      });
      document.getElementById('btn-stack-big')?.addEventListener('click', () => {
        if (w.sphereBigStepX) this.addWaterSphere(w.sphereBigStepX);
      });
      document.getElementById('btn-stack-reset')?.addEventListener('click', () => {
        this.resetWaterStack();
      });
      document.getElementById('btn-go-depth')?.addEventListener('click', () => {
        this.setMode('depth');
      });
      document.getElementById('btn-open-quiz')?.addEventListener('click', () => {
        this.openQuizModal(w.id);
      });
      this.bindTutorialBannerEvents();
      if (quizReady && !wp.quizPassed) {
        // Quiz button is already highlighted in gold
      }
      return;
    }

    if (this.save.activeMode === 'depth') {
      const frac = this.probeDepthKm / Math.max(1, w.maxDepthKm);
      const currentPressureMpa = Math.round(frac * w.maxPressureMpa * 10) / 10;
      const currentAtm = Math.round(currentPressureMpa * 9.87);
      const nextWorld = WORLDS[w.order + 1];

      let currentZone = 'Rocky Core';
      if (this.probeDepthKm <= w.iceShellKm && w.iceShellKm > 0) {
        currentZone = 'Frozen Ice Shell';
      } else if (this.probeDepthKm <= w.iceShellKm + w.oceanDepthKm) {
        currentZone = 'Liquid Ocean';
      } else if (w.highPressureIceKm > 0 && this.probeDepthKm <= w.iceShellKm + w.oceanDepthKm + w.highPressureIceKm) {
        currentZone = 'High-Pressure Ice';
      }

      this.labPanel.innerHTML = `
        ${tutorialHtml}
        <div class="panel-kicker">${w.name} • Pressure-Depth Sonar</div>
        <h2 class="panel-title">Depth: <span class="mono">${Math.round(this.probeDepthKm)} km</span></h2>

        <div class="depth-slider-wrap">
          <div style="display:flex; justify-content:space-between; font-size:12px; color:#bae6fd;">
            <span>Drag Sonar Probe or Slide</span>
            <span class="mono">${currentZone}</span>
          </div>
          <input id="depth-slider" type="range" min="0" max="${w.maxDepthKm}" step="${
        w.maxDepthKm <= 60 ? 0.5 : 2
      }" value="${this.probeDepthKm}" aria-label="Sonar probe depth in kilometers" />
        </div>

        <div class="metric-grid">
          <div class="metric-box">
            <span class="k">Pressure (<button class="glossary-link" data-glossary-id="megapascals" type="button">MPa</button>)</span>
            <span class="v mono">${currentPressureMpa} MPa</span>
          </div>
          <div class="metric-box">
            <span class="k">Earth Atmospheres</span>
            <span class="v mono">~${currentAtm.toLocaleString()}×</span>
          </div>
        </div>

        <p class="panel-desc">${w.pressureAnalogy}</p>

        <div class="workflow-tag">
          <strong>Seafloor:</strong> ${w.seafloorSummary}
        </div>

        <div class="control-stack">
          <div class="panel-kicker">Sonar Hotspots (${wp.discoveredHotspots.length}/${w.hotspots.length})</div>
          ${w.hotspots
            .map((hs) => {
              const found = wp.discoveredHotspots.includes(hs.id);
              return `
              <div class="checklist-row ${found ? 'done' : ''}" style="flex-direction:column; align-items:flex-start; gap:3px;">
                <div><strong>${found ? '✓' : '◎'} ${hs.label}</strong> <span class="mono" style="font-size:11px; color:#7dd3fc;">(${hs.depthKm} km)</span></div>
                <div style="font-size:12px; color:#bae6fd;">${
                  found ? hs.detail : 'Move the Sonar Probe to this depth to scan!'
                }</div>
                ${
                  found && hs.glossaryTermId
                    ? `<button class="glossary-link" data-glossary-id="${hs.glossaryTermId}" type="button" style="font-size:12px;">Define term →</button>`
                    : ''
                }
              </div>
            `;
            })
            .join('')}
        </div>

        ${
          wp.depthScanned
            ? `<button id="btn-depth-quiz" class="btn-primary ${wp.quizPassed ? 'btn-success' : 'btn-gold'}" type="button">${
                wp.quizPassed
                  ? 'Replay Habitability Quiz ✓'
                  : nextWorld
                    ? `Take Quiz to Unlock ${nextWorld.name} →`
                    : 'Take Final Quiz →'
              }</button>`
            : `<button id="btn-autoscan" class="btn-secondary btn-small" type="button">Jump Probe to Next Hotspot</button>`
        }
      `;

      const slider = document.getElementById('depth-slider') as HTMLInputElement | null;
      slider?.addEventListener('input', () => {
        this.setProbeDepth(Number(slider.value), false);
      });

      document.getElementById('btn-autoscan')?.addEventListener('click', () => {
        const nextHs = w.hotspots.find((hs) => !wp.discoveredHotspots.includes(hs.id));
        if (nextHs) {
          this.setProbeDepth(nextHs.depthKm, true);
        }
      });

      document.getElementById('btn-depth-quiz')?.addEventListener('click', () => {
        this.openQuizModal(w.id);
      });
      this.bindTutorialBannerEvents();
      return;
    }

    // Mode 3: Habitability Ranking (Energy + Water)
    const expectedOrder = [...this.save.unlockedWorlds].sort(
      (a, b) => WORLD_BY_ID[b].habitabilityScore - WORLD_BY_ID[a].habitabilityScore
    );

    this.labPanel.innerHTML = `
      ${tutorialHtml}
      <div class="panel-kicker">Astrobiology Lab • Energy + Water</div>
      <h2 class="panel-title">Habitability Ranking</h2>
      <p class="panel-desc">
        Rank your unlocked worlds from <strong>#1 Most Habitable</strong> to lowest by combining <strong>Liquid Water</strong> +
        <button class="glossary-link" data-glossary-id="tidal-heating" type="button">Energy</button> +
        <button class="glossary-link" data-glossary-id="hydrothermal-vents" type="button">Rock Contact</button>.
      </p>

      <div class="rank-list">
        ${this.save.userRanking
          .map((id, idx) => {
            const rw = WORLD_BY_ID[id];
            const isMatched = this.save.rankingVerified && expectedOrder[idx] === id;
            return `
            <div class="rank-item ${isMatched ? 'matched' : ''}">
              <div class="rank-num mono">#${idx + 1}</div>
              <div class="rank-info">
                <div class="rank-name">${rw.name} <span class="mono" style="color:#fbbf24; font-size:12px;">(${rw.habitabilityScore}/100)</span></div>
                <div class="rank-meta">${rw.waterVolumeEarthX}× H₂O • ${rw.energySources[0]}</div>
              </div>
              <div class="rank-btns">
                <button class="icon-btn" data-rank-up="${idx}" ${idx === 0 ? 'disabled' : ''} type="button" aria-label="Move ${rw.name} up">↑</button>
                <button class="icon-btn" data-rank-down="${idx}" ${
              idx === this.save.userRanking.length - 1 ? 'disabled' : ''
            } type="button" aria-label="Move ${rw.name} down">↓</button>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>

      <button id="btn-verify-rank" class="btn-primary ${
        this.save.rankingVerified ? 'btn-success' : ''
      }" type="button">${
      this.save.rankingVerified ? 'Ranking Verified ✓' : 'Check Habitability Ranking'
    }</button>

      <div class="workflow-tag">
        <strong>${w.name} Energy Budget:</strong> ${w.energySources.join(' • ')}. ${w.habitabilityNote}
      </div>
    `;

    this.labPanel.querySelectorAll<HTMLButtonElement>('[data-rank-up]').forEach((btn) => {
      btn.addEventListener('click', () => this.moveRankingItem(Number(btn.dataset.rankUp), -1));
    });
    this.labPanel.querySelectorAll<HTMLButtonElement>('[data-rank-down]').forEach((btn) => {
      btn.addEventListener('click', () => this.moveRankingItem(Number(btn.dataset.rankDown), 1));
    });
    document.getElementById('btn-verify-rank')?.addEventListener('click', () => {
      this.verifyRanking();
    });
    this.bindTutorialBannerEvents();
  }

  private showToast(msg: string): void {
    this.toastBanner.textContent = msg;
    this.toastBanner.classList.add('show');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('show');
    }, 3400);
  }

  private syncMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Sound: Off' : 'Sound: On';
  }

  private step(dt: number): void {
    if (this.paused) return;
    this.time += dt;

    if (this.scaleFlash.active) {
      this.scaleFlash.elapsed += dt;
      if (this.scaleFlash.elapsed >= this.scaleFlash.duration) {
        this.scaleFlash.active = false;
      }
    }

    for (let i = this.sonarPulses.length - 1; i >= 0; i--) {
      this.sonarPulses[i].age += dt;
      if (this.sonarPulses[i].age >= this.sonarPulses[i].maxAge) {
        this.sonarPulses.splice(i, 1);
      }
    }
  }

  private loop(nowMs: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastRafMs) / 1000));
    this.lastRafMs = nowMs;

    this.step(dt);
    this.renderer.render(
      {
        screen: this.screen,
        activeWorld: this.save.activeWorld,
        activeMode: this.save.activeMode,
        unlockedWorlds: this.save.unlockedWorlds,
        worldProgress: this.save.worldProgress,
        probeDepthKm: this.probeDepthKm,
        scaleFlash: this.scaleFlash,
        sonarPulses: this.sonarPulses,
        time: this.time,
      },
      dt
    );

    requestAnimationFrame((ts) => this.loop(ts));
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const progressVals = Object.values(this.save.worldProgress);
    window.game.state = {
      screen: this.screen,
      score: this.save.score,
      lives: 1,
      player: {
        activeWorld: this.save.activeWorld,
        activeMode: this.save.activeMode,
        unlockedCount: this.save.unlockedWorlds.length,
        loggedVolumes: progressVals.filter((p) => p.volumeLogged).length,
        scannedDepths: progressVals.filter((p) => p.depthScanned).length,
        quizzesPassed: progressVals.filter((p) => p.quizPassed).length,
        probeDepthKm: Math.round(this.probeDepthKm * 10) / 10,
      },
    };
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: 0,
        lives: 1,
        player: {
          activeWorld: 'earth',
          activeMode: 'volume',
          unlockedCount: 1,
          loggedVolumes: 0,
          scannedDepths: 0,
          quizzesPassed: 0,
          probeDepthKm: this.probeDepthKm,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.step(dt);
        }
        this.renderer.render(
          {
            screen: this.screen,
            activeWorld: this.save.activeWorld,
            activeMode: this.save.activeMode,
            unlockedWorlds: this.save.unlockedWorlds,
            worldProgress: this.save.worldProgress,
            probeDepthKm: this.probeDepthKm,
            scaleFlash: this.scaleFlash,
            sonarPulses: this.sonarPulses,
            time: this.time,
          },
          dt
        );
        this.syncWindowState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new OceansBeyondEarthApp();
});
