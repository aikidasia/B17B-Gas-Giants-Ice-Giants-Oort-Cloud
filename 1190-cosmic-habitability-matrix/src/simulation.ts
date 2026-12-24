import { BREAKTHROUGHS, PROBE_BY_ID, WORLD_ORDER, WORLDS } from './data';
import type {
  ActiveProbe,
  ConceptId,
  GameState,
  ProbeTypeId,
  SavePayload,
  WorldId,
  WorldState,
  YearReport,
} from './types';

export const MAX_YEARS = 20;
export const REPAIR_COST = 80; // $M to immediately repair a hazard-damaged probe

export function createInitialWorlds(): Record<WorldId, WorldState> {
  const result = {} as Record<WorldId, WorldState>;
  for (const id of WORLD_ORDER) {
    const cfg = WORLDS[id];
    result[id] = {
      id,
      confidence: 10,
      discovered: { ...cfg.initialEstimates },
      probes: [],
      publishedBreakthroughs: [],
      readyBreakthroughs: [],
      activeHazard: null,
    };
  }
  return result;
}

export function createInitialState(bestScore = 0, hasSavedCampaign = false): GameState {
  return {
    screen: 'title',
    year: 1,
    maxYears: MAX_YEARS,
    budget: 450,
    reputation: 10,
    score: 0,
    bestScore,
    selectedWorldId: 'mars',
    worlds: createInitialWorlds(),
    tutorialOpen: false,
    tutorialStep: 0,
    tutorialCompleted: false,
    seenConcepts: [],
    activeConceptPopup: null,
    yearReport: null,
    glossaryOpen: false,
    muted: false,
    totalProbesLaunched: 0,
    totalBreakthroughs: 0,
    hazardsSurvived: 0,
    hasSavedCampaign,
    toastText: null,
  };
}

export function hydrateStateFromSave(
  save: SavePayload,
  bestScore: number,
  muted: boolean
): GameState {
  const base = createInitialState(bestScore, true);
  const worlds = createInitialWorlds();

  if (save.worlds && typeof save.worlds === 'object') {
    for (const id of WORLD_ORDER) {
      const w = save.worlds[id];
      if (!w) continue;
      worlds[id] = {
        id,
        confidence: Number.isFinite(w.confidence) ? Math.max(0, Math.min(100, w.confidence)) : 10,
        discovered: {
          solvent: Number.isFinite(w.discovered?.solvent) ? w.discovered.solvent : WORLDS[id].initialEstimates.solvent,
          chnops: Number.isFinite(w.discovered?.chnops) ? w.discovered.chnops : WORLDS[id].initialEstimates.chnops,
          energy: Number.isFinite(w.discovered?.energy) ? w.discovered.energy : WORLDS[id].initialEstimates.energy,
        },
        probes: Array.isArray(w.probes) ? w.probes : [],
        publishedBreakthroughs: Array.isArray(w.publishedBreakthroughs) ? w.publishedBreakthroughs : [],
        readyBreakthroughs: Array.isArray(w.readyBreakthroughs) ? w.readyBreakthroughs : [],
        activeHazard: typeof w.activeHazard === 'string' ? w.activeHazard : null,
      };
    }
  }

  return {
    ...base,
    screen: 'playing',
    year: Number.isFinite(save.year) ? Math.max(1, Math.min(MAX_YEARS, save.year)) : 1,
    budget: Number.isFinite(save.budget) ? Math.max(0, save.budget) : 450,
    reputation: Number.isFinite(save.reputation) ? Math.max(0, Math.min(100, save.reputation)) : 10,
    score: Number.isFinite(save.score) ? Math.max(0, save.score) : 0,
    selectedWorldId: WORLD_ORDER.includes(save.selectedWorldId) ? save.selectedWorldId : 'mars',
    worlds,
    tutorialCompleted: Boolean(save.tutorialCompleted),
    tutorialOpen: false,
    seenConcepts: Array.isArray(save.seenConcepts) ? save.seenConcepts : [],
    totalProbesLaunched: Number.isFinite(save.totalProbesLaunched) ? save.totalProbesLaunched : 0,
    totalBreakthroughs: Number.isFinite(save.totalBreakthroughs) ? save.totalBreakthroughs : 0,
    hazardsSurvived: Number.isFinite(save.hazardsSurvived) ? save.hazardsSurvived : 0,
    muted,
  };
}

