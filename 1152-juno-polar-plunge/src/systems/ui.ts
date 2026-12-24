import EventEmitter from 'eventemitter3';
import {
  CONCEPT_ORDER,
  EDUCATIONAL_CONCEPTS,
  INSTRUMENT_META,
  TUTORIAL_STEPS,
} from '../data/education';
import {
  DIR_E,
  DIR_N,
  DIR_S,
  DIR_W,
  generateCircuitPuzzle,
  getTileMask,
  rotateCircuitTile,
  type CircuitPuzzleState,
} from './circuitPuzzle';
import type { ConceptId, HudSnapshot, InstrumentId } from '../types';
import type { AudioSystem } from './audio';

export class UISystem extends EventEmitter {
  private audio: AudioSystem;

  // DOM references
  private uiRoot = document.getElementById('ui-root')!;
  private titleScreen = document.getElementById('title-screen')!;
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private statusWrap = document.getElementById('status-banner-wrap')!;
  private bannerOvercharge = document.getElementById('banner-overcharge')!;
  private bannerDegraded = document.getElementById('banner-degraded')!;

  private hudPhase = document.getElementById('hud-phase')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudMapPct = document.getElementById('hud-map-pct')!;
  private barMap = document.getElementById('bar-map')!;
  private hudHull = document.getElementById('hud-hull')!;
  private barHull = document.getElementById('bar-hull')!;
  private hudRad = document.getElementById('hud-rad')!;
  private barRad = document.getElementById('bar-rad')!;
  private hudDepth = document.getElementById('hud-depth')!;
  private hudVel = document.getElementById('hud-vel')!;
  private logCount = document.getElementById('log-count')!;

  private instMag = document.getElementById('inst-mag')!;
  private instGrav = document.getElementById('inst-grav')!;
  private instThr = document.getElementById('inst-thr')!;

  private btnDive = document.getElementById('btn-dive')!;
  private btnRaise = document.getElementById('btn-raise')!;
  private btnScan = document.getElementById('btn-scan')!;
  private btnReroute = document.getElementById('btn-reroute')!;
  private btnMute = document.getElementById('btn-mute')!;
  private hintBar = document.getElementById('hint-bar')!;

  // Non-blocking Tutorial Strip
  private tutorialStrip = document.getElementById('tutorial-strip')!;
  private tutKicker = document.getElementById('tut-kicker')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutDots = document.getElementById('tut-dots')!;
  private btnTutNext = document.getElementById('btn-tut-next')!;

  private modalDiscovery = document.getElementById('modal-discovery')!;
  private discKicker = document.getElementById('disc-kicker')!;
  private discTitle = document.getElementById('disc-title')!;
  private discBody = document.getElementById('disc-body')!;
  private discFact = document.getElementById('disc-fact')!;

  private modalPuzzle = document.getElementById('modal-puzzle')!;
  private puzzleTitle = document.getElementById('puzzle-title')!;
  private puzzleGrid = document.getElementById('puzzle-grid')!;
  private puzzleTargetBadge = document.getElementById('puzzle-target-badge')!;
  private puzzleTargetName = document.getElementById('puzzle-target-name')!;

  private modalLog = document.getElementById('modal-log')!;
  private logList = document.getElementById('log-list')!;

  private modalEnd = document.getElementById('modal-end')!;
  private endKicker = document.getElementById('end-kicker')!;
  private endTitle = document.getElementById('end-title')!;
  private endBody = document.getElementById('end-body')!;
  private endScore = document.getElementById('end-score')!;
  private endMap = document.getElementById('end-map')!;
  private endConcepts = document.getElementById('end-concepts')!;
  private endPuzzles = document.getElementById('end-puzzles')!;
  private endRank = document.getElementById('end-rank')!;
  private btnEndContinue = document.getElementById('btn-end-continue')!;

  // State
  private tutorialIndex = 0;
  private activePuzzle: CircuitPuzzleState | null = null;
  private activePuzzleInst: InstrumentId = 'magnetometer';
  private discoveredSet = new Set<ConceptId>();
  private modalOpenCount = 0;
  private isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  private thrustState: -1 | 0 | 1 = 0;

