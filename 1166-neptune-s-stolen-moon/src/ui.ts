import { gameAudio } from './audio';
import {
  CONCEPT_DIALOGS,
  GLOSSARY_TERMS,
  HISTORICAL_CHAPTERS,
  TUTORIAL_STEPS,
  UPGRADE_ITEMS,
} from './content';
import { gameStore } from './store';
import type { GamePhase } from './types';

export interface UiCallbacks {
  onStartMission: () => void;
  onSwitchPhase: (phase: GamePhase) => void;
  onCaptureAimChange: (angleDeg: number, speed: number) => void;
  onLaunchBinary: () => void;
  onResetCapture: () => void;
  onToggleHint: () => boolean;
  onTouchBoostChange: (held: boolean) => void;
  onTidalParamsChange: (drag: number, timeScale: number) => void;
  onToggleTidalRun: () => boolean;
  onResetTidal: () => void;
}

export class GameUI {
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private uiRoot = document.getElementById('ui-root') as HTMLElement;
  private objectiveBar = document.getElementById('objective-bar') as HTMLElement;
  private toastBanner = document.getElementById('toast-banner') as HTMLElement;
  private modalBackdrop = document.getElementById('modal-backdrop') as HTMLElement;
  private modalBox = document.getElementById('modal-box') as HTMLElement;

  private hudData = document.getElementById('hud-data') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;
  private hudChapters = document.getElementById('hud-chapters') as HTMLElement;

  private controlsCapture = document.getElementById('controls-capture') as HTMLElement;
  private controlsSurface = document.getElementById('controls-surface') as HTMLElement;
  private controlsTidal = document.getElementById('controls-tidal') as HTMLElement;
  private btnIonBoost = document.getElementById('btn-ion-boost') as HTMLButtonElement;

  private sliderAngle = document.getElementById('slider-angle') as HTMLInputElement;
  private sliderSpeed = document.getElementById('slider-speed') as HTMLInputElement;
  private valAngle = document.getElementById('val-angle') as HTMLElement;
  private valSpeed = document.getElementById('val-speed') as HTMLElement;
  private btnSweetSpot = document.getElementById('btn-sweet-spot') as HTMLButtonElement;

  private valHull = document.getElementById('val-hull') as HTMLElement;
  private barHull = document.getElementById('bar-hull') as HTMLElement;
  private valEnergy = document.getElementById('val-energy') as HTMLElement;
  private barEnergy = document.getElementById('bar-energy') as HTMLElement;
  private valStreaks = document.getElementById('val-streaks') as HTMLElement;
  private surfaceHint = document.getElementById('surface-controls-hint') as HTMLElement;

  private sliderDrag = document.getElementById('slider-drag') as HTMLInputElement;
  private sliderTimeScale = document.getElementById('slider-timescale') as HTMLInputElement;
  private valDrag = document.getElementById('val-drag') as HTMLElement;
  private valTimeScale = document.getElementById('val-timescale') as HTMLElement;
  private btnTidalPlay = document.getElementById('btn-tidal-play') as HTMLButtonElement;

  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private phaseTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.phase-tab'));

  private toastTimer: number | null = null;
  private tutorialIndex = 0;

  constructor(private cb: UiCallbacks) {
    this.bindEvents();
    this.updateDeviceHints();
    this.renderHud();
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start-mission') as HTMLButtonElement;
    startBtn.addEventListener('click', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.playSfx('ui_click');
      this.cb.onStartMission();
    });

    for (const tab of this.phaseTabs) {
      tab.addEventListener('click', () => {
        const phase = tab.dataset.phase as GamePhase;
        if (!phase) return;
        gameAudio.unlockAndStartBgm();
        gameAudio.playSfx('ui_click');
        this.cb.onSwitchPhase(phase);
      });
    }

