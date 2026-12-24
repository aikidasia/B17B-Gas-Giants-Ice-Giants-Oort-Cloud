import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { initAudio, isMuted, playSfx, toggleMute, unlockAndStartBgm } from './audio';
import { GLOSSARY, GLOSSARY_LIST } from './data/glossary';
import {
  METEORITE_TYPES,
  PARENT_WORLDS,
  REFERENCE_SPECTRA,
  SPECIMENS,
  getSpecimenById,
} from './data/specimens';
import { getTutorialStep } from './data/tutorial';
import {
  DensityState,
  createDensityState,
  handleDensityClick,
  renderDensity,
  triggerSubmerge,
  triggerWeigh,
  updateDensity,
} from './instruments/density';
import {
  MagnetismState,
  createMagnetismState,
  handleMagnetPointerDown,
  handleMagnetPointerMove,
  handleMagnetPointerUp,
  renderMagnetism,
  triggerAutoMagnetTest,
  updateMagnetism,
} from './instruments/magnetism';
import {
  MicroscopeState,
  createMicroscopeState,
  handleMicroscopePointerDown,
  handleMicroscopePointerMove,
  handleMicroscopePointerUp,
  renderMicroscope,
  updateMicroscope,
} from './instruments/microscope';
import {
  SpectrometerState,
  computeCorrelation,
  createSpectrometerState,
  renderSpectrometer,
  triggerLaserExtraction,
  updateSpectrometer,
} from './instruments/spectrometer';
import {
  MeteoriteTypeId,
  ParentWorldId,
  SaveState,
  SpecimenData,
  SpecimenProgress,
  SpectrumRefId,
  ToolId,
} from './types';

const SAVE_KEY = 'meteorite_forensics_save_v1';

function createEmptyProgress(): SpecimenProgress {
  return {
    taggedTargetIds: [],
    microscopeDone: false,
    magnetismDone: false,
    densityDone: false,
    spectrometerDone: false,
    classified: false,
  };
}

function createDefaultSave(): SaveState {
  const progress: Record<string, SpecimenProgress> = {};
  for (const s of SPECIMENS) {
    progress[s.id] = createEmptyProgress();
  }
  return {
    schemaVersion: 1,
    activeSpecimenId: SPECIMENS[0].id,
    tutorialDone: false,
    seenConcepts: [],
    progress,
    score: 0,
  };
}

function hydrateSave(raw: unknown): SaveState {
  const base = createDefaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<SaveState>;
  const validSpec = SPECIMENS.some((s) => s.id === r.activeSpecimenId)
    ? (r.activeSpecimenId as string)
    : base.activeSpecimenId;
  const mergedProgress: Record<string, SpecimenProgress> = {};
  for (const s of SPECIMENS) {
    const p = r.progress?.[s.id];
    mergedProgress[s.id] = {
      taggedTargetIds: Array.isArray(p?.taggedTargetIds) ? p.taggedTargetIds : [],
      microscopeDone: Boolean(p?.microscopeDone),
      magnetismDone: Boolean(p?.magnetismDone),
      densityDone: Boolean(p?.densityDone),
      spectrometerDone: Boolean(p?.spectrometerDone),
      classified: Boolean(p?.classified),
    };
  }
  return {
    schemaVersion: 1,
    activeSpecimenId: validSpec,
    tutorialDone: Boolean(r.tutorialDone),
    seenConcepts: Array.isArray(r.seenConcepts) ? r.seenConcepts : [],
    progress: mergedProgress,
    score: Number.isFinite(r.score) ? (r.score as number) : 0,
  };
}

// Image cache
const images: Record<string, HTMLImageElement> = {};
function loadImage(key: string, src: string): void {
  const img = new Image();
  img.src = src;
  images[key] = img;
}

// Application runtime state
let save: SaveState = createDefaultSave();
let screen: 'title' | 'playing' | 'gameover' = 'title';
let activeTool: ToolId = 'microscope';
let paused = false;
let simTime = 0;
let lastFrameTs = 0;

let microState: MicroscopeState = createMicroscopeState();
let magState: MagnetismState = createMagnetismState();
let densState: DensityState = createDensityState(false, SPECIMENS[0]);
let specState: SpectrometerState = createSpectrometerState(false, SPECIMENS[0]);

let selectedTypeChoice: MeteoriteTypeId | null = null;
let selectedWorldChoice: ParentWorldId | null = null;

// Ambient dust motes for the warm lab desk canvas
const dustMotes = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 0.137) % 1,
  y: (i * 0.293) % 1,
  r: 1.1 + (i % 3) * 0.8,
  vx: (i % 2 === 0 ? 1 : -1) * (0.004 + (i % 5) * 0.002),
  vy: -0.003 - (i % 4) * 0.002,
  phase: i * 1.1,
}));

// DOM references
const bgCanvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
const bgCtx = bgCanvas.getContext('2d')!;
const stageCanvas = document.getElementById('stage-canvas') as HTMLCanvasElement;
const stageCtx = stageCanvas.getContext('2d')!;

