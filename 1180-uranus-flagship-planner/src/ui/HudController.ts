import {
  ATMOSPHERIC_DATA,
  EDUCATIONAL_CONCEPTS,
  LAUNCH_WINDOWS,
  MANEUVER_PUZZLES,
} from '../data/missionData';
import type { MissionAudio } from '../audio';
import type { MissionEngine } from '../simulation/MissionEngine';
import type { MissionSnapshot } from '../types';

export class HudController {
  private engine: MissionEngine;
  private audio: MissionAudio;
  private lastCommandRenderKey = '';

  // Cached DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private topBar = document.getElementById('top-bar')!;
  private objectiveBanner = document.getElementById('objective-banner')!;
  private objectiveText = document.getElementById('objective-text')!;
  private panelTelemetry = document.getElementById('panel-telemetry')!;
  private panelCommand = document.getElementById('panel-command')!;
  private commandTitle = document.getElementById('command-title')!;
  private commandBadge = document.getElementById('command-badge')!;
  private commandBody = document.getElementById('command-body')!;

  private modalConcept = document.getElementById('modal-concept')!;
  private modalChoice = document.getElementById('modal-choice')!;
  private modalGraphs = document.getElementById('modal-graphs')!;
  private modalGlossary = document.getElementById('modal-glossary')!;
  private modalReport = document.getElementById('modal-report')!;
  private toastContainer = document.getElementById('toast-container')!;

  constructor(engine: MissionEngine, audio: MissionAudio) {
    this.engine = engine;
    this.audio = audio;
    this.bindStaticButtons();
    this.buildGlossary();

    this.engine.on('state', (snap: MissionSnapshot) => this.render(snap));
    this.engine.on('sfx', (name: Parameters<MissionAudio['play']>[0]) => this.audio.play(name));
    this.engine.on('toast', (msg: string) => this.showToast(msg));

    this.render(this.engine.getSnapshot());
  }

