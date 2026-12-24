import type {
  CruiseEventCard,
  EducationalConcept,
  LaunchWindowOption,
  ManeuverPuzzle,
} from '../types';

export const LAUNCH_WINDOWS: LaunchWindowOption[] = [
  {
    id: '2031-optimal',
    year: 2031,
    name: '2031 Jupiter Slingshot',
    tag: 'RECOMMENDED',
    travelYears: 12.6,
    deltaVCost: 380,
    startingRtgWatts: 420,
    earthAngleDeg: -145,
    jupiterAngleDeg: -38,
    uranusAngleDeg: 32,
    recommended: true,
    summary: 'Prime planetary alignment! Jupiter gives a huge free speed boost, saving fuel for Miranda & Ariel.',
  },
  {
    id: '2032-fast',
    year: 2032,
    name: '2032 Fast-Transfer',
    tag: 'HIGH FUEL',
    travelYears: 11.8,
    deltaVCost: 610,
    startingRtgWatts: 420,
    earthAngleDeg: -125,
    jupiterAngleDeg: -12,
    uranusAngleDeg: 40,
    recommended: false,
    summary: 'Arrives 10 months sooner with fresher RTG power, but spends much more Delta-v rocket fuel at launch.',
  },
  {
    id: '2033-backup',
    year: 2033,
    name: '2033 Extended Assist',
    tag: 'LONG CRUISE',
    travelYears: 13.6,
    deltaVCost: 490,
    startingRtgWatts: 410,
    earthAngleDeg: -108,
    jupiterAngleDeg: 14,
    uranusAngleDeg: 48,
    recommended: false,
    summary: 'Backup alignment with a longer 13.6-year cruise—requires careful RTG power savings along the way.',
  },
];