export function buildSavePayload(state: GameState): SavePayload {
  return {
    schemaVersion: 1,
    year: state.year,
    budget: state.budget,
    reputation: state.reputation,
    score: state.score,
    selectedWorldId: state.selectedWorldId,
    worlds: state.worlds,
    tutorialCompleted: state.tutorialCompleted,
    seenConcepts: state.seenConcepts,
    totalProbesLaunched: state.totalProbesLaunched,
    totalBreakthroughs: state.totalBreakthroughs,
    hazardsSurvived: state.hazardsSurvived,
  };
}

export function getHabitabilityIndex(ws: WorldState): number {
  const { solvent, chnops, energy } = ws.discovered;
  return Math.round((solvent + chnops + energy) / 3);
}

export function getRankedWorlds(state: GameState): WorldState[] {
  return WORLD_ORDER.map((id) => state.worlds[id]).sort((a, b) => {
    const diff = getHabitabilityIndex(b) - getHabitabilityIndex(a);
    if (diff !== 0) return diff;
    return b.confidence - a.confidence;
  });
}

export function calculateAnnualBudget(reputation: number): number {
  return Math.round(380 + reputation * 3.8);
}

export function triggerConceptIfNew(state: GameState, conceptId: ConceptId): boolean {
  if (state.seenConcepts.includes(conceptId)) return false;
  state.seenConcepts.push(conceptId);
  if (!state.activeConceptPopup && !state.tutorialOpen) {
    state.activeConceptPopup = conceptId;
  }
  return true;
}

export function deployProbe(
  state: GameState,
  worldId: WorldId,
  probeId: ProbeTypeId
): { ok: boolean; reason?: string; conceptTriggered?: ConceptId } {
  const probeCfg = PROBE_BY_ID[probeId];
  const worldCfg = WORLDS[worldId];
  const world = state.worlds[worldId];

  if (state.screen !== 'playing') {
    return { ok: false, reason: 'Program is not active.' };
  }
  if (state.reputation < probeCfg.repRequired) {
    return { ok: false, reason: `Requires ${probeCfg.repRequired} Reputation.` };
  }
  if (state.budget < probeCfg.cost) {
    return { ok: false, reason: `Need $${probeCfg.cost}M budget.` };
  }
  if (world.probes.length >= 4) {
    return { ok: false, reason: 'Max 4 active probes per world.' };
  }

  state.budget -= probeCfg.cost;
  state.totalProbesLaunched += 1;

  const probe: ActiveProbe = {
    uid: `${probeId}_${state.year}_${state.totalProbesLaunched}`,
    typeId: probeId,
    worldId,
    launchYear: state.year,
    transitRemaining: worldCfg.transitYears,
    status: 'transit',
    damagedYears: 0,
  };
  world.probes.push(probe);

  // Small immediate score for proposing & launching a mission
  state.score += 25;

  let conceptTriggered: ConceptId | undefined;
  if (probeCfg.unlockConcept && !state.seenConcepts.includes(probeCfg.unlockConcept)) {
    if (triggerConceptIfNew(state, probeCfg.unlockConcept)) {
      conceptTriggered = probeCfg.unlockConcept;
    }
  } else if (worldCfg.transitYears >= 3 && !state.seenConcepts.includes('transit_window')) {
    if (triggerConceptIfNew(state, 'transit_window')) {
      conceptTriggered = 'transit_window';
    }
  }

  return { ok: true, conceptTriggered };
}

export function repairProbe(
  state: GameState,
  worldId: WorldId,
  probeUid: string
): { ok: boolean; reason?: string } {
  if (state.budget < REPAIR_COST) {
    return { ok: false, reason: `Need $${REPAIR_COST}M to uplink repair patch.` };
  }
  const world = state.worlds[worldId];
  const probe = world.probes.find((p) => p.uid === probeUid);
  if (!probe || probe.status !== 'damaged') {
    return { ok: false, reason: 'Probe does not need repair.' };
  }

  state.budget -= REPAIR_COST;
  probe.status = 'active';
  probe.damagedYears = 0;
  world.activeHazard = null;
  state.score += 35;
  return { ok: true };
}

