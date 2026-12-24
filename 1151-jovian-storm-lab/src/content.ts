import type { ExplanationContent, MissionScenario, TutorialStep, VocabEntry } from './types';

export const VOCABULARY: Record<string, VocabEntry> = {
  coriolis: {
    id: 'coriolis',
    term: 'Coriolis Effect',
    definition:
      'Because Jupiter spins super fast (one full day takes under 10 hours!), moving winds get deflected sideways. This stretches clouds into crisp horizontal jet streams and locks polar storms into geometric patterns.',
    fact: 'Real Jupiter Fact: Jupiter is the fastest-spinning planet in our solar system, rotating at over 45,000 km/h at its equator!'
  },
  anticyclone: {
    id: 'anticyclone',
    term: 'Anticyclone',
    definition:
      'A giant high-pressure storm that spins outward and counterclockwise in Jupiter\'s southern hemisphere. The Great Red Spot is the largest anticyclone in our solar system!',
    fact: 'Real Jupiter Fact: The Great Red Spot is wider than planet Earth and has been raging for at least 350 years.'
  },
  jet_stream: {
    id: 'jet_stream',
    term: 'Jet Stream',
    definition:
      'Fast rivers of wind blowing horizontally around a planet. On Jupiter, bright cream "Zones" blow eastward while darker rust "Belts" blow westward, trapping storms between them like gears.',
    fact: 'Real Jupiter Fact: NASA\'s Juno spacecraft discovered Jupiter\'s jet streams plunge roughly 3,000 kilometers deep into the planet!'
  },
  upwelling: {
    id: 'upwelling',
    term: 'Internal Heat Upwelling',
    definition:
      'Warm gas rising from deep inside Jupiter toward the cold cloud tops. Jupiter radiates more heat from its interior than it gets from the Sun, powering storms and convection.',
    fact: 'Real Jupiter Fact: Deep interior heat drives giant ammonia thunderstorms and keeps vortices spinning without any solid ground below.'
  },
  ammonia_clouds: {
    id: 'ammonia_clouds',
    term: 'Ammonia Clouds',
    definition:
      'The chilly, colorful upper cloud deck of Jupiter made of frozen ammonia crystals. Changing cloud altitude shifts atmospheric pressure, creating waves that can squeeze or compress storms.',
    fact: 'Real Jupiter Fact: Sunlight reacts with rising ammonia and trace chemicals to paint Jupiter\'s cream, ochre, and rust colors.'
  },
  polar_polygon: {
    id: 'polar_polygon',
    term: 'Polar Cyclone Polygon',
    definition:
      'A geometric ring of storms spinning in lockstep around a planet\'s pole. At Jupiter\'s North Pole, eight cyclones form a remarkably stable octagon around one central cyclone!',
    fact: 'Real Jupiter Fact: NASA\'s Juno probe first photographed this giant polar octagon in 2017—and the South Pole has a pentagon of five cyclones!'
  },
  pressure_rebound: {
    id: 'pressure_rebound',
    term: 'Pressure Rebound',
    definition:
      'A sudden atmospheric compression wave caused by rapidly shifting cloud-deck altitude. Meteorologists can use this pressure wave to squeeze split twin vortexes back into one storm.',
    fact: 'Real Jupiter Fact: Watch out! Over-compressing a storm with too much pressure can shrink it into a dormant eye.'
  },
  vortex_collapse: {
    id: 'vortex_collapse',
    term: 'Vortex Collapse',
    definition:
      'When a storm is squeezed too hard by high pressure or starved of rising heat, its swirling winds stall and shrink into a small dormant eye until deep heat upwelling restarts it.',
    fact: 'Real Jupiter Fact: Astronomers have watched the Great Red Spot slowly shrink over the past century, making its energy balance a hot research mystery.'
  }
};