export const EDUCATIONAL_CONCEPTS: Record<string, EducationalConcept> = {
  principal_investigator: {
    id: 'principal_investigator',
    term: 'Principal Investigator (PI)',
    tag: 'MISSION ROLE',
    title: 'Welcome, Principal Investigator!',
    plainExplanation:
      'You are the lead scientist and mission director of humanity\'s first dedicated Uranus Orbiter & Probe. Only Voyager 2 ever flew briefly past Uranus in 1986—now it is your job to guide our flagship across 13 years of deep space!',
    realWorldNote:
      'In the 2023–2032 Planetary Science Decadal Survey, NASA and scientists ranked a Uranus Orbiter & Probe as the #1 highest-priority flagship mission for the 2030s.',
  },
  launch_window: {
    id: 'launch_window',
    term: 'Launch Window',
    tag: 'ORBITAL TIMING',
    title: 'Why Does a Launch Window Matter?',
    plainExplanation:
      'Planets are always moving around the Sun like runners on different tracks. A Launch Window is the exact time when Earth, Jupiter, and Uranus line up so our spacecraft can hitch a ride using far less rocket fuel.',
    realWorldNote:
      'In the early 2030s (especially 2031–2032), Jupiter sits in the perfect spot to slingshot a heavy Uranus flagship without needing a giant extra rocket stage.',
  },
  rtg_power: {
    id: 'rtg_power',
    term: 'RTG Power Budget',
    tag: 'SPACECRAFT POWER',
    title: 'How Does an RTG Power the Ship?',
    plainExplanation:
      'Uranus is 19 times farther from the Sun than Earth, where sunlight is nearly 400 times dimmer—so solar panels will not work! An RTG (Radioisotope Thermoelectric Generator) is a safe nuclear battery that turns gentle heat into steady electricity, slowly fading over 13 years.',
    realWorldNote:
      'Real outer-planet missions like Voyager 2, Cassini, and New Horizons all relied on Plutonium-238 RTGs paired with rechargeable batteries for peak power bursts.',
  },
  delta_v: {
    id: 'delta_v',
    term: 'Delta-v (Velocity Change)',
    tag: 'ROCKET FUEL',
    title: 'What is Delta-v?',
    plainExplanation:
      'In space there is no air to slow you down, so we measure rocket fuel as Delta-v ("change in speed" in meters per second). Every turn, brake, or orbit change spends Delta-v from your tank.',
    realWorldNote:
      'Mission planners budget every single meter per second of Delta-v years before launch so the orbiter still has enough fuel to tour Uranus\'s moons after arrival.',
  },
  gravity_assist: {
    id: 'gravity_assist',
    term: 'Gravity Assist (Slingshot)',
    tag: 'ORBITAL PHYSICS',
    title: 'How Does a Jupiter Slingshot Work?',
    plainExplanation:
      'When our spacecraft swings right behind giant planet Jupiter, Jupiter\'s huge gravity pulls the ship forward—like a skateboarder grabbing the back of a moving bus for a free speed boost! This cuts years off the trip without burning extra fuel.',
    realWorldNote:
      'Jupiter\'s gravity assist is what makes a 12-to-13-year trip to Uranus possible for a large flagship orbiter carrying both science instruments and an entry probe.',
  },
  cruise_events: {
    id: 'cruise_events',
    term: 'Deep-Space Cruise Ops',
    tag: 'SYSTEMS ENGINEERING',
    title: 'Handling Unexpected Cruise Events',
    plainExplanation:
      'Even in quiet deep space, solar storms, freezing temperatures, and tiny dust grains can stress spacecraft hardware. When an alert card pops up, pick a smart fix to protect your battery, RTG power, and instruments.',
    realWorldNote:
      'Because radio signals take up to 2.7 hours to reach Uranus, real flight teams design smart power-saving fixes and automated safing routines.',
  },
  atmospheric_probe: {
    id: 'atmospheric_probe',
    term: 'Atmospheric Entry Probe',
    tag: 'URANUS SCIENCE',
    title: 'Dropping a Probe Into Uranus\'s Clouds!',
    plainExplanation:
      'An atmospheric probe is a tough, cone-shaped mini-spacecraft with a heat shield. It plunges straight into Uranus\'s freezing blue-cyan clouds to measure temperature, methane gas, and 900 km/h supersonic winds before pressure crushes it.',
    realWorldNote:
      'Scientists have never directly sampled an ice giant\'s atmosphere! Measuring Uranus\'s helium, methane, and noble gases reveals how our entire solar system formed.',
  },
  relay_timing: {
    id: 'relay_timing',
    term: 'Probe Relay Timing',
    tag: 'COMMUNICATIONS',
    title: 'Catching the Probe\'s Radio Signal',
    plainExplanation:
      'The tiny entry probe does not have a big enough dish to radio Earth directly. Instead, it beams its discoveries upward to our Flagship Orbiter—so the orbiter MUST fly overhead in the cyan relay cone while the probe descends!',
    realWorldNote:
      'This exact relay choreography was used by Cassini & Huygens at Titan and Galileo at Jupiter—timing it right maximizes every precious gigabit of atmospheric data.',
  },
  icy_moons: {
    id: 'icy_moons',
    term: 'Icy Moon Tour (Miranda & Ariel)',
    tag: 'MOON CHOREOGRAPHY',
    title: 'Touring Miranda & Ariel',
    plainExplanation:
      'Uranus has 28 moons, and Miranda and Ariel are two of the most exciting! Miranda has Verona Rupes—the tallest cliff in the solar system (20 km high)—while Ariel has smooth young icy canyons that hint at a hidden underground ocean.',
    realWorldNote:
      'By carefully choosing flyby altitude and instrument power, the flagship\'s magnetometer can detect electric currents from salty oceans hidden beneath the ice!',
  },
};