export function publishBreakthrough(
  state: GameState,
  worldId: WorldId,
  breakthroughId: string
): { ok: boolean; repGained: number; scoreGained: number; budgetGained: number } {
  const world = state.worlds[worldId];
  const idx = world.readyBreakthroughs.indexOf(breakthroughId);
  if (idx === -1) {
    return { ok: false, repGained: 0, scoreGained: 0, budgetGained: 0 };
  }

  const def = BREAKTHROUGHS.find((b) => b.id === breakthroughId);
  if (!def) {
    return { ok: false, repGained: 0, scoreGained: 0, budgetGained: 0 };
  }

  world.readyBreakthroughs.splice(idx, 1);
  world.publishedBreakthroughs.push(breakthroughId);

  state.reputation = Math.min(100, state.reputation + def.repReward);
  state.score += def.scoreReward;
  state.budget += def.budgetBonus;
  state.totalBreakthroughs += 1;
  state.bestScore = Math.max(state.bestScore, state.score);

  if (worldId === 'europa' || worldId === 'enceladus') {
    triggerConceptIfNew(state, 'tidal_heating');
  } else {
    triggerConceptIfNew(state, 'peer_review');
  }

  return {
    ok: true,
    repGained: def.repReward,
    scoreGained: def.scoreReward,
    budgetGained: def.budgetBonus,
  };
}