const titleOverlay = document.getElementById('title-overlay')!;
const labShell = document.getElementById('lab-shell')!;
const labBody = document.getElementById('lab-body')!;
const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
const specimenPillsEl = document.getElementById('specimen-pills')!;
const scoreChipEl = document.getElementById('score-chip')!;
const btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
const instrumentDock = document.getElementById('instrument-dock')!;
const tutorialBanner = document.getElementById('tutorial-banner')!;
const tutStepTag = document.getElementById('tut-step-tag')!;
const tutMsg = document.getElementById('tut-msg')!;
const btnSkipTut = document.getElementById('btn-skip-tut') as HTMLButtonElement;
const controlStrip = document.getElementById('control-strip')!;
const journalThumbImg = document.getElementById('journal-thumb-img') as HTMLImageElement;
const journalSpecCode = document.getElementById('journal-spec-code')!;
const journalSpecLoc = document.getElementById('journal-spec-loc')!;
const journalScroll = document.getElementById('journal-scroll')!;
const btnClassify = document.getElementById('btn-classify') as HTMLButtonElement;
const mobTabWorkstation = document.getElementById('mob-tab-workstation') as HTMLButtonElement;
const mobTabJournal = document.getElementById('mob-tab-journal') as HTMLButtonElement;

// Modals
const conceptModal = document.getElementById('concept-modal')!;
const conceptEyebrow = document.getElementById('concept-eyebrow')!;
const conceptTitle = document.getElementById('concept-title')!;
const conceptBody = document.getElementById('concept-body')!;
const conceptRealworld = document.getElementById('concept-realworld')!;
const btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

const classifyModal = document.getElementById('classify-modal')!;
const classifyHeading = document.getElementById('classify-heading')!;
const typeChoicesEl = document.getElementById('type-choices')!;
const worldChoicesEl = document.getElementById('world-choices')!;
const classifyFeedback = document.getElementById('classify-feedback')!;
const btnClassifyCancel = document.getElementById('btn-classify-cancel') as HTMLButtonElement;
const btnClassifySubmit = document.getElementById('btn-classify-submit') as HTMLButtonElement;

const reportModal = document.getElementById('report-modal')!;
const reportTitle = document.getElementById('report-title')!;
const reportImg = document.getElementById('report-img') as HTMLImageElement;
const reportLabel = document.getElementById('report-label')!;
const reportOrigin = document.getElementById('report-origin')!;
const reportAge = document.getElementById('report-age')!;
const reportStory = document.getElementById('report-story')!;
const reportTakeaway = document.getElementById('report-takeaway')!;
const btnReportClose = document.getElementById('btn-report-close') as HTMLButtonElement;
const btnReportNext = document.getElementById('btn-report-next') as HTMLButtonElement;

const glossaryModal = document.getElementById('glossary-modal')!;
const glossaryListEl = document.getElementById('glossary-list')!;
const btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

function getActiveSpecimen(): SpecimenData {
  return getSpecimenById(save.activeSpecimenId);
}

function getActiveProgress(): SpecimenProgress {
  const id = save.activeSpecimenId;
  if (!save.progress[id]) {
    save.progress[id] = createEmptyProgress();
  }
  return save.progress[id];
}

function countEvidence(p: SpecimenProgress): number {
  return (
    (p.microscopeDone ? 1 : 0) +
    (p.magnetismDone ? 1 : 0) +
    (p.densityDone ? 1 : 0) +
    (p.spectrometerDone ? 1 : 0)
  );
}

function countCompletedSpecimens(): number {
  return SPECIMENS.filter((s) => save.progress[s.id]?.classified).length;
}

function persistProgress(): void {
  void saveState(SAVE_KEY, save);
}

function showConceptPopup(glossaryId: string, force = false): void {
  const entry = GLOSSARY[glossaryId];
  if (!entry) return;
  if (!force && save.seenConcepts.includes(glossaryId)) return;
  if (!save.seenConcepts.includes(glossaryId)) {
    save.seenConcepts.push(glossaryId);
    persistProgress();
  }
  conceptEyebrow.textContent = force ? 'Science Reference' : 'Field Note • New Concept Unlocked';
  conceptTitle.textContent = entry.term;
  conceptBody.textContent = entry.definition;
  conceptRealworld.innerHTML = `<strong>Real-World Lab Connection:</strong> ${entry.realWorld}`;
  conceptModal.classList.remove('hidden');
}

function resetInstrumentsForActiveSpecimen(): void {
  const spec = getActiveSpecimen();
  const prog = getActiveProgress();
  microState = createMicroscopeState();
  magState = createMagnetismState();
  densState = createDensityState(prog.densityDone, spec);
  specState = createSpectrometerState(prog.spectrometerDone, spec);
}

function selectSpecimen(id: string): void {
  if (!SPECIMENS.some((s) => s.id === id)) return;
  save.activeSpecimenId = id;
  activeTool = 'microscope';
  resetInstrumentsForActiveSpecimen();
  renderAllUI();
  persistProgress();
}

