import { ConceptId, EducationConcept, MissionPhase, TutorialStep, VolcanoNode } from '../types';

export const EDUCATION_CONCEPTS: Record<ConceptId, EducationConcept> = {
  laplace_resonance: {
    id: 'laplace_resonance',
    category: 'Orbital Mechanics',
    title: '1:2:4 Laplace Orbital Resonance',
    summary:
      'Every time Ganymede orbits Jupiter once, Europa orbits twice, and Io orbits four times. Because they line up in the same spots again and again, Europa and Ganymede give Io rhythmic gravitational tugs—just like pushing a friend on a swing at the exact right moment!',
    realWorldScience:
      'Without Europa and Ganymede pulling on it, Io’s orbit would become a smooth circle and its volcanoes would eventually freeze solid. The 1:2:4 resonance keeps Io’s orbit slightly oval (eccentric).',
  },
  tidal_flexing: {
    id: 'tidal_flexing',
    category: 'Planetary Geophysics',
    title: 'Tidal Flexing: 100-Meter Rock Tides',
    summary:
      'Because Io’s orbit is oval, Jupiter’s colossal gravity pulls harder when Io swings closer and relaxes when Io swings farther away. This squeezes and stretches Io like warm clay, bending its solid rock crust up and down by up to 100 meters every 42 hours!',
    realWorldScience:
      'That constant bending creates enormous friction deep underground—a process called tidal heating—generating ~100 terawatts of power, enough to melt rock into a global magma ocean.',
  },
  volcanic_plumes: {
    id: 'volcanic_plumes',
    category: 'Volcanology',
    title: '400 Sulfur Volcanoes & Umbrella Plumes',
    summary:
      'Io is the most volcanically active world in our Solar System, with over 400 active volcanoes! Because Io has almost no atmosphere and weak gravity, eruptions blast sulfur gas and frost up to 300 km into space before raining back down in giant umbrella-shaped arcs.',
    realWorldScience:
      'Sulfur compounds paint Io’s surface in vivid yellows, oranges, reds, and black basaltic lava flows. Volcanoes like Pele, Tvashtar, and Loki Patera are monitored by real planetary scientists.',
  },
  plasma_torus: {
    id: 'plasma_torus',
    category: 'Space Weather',
    title: 'Io’s Plasma Torus & Jupiter’s Auroras',
    summary:
      'Every second, Io’s volcanoes leak about 1 ton of sulfur and oxygen gas into space. Jupiter’s fast-spinning magnetic field strips electrons from this gas, turning it into a glowing donut-shaped ring called the Io Plasma Torus!',
    realWorldScience:
      'An invisible electric highway (the Io Flux Tube) carries millions of amps of current from the plasma torus straight into Jupiter’s poles, powering permanent, blazing auroras bigger than Earth.',
  },
  crustal_fissure: {
    id: 'crustal_fissure',
    category: 'Hazard Response',
    title: 'Crustal Fissure Event',
    summary:
      'Extreme tidal flexing can crack Io’s rocky crust open, releasing sudden magma vents and seismic shockwaves. Geophysicists deploy pressure-relief telemetry protocols to stabilize monitoring stations.',
    realWorldScience:
      'Real lava curtains on Io can stretch for tens of kilometers along tectonic fractures, glowing brighter than any volcano on Earth in infrared telescope images.',
  },
  radiation_surge: {
    id: 'radiation_surge',
    category: 'Hardware Protection',
    title: 'Jovian Radiation Surge',
    summary:
      'Jupiter’s magnetic field traps high-energy charged particles around Io’s orbit. During a radiation surge, you must reroute probe power to electromagnetic shields so delicate electronics do not fry!',
    realWorldScience:
      'NASA’s Galileo and Juno spacecraft had to carry thick titanium radiation vaults just to survive brief flybys near Io’s intense radiation belts.',
  },
  signal_reboot: {
    id: 'signal_reboot',
    category: 'Deep-Space Comms',
    title: 'Plasma Torus Signal Reboot',
    summary:
      'Dense clouds of charged sulfur ions in the plasma torus scramble radio waves. Tune the frequency slider into the clear lock band to re-establish your satellite telemetry link.',
    realWorldScience:
      'Deep-space engineers use the Deep Space Network (DSN) to track frequency shifts and cut through planetary plasma interference over 600 million km away.',
  },
  resonance_shift: {
    id: 'resonance_shift',
    category: 'Orbital Dynamics',
    title: 'Resonance Shift Perturbation',
    summary:
      'A strong three-moon conjunction has nudged Io’s orbital parameters out of calibration! Re-tune your Eccentricity and Resonance Pull sliders back into the highlighted green target band.',
    realWorldScience:
      'Over millions of years, Io, Europa, and Ganymede exchange tiny amounts of orbital energy, causing Io’s tidal heating to wax and wane in rhythmic cycles.',
  },
  plume_surge: {
    id: 'plume_surge',
    category: 'Emergency Operations',
    title: 'Mega-Plume Surge (>300 km)',
    summary:
      'A giant caldera eruption has doubled plume height, hurling volcanic debris high into orbital lanes! Trigger an immediate Plume Evacuation Alert to move survey drones out of the blast umbrella.',
    realWorldScience:
      'In 2007, the New Horizons spacecraft photographed a 330-kilometer-tall umbrella plume erupting from Io’s Tvashtar volcano—more than 35 times taller than Mount Everest!',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    stepLabel: 'Step 1 of 4 • Mission Briefing',
    title: 'Welcome to the Io Observatory!',
    instruction:
      'You are a tidal-volcanism geophysicist monitoring Jupiter’s moon Io. Watch Io, Europa, and Ganymede orbit in a 1:2:4 Laplace resonance—notice the golden gravity beams whenever they align!',
    hint: 'Click "Next" to begin tuning Io’s orbit.',
  },
  {
    id: 'tune_orbit',
    stepLabel: 'Step 2 of 4 • Tidal Heating',
    title: 'Tune Eccentricity & Resonance',
    instruction:
      'Drag the Orbital Eccentricity and Laplace Resonance sliders at the bottom into the green target bands. This kneads Io’s rocky crust up to ~90–100 meters and powers its 400 sulfur volcanoes!',
    hint: 'Adjust both sliders into the green zone (or click Next when ready).',
    checkComplete: (s) => s.inOptimalZone,
  },
  {
    id: 'inspect_crust',
    stepLabel: 'Step 3 of 4 • Crustal Flexing & Plumes',
    title: 'Inspect Io’s Flexing Crust',
    instruction:
      'Tap "Io Crust" or "Split" in the top bar to watch Io’s solid rock surface flex up and down over a glowing magma ocean while umbrella-shaped sulfur plumes shoot 300 km into space!',
    hint: 'Switch to Io Crust or Split view to complete this step.',
    checkComplete: (s) => s.viewMode === 'surface' || s.viewMode === 'split',
  },
  {
    id: 'ready',
    stepLabel: 'Step 4 of 4 • Live Monitoring',
    title: 'Protect the Probe & Gather Data',
    instruction:
      'Keep Io in the optimal tidal zone to collect Research Data up to 100%. Respond quickly to volcanic fissures, radiation surges, signal reboots, resonance shifts, and plume surges!',
    hint: 'Click "Begin Research" to start full operations.',
  },
];

