import { CONCEPTS, MILESTONES, TUTORIAL_STEPS } from '../data/campaign';
import type {
  ConceptCard,
  FieldNote,
  GameMode,
  SimParams,
  ViewMode,
  WaveAnalysis
} from '../types';

export interface LabUiCallbacks {
  onStartCampaign: () => void;
  onStartSandbox: () => void;
  onSelectMilestone: (index: number) => void;
  onSelectSandbox: () => void;
  onSliderChange: (params: Partial<SimParams>) => void;
  onViewChange: (view: ViewMode) => void;
  onToggleMute: () => void;
  onTutorialComplete: () => void;
  onAdvanceNextMilestone: () => void;
  onModalToggle: (open: boolean) => void;
  onPlayClick: () => void;
}

export class LabUi {
  private cb: LabUiCallbacks;

  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private uiRoot = document.getElementById('ui-root') as HTMLDivElement;
  private topBar = document.getElementById('top-bar') as HTMLElement;
  private controlConsole = document.getElementById('control-console') as HTMLElement;

  private hudKicker = document.getElementById('hud-kicker') as HTMLDivElement;
  private hudMissionTitle = document.getElementById('hud-mission-title') as HTMLDivElement;
  private hudModeDot = document.getElementById('hud-mode-dot') as HTMLSpanElement;
  private hudDetected = document.getElementById('hud-detected') as HTMLSpanElement;
  private hudHint = document.getElementById('hud-hint') as HTMLSpanElement;
  private hudLockPct = document.getElementById('hud-lock-pct') as HTMLSpanElement;
  private hudMeterFill = document.getElementById('hud-meter-fill') as HTMLDivElement;
  private notesCount = document.getElementById('notes-count') as HTMLSpanElement;

  private milestoneTabs = document.getElementById('milestone-tabs') as HTMLDivElement;
  private sliderSpin = document.getElementById('slider-spin') as HTMLInputElement;
  private sliderShear = document.getElementById('slider-shear') as HTMLInputElement;
  private sliderViscosity = document.getElementById('slider-viscosity') as HTMLInputElement;
  private valSpin = document.getElementById('val-spin') as HTMLSpanElement;
  private valShear = document.getElementById('val-shear') as HTMLSpanElement;
  private valViscosity = document.getElementById('val-viscosity') as HTMLSpanElement;

  private btnViewSplit = document.getElementById('btn-view-split') as HTMLButtonElement;
  private btnViewTop = document.getElementById('btn-view-top') as HTMLButtonElement;
  private btnViewSide = document.getElementById('btn-view-side') as HTMLButtonElement;
  private btnNotes = document.getElementById('btn-notes') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private modalBackdrop = document.getElementById('modal-backdrop') as HTMLDivElement;
  private modalCard = document.getElementById('modal-card') as HTMLDivElement;

  private completedIds: string[] = [];
  private activeMode: GameMode = 'campaign';
  private activeMilestoneIndex = 0;

  constructor(callbacks: LabUiCallbacks) {
    this.cb = callbacks;
    this.bindEvents();
  }