function setTool(tool: ToolId): void {
  activeTool = tool;
  playSfx('click');
  if (tool === 'magnetism') showConceptPopup('magnetism');
  if (tool === 'density') showConceptPopup('density');
  if (tool === 'spectrometer') showConceptPopup('noble_gas');
  renderAllUI();
}

function renderSpecimenPills(): void {
  specimenPillsEl.innerHTML = '';
  for (const s of SPECIMENS) {
    const done = save.progress[s.id]?.classified;
    const btn = document.createElement('button');
    btn.className = `spec-pill${s.id === save.activeSpecimenId ? ' active' : ''}${done ? ' done' : ''}`;
    btn.textContent = done ? `✓ ${s.code}` : s.code;
    btn.addEventListener('click', () => {
      playSfx('click');
      selectSpecimen(s.id);
    });
    specimenPillsEl.appendChild(btn);
  }
  const doneCount = countCompletedSpecimens();
  scoreChipEl.textContent = `${doneCount}/${SPECIMENS.length} Curated`;
}

function renderInstrumentDock(): void {
  const prog = getActiveProgress();
  const tut = getTutorialStep(save.activeSpecimenId, activeTool, prog, save.tutorialDone);
  const buttons = instrumentDock.querySelectorAll<HTMLButtonElement>('.tool-tab');
  buttons.forEach((btn) => {
    const tool = btn.dataset.tool as ToolId;
    btn.classList.toggle('active', tool === activeTool);
    const logged =
      (tool === 'microscope' && prog.microscopeDone) ||
      (tool === 'magnetism' && prog.magnetismDone) ||
      (tool === 'density' && prog.densityDone) ||
      (tool === 'spectrometer' && prog.spectrometerDone);
    btn.classList.toggle('logged', logged);
    btn.classList.toggle('pulse-guide', Boolean(tut && tut.highlightTool === tool && tool !== activeTool));
  });
}

function renderTutorialBanner(): void {
  const prog = getActiveProgress();
  const tut = getTutorialStep(save.activeSpecimenId, activeTool, prog, save.tutorialDone);
  if (!tut) {
    tutorialBanner.classList.add('hidden');
    btnClassify.classList.remove('pulse-guide');
    return;
  }
  tutorialBanner.classList.remove('hidden');
  tutStepTag.textContent = `Step ${tut.stepIndex}/${tut.totalSteps}`;
  tutMsg.textContent = tut.message;
  btnClassify.classList.toggle('pulse-guide', Boolean(tut.highlightClassify));
}

