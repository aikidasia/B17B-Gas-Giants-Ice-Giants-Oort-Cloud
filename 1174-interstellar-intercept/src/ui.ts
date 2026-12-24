import {
  CONCEPT_EXPLAINERS,
  ENCYCLOPEDIA_ENTRIES,
  PAINT_THEMES,
  TUTORIAL_STEPS,
} from './data';
import { gameEvents } from './events';
import { initAudio, isMuted, playSfx, toggleMute, unlockAndStartBgm } from './audio';
import { getSave, persistSave } from './storage';
import type { ExplainerCard, MissionData, MissionPhase, OrbitClass, PaintThemeId } from './types';

export class UIController {
  private currentMission: MissionData | null = null;
  private selectedClass: OrbitClass | null = null;
  private currentMatchPct = 0;
  private explainerQueue: ExplainerCard[] = [];
  private isTutorialMode = false;
  private tutorialIndex = 0;

  // Cached DOM references
  private screenTitle = document.getElementById('screen-title')!;
  private hudTop = document.getElementById('hud-top')!;
  private panelPlot = document.getElementById('panel-plot')!;
  private panelScan = document.getElementById('panel-scan')!;
  private panelIntercept = document.getElementById('panel-intercept')!;

  private hudMissionCode = document.getElementById('hud-mission-code')!;
  private hudMissionName = document.getElementById('hud-mission-name')!;
  private hudPhaseLabel = document.getElementById('hud-phase-label')!;
  private hudScore = document.getElementById('hud-score')!;
  private badgeLogs = document.getElementById('badge-logs')!;
  private btnMute = document.getElementById('btn-mute')!;

  private sliderE = document.getElementById('slider-e') as HTMLInputElement;
  private sliderQ = document.getElementById('slider-q') as HTMLInputElement;
  private valE = document.getElementById('val-e')!;
  private valQ = document.getElementById('val-q')!;
  private valSpeed = document.getElementById('val-speed')!;
  private plotMatchPct = document.getElementById('plot-match-pct')!;
  private plotMatchBar = document.getElementById('plot-match-bar')!;
  private orbitTypeReadout = document.getElementById('orbit-type-readout')!;
  private btnClassBound = document.getElementById('btn-class-bound')!;
  private btnClassInter = document.getElementById('btn-class-interstellar')!;
  private btnLockOrbit = document.getElementById('btn-lock-orbit') as HTMLButtonElement;

  private scanPrompt = document.getElementById('scan-prompt')!;
  private btnRunScan = document.getElementById('btn-run-scan') as HTMLButtonElement;
  private scanResultsWrap = document.getElementById('scan-results-wrap')!;
  private scanAnomalyBadge = document.getElementById('scan-anomaly-badge')!;
  private spectrumBars = document.getElementById('spectrum-bars')!;
  private hypothesisQuestion = document.getElementById('hypothesis-question')!;
  private hypothesisChoices = document.getElementById('hypothesis-choices')!;
  private hypothesisFeedback = document.getElementById('hypothesis-feedback')!;

  private hudShields = document.getElementById('hud-shields')!;
  private hudDist = document.getElementById('hud-dist')!;
  private hudEscape = document.getElementById('hud-escape')!;
  private hudLockBar = document.getElementById('hud-lock-bar')!;
  private boostMeterFill = document.getElementById('boost-meter-fill')!;
  private interceptHint = document.getElementById('intercept-hint')!;

  private modalExplainer = document.getElementById('modal-explainer')!;
  private explainerBadge = document.getElementById('explainer-badge')!;
  private explainerStep = document.getElementById('explainer-step')!;
  private explainerTitle = document.getElementById('explainer-title')!;
  private explainerBody = document.getElementById('explainer-body')!;
  private explainerAnalogy = document.getElementById('explainer-analogy')!;
  private explainerFormula = document.getElementById('explainer-formula')!;
  private btnExplainerSkip = document.getElementById('btn-explainer-skip')!;
  private btnExplainerNext = document.getElementById('btn-explainer-next')!;