  private bindEvents(): void {
    document.getElementById('btn-start-campaign')?.addEventListener('click', () => {
      this.cb.onStartCampaign();
    });
    document.getElementById('btn-start-sandbox')?.addEventListener('click', () => {
      this.cb.onStartSandbox();
    });

    this.sliderSpin.addEventListener('input', () => {
      const v = Number(this.sliderSpin.value);
      this.valSpin.textContent = `${v} RPM`;
      this.cb.onSliderChange({ spinRate: v });
    });
    this.sliderShear.addEventListener('input', () => {
      const v = Number(this.sliderShear.value);
      this.valShear.textContent = `${v}% Δv`;
      this.cb.onSliderChange({ shear: v });
    });
    this.sliderViscosity.addEventListener('input', () => {
      const v = Number(this.sliderViscosity.value);
      this.valViscosity.textContent = `${v} cP`;
      this.cb.onSliderChange({ viscosity: v });
    });

    this.btnViewSplit.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onViewChange('split');
    });
    this.btnViewTop.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onViewChange('top');
    });
    this.btnViewSide.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onViewChange('side');
    });

    this.btnNotes.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.openNotesLogbook();
    });
    this.btnGlossary.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.openGlossary();
    });
    this.btnMute.addEventListener('click', () => {
      this.cb.onToggleMute();
    });

    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) {
        this.closeModal();
      }
    });
  }

  public showTitle(visible: boolean): void {
    this.titleOverlay.classList.toggle('hidden', !visible);
    this.uiRoot.classList.toggle('hidden', visible);
  }

  public setMuteIcon(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public setViewMode(view: ViewMode): void {
    this.btnViewSplit.classList.toggle('active', view === 'split');
    this.btnViewTop.classList.toggle('active', view === 'top');
    this.btnViewSide.classList.toggle('active', view === 'side');
  }

  public syncSliders(params: SimParams): void {
    this.sliderSpin.value = String(Math.round(params.spinRate));
    this.sliderShear.value = String(Math.round(params.shear));
    this.sliderViscosity.value = String(Math.round(params.viscosity));
    this.valSpin.textContent = `${Math.round(params.spinRate)} RPM`;
    this.valShear.textContent = `${Math.round(params.shear)}% Δv`;
    this.valViscosity.textContent = `${Math.round(params.viscosity)} cP`;
  }

  public updateMissionHeader(mode: GameMode, milestoneIndex: number, completedIds: string[]): void {
    this.activeMode = mode;
    this.activeMilestoneIndex = milestoneIndex;
    this.completedIds = completedIds;

    if (mode === 'sandbox') {
      this.hudKicker.textContent = 'FREE LAB SANDBOX';
      this.hudMissionTitle.textContent = 'Open Rossby Wave Explorer (3–8 Sides)';
    } else {
      const m = MILESTONES[milestoneIndex] ?? MILESTONES[0];
      this.hudKicker.textContent = `MILESTONE ${m.index + 1} / ${MILESTONES.length} · ${m.atmosphereLabel}`;
      this.hudMissionTitle.textContent = m.title;
    }

    this.notesCount.textContent = `${completedIds.length}/${MILESTONES.length}`;
    this.renderMilestoneTabs();
  }

  private renderMilestoneTabs(): void {
    this.milestoneTabs.innerHTML = '';
    for (const m of MILESTONES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ms-tab';
      if (this.activeMode === 'campaign' && this.activeMilestoneIndex === m.index) {
        btn.classList.add('active');
      }
      if (this.completedIds.includes(m.id)) {
        btn.classList.add('done');
      }
      btn.textContent = m.shortLabel;
      btn.addEventListener('click', () => {
        this.cb.onPlayClick();
        this.cb.onSelectMilestone(m.index);
      });
      this.milestoneTabs.appendChild(btn);
    }

    const sb = document.createElement('button');
    sb.type = 'button';
    sb.className = `ms-tab${this.activeMode === 'sandbox' ? ' active' : ''}`;
    sb.textContent = 'Free Lab';
    sb.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.cb.onSelectSandbox();
    });
    this.milestoneTabs.appendChild(sb);
  }

  public updateTelemetry(analysis: WaveAnalysis): void {
    const modeLabel =
      analysis.detectedSides >= 3
        ? `MODE: ${analysis.detectedSides}-SIDED`
        : 'MODE: TRANSITIONAL';
    this.hudDetected.textContent = modeLabel;
    this.hudModeDot.classList.toggle('locked', analysis.isLocked || analysis.lockProgress > 0.7);

    const pct = Math.round((analysis.lockProgress > 0.02 ? analysis.lockProgress : analysis.matchScore * 0.75) * 100);
    this.hudLockPct.textContent = analysis.isLocked ? 'LOCKED' : `${pct}%`;
    this.hudMeterFill.style.width = `${analysis.isLocked ? 100 : pct}%`;

    this.hudHint.textContent = analysis.hint;
    this.hudHint.classList.toggle('locking', analysis.isLocked || analysis.matchScore >= 0.78);
  }

  public getSafeInsets(): { top: number; bottom: number; left: number; right: number } {
    const topRect = this.topBar.getBoundingClientRect();
    const botRect = this.controlConsole.getBoundingClientRect();
    return {
      top: topRect.height > 0 ? topRect.bottom : 64,
      bottom: botRect.height > 0 ? window.innerHeight - botRect.top : 155,
      left: 14,
      right: 14
    };
  }

  public isModalOpen(): boolean {
    return !this.modalBackdrop.classList.contains('hidden');
  }

  public closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
    if (this.titleOverlay.classList.contains('hidden')) {
      this.uiRoot.classList.remove('hidden');
    }
    this.cb.onModalToggle(false);
  }

  private openModal(html: string): void {
    this.modalCard.innerHTML = html;
    this.modalBackdrop.classList.remove('hidden');
    this.uiRoot.classList.add('hidden');
    this.cb.onModalToggle(true);
  }

  public openTutorial(stepIndex = 0): void {
    const step = TUTORIAL_STEPS[stepIndex] ?? TUTORIAL_STEPS[0];
    const dots = TUTORIAL_STEPS.map(
      (_, idx) => `<span class="step-dot${idx === stepIndex ? ' active' : ''}"></span>`
    ).join('');

    const isLast = stepIndex === TUTORIAL_STEPS.length - 1;
    this.openModal(`
      <div class="modal-kicker">${step.kicker}</div>
      <h2 class="modal-title">${step.title}</h2>
      <p class="modal-body">${step.body}</p>
      <div class="modal-callout">
        <strong>${step.calloutTitle}:</strong> ${step.calloutText}
      </div>
      <div class="modal-footer">
        <div class="step-dots">${dots}</div>
        <div style="display:flex; gap:8px;">
          <button id="tut-skip" class="btn btn-secondary btn-sm" type="button">Skip</button>
          ${stepIndex > 0 ? '<button id="tut-prev" class="btn btn-secondary btn-sm" type="button">Back</button>' : ''}
          <button id="tut-next" class="btn btn-primary btn-sm" type="button">${isLast ? 'Start Experiment' : 'Next'}</button>
        </div>
      </div>
    `);

    document.getElementById('tut-skip')?.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.closeModal();
      this.cb.onTutorialComplete();
    });
    document.getElementById('tut-prev')?.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.openTutorial(stepIndex - 1);
    });
    document.getElementById('tut-next')?.addEventListener('click', () => {
      this.cb.onPlayClick();
      if (isLast) {
        this.closeModal();
        this.cb.onTutorialComplete();
      } else {
        this.openTutorial(stepIndex + 1);
      }
    });
  }

  public openConceptPopup(concept: ConceptCard): void {
    this.openModal(`
      <div class="modal-kicker">NEW LAB CONCEPT UNLOCKED</div>
      <h2 class="modal-title">${concept.term}</h2>
      <p class="modal-body">${concept.plainDefinition}</p>
      <div class="modal-callout">
        <strong>Why It Matters:</strong> ${concept.whyItMatters}
      </div>
      <div class="modal-callout" style="border-left-color: var(--teal-glow);">
        <strong>Try This in the Tank:</strong> ${concept.tryThis}
      </div>
      <div class="modal-footer">
        <span></span>
        <button id="concept-ok" class="btn btn-primary btn-sm" type="button">Got It — Back to Lab</button>
      </div>
    `);

    document.getElementById('concept-ok')?.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.closeModal();
    });
  }

  public openFieldNoteReveal(note: FieldNote, hasNextMilestone: boolean, allDone: boolean): void {
    this.openModal(`
      <div class="modal-kicker">WAVE LOCKED · SCIENTIFIC DATA REVEALED</div>
      <h2 class="modal-title">${note.title}</h2>
      <div style="font-family:'Space Mono',monospace; font-size:12px; color:var(--teal-glow); margin-top:-6px;">
        ${note.subtitle}
      </div>
      <p class="modal-body">${note.summary}</p>
      <div class="modal-callout">
        <strong>Real-World Planetary Science:</strong> ${note.realWorldFact}
      </div>
      <div class="modal-callout" style="border-left-color: var(--teal-glow);">
        <strong>Lab Tank Connection:</strong> ${note.labConnection}
      </div>
      <div class="modal-footer">
        <button id="note-stay" class="btn btn-secondary btn-sm" type="button">Keep Observing</button>
        ${
          hasNextMilestone
            ? '<button id="note-next" class="btn btn-primary btn-sm" type="button">Next Milestone →</button>'
            : allDone
              ? '<button id="note-sandbox" class="btn btn-primary btn-sm" type="button">Enter Free Lab Sandbox</button>'
              : ''
        }
      </div>
    `);

    document.getElementById('note-stay')?.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.closeModal();
    });
    document.getElementById('note-next')?.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.closeModal();
      this.cb.onAdvanceNextMilestone();
    });
    document.getElementById('note-sandbox')?.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.closeModal();
      this.cb.onSelectSandbox();
    });
  }

  public openNotesLogbook(): void {
    const items = MILESTONES.map((m) => {
      const unlocked = this.completedIds.includes(m.id);
      if (!unlocked) {
        return `
          <div class="note-item locked-note">
            <h4>🔒 Milestone ${m.index + 1}: ${m.title}</h4>
            <p>Lock a stable ${m.targetSides}-sided wave in the Lab Campaign to unlock this scientific Field Note.</p>
          </div>
        `;
      }
      return `
        <div class="note-item">
          <h4>✓ ${m.fieldNote.title}</h4>
          <p>${m.fieldNote.realWorldFact}</p>
        </div>
      `;
    }).join('');

    this.openModal(`
      <div class="modal-kicker">PLANETARY FLUID DYNAMICS LOGBOOK</div>
      <h2 class="modal-title">Discovered Field Notes (${this.completedIds.length}/${MILESTONES.length})</h2>
      <div class="notes-list">${items}</div>
      <div class="modal-footer">
        <span></span>
        <button id="logbook-close" class="btn btn-primary btn-sm" type="button">Close Logbook</button>
      </div>
    `);

    document.getElementById('logbook-close')?.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.closeModal();
    });
  }

  public openGlossary(): void {
    const cards = Object.values(CONCEPTS)
      .map(
        (c) => `
          <div class="note-item">
            <h4>${c.term}</h4>
            <p>${c.plainDefinition}</p>
          </div>
        `
      )
      .join('');

    this.openModal(`
      <div class="modal-kicker">K–12 LAB FIELD GUIDE & GLOSSARY</div>
      <h2 class="modal-title">How Rotating Fluid Waves Work</h2>
      <div class="notes-list">${cards}</div>
      <div class="modal-footer">
        <button id="guide-tutorial" class="btn btn-secondary btn-sm" type="button">Replay Tutorial</button>
        <button id="guide-close" class="btn btn-primary btn-sm" type="button">Back to Lab</button>
      </div>
    `);

    document.getElementById('guide-tutorial')?.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.openTutorial(0);
    });
    document.getElementById('guide-close')?.addEventListener('click', () => {
      this.cb.onPlayClick();
      this.closeModal();
    });
  }
}