  constructor(audio: AudioSystem) {
    super();
    this.audio = audio;
    this.applyDeviceCopy();
    this.bindEvents();
    this.syncMuteLabel();
  }

  private applyDeviceCopy(): void {
    if (this.isCoarse) {
      this.btnDive.innerHTML = 'DIVE<small>INWARD</small>';
      this.btnRaise.innerHTML = 'RAISE<small>OUTWARD</small>';
      this.btnScan.innerHTML = 'SCAN<small>PULSE</small>';
      this.btnReroute.innerHTML = 'REROUTE<small>FIX</small>';
      this.hintBar.innerHTML = 'Tap <strong>DIVE / RAISE</strong> or drag · Tap <strong>SCAN</strong> near targets';
    }
  }

  private bindEvents(): void {
    // Title screen
    document.getElementById('btn-start')!.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.play('uiClick');
      this.emit('start', { skipTutorial: false });
    });

    document.getElementById('btn-title-log')!.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.play('uiClick');
      this.openMissionLog();
    });

    // Top HUD actions
    document.getElementById('btn-log')!.addEventListener('click', () => {
      this.audio.play('uiClick');
      this.openMissionLog();
    });

    document.getElementById('btn-help')!.addEventListener('click', () => {
      this.audio.play('uiClick');
      this.openTutorial(0);
    });

    this.btnMute.addEventListener('click', () => {
      void this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncMuteLabel();
    });

    // Instrument pills -> open puzzle if degraded
    [this.instMag, this.instGrav, this.instThr].forEach((el) => {
      el.addEventListener('click', () => {
        if (!el.classList.contains('degraded')) return;
        const inst = el.dataset.inst as InstrumentId;
        this.audio.play('uiClick');
        this.emit('openPuzzle', { instrument: inst });
      });
    });

    this.bannerDegraded.addEventListener('click', () => {
      this.audio.play('uiClick');
      this.emit('openPuzzle', {});
    });

    this.btnReroute.addEventListener('click', () => {
      this.audio.play('uiClick');
      this.emit('openPuzzle', {});
    });

    // Flight buttons (pointerdown/up for continuous thrust on desktop & mobile)
    const bindThrustBtn = (btn: HTMLElement, dir: -1 | 1) => {
      const start = (e: Event) => {
        e.preventDefault();
        void this.audio.unlockAndStartBgm();
        this.thrustState = dir;
        btn.classList.add('active');
        this.emit('thrust', { dir });
      };
      const stop = (e: Event) => {
        e.preventDefault();
        btn.classList.remove('active');
        if (this.thrustState === dir) {
          this.thrustState = 0;
          this.emit('thrust', { dir: 0 });
        }
      };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
      btn.addEventListener('pointercancel', stop);
    };

    bindThrustBtn(this.btnDive, -1);
    bindThrustBtn(this.btnRaise, 1);

    this.btnScan.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      void this.audio.unlockAndStartBgm();
      this.btnScan.classList.add('active');
      this.emit('scan');
      setTimeout(() => this.btnScan.classList.remove('active'), 140);
    });

    // Tutorial buttons
    document.getElementById('btn-tut-skip')!.addEventListener('click', () => {
      this.audio.play('uiClick');
      this.closeTutorial();
    });

    this.btnTutNext.addEventListener('click', () => {
      this.audio.play('uiClick');
      if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
        this.tutorialIndex += 1;
        this.renderTutorialStep();
      } else {
        this.closeTutorial();
      }
    });

    // Discovery modal
    document.getElementById('btn-disc-ok')!.addEventListener('click', () => {
      this.audio.play('uiClick');
      this.closeDiscovery();
    });

    // Puzzle modal
    document.getElementById('btn-puzzle-close')!.addEventListener('click', () => {
      this.audio.play('uiClick');
      this.closePuzzle();
    });

    // Log modal
    document.getElementById('btn-log-close')!.addEventListener('click', () => {
      this.audio.play('uiClick');
      this.closeMissionLog();
    });

    // End modal
    document.getElementById('btn-end-restart')!.addEventListener('click', () => {
      this.audio.play('uiClick');
      this.hideEndScreen();
      this.emit('restart');
    });

    this.btnEndContinue.addEventListener('click', () => {
      this.audio.play('uiClick');
      this.hideEndScreen();
      this.emit('continueEndless');
    });
  }

  private syncMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'SFX OFF' : 'SFX ON';
  }

  private setModalDelta(delta: number): void {
    this.modalOpenCount = Math.max(0, this.modalOpenCount + delta);
    const hasModal = this.modalOpenCount > 0;
    this.uiRoot.classList.toggle('hidden', hasModal);
    this.emit('pauseChange', { paused: hasModal });
  }

  public isModalOpen(): boolean {
    return this.modalOpenCount > 0;
  }

  public showTitle(): void {
    this.titleScreen.classList.remove('hidden');
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.statusWrap.classList.add('hidden');
    this.closeTutorial();
    this.hideEndScreen();
  }

  public showGameplayHud(): void {
    this.titleScreen.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
    this.statusWrap.classList.remove('hidden');
  }

  public updateHud(snap: HudSnapshot): void {
    this.discoveredSet = new Set(snap.discoveredConcepts);

    this.hudPhase.textContent = snap.phaseName;
    this.hudScore.textContent = `${snap.score} DATA`;

    const mapPct = Math.round(snap.mapProgress);
    this.hudMapPct.textContent = `${mapPct}% (${snap.nodesMapped}/${snap.totalNodes})`;
    this.barMap.style.width = `${Math.min(100, mapPct)}%`;

    const hull = Math.round(snap.hull);
    this.hudHull.textContent = `${hull}%`;
    this.barHull.style.width = `${Math.max(0, Math.min(100, hull))}%`;
    this.barHull.classList.toggle('warn', hull <= 60 && hull > 30);
    this.barHull.classList.toggle('crit', hull <= 30);

    const rad = Math.round(snap.radiation);
    this.hudRad.textContent = `${rad}%`;
    this.barRad.style.width = `${Math.max(0, Math.min(100, rad))}%`;

    if (snap.depthKm >= 0) {
      this.hudDepth.textContent = `+${Math.round(snap.depthKm).toLocaleString()} km`;
      this.hudDepth.style.color = '#8df5ff';
    } else {
      this.hudDepth.textContent = `${Math.round(snap.depthKm).toLocaleString()} km H₂`;
      this.hudDepth.style.color = '#2ef2a5';
    }

    this.hudVel.textContent = `${snap.velocityKms.toFixed(1)} km/s`;
    this.logCount.textContent = `${snap.discoveredConcepts.length}/${CONCEPT_ORDER.length}`;

    this.instMag.classList.toggle('degraded', !snap.instruments.magnetometer);
    this.instGrav.classList.toggle('degraded', !snap.instruments.gravity);
    this.instThr.classList.toggle('degraded', !snap.instruments.thrusters);

    const anyDegraded =
      !snap.instruments.magnetometer || !snap.instruments.gravity || !snap.instruments.thrusters;

    this.bannerDegraded.classList.toggle('hidden', !anyDegraded);
    this.btnReroute.classList.toggle('hidden', !anyDegraded);

    if (snap.overchargeSec > 0) {
      this.bannerOvercharge.classList.remove('hidden');
      this.bannerOvercharge.textContent = `⚡ OVERCHARGE BOOST (${snap.overchargeSec.toFixed(1)}s) · 2× DATA & SHIELD`;
    } else {
      this.bannerOvercharge.classList.add('hidden');
    }
  }

  public openTutorial(step = 0): void {
    this.tutorialIndex = step;
    this.renderTutorialStep();
    this.tutorialStrip.classList.remove('hidden');
    this.hintBar.classList.add('hidden');
  }

  private renderTutorialStep(): void {
    const s = TUTORIAL_STEPS[this.tutorialIndex];
    this.tutKicker.textContent = `STEP ${this.tutorialIndex + 1}/${TUTORIAL_STEPS.length}`;
    this.tutTitle.textContent = s.title;
    this.tutBody.textContent = `${s.body} ${s.tip}`;
    this.btnTutNext.textContent =
      this.tutorialIndex === TUTORIAL_STEPS.length - 1 ? 'Done' : 'Next';

    this.tutDots.innerHTML = '';
    TUTORIAL_STEPS.forEach((_, idx) => {
      const dot = document.createElement('span');
      dot.className = idx === this.tutorialIndex ? 'step-dot active' : 'step-dot';
      this.tutDots.appendChild(dot);
    });
  }

  public closeTutorial(): void {
    if (this.tutorialStrip.classList.contains('hidden')) return;
    this.tutorialStrip.classList.add('hidden');
    this.hintBar.classList.remove('hidden');
  }

  public showDiscovery(conceptId: ConceptId): void {
    if (!this.modalDiscovery.classList.contains('hidden')) return;
    const concept = EDUCATIONAL_CONCEPTS[conceptId];
    this.discoveredSet.add(conceptId);
    this.discKicker.textContent = `NEW CONCEPT · ${concept.shortTag}`;
    this.discTitle.textContent = concept.title;
    this.discBody.textContent = concept.definition;
    this.discFact.innerHTML = `<strong>Real-World Connection:</strong> ${concept.realWorldFact.replace('Real Juno Fact: ', '')}`;
    this.modalDiscovery.classList.remove('hidden');
    this.setModalDelta(1);
  }

  public closeDiscovery(): void {
    if (this.modalDiscovery.classList.contains('hidden')) return;
    this.modalDiscovery.classList.add('hidden');
    this.setModalDelta(-1);
  }

  public openCircuitPuzzle(instrument: InstrumentId, phase: number): void {
    if (!this.modalPuzzle.classList.contains('hidden')) return;
    this.activePuzzleInst = instrument;
    const gridSize = phase >= 3 ? 4 : 3;
    this.activePuzzle = generateCircuitPuzzle(gridSize);

    const meta = INSTRUMENT_META[instrument];
    this.puzzleTitle.textContent = `Reroute Power → ${meta.name}`;
    this.puzzleTargetName.innerHTML = `${meta.short}<br>ONLINE`;
    this.puzzleTargetBadge.classList.remove('powered');

    this.renderPuzzleGrid();
    this.modalPuzzle.classList.remove('hidden');
    this.setModalDelta(1);
  }

  private renderPuzzleGrid(): void {
    if (!this.activePuzzle) return;
    const { size, tiles, entryRow, exitRow, solved } = this.activePuzzle;
    this.puzzleGrid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    this.puzzleGrid.innerHTML = '';

    this.puzzleTargetBadge.classList.toggle('powered', solved);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const tile = tiles[r][c];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `circuit-cell${tile.powered ? ' powered' : ''}`;
        btn.setAttribute('aria-label', `Circuit tile row ${r + 1} col ${c + 1}`);
        btn.innerHTML = this.buildTileSvg(
          getTileMask(tile),
          tile.powered,
          c === 0 && r === entryRow,
          c === size - 1 && r === exitRow
        );
        btn.addEventListener('click', () => {
          if (!this.activePuzzle || this.activePuzzle.solved) return;
          this.audio.play('puzzleClick', { jitter: 0.08 });
          const justSolved = rotateCircuitTile(this.activePuzzle, r, c);
          this.renderPuzzleGrid();
          if (justSolved) {
            this.audio.play('puzzleSuccess');
            setTimeout(() => {
              this.closePuzzle();
              this.emit('puzzleSolved', { instrument: this.activePuzzleInst });
            }, 420);
          }
        });
        this.puzzleGrid.appendChild(btn);
      }
    }
  }

  private buildTileSvg(mask: number, powered: boolean, isEntry: boolean, isExit: boolean): string {
    const stroke = powered ? '#38e2ff' : '#536ca8';
    const glow = powered ? 'filter="drop-shadow(0 0 4px #38e2ff)"' : '';
    const lines: string[] = [];

    if (mask & DIR_N) lines.push('<line x1="32" y1="32" x2="32" y2="2" />');
    if (mask & DIR_E) lines.push('<line x1="32" y1="32" x2="62" y2="32" />');
    if (mask & DIR_S) lines.push('<line x1="32" y1="32" x2="32" y2="62" />');
    if (mask & DIR_W) lines.push('<line x1="32" y1="32" x2="2" y2="32" />');

    const entryMarker = isEntry
      ? '<polygon points="2,24 12,32 2,40" fill="#ffb020" />'
      : '';
    const exitMarker = isExit
      ? `<polygon points="52,24 62,32 52,40" fill="${powered ? '#2ef2a5' : '#ff3b9a'}" />`
      : '';

    return `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <g stroke="${stroke}" stroke-width="8" stroke-linecap="round" ${glow}>
          ${lines.join('')}
        </g>
        <circle cx="32" cy="32" r="7" fill="${powered ? '#d8fbff' : '#314578'}" stroke="${stroke}" stroke-width="2" />
        ${entryMarker}
        ${exitMarker}
      </svg>
    `;
  }

  public closePuzzle(): void {
    if (this.modalPuzzle.classList.contains('hidden')) return;
    this.modalPuzzle.classList.add('hidden');
    this.activePuzzle = null;
    this.setModalDelta(-1);
  }

  public openMissionLog(): void {
    if (!this.modalLog.classList.contains('hidden')) return;
    this.logList.innerHTML = '';
    for (const id of CONCEPT_ORDER) {
      const c = EDUCATIONAL_CONCEPTS[id];
      const unlocked = this.discoveredSet.has(id);
      const item = document.createElement('div');
      item.className = `log-entry${unlocked ? '' : ' locked'}`;
      if (unlocked) {
        item.innerHTML = `
          <h4><span>${c.title}</span><small style="color:#2ef2a5;font-size:11px;">MAPPED</small></h4>
          <p>${c.definition}</p>
          <p class="log-fact">★ ${c.realWorldFact}</p>
        `;
      } else {
        item.innerHTML = `
          <h4><span>??? (${c.shortTag})</span><small style="color:#9eb9d9;font-size:11px;">UNDISCOVERED</small></h4>
          <p>Hint: ${c.unlockHint}</p>
        `;
      }
      this.logList.appendChild(item);
    }
    this.modalLog.classList.remove('hidden');
    this.setModalDelta(1);
  }

  public closeMissionLog(): void {
    if (this.modalLog.classList.contains('hidden')) return;
    this.modalLog.classList.add('hidden');
    this.setModalDelta(-1);
  }

  public showEndScreen(victory: boolean, snap: HudSnapshot): void {
    this.endKicker.textContent = victory ? 'JUNO MISSION COMPLETE' : 'SAFE MODE ENGAGED';
    this.endTitle.textContent = victory
      ? 'Jupiter’s Magnetosphere Mapped!'
      : 'Radiation Limit Reached';
    this.endBody.textContent = victory
      ? 'Incredible piloting, Navigator! You plunged 15,000 km into Jupiter’s liquid metallic hydrogen dynamo, ducked beneath its lethal radiation belts, and mapped its polar auroras and fuzzy core.'
      : 'Intense equatorial radiation forced Juno into Safe Mode to protect its titanium vault. Try diving deeper under the radiation torus and rerouting power when spikes occur!';

    this.endScore.textContent = `${snap.score}`;
    this.endMap.textContent = `${Math.round(snap.mapProgress)}%`;
    this.endConcepts.textContent = `${snap.discoveredConcepts.length}/${CONCEPT_ORDER.length}`;
    this.endPuzzles.textContent = `${snap.puzzlesSolved}`;

    const rank =
      snap.score >= 2200
        ? 'Rank: Chief Jovian Dynamo Cartographer'
        : snap.score >= 1300
        ? 'Rank: Senior Polar Plunge Navigator'
        : 'Rank: Orbital Magnetosphere Cadet';
    this.endRank.innerHTML = `<strong>${rank}</strong> — Jupiter’s magnetosphere stretches millions of kilometers into space, powered by its hidden liquid metallic hydrogen ocean.`;

    this.btnEndContinue.classList.toggle('hidden', !victory);
    this.modalEnd.classList.remove('hidden');
    this.setModalDelta(1);
  }

  public hideEndScreen(): void {
    if (this.modalEnd.classList.contains('hidden')) return;
    this.modalEnd.classList.add('hidden');
    this.setModalDelta(-1);
  }
}
