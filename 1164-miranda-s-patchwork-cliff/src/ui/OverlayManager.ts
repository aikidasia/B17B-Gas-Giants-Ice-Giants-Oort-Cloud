import { CONCEPTS, MISSIONS, TUTORIAL_STEPS } from '../data/missions';
import type { GameScreen, JournalEntry, RunTelemetry, SaveData, TheoryId } from '../types';
import type { SurveyAudio } from '../systems/audio';
import { persistSave } from '../systems/storage';

export interface OverlayCallbacks {
  onStartMission: (missionId: number) => void;
  onLaunch: () => void;
  onAimSlider: (angleDeg: number, powerMs: number) => void;
  onPing: () => void;
  onSteer: (dir: 'left' | 'right', active: boolean) => void;
  onPauseChange: (paused: boolean) => void;
}

function formatSimTime(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export class OverlayManager {
  private audio: SurveyAudio;
  private save: SaveData;
  private cb: OverlayCallbacks;

  private titleOverlay = document.getElementById('title-overlay')!;
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private aimControls = document.getElementById('aim-controls')!;
  private flightControls = document.getElementById('flight-controls')!;
  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalContent = document.getElementById('modal-content')!;
  private toastBanner = document.getElementById('toast-banner')!;

  private lblMission = document.getElementById('hud-mission')!;
  private lblDepth = document.getElementById('hud-depth')!;
  private lblTime = document.getElementById('hud-time')!;
  private lblVel = document.getElementById('hud-vel')!;
  private lblBeacons = document.getElementById('hud-beacons')!;
  private lblShields = document.getElementById('hud-shields')!;

  private sliderAngle = document.getElementById('slider-angle') as HTMLInputElement;
  private sliderPower = document.getElementById('slider-power') as HTMLInputElement;
  private lblAngle = document.getElementById('lbl-angle')!;
  private lblPower = document.getElementById('lbl-power')!;
  private btnMute = document.getElementById('btn-mute')!;
  private flightHint = document.getElementById('flight-hint')!;

  private toastTimer: number | null = null;
  private currentScreen: GameScreen = 'title';
  private activeRunTelemetry: RunTelemetry | null = null;

  constructor(audio: SurveyAudio, save: SaveData, cb: OverlayCallbacks) {
    this.audio = audio;
    this.save = save;
    this.cb = cb;
    this.bindControls();
    this.updateMuteLabel();
    this.adaptTouchCopy();
  }

  private adaptTouchCopy(): void {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (coarse) {
      this.flightHint.textContent = 'Tap Left / Right to dodge ice • Tap LASER PING to scan beacons';
    }
  }

  private bindControls(): void {
    document.getElementById('btn-start')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.titleOverlay.classList.add('hidden');
      this.cb.onStartMission(this.save.unlockedMission);
      if (!this.save.completedTutorial) {
        this.openTutorialWizard(0);
      } else {
        this.openMissionBrief(this.save.unlockedMission);
      }
    });

    document.getElementById('btn-title-journal')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.openJournalArchive();
    });

    document.getElementById('btn-journal')?.addEventListener('click', () => {
      this.audio.play('click');
      this.openJournalArchive();
    });

    document.getElementById('btn-help')?.addEventListener('click', () => {
      this.audio.play('click');
      this.openTutorialWizard(0);
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    const syncSliders = () => {
      const a = Number(this.sliderAngle.value);
      const p = Number(this.sliderPower.value);
      this.lblAngle.textContent = `${a}°`;
      this.lblPower.textContent = `${p} m/s`;
      this.cb.onAimSlider(a, p);
    };
    this.sliderAngle.addEventListener('input', syncSliders);
    this.sliderPower.addEventListener('input', syncSliders);

    document.getElementById('btn-launch')?.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.cb.onLaunch();
    });

    document.getElementById('btn-ping')?.addEventListener('click', () => {
      this.cb.onPing();
    });

    const bindHold = (id: string, dir: 'left' | 'right') => {
      const el = document.getElementById(id);
      if (!el) return;
      const start = (e: Event) => {
        e.preventDefault();
        el.classList.add('active');
        this.cb.onSteer(dir, true);
      };
      const end = () => {
        el.classList.remove('active');
        this.cb.onSteer(dir, false);
      };
      el.addEventListener('pointerdown', start);
      el.addEventListener('pointerup', end);
      el.addEventListener('pointerleave', end);
      el.addEventListener('pointercancel', end);
    };
    bindHold('btn-steer-left', 'left');
    bindHold('btn-steer-right', 'right');
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Sound: Off' : 'Sound: On';
  }

  public syncAimSliders(angleDeg: number, powerMs: number): void {
    this.sliderAngle.value = String(angleDeg);
    this.sliderPower.value = String(powerMs);
    this.lblAngle.textContent = `${angleDeg}°`;
    this.lblPower.textContent = `${powerMs} m/s`;
  }

  public setScreen(screen: GameScreen): void {
    this.currentScreen = screen;
    const isTitle = screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudTop.classList.toggle('hidden', isTitle);
    this.hudBottom.classList.toggle('hidden', screen !== 'aiming' && screen !== 'falling');
    this.aimControls.classList.toggle('hidden', screen !== 'aiming');
    this.flightControls.classList.toggle('hidden', screen !== 'falling');
  }

  public updateTelemetry(t: {
    missionId: number;
    depthKm: number;
    simDropSeconds: number;
    velocityMs: number;
    beaconsScanned: number;
    beaconsTotal: number;
    shields: number;
  }): void {
    this.lblMission.textContent = `${t.missionId} / ${MISSIONS.length}`;
    this.lblDepth.textContent = `${t.depthKm.toFixed(1)} km`;
    this.lblTime.textContent = formatSimTime(t.simDropSeconds);
    this.lblVel.textContent = `${t.velocityMs.toFixed(1)} m/s`;
    this.lblBeacons.textContent = `${t.beaconsScanned} / ${t.beaconsTotal}`;
    this.lblShields.textContent = '♦'.repeat(t.shields) + '◇'.repeat(Math.max(0, 3 - t.shields));
  }

  public showToast(msg: string): void {
    this.toastBanner.textContent = msg;
    this.toastBanner.classList.remove('hidden');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.add('hidden');
    }, 3200);
  }

  private openModal(html: string): void {
    this.cb.onPauseChange(true);
    this.modalContent.innerHTML = html;
    this.modalBackdrop.classList.remove('hidden');
  }

  private closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
    this.cb.onPauseChange(false);
  }

  // 1. Interactive Introductory Tutorial Wizard
  public openTutorialWizard(stepIndex: number): void {
    const step = TUTORIAL_STEPS[stepIndex];
    const isLast = stepIndex === TUTORIAL_STEPS.length - 1;
    this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">${step.eyebrow}</div>
      <h2 class="modal-title">${step.title}</h2>
      <p class="modal-body">${step.body}</p>
      <div class="callout-box"><strong>Quick Tip:</strong> ${step.tip}</div>
      <div class="modal-footer">
        ${stepIndex > 0 ? '<button class="btn btn-secondary" id="tut-prev" type="button">Back</button>' : '<button class="btn btn-secondary" id="tut-skip" type="button">Skip Intro</button>'}
        <button class="btn" id="tut-next" type="button">${isLast ? 'Begin Mission 1' : 'Next Step'}</button>
      </div>
    `);

    document.getElementById('tut-skip')?.addEventListener('click', () => {
      this.audio.play('click');
      this.save.completedTutorial = true;
      void persistSave(this.save);
      this.closeModal();
    });
    document.getElementById('tut-prev')?.addEventListener('click', () => {
      this.audio.play('click');
      this.openTutorialWizard(stepIndex - 1);
    });
    document.getElementById('tut-next')?.addEventListener('click', () => {
      this.audio.play('click');
      if (isLast) {
        this.save.completedTutorial = true;
        void persistSave(this.save);
        this.closeModal();
        this.triggerConceptIfNew('verona_rupes');
      } else {
        this.openTutorialWizard(stepIndex + 1);
      }
    });
  }

  // 2. Mission Brief Modal
  public openMissionBrief(missionId: number): void {
    const mission = MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];
    this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">Mission Brief ${mission.id} of ${MISSIONS.length}</div>
      <h2 class="modal-title">${mission.title}</h2>
      <p class="modal-body">${mission.briefing}</p>
      <div class="callout-box">
        <strong>Survey Goals:</strong> Reach the <strong>20.0 km</strong> canyon floor • Scan <strong>${mission.evidenceNodes.length} Evidence Beacons</strong> • Dodge falling ice shrapnel${mission.hasCryoVents ? ' & cryo-vent gusts' : ''}.
      </div>
      <div class="modal-footer">
        ${
          this.save.unlockedMission > 1
            ? `<button class="btn btn-secondary" id="brief-select" type="button">All Missions</button>`
            : ''
        }
        <button class="btn" id="brief-go" type="button">Deploy to Rim</button>
      </div>
    `);

    document.getElementById('brief-select')?.addEventListener('click', () => {
      this.audio.play('click');
      this.openMissionSelector();
    });
    document.getElementById('brief-go')?.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
      this.cb.onStartMission(mission.id);
      this.triggerConceptIfNew('verona_rupes');
    });
  }

  private openMissionSelector(): void {
    const cards = MISSIONS.map((m) => {
      const unlocked = m.id <= this.save.unlockedMission;
      return `
        <button class="choice-btn" data-mid="${m.id}" ${unlocked ? '' : 'disabled style="opacity:0.45;cursor:not-allowed"'}>
          <div class="choice-title">Mission ${m.id}: ${m.title}</div>
          <div class="choice-desc">${unlocked ? m.subtitle : 'Complete the previous mission to unlock.'}</div>
        </button>
      `;
    }).join('');

    this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">Verona Rupes Expedition Map</div>
      <h2 class="modal-title">Select Survey Mission</h2>
      <div class="choice-grid">${cards}</div>
      <div class="modal-footer">
        <button class="btn btn-secondary" id="sel-close" type="button">Close</button>
      </div>
    `);

    this.modalContent.querySelectorAll<HTMLButtonElement>('button[data-mid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.mid);
        this.audio.play('click');
        this.openMissionBrief(id);
      });
    });
    document.getElementById('sel-close')?.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
    });
  }

  // 3. Auto-Pop Plain-Language Concept Explanation Wizard
  public triggerConceptIfNew(conceptId: string): void {
    if (this.save.seenConcepts.includes(conceptId)) return;
    const card = CONCEPTS[conceptId];
    if (!card) return;
    this.save.seenConcepts.push(conceptId);
    void persistSave(this.save);

    this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">${card.eyebrow}</div>
      <h2 class="modal-title">${card.title}</h2>
      <div class="callout-box"><strong>In Plain Words (${card.termBadge}):</strong><br/>${card.plainDefinition}</div>
      <p class="modal-body" style="color:var(--text-muted);font-size:14px;"><strong>Real-World Science:</strong> ${card.realWorldLink}</p>
      <div class="modal-footer">
        <button class="btn" id="concept-ok" type="button">Got It — Resume Survey</button>
      </div>
    `);

    document.getElementById('concept-ok')?.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
    });
  }

  // 4. Post-Descent Handler -> Theory Puzzle or Retry
  public handleRunFinished(telemetry: RunTelemetry): void {
    this.activeRunTelemetry = telemetry;
    if (!telemetry.completedFloor) {
      this.openModal(`
        <div class="chevron-stripe"></div>
        <div class="modal-eyebrow">Probe Hull Damaged</div>
        <h2 class="modal-title">Descent Interrupted at ${telemetry.maxDepthKm.toFixed(1)} km</h2>
        <p class="modal-body">Falling ice shrapnel knocked out the probe’s shields before reaching the 20.0 km floor. You still gathered valuable altimeter data!</p>
        <div class="journal-metrics">
          <div class="metric-box"><div class="hud-label">Depth Reached</div><div class="hud-value cyan">${telemetry.maxDepthKm.toFixed(1)} km</div></div>
          <div class="metric-box"><div class="hud-label">Miranda Drop Time</div><div class="hud-value">${formatSimTime(telemetry.simDropSeconds)}</div></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="fail-log" type="button">Log Partial Data</button>
          <button class="btn" id="fail-retry" type="button">Retry Mission</button>
        </div>
      `);
      document.getElementById('fail-retry')?.addEventListener('click', () => {
        this.audio.play('click');
        this.closeModal();
        this.cb.onStartMission(telemetry.missionId);
      });
      document.getElementById('fail-log')?.addEventListener('click', () => {
        this.audio.play('click');
        this.openFieldJournalLogger(telemetry, 'Partial drop data logged before canyon floor.');
      });
      return;
    }

    // Reached 20-km floor! Introduce Tectonic vs. Shatter concept if first time, then launch step-by-step Geology Theory Puzzle
    const showPuzzle = () => this.openTheoryPuzzleStep(telemetry, 0, 0);
    if (!this.save.seenConcepts.includes('tectonic_vs_shatter')) {
      this.save.seenConcepts.push('tectonic_vs_shatter');
      void persistSave(this.save);
      const card = CONCEPTS.tectonic_vs_shatter;
      this.openModal(`
        <div class="chevron-stripe"></div>
        <div class="modal-eyebrow">20.0 km Canyon Floor Reached! • ${card.eyebrow}</div>
        <h2 class="modal-title">${card.title}</h2>
        <div class="callout-box"><strong>In Plain Words:</strong><br/>${card.plainDefinition}</div>
        <p class="modal-body" style="color:var(--text-muted);font-size:14px;"><strong>Real-World Science:</strong> ${card.realWorldLink}</p>
        <div class="modal-footer">
          <button class="btn" id="puzzle-intro-next" type="button">Analyze Your Evidence</button>
        </div>
      `);
      document.getElementById('puzzle-intro-next')?.addEventListener('click', () => {
        this.audio.play('click');
        showPuzzle();
      });
    } else {
      showPuzzle();
    }
  }

  private openTheoryPuzzleStep(telemetry: RunTelemetry, qIdx: number, correctSoFar: number): void {
    const mission = MISSIONS.find((m) => m.id === telemetry.missionId) ?? MISSIONS[0];
    const q = mission.puzzleQuestions[qIdx];
    if (!q) {
      telemetry.puzzleScore = correctSoFar;
      telemetry.score += correctSoFar * 200;
      const summary =
        mission.id === 1
          ? 'Normal fault scarps & low gravity favor Tectonic Upwelling.'
          : mission.id === 2
            ? 'Symmetric chevrons & differing ages favor Tectonic Upwelling over a single shatter.'
            : 'Tidal heating drove Tectonic Upwelling, alongside early impact fracturing.';
      this.openFieldJournalLogger(telemetry, summary);
      return;
    }

    this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">Geology Evidence Puzzle • Step ${qIdx + 1} of ${mission.puzzleQuestions.length}</div>
      <h2 class="modal-title">${q.evidenceTitle}</h2>
      <p class="modal-body">${q.observation}</p>
      <p style="font-size:13px;color:var(--cyan-bright);margin:0 0 8px 0;"><strong>Which theory does this geological clue best support?</strong></p>
      <div class="choice-grid">
        <button class="choice-btn" id="ans-upwelling" type="button">
          <div class="choice-title">Tectonic Upwelling</div>
          <div class="choice-desc">Warm buoyant ice rose from Miranda’s interior, stretching the crust into cliffs & chevrons.</div>
        </button>
        <button class="choice-btn" id="ans-shatter" type="button">
          <div class="choice-title">Shatter &amp; Reassemble</div>
          <div class="choice-desc">Giant impacts smashed Miranda into pieces that clumped back together like a jigsaw puzzle.</div>
        </button>
      </div>
      <div id="puzzle-feedback" class="callout-box hidden"></div>
      <div class="modal-footer">
        <button class="btn hidden" id="puzzle-continue" type="button">Continue</button>
      </div>
    `);

    let answered = false;
    const handleAnswer = (picked: TheoryId) => {
      if (answered) return;
      answered = true;
      const isCorrect = picked === q.correctTheory;
      const nextScore = isCorrect ? correctSoFar + 1 : correctSoFar;
      this.audio.play(isCorrect ? 'collect' : 'click');

      const btnUp = document.getElementById('ans-upwelling')!;
      const btnSh = document.getElementById('ans-shatter')!;
      (picked === 'upwelling' ? btnUp : btnSh).classList.add(isCorrect ? 'correct' : 'wrong');
      if (!isCorrect) {
        (q.correctTheory === 'upwelling' ? btnUp : btnSh).classList.add('correct');
      }

      const fb = document.getElementById('puzzle-feedback')!;
      fb.innerHTML = `<strong>${isCorrect ? 'Great Analysis!' : 'Close! Here’s Why:'}</strong> ${q.explanation}`;
      fb.classList.remove('hidden');

      const cont = document.getElementById('puzzle-continue')!;
      cont.classList.remove('hidden');
      cont.addEventListener('click', () => {
        this.audio.play('click');
        this.openTheoryPuzzleStep(telemetry, qIdx + 1, nextScore);
      });
    };

    document.getElementById('ans-upwelling')?.addEventListener('click', () => handleAnswer('upwelling'));
    document.getElementById('ans-shatter')?.addEventListener('click', () => handleAnswer('shatter'));
  }

  // 5. Post-Run Field Journal Data Logger
  private openFieldJournalLogger(telemetry: RunTelemetry, theoryConclusion: string): void {
    const hasNextMission = telemetry.completedFloor && telemetry.missionId < MISSIONS.length;
    this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">Post-Run Field Journal • Data Verification</div>
      <h2 class="modal-title">Log Expedition #${this.save.journal.length + 1}: ${telemetry.missionTitle}</h2>
      <div class="journal-metrics">
        <div class="metric-box"><div class="hud-label">Laser Altimeter Height</div><div class="hud-value cyan">${telemetry.maxDepthKm.toFixed(1)} km</div></div>
        <div class="metric-box"><div class="hud-label">Miranda Freefall Time</div><div class="hud-value">${formatSimTime(telemetry.simDropSeconds)}</div></div>
        <div class="metric-box"><div class="hud-label">Peak Descent Speed</div><div class="hud-value mint">${telemetry.peakVelocityMs.toFixed(1)} m/s</div></div>
        <div class="metric-box"><div class="hud-label">Beacons &amp; Puzzle</div><div class="hud-value amber">${telemetry.beaconsScanned}/${telemetry.beaconsTotal} • ${telemetry.puzzleScore}/${telemetry.puzzleTotal}</div></div>
      </div>
      <label class="journal-check">
        <input type="checkbox" id="chk-alt" checked />
        <span>Verified Verona Rupes cliff elevation &amp; 0.079 m/s² slow-motion drop telemetry</span>
      </label>
      <label class="journal-check">
        <input type="checkbox" id="chk-theory" checked />
        <span>Logged geological conclusion: <em>${theoryConclusion}</em></span>
      </label>
      <div class="modal-footer">
        <button class="btn btn-amber" id="btn-save-journal" type="button">Save to Field Journal (+${telemetry.score} pts)</button>
      </div>
    `);

    document.getElementById('btn-save-journal')?.addEventListener('click', () => {
      const entry: JournalEntry = {
        id: `entry_${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        missionId: telemetry.missionId,
        missionTitle: telemetry.missionTitle,
        maxDepthKm: telemetry.maxDepthKm,
        simDropSeconds: telemetry.simDropSeconds,
        peakVelocityMs: telemetry.peakVelocityMs,
        beaconsScanned: telemetry.beaconsScanned,
        beaconsTotal: telemetry.beaconsTotal,
        theoryConclusion,
        score: telemetry.score,
      };
      this.save.journal.unshift(entry);
      if (this.save.journal.length > 20) this.save.journal.pop();
      this.save.highScore = Math.max(this.save.highScore, telemetry.score);
      if (telemetry.completedFloor && telemetry.missionId >= this.save.unlockedMission) {
        this.save.unlockedMission = Math.min(MISSIONS.length, telemetry.missionId + 1);
      }
      void persistSave(this.save);
      this.audio.play('journal');

      // Offer next mission or replay
      this.openModal(`
        <div class="chevron-stripe"></div>
        <div class="modal-eyebrow">Field Entry Saved • Best Score: ${this.save.highScore}</div>
        <h2 class="modal-title">${hasNextMission ? 'Next Survey Unlocked!' : 'Expedition Logged!'}</h2>
        <p class="modal-body">Your measurements of Miranda’s 20-km ice cliff are safely recorded in your Field Journal.</p>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="post-journal" type="button">View Journal</button>
          <button class="btn btn-secondary" id="post-replay" type="button">Replay Mission ${telemetry.missionId}</button>
          ${
            hasNextMission
              ? `<button class="btn" id="post-next" type="button">Mission ${telemetry.missionId + 1}</button>`
              : `<button class="btn" id="post-all" type="button">Select Mission</button>`
          }
        </div>
      `);

      document.getElementById('post-journal')?.addEventListener('click', () => {
        this.audio.play('click');
        this.openJournalArchive();
      });
      document.getElementById('post-replay')?.addEventListener('click', () => {
        this.audio.play('click');
        this.closeModal();
        this.cb.onStartMission(telemetry.missionId);
      });
      document.getElementById('post-next')?.addEventListener('click', () => {
        this.audio.play('click');
        this.openMissionBrief(telemetry.missionId + 1);
      });
      document.getElementById('post-all')?.addEventListener('click', () => {
        this.audio.play('click');
        this.openMissionSelector();
      });
    });
  }

  public openJournalArchive(): void {
    const entriesHtml =
      this.save.journal.length === 0
        ? '<p class="modal-body" style="color:var(--text-muted)">No field entries logged yet! Complete a descent down Verona Rupes to record your first planetary geology measurements.</p>'
        : this.save.journal
            .map(
              (e) => `
            <div class="journal-history-item">
              <strong style="color:var(--cyan-bright)">Mission ${e.missionId}: ${e.missionTitle}</strong>
              <span style="float:right;color:var(--amber)">${e.score} pts</span><br/>
              Depth: <strong>${e.maxDepthKm.toFixed(1)} km</strong> • Miranda Time: <strong>${formatSimTime(e.simDropSeconds)}</strong> • Peak Speed: <strong>${e.peakVelocityMs.toFixed(1)} m/s</strong> • Beacons: <strong>${e.beaconsScanned}/${e.beaconsTotal}</strong><br/>
              <span style="color:var(--text-muted)">Note: ${e.theoryConclusion}</span>
            </div>
          `,
            )
            .join('');

    this.openModal(`
      <div class="chevron-stripe"></div>
      <div class="modal-eyebrow">Outer-Moon Geologist Logbook • High Score: ${this.save.highScore}</div>
      <h2 class="modal-title">Miranda Field Journal (${this.save.journal.length} Entries)</h2>
      <div>${entriesHtml}</div>
      <div class="modal-footer">
        <button class="btn" id="arch-close" type="button">Close Journal</button>
      </div>
    `);

    document.getElementById('arch-close')?.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
    });
  }

  public getLastTelemetry(): RunTelemetry | null {
    return this.activeRunTelemetry;
  }
}
