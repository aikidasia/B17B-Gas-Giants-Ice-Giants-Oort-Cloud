import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { ChronologistAudio } from './audio';
import { PLANET_ORDER, PLANETS } from './planets';
import { CosmicRenderer } from './renderer';
import { RingSimulation } from './simulation';
import { ConceptCard, PlanetConfig, PlanetId, SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedPlanets: ['saturn'],
  completedPlanets: [],
  bestScore: 0,
  tutorialDone: false,
  seenConcepts: []
};

const isTouchDevice = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const hudEl = document.getElementById('hud') as HTMLDivElement;
const titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
const titleControlsHint = document.getElementById('title-controls-hint') as HTMLParagraphElement;
const btnStart = document.getElementById('btn-start') as HTMLButtonElement;

const planetTabsEl = document.getElementById('planet-tabs') as HTMLDivElement;
const planetSubtitleEl = document.getElementById('planet-subtitle') as HTMLSpanElement;
const clockValueEl = document.getElementById('clock-value') as HTMLSpanElement;
const clockFillEl = document.getElementById('clock-fill') as HTMLDivElement;
const specRainEl = document.getElementById('spec-rain') as HTMLSpanElement;
const hudScoreEl = document.getElementById('hud-score') as HTMLSpanElement;

const btnTimeLapse = document.getElementById('btn-timelapse') as HTMLButtonElement;
const btnChart = document.getElementById('btn-chart') as HTMLButtonElement;
const btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

const fulcrumStatusEl = document.getElementById('fulcrum-status') as HTMLSpanElement;
const fulcrumNeedleEl = document.getElementById('fulcrum-needle') as HTMLDivElement;
const btnShepherd = document.getElementById('btn-shepherd') as HTMLButtonElement;
const shepherdFillEl = document.getElementById('shepherd-fill') as HTMLDivElement;
const shepherdSubEl = document.getElementById('shepherd-sub') as HTMLSpanElement;

const tutorialWrap = document.getElementById('tutorial-wrap') as HTMLDivElement;
const tutorialBadge = document.getElementById('tutorial-badge') as HTMLSpanElement;
const tutorialText = document.getElementById('tutorial-text') as HTMLDivElement;
const tutorialHint = document.getElementById('tutorial-hint') as HTMLSpanElement;
const btnTutorialNext = document.getElementById('btn-tutorial-next') as HTMLButtonElement;
const btnSkipTutorial = document.getElementById('btn-skip-tutorial') as HTMLButtonElement;

const conceptModal = document.getElementById('concept-modal') as HTMLDivElement;
const conceptBadge = document.getElementById('concept-badge') as HTMLSpanElement;
const conceptTitle = document.getElementById('concept-title') as HTMLHeadingElement;
const conceptBody = document.getElementById('concept-body') as HTMLParagraphElement;
const conceptTerm = document.getElementById('concept-term') as HTMLElement;
const conceptTermDef = document.getElementById('concept-term-def') as HTMLSpanElement;
const conceptStat = document.getElementById('concept-stat') as HTMLDivElement;
const btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

const observatoryModal = document.getElementById('observatory-modal') as HTMLDivElement;
const obsBadge = document.getElementById('obs-badge') as HTMLSpanElement;
const obsTitle = document.getElementById('obs-title') as HTMLHeadingElement;
const obsSummary = document.getElementById('obs-summary') as HTMLParagraphElement;
const obsChart = document.getElementById('obs-chart') as HTMLDivElement;
const btnObsSecondary = document.getElementById('btn-obs-secondary') as HTMLButtonElement;
const btnObsPrimary = document.getElementById('btn-obs-primary') as HTMLButtonElement;

const gameoverModal = document.getElementById('gameover-modal') as HTMLDivElement;
const gameoverBody = document.getElementById('gameover-body') as HTMLParagraphElement;
const gameoverStats = document.getElementById('gameover-stats') as HTMLDivElement;
const btnRetry = document.getElementById('btn-retry') as HTMLButtonElement;

const audio = new ChronologistAudio();
const renderer = new CosmicRenderer(canvas);

let observatoryOpenFromChartBtn = false;

const sim = new RingSimulation(audio, {
  onHudUpdate: () => updateHud(),
  onCardChanged: (card) => renderConceptCard(card),
  onPlanetComplete: (planet) => showObservatoryModal(true, planet),
  onGameOver: () => showGameOver(),
  onSaveRequested: () => {
    void saveState('chronologist_save', sim.buildSaveData());
  }
});