export const EXPLANATIONS: Record<ExplanationContent['id'], ExplanationContent> = {
  polar_octagon: {
    id: 'polar_octagon',
    tag: 'NEW VIEW UNLOCKED • JUNO POLAR FLYBY',
    title: 'Jupiter\'s Polar Cyclone Octagon',
    body: 'Welcome to Jupiter\'s North Pole! Unlike Earth\'s polar vortex, Jupiter hosts a geometric octagon of eight Earth-sized cyclones spinning in lockstep around one central cyclone.',
    actionTip: 'How to stabilize it: Keep Coriolis Spin in the green zone (42–68%). If spin drops too low, the octagon drifts apart!',
    fact: 'Real Science: NASA\'s Juno spacecraft uses infrared cameras (JIRAM) to peer through the polar twilight and track how these eight cyclones repel each other into a crisp polygon.'
  },
  thermal_surge: {
    id: 'thermal_surge',
    tag: 'WEATHER EVENT • THERMAL SURGE',
    title: 'Great Red Spot Split into Twin Vortexes!',
    body: 'A sudden surge of deep internal heat just rippled through the South Equatorial Belt, shearing the Great Red Spot into two separate swirling vortexes!',
    actionTip: 'How to merge them: Rapidly slide the Ammonia Altitude control up or down to trigger a Pressure Rebound wave that squeezes the twins back together!',
    fact: 'Real Science: Giant anticyclones on gas giants can absorb smaller storms—or shed flaking vortices—when deep thermal waves disturb their surrounding jet streams.'
  },
  vortex_collapse: {
    id: 'vortex_collapse',
    tag: 'WEATHER EVENT • VORTEX COLLAPSE',
    title: 'Storm Collapsed into a Dormant Eye!',
    body: 'Excess pressure or low internal heat choked the Great Red Spot\'s wind circulation, shrinking it into a quiet, pale dormant eye.',
    actionTip: 'How to restart it: Press the ⚡ Thermal Re-ignition button to send a deep convective heat pulse up from Jupiter\'s interior, and keep Heat Upwelling balanced!',
    fact: 'Real Science: Without rising warm gas (convection) to replace energy lost to friction and turbulence, even a planet-sized storm slowly winds down.'
  }
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome, Gas-Giant Meteorologist!',
    body: 'You are observing Jupiter\'s swirling atmosphere. Bright cream Zones blow east while rust Belts blow west, trapping the Great Red Spot anticyclone between them.',
    taskText: 'Goal: Learn the 3 atmospheric controls to keep Jupiter\'s weather balanced.',
    isComplete: () => true
  },
  {
    id: 'coriolis',
    title: '1. Tune Coriolis Spin',
    body: 'Jupiter spins once every ~10 hours! Coriolis Spin creates the counter-flowing jet streams. Too low blurs the bands; too high creates wild shear.',
    taskText: 'Try moving the Coriolis Spin slider into the green zone (42–68%).',
    highlightControl: 'coriolis',
    isComplete: (ctx) => ctx.coriolisMoved && ctx.params.coriolis >= 42 && ctx.params.coriolis <= 68
  },
  {
    id: 'heat',
    title: '2. Balance Heat Upwelling',
    body: 'Warm gas rising from deep inside Jupiter fuels the Great Red Spot. Too little starves the storm; too much triggers chaotic Thermal Surges.',
    taskText: 'Adjust Heat Upwelling into the green zone (42–68%).',
    highlightControl: 'heat',
    isComplete: (ctx) => ctx.heatMoved && ctx.params.heatUpwelling >= 42 && ctx.params.heatUpwelling <= 68
  },
  {
    id: 'altitude',
    title: '3. Ammonia-Cloud Altitude',
    body: 'This controls the height and pressure of Jupiter\'s frozen ammonia cloud deck. Rapidly shifting it triggers a Pressure Rebound wave (great for squeezing split storms together!).',
    taskText: 'Move Ammonia Altitude into the green zone (38–66%).',
    highlightControl: 'altitude',
    isComplete: (ctx) => ctx.altitudeMoved && ctx.params.cloudAltitude >= 38 && ctx.params.cloudAltitude <= 66
  },
  {
    id: 'polar',
    title: '4. Inspect the Polar Octagon',
    body: 'Jupiter\'s North Pole has a geometric octagon of 8 cyclones spinning in lockstep! Use the View Switcher at the top to inspect both views anytime.',
    taskText: 'Click "Polar Octagon" in the top View Switcher.',
    highlightControl: 'view',
    isComplete: (ctx) => ctx.polarVisited
  },
  {
    id: 'ready',
    title: 'Ready for Mission 1!',
    body: 'Tap any "?" badge anytime for K–12 vocabulary definitions. Watch the top View Switcher for red "!" alerts if weather shifts in the other view.',
    taskText: 'Click "Start Mission 1" to begin your planetary weather research!',
    isComplete: () => true
  }
];