function renderControlStrip(): void {
  const spec = getActiveSpecimen();
  const prog = getActiveProgress();
  controlStrip.innerHTML = '';

  const leftGroup = document.createElement('div');
  leftGroup.className = 'control-group';
  const rightGroup = document.createElement('div');
  rightGroup.className = 'control-group';

  if (activeTool === 'microscope') {
    const btnPol = document.createElement('button');
    btnPol.className = `btn-secondary${microState.polarizedXPL ? ' active' : ''}`;
    btnPol.textContent = microState.polarizedXPL ? 'Light: Polarized (XPL)' : 'Light: Plain (PPL)';
    btnPol.addEventListener('click', () => {
      microState.polarizedXPL = !microState.polarizedXPL;
      playSfx('focus');
      showConceptPopup('polarized_light');
      renderControlStrip();
    });

    const btnZoom = document.createElement('button');
    btnZoom.className = `btn-secondary${microState.zoom > 1.2 ? ' active' : ''}`;
    btnZoom.textContent = microState.zoom > 1.2 ? 'Zoom: 60×' : 'Zoom: 40×';
    btnZoom.addEventListener('click', () => {
      microState.zoom = microState.zoom > 1.2 ? 1.0 : 1.45;
      playSfx('focus', 1.1);
      renderControlStrip();
    });

    const btnCenter = document.createElement('button');
    btnCenter.className = 'btn-secondary';
    btnCenter.textContent = 'Center Slide';
    btnCenter.addEventListener('click', () => {
      microState.panX = 0;
      microState.panY = 0;
      playSfx('click');
    });

    leftGroup.append(btnPol, btnZoom, btnCenter);

    const badge = document.createElement('span');
    badge.className = 'readout-badge';
    badge.textContent = prog.microscopeDone
      ? 'Thin Section Logged ✓'
      : `Drag to pan • Tap glowing rings (${prog.taggedTargetIds.length}/${spec.microscopeTargets.length})`;
    rightGroup.append(badge);
  } else if (activeTool === 'magnetism') {
    const btnTest = document.createElement('button');
    btnTest.className = 'btn-primary';
    btnTest.style.minHeight = '40px';
    btnTest.style.padding = '6px 16px';
    btnTest.style.fontSize = '15px';
    btnTest.textContent = prog.magnetismDone ? 'Retest Magnet Pull' : 'Run Magnetic Test';
    btnTest.addEventListener('click', () => {
      playSfx('click');
      triggerAutoMagnetTest(magState);
    });
    leftGroup.append(btnTest);

    const badge = document.createElement('span');
    badge.className = 'readout-badge';
    badge.textContent = prog.magnetismDone
      ? `${spec.magnetismMT} mT (${spec.magnetismCategory}) ✓`
      : 'Drag magnet to rock or press Run Test';
    rightGroup.append(badge);
  } else if (activeTool === 'density') {
    const btnWeigh = document.createElement('button');
    btnWeigh.className = `btn-secondary${densState.phase !== 'idle' ? ' active' : ''}`;
    btnWeigh.textContent = '1. Weigh Specimen';
    btnWeigh.disabled = densState.phase !== 'idle';
    btnWeigh.addEventListener('click', () => {
      if (triggerWeigh(densState)) {
        playSfx('click');
        renderControlStrip();
      }
    });

    const btnSub = document.createElement('button');
    btnSub.className = `btn-primary`;
    btnSub.style.minHeight = '40px';
    btnSub.style.padding = '6px 16px';
    btnSub.style.fontSize = '15px';
    btnSub.textContent = '2. Submerge in Water';
    btnSub.disabled = densState.phase !== 'weighed';
    btnSub.addEventListener('click', () => {
      if (triggerSubmerge(densState)) {
        playSfx('splash');
        renderControlStrip();
      }
    });

    leftGroup.append(btnWeigh, btnSub);

    const badge = document.createElement('span');
    badge.className = 'readout-badge';
    badge.textContent = prog.densityDone
      ? `${spec.densityGcm3.toFixed(2)} g/cm³ ✓`
      : densState.phase === 'weighed'
      ? `Mass: ${spec.massGrams} g • Ready to submerge`
      : 'Step 1: Weigh rock on brass scale';
    rightGroup.append(badge);
  } else if (activeTool === 'spectrometer') {
    if (!specState.extracted) {
      const btnLaser = document.createElement('button');
      btnLaser.className = 'btn-primary';
      btnLaser.style.minHeight = '40px';
      btnLaser.style.padding = '6px 16px';
      btnLaser.style.fontSize = '15px';
      btnLaser.textContent = 'Fire Extraction Laser';
      btnLaser.addEventListener('click', () => {
        triggerLaserExtraction(specState);
        playSfx('scan');
        renderControlStrip();
      });
      leftGroup.append(btnLaser);
    } else {
      const refs: SpectrumRefId[] = ['solar_nebula', 'cosmic_core', 'mars_atmosphere', 'lunar_regolith'];
      for (const refId of refs) {
        const ref = REFERENCE_SPECTRA[refId];
        const btnRef = document.createElement('button');
        btnRef.className = `btn-secondary${specState.selectedRef === refId ? ' active' : ''}`;
        btnRef.textContent = ref.shortLabel;
        btnRef.addEventListener('click', () => {
          specState.selectedRef = refId;
          specState.mismatchMsg = '';
          playSfx('click');
          renderControlStrip();
        });
        leftGroup.append(btnRef);
      }

      if (!prog.spectrometerDone) {
        const btnConfirm = document.createElement('button');
        btnConfirm.className = 'btn-primary';
        btnConfirm.style.minHeight = '40px';
        btnConfirm.style.padding = '6px 14px';
        btnConfirm.style.fontSize = '14px';
        btnConfirm.textContent = 'Log Matching World';
        btnConfirm.disabled = !specState.selectedRef;
        btnConfirm.addEventListener('click', () => {
          if (specState.selectedRef === spec.correctSpectrumRef) {
            prog.spectrometerDone = true;
            save.score += 100;
            playSfx('tag', 1.1);
            persistProgress();
            renderAllUI();
          } else {
            specState.mismatchMsg = 'Peaks do not align! Try another reference atmosphere.';
            playSfx('error');
          }
        });
        rightGroup.append(btnConfirm);
      } else {
        const badge = document.createElement('span');
        badge.className = 'readout-badge';
        badge.textContent = `Matched: ${REFERENCE_SPECTRA[spec.correctSpectrumRef].shortLabel} ✓`;
        rightGroup.append(badge);
      }
    }
  }

  controlStrip.append(leftGroup, rightGroup);
}