  private modalResult = document.getElementById('modal-result')!;
  private resultBadge = document.getElementById('result-badge')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultSummary = document.getElementById('result-summary')!;
  private resultRewards = document.getElementById('result-rewards')!;
  private btnResultPrimary = document.getElementById('btn-result-primary')!;
  private btnResultSecondary = document.getElementById('btn-result-secondary')!;

  private modalEncyclopedia = document.getElementById('modal-encyclopedia')!;
  private encyclopediaList = document.getElementById('encyclopedia-list')!;
  private modalPaint = document.getElementById('modal-paint')!;
  private paintGrid = document.getElementById('paint-grid')!;

  private lastResultWasSuccess = true;

  public mount(): void {
    this.applyBodyTheme(getSave().activePaint);
    this.updateLogsBadge();
    this.updateMuteIcon();

    // Adapt control copy for touch vs desktop
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (isTouch) {
      this.interceptHint.textContent = 'Drag anywhere on the radar to steer · Tap ION BOOST';
    }

    // Title CTA
    document.getElementById('btn-start')!.addEventListener('click', () => {
      void initAudio().then(() => unlockAndStartBgm());
      unlockAndStartBgm();
      playSfx('lock', 0.7);
      this.screenTitle.classList.add('hidden');
      this.hudTop.classList.remove('hidden');
      gameEvents.emit('ui:startGame');
      this.maybeStartTutorial();
    });

    // Top bar utility buttons
    document.getElementById('btn-encyclopedia')!.addEventListener('click', () => {
      playSfx('click');
      this.openEncyclopedia();
    });
    document.getElementById('btn-enc-close')!.addEventListener('click', () => {
      playSfx('click');
      this.modalEncyclopedia.classList.add('hidden');
      this.syncModalState();
      gameEvents.emit('ui:setPaused', false);
    });

    document.getElementById('btn-paint')!.addEventListener('click', () => {
      playSfx('click');
      this.openPaintPicker();
    });
    document.getElementById('btn-paint-close')!.addEventListener('click', () => {
      playSfx('click');
      this.modalPaint.classList.add('hidden');
      this.syncModalState();
      gameEvents.emit('ui:setPaused', false);
    });

    this.btnMute.addEventListener('click', () => {
      toggleMute();
      this.updateMuteIcon();
    });

    // Phase 1 Sliders & Classification
    const onSliderChange = () => {
      const e = parseFloat(this.sliderE.value);
      const q = parseFloat(this.sliderQ.value);
      this.renderPlotValues(e, q);
      gameEvents.emit('ui:plotChanged', e, q);
    };
    this.sliderE.addEventListener('input', onSliderChange);
    this.sliderQ.addEventListener('input', onSliderChange);

    this.btnClassBound.addEventListener('click', () => {
      playSfx('click');
      this.selectedClass = 'bound';
      this.btnClassBound.classList.add('selected');
      this.btnClassInter.classList.remove('selected');
      this.updateLockButton();
    });
    this.btnClassInter.addEventListener('click', () => {
      playSfx('click');
      this.selectedClass = 'interstellar';
      this.btnClassInter.classList.add('selected');
      this.btnClassBound.classList.remove('selected');
      this.updateLockButton();
    });

    this.btnLockOrbit.addEventListener('click', () => {
      if (!this.selectedClass) return;
      gameEvents.emit('ui:lockOrbit', this.selectedClass);
    });

    // Phase 2 Scan Button
    this.btnRunScan.addEventListener('click', () => {
      gameEvents.emit('ui:runScan');
      this.btnRunScan.disabled = true;
      this.btnRunScan.classList.remove('pulse-btn');
      this.btnRunScan.textContent = 'SCAN COMPLETE';
      this.revealSpectralData();
    });

    // Phase 3 Ion Boost Button
    document.getElementById('btn-ion-boost')!.addEventListener('click', () => {
      gameEvents.emit('ui:triggerBoost');
    });

    // Explainer Modal Buttons
    this.btnExplainerNext.addEventListener('click', () => {
      playSfx('click');
      this.advanceExplainer();
    });
    this.btnExplainerSkip.addEventListener('click', () => {
      playSfx('click');
      this.isTutorialMode = false;
      persistSave({ tutorialDone: true });
      this.explainerQueue = [];
      this.closeExplainer();
    });

    // Result Modal Buttons
    this.btnResultPrimary.addEventListener('click', () => {
      playSfx('click');
      this.modalResult.classList.add('hidden');
      if (this.lastResultWasSuccess) {
        gameEvents.emit('ui:nextMission');
      } else {
        gameEvents.emit('ui:retryIntercept');
      }
    });
    this.btnResultSecondary.addEventListener('click', () => {
      playSfx('click');
      this.modalResult.classList.add('hidden');
      this.openEncyclopedia();
    });

    // Subscribe to Phaser Game Events
    gameEvents.on('game:missionLoaded', (mission, index) => {
      this.currentMission = mission;
      this.hudMissionCode.textContent = mission.code;
      this.hudMissionName.textContent = `${mission.name} (${mission.year})`;
      this.selectedClass = null;
      this.btnClassBound.classList.remove('selected');
      this.btnClassInter.classList.remove('selected');

      if (index === 1) {
        this.triggerConceptExplainer('borisov_intro');
      } else if (index === 2) {
        this.triggerConceptExplainer('bound_contrast');
      }
    });

    gameEvents.on('game:phaseChanged', (phase) => this.handlePhaseChanged(phase));
    gameEvents.on('game:scoreChanged', (score) => {
      this.hudScore.textContent = String(score);
    });
    gameEvents.on('game:plotTelemetry', (matchPct, speedKmS, e, q) => {
      this.currentMatchPct = matchPct;
      this.sliderE.value = e.toFixed(2);
      this.sliderQ.value = q.toFixed(2);
      this.renderPlotValues(e, q);
      this.plotMatchPct.textContent = `${matchPct}%`;
      this.plotMatchBar.style.width = `${matchPct}%`;
      this.valSpeed.textContent = `${speedKmS.toFixed(1)} km/s`;
      this.updateLockButton();
    });
    gameEvents.on('game:interceptTelemetry', (data) => {
      this.hudDist.textContent = `${data.distAU.toFixed(2)} AU`;
      this.hudEscape.textContent = `${data.escapeSec}s`;
      this.hudLockBar.style.width = `${data.lockPct}%`;
      this.boostMeterFill.style.width = `${data.boostPct}%`;
      const pips = this.hudShields.querySelectorAll('.pip');
      pips.forEach((pip, i) => {
        pip.classList.toggle('active', i < data.shields);
      });
    });
    gameEvents.on('game:missionResult', (res) => this.showMissionResult(res));
  }