export const CRUISE_EVENT_CARDS: CruiseEventCard[] = [
  {
    id: 'solar_storm',
    leg: 'jupiter',
    triggerProgress: 0.34,
    title: 'Solar Particle Storm Ahead',
    description:
      'A burst of high-energy particles from the Sun is sweeping across the inner cruise path. How should Flight Control protect the flagship?',
    options: [
      {
        id: 'safe_shield',
        label: 'Point High-Gain Dish Sunward (Shield Mode)',
        description: 'Uses the big antenna as a shield and pauses science sensors temporarily.',
        badges: [
          { text: '-12% Battery', tone: 'neg' },
          { text: '+100% Safety', tone: 'pos' },
        ],
        effect: { battery: -12, health: 4, score: 80 },
        outcomeToast: 'Dish shielded electronics cleanly from the solar storm!',
      },
      {
        id: 'sample_storm',
        label: 'Keep Magnetometer On & Sample Storm',
        description: 'Collects rare heliophysics telemetry, but stresses onboard power buses.',
        badges: [
          { text: '+35 Gb Telemetry', tone: 'gold' },
          { text: '-18% Battery', tone: 'neg' },
          { text: '-6% Health', tone: 'neg' },
        ],
        effect: { telemetry: 35, battery: -18, health: -6, score: 130 },
        outcomeToast: 'Captured bonus solar-wind telemetry (+35 Gb)!',
      },
      {
        id: 'thruster_dodge',
        label: 'Trim Attitude with Thrusters',
        description: 'Spends a tiny burst of Delta-v fuel to save battery power.',
        badges: [
          { text: '-35 m/s Delta-v', tone: 'neg' },
          { text: '+8% Battery', tone: 'pos' },
        ],
        effect: { deltaV: -35, battery: 8, score: 70 },
        outcomeToast: 'Attitude trimmed using thrusters—battery preserved!',
      },
    ],
  },
  {
    id: 'reaction_wheel',
    leg: 'jupiter',
    triggerProgress: 0.72,
    title: 'Reaction Wheel Friction Spike',
    description:
      'Spinning flywheels keep the spacecraft pointed accurately without burning fuel, and Wheel #2 is running cold and stiff.',
    options: [
      {
        id: 'warm_bearing',
        label: 'Pulse Bearing Heater',
        description: 'Warms the lubricant back to optimal temperature using battery reserves.',
        badges: [
          { text: '-14% Battery', tone: 'neg' },
          { text: '+6% Health', tone: 'pos' },
        ],
        effect: { battery: -14, health: 6, score: 90 },
        outcomeToast: 'Wheel #2 warmed smoothly—pointing precision restored!',
      },
      {
        id: 'desaturate',
        label: 'Unload Momentum with RCS Thrusters',
        description: 'Uses a small rocket puff to relieve torque and recharge batteries.',
        badges: [
          { text: '-45 m/s Delta-v', tone: 'neg' },
          { text: '+10% Battery', tone: 'pos' },
        ],
        effect: { deltaV: -45, battery: 10, score: 85 },
        outcomeToast: 'Momentum unloaded cleanly via RCS thrusters!',
      },
    ],
  },
  {
    id: 'rtg_shunt',
    leg: 'uranus',
    triggerProgress: 0.30,
    title: 'Deep-Space Chill: RTG Heat Shunt',
    description:
      'Out past Saturn, space is -220°C! Your RTG power has naturally faded a bit, and fuel lines need extra warmth.',
    options: [
      {
        id: 'route_waste_heat',
        label: 'Reroute RTG Waste Heat Louvers',
        description: 'Clever engineering! Directs warm RTG radiator heat to the propellant tank.',
        badges: [
          { text: '+14 W RTG Efficiency', tone: 'pos' },
          { text: '-8% Battery', tone: 'neg' },
        ],
        effect: { rtgBonus: 14, battery: -8, score: 120 },
        outcomeToast: 'Waste-heat louvers boosted usable RTG budget (+14 W)!',
      },
      {
        id: 'hibernate_science',
        label: 'Enter Science Hibernation',
        description: 'Sleeps non-essential instruments to top off your batteries for Uranus.',
        badges: [
          { text: '+22% Battery', tone: 'pos' },
          { text: '+15 Gb Housekeep', tone: 'gold' },
        ],
        effect: { battery: 22, telemetry: 15, score: 95 },
        outcomeToast: 'Hibernation mode recharged batteries to healthy margins!',
      },
    ],
  },
  {
    id: 'dsn_link',
    leg: 'uranus',
    triggerProgress: 0.68,
    title: 'Deep Space Network Optical Link',
    description:
      'Earth\'s giant 70-meter Deep Space Network antennas just locked onto your flagship for a rare high-speed calibration pass.',
    options: [
      {
        id: 'optical_cal',
        label: 'Run Laser Telemetry Calibration',
        description: 'Spends battery power now to permanently boost science data collection.',
        badges: [
          { text: '+55 Gb Telemetry', tone: 'gold' },
          { text: '-15% Battery', tone: 'neg' },
        ],
        effect: { telemetry: 55, battery: -15, score: 150 },
        outcomeToast: 'Optical link calibrated! +55 Gb outer-system telemetry logged.',
      },
      {
        id: 'nav_fix',
        label: 'Precision Optical Navigation Fix',
        description: 'Uses distant stars + Uranus to trim your approach and save arrival fuel.',
        badges: [
          { text: '+85 m/s Delta-v Saved', tone: 'pos' },
          { text: '+20 Gb Telemetry', tone: 'gold' },
        ],
        effect: { deltaV: 85, telemetry: 20, score: 140 },
        outcomeToast: 'Pinpoint navigation fix saved +85 m/s of arrival Delta-v!',
      },
    ],
  },
];

