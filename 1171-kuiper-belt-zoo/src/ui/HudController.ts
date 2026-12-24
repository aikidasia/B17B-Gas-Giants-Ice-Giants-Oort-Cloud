import EventEmitter from 'eventemitter3';
import { CONCEPTS, GLOSSARY_LIST, SPECIMENS, TIERS, getClassificationTitle } from '../data/specimens';
import { Classification, GameScreen, MiniLabType, SaveData, Specimen } from '../types';
import { CosmosScene } from '../scenes/CosmosScene';
import { sound } from '../audio';
import { clearProgress, DEFAULT_SAVE, persistProgress } from '../storage';

interface CriteriaAnswers {
  orbitsSun: boolean | null;
  isRound: boolean | null;
  clearedOrbit: boolean | null;
}

export class HudController {
  private scene: CosmosScene;
  private bus: EventEmitter;
  private save: SaveData;

  private screen: GameScreen = 'title';
  private answers: CriteriaAnswers = { orbitsSun: null, isRound: null, clearedOrbit: null };
  private attemptedCurrent = false;
  private activeLab: MiniLabType = null;
  private isAdvancing = false;
  private feedbackTimer: number | null = null;
  private labPopupTimer: number | null = null;
  private tutorialStep = 0;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game')!;
  private btnContinue = document.getElementById('btn-continue-game')!;
  private uiRoot = document.getElementById('ui-root')!;

  private hudTierName = document.getElementById('hud-tier-name')!;
  private hudProgress = document.getElementById('hud-progress')!;
  private hudTierFill = document.getElementById('hud-tier-fill')!;
  private hudRep = document.getElementById('hud-rep')!;
  private btnFieldGuide = document.getElementById('btn-field-guide')!;
  private btnHelp = document.getElementById('btn-help')!;
  private btnMute = document.getElementById('btn-mute')!;

  private conveyorStrip = document.getElementById('conveyor-strip')!;
  private stageFeedback = document.getElementById('stage-feedback')!;
  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private sorterPanel = document.getElementById('sorter-panel')!;
  private minilabPanel = document.getElementById('minilab-panel')!;

  private spCode = document.getElementById('sp-code')!;
  private spName = document.getElementById('sp-name')!;
  private spRegion = document.getElementById('sp-region')!;
  private spDiameter = document.getElementById('sp-diameter')!;
  private spOrbit = document.getElementById('sp-orbit')!;
  private spShape = document.getElementById('sp-shape')!;
  private spLane = document.getElementById('sp-lane')!;
  private spClue = document.getElementById('sp-clue')!;

  private labBadge = document.getElementById('lab-badge')!;
  private labTitle = document.getElementById('lab-title')!;
  private labDesc = document.getElementById('lab-desc')!;
  private labMeterLabel = document.getElementById('lab-meter-label')!;
  private labMeterVal = document.getElementById('lab-meter-val')!;
  private labProgressFill = document.getElementById('lab-progress-fill')!;
  private btnLabAction = document.getElementById('btn-lab-action')!;
  private btnLabContinue = document.getElementById('btn-lab-continue')!;

  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalCard = document.getElementById('modal-card')!;

  constructor(scene: CosmosScene, bus: EventEmitter, initialSave: SaveData) {
    this.scene = scene;
    this.bus = bus;
    this.save = initialSave;

    this.bindEvents();
    this.updateMuteLabel();

    // Show Continue button if returning player has progress
    if (this.save.catalogedIds.length > 0 && this.save.catalogedIds.length < SPECIMENS.length) {
      this.btnContinue.classList.remove('hidden');
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      this.startNewOrResume(false);
    });