export const MISSIONS: MissionScenario[] = [
  {
    id: 1,
    title: 'Jet-Stream Calibration',
    shortDesc: 'Keep Stability ≥ 75% for 10s',
    targetStability: 75,
    holdDuration: 10,
    enableRandomEvents: false,
    completeBody: 'Outstanding calibration! Your balanced Coriolis spin and heat upwelling locked Jupiter\'s alternating cream zones and rust belts into smooth counter-flowing jet streams.',
    completeFact: 'Juno Mission Note: Counter-flowing jet streams act like planetary conveyor belts, keeping the Great Red Spot trapped at 22° South latitude.'
  },
  {
    id: 2,
    title: 'Polar Lockstep',
    shortDesc: 'Inspect Polar View & hold Stability ≥ 78% for 12s',
    targetStability: 78,
    holdDuration: 12,
    requirePolarVisit: true,
    enableRandomEvents: false,
    completeBody: 'Beautiful geometric symmetry! All eight circumpolar cyclones are rotating in steady octagonal lockstep around Jupiter\'s North Pole.',
    completeFact: 'Juno Mission Note: The 8 polar cyclones stay spaced apart because each cyclone\'s outer wind ring pushes gently against its neighbors.'
  },
  {
    id: 3,
    title: 'Thermal Surge Recovery',
    shortDesc: 'Merge split twins with Pressure Rebound, hold ≥ 75% (12s)',
    targetStability: 75,
    holdDuration: 12,
    scriptedSurgeAt: 2.2,
    enableRandomEvents: false,
    completeBody: 'Incredible meteorological reflex! Your rapid Ammonia-Cloud Altitude shift generated a Pressure Rebound wave that squeezed the twin vortexes back into one unified Great Red Spot.',
    completeFact: 'Juno Mission Note: Pressure waves (Rossby and gravity waves) travel across Jupiter\'s cloud decks and reshape storms in real time.'
  },
  {
    id: 4,
    title: 'Dormant Eye Re-ignition',
    shortDesc: 'Use Thermal Re-ignition on collapsed eye, hold ≥ 78% (14s)',
    targetStability: 78,
    holdDuration: 14,
    scriptedCollapseAt: 2.2,
    enableRandomEvents: false,
    completeBody: 'Storm restored! Your deep convective heat pulse reignited the dormant eye\'s anticyclonic rotation, bringing the Great Red Spot back to full strength.',
    completeFact: 'Juno Mission Note: Microwave radiometers aboard Juno look hundreds of kilometers beneath the clouds to measure the deep heat roots of the Great Red Spot.'
  },
  {
    id: 5,
    title: 'Master Jovian Meteorologist',
    shortDesc: 'Handle dynamic weather across both views — hold ≥ 80% (18s)',
    targetStability: 80,
    holdDuration: 18,
    scriptedSurgeAt: 4.5,
    enableRandomEvents: true,
    completeBody: 'Congratulations, Chief Jovian Meteorologist! You mastered counter-flowing jet streams, polar cyclone polygons, pressure rebounds, and thermal re-ignition. Feel free to keep experimenting in Open Lab mode!',
    completeFact: 'Keep Exploring: Every technique you used—balancing rotation, convection, and cloud-deck pressure—is part of real planetary atmospheric modeling!'
  }
];