// Device-aware control hint on title screen
titleControlsHint.textContent = isTouchDevice()
  ? 'Tap glowing ice moonlets to capture them • Tap jagged rocks to deflect debris • Use Shepherd Pulse to stabilize!'
  : 'Click or drag glowing ice moonlets to capture • Click jagged rocks to deflect • Press SPACE for Shepherd Pulse';

function renderPlanetTabs(): void {
  planetTabsEl.innerHTML = '';
  for (const id of PLANET_ORDER) {
    const cfg = PLANETS[id];
    const unlocked = sim.unlockedPlanets.includes(id);
    const completed = sim.completedPlanets.includes(id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `planet-tab${sim.planetId === id ? ' active' : ''}`;
    btn.disabled = !unlocked;
    btn.textContent = `${cfg.name}${completed ? ' ★' : unlocked ? '' : ' 🔒'}`;
    btn.addEventListener('click', () => {
      audio.unlockAndStartBgm();
      audio.playUiClick();
      observatoryModal.classList.add('hidden');
      gameoverModal.classList.add('hidden');
      sim.loadPlanet(id, false);
    });
    planetTabsEl.appendChild(btn);
  }
}

function renderConceptCard(card: ConceptCard | null): void {
  if (!card) {
    conceptModal.classList.add('hidden');
    return;
  }
  conceptBadge.textContent = card.badge;
  conceptTitle.textContent = card.title;
  conceptBody.textContent = card.body;
  conceptTerm.textContent = card.keyTerm;
  conceptTermDef.textContent = card.keyTermDef;
  conceptStat.textContent = card.factStat;
  conceptModal.classList.remove('hidden');
}

function renderTutorialBanner(): void {
  if (sim.screen !== 'playing' || sim.tutorialStep === 0 || sim.activeCard) {
    tutorialWrap.classList.add('hidden');
    return;
  }
  tutorialWrap.classList.remove('hidden');
  tutorialBadge.textContent = `GUIDED WALKTHROUGH • STEP ${sim.tutorialStep} OF 4`;

  const touch = isTouchDevice();
  const verb = touch ? 'Tap' : 'Click';

  if (sim.tutorialStep === 1) {
    tutorialText.textContent =
      'Look at the glowing cyan ice particles curving down Saturn\'s magnetic arcs into its poles. That\'s Magnetic Ring Rain—it slowly drains the Ring Mass Balance Fulcrum below!';
    tutorialHint.textContent = 'Keep the diamond needle inside the Golden Window (35–75%).';
    btnTutorialNext.textContent = 'Next';
    btnTutorialNext.classList.remove('hidden');
  } else if (sim.tutorialStep === 2) {
    tutorialText.textContent = `An icy moonlet is drifting toward Saturn! ${verb} the glowing crystal on the right to pull it into the Roche Zone and replenish Saturn\'s ring mass.`;
    tutorialHint.textContent = `${verb} the highlighted moonlet on screen to continue.`;
    btnTutorialNext.classList.add('hidden');
  } else if (sim.tutorialStep === 3) {
    tutorialText.textContent = `Watch out—rocky Space Debris can shatter incoming ice moonlets! ${verb} the jagged rock with the orange target ring to deflect it safely away.`;
    tutorialHint.textContent = `${verb} the highlighted rock to protect the moonlet.`;
    btnTutorialNext.classList.add('hidden');
  } else if (sim.tutorialStep === 4) {
    tutorialText.textContent =
      'Great work! While your ring stays in the Golden Window, the Lifespan Clock advances in millions of years (Myr). Use Shepherd Pulse whenever you need a helping wave!';
    tutorialHint.textContent = 'Reach 200 Myr on Saturn to unlock Jupiter.';
    btnTutorialNext.textContent = 'Begin Chronology';
    btnTutorialNext.classList.remove('hidden');
  }
}

function buildLifespanChart(): void {
  obsChart.innerHTML = '';
  for (const id of PLANET_ORDER) {
    const cfg = PLANETS[id];
    const done = sim.completedPlanets.includes(id);
    const row = document.createElement('div');
    row.className = 'chart-row';
    row.innerHTML = `
      <div class="chart-row-head">
        <strong>${cfg.name} ${done ? '★' : ''} — ${cfg.ringBrightnessLabel}</strong>
        <span class="mono-val">${cfg.lifespanRangeLabel}</span>
      </div>
      <div class="chart-bar-bg">
        <div class="chart-bar-fill" style="width:${cfg.lifespanBarPct}%; background:linear-gradient(90deg, ${cfg.ringInnerColor}, ${cfg.ringOuterColor});"></div>
      </div>
      <div class="chart-note">${cfg.summaryFact}</div>
    `;
    obsChart.appendChild(row);
  }
}

function showObservatoryModal(isCompletion: boolean, completedPlanet?: PlanetConfig): void {
  observatoryOpenFromChartBtn = !isCompletion;
  buildLifespanChart();

  if (isCompletion && completedPlanet) {
    const nextId = sim.getNextPlanetId();
    obsBadge.textContent = `${completedPlanet.name.toUpperCase()} GOLDEN WINDOW COMPLETE`;
    obsTitle.textContent = nextId
      ? `${completedPlanet.name}'s Rings Shone Bright!`
      : 'All Four Outer Gas Giants Chronologized!';
    obsSummary.textContent = completedPlanet.summaryFact;
    btnObsSecondary.textContent = 'Replay Planet';
    btnObsPrimary.textContent = nextId ? `Explore ${PLANETS[nextId].name}` : 'Replay Saturn';
    btnObsPrimary.classList.remove('hidden');
  } else {
    obsBadge.textContent = 'CHRONOLOGIST OBSERVATORY';
    obsTitle.textContent = 'Why Saturn\'s Rings Are Uniquely Bright';
    obsSummary.textContent =
      'Compare how long each gas giant\'s rings survive against magnetic ring rain and space debris. Saturn happens to be in its bright, icy golden window right now!';
    btnObsSecondary.textContent = 'Resume';
    btnObsPrimary.classList.add('hidden');
  }

  observatoryModal.classList.remove('hidden');
}

function showGameOver(): void {
  gameoverBody.textContent = `Magnetic ring rain pulled away the last of ${sim.planet.name}'s icy ring particles. Capture incoming moonlets and deflect rocky debris to keep the balance needle inside the Golden Window!`;
  gameoverStats.textContent = `Lifespan Sustained: ${sim.lifespanMyr.toFixed(0)} / ${sim.planet.goalMyr} Myr  •  Score: ${Math.floor(sim.score)}  •  Best: ${sim.bestScore}`;
  gameoverModal.classList.remove('hidden');
}

function updateHud(): void {
  const playing = sim.screen === 'playing';
  hudEl.classList.toggle('hidden', !playing);
  titleOverlay.classList.toggle('hidden', sim.screen !== 'title');

  if (!playing) {
    tutorialWrap.classList.add('hidden');
    return;
  }

  renderPlanetTabs();
  renderTutorialBanner();

  planetSubtitleEl.textContent = `${sim.planet.name.toUpperCase()} • LIFESPAN CLOCK`;
  clockValueEl.textContent = `${Math.floor(sim.lifespanMyr)} / ${sim.planet.goalMyr} Myr`;
  clockFillEl.style.width = `${Math.min(100, (sim.lifespanMyr / sim.planet.goalMyr) * 100)}%`;

  const rainTons = sim.getCurrentRainTons();
  specRainEl.textContent = `${rainTons.toFixed(1)} t/s${sim.surgeIntensity > 0.2 ? ' ▲' : ''}`;
  specRainEl.classList.toggle('surge', sim.surgeIntensity > 0.2);
  hudScoreEl.textContent = `${Math.floor(sim.score)}`;

  // Balance Scale Fulcrum
  const zone = sim.getBalanceZone();
  fulcrumNeedleEl.style.left = `${Math.max(2, Math.min(98, sim.ringMass))}%`;
  fulcrumStatusEl.className = `fulcrum-status ${zone}`;
  fulcrumStatusEl.textContent =
    zone === 'golden'
      ? `GOLDEN WINDOW (${Math.round(sim.ringMass)}%)`
      : zone === 'eroding'
        ? `ERODING FAST (${Math.round(sim.ringMass)}%)`
        : `OVERLOADED (${Math.round(sim.ringMass)}%)`;

  // Shepherd Pulse button
  const readyRatio = sim.getShepherdReadyRatio();
  const isReady = readyRatio >= 0.999;
  shepherdFillEl.style.width = `${readyRatio * 100}%`;
  btnShepherd.classList.toggle('ready', isReady);
  btnShepherd.disabled = !isReady;
  shepherdSubEl.textContent = isReady
    ? isTouchDevice()
      ? 'TAP TO PULSE'
      : 'READY • SPACE'
    : `RECHARGING ${Math.ceil(sim.shepherdCooldown)}s`;

  btnTimeLapse.textContent = sim.timeLapse ? '2.5x' : '1x';
  btnTimeLapse.classList.toggle('active', sim.timeLapse);
  btnPause.textContent = sim.paused ? 'Resume' : 'Pause';
  btnPause.classList.toggle('active', sim.paused);
  btnMute.textContent = audio.isMuted() ? 'Muted' : 'Audio';
  btnMute.classList.toggle('active', audio.isMuted());
}

// --- BUTTON LISTENERS ---
btnStart.addEventListener('click', () => {
  audio.unlockAndStartBgm();
  audio.playUiClick();
  sim.startNewGame('saturn');
});

btnTutorialNext.addEventListener('click', () => {
  audio.unlockAndStartBgm();
  audio.playUiClick();
  sim.advanceTutorialStep();
});

btnSkipTutorial.addEventListener('click', () => {
  audio.unlockAndStartBgm();
  audio.playUiClick();
  sim.skipTutorial();
});

btnConceptOk.addEventListener('click', () => {
  audio.unlockAndStartBgm();
  audio.playUiClick();
  sim.dismissCard();
});

btnShepherd.addEventListener('click', () => {
  audio.unlockAndStartBgm();
  sim.triggerShepherdPulse();
});

btnTimeLapse.addEventListener('click', () => {
  audio.unlockAndStartBgm();
  audio.playUiClick();
  sim.toggleTimeLapse();
});

btnChart.addEventListener('click', () => {
  audio.unlockAndStartBgm();
  audio.playUiClick();
  if (!sim.paused) sim.paused = true;
  showObservatoryModal(false);
  updateHud();
});

btnPause.addEventListener('click', () => {
  audio.unlockAndStartBgm();
  audio.playUiClick();
  sim.togglePause();
});

btnMute.addEventListener('click', () => {
  audio.toggleMute();
  updateHud();
});

btnObsSecondary.addEventListener('click', () => {
  audio.playUiClick();
  observatoryModal.classList.add('hidden');
  if (observatoryOpenFromChartBtn) {
    sim.paused = false;
    updateHud();
  } else {
    sim.loadPlanet(sim.planetId, false);
  }
});

btnObsPrimary.addEventListener('click', () => {
  audio.playUiClick();
  observatoryModal.classList.add('hidden');
  const next = sim.getNextPlanetId();
  sim.loadPlanet(next ?? 'saturn', false);
});

btnRetry.addEventListener('click', () => {
  audio.unlockAndStartBgm();
  audio.playUiClick();
  gameoverModal.classList.add('hidden');
  sim.loadPlanet(sim.planetId, false);
});

// --- CANVAS POINTER / TOUCH CONTROLS ---
canvas.addEventListener('pointerdown', (e) => {
  audio.unlockAndStartBgm();
  sim.reticle.active = false;
  const rect = canvas.getBoundingClientRect();
  const w = renderer.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
  sim.handlePointerDown(w.x, w.y);
});

canvas.addEventListener('pointermove', (e) => {
  if (sim.draggedMoonletId === null) return;
  const rect = canvas.getBoundingClientRect();
  const w = renderer.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
  sim.handlePointerMove(w.x, w.y);
});

window.addEventListener('pointerup', () => sim.handlePointerUp());
window.addEventListener('pointercancel', () => sim.handlePointerUp());

// --- KEYBOARD & HARDWARE GAMEPAD SUPPORT ---
const keysDown = new Set<string>();

window.addEventListener('keydown', (e) => {
  keysDown.add(e.code);

  if (e.code === 'Space' || e.code === 'Enter') {
    if (sim.screen === 'title') {
      e.preventDefault();
      audio.unlockAndStartBgm();
      sim.startNewGame('saturn');
      return;
    }
    if (sim.activeCard) {
      e.preventDefault();
      sim.dismissCard();
      return;
    }
    if (sim.tutorialStep === 1 || sim.tutorialStep === 4) {
      e.preventDefault();
      sim.advanceTutorialStep();
      return;
    }
    if (sim.screen === 'playing' && !sim.paused && !sim.planetComplete) {
      e.preventDefault();
      if (sim.reticle.active) {
        const res = sim.handlePointerDown(sim.reticle.x, sim.reticle.y);
        if (res.hit === 'none') sim.triggerShepherdPulse();
      } else {
        sim.triggerShepherdPulse();
      }
    }
  } else if (e.code === 'KeyT' && sim.screen === 'playing') {
    sim.toggleTimeLapse();
  } else if ((e.code === 'KeyP' || e.code === 'Escape') && sim.screen === 'playing') {
    if (!observatoryModal.classList.contains('hidden')) {
      observatoryModal.classList.add('hidden');
      sim.paused = false;
      updateHud();
    } else if (sim.activeCard) {
      sim.dismissCard();
    } else {
      sim.togglePause();
    }
  } else if (e.code === 'KeyM') {
    audio.toggleMute();
    updateHud();
  } else if (e.code.startsWith('Digit') && sim.screen === 'playing') {
    const idx = Number(e.code.replace('Digit', '')) - 1;
    const pid = PLANET_ORDER[idx];
    if (pid && sim.unlockedPlanets.includes(pid)) {
      sim.loadPlanet(pid, false);
    }
  }
});

window.addEventListener('keyup', (e) => {
  keysDown.delete(e.code);
});

let prevGamepadAction = false;

function pollKeyboardAndGamepad(dt: number): void {
  if (sim.screen !== 'playing' || sim.paused || sim.activeCard) return;

  let dx = 0;
  let dy = 0;
  if (keysDown.has('ArrowLeft') || keysDown.has('KeyA')) dx -= 1;
  if (keysDown.has('ArrowRight') || keysDown.has('KeyD')) dx += 1;
  if (keysDown.has('ArrowUp') || keysDown.has('KeyW')) dy -= 1;
  if (keysDown.has('ArrowDown') || keysDown.has('KeyS')) dy += 1;

  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const pad = pads[0];
  let gpAction = false;
  if (pad) {
    const ax0 = pad.axes[0] || 0;
    const ax1 = pad.axes[1] || 0;
    if (Math.abs(ax0) > 0.2) dx += ax0;
    if (Math.abs(ax1) > 0.2) dy += ax1;
    gpAction = Boolean(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed);
  }

  if (dx !== 0 || dy !== 0) {
    sim.reticle.active = true;
    const mag = Math.hypot(dx, dy) || 1;
    const speed = 1.05;
    sim.reticle.x = Math.max(-0.98, Math.min(0.98, sim.reticle.x + (dx / mag) * speed * dt));
    sim.reticle.y = Math.max(-0.98, Math.min(0.98, sim.reticle.y + (dy / mag) * speed * dt));
  }

  if (gpAction && !prevGamepadAction) {
    const res = sim.handlePointerDown(sim.reticle.x, sim.reticle.y);
    if (res.hit === 'none') sim.triggerShepherdPulse();
  }
  prevGamepadAction = gpAction;
}

// --- RESIZE HANDLER ---
const onResize = () => renderer.resize();
window.addEventListener('resize', onResize);

// --- DETERMINISTIC window.game HANDLE ---
window.game = {
  get state() {
    return sim.getSnapshot();
  },
  sim(seconds: number) {
    const step = 1 / 60;
    const steps = Math.max(1, Math.round(seconds / step));
    for (let i = 0; i < steps; i++) {
      sim.update(step);
    }
    updateHud();
    renderer.render(sim);
  },
  pause() {
    sim.paused = true;
    updateHud();
  },
  resume() {
    sim.paused = false;
    updateHud();
  },
  selectPlanet(id: PlanetId) {
    if (id in PLANETS) {
      if (!sim.unlockedPlanets.includes(id)) sim.unlockedPlanets.push(id);
      sim.loadPlanet(id, false);
    }
  },
  skipTutorial() {
    sim.skipTutorial();
  },
  dismissCard() {
    sim.dismissCard();
  }
};

// --- BOOTSTRAP & MAIN LOOP ---
let lastTime = performance.now();
let hudAccum = 0;

function frame(now: number): void {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  pollKeyboardAndGamepad(dt);
  sim.update(dt);
  renderer.render(sim);

  hudAccum += dt;
  if (hudAccum >= 0.08) {
    hudAccum = 0;
    if (sim.screen === 'playing') updateHud();
  }

  requestAnimationFrame(frame);
}

async function bootstrap(): Promise<void> {
  await Promise.all([
    document.fonts?.ready.catch(() => undefined),
    audio.init(),
    loadState<SaveData>('chronologist_save', DEFAULT_SAVE).then((saved) => {
      if (saved && typeof saved === 'object') {
        sim.hydrateSave({ ...DEFAULT_SAVE, ...saved });
      }
    })
  ]);

  registerAutoSave(() => ({ chronologist_save: sim.buildSaveData() }), { intervalMs: 12000 });
  updateHud();
  lastTime = performance.now();
  requestAnimationFrame(frame);
}

void bootstrap();