export const MISSION_PHASES: MissionPhase[] = [
  {
    index: 0,
    name: 'Phase 1: Resonance Calibration',
    threshold: 0,
    toolUnlocked: 'Orbital Resonance Tuner',
    objectiveText: 'Keep Eccentricity & Resonance Pull in the green band to power Io’s 100m rock tides.',
    conceptToTrigger: 'laplace_resonance',
  },
  {
    index: 1,
    name: 'Phase 2: Plume Telemetry',
    threshold: 20,
    toolUnlocked: 'Crustal Flex & Plume Spectrometer',
    objectiveText: 'Monitor 400 active sulfur volcanoes and vent any sudden Crustal Fissures.',
    conceptToTrigger: 'volcanic_plumes',
  },
  {
    index: 2,
    name: 'Phase 3: Plasma Torus Mapping',
    threshold: 45,
    toolUnlocked: 'Shield Router & Frequency Tuner',
    objectiveText: 'Trace Io’s glowing Plasma Torus feeding Jupiter’s auroras while weathering radiation.',
    conceptToTrigger: 'plasma_torus',
  },
  {
    index: 3,
    name: 'Phase 4: Crisis Operations',
    threshold: 70,
    toolUnlocked: 'Orbital Evacuation Beacon',
    objectiveText: 'Stabilize Resonance Shifts and Mega-Plume Surges to protect your research probe.',
  },
  {
    index: 4,
    name: 'Phase 5: Final Certification',
    threshold: 90,
    toolUnlocked: 'Deep-Space Data Uplink',
    objectiveText: 'Reach 100% Research Data to earn Master Geophysicist Certification!',
  },
];

export function createInitialVolcanoes(): VolcanoNode[] {
  return [
    {
      id: 'loki',
      name: 'Loki Patera',
      angleRad: -0.55,
      radiusFrac: 0.62,
      baseActivity: 1.15,
      plumeHeightKm: 180,
      surging: false,
      evacuated: false,
    },
    {
      id: 'pele',
      name: 'Pele',
      angleRad: 0.72,
      radiusFrac: 0.74,
      baseActivity: 1.25,
      plumeHeightKm: 240,
      surging: false,
      evacuated: false,
    },
    {
      id: 'tvashtar',
      name: 'Tvashtar',
      angleRad: -1.95,
      radiusFrac: 0.78,
      baseActivity: 1.2,
      plumeHeightKm: 260,
      surging: false,
      evacuated: false,
    },
    {
      id: 'prometheus',
      name: 'Prometheus',
      angleRad: 2.35,
      radiusFrac: 0.68,
      baseActivity: 0.95,
      plumeHeightKm: 150,
      surging: false,
      evacuated: false,
    },
    {
      id: 'pillan',
      name: 'Pillan Patera',
      angleRad: 1.48,
      radiusFrac: 0.56,
      baseActivity: 1.05,
      plumeHeightKm: 170,
      surging: false,
      evacuated: false,
    },
  ];
}