export function advanceYear(state: GameState): {
  report: YearReport;
  ended: boolean;
  hazardHit: boolean;
  breakthroughUnlocked: boolean;
} {
  const completedYear = state.year;
  const arrivals: string[] = [];
  const dataHighlights: string[] = [];
  const newBreakthroughs: string[] = [];
  const hazards: string[] = [];

  let hazardHit = false;
  let breakthroughUnlocked = false;

  // Deterministic-friendly pseudo-random seed based on year + probes + score
  let seed = completedYear * 7919 + state.totalProbesLaunched * 104729 + state.score * 31;
  const nextRand = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (const id of WORLD_ORDER) {
    const cfg = WORLDS[id];
    const ws = state.worlds[id];
    ws.activeHazard = null;

    let yearConfidenceGain = 0;
    let solventMult = 1;
    let chnopsMult = 1;
    let energyMult = 1;
    let activeUnshieldedProbes: ActiveProbe[] = [];

    for (const probe of ws.probes) {
      const pCfg = PROBE_BY_ID[probe.typeId];
      const displayName = id === 'venus' && pCfg.venusName ? pCfg.venusName : pCfg.name;

      if (probe.status === 'transit') {
        probe.transitRemaining -= 1;
        if (probe.transitRemaining <= 0) {
          probe.transitRemaining = 0;
          probe.status = 'active';
          arrivals.push(`${displayName} arrived at ${cfg.name} and began data collection!`);
        }
      } else if (probe.status === 'damaged') {
        probe.damagedYears -= 1;
        if (probe.damagedYears <= 0) {
          probe.status = 'active';
          probe.damagedYears = 0;
          arrivals.push(`${displayName} at ${cfg.name} recovered from safe-mode.`);
        }
      }

      if (probe.status === 'active') {
        const worldBonus = pCfg.bonusWorlds.includes(id) ? 1.25 : 1.0;
        yearConfidenceGain += Math.round(pCfg.confidencePerYear * worldBonus);
        solventMult = Math.max(solventMult, pCfg.solventBoost);
        chnopsMult = Math.max(chnopsMult, pCfg.chnopsBoost);
        energyMult = Math.max(energyMult, pCfg.energyBoost);
        if (!pCfg.hazardImmune) {
          activeUnshieldedProbes.push(probe);
        }
      }
    }

    // Random environmental hazard check (from Year 2 onward, if unshielded probes active)
    if (completedYear >= 2 && activeUnshieldedProbes.length > 0) {
      const roll = nextRand();
      if (roll < cfg.hazardChance) {
        const victim = activeUnshieldedProbes[0];
        victim.status = 'damaged';
        victim.damagedYears = 2;
        ws.activeHazard = cfg.hazardName;
        hazardHit = true;
        state.hazardsSurvived += 1;
        const pCfg = PROBE_BY_ID[victim.typeId];
        const displayName = id === 'venus' && pCfg.venusName ? pCfg.venusName : pCfg.name;
        hazards.push(
          `${cfg.name} — ${cfg.hazardName}: ${displayName} entered safe-mode (repair for $${REPAIR_COST}M or wait 2 yrs).`
        );
        triggerConceptIfNew(state, 'radiation_shielding');
        // Reduce this year's gain slightly due to hazard interruption
        yearConfidenceGain = Math.round(yearConfidenceGain * 0.5);
      }
    }

    if (yearConfidenceGain > 0) {
      const prevConf = ws.confidence;
      ws.confidence = Math.min(100, ws.confidence + yearConfidenceGain);
      const t = ws.confidence / 100;

      // Smoothly converge discovered scores toward true scientific values as confidence grows
      const lerpMetric = (initVal: number, trueVal: number, mult: number): number => {
        const effT = Math.min(1, t * (0.88 + 0.12 * mult));
        return Math.round(initVal + (trueVal - initVal) * effT);
      };

      ws.discovered.solvent = lerpMetric(cfg.initialEstimates.solvent, cfg.trueScores.solvent, solventMult);
      ws.discovered.chnops = lerpMetric(cfg.initialEstimates.chnops, cfg.trueScores.chnops, chnopsMult);
      ws.discovered.energy = lerpMetric(cfg.initialEstimates.energy, cfg.trueScores.energy, energyMult);

      const gained = ws.confidence - prevConf;
      if (gained > 0) {
        state.score += gained * 4;
        dataHighlights.push(
          `${cfg.name}: Data confidence +${gained}% (now ${ws.confidence}%, Index ${getHabitabilityIndex(ws)}/100).`
        );
      }
    }

    // Check for newly unlocked Peer-Reviewed Breakthroughs
    for (const bt of BREAKTHROUGHS) {
      if (bt.worldId !== id) continue;
      if (ws.publishedBreakthroughs.includes(bt.id) || ws.readyBreakthroughs.includes(bt.id)) {
        continue;
      }
      if (ws.confidence >= bt.minConfidence) {
        ws.readyBreakthroughs.push(bt.id);
        breakthroughUnlocked = true;
        newBreakthroughs.push(`${cfg.name}: "${bt.title}" ready for Peer Review!`);
        triggerConceptIfNew(state, 'peer_review');
      }
    }
  }

  // Advance year or finish 20-year campaign
  let ended = false;
  let nextBudget = 0;

  if (state.year >= state.maxYears) {
    ended = true;
    // End-of-program completeness bonus
    let surveyedWorlds = 0;
    for (const id of WORLD_ORDER) {
      if (state.worlds[id].confidence >= 80) surveyedWorlds += 1;
    }
    state.score += surveyedWorlds * 150 + state.reputation * 5;
    state.bestScore = Math.max(state.bestScore, state.score);
    state.screen = 'gameover';
  } else {
    state.year += 1;
    // Carry over up to $150M of unspent funding + new annual appropriation
    const carryover = Math.min(150, state.budget);
    const baseGrant = calculateAnnualBudget(state.reputation);
    nextBudget = baseGrant + carryover;
    state.budget = nextBudget;
  }

  state.bestScore = Math.max(state.bestScore, state.score);

  const report: YearReport = {
    yearCompleted: completedYear,
    arrivals,
    dataHighlights,
    newBreakthroughs,
    hazards,
    nextBudget,
  };

  if (!ended) {
    state.yearReport = report;
  } else {
    state.yearReport = null;
  }

  return { report, ended, hazardHit, breakthroughUnlocked };
}

export function getStarRating(score: number): { stars: number; rankTitle: string } {
  if (score >= 4200) return { stars: 5, rankTitle: 'Visionary Astrobiology Director' };
  if (score >= 3100) return { stars: 4, rankTitle: 'Lead Planetary Strategist' };
  if (score >= 2100) return { stars: 3, rankTitle: 'Senior Mission Architect' };
  if (score >= 1200) return { stars: 2, rankTitle: 'Solar System Explorer' };
  return { stars: 1, rankTitle: 'Junior Astrobiology Analyst' };
}