    document.getElementById('btn-lab')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.openLabModal();
    });

    document.getElementById('btn-guide')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.openGuideModal();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = gameAudio.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
    });

    // Phase 1 controls
    const syncAim = () => {
      const a = Number(this.sliderAngle.value);
      const s = Number(this.sliderSpeed.value);
      this.valAngle.textContent = `${a > 0 ? '+' : ''}${a}°`;
      this.valSpeed.textContent = `${s} km/s*`;
      this.cb.onCaptureAimChange(a, s);
    };
    this.sliderAngle.addEventListener('input', syncAim);
    this.sliderSpeed.addEventListener('input', syncAim);

    document.getElementById('btn-launch-binary')?.addEventListener('click', () => {
      gameAudio.unlockAndStartBgm();
      this.cb.onLaunchBinary();
    });
    document.getElementById('btn-reset-capture')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.cb.onResetCapture();
    });
    this.btnSweetSpot.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      const active = this.cb.onToggleHint();
      this.btnSweetSpot.classList.toggle('active', active);
    });

    // Phase 2 touch boost button
    const setBoost = (held: boolean) => {
      this.btnIonBoost.classList.toggle('boosting', held);
      this.cb.onTouchBoostChange(held);
    };
    this.btnIonBoost.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      gameAudio.unlockAndStartBgm();
      setBoost(true);
    });
    this.btnIonBoost.addEventListener('pointerup', () => setBoost(false));
    this.btnIonBoost.addEventListener('pointercancel', () => setBoost(false));
    this.btnIonBoost.addEventListener('pointerleave', () => setBoost(false));

    // Phase 3 controls
    const syncTidal = () => {
      const d = Number(this.sliderDrag.value);
      const t = Number(this.sliderTimeScale.value);
      this.valDrag.textContent = `${d.toFixed(1)}×`;
      this.valTimeScale.textContent = `${t.toFixed(1)}×`;
      this.cb.onTidalParamsChange(d, t);
    };
    this.sliderDrag.addEventListener('input', syncTidal);
    this.sliderTimeScale.addEventListener('input', syncTidal);

    this.btnTidalPlay.addEventListener('click', () => {
      gameAudio.unlockAndStartBgm();
      const running = this.cb.onToggleTidalRun();
      this.btnTidalPlay.textContent = running ? 'Pause' : 'Run Projection';
    });
    document.getElementById('btn-tidal-reset')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.cb.onResetTidal();
      this.btnTidalPlay.textContent = 'Run Projection';
    });

    // Store listeners
    gameStore.on('stateChanged', () => this.renderHud());
    gameStore.on('phaseChanged', (phase) => this.renderPhaseUI(phase));
    gameStore.on('captureStatus', (msg) => {
      if (gameStore.phase === 'capture') {
        this.objectiveBar.innerHTML = `<strong>Phase 1:</strong> ${this.escapeHtml(msg)}`;
      }
    });
    gameStore.on('surfaceTelemetry', (hull, energy, streaks, target) => {
      this.valHull.textContent = `${hull}%`;
      this.barHull.style.width = `${hull}%`;
      this.valEnergy.textContent = `${energy}%`;
      this.barEnergy.style.width = `${energy}%`;
      this.valStreaks.textContent = `${streaks}/${target}`;
    });
    gameStore.on('tidalTelemetry', (_dist, _yr, _stress, shattered) => {
      if (shattered) {
        this.btnTidalPlay.textContent = 'Replay Spiral';
      }
    });
    gameStore.on('toast', (msg) => this.showToast(msg));
    gameStore.on('chapterUnlocked', (id) => this.openChapterModal(id));
    gameStore.on('conceptTriggered', (conceptId) => {
      const dialog = CONCEPT_DIALOGS[conceptId];
      if (dialog) this.openConceptModal(dialog.badge, dialog.title, dialog.body, dialog.term, dialog.definition);
    });
  }

  private updateDeviceHints(): void {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.surfaceHint.textContent = coarse ? 'Drag anywhere to steer • Hold BOOST' : 'WASD/Arrows • SPACE Ion Boost';
  }

  public syncCaptureSliders(angleDeg: number, speed: number): void {
    this.sliderAngle.value = String(angleDeg);
    this.sliderSpeed.value = String(speed);
    this.valAngle.textContent = `${angleDeg > 0 ? '+' : ''}${angleDeg}°`;
    this.valSpeed.textContent = `${speed} km/s*`;
  }

  public showTitle(visible: boolean): void {
    this.titleOverlay.classList.toggle('hidden', !visible);
    this.uiRoot.classList.toggle('hidden', visible);
  }

  public renderHud(): void {
    this.hudData.textContent = String(gameStore.save.dataPoints);
    this.hudScore.textContent = String(gameStore.save.score);
    this.hudChapters.textContent = `${gameStore.save.unlockedChapters.length}/5`;
    this.btnMute.textContent = gameAudio.isMuted() ? 'Muted' : 'SFX On';
  }

  public renderPhaseUI(phase: GamePhase): void {
    for (const tab of this.phaseTabs) {
      tab.classList.toggle('active', tab.dataset.phase === phase);
    }
    this.controlsCapture.classList.toggle('hidden', phase !== 'capture');
    this.controlsSurface.classList.toggle('hidden', phase !== 'surface');
    this.btnIonBoost.classList.toggle('hidden', phase !== 'surface');
    this.controlsTidal.classList.toggle('hidden', phase !== 'tidal');

    if (phase === 'capture') {
      this.objectiveBar.innerHTML =
        '<strong>Phase 1:</strong> Adjust angle &amp; speed (or drag the cyan vector) so Neptune captures Triton into a backwards (clockwise) orbit.';
    } else if (phase === 'surface') {
      this.objectiveBar.innerHTML =
        '<strong>Phase 2:</strong> Fly near dark nitrogen geyser streaks to scan them with cyan data streams. Dodge active geyser blasts!';
    } else {
      this.objectiveBar.innerHTML =
        '<strong>Phase 3:</strong> Adjust Tidal Drag &amp; Time Scale to watch Triton spiral inward to Neptune’s Roche Limit!';
    }
  }

  public showToast(msg: string): void {
    this.toastBanner.textContent = msg;
    this.toastBanner.classList.add('visible');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('visible');
    }, 3400);
  }

  public startTutorial(): void {
    this.tutorialIndex = 0;
    this.renderTutorialStep();
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    if (!step) {
      gameStore.save.tutorialCompleted = true;
      gameStore.persist();
      this.closeModal();
      return;
    }

    this.openModalHtml(`
      <div class="modal-badge">${this.escapeHtml(step.badge)}</div>
      <h2 class="modal-title">${this.escapeHtml(step.title)}</h2>
      <div class="modal-body">
        <p>${this.escapeHtml(step.body)}</p>
        <div class="term-callout">
          <strong>Key Term — ${this.escapeHtml(step.term)}:</strong> ${this.escapeHtml(step.definition)}
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-skip-tut" class="btn-secondary" type="button">Skip</button>
        <button id="modal-next-tut" class="btn-primary" type="button">${this.escapeHtml(step.cta)}</button>
      </div>
    `);

    document.getElementById('modal-skip-tut')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      gameStore.save.tutorialCompleted = true;
      gameStore.persist();
      this.closeModal();
    });
    document.getElementById('modal-next-tut')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.tutorialIndex += 1;
      this.renderTutorialStep();
    });
  }

  public openConceptModal(badge: string, title: string, body: string, term: string, def: string): void {
    this.openModalHtml(`
      <div class="modal-badge">${this.escapeHtml(badge)}</div>
      <h2 class="modal-title">${this.escapeHtml(title)}</h2>
      <div class="modal-body">
        <p>${this.escapeHtml(body)}</p>
        <div class="term-callout">
          <strong>Plain-Language Term — ${this.escapeHtml(term)}:</strong> ${this.escapeHtml(def)}
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-close-ok" class="btn-primary" type="button">Got It!</button>
      </div>
    `);
    document.getElementById('modal-close-ok')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.closeModal();
    });
  }

  private openChapterModal(chapterId: number): void {
    const ch = HISTORICAL_CHAPTERS.find((c) => c.id === chapterId);
    if (!ch) return;

    const nextAction =
      chapterId === 1
        ? `<button id="modal-go-phase2" class="btn-primary" type="button">Go to Phase 2: Crust →</button>`
        : chapterId === 4
          ? `<button id="modal-go-phase3" class="btn-primary" type="button">Go to Phase 3: Tidal Doom →</button>`
          : `<button id="modal-close-ok" class="btn-primary" type="button">Continue Mission</button>`;

    this.openModalHtml(`
      <div class="modal-badge">Historical Chapter Unlocked • ${ch.id} of 5</div>
      <h2 class="modal-title">${this.escapeHtml(ch.title)}</h2>
      <div class="modal-body">
        <p style="color: var(--cyan-glow); font-weight: 700; margin-bottom: 8px;">${this.escapeHtml(ch.subtitle)}</p>
        <p>${this.escapeHtml(ch.body)}</p>
        <div class="term-callout">
          <strong>${this.escapeHtml(ch.keyTerm)}:</strong> ${this.escapeHtml(ch.termDefinition)}
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-close-stay" class="btn-secondary" type="button">Stay Here</button>
        ${nextAction}
      </div>
    `);

    document.getElementById('modal-close-stay')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.closeModal();
    });
    document.getElementById('modal-close-ok')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.closeModal();
    });
    document.getElementById('modal-go-phase2')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.closeModal();
      this.cb.onSwitchPhase('surface');
    });
    document.getElementById('modal-go-phase3')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.closeModal();
      this.cb.onSwitchPhase('tidal');
    });
  }

  public openLabModal(): void {
    const firstTime = !gameStore.save.seenConcepts.includes('lab_intro');
    if (firstTime) {
      gameStore.save.seenConcepts.push('lab_intro');
      gameStore.persist();
    }

    const cards = UPGRADE_ITEMS.map((item, idx) => {
      const current = gameStore.save.upgrades[item.key];
      const owned = current >= item.level;
      const lockedByPrev = item.level === 2 && current < 1;
      const canAfford = gameStore.save.dataPoints >= item.cost;
      const btnLabel = owned
        ? 'Equipped ✓'
        : lockedByPrev
          ? 'Requires Tier 1'
          : `Equip (${item.cost} Data)`;

      return `
        <div class="info-card ${owned ? 'unlocked' : ''}">
          <div>
            <h4>${this.escapeHtml(item.name)}</h4>
            <p style="margin-top: 6px;">${this.escapeHtml(item.description)}</p>
            <p style="margin-top: 6px; color: var(--cyan-glow); font-size: 12px;">${this.escapeHtml(item.realWorldNote)}</p>
          </div>
          <button class="btn-secondary lab-buy-btn" data-idx="${idx}" type="button" ${
            owned || lockedByPrev || !canAfford ? 'disabled' : ''
          }>${btnLabel}</button>
        </div>
      `;
    }).join('');

    this.openModalHtml(`
      <div class="modal-badge">Astrophysics Lab • Available Data: ${gameStore.save.dataPoints}</div>
      <h2 class="modal-title">Research Probe Upgrades</h2>
      <div class="modal-body">
        <p>Equip real-world deep-space instruments to detect hidden nitrogen geysers from afar and harvest faint outer-solar-system sunlight.</p>
        <div class="card-grid">${cards}</div>
      </div>
      <div class="modal-actions">
        <button id="modal-close-lab" class="btn-primary" type="button">Back to Mission</button>
      </div>
    `);

    this.modalBox.querySelectorAll<HTMLButtonElement>('.lab-buy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const item = UPGRADE_ITEMS[idx];
        if (item && gameStore.purchaseUpgrade(item)) {
          gameAudio.playSfx('scan_complete');
          this.openLabModal(); // Refresh cards
        }
      });
    });

    document.getElementById('modal-close-lab')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.closeModal();
    });
  }

  public openGuideModal(): void {
    const chapterCards = HISTORICAL_CHAPTERS.map((ch) => {
      const unlocked = gameStore.save.unlockedChapters.includes(ch.id);
      return `
        <div class="info-card ${unlocked ? 'unlocked' : ''}">
          <h4>${unlocked ? this.escapeHtml(ch.title) : `Chapter ${ch.id}: Locked`}</h4>
          <p>${
            unlocked
              ? this.escapeHtml(ch.body)
              : 'Complete capture, scan dark nitrogen geyser streaks, or reach the Roche Limit to unlock.'
          }</p>
        </div>
      `;
    }).join('');

    const glossaryRows = GLOSSARY_TERMS.map(
      (g) => `<div class="term-callout"><strong>${this.escapeHtml(g.term)}:</strong> ${this.escapeHtml(g.plain)}</div>`
    ).join('');

    this.openModalHtml(`
      <div class="modal-badge">Astrophysicist Field Guide • K–12 Reference</div>
      <h2 class="modal-title">Historical Chapters &amp; Glossary</h2>
      <div class="modal-body">
        <div class="card-grid">${chapterCards}</div>
        <h3 style="margin: 14px 0 6px; color: var(--cyan-glow); font-size: 16px;">Plain-Language Astronomy Glossary</h3>
        ${glossaryRows}
      </div>
      <div class="modal-actions">
        <button id="modal-close-guide" class="btn-primary" type="button">Close Guide</button>
      </div>
    `);

    document.getElementById('modal-close-guide')?.addEventListener('click', () => {
      gameAudio.playSfx('ui_click');
      this.closeModal();
    });
  }

  private openModalHtml(html: string): void {
    gameStore.modalOpen = true;
    this.uiRoot.classList.add('hidden');
    this.modalBox.innerHTML = html;
    this.modalBackdrop.classList.remove('hidden');
  }

  public closeModal(): void {
    gameStore.modalOpen = false;
    this.modalBackdrop.classList.add('hidden');
    if (gameStore.screen === 'playing') {
      this.uiRoot.classList.remove('hidden');
    }
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