    this.btnContinue.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      this.startNewOrResume(true);
    });

    this.btnFieldGuide.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      sound.playSfx('popup');
      this.openFieldGuide('zoo');
    });

    this.btnHelp.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      sound.playSfx('popup');
      this.openTutorialWizard(0);
    });

    this.btnMute.addEventListener('click', () => {
      sound.toggleMute();
      this.updateMuteLabel();
    });

    // Criterion YES/NO toggle buttons
    document.querySelectorAll<HTMLButtonElement>('.yn-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.unlockAndStartBgm();
        const crit = btn.dataset.crit as keyof CriteriaAnswers;
        const val = btn.dataset.val === 'true';
        this.answers[crit] = val;
        sound.playSfx('toggle', val ? 1.08 : 0.92);
        this.renderCriteriaState();
      });
    });

    // Classification Stamp buttons
    document.querySelectorAll<HTMLButtonElement>('.stamp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.unlockAndStartBgm();
        const stamp = btn.dataset.stamp as Classification;
        this.handleStampAttempt(stamp);
      });
    });

    // Mini-Lab action buttons
    this.btnLabAction.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      if (this.activeLab === 'haumea_spin') {
        this.scene.boostHaumeaSpin(0.18);
      } else if (this.activeLab === 'sedna_orbit') {
        this.scene.plotNextSednaWaypoint();
      }
    });

    this.btnLabContinue.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      this.finishMiniLabAndReturnToSpecimen();
    });

    // Listen to Mini-Lab progress from CosmosScene
    this.bus.on('lab:haumea', (data: { progress: number; hours: number; completed: boolean }) => {
      if (this.activeLab !== 'haumea_spin') return;
      this.labMeterVal.textContent = `${data.hours.toFixed(1)} hrs`;
      this.labProgressFill.style.width = `${Math.round(data.progress * 100)}%`;
      if (data.completed) {
        this.onLabCompleted('haumea_spin', 'Jacobi Ellipsoid & Ring Detected! +150 Reputation', 150, 'jacobi_ellipsoid');
      }
    });

    this.bus.on('lab:sedna', (data: { plotted: number; total: number; completed: boolean }) => {
      if (this.activeLab !== 'sedna_orbit') return;
      this.labMeterVal.textContent = `${data.plotted} / ${data.total}`;
      this.labProgressFill.style.width = `${Math.round((data.plotted / Math.max(1, data.total)) * 100)}%`;
      if (data.completed) {
        this.onLabCompleted('sedna_orbit', '11,400-Year Detached Orbit Locked! +200 Reputation', 200, 'detached_orbit');
      }
    });
  }

  public getSaveSnapshot(): SaveData {
    return { ...this.save };
  }

  public getScreen(): GameScreen {
    return this.screen;
  }

  public getCurrentSpecimen(): Specimen | null {
    if (this.save.currentIndex >= SPECIMENS.length) return null;
    return SPECIMENS[this.save.currentIndex];
  }

  public getActiveLab(): MiniLabType {
    return this.activeLab;
  }

  public startNewOrResume(resume: boolean, skipTutorial = false): void {
    if (!resume) {
      this.save = {
        ...DEFAULT_SAVE,
        seenConcepts: [...this.save.seenConcepts],
        tutorialDone: skipTutorial || this.save.tutorialDone
      };
      void clearProgress();
    } else if (skipTutorial) {
      this.save.tutorialDone = true;
    }

    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.screen = 'playing';

    this.loadCurrentSpecimen();

    if (!this.save.tutorialDone && !skipTutorial) {
      this.openTutorialWizard(0);
    }
  }

  private loadCurrentSpecimen(): void {
    this.isAdvancing = false;
    this.attemptedCurrent = false;
    this.answers = { orbitsSun: null, isRound: null, clearedOrbit: null };
    this.hideFeedback();

    if (this.save.currentIndex >= SPECIMENS.length) {
      this.openExpeditionComplete();
      return;
    }

    const sp = SPECIMENS[this.save.currentIndex];
    this.updateTopHud();
    this.renderConveyorStrip();

    // Check if specimen has an uncompleted Mini-Lab first!
    if (sp.miniLab && !this.save.completedLabs.includes(sp.miniLab)) {
      this.openMiniLab(sp.miniLab);
      return;
    }

    this.activeLab = null;
    this.screen = 'playing';
    this.minilabPanel.classList.add('hidden');
    this.sorterPanel.classList.remove('hidden');

    this.spCode.textContent = `SPECIMEN #${String(this.save.currentIndex + 1).padStart(2, '0')} • ${sp.code}`;
    this.spName.textContent = sp.name;
    this.spRegion.textContent = sp.region;
    this.spDiameter.textContent = sp.diameterKm;
    this.spOrbit.textContent = sp.orbitPeriod;
    this.spShape.textContent = sp.shapeLabel;
    this.spLane.textContent = sp.laneLabel;
    this.spClue.textContent = sp.clue;

    this.renderCriteriaState();
    this.scene.showSpecimen(sp);

    // Auto-trigger new K–12 concept pop-up if unseen (after tutorial is done)
    if (this.save.tutorialDone && sp.conceptTrigger && !this.save.seenConcepts.includes(sp.conceptTrigger)) {
      this.showConceptPopup(sp.conceptTrigger);
    }
  }

  public openMiniLab(lab: Exclude<MiniLabType, null>): void {
    if (this.labPopupTimer) {
      window.clearTimeout(this.labPopupTimer);
      this.labPopupTimer = null;
    }
    this.closeModal();
    this.activeLab = lab;
    this.screen = 'minilab';
    this.sorterPanel.classList.add('hidden');
    this.minilabPanel.classList.remove('hidden');
    this.btnLabAction.classList.remove('hidden');
    this.btnLabContinue.classList.add('hidden');
    this.hideFeedback();

    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    if (lab === 'haumea_spin') {
      this.labBadge.textContent = 'INTERACTIVE MINI-LAB • HAUMEA';
      this.labTitle.textContent = 'Haumea Spin Lab';
      this.labDesc.textContent = isTouch
        ? 'Swipe across Haumea or tap "Spin Faster!" to accelerate its rotation down to 3.9 hours—stretching it into an egg-shaped Jacobi ellipsoid and revealing its ring!'
        : 'Drag across Haumea or click "Spin Faster!" to accelerate its rotation down to 3.9 hours—stretching it into an egg-shaped Jacobi ellipsoid and revealing its ring!';
      this.labMeterLabel.textContent = 'Rotation Period (Target: 3.9 hrs)';
      this.labMeterVal.textContent = '24.0 hrs';
      this.labProgressFill.style.width = '0%';
      this.btnLabAction.textContent = 'Spin Faster!';
      this.scene.startHaumeaLab();
    } else {
      this.labBadge.textContent = 'INTERACTIVE MINI-LAB • SEDNA';
      this.labTitle.textContent = 'Sedna Orbit Mapper';
      this.labDesc.textContent = isTouch
        ? 'Tap each glowing waypoint (or tap "Plot Waypoint") to trace Sedna’s 11,400-year detached orbit stretching 937 AU far beyond Neptune and the Kuiper Belt!'
        : 'Click each glowing waypoint on the map (or click "Plot Waypoint") to trace Sedna’s 11,400-year detached orbit stretching 937 AU far beyond the Kuiper Belt!';
      this.labMeterLabel.textContent = 'Detached Orbit Waypoints';
      this.labMeterVal.textContent = '0 / 6';
      this.labProgressFill.style.width = '0%';
      this.btnLabAction.textContent = 'Plot Next Waypoint';
      this.scene.startSednaLab();
    }
  }

  public completeActiveLabNow(): void {
    if (this.activeLab === 'haumea_spin') {
      this.scene.boostHaumeaSpin(1.0);
    } else if (this.activeLab === 'sedna_orbit') {
      for (let i = 0; i < 6; i++) {
        this.scene.plotNextSednaWaypoint();
      }
    }
  }

  private onLabCompleted(labId: string, toast: string, bonusRep: number, conceptId: string): void {
    const firstTime = !this.save.completedLabs.includes(labId);
    if (firstTime) {
      this.save.completedLabs.push(labId);
      this.save.reputation += bonusRep;
      void persistProgress(this.save);
      this.updateTopHud();
    }

    this.btnLabAction.classList.add('hidden');
    this.btnLabContinue.classList.remove('hidden');
    this.showFeedback(toast, 'success');

    if (firstTime && !this.save.seenConcepts.includes(conceptId)) {
      this.labPopupTimer = window.setTimeout(() => {
        this.labPopupTimer = null;
        this.showConceptPopup(conceptId);
      }, 650);
    }
  }

  private finishMiniLabAndReturnToSpecimen(): void {
    this.activeLab = null;
    this.loadCurrentSpecimen();
  }

  private renderCriteriaState(): void {
    const map: { key: keyof CriteriaAnswers; rowId: string }[] = [
      { key: 'orbitsSun', rowId: 'row-sun' },
      { key: 'isRound', rowId: 'row-round' },
      { key: 'clearedOrbit', rowId: 'row-cleared' }
    ];

    for (const { key, rowId } of map) {
      const row = document.getElementById(rowId)!;
      const val = this.answers[key];
      row.classList.toggle('answered-yes', val === true);
      row.classList.toggle('answered-no', val === false);

      row.querySelectorAll<HTMLButtonElement>('.yn-btn').forEach((btn) => {
        const bVal = btn.dataset.val === 'true';
        btn.classList.toggle('selected-yes', val === true && bVal);
        btn.classList.toggle('selected-no', val === false && !bVal);
      });
    }
  }

  private handleStampAttempt(stamp: Classification): void {
    if (this.isAdvancing) return;
    const sp = this.getCurrentSpecimen();
    if (!sp) return;

    // Require all 3 IAU criteria to be toggled first
    if (this.answers.orbitsSun === null || this.answers.isRound === null || this.answers.clearedOrbit === null) {
      this.scene.triggerWrongFeedback();
      this.showFeedback('Test all 3 IAU criteria (YES / NO) before stamping!', 'error');
      return;
    }

    this.save.totalAttempts++;

    // Validate the 3 criteria against actual science
    const mismatches: string[] = [];
    if (this.answers.orbitsSun !== sp.criteria.orbitsSun) {
      mismatches.push(
        sp.criteria.orbitsSun
          ? `Criterion #1: ${sp.name} orbits the Sun directly.`
          : `Criterion #1: ${sp.name} orbits ${sp.orbitsHostBody ?? 'another world'}, not the Sun directly!`
      );
    }
    if (this.answers.isRound !== sp.criteria.isRound) {
      mismatches.push(
        sp.criteria.isRound
          ? `Criterion #2: ${sp.name} has enough gravity to pull into a round equilibrium shape.`
          : `Criterion #2: Look at ${sp.name}'s lumpy shape—too small for gravity to pull it round!`
      );
    }
    if (this.answers.clearedOrbit !== sp.criteria.clearedOrbit) {
      mismatches.push(
        sp.criteria.clearedOrbit
          ? `Criterion #3: ${sp.name}'s huge gravity has cleared its orbital lane.`
          : `Criterion #3: ${sp.name} shares its orbital neighborhood with many neighbors.`
      );
    }

    if (mismatches.length > 0) {
      this.attemptedCurrent = true;
      this.scene.triggerWrongFeedback();
      this.showFeedback(mismatches[0], 'error');
      return;
    }

    // Validate classification matches the 3 criteria
    if (stamp !== sp.classification) {
      this.attemptedCurrent = true;
      this.scene.triggerWrongFeedback();
      this.showFeedback(this.getStampHint(sp), 'error');
      return;
    }

    // SUCCESS!
    this.isAdvancing = true;
    const prevTier = sp.tier;
    if (!this.attemptedCurrent) {
      this.save.correctFirstTry++;
    }
    if (!this.save.catalogedIds.includes(sp.id)) {
      this.save.catalogedIds.push(sp.id);
      this.save.reputation += sp.rewardRep;
    }

    this.scene.triggerVerifiedStamp(sp.stampLabel, sp.accentHex, sp.accentColor);
    this.showFeedback(`${sp.stampLabel}! +${sp.rewardRep} Research Reputation — ${sp.funFact}`, 'success');
    this.updateTopHud();

    this.save.currentIndex = Math.min(SPECIMENS.length, this.save.currentIndex + 1);
    void persistProgress(this.save);

    const nextSp = this.getCurrentSpecimen();
    const tierUp = nextSp && nextSp.tier > prevTier;

    window.setTimeout(() => {
      if (tierUp && nextSp) {
        sound.playSfx('tierup');
        this.showTierUnlockedModal(nextSp.tier, () => this.loadCurrentSpecimen());
      } else {
        this.loadCurrentSpecimen();
      }
    }, 1550);
  }

  private getStampHint(sp: Specimen): string {
    switch (sp.classification) {
      case 'planet':
        return 'All 3 YES (Orbits Sun + Round + Cleared Orbit) = full PLANET!';
      case 'dwarf_planet':
        return 'Orbits Sun (YES) + Round (YES) + Cleared Orbit (NO) = DWARF PLANET!';
      case 'small_body':
        return 'Orbits Sun (YES) + Round (NO) = SMALL SOLAR SYSTEM BODY!';
      case 'moon':
        return 'Does not orbit the Sun directly (orbits another world) = MOON!';
    }
  }

  private updateTopHud(): void {
    const done = this.save.catalogedIds.length;
    const total = SPECIMENS.length;
    const curSp = this.getCurrentSpecimen();
    const tierNum = curSp ? curSp.tier : 3;
    const tierInfo = TIERS[tierNum - 1];

    this.hudTierName.textContent = tierInfo.shortName;
    this.hudProgress.textContent = `${done}/${total}`;
    this.hudTierFill.style.width = `${Math.round((done / total) * 100)}%`;
    this.hudRep.textContent = String(this.save.reputation);
  }

  private renderConveyorStrip(): void {
    this.conveyorStrip.innerHTML = `<span class="queue-label">Queue</span>`;
    SPECIMENS.forEach((sp, idx) => {
      const done = this.save.catalogedIds.includes(sp.id);
      const active = idx === this.save.currentIndex;
      const chip = document.createElement('div');
      chip.className = `queue-chip${active ? ' active' : ''}${done ? ' done' : ''}`;
      chip.innerHTML = `<span class="queue-dot"></span><span>${done || active ? sp.name : `T${sp.tier} ???`}</span>`;
      this.conveyorStrip.appendChild(chip);
    });
  }

  private showFeedback(msg: string, type: 'info' | 'error' | 'success'): void {
    if (this.feedbackTimer) {
      window.clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
    this.stageFeedback.textContent = msg;
    this.stageFeedback.className = type === 'info' ? '' : type;
    this.stageFeedback.classList.remove('hidden');
  }

  private hideFeedback(): void {
    this.stageFeedback.classList.add('hidden');
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = sound.isMuted() ? 'Sound: OFF' : 'Sound: ON';
  }

  // ===== MODALS: TUTORIAL, CONCEPT POP-UPS, TIER UP, FIELD GUIDE, COMPLETE =====

  private openModal(html: string, wide = false): void {
    this.modalCard.className = wide ? 'modal-card wide' : 'modal-card';
    this.modalCard.innerHTML = html;
    this.modalBackdrop.classList.remove('hidden');
    this.uiRoot.classList.add('hidden');
  }

  private closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
    if (this.screen !== 'title') {
      this.uiRoot.classList.remove('hidden');
    }
  }

  private closeTutorialBanner(): void {
    this.tutorialBanner.classList.add('hidden');
  }

  private openTutorialWizard(step: number): void {
    this.tutorialStep = step;
    const steps = [
      {
        kicker: 'TUTORIAL 1/3 • WELCOME',
        body: 'In 2005, discovering Eris sparked the 3 IAU planet rules. Inspect each outer-system world on the scanner and test all 3 criteria!'
      },
      {
        kicker: 'TUTORIAL 2/3 • 3 IAU CRITERIA',
        body: 'Toggle YES or NO on the right panel: (1) Orbits the Sun? (2) Round by gravity? (3) Cleared its orbit? Watch the floating belt rocks for a clue!'
      },
      {
        kicker: 'TUTORIAL 3/3 • STAMP & UNLOCK LABS',
        body: 'Stamp Planet, Dwarf Planet, Small Body, or Moon to earn Reputation and unlock Haumea Spin Lab & Sedna Orbit Mapper!'
      }
    ];

    const cur = steps[step];
    const isLast = step === steps.length - 1;
    this.tutorialBanner.innerHTML = `
      <div class="tutorial-banner-head">
        <span class="modal-kicker">${cur.kicker}</span>
        <div style="display:flex;gap:6px;">
          <button id="tut-skip" class="hud-btn" style="min-height:30px;padding:2px 9px;font-size:11px;" type="button">Skip</button>
          <button id="tut-next" class="btn-primary" style="min-height:30px;padding:3px 12px;font-size:11px;border-radius:7px;" type="button">
            ${isLast ? 'Got It' : 'Next'}
          </button>
        </div>
      </div>
      <div class="tutorial-banner-body">${cur.body}</div>
    `;
    this.tutorialBanner.classList.remove('hidden');

    document.getElementById('tut-skip')?.addEventListener('click', () => {
      sound.playSfx('toggle');
      this.save.tutorialDone = true;
      void persistProgress(this.save);
      this.closeTutorialBanner();
    });

    document.getElementById('tut-next')?.addEventListener('click', () => {
      sound.playSfx('toggle', 1.1);
      if (isLast) {
        this.save.tutorialDone = true;
        if (!this.save.seenConcepts.includes('iau_rules')) {
          this.save.seenConcepts.push('iau_rules');
        }
        void persistProgress(this.save);
        this.closeTutorialBanner();
      } else {
        this.openTutorialWizard(step + 1);
      }
    });
  }

  private showConceptPopup(conceptId: string): void {
    const c = CONCEPTS[conceptId];
    if (!c) return;
    if (!this.save.seenConcepts.includes(conceptId)) {
      this.save.seenConcepts.push(conceptId);
      void persistProgress(this.save);
    }
    sound.playSfx('popup');

    this.openModal(`
      <div class="modal-kicker">${c.kicker}</div>
      <h2 class="modal-title">${c.term}</h2>
      <p class="modal-body">${c.summary}</p>
      <div class="analogy-box"><strong>Real-World Analogy:</strong> ${c.analogy}</div>
      <div class="modal-footer">
        <button id="concept-ok" class="btn-primary" style="padding:10px 24px;font-size:15px;" type="button">Got It!</button>
      </div>
    `);

    document.getElementById('concept-ok')?.addEventListener('click', () => {
      sound.playSfx('toggle');
      this.closeModal();
    });
  }

  private showTierUnlockedModal(tier: 1 | 2 | 3, onDone: () => void): void {
    const info = TIERS[tier - 1];
    this.openModal(`
      <div class="modal-kicker" style="color:#fbbf24;">Research Milestone Reached</div>
      <h2 class="modal-title">${info.title}</h2>
      <p class="modal-body">${info.description}</p>
      <div class="analogy-box">New outer-system candidates have entered the conveyor scanner queue!</div>
      <div class="modal-footer">
        <button id="tier-continue" class="btn-primary" style="padding:10px 24px;font-size:15px;" type="button">Continue Expedition</button>
      </div>
    `);

    document.getElementById('tier-continue')?.addEventListener('click', () => {
      sound.playSfx('toggle', 1.12);
      this.closeModal();
      onDone();
    });
  }

  private openFieldGuide(tab: 'zoo' | 'glossary'): void {
    const unlockedCount = this.save.catalogedIds.length;
    const zooCards = SPECIMENS.map((sp) => {
      const unlocked = this.save.catalogedIds.includes(sp.id);
      const labBtn =
        sp.miniLab && (unlocked || this.save.completedLabs.includes(sp.miniLab))
          ? `<button class="btn-secondary replay-lab-btn" data-lab="${sp.miniLab}" style="padding:6px 10px;min-height:34px;font-size:12px;" type="button">Replay ${
              sp.miniLab === 'haumea_spin' ? 'Spin Lab' : 'Orbit Map'
            }</button>`
          : '';
      return `
        <div class="guide-card${unlocked ? ' unlocked' : ''}">
          <div class="guide-card-head">
            <img class="guide-thumb${unlocked ? '' : ' locked'}" src="assets/sprites/${sp.spriteKey}.png" alt="${unlocked ? sp.name : 'Locked'}" />
            <div>
              <div style="font-weight:700;font-size:15px;color:${unlocked ? '#fff' : '#64748b'};">${unlocked ? sp.name : 'Undiscovered'}</div>
              <div style="font-family:var(--font-mono);font-size:11px;color:${unlocked ? sp.accentHex : '#475569'};">
                ${unlocked ? getClassificationTitle(sp.classification) : `Tier ${sp.tier} Candidate`}
              </div>
            </div>
          </div>
          <div style="font-size:12px;color:#cbd5e1;line-height:1.35;">
            ${unlocked ? sp.funFact : 'Classify earlier specimens to unlock this dossier.'}
          </div>
          ${labBtn}
        </div>
      `;
    }).join('');

    const glossaryCards = GLOSSARY_LIST.map(
      (c) => `
      <div class="glossary-item">
        <div class="glossary-term">${c.term}</div>
        <div style="font-size:13px;color:#d1d9e6;line-height:1.4;margin-bottom:6px;">${c.summary}</div>
        <div style="font-size:12px;color:#fde68a;line-height:1.35;"><strong>Think of it like:</strong> ${c.analogy}</div>
      </div>
    `
    ).join('');

    this.openModal(
      `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <div class="modal-kicker">IAU Taxonomy Reference</div>
          <h2 class="modal-title">Field Guide (${unlockedCount}/${SPECIMENS.length})</h2>
        </div>
        <button id="guide-close" class="btn-secondary" type="button">Close</button>
      </div>
      <div class="tab-row">
        <button id="tab-zoo" class="tab-btn${tab === 'zoo' ? ' active' : ''}" type="button">Specimen Zoo</button>
        <button id="tab-glossary" class="tab-btn${tab === 'glossary' ? ' active' : ''}" type="button">Astronomy Glossary</button>
      </div>
      <div class="${tab === 'zoo' ? 'guide-grid' : ''}" style="display:${tab === 'zoo' ? 'grid' : 'flex'};flex-direction:column;gap:10px;">
        ${tab === 'zoo' ? zooCards : glossaryCards}
      </div>
    `,
      true
    );

    document.getElementById('guide-close')?.addEventListener('click', () => {
      sound.playSfx('toggle');
      this.closeModal();
    });
    document.getElementById('tab-zoo')?.addEventListener('click', () => {
      sound.playSfx('toggle');
      this.openFieldGuide('zoo');
    });
    document.getElementById('tab-glossary')?.addEventListener('click', () => {
      sound.playSfx('toggle');
      this.openFieldGuide('glossary');
    });
    document.querySelectorAll<HTMLButtonElement>('.replay-lab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lab = btn.dataset.lab as Exclude<MiniLabType, null>;
        this.closeModal();
        this.openMiniLab(lab);
      });
    });
  }

  private openExpeditionComplete(): void {
    this.screen = 'complete';
    this.updateTopHud();
    this.renderConveyorStrip();
    this.scene.setMode('title');
    sound.playSfx('tierup');

    const accuracy = Math.round((this.save.correctFirstTry / Math.max(1, SPECIMENS.length)) * 100);
    this.openModal(`
      <div class="modal-kicker" style="color:#34d399;">Outer Solar System Catalog Complete!</div>
      <h2 class="modal-title">Master Kuiper Belt Taxonomist</h2>
      <p class="modal-body">
        You tested all ${SPECIMENS.length} worlds against the 3 IAU planet criteria, spun Haumea into an egg-shaped Jacobi ellipsoid with its icy ring, and mapped Sedna’s 11,400-year detached orbit!
      </p>
      <div class="telemetry-grid">
        <div class="telemetry-box">
          <div class="telemetry-k">Research Reputation</div>
          <div class="telemetry-v" style="color:#fbbf24;font-size:18px;">${this.save.reputation} pts</div>
        </div>
        <div class="telemetry-box">
          <div class="telemetry-k">First-Try Accuracy</div>
          <div class="telemetry-v" style="color:#34d399;font-size:18px;">${accuracy}%</div>
        </div>
      </div>
      <div class="modal-footer">
        <button id="done-guide" class="btn-secondary" type="button">Explore Field Guide</button>
        <button id="done-restart" class="btn-primary" style="padding:10px 22px;font-size:15px;" type="button">New Expedition</button>
      </div>
    `);

    document.getElementById('done-guide')?.addEventListener('click', () => {
      sound.playSfx('popup');
      this.openFieldGuide('zoo');
    });
    document.getElementById('done-restart')?.addEventListener('click', () => {
      sound.playSfx('toggle');
      this.closeModal();
      this.startNewOrResume(false, true);
    });
  }
}