  private renderPlotValues(e: number, q: number): void {
    this.valE.textContent = e.toFixed(2);
    this.valQ.textContent = `${q.toFixed(2)} AU`;
    if (e < 1.0) {
      this.orbitTypeReadout.innerHTML =
        '<span class="readout-tag">e &lt; 1.00 · ELLIPTICAL</span><span class="readout-desc">Bound to our Sun\'s gravity</span>';
    } else {
      this.orbitTypeReadout.innerHTML =
        '<span class="readout-tag" style="color: var(--accent-strong)">e &gt; 1.00 · HYPERBOLIC</span><span class="readout-desc">Unbound visitor from another star!</span>';
    }
  }

  private updateLockButton(): void {
    const ready = this.currentMatchPct >= 84 && this.selectedClass !== null;
    this.btnLockOrbit.disabled = !ready;
  }

  private handlePhaseChanged(phase: MissionPhase): void {
    this.panelPlot.classList.toggle('hidden', phase !== 'plot');
    this.panelScan.classList.toggle('hidden', phase !== 'scan');
    this.panelIntercept.classList.toggle('hidden', phase !== 'intercept');

    const dot1 = document.getElementById('phase-dot-1')!;
    const dot2 = document.getElementById('phase-dot-2')!;
    const dot3 = document.getElementById('phase-dot-3')!;

    dot1.className = 'phase-dot ' + (phase === 'plot' ? 'active' : 'done');
    dot2.className =
      'phase-dot ' + (phase === 'scan' ? 'active' : phase === 'plot' ? '' : 'done');
    dot3.className =
      'phase-dot ' +
      (phase === 'intercept' ? 'active' : phase === 'complete' ? 'done' : '');

    if (phase === 'plot') {
      this.hudPhaseLabel.textContent = 'PLOT ORBIT';
      if (getSave().tutorialDone) {
        this.triggerConceptExplainer('plot_basics');
      }
    } else if (phase === 'scan') {
      this.hudPhaseLabel.textContent = 'SPECTRAL SCAN';
      this.setupScanPanel();
      this.triggerConceptExplainer('scan_outgassing');
    } else if (phase === 'intercept') {
      this.hudPhaseLabel.textContent = 'INTERCEPT';
      this.triggerConceptExplainer('intercept_probe');
    }
  }