export const MANEUVER_PUZZLES: ManeuverPuzzle[] = [
  {
    id: 'puzzle_hohmann',
    index: 0,
    title: 'Puzzle 1: Earth-to-Jupiter Transfer',
    view: 'solar',
    goalText: 'Adjust Launch Angle and Delta-v Thrust so the cyan orbital arc intercepts Jupiter\'s golden capture ring!',
    hintText: 'Follow the glowing gold flight arrows: aim slightly ahead of Jupiter (~32° lead) with balanced thrust (~410 m/s).',
    paramALabel: 'Launch Lead Angle',
    paramAMin: 0,
    paramAMax: 70,
    paramADefault: 12,
    paramAUnit: '°',
    paramBLabel: 'Transfer Delta-v',
    paramBMin: 250,
    paramBMax: 600,
    paramBDefault: 310,
    paramBUnit: ' m/s',
    targetA: 34,
    targetB: 415,
    tolA: 9,
    tolB: 50,
    successNote: 'Bullseye! By aiming where Jupiter WILL be (not where it is today), your Hohmann transfer saves massive rocket fuel.',
  },
  {
    id: 'puzzle_slingshot',
    index: 1,
    title: 'Puzzle 2: Jupiter Gravity Assist',
    view: 'solar',
    goalText: 'Tune your Flyby Corridor and Trim Burn so Jupiter\'s gravity bends your path directly into Uranus\'s arrival gate!',
    hintText: 'Pass close behind Jupiter (~22% corridor) with a light trim burn (~120 m/s) to sling straight toward Uranus.',
    paramALabel: 'Flyby Corridor Depth',
    paramAMin: 5,
    paramAMax: 60,
    paramADefault: 45,
    paramAUnit: '%',
    paramBLabel: 'Periapsis Trim Burn',
    paramBMin: 40,
    paramBMax: 240,
    paramBDefault: 200,
    paramBUnit: ' m/s',
    targetA: 22,
    targetB: 120,
    tolA: 9,
    tolB: 38,
    successNote: 'Perfect Gravity Assist! Jupiter\'s orbital speed whipped the flagship outward toward Uranus almost for free.',
  },
  {
    id: 'puzzle_relay',
    index: 2,
    title: 'Puzzle 3: Uranus Probe Relay Timing',
    view: 'uranus',
    goalText: 'Time the Probe Release Lead and Orbiter Speed so the Flagship stays inside the cyan relay cone during cloud descent!',
    hintText: 'Release the probe ~28° ahead of periapsis and match orbiter speed (~65%) so the radio beam stays locked.',
    paramALabel: 'Probe Release Lead',
    paramAMin: 5,
    paramAMax: 60,
    paramADefault: 48,
    paramAUnit: '°',
    paramBLabel: 'Orbiter Relay Speed',
    paramBMin: 20,
    paramBMax: 100,
    paramBDefault: 35,
    paramBUnit: '%',
    targetA: 28,
    targetB: 65,
    tolA: 9,
    tolB: 15,
    successNote: 'Relay Lock Confirmed! Your orbiter hovered overhead just long enough to capture 100% of the probe\'s methane cloud telemetry.',
  },
];

export const ATMOSPHERIC_DATA = {
  temperatureProfile: [
    { altKm: 300, tempK: 110, label: 'Thermosphere' },
    { altKm: 180, tempK: 75, label: 'Stratosphere' },
    { altKm: 90, tempK: 49, label: 'Tropopause (49 K!)' },
    { altKm: 40, tempK: 68, label: 'Methane Cloud Deck' },
    { altKm: 0, tempK: 105, label: 'H2S Ice Clouds' },
    { altKm: -60, tempK: 165, label: 'Deep Pressurized Layer' },
  ],
  composition: [
    { gas: 'Hydrogen (H2)', pct: 82.5, color: '#00e5ff' },
    { gas: 'Helium (He)', pct: 15.2, color: '#f5b841' },
    { gas: 'Methane (CH4)', pct: 2.3, color: '#34d399' },
  ],
  windSpeeds: [
    { depthBar: '0.5 bar', kmh: 410 },
    { depthBar: '1.5 bar', kmh: 620 },
    { depthBar: '4.0 bar', kmh: 880 },
    { depthBar: '8.0 bar', kmh: 740 },
  ],
};
