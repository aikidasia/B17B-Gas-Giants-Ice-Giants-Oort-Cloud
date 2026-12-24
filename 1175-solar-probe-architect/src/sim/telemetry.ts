import { COMPONENT_MAP, HAZARDS } from '../data/components';
import {
  ComponentId,
  DryRunCheck,
  HazardId,
  MissionBrief,
  PlacedModule,
  ProbeTelemetry,
} from '../types';

export function getEffectivePowerW(componentId: ComponentId, mission: MissionBrief): number {
  const def = COMPONENT_MAP[componentId];
  if (!def) return 0;
  if (def.solarScaled && def.powerW > 0) {
    return Math.round(def.powerW * mission.solarFactor);
  }
  return def.powerW;
}

export function computeTelemetry(modules: PlacedModule[], mission: MissionBrief): ProbeTelemetry {
  let totalMassKg = 0;
  let powerGeneratedW = 0;
  let powerConsumedW = 0;
  let commsTier: 0 | 1 | 2 = 0;

  const installedIds = new Set<ComponentId>();
  const mitigatedHazards = new Set<HazardId>();

  for (const mod of modules) {
    const def = COMPONENT_MAP[mod.componentId];
    if (!def) continue;
    installedIds.add(mod.componentId);
    totalMassKg += def.massKg;

    const effPower = getEffectivePowerW(mod.componentId, mission);
    if (effPower >= 0) {
      powerGeneratedW += effPower;
    } else {
      powerConsumedW += Math.abs(effPower);
    }

    if (def.commsTier && def.commsTier > commsTier) {
      commsTier = def.commsTier;
    }
    if (def.mitigates) {
      mitigatedHazards.add(def.mitigates);
    }
  }

  const netPowerW = powerGeneratedW - powerConsumedW;
  const massOk = totalMassKg <= mission.maxMassKg;
  const powerOk = netPowerW >= 0;
  const commsOk = commsTier >= mission.requiredCommsTier;

  const missingRequired: ComponentId[] = [];
  for (const reqId of mission.requiredComponents) {
    if (!installedIds.has(reqId)) {
      missingRequired.push(reqId);
    }
  }

  // Hazards that require specific protection or instrument mitigation
  const unmitigatedHazards: HazardId[] = [];
  for (const h of mission.hazards) {
    if (h === 'extreme_heat' && !mitigatedHazards.has('extreme_heat')) {
      unmitigatedHazards.push(h);
    } else if (h === 'intense_radiation' && !mitigatedHazards.has('intense_radiation')) {
      unmitigatedHazards.push(h);
    } else if (h === 'extreme_cold' && !mitigatedHazards.has('extreme_cold')) {
      unmitigatedHazards.push(h);
    } else if (h === 'deep_space_comms' && commsTier < 2) {
      unmitigatedHazards.push(h);
    } else if (h === 'thick_clouds' && !installedIds.has('sar_radar')) {
      unmitigatedHazards.push(h);
    } else if (h === 'subsurface_ice' && !installedIds.has('ice_radar')) {
      unmitigatedHazards.push(h);
    } else if (h === 'thick_atmosphere' && !installedIds.has('nuclear_drone')) {
      unmitigatedHazards.push(h);
    }
  }

  const readyForLaunch =
    massOk && powerOk && commsOk && missingRequired.length === 0 && unmitigatedHazards.length === 0;

  return {
    totalMassKg,
    maxMassKg: mission.maxMassKg,
    powerGeneratedW,
    powerConsumedW,
    netPowerW,
    massOk,
    powerOk,
    commsTier,
    commsOk,
    missingRequired,
    unmitigatedHazards,
    moduleCount: modules.length,
    readyForLaunch,
  };
}