function renderJournal(): void {
  const spec = getActiveSpecimen();
  const prog = getActiveProgress();
  const evCount = countEvidence(prog);

  journalThumbImg.src = spec.spritePath;
  journalSpecCode.textContent = prog.classified ? spec.museumTitle : `Mystery Rock ${spec.code}`;
  journalSpecLoc.textContent = spec.findLocation;
  mobTabJournal.textContent = `Journal (${evCount}/4)`;

  const clueSlots = [
    {
      label: '1. Thin-Section Microscope',
      done: prog.microscopeDone,
      value: prog.microscopeDone
        ? spec.microscopeSummary
        : `${prog.taggedTargetIds.length}/${spec.microscopeTargets.length} micro-inclusions tagged`,
      glossaryId:
        spec.id === 'alh01'
          ? 'chondrule'
          : spec.id === 'gib04'
          ? 'widmanstatten'
          : spec.id === 'eet79'
          ? 'snc_martian'
          : 'anorthosite',
    },
    {
      label: '2. Magnetism Pull',
      done: prog.magnetismDone,
      value: prog.magnetismDone ? spec.magnetismSummary : 'Not measured yet',
      glossaryId: 'magnetism',
    },
    {
      label: '3. Density (Mass ÷ Vol)',
      done: prog.densityDone,
      value: prog.densityDone ? spec.densitySummary : 'Not weighed or submerged yet',
      glossaryId: 'density',
    },
    {
      label: '4. Noble-Gas Spectrum',
      done: prog.spectrometerDone,
      value: prog.spectrometerDone ? spec.spectrumSummary : 'Trapped gases not extracted yet',
      glossaryId: 'noble_gas',
    },
  ];

  journalScroll.innerHTML = '';

  // Field observation card
  const obs = document.createElement('div');
  obs.className = 'clue-card';
  obs.innerHTML = `<div class="clue-title"><span>Field Observation</span><span>Antarctica</span></div><div class="clue-val">${spec.fieldDescription}</div>`;
  journalScroll.appendChild(obs);

  for (const slot of clueSlots) {
    const card = document.createElement('div');
    card.className = `clue-card${slot.done ? ' found' : ''}`;
    const termName = GLOSSARY[slot.glossaryId]?.term ?? 'Learn more';
    card.innerHTML = `
      <div class="clue-title">
        <span>${slot.label}</span>
        <span>${slot.done ? 'LOGGED ✓' : 'PENDING'}</span>
      </div>
      <div class="clue-val">${slot.value}</div>
      ${
        slot.done
          ? `<div style="margin-top:4px; font-size:12px;"><span class="term-link" data-glossary="${slot.glossaryId}">Field Note: ${termName}</span></div>`
          : ''
      }
    `;
    journalScroll.appendChild(card);
  }

  journalScroll.querySelectorAll<HTMLElement>('.term-link').forEach((el) => {
    el.addEventListener('click', () => {
      const gid = el.dataset.glossary;
      if (gid) showConceptPopup(gid, true);
    });
  });

  if (prog.classified) {
    btnClassify.textContent = 'View Published Report';
    btnClassify.disabled = false;
  } else if (evCount >= 3) {
    btnClassify.textContent = `Classify & Publish (${evCount}/4 Clues)`;
    btnClassify.disabled = false;
  } else {
    btnClassify.textContent = `Gather Evidence (${evCount}/4 Clues)`;
    btnClassify.disabled = evCount < 2;
  }
}

function renderAllUI(): void {
  renderSpecimenPills();
  renderInstrumentDock();
  renderTutorialBanner();
  renderControlStrip();
  renderJournal();
  btnMute.textContent = isMuted() ? 'SFX: OFF' : 'SFX: ON';
}

