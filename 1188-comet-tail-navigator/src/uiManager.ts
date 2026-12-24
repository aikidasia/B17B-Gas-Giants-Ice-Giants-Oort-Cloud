import { SCIENCE_CONCEPTS } from './scienceData';
import {
  ConceptId,
  GameSnapshot,
  OrbitalPhase,
  PuzzleState,
  ScienceConcept,
  SpectrumMolecule,
  TutorialStepInfo,
} from './types';

export interface UICallbacks {
  onStart: () => void;
  onSkipTutorial: () => void;
  onFinishTutorial: () => void;
  onDismissConcept: () => void;
  onToggleGuide: (open: boolean) => void;
  onToggleMute: () => boolean;
  onRestart: () => void;
}

const PHASE_LABELS: Record<OrbitalPhase, string> = {
  inbound: 'INBOUND',
  perihelion: 'PERIHELION',
  outbound: 'OUTBOUND',
  aphelion: 'APHELION',
};

export class UIManager {
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private hudPhase = document.getElementById('hud-phase')!;
  private hudAccuracy = document.getElementById('hud-accuracy')!;
  private hudSpectra = document.getElementById('hud-spectra')!;
  private hudIntegrityFill = document.getElementById('hud-integrity-fill')!;
  private hudScore = document.getElementById('hud-score')!;

  private flareBanner = document.getElementById('flare-banner')!;
  private puzzleBanner = document.getElementById('puzzle-banner')!;
  private puzzleTimer = document.getElementById('puzzle-timer')!;
  private puzzleFill = document.getElementById('puzzle-fill')!;

  private tutorialCard = document.getElementById('tutorial-card')!;
  private tutStepBadge = document.getElementById('tut-step-badge')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutActions = document.getElementById('tut-actions')!;
  private controlHint = document.getElementById('control-hint')!;

  private titleOverlay = document.getElementById('title-overlay')!;
  private titleBest = document.getElementById('title-best')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private conceptOverlay = document.getElementById('concept-overlay')!;
  private conceptTag = document.getElementById('concept-tag')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptPlain = document.getElementById('concept-plain')!;
  private conceptRealWorld = document.getElementById('concept-realworld')!;
  private btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  private guideOverlay = document.getElementById('guide-overlay')!;
  private guideSpectra = document.getElementById('guide-spectra')!;
  private guideConcepts = document.getElementById('guide-concepts')!;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnGuideClose = document.getElementById('btn-guide-close') as HTMLButtonElement;

  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private goEyebrow = document.getElementById('go-eyebrow')!;
  private goTitle = document.getElementById('go-title')!;
  private goSubtitle = document.getElementById('go-subtitle')!;
  private goScore = document.getElementById('go-score')!;
  private goBest = document.getElementById('go-best')!;
  private goSpectra = document.getElementById('go-spectra')!;
  private goPuzzles = document.getElementById('go-puzzles')!;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private btnSkipTut = document.getElementById('btn-skip-tut') as HTMLButtonElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private callbacks: UICallbacks;
  private isCoarsePointer: boolean;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;