export function buildDryRunChecks(modules: PlacedModule[], mission: MissionBrief): {
  checks: DryRunCheck[];
  passed: boolean;
  stars: number;
  score: number;
  summaryMessage: string;
} {
  const telemetry = computeTelemetry(modules, mission);
  const installedIds = new Set(modules.map((m) => m.componentId));
  const checks: DryRunCheck[] = [];

  // 1. Launch Mass Check
  checks.push({
    category: 'mass',
    label: 'Launch Rocket Payload Limit',
    passed: telemetry.massOk,
    detail: telemetry.massOk
      ? `Payload mass ${telemetry.totalMassKg} kg is within the ${mission.maxMassKg} kg rocket limit.`
      : `Too heavy! ${telemetry.totalMassKg} kg exceeds the ${mission.maxMassKg} kg rocket limit. Remove extra modules or swap lighter parts.`,
  });

  // 2. Power Budget Check
  checks.push({
    category: 'power',
    label: `Power Bus at ${mission.distanceAU} (${Math.round(mission.solarFactor * 100)}% Sun)`,
    passed: telemetry.powerOk,
    detail: telemetry.powerOk
      ? `Net power is +${telemetry.netPowerW} W (${telemetry.powerGeneratedW} W generated vs ${telemetry.powerConsumedW} W used).`
      : mission.solarFactor < 0.2
        ? `Power failure! Sunlight at ${mission.targetBody} is too dim for Solar Arrays alone. Add an RTG Nuclear Battery!`
        : `Power shortage (${telemetry.netPowerW} W)! Add more Solar Arrays, a Fuel Cell, or an RTG Battery.`,
  });

  // 3. Communications Link Check
  const needDeep = mission.requiredCommsTier === 2;
  checks.push({
    category: 'comms',
    label: needDeep ? 'Deep Space Network Link' : 'Planetary Radio Downlink',
    passed: telemetry.commsOk,
    detail: telemetry.commsOk
      ? needDeep
        ? 'High-Gain Dish locked onto Earth’s Deep Space Network!'
        : 'Radio antenna locked onto Earth ground stations!'
      : needDeep
        ? `Signal lost at ${mission.distanceAU}! Install a High-Gain Dish to reach Earth from ${mission.targetBody}.`
        : 'No radio link! Add a Medium-Gain Antenna or High-Gain Dish so the probe can send data home.',
  });

  // 4. Environmental Hazard Survival Checks
  for (const hazardId of mission.hazards) {
    if (hazardId === 'dim_sunlight' || hazardId === 'deep_space_comms') continue;
    const hDef = HAZARDS[hazardId];
    const survived = !telemetry.unmitigatedHazards.includes(hazardId);
    let failText = `${hDef.name} damaged the mission! ${hDef.solutionHint}`;
    if (hazardId === 'extreme_heat') {
      failText = `Your probe overheated near ${mission.targetBody}—add a Ceramic Sunshield!`;
    } else if (hazardId === 'intense_radiation') {
      failText = `High-energy radiation scrambled the flight computer at ${mission.targetBody}—add a Titanium Radiation Vault!`;
    } else if (hazardId === 'extreme_cold') {
      failText = `Systems froze solid in -180 °C space—wrap the bus with Thermal Cryo-Blankets!`;
    } else if (hazardId === 'thick_clouds') {
      failText = `Normal sensors couldn't see through ${mission.targetBody}'s clouds—equip Synthetic-Aperture Radar (SAR)!`;
    } else if (hazardId === 'subsurface_ice') {
      failText = `Could not scan beneath Europa's frozen shell—equip Ice-Penetrating Radar!`;
    } else if (hazardId === 'thick_atmosphere') {
      failText = `Orbiter couldn't sample Titan's surface dunes—pack a Nuclear Rotorcraft Drone!`;
    }

    checks.push({
      category: 'hazard',
      label: `Hazard: ${hDef.name}`,
      passed: survived,
      detail: survived
        ? `Protected! Probe handled ${hDef.name.toLowerCase()} with nominal temperatures and telemetry.`
        : failText,
    });
  }

  // 5. Required Science Instruments Check
  const scienceReqs = mission.requiredComponents.filter(
    (id) => COMPONENT_MAP[id]?.category === 'science',
  );
  const missingScience = scienceReqs.filter((id) => !installedIds.has(id));
  checks.push({
    category: 'science',
    label: 'Mission Science Objectives',
    passed: missingScience.length === 0,
    detail:
      missingScience.length === 0
        ? `All ${scienceReqs.length} scientific instrument${scienceReqs.length > 1 ? 's' : ''} scanned ${mission.targetBody} cleanly!`
        : `Missing required instrument${missingScience.length > 1 ? 's' : ''}: ${missingScience
            .map((id) => COMPONENT_MAP[id].name)
            .join(', ')}.`,
  });

  const passed = checks.every((c) => c.passed);

  let stars = 0;
  let score = 0;
  if (passed) {
    const massMarginRatio = Math.max(0, (mission.maxMassKg - telemetry.totalMassKg) / mission.maxMassKg);
    const powerBonus = Math.min(200, telemetry.netPowerW * 2);
    score = Math.round(1000 + massMarginRatio * 600 + powerBonus);
    if (massMarginRatio >= 0.16 && telemetry.netPowerW >= 25) {
      stars = 3;
    } else if (massMarginRatio >= 0.08 || telemetry.netPowerW >= 15) {
      stars = 2;
    } else {
      stars = 1;
    }
  }

  const firstFail = checks.find((c) => !c.passed);
  const summaryMessage = passed
    ? `Mission Success! Your custom probe conquered ${mission.targetBody} and earned ${stars} Star${stars > 1 ? 's' : ''} (${score} pts).`
    : firstFail
      ? firstFail.detail
      : 'Dry-run failed. Review your probe telemetry and try again!';

  return { checks, passed, stars, score, summaryMessage };
}