  private bindStaticButtons(): void {
    document.getElementById('btn-start-mission')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.engine.startNewCampaign(false);
    });

    document.getElementById('btn-open-lab')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.engine.openManeuverLab(0);
    });

    document.getElementById('btn-title-glossary')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.openGlossary();
    });

    document.getElementById('btn-hud-glossary')!.addEventListener('click', () => {
      this.audio.play('click');
      this.openGlossary();
    });

    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      this.audio.play('click');
      this.modalGlossary.classList.add('hidden');
      this.syncModalOpenState();
    });

    document.getElementById('btn-hud-graphs')!.addEventListener('click', () => {
      this.audio.play('click');
      this.openGraphs(this.engine.getSnapshot());
    });

    document.getElementById('btn-graphs-close')!.addEventListener('click', () => {
      this.audio.play('click');
      this.modalGraphs.classList.add('hidden');
      this.syncModalOpenState();
    });

    document.getElementById('btn-hud-lab')!.addEventListener('click', () => {
      const snap = this.engine.getSnapshot();
      if (snap.mode === 'puzzle') {
        this.engine.returnToCampaign();
      } else {
        this.engine.openManeuverLab(snap.activePuzzleIndex);
      }
    });

    document.getElementById('btn-hud-mute')!.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      const icon = document.getElementById('mute-icon')!;
      icon.textContent = muted ? '✕' : '♪';
    });

    document.getElementById('btn-concept-ok')!.addEventListener('click', () => {
      this.engine.dismissConcept();
    });

    document.getElementById('btn-toggle-telemetry')!.addEventListener('click', () => {
      this.panelTelemetry.classList.toggle('collapsed');
      const btn = document.getElementById('btn-toggle-telemetry')!;
      btn.textContent = this.panelTelemetry.classList.contains('collapsed') ? 'SHOW' : 'HIDE';
    });

    document.getElementById('btn-report-graphs')!.addEventListener('click', () => {
      this.audio.play('click');
      this.openGraphs(this.engine.getSnapshot());
    });

    document.getElementById('btn-report-lab')!.addEventListener('click', () => {
      this.modalReport.classList.add('hidden');
      this.engine.openManeuverLab(0);
    });

    document.getElementById('btn-report-restart')!.addEventListener('click', () => {
      this.modalReport.classList.add('hidden');
      this.engine.startNewCampaign(false);
    });

    // Inline "?" help badges on telemetry meters
    document.querySelectorAll<HTMLButtonElement>('.term-help').forEach((btn) => {
      btn.addEventListener('click', () => {
        const conceptId = btn.dataset.concept;
        if (conceptId) this.engine.triggerConcept(conceptId, true);
      });
    });

    // Keyboard shortcuts for desktop accessibility
    window.addEventListener('keydown', (e) => {
      const snap = this.engine.getSnapshot();
      if (snap.screen === 'title') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.engine.startNewCampaign(false);
        }
        return;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (snap.phase === 'tutorial_window' || snap.phase === 'launch_planning') {
          this.engine.cycleLaunchWindow(1);
        } else if (snap.phase === 'cruise_jupiter' || snap.phase === 'cruise_uranus') {
          this.engine.setSpeed(2);
        }
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        if (snap.phase === 'tutorial_window' || snap.phase === 'launch_planning') {
          this.engine.cycleLaunchWindow(-1);
        } else if (snap.phase === 'cruise_jupiter' || snap.phase === 'cruise_uranus') {
          this.engine.setSpeed(1);
        }
      } else if (e.code === 'Space' || e.code === 'Enter') {
        if (document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          this.engine.triggerPrimaryAction();
        }
      }
    });
  }

  private syncModalOpenState(): void {
    const uiLayer = document.getElementById('ui-layer')!;
    const anyOpen =
      !this.modalConcept.classList.contains('hidden') ||
      !this.modalChoice.classList.contains('hidden') ||
      !this.modalGraphs.classList.contains('hidden') ||
      !this.modalGlossary.classList.contains('hidden') ||
      !this.modalReport.classList.contains('hidden');
    uiLayer.classList.toggle('modal-open', anyOpen);
  }

  private showToast(msg: string): void {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    this.toastContainer.appendChild(el);
    window.setTimeout(() => el.remove(), 3400);
  }

  private openGlossary(): void {
    this.modalGlossary.classList.remove('hidden');
    this.syncModalOpenState();
  }

  private buildGlossary(): void {
    const list = document.getElementById('glossary-list')!;
    list.innerHTML = Object.values(EDUCATIONAL_CONCEPTS)
      .map(
        (c) => `
        <div class="glossary-item">
          <div class="glossary-term">${c.term}</div>
          <p class="glossary-def">${c.plainExplanation}</p>
        </div>`
      )
      .join('');
  }

  private openGraphs(snap: MissionSnapshot): void {
    const statusNote = document.getElementById('graphs-status-note')!;
    const grid = document.getElementById('graphs-grid')!;

    if (!snap.graphsUnlocked) {
      statusNote.textContent =
        'Locked until Uranus Orbit Arrival! Reach Uranus in the 13-year campaign to receive a Mission Telemetry Boost and unlock live atmospheric graphs.';
      grid.innerHTML = `
        <div class="graph-box">
          <h3>Temperature vs. Altitude</h3>
          <p class="graph-caption">Awaiting Uranus Arrival telemetry...</p>
        </div>
        <div class="graph-box">
          <h3>Methane &amp; Ice-Giant Gas Mix</h3>
          <p class="graph-caption">Awaiting Uranus Arrival telemetry...</p>
        </div>
        <div class="graph-box">
          <h3>Supersonic Zonal Winds</h3>
          <p class="graph-caption">Awaiting Uranus Arrival telemetry...</p>
        </div>`;
    } else {
      const probeDetail = snap.probeFinished
        ? `Enhanced with ${snap.probeDataPct}% direct Atmospheric Entry Probe descent data!`
        : 'Unlocked via Uranus Orbit Arrival telemetry boost! Drop the Atmospheric Probe to enrich deep-cloud data.';
      statusNote.textContent = probeDetail;

      const tempPoints = ATMOSPHERIC_DATA.temperatureProfile
        .map((pt, i) => {
          const x = 34 + (pt.tempK / 180) * 150;
          const y = 18 + i * 24;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

      const compBars = ATMOSPHERIC_DATA.composition
        .map(
          (c, i) => `
          <text x="4" y="${26 + i * 42}" fill="#cfe4f5" font-size="11" font-family="Space Mono">${c.gas} (${c.pct}%)</text>
          <rect x="4" y="${32 + i * 42}" width="192" height="12" rx="4" fill="#0b1d36"/>
          <rect x="4" y="${32 + i * 42}" width="${Math.max(10, (c.pct / 100) * 192).toFixed(1)}" height="12" rx="4" fill="${c.color}"/>`
        )
        .join('');

      const windBars = ATMOSPHERIC_DATA.windSpeeds
        .map(
          (w, i) => `
          <text x="4" y="${22 + i * 33}" fill="#cfe4f5" font-size="10.5" font-family="Space Mono">${w.depthBar}</text>
          <rect x="60" y="${12 + i * 33}" width="84" height="12" rx="4" fill="#0b1d36"/>
          <rect x="60" y="${12 + i * 33}" width="${((w.kmh / 950) * 84).toFixed(1)}" height="12" rx="4" fill="#00e5ff"/>
          <text x="196" y="${22 + i * 33}" text-anchor="end" fill="#ffd166" font-size="10" font-family="Space Mono">${w.kmh} km/h</text>`
        )
        .join('');

      grid.innerHTML = `
        <div class="graph-box">
          <h3>Temperature vs. Altitude</h3>
          <svg viewBox="0 0 200 155" width="100%" height="155" aria-label="Uranus temperature profile">
            <line x1="28" y1="10" x2="28" y2="140" stroke="#265077" stroke-width="1"/>
            <line x1="28" y1="140" x2="194" y2="140" stroke="#265077" stroke-width="1"/>
            <polyline fill="none" stroke="#00e5ff" stroke-width="2.5" points="${tempPoints}"/>
            ${ATMOSPHERIC_DATA.temperatureProfile
              .map((pt, i) => {
                const x = 34 + (pt.tempK / 180) * 150;
                const y = 18 + i * 24;
                return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="#ffd166"/>`;
              })
              .join('')}
            <text x="86" y="69" fill="#ffd166" font-size="9.5" font-family="Space Mono">49K Tropopause</text>
            <text x="30" y="152" fill="#8fb2ce" font-size="9.5" font-family="Space Mono">40K</text>
            <text x="194" y="152" text-anchor="end" fill="#8fb2ce" font-size="9.5" font-family="Space Mono">170K</text>
          </svg>
          <p class="graph-caption">Uranus reaches 49 Kelvin (-224°C) at its tropopause—the coldest planetary atmosphere in our Solar System!</p>
        </div>
        <div class="graph-box">
          <h3>Ice-Giant Gas Composition</h3>
          <svg viewBox="0 0 200 155" width="100%" height="155" aria-label="Uranus gas composition">
            ${compBars}
          </svg>
          <p class="graph-caption">Methane (CH4) absorbs red sunlight and reflects crisp cyan-blue light back into space.</p>
        </div>
        <div class="graph-box">
          <h3>Supersonic Wind Speeds</h3>
          <svg viewBox="0 0 200 155" width="100%" height="155" aria-label="Uranus wind speeds">
            ${windBars}
          </svg>
          <p class="graph-caption">Jet streams whip around Uranus at nearly 900 km/h—faster than a commercial jetliner!</p>
        </div>`;
    }

    this.modalGraphs.classList.remove('hidden');
    this.syncModalOpenState();
  }

  private render(snap: MissionSnapshot): void {
    // Title screen vs gameplay visibility
    const onTitle = snap.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !onTitle);
    this.topBar.classList.toggle('hidden', onTitle);
    this.objectiveBanner.classList.toggle('hidden', onTitle);
    this.panelTelemetry.classList.toggle('hidden', onTitle);
    this.panelCommand.classList.toggle('hidden', onTitle);

    const bestEl = document.getElementById('title-best-score')!;
    bestEl.textContent =
      snap.bestScore > 0 ? `BEST MISSION SCORE: ${snap.bestScore}` : 'BEST MISSION SCORE: --';

    if (onTitle) return;

    // Top bar stats
    document.getElementById('hud-year')!.textContent = snap.year.toFixed(1);
    document.getElementById('hud-telemetry')!.textContent = `${snap.telemetryGb} Gb`;
    document.getElementById('hud-phase')!.textContent =
      snap.mode === 'puzzle' ? 'MANEUVER LAB' : this.formatPhaseLabel(snap.phase);

    const btnGraphs = document.getElementById('btn-hud-graphs')!;
    btnGraphs.classList.toggle('locked', !snap.graphsUnlocked);
    btnGraphs.classList.toggle('unlocked-glow', snap.graphsUnlocked);

    const btnLab = document.getElementById('btn-hud-lab')!;
    btnLab.innerHTML =
      snap.mode === 'puzzle'
        ? '<span class="chip-icon">&#8592;</span> CAMPAIGN'
        : '<span class="chip-icon">&#9737;</span> LAB';

    // Telemetry meters
    document.getElementById('val-rtg')!.textContent = `${snap.rtgWatts} W`;
    (document.getElementById('bar-rtg') as HTMLElement).style.width = `${Math.min(
      100,
      (snap.rtgWatts / snap.rtgMaxWatts) * 100
    ).toFixed(1)}%`;

    document.getElementById('val-battery')!.textContent = `${snap.batteryPct}%`;
    const barBat = document.getElementById('bar-battery') as HTMLElement;
    barBat.style.width = `${snap.batteryPct}%`;
    barBat.className = `meter-fill ${snap.batteryPct < 25 ? 'coral-fill' : 'gold-fill'}`;

    const netW = snap.netPowerWatts;
    document.getElementById('sub-battery')!.textContent =
      netW >= 0
        ? `Net flow: +${netW} W (Charging)`
        : `Net flow: ${netW} W (Draining battery!)`;

    document.getElementById('val-deltav')!.textContent = `${snap.deltaV.toLocaleString()} m/s`;
    (document.getElementById('bar-deltav') as HTMLElement).style.width = `${Math.min(
      100,
      (snap.deltaV / snap.deltaVMax) * 100
    ).toFixed(1)}%`;

    document.getElementById('val-health')!.textContent = `${snap.healthPct}%`;
    (document.getElementById('bar-health') as HTMLElement).style.width = `${snap.healthPct}%`;

    // Milestones
    document.getElementById('ms-launch')!.classList.toggle('done', snap.milestones.launch);
    document.getElementById('ms-jupiter')!.classList.toggle('done', snap.milestones.jupiter);
    document.getElementById('ms-uranus')!.classList.toggle('done', snap.milestones.uranus);
    document.getElementById('ms-probe')!.classList.toggle('done', snap.milestones.probe);
    document.getElementById('ms-moons')!.classList.toggle('done', snap.milestones.moons);

    // Objective banner
    this.objectiveText.textContent = this.getObjectiveCopy(snap);

    // Educational Concept Modal
    if (snap.activeConcept) {
      document.getElementById('concept-tag')!.textContent = snap.activeConcept.tag;
      document.getElementById('concept-title')!.textContent = snap.activeConcept.title;
      document.getElementById('concept-plain')!.textContent = snap.activeConcept.plainExplanation;
      document.getElementById('concept-realworld')!.textContent = snap.activeConcept.realWorldNote;
      this.modalConcept.classList.remove('hidden');
    } else {
      this.modalConcept.classList.add('hidden');
    }

    // Cruise Choice Card Modal
    if (snap.activeChoiceCard) {
      this.renderChoiceModal(snap);
      this.modalChoice.classList.remove('hidden');
    } else {
      this.modalChoice.classList.add('hidden');
    }

    // Mission Complete Report Modal
    if (snap.phase === 'mission_complete' && snap.mode === 'campaign') {
      this.renderReportModal(snap);
      this.modalReport.classList.remove('hidden');
    } else {
      this.modalReport.classList.add('hidden');
    }

    // Command Panel (rebuild only when structural state changes, update live gauges smoothly)
    this.renderCommandPanel(snap);
  }

  private renderChoiceModal(snap: MissionSnapshot): void {
    const card = snap.activeChoiceCard!;
    if (this.modalChoice.dataset.cardId === card.id) return;
    this.modalChoice.dataset.cardId = card.id;

    document.getElementById('choice-year')!.textContent = `YEAR ${snap.year.toFixed(1)}`;
    document.getElementById('choice-title')!.textContent = card.title;
    document.getElementById('choice-desc')!.textContent = card.description;

    const list = document.getElementById('choice-options')!;
    list.innerHTML = '';
    for (const opt of card.options) {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = `
        <div class="choice-btn-title">${opt.label}</div>
        <div class="choice-btn-desc">${opt.description}</div>
        <div class="choice-effects">
          ${opt.badges.map((b) => `<span class="fx-badge fx-${b.tone}">${b.text}</span>`).join('')}
        </div>`;
      btn.addEventListener('click', () => {
        this.modalChoice.dataset.cardId = '';
        this.engine.resolveChoiceOption(opt.id);
      });
      list.appendChild(btn);
    }
  }

  private renderReportModal(snap: MissionSnapshot): void {
    const grade =
      snap.score >= 1350 ? 'S' : snap.score >= 1050 ? 'A' : snap.score >= 800 ? 'B' : 'C';
    document.getElementById('report-grade-pill')!.textContent = `GRADE: ${grade}`;
    document.getElementById('report-summary')!.textContent =
      'Congratulations, Principal Investigator! Your 13-year Uranus Flagship mission completed its Jupiter slingshot, dropped an atmospheric probe into Uranus\'s clouds, and toured Miranda & Ariel.';
    document.getElementById('report-stats')!.innerHTML = `
      <div class="report-stat">
        <div class="report-stat-label">MISSION SCORE</div>
        <div class="report-stat-val">${snap.score}</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">SCIENCE TELEMETRY</div>
        <div class="report-stat-val">${snap.telemetryGb} Gb</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">PROBE RELAY CAPTURE</div>
        <div class="report-stat-val">${snap.probeDataPct}%</div>
      </div>
      <div class="report-stat">
        <div class="report-stat-label">FINAL RTG OUTPUT</div>
        <div class="report-stat-val">${snap.rtgWatts} W</div>
      </div>`;
  }

  private renderCommandPanel(snap: MissionSnapshot): void {
    const renderKey =
      snap.mode === 'puzzle'
        ? `puzzle:${snap.activePuzzleIndex}:${snap.puzzleResult}:${snap.completedPuzzles.length}`
        : `camp:${snap.phase}:${snap.selectedWindowId}:${snap.slingshotCorridor}:${snap.speedMultiplier}:${snap.probeDeployed}:${snap.probeFinished}:${snap.mirandaDone}:${snap.arielDone}:${snap.activeMoonFlyby}`;

    if (renderKey === this.lastCommandRenderKey) {
      this.updateLiveCommandGauges(snap);
      return;
    }
    this.lastCommandRenderKey = renderKey;

    if (snap.mode === 'puzzle') {
      this.renderManeuverLabPanel(snap);
      return;
    }

    switch (snap.phase) {
      case 'tutorial_welcome':
        this.commandTitle.textContent = 'GUIDED DRY RUN';
        this.commandBadge.textContent = 'STEP 1 / 3';
        this.commandBody.innerHTML = `
          <p class="cmd-copy">Follow the <strong>glowing gold flight arrows</strong> on the orbital map! They trace our 13-year path from Earth to Jupiter, then out to cyan ice giant Uranus.</p>
          <div class="cmd-callout">Before we launch the real flagship, let's practice picking a 2030s launch window and balancing RTG power.</div>
          <button id="btn-tut-next" class="btn-primary btn-full">START GUIDED DRY RUN →</button>
          <button id="btn-tut-lab" class="btn-secondary btn-full">TRY MANEUVER LAB PUZZLES</button>`;
        document.getElementById('btn-tut-next')!.addEventListener('click', () => {
          this.engine.advanceTutorialStep();
        });
        document.getElementById('btn-tut-lab')!.addEventListener('click', () => {
          this.engine.openManeuverLab(0);
        });
        break;

      case 'tutorial_window':
        this.commandTitle.textContent = 'DRY RUN: LAUNCH WINDOW';
        this.commandBadge.textContent = 'STEP 2 / 3';
        this.commandBody.innerHTML = `
          <p class="cmd-copy">Tap a 2030s launch window below and watch the planets + cyan flight arrows shift on the map!</p>
          ${this.buildWindowCardsHtml(snap.selectedWindowId)}
          <button id="btn-tut-next" class="btn-primary btn-full">CONFIRM WINDOW →</button>`;
        this.bindWindowCardClicks();
        document.getElementById('btn-tut-next')!.addEventListener('click', () => {
          this.engine.advanceTutorialStep();
        });
        break;

      case 'tutorial_rtg':
        this.commandTitle.textContent = 'DRY RUN: RTG BUDGET';
        this.commandBadge.textContent = 'STEP 3 / 3';
        this.commandBody.innerHTML = `
          <p class="cmd-copy">Your nuclear RTG produces <strong class="cyan-text">${snap.rtgWatts} W</strong>. Keep total load at or below RTG output so your battery stays charged!</p>
          ${this.buildPowerSlidersHtml(snap)}
          <button id="btn-tut-next" class="btn-primary btn-full">FINISH DRY RUN →</button>`;
        this.bindPowerSliders();
        document.getElementById('btn-tut-next')!.addEventListener('click', () => {
          this.engine.advanceTutorialStep();
        });
        break;

      case 'launch_planning':
        this.commandTitle.textContent = '2030s LAUNCH PREP';
        this.commandBadge.textContent = 'READY';
        this.commandBody.innerHTML = `
          <p class="cmd-copy">Select your final launch window and verify your RTG power budget before ignition.</p>
          ${this.buildWindowCardsHtml(snap.selectedWindowId)}
          <button id="btn-launch-now" class="btn-primary btn-full">LAUNCH FLAGSHIP 🚀</button>`;
        this.bindWindowCardClicks();
        document.getElementById('btn-launch-now')!.addEventListener('click', () => {
          this.engine.launchFlagship();
        });
        break;

      case 'cruise_jupiter':
      case 'cruise_uranus':
        this.commandTitle.textContent =
          snap.phase === 'cruise_jupiter' ? 'CRUISE TO JUPITER' : 'DEEP-SPACE TO URANUS';
        this.commandBadge.textContent = `${Math.round(snap.legProgress * 100)}%`;
        this.commandBody.innerHTML = `
          <div class="meter-block">
            <div class="meter-row">
              <span class="meter-label">LEG PROGRESS</span>
              <span id="live-leg-pct" class="mono cyan-text">${Math.round(snap.legProgress * 100)}%</span>
            </div>
            <div class="meter-track"><div id="live-leg-bar" class="meter-fill cyan-fill" style="width:${Math.round(
              snap.legProgress * 100
            )}%"></div></div>
          </div>
          <div class="speed-row">
            <button class="speed-btn ${snap.speedMultiplier === 0 ? 'active' : ''}" data-spd="0">PAUSE</button>
            <button class="speed-btn ${snap.speedMultiplier === 1 ? 'active' : ''}" data-spd="1">1× CRUISE</button>
            <button class="speed-btn ${snap.speedMultiplier === 2 ? 'active' : ''}" data-spd="2">2× FAST</button>
          </div>
          ${this.buildPowerSlidersHtml(snap)}
          <p class="meter-sub">Tip: Watch your RTG output fade each year—trim Science or Heaters if battery starts draining!</p>`;
        this.bindPowerSliders();
        this.commandBody.querySelectorAll<HTMLButtonElement>('.speed-btn').forEach((b) => {
          b.addEventListener('click', () => this.engine.setSpeed(Number(b.dataset.spd)));
        });
        break;

      case 'jupiter_slingshot':
        this.commandTitle.textContent = 'JUPITER SLINGSHOT';
        this.commandBadge.textContent = 'GRAVITY ASSIST';
        this.commandBody.innerHTML = `
          <p class="cmd-copy">Pick your flyby corridor behind Jupiter, then fire the Slingshot Burn when the marker enters the <strong class="emerald-text">GREEN SWEET SPOT</strong>!</p>
          <div class="speed-row">
            <button class="speed-btn ${snap.slingshotCorridor === 'close' ? 'active' : ''}" data-cor="close">CLOSE<br/>+160 m/s</button>
            <button class="speed-btn ${snap.slingshotCorridor === 'balanced' ? 'active' : ''}" data-cor="balanced">BALANCED<br/>+110 m/s</button>
            <button class="speed-btn ${snap.slingshotCorridor === 'wide' ? 'active' : ''}" data-cor="wide">SAFE WIDE<br/>+40 m/s</button>
          </div>
          <div class="relay-meter">
            <div class="meter-row">
              <span class="meter-label">PERIAPSIS ALIGNMENT</span>
              <span id="live-sling-txt" class="mono gold-text">SYNCING...</span>
            </div>
            <div class="meter-track" style="position:relative;height:14px;">
              <div style="position:absolute;left:34%;width:32%;top:0;bottom:0;background:rgba(52,211,153,0.38);"></div>
              <div id="live-sling-marker" style="position:absolute;top:0;bottom:0;width:8px;background:#ffd166;border-radius:3px;left:${Math.round(
                snap.slingshotPhase * 92
              )}%;"></div>
            </div>
          </div>
          <button id="btn-slingshot-burn" class="btn-primary btn-full">EXECUTE SLINGSHOT BURN</button>`;
        this.commandBody.querySelectorAll<HTMLButtonElement>('[data-cor]').forEach((b) => {
          b.addEventListener('click', () =>
            this.engine.setSlingshotCorridor(b.dataset.cor as 'close' | 'balanced' | 'wide')
          );
        });
        document.getElementById('btn-slingshot-burn')!.addEventListener('click', () => {
          this.engine.executeJupiterSlingshot();
        });
        break;

      case 'uranus_probe':
        this.commandTitle.textContent = 'ATMOSPHERIC PROBE';
        this.commandBadge.textContent = snap.probeFinished ? 'COMPLETE' : 'RELAY ACTIVE';
        this.commandBody.innerHTML = `
          <p class="cmd-copy">Wait for the Flagship to enter the glowing <strong class="emerald-text">CYAN RELAY CONE</strong> above Uranus, then release the Atmospheric Probe to capture methane-cloud telemetry!</p>
          <div class="relay-meter">
            <div class="meter-row">
              <span class="meter-label">ORBITER RELAY LOCK <button class="term-help" data-concept="relay_timing">?</button></span>
              <span id="live-relay-status" class="mono ${
                snap.relayAligned ? 'emerald-text' : 'gold-text'
              }">${snap.relayAligned ? 'LOCKED' : 'WAITING'}</span>
            </div>
            <div class="meter-row">
              <span class="meter-label">PROBE DATA CAPTURED</span>
              <span id="live-probe-pct" class="mono cyan-text">${snap.probeDataPct}%</span>
            </div>
            <div class="meter-track"><div id="live-probe-bar" class="meter-fill emerald-fill" style="width:${
              snap.probeDataPct
            }%"></div></div>
          </div>
          ${
            !snap.probeDeployed
              ? '<button id="btn-release-probe" class="btn-primary btn-full">RELEASE ENTRY PROBE</button>'
              : snap.probeFinished
              ? '<button id="btn-next-moons" class="btn-primary btn-full">START MIRANDA & ARIEL TOUR →</button>'
              : '<button class="btn-secondary btn-full" disabled>RECEIVING PROBE TELEMETRY...</button>'
          }
          <button id="btn-open-graphs-inline" class="btn-secondary btn-full">OPEN ATMOSPHERIC GRAPHS</button>`;
        this.commandBody.querySelectorAll<HTMLButtonElement>('.term-help').forEach((btn) => {
          btn.addEventListener('click', () => this.engine.triggerConcept('relay_timing', true));
        });
        document.getElementById('btn-release-probe')?.addEventListener('click', () => {
          this.engine.releaseAtmosphericProbe();
        });
        document.getElementById('btn-next-moons')?.addEventListener('click', () => {
          this.engine.proceedToMoonTour();
        });
        document.getElementById('btn-open-graphs-inline')?.addEventListener('click', () => {
          this.openGraphs(this.engine.getSnapshot());
        });
        break;

      case 'uranus_moons':
        this.commandTitle.textContent = 'ICY MOON TOUR';
        this.commandBadge.textContent = `${(snap.mirandaDone ? 1 : 0) + (snap.arielDone ? 1 : 0)} / 2`;
        this.commandBody.innerHTML = `
          <p class="cmd-copy">Choreograph flybys of <strong>Miranda</strong> (giant Verona Rupes ice cliffs) and <strong>Ariel</strong> (young canyons &amp; possible subsurface ocean)!</p>
          <div class="option-card ${snap.mirandaDone ? 'selected' : ''}">
            <div class="option-head">
              <span>MIRANDA FLYBY</span>
              <span class="option-tag">${snap.mirandaDone ? 'COMPLETE ✓' : 'READY'}</span>
            </div>
            <div class="option-meta">Low pass gives +160 Gb science (-140 m/s Δv); Standard gives +105 Gb (-80 m/s Δv).</div>
            ${
              !snap.mirandaDone && snap.activeMoonFlyby === 'none'
                ? `<div class="speed-row" style="grid-template-columns:1fr 1fr;margin-top:6px;">
                     <button class="speed-btn" id="btn-mir-low">LOW PASS</button>
                     <button class="speed-btn" id="btn-mir-std">STANDARD</button>
                   </div>`
                : ''
            }
          </div>
          <div class="option-card ${snap.arielDone ? 'selected' : ''}">
            <div class="option-head">
              <span>ARIEL FLYBY</span>
              <span class="option-tag">${snap.arielDone ? 'COMPLETE ✓' : 'READY'}</span>
            </div>
            <div class="option-meta">Low pass scans hidden ocean currents (+160 Gb); Standard gives +105 Gb.</div>
            ${
              !snap.arielDone && snap.activeMoonFlyby === 'none'
                ? `<div class="speed-row" style="grid-template-columns:1fr 1fr;margin-top:6px;">
                     <button class="speed-btn" id="btn-ari-low">LOW PASS</button>
                     <button class="speed-btn" id="btn-ari-std">STANDARD</button>
                   </div>`
                : ''
            }
          </div>
          ${
            snap.activeMoonFlyby !== 'none'
              ? `<div class="cmd-callout">Executing close science flyby of ${snap.activeMoonFlyby.toUpperCase()}...</div>`
              : ''
          }`;
        document.getElementById('btn-mir-low')?.addEventListener('click', () => {
          this.engine.startMoonFlyby('miranda', 'low');
        });
        document.getElementById('btn-mir-std')?.addEventListener('click', () => {
          this.engine.startMoonFlyby('miranda', 'standard');
        });
        document.getElementById('btn-ari-low')?.addEventListener('click', () => {
          this.engine.startMoonFlyby('ariel', 'low');
        });
        document.getElementById('btn-ari-std')?.addEventListener('click', () => {
          this.engine.startMoonFlyby('ariel', 'standard');
        });
        break;

      case 'mission_complete':
        this.commandTitle.textContent = 'CAMPAIGN COMPLETE';
        this.commandBadge.textContent = 'SUCCESS';
        this.commandBody.innerHTML = `
          <p class="cmd-copy">All primary objectives achieved across the 13-year Uranus Flagship mission!</p>
          <button id="btn-cmd-graphs" class="btn-primary btn-full">VIEW ATMOSPHERIC GRAPHS</button>`;
        document.getElementById('btn-cmd-graphs')!.addEventListener('click', () => {
          this.openGraphs(this.engine.getSnapshot());
        });
        break;
    }
  }

  private renderManeuverLabPanel(snap: MissionSnapshot): void {
    const p = MANEUVER_PUZZLES[snap.activePuzzleIndex] ?? MANEUVER_PUZZLES[0];
    this.commandTitle.textContent = 'MANEUVER LAB';
    this.commandBadge.textContent = `${snap.completedPuzzles.length} / ${MANEUVER_PUZZLES.length} SOLVED`;
    this.commandBody.innerHTML = `
      <div class="speed-row">
        ${MANEUVER_PUZZLES.map(
          (pz, i) =>
            `<button class="speed-btn ${i === snap.activePuzzleIndex ? 'active' : ''}" data-pz="${i}">
              #${i + 1} ${snap.completedPuzzles.includes(pz.id) ? '✓' : ''}
            </button>`
        ).join('')}
      </div>
      <p class="cmd-copy"><strong>${p.title}</strong><br/>${p.goalText}</p>
      <div class="slider-group">
        <div class="slider-head">
          <span>${p.paramALabel}</span>
          <span id="pz-val-a" class="mono cyan-text">${snap.puzzleParamA}${p.paramAUnit}</span>
        </div>
        <input id="pz-slider-a" type="range" min="${p.paramAMin}" max="${p.paramAMax}" value="${snap.puzzleParamA}" />
      </div>
      <div class="slider-group">
        <div class="slider-head">
          <span>${p.paramBLabel}</span>
          <span id="pz-val-b" class="mono gold-text">${snap.puzzleParamB}${p.paramBUnit}</span>
        </div>
        <input id="pz-slider-b" type="range" min="${p.paramBMin}" max="${p.paramBMax}" value="${snap.puzzleParamB}" />
      </div>
      <div class="cmd-callout">${
        snap.puzzleResult === 'success' ? p.successNote : p.hintText
      }</div>
      <button id="btn-pz-test" class="btn-primary btn-full">${
        snap.puzzleResult === 'testing' ? 'SIMULATING BURN...' : 'TEST ORBITAL MANEUVER'
      }</button>
      <button id="btn-pz-back" class="btn-secondary btn-full">RETURN TO CAMPAIGN</button>`;

    this.commandBody.querySelectorAll<HTMLButtonElement>('[data-pz]').forEach((b) => {
      b.addEventListener('click', () => this.engine.selectPuzzle(Number(b.dataset.pz)));
    });

    const slA = document.getElementById('pz-slider-a') as HTMLInputElement;
    const slB = document.getElementById('pz-slider-b') as HTMLInputElement;
    const onInput = () => {
      const a = Number(slA.value);
      const b = Number(slB.value);
      document.getElementById('pz-val-a')!.textContent = `${a}${p.paramAUnit}`;
      document.getElementById('pz-val-b')!.textContent = `${b}${p.paramBUnit}`;
      this.engine.setPuzzleParams(a, b);
    };
    slA.addEventListener('input', onInput);
    slB.addEventListener('input', onInput);

    document.getElementById('btn-pz-test')!.addEventListener('click', () => {
      this.engine.testPuzzleBurn();
    });
    document.getElementById('btn-pz-back')!.addEventListener('click', () => {
      this.engine.returnToCampaign();
    });
  }

  private updateLiveCommandGauges(snap: MissionSnapshot): void {
    const legPct = document.getElementById('live-leg-pct');
    const legBar = document.getElementById('live-leg-bar') as HTMLElement | null;
    if (legPct && legBar) {
      const pct = Math.round(snap.legProgress * 100);
      legPct.textContent = `${pct}%`;
      legBar.style.width = `${pct}%`;
      this.commandBadge.textContent = `${pct}%`;
    }

    const slingMarker = document.getElementById('live-sling-marker') as HTMLElement | null;
    const slingTxt = document.getElementById('live-sling-txt');
    if (slingMarker && slingTxt) {
      slingMarker.style.left = `${Math.round(snap.slingshotPhase * 92)}%`;
      const inZone = Math.abs(snap.slingshotPhase - 0.5) <= 0.16;
      slingTxt.textContent = inZone ? 'IN SWEET SPOT!' : 'ALIGNING...';
      slingTxt.className = `mono ${inZone ? 'emerald-text' : 'gold-text'}`;
    }

    const relayStatus = document.getElementById('live-relay-status');
    const probePct = document.getElementById('live-probe-pct');
    const probeBar = document.getElementById('live-probe-bar') as HTMLElement | null;
    if (relayStatus) {
      relayStatus.textContent = snap.relayAligned ? 'LOCKED ✓' : 'WAITING';
      relayStatus.className = `mono ${snap.relayAligned ? 'emerald-text' : 'gold-text'}`;
    }
    if (probePct && probeBar) {
      probePct.textContent = `${snap.probeDataPct}%`;
      probeBar.style.width = `${snap.probeDataPct}%`;
    }
  }

  private buildWindowCardsHtml(selectedId: string): string {
    return LAUNCH_WINDOWS.map(
      (w) => `
      <button class="option-card ${w.id === selectedId ? 'selected' : ''}" data-win="${w.id}">
        <div class="option-head">
          <span>${w.name}</span>
          <span class="option-tag">${w.tag}</span>
        </div>
        <div class="option-meta">${w.travelYears} yrs · ${w.deltaVCost} m/s Δv · ${w.startingRtgWatts} W RTG</div>
        <div class="option-meta">${w.summary}</div>
      </button>`
    ).join('');
  }

  private bindWindowCardClicks(): void {
    this.commandBody.querySelectorAll<HTMLButtonElement>('[data-win]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.win) this.engine.selectLaunchWindow(btn.dataset.win);
      });
    });
  }

  private buildPowerSlidersHtml(snap: MissionSnapshot): string {
    return `
      <div class="slider-group">
        <div class="slider-head"><span>Nav &amp; Guidance</span><span id="lbl-nav" class="mono cyan-text">${snap.powerAlloc.navPropulsion} W</span></div>
        <input id="sl-nav" type="range" min="60" max="180" value="${snap.powerAlloc.navPropulsion}" />
        <div class="slider-head"><span>Science Instruments</span><span id="lbl-sci" class="mono gold-text">${snap.powerAlloc.science} W</span></div>
        <input id="sl-sci" type="range" min="40" max="180" value="${snap.powerAlloc.science}" />
        <div class="slider-head"><span>Thermal Heaters</span><span id="lbl-heat" class="mono">${snap.powerAlloc.heaters} W</span></div>
        <input id="sl-heat" type="range" min="60" max="180" value="${snap.powerAlloc.heaters}" />
      </div>`;
  }

  private bindPowerSliders(): void {
    const slNav = document.getElementById('sl-nav') as HTMLInputElement | null;
    const slSci = document.getElementById('sl-sci') as HTMLInputElement | null;
    const slHeat = document.getElementById('sl-heat') as HTMLInputElement | null;

    slNav?.addEventListener('input', () => {
      document.getElementById('lbl-nav')!.textContent = `${slNav.value} W`;
      this.engine.setPowerAllocation('navPropulsion', Number(slNav.value));
    });
    slSci?.addEventListener('input', () => {
      document.getElementById('lbl-sci')!.textContent = `${slSci.value} W`;
      this.engine.setPowerAllocation('science', Number(slSci.value));
    });
    slHeat?.addEventListener('input', () => {
      document.getElementById('lbl-heat')!.textContent = `${slHeat.value} W`;
      this.engine.setPowerAllocation('heaters', Number(slHeat.value));
    });
  }

  private formatPhaseLabel(phase: MissionSnapshot['phase']): string {
    const map: Record<MissionSnapshot['phase'], string> = {
      tutorial_welcome: 'DRY RUN 1/3',
      tutorial_window: 'DRY RUN 2/3',
      tutorial_rtg: 'DRY RUN 3/3',
      launch_planning: 'LAUNCH PREP',
      cruise_jupiter: 'TO JUPITER',
      jupiter_slingshot: 'SLINGSHOT',
      cruise_uranus: 'TO URANUS',
      uranus_probe: 'PROBE DROP',
      uranus_moons: 'MOON TOUR',
      mission_complete: 'COMPLETE',
    };
    return map[phase];
  }

  private getObjectiveCopy(snap: MissionSnapshot): string {
    if (snap.mode === 'puzzle') {
      return `Maneuver Lab: ${MANEUVER_PUZZLES[snap.activePuzzleIndex]?.title ?? 'Practice'}`;
    }
    switch (snap.phase) {
      case 'tutorial_welcome':
        return 'Guided Dry Run: Follow the gold flight arrows to preview our 13-year Uranus mission.';
      case 'tutorial_window':
        return 'Dry Run Step 2: Compare 2030s launch windows to align Earth and Jupiter.';
      case 'tutorial_rtg':
        return 'Dry Run Step 3: Balance your RTG power budget so batteries stay charged.';
      case 'launch_planning':
        return 'Final Check: Confirm your 2030s launch window and launch the Uranus Flagship!';
      case 'cruise_jupiter':
        return 'Inner Cruise: Manage RTG power and resolve cruise alerts on the way to Jupiter.';
      case 'jupiter_slingshot':
        return 'Jupiter Gravity Assist: Time your burn in the green sweet spot for a free speed boost!';
      case 'cruise_uranus':
        return 'Outer Cruise: Cross the freezing outer solar system to reach Uranus and unlock Graphs!';
      case 'uranus_probe':
        return 'Uranus Arrival: Align the orbiter in the cyan relay cone and release the Atmospheric Probe!';
      case 'uranus_moons':
        return 'Icy Moon Tour: Choreograph flybys of Miranda and Ariel to complete your campaign!';
      case 'mission_complete':
        return '13-Year Flagship Mission Complete! Inspect your unlocked Uranus Atmospheric Graphs.';
    }
  }
}