    this.updateControlHint();
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.btnSkipTut.addEventListener('click', () => this.callbacks.onSkipTutorial());
    this.btnTutNext.addEventListener('click', () => this.callbacks.onFinishTutorial());
    this.btnConceptOk.addEventListener('click', () => this.callbacks.onDismissConcept());
    this.btnGuide.addEventListener('click', () => this.callbacks.onToggleGuide(true));
    this.btnGuideClose.addEventListener('click', () => this.callbacks.onToggleGuide(false));
    this.btnRestart.addEventListener('click', () => this.callbacks.onRestart());
    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMutedState(muted);
    });
  }

  private updateControlHint(): void {
    if (this.isCoarsePointer) {
      this.controlHint.innerHTML =
        'Drag <strong class="cyan">Blue ION</strong> &amp; <strong class="gold">Gold DUST</strong> rings to point tails away from the Sun &bull; Tap glowing prisms to scan';
    } else {
      this.controlHint.innerHTML =
        'Drag <strong class="cyan">Blue ION</strong> &amp; <strong class="gold">Gold DUST</strong> rings (or A/D &amp; &larr;/&rarr;) away from the Sun &bull; Click prisms or lock tails to scan';
    }
  }

  setMutedState(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
  }

  showTitle(highScore: number): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.conceptOverlay.classList.add('hidden');
    this.guideOverlay.classList.add('hidden');
    this.gameoverOverlay.classList.add('hidden');
    this.flareBanner.classList.add('hidden');
    this.puzzleBanner.classList.add('hidden');

    if (highScore > 0) {
      this.titleBest.textContent = `Best Score: ${highScore}`;
      this.titleBest.classList.remove('hidden');
    } else {
      this.titleBest.classList.add('hidden');
    }
  }

  showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.gameoverOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
  }

  updateHUD(snap: GameSnapshot, puzzle: PuzzleState): void {
    this.hudPhase.textContent = PHASE_LABELS[snap.phase];
    this.hudPhase.className =
      'hud-val ' + (snap.phase === 'perihelion' ? 'gold' : snap.phase === 'outbound' ? 'ok' : 'cyan');

    this.hudAccuracy.textContent = `${snap.accuracy}%`;
    this.hudAccuracy.className =
      'hud-val ' + (snap.accuracy >= 80 ? 'ok' : snap.accuracy >= 50 ? 'gold' : 'warn');

    this.hudSpectra.textContent = `${snap.spectraCollected}`;
    this.hudScore.textContent = `${snap.orbit}/${snap.maxOrbits} · ${snap.score}`;

    const pct = Math.max(0, Math.min(100, snap.integrity));
    this.hudIntegrityFill.style.width = `${pct}%`;
    if (pct < 35) {
      this.hudIntegrityFill.style.background = 'linear-gradient(90deg, #ff5b7f, #ff9966)';
    } else if (pct < 65) {
      this.hudIntegrityFill.style.background = 'linear-gradient(90deg, #ffcb66, #5ce1ff)';
    } else {
      this.hudIntegrityFill.style.background = 'linear-gradient(90deg, #5ef2a5, #5ce1ff)';
    }

    // Flare alert banner
    if (snap.flarePhase === 'warning') {
      this.flareBanner.textContent = 'MAGNETIC SOLAR FLARE INCOMING! BRACE TAIL VECTORS';
      this.flareBanner.classList.remove('hidden');
    } else if (snap.flarePhase === 'wave') {
      this.flareBanner.textContent = 'SOLAR FLARE IMPACT! REALIGN SCRAMBLED TAILS!';
      this.flareBanner.classList.remove('hidden');
    } else {
      this.flareBanner.classList.add('hidden');
    }

    // Perihelion timed vector puzzle banner
    if (puzzle.active) {
      this.puzzleBanner.classList.remove('hidden');
      this.puzzleTimer.textContent = `${Math.max(0, puzzle.timeRemaining).toFixed(1)}s`;
      this.puzzleFill.style.width = `${Math.round(puzzle.lockProgress * 100)}%`;
    } else {
      this.puzzleBanner.classList.add('hidden');
    }
  }

  showTutorialStep(info: TutorialStepInfo | null): void {
    if (!info) {
      this.tutorialCard.classList.add('hidden');
      this.controlHint.classList.remove('hidden');
      return;
    }
    this.tutorialCard.classList.remove('hidden');
    this.controlHint.classList.add('hidden');
    this.tutStepBadge.textContent = `TUTORIAL ${info.step} / ${info.total}`;
    this.tutTitle.textContent = info.title;
    this.tutBody.textContent = info.body;
    if (info.showLaunchButton) {
      this.tutActions.classList.remove('hidden');
    } else {
      this.tutActions.classList.add('hidden');
    }
  }

  showConceptModal(concept: ScienceConcept): void {
    this.conceptTag.textContent = concept.tag;
    this.conceptTitle.textContent = concept.title;
    this.conceptPlain.textContent = concept.plainExplanation;
    this.conceptRealWorld.textContent = concept.realWorldConnection;
    this.conceptOverlay.classList.remove('hidden');
  }

  hideConceptModal(): void {
    this.conceptOverlay.classList.add('hidden');
  }

  showFieldGuide(unlockedIds: ConceptId[], collectedMolecules: SpectrumMolecule[]): void {
    this.guideSpectra.innerHTML = '';
    if (collectedMolecules.length === 0) {
      const empty = document.createElement('span');
      empty.style.fontSize = '13px';
      empty.style.color = '#9db8d8';
      empty.textContent = 'No coma spectra scanned yet. Lock tails or tap glowing crystals!';
      this.guideSpectra.appendChild(empty);
    } else {
      const counts = new Map<string, { mol: SpectrumMolecule; count: number }>();
      for (const m of collectedMolecules) {
        const prev = counts.get(m.formula);
        if (prev) prev.count++;
        else counts.set(m.formula, { mol: m, count: 1 });
      }
      for (const { mol, count } of counts.values()) {
        const badge = document.createElement('div');
        badge.className = 'spectra-badge';
        badge.textContent = `${mol.formula} ${mol.name} ×${count}`;
        this.guideSpectra.appendChild(badge);
      }
    }

    this.guideConcepts.innerHTML = '';
    const list: ConceptId[] =
      unlockedIds.length > 0 ? unlockedIds : ['ion_tail', 'dust_tail', 'solar_wind'];
    for (const id of list) {
      const c = SCIENCE_CONCEPTS[id];
      if (!c) continue;
      const item = document.createElement('div');
      item.className = 'guide-item';
      item.innerHTML = `<h4>${c.title}</h4><p>${c.plainExplanation}</p>`;
      this.guideConcepts.appendChild(item);
    }

    this.guideOverlay.classList.remove('hidden');
  }

  hideFieldGuide(): void {
    this.guideOverlay.classList.add('hidden');
  }

  showGameOver(victory: boolean, snap: GameSnapshot): void {
    this.flareBanner.classList.add('hidden');
    this.puzzleBanner.classList.add('hidden');
    this.conceptOverlay.classList.add('hidden');
    this.guideOverlay.classList.add('hidden');
    this.tutorialCard.classList.add('hidden');

    if (victory) {
      this.goEyebrow.textContent = '3 ORBITS CHARTED · MISSION COMPLETE';
      this.goTitle.textContent = 'Master Comet Navigator!';
      this.goSubtitle.textContent =
        'You tracked both anti-sunward tails through perihelion swings, outbound retreats, and magnetic solar flares—proving comet tails always point away from the Sun!';
    } else {
      this.goEyebrow.textContent = 'TELEMETRY SIGNAL LOST';
      this.goTitle.textContent = 'Mission Interrupted';
      this.goSubtitle.textContent =
        'Solar flares scrambled your comet tail alignment! Remember: keep the Blue Ion Tail straight anti-sunward and the Golden Dust Tail curved slightly behind the orbit.';
    }

    this.goScore.textContent = `${snap.score}`;
    this.goBest.textContent = `${snap.highScore}`;
    this.goSpectra.textContent = `${snap.spectraCollected}`;
    this.goPuzzles.textContent = `${snap.puzzlesCompleted}`;

    this.gameoverOverlay.classList.remove('hidden');
  }
}