  private setupScanPanel(): void {
    if (!this.currentMission) return;
    this.scanPrompt.textContent = this.currentMission.scanSubtitle;
    this.btnRunScan.disabled = false;
    this.btnRunScan.textContent = 'RUN SPECTRAL SCAN';
    this.btnRunScan.classList.add('pulse-btn');
    this.scanResultsWrap.classList.add('hidden');
    this.hypothesisFeedback.classList.add('hidden');
  }

  private revealSpectralData(): void {
    if (!this.currentMission) return;
    this.scanResultsWrap.classList.remove('hidden');
    this.scanAnomalyBadge.textContent = this.currentMission.anomalyBadge;

    this.spectrumBars.innerHTML = '';
    for (const ch of this.currentMission.spectrum) {
      const row = document.createElement('div');
      row.className = 'spec-row';
      row.innerHTML = `
        <span>${ch.label}</span>
        <div class="spec-track"><div class="spec-fill" style="width: 0%; background: ${ch.color};"></div></div>
        <strong class="mono">${ch.percent}%</strong>
      `;
      this.spectrumBars.appendChild(row);
      requestAnimationFrame(() => {
        const fill = row.querySelector('.spec-fill') as HTMLElement;
        if (fill) fill.style.width = `${ch.percent}%`;
      });
    }

    this.hypothesisQuestion.textContent = this.currentMission.hypothesisQuestion;
    this.hypothesisChoices.innerHTML = '';
    this.hypothesisFeedback.classList.add('hidden');

    for (const hyp of this.currentMission.hypotheses) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hypo-btn';
      btn.innerHTML = `<strong>${hyp.title}</strong><br/><span style="color:var(--text-muted);font-size:12px;">${hyp.detail}</span>`;
      btn.addEventListener('click', () => {
        this.hypothesisFeedback.classList.remove('hidden', 'error');
        this.hypothesisFeedback.textContent = hyp.feedback;
        if (hyp.isCorrect) {
          btn.classList.add('correct');
          const allBtns = this.hypothesisChoices.querySelectorAll('button');
          allBtns.forEach((b) => (b.disabled = true));
          const bonus = hyp.isPartial ? 65 : 90;
          setTimeout(() => {
            gameEvents.emit('ui:hypothesisPassed', bonus);
          }, 1100);
        } else {
          btn.classList.add('wrong');
          this.hypothesisFeedback.classList.add('error');
          playSfx('error', 0.65);
        }
      });
      this.hypothesisChoices.appendChild(btn);
    }
  }

  private maybeStartTutorial(): void {
    if (getSave().tutorialDone) return;
    this.isTutorialMode = true;
    this.tutorialIndex = 0;
    this.showExplainerCard(TUTORIAL_STEPS[0], true, '1 / 3');
  }

  private triggerConceptExplainer(id: string): void {
    const save = getSave();
    if (save.seenExplainers.includes(id)) return;
    const card = CONCEPT_EXPLAINERS[id];
    if (!card) return;

    save.seenExplainers.push(id);
    persistSave({ seenExplainers: save.seenExplainers });

    if (!this.modalExplainer.classList.contains('hidden')) {
      this.explainerQueue.push(card);
    } else {
      this.showExplainerCard(card, false, '');
    }
  }

  private showExplainerCard(card: ExplainerCard, isTutorial: boolean, stepLabel: string): void {
    gameEvents.emit('ui:setPaused', true);
    this.explainerBadge.textContent = card.badge;
    this.explainerStep.textContent = stepLabel;
    this.explainerTitle.textContent = card.title;
    this.explainerBody.textContent = card.body;
    this.explainerAnalogy.textContent = card.analogy;
    if (card.formula) {
      this.explainerFormula.textContent = card.formula;
      this.explainerFormula.classList.remove('hidden');
    } else {
      this.explainerFormula.classList.add('hidden');
    }
    this.btnExplainerSkip.classList.toggle('hidden', !isTutorial);
    this.btnExplainerNext.textContent =
      isTutorial && this.tutorialIndex < TUTORIAL_STEPS.length - 1 ? 'NEXT STEP' : 'GOT IT';
    this.modalExplainer.classList.remove('hidden');
    this.syncModalState();
  }

  private advanceExplainer(): void {
    if (this.isTutorialMode) {
      this.tutorialIndex++;
      if (this.tutorialIndex < TUTORIAL_STEPS.length) {
        this.showExplainerCard(
          TUTORIAL_STEPS[this.tutorialIndex],
          true,
          `${this.tutorialIndex + 1} / ${TUTORIAL_STEPS.length}`
        );
        return;
      }
      this.isTutorialMode = false;
      persistSave({ tutorialDone: true });
      this.closeExplainer();
      this.triggerConceptExplainer('plot_basics');
      return;
    }

    if (this.explainerQueue.length > 0) {
      const next = this.explainerQueue.shift()!;
      this.showExplainerCard(next, false, '');
      return;
    }

    this.closeExplainer();
  }

  private closeExplainer(): void {
    this.modalExplainer.classList.add('hidden');
    this.syncModalState();
    gameEvents.emit('ui:setPaused', false);
  }

  private showMissionResult(res: {
    success: boolean;
    scoreGained: number;
    newlyUnlockedLogs: string[];
    newlyUnlockedPaints: PaintThemeId[];
    reason: string;
  }): void {
    this.lastResultWasSuccess = res.success;
    this.resultBadge.textContent = res.success ? 'INTERCEPT COMPLETE' : 'INTERCEPT WINDOW MISSED';
    this.resultTitle.textContent = res.success
      ? `${this.currentMission?.name || 'Visitor'} Logged!`
      : 'Probe Recall Initiated';
    this.resultSummary.textContent = res.reason;

    this.resultRewards.innerHTML = '';
    if (res.success) {
      const ptsChip = document.createElement('div');
      ptsChip.className = 'reward-chip';
      ptsChip.textContent = `+${res.scoreGained} Telemetry Points Earned`;
      this.resultRewards.appendChild(ptsChip);

      if (res.newlyUnlockedLogs.length > 0) {
        const logChip = document.createElement('div');
        logChip.className = 'reward-chip';
        logChip.textContent = `Unlocked ${res.newlyUnlockedLogs.length} Planetary Encyclopedia Log(s)!`;
        this.resultRewards.appendChild(logChip);
      }

      for (const paintId of res.newlyUnlockedPaints) {
        const paintChip = document.createElement('div');
        paintChip.className = 'reward-chip';
        paintChip.textContent = `New Sensor Paint Job Unlocked: ${PAINT_THEMES[paintId].name}!`;
        this.resultRewards.appendChild(paintChip);
      }
    }

    this.btnResultPrimary.textContent = res.success ? 'NEXT MISSION' : 'RETRY INTERCEPT';
    this.btnResultSecondary.classList.toggle('hidden', !res.success);
    this.updateLogsBadge();
    this.modalResult.classList.remove('hidden');
    this.syncModalState();
  }

  private openEncyclopedia(): void {
    gameEvents.emit('ui:setPaused', true);
    const unlocked = getSave().unlockedLogs;
    this.encyclopediaList.innerHTML = '';

    for (const entry of ENCYCLOPEDIA_ENTRIES) {
      const isUnlocked = unlocked.includes(entry.id);
      const card = document.createElement('div');
      card.className = `enc-item ${isUnlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = isUnlocked
        ? `
          <span class="enc-cat">${entry.category}</span>
          <strong class="enc-name">${entry.title}</strong>
          <p class="enc-desc">${entry.summary}</p>
          <p class="enc-desc" style="color:#fde68a;"><strong>Real-World Science:</strong> ${entry.realWorld}</p>
        `
        : `
          <span class="enc-cat">LOCKED LOG</span>
          <strong class="enc-name">${entry.title}</strong>
          <p class="enc-desc">Complete intercept missions to unlock this planetary encyclopedia entry.</p>
        `;
      this.encyclopediaList.appendChild(card);
    }

    this.modalEncyclopedia.classList.remove('hidden');
    this.syncModalState();
  }

  private openPaintPicker(): void {
    gameEvents.emit('ui:setPaused', true);
    const save = getSave();
    this.paintGrid.innerHTML = '';

    for (const theme of Object.values(PAINT_THEMES)) {
      const isUnlocked = save.unlockedPaints.includes(theme.id);
      const isActive = save.activePaint === theme.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `paint-option ${isActive ? 'active' : ''}`;
      btn.disabled = !isUnlocked;
      btn.innerHTML = `
        <div class="paint-swatch-row">
          <span class="paint-swatch" style="background:${theme.swatchColor}; box-shadow:0 0 8px ${theme.swatchColor};"></span>
          <span class="paint-swatch" style="background:${theme.swatchSecondary};"></span>
          <strong>${theme.name}</strong>
        </div>
        <span style="font-size:12px;color:var(--text-muted);">${
          isUnlocked
            ? isActive
              ? 'Equipped'
              : theme.description
            : `Unlock at ${theme.unlockScore} pts`
        }</span>
      `;
      btn.addEventListener('click', () => {
        playSfx('lock', 0.6);
        this.applyBodyTheme(theme.id);
        gameEvents.emit('ui:setPaint', theme.id);
        this.openPaintPicker();
      });
      this.paintGrid.appendChild(btn);
    }

    this.modalPaint.classList.remove('hidden');
    this.syncModalState();
  }

  private syncModalState(): void {
    const anyOpen =
      !this.modalExplainer.classList.contains('hidden') ||
      !this.modalResult.classList.contains('hidden') ||
      !this.modalEncyclopedia.classList.contains('hidden') ||
      !this.modalPaint.classList.contains('hidden');
    document.body.classList.toggle('modal-open', anyOpen);
  }

  private applyBodyTheme(paintId: PaintThemeId): void {
    document.body.classList.remove('theme-cyan', 'theme-amber', 'theme-violet', 'theme-emerald');
    const theme = PAINT_THEMES[paintId] || PAINT_THEMES.cyan;
    document.body.classList.add(theme.cssClass);
  }

  private updateLogsBadge(): void {
    const count = getSave().unlockedLogs.length;
    this.badgeLogs.textContent = `${count}/${ENCYCLOPEDIA_ENTRIES.length}`;
  }

  private updateMuteIcon(): void {
    this.btnMute.textContent = isMuted() ? '🔇' : '🔊';
  }
}