function openClassificationModal(): void {
  const spec = getActiveSpecimen();
  const prog = getActiveProgress();
  if (prog.classified) {
    openReportModal(spec);
    return;
  }
  selectedTypeChoice = null;
  selectedWorldChoice = null;
  classifyHeading.textContent = `Classify Specimen ${spec.code}`;
  classifyFeedback.classList.add('hidden');
  classifyFeedback.textContent = '';

  typeChoicesEl.innerHTML = '';
  for (const t of METEORITE_TYPES) {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.innerHTML = `<div>${t.label}</div><div style="font-weight:400; font-size:12px; opacity:0.8;">${t.hint}</div>`;
    btn.addEventListener('click', () => {
      selectedTypeChoice = t.id;
      playSfx('click');
      typeChoicesEl.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
    typeChoicesEl.appendChild(btn);
  }

  worldChoicesEl.innerHTML = '';
  for (const w of PARENT_WORLDS) {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = w.label;
    btn.addEventListener('click', () => {
      selectedWorldChoice = w.id;
      playSfx('click');
      worldChoicesEl.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
    worldChoicesEl.appendChild(btn);
  }

  classifyModal.classList.remove('hidden');
}

function submitClassification(): void {
  const spec = getActiveSpecimen();
  const prog = getActiveProgress();
  if (!selectedTypeChoice || !selectedWorldChoice) {
    classifyFeedback.textContent = 'Please choose both a Meteorite Type and a Parent World first.';
    classifyFeedback.classList.remove('hidden');
    playSfx('error');
    return;
  }

  const typeOk = selectedTypeChoice === spec.correctType;
  const worldOk = selectedWorldChoice === spec.correctWorld;

  if (typeOk && worldOk) {
    prog.classified = true;
    save.score += 250;
    if (spec.id === 'alh01') {
      save.tutorialDone = true;
    }
    playSfx('stamp');
    classifyModal.classList.add('hidden');
    persistProgress();
    renderAllUI();
    openReportModal(spec);
  } else {
    playSfx('error');
    const hints: string[] = [];
    if (!typeOk) {
      hints.push(`Check the Microscope & Density clues: ${spec.microscopeSummary} (${spec.densityGcm3.toFixed(2)} g/cm³).`);
    }
    if (!worldOk) {
      hints.push(`Check the Noble-Gas Spectrometer clue: ${spec.spectrumSummary}`);
    }
    classifyFeedback.textContent = `Not quite! ${hints.join(' ')}`;
    classifyFeedback.classList.remove('hidden');
  }
}

function openReportModal(spec: SpecimenData): void {
  const worldLabel = PARENT_WORLDS.find((w) => w.id === spec.correctWorld)?.label ?? 'Space';
  const allDone = countCompletedSpecimens() === SPECIMENS.length;

  reportTitle.textContent = allDone
    ? 'All 4 Antarctic Specimens Curated!'
    : `Research Report Published: ${spec.code}`;
  reportImg.src = spec.spritePath;
  reportLabel.textContent = spec.museumTitle;
  reportOrigin.textContent = `PARENT WORLD: ${worldLabel.toUpperCase()}`;
  reportAge.textContent = spec.ageLabel;
  reportStory.textContent = spec.originStory;
  reportTakeaway.innerHTML = `<strong>Museum Exhibit Note:</strong> ${spec.realWorldTakeaway}`;

  const nextUnsolved = SPECIMENS.find((s) => !save.progress[s.id]?.classified);
  btnReportNext.textContent = nextUnsolved
    ? `Analyze Next: ${nextUnsolved.code}`
    : 'Continue Exploring Lab';

  reportModal.classList.remove('hidden');
}

function openGlossaryModal(): void {
  glossaryListEl.innerHTML = '';
  for (const item of GLOSSARY_LIST) {
    const div = document.createElement('div');
    div.className = 'glossary-item';
    div.innerHTML = `
      <h4>${item.term}</h4>
      <p style="margin:0 0 6px; font-size:14.5px;">${item.definition}</p>
      <div style="font-size:13px; color:#5a4f42;"><strong>In Real Labs:</strong> ${item.realWorld}</div>
    `;
    glossaryListEl.appendChild(div);
  }
  glossaryModal.classList.remove('hidden');
}

// Canvas resize & rendering
function resizeCanvases(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const bw = window.innerWidth;
  const bh = window.innerHeight;
  if (bgCanvas.width !== Math.round(bw * dpr) || bgCanvas.height !== Math.round(bh * dpr)) {
    bgCanvas.width = Math.round(bw * dpr);
    bgCanvas.height = Math.round(bh * dpr);
  }

  const rect = stageCanvas.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    const sw = Math.round(rect.width * dpr);
    const sh = Math.round(rect.height * dpr);
    if (stageCanvas.width !== sw || stageCanvas.height !== sh) {
      stageCanvas.width = sw;
      stageCanvas.height = sh;
    }
  }
}

function renderBackgroundCanvas(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = bgCanvas.width / dpr;
  const h = bgCanvas.height / dpr;
  bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const desk = images['desk'];
  if (desk && desk.complete && desk.naturalWidth > 0) {
    // Cover-fit lab desk
    const scale = Math.max(w / desk.naturalWidth, h / desk.naturalHeight);
    const dw = desk.naturalWidth * scale;
    const dh = desk.naturalHeight * scale;
    bgCtx.drawImage(desk, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
  } else {
    bgCtx.fillStyle = '#182028';
    bgCtx.fillRect(0, 0, w, h);
  }

  // Soft warm desk lamp breathing glow
  const glowPulse = 0.08 + 0.03 * Math.sin(simTime * 1.4);
  const lampGrad = bgCtx.createRadialGradient(w * 0.5, h * 0.15, 20, w * 0.5, h * 0.35, Math.max(w, h) * 0.7);
  lampGrad.addColorStop(0, `rgba(240, 195, 115, ${glowPulse})`);
  lampGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  bgCtx.fillStyle = lampGrad;
  bgCtx.fillRect(0, 0, w, h);

  // Subtle floating dust motes in desk lamp light
  for (const m of dustMotes) {
    const x = ((m.x + simTime * m.vx) % 1 + 1) % 1;
    const y = ((m.y + simTime * m.vy) % 1 + 1) % 1;
    const alpha = 0.14 + 0.12 * Math.sin(simTime * 2 + m.phase);
    bgCtx.fillStyle = `rgba(245, 224, 178, ${alpha.toFixed(2)})`;
    bgCtx.beginPath();
    bgCtx.arc(x * w, y * h, m.r, 0, Math.PI * 2);
    bgCtx.fill();
  }
}

function renderStageCanvas(): void {
  if (screen !== 'playing') return;
  const rect = stageCanvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = rect.width;
  const h = rect.height;
  stageCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  stageCtx.clearRect(0, 0, w, h);

  const spec = getActiveSpecimen();
  const prog = getActiveProgress();
  const specImg = images[`spec_${spec.id}`];
  const thinImg = images[`thin_${spec.id}`];

  if (activeTool === 'microscope') {
    renderMicroscope(stageCtx, w, h, simTime, spec, prog, microState, thinImg);
  } else if (activeTool === 'magnetism') {
    renderMagnetism(stageCtx, w, h, simTime, spec, prog, magState, specImg);
  } else if (activeTool === 'density') {
    renderDensity(stageCtx, w, h, simTime, spec, prog, densState, specImg);
  } else if (activeTool === 'spectrometer') {
    renderSpectrometer(stageCtx, w, h, simTime, spec, prog, specState, specImg);
  }
}

function stepSimulation(dt: number): void {
  if (paused) return;
  simTime += dt;
  if (screen !== 'playing') return;

  const spec = getActiveSpecimen();
  const prog = getActiveProgress();

  if (activeTool === 'microscope') {
    updateMicroscope(microState, dt);
  } else if (activeTool === 'magnetism') {
    updateMagnetism(
      magState,
      dt,
      spec,
      prog,
      () => playSfx('magnet'),
      () => {
        prog.magnetismDone = true;
        save.score += 75;
        playSfx('tag');
        persistProgress();
        renderAllUI();
      }
    );
  } else if (activeTool === 'density') {
    updateDensity(densState, dt, spec, prog, () => {
      prog.densityDone = true;
      save.score += 75;
      playSfx('tag');
      persistProgress();
      renderAllUI();
    });
  } else if (activeTool === 'spectrometer') {
    updateSpectrometer(specState, dt);
  }
}

function frameLoop(ts: number): void {
  if (!lastFrameTs) lastFrameTs = ts;
  const dt = Math.min(0.05, Math.max(0.001, (ts - lastFrameTs) / 1000));
  lastFrameTs = ts;

  resizeCanvases();
  stepSimulation(dt);
  renderBackgroundCanvas();
  renderStageCanvas();
  updateGameHandle();
  requestAnimationFrame(frameLoop);
}

// Stage Canvas Pointer Events
function getStagePointerCoords(ev: PointerEvent): { x: number; y: number; w: number; h: number } {
  const rect = stageCanvas.getBoundingClientRect();
  return {
    x: ev.clientX - rect.left,
    y: ev.clientY - rect.top,
    w: rect.width,
    h: rect.height,
  };
}

stageCanvas.addEventListener('pointerdown', (ev) => {
  if (screen !== 'playing') return;
  stageCanvas.setPointerCapture(ev.pointerId);
  const { x, y, w, h } = getStagePointerCoords(ev);
  if (activeTool === 'microscope') {
    handleMicroscopePointerDown(microState, x, y, w, h);
  } else if (activeTool === 'magnetism') {
    handleMagnetPointerDown(magState, x, y, w, h);
  } else if (activeTool === 'density') {
    handleDensityClick(
      densState,
      x,
      w,
      () => {
        if (triggerWeigh(densState)) {
          playSfx('click');
          renderControlStrip();
        }
      },
      () => {
        if (triggerSubmerge(densState)) {
          playSfx('splash');
          renderControlStrip();
        }
      }
    );
  }
});

stageCanvas.addEventListener('pointermove', (ev) => {
  if (screen !== 'playing') return;
  const { x, y, w, h } = getStagePointerCoords(ev);
  if (activeTool === 'microscope') {
    handleMicroscopePointerMove(microState, x, y, w, h);
  } else if (activeTool === 'magnetism') {
    handleMagnetPointerMove(magState, x, y, w, h);
  }
});

stageCanvas.addEventListener('pointerup', (ev) => {
  if (screen !== 'playing') return;
  const { x, y, w, h } = getStagePointerCoords(ev);
  const spec = getActiveSpecimen();
  const prog = getActiveProgress();
  if (activeTool === 'microscope') {
    handleMicroscopePointerUp(microState, x, y, w, h, spec, prog, (targetId) => {
      if (!prog.taggedTargetIds.includes(targetId)) {
        prog.taggedTargetIds.push(targetId);
        save.score += 35;
        playSfx('tag');
        if (prog.taggedTargetIds.length >= spec.microscopeTargets.length) {
          prog.microscopeDone = true;
        }
        const target = spec.microscopeTargets.find((t) => t.id === targetId);
        if (target?.glossaryId) {
          showConceptPopup(target.glossaryId);
        }
        persistProgress();
        renderAllUI();
      }
    });
  } else if (activeTool === 'magnetism') {
    handleMagnetPointerUp(magState);
  }
});

// UI Event Wiring
function startGame(): void {
  unlockAndStartBgm();
  playSfx('click');
  screen = 'playing';
  titleOverlay.classList.add('hidden');
  labShell.classList.remove('hidden');
  resetInstrumentsForActiveSpecimen();
  renderAllUI();
  resizeCanvases();
}

btnStart.addEventListener('click', startGame);

instrumentDock.querySelectorAll<HTMLButtonElement>('.tool-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tool = btn.dataset.tool as ToolId;
    if (tool) setTool(tool);
  });
});

btnSkipTut.addEventListener('click', () => {
  save.tutorialDone = true;
  playSfx('click');
  persistProgress();
  renderAllUI();
});

btnGlossary.addEventListener('click', () => {
  playSfx('click');
  openGlossaryModal();
});
btnGlossaryClose.addEventListener('click', () => {
  playSfx('click');
  glossaryModal.classList.add('hidden');
});

btnMute.addEventListener('click', () => {
  toggleMute();
  btnMute.textContent = isMuted() ? 'SFX: OFF' : 'SFX: ON';
});

btnConceptOk.addEventListener('click', () => {
  playSfx('click');
  conceptModal.classList.add('hidden');
});

btnClassify.addEventListener('click', () => {
  playSfx('click');
  openClassificationModal();
});
btnClassifyCancel.addEventListener('click', () => {
  playSfx('click');
  classifyModal.classList.add('hidden');
});
btnClassifySubmit.addEventListener('click', submitClassification);

btnReportClose.addEventListener('click', () => {
  playSfx('click');
  reportModal.classList.add('hidden');
});
btnReportNext.addEventListener('click', () => {
  playSfx('click');
  reportModal.classList.add('hidden');
  const nextUnsolved = SPECIMENS.find((s) => !save.progress[s.id]?.classified);
  if (nextUnsolved) {
    selectSpecimen(nextUnsolved.id);
    labBody.setAttribute('data-mobile-view', 'workstation');
    mobTabWorkstation.classList.add('active');
    mobTabJournal.classList.remove('active');
  }
});

// Mobile tabs
mobTabWorkstation.addEventListener('click', () => {
  playSfx('click');
  labBody.setAttribute('data-mobile-view', 'workstation');
  mobTabWorkstation.classList.add('active');
  mobTabJournal.classList.remove('active');
  resizeCanvases();
});
mobTabJournal.addEventListener('click', () => {
  playSfx('click');
  labBody.setAttribute('data-mobile-view', 'journal');
  mobTabJournal.classList.add('active');
  mobTabWorkstation.classList.remove('active');
});

// Keyboard accessibility shortcuts
window.addEventListener('keydown', (ev) => {
  if (screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) {
    ev.preventDefault();
    startGame();
    return;
  }
  if (ev.key === 'Escape') {
    conceptModal.classList.add('hidden');
    classifyModal.classList.add('hidden');
    reportModal.classList.add('hidden');
    glossaryModal.classList.add('hidden');
  }
  if (screen === 'playing' && conceptModal.classList.contains('hidden') && classifyModal.classList.contains('hidden')) {
    if (ev.key === '1') setTool('microscope');
    if (ev.key === '2') setTool('magnetism');
    if (ev.key === '3') setTool('density');
    if (ev.key === '4') setTool('spectrometer');
  }
});

window.addEventListener('resize', resizeCanvases);

// Expose window.game debug & playtest handle
function updateGameHandle(): void {
  const prog = getActiveProgress();
  const tut = getTutorialStep(save.activeSpecimenId, activeTool, prog, save.tutorialDone);
  if (!window.game) return;
  window.game.state = {
    screen,
    score: save.score,
    lives: 1,
    player: { x: Math.round(microState.panX * 100), y: Math.round(microState.panY * 100) },
    specimenId: save.activeSpecimenId,
    activeTool,
    completedCount: countCompletedSpecimens(),
    evidenceCount: countEvidence(prog),
    tutorialStep: tut ? tut.stepIndex : 0,
  };
}

window.game = {
  state: {
    screen: 'title',
    score: 0,
    lives: 1,
    player: { x: 0, y: 0 },
    specimenId: SPECIMENS[0].id,
    activeTool: 'microscope',
    completedCount: 0,
    evidenceCount: 0,
    tutorialStep: 1,
  },
  sim(seconds: number) {
    const steps = Math.max(1, Math.round(seconds / (1 / 60)));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      stepSimulation(dt);
    }
    renderBackgroundCanvas();
    renderStageCanvas();
    updateGameHandle();
  },
  pause() {
    paused = true;
  },
  resume() {
    paused = false;
  },
  selectSpecimen(id: string) {
    selectSpecimen(id);
  },
  setTool(tool: ToolId) {
    setTool(tool);
  },
  completeActiveSpecimen() {
    const spec = getActiveSpecimen();
    const prog = getActiveProgress();
    prog.taggedTargetIds = spec.microscopeTargets.map((t) => t.id);
    prog.microscopeDone = true;
    prog.magnetismDone = true;
    prog.densityDone = true;
    prog.spectrometerDone = true;
    renderAllUI();
    updateGameHandle();
  },
};

// Bootstrap
async function boot(): Promise<void> {
  loadImage('desk', 'assets/backgrounds/lab_desk.png');
  for (const s of SPECIMENS) {
    loadImage(`spec_${s.id}`, s.spritePath);
    loadImage(`thin_${s.id}`, s.thinSectionPath);
  }

  void initAudio();
  const loaded = await loadState<SaveState | null>(SAVE_KEY, null);
  save = hydrateSave(loaded);

  if (countCompletedSpecimens() > 0) {
    btnStart.textContent = `Continue Investigation (${countCompletedSpecimens()}/${SPECIMENS.length})`;
  }

  registerAutoSave(() => ({ [SAVE_KEY]: save }), { intervalMs: 12000 });

  await document.fonts.ready;
  resizeCanvases();
  renderAllUI();
  updateGameHandle();
  requestAnimationFrame(frameLoop);
}

void boot();
