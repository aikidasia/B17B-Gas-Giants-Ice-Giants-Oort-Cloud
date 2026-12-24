import type { ConceptCard, MissionConfig } from '../types';

export const MIRANDA_GRAVITY_MS2 = 0.079; // Real surface gravity of Miranda (~0.079 m/s^2, ~1/124th of Earth's!)
export const CLIFF_HEIGHT_KM = 20.0; // Verona Rupes height ~20 km
export const TIME_SCALE = 24; // 1 real second = 24 simulated Miranda seconds (~30s real = ~12 min Miranda fall)

export const CONCEPTS: Record<string, ConceptCard> = {
  verona_rupes: {
    id: 'verona_rupes',
    eyebrow: 'New Planetary Feature Discovered',
    title: 'Verona Rupes — The 20-km Ice Cliff',
    termBadge: 'Rupes = Steep Planetary Cliff',
    plainDefinition:
      'Miranda is one of Uranus’s five major moons, only about 470 km wide. Yet it holds Verona Rupes, a sheer wall of water-ice up to 20 kilometers tall—more than twice as deep as the Grand Canyon is deep, and taller than two Mount Everests stacked!',
    realWorldLink:
      'Real planetary geologists use the Latin word "rupes" (meaning cliff) to map giant fault scarps on moons, Mercury, and Mars.',
  },
  low_gravity: {
    id: 'low_gravity',
    eyebrow: 'Physics Concept Unlocked',
    title: 'Ultra-Low Gravity (0.079 m/s²)',
    termBadge: '1/124th of Earth’s Gravity',
    plainDefinition:
      'Because Miranda is so small and made mostly of light water-ice, its gravity pulls very gently—only 0.079 m/s² (compared to 9.8 m/s² on Earth). A pebble dropped off Verona Rupes would drift down in slow motion for almost 12 full minutes!',
    realWorldLink:
      'Notice the 24× Time-Scale badge on your HUD! Real NASA/ESA trajectory engineers use time-compression models to simulate slow outer-solar-system landings.',
  },
  laser_altimeter: {
    id: 'laser_altimeter',
    eyebrow: 'Survey Tool Active',
    title: 'Laser Altimeter (LIDAR)',
    termBadge: 'Measures Height with Light Pulses',
    plainDefinition:
      'Your probe’s Laser Altimeter shoots a harmless beam of light down toward the canyon floor and measures how fast the reflection bounces back. That lets you track exact cliff height in kilometers and scan glowing geological markers!',
    realWorldLink:
      'Spacecraft like NASA’s Lunar Reconnaissance Orbiter (LOLA) and Mars Global Surveyor (MOLA) use laser altimeters to build 3D elevation maps of other worlds.',
  },
  coronae_chevrons: {
    id: 'coronae_chevrons',
    eyebrow: 'Geological Mystery',
    title: 'Coronae & Patchwork Chevrons',
    termBadge: 'Corona = Striped Oval Terrain',
    plainDefinition:
      'Miranda looks like a stitched-together jigsaw puzzle! Its surface has giant grooved oval patches called "coronae" with bright V-shaped chevron stripes right next to ancient cratered plains.',
    realWorldLink:
      'When Voyager 2 flew past Miranda in 1986, scientists were shocked—they expected a boring dead ice ball, not one of the wildest landscapes in the Solar System.',
  },
  tectonic_vs_shatter: {
    id: 'tectonic_vs_shatter',
    eyebrow: 'Competing Science Theories',
    title: 'Tectonic Upwelling vs. Shatter-and-Reassemble',
    termBadge: 'How Scientists Test Hypotheses',
    plainDefinition:
      'Two big ideas tried to explain Miranda’s patchwork face: (1) Shatter-and-Reassemble: giant impacts smashed Miranda apart and the chunks clumped back together randomly. (2) Tectonic Upwelling: tidal stretching warmed Miranda’s icy interior, pushing buoyant ice plumes upward like a slow lava lamp.',
    realWorldLink:
      'In real science, theories evolve as new evidence is analyzed! Today most planetary geologists favor Tectonic Upwelling driven by tidal heating, though ancient impacts still played a role.',
  },
};

export const TUTORIAL_STEPS = [
  {
    eyebrow: 'Field Briefing • Step 1 of 3',
    title: 'Welcome to Miranda, Outer-Moon Geologist!',
    body: 'You are stationed on the icy rim of Verona Rupes, a 20-km cliff on Uranus’s patchwork moon Miranda. Your job is to launch a survey probe down the cliff, measure the drop, and gather clues about how Miranda formed.',
    tip: 'Drag on the launch arc (or use the Angle & Speed sliders) and press LAUNCH PROBE to clear the cliff lip.',
  },
  {
    eyebrow: 'Field Briefing • Step 2 of 3',
    title: 'Slow-Motion Freefall & Ice Shrapnel',
    body: 'Miranda’s gravity is tiny (0.079 m/s²), so your probe falls gracefully in slow motion (shown at 24× mission speed). Watch your glowing cyan speed trail—and steer left/right with micro-thrusters to dodge falling ice shrapnel!',
    tip: 'Use A / D or Left / Right arrows (or tap Left / Right buttons on mobile) to steer safely.',
  },
  {
    eyebrow: 'Field Briefing • Step 3 of 3',
    title: 'Laser Altimeter & Field Journal',
    body: 'Press SPACE (or tap LASER PING) as you pass glowing golden Evidence Beacons embedded in the chevron cliff strata. After reaching the 20-km canyon floor, you will analyze your clues and log the run in your Field Journal!',
    tip: 'Ready to calibrate your survey probe? Let’s begin Mission 1!',
  },
];

export const MISSIONS: MissionConfig[] = [
  {
    id: 1,
    title: 'Verona Rupes Drop Calibration',
    subtitle: 'Measure the 20-km ice face & test low-gravity freefall',
    briefing:
      'Launch the probe clear of the cliff rim, track your slow-motion descent with the Laser Altimeter, dodge falling ice shards, and scan 3 strata beacons along the upper and lower cliff.',
    targetDepthKm: 20.0,
    shrapnelRate: 0.85,
    shrapnelSpeed: 155,
    hasCryoVents: false,
    evidenceNodes: [
      {
        id: 'm1_n1',
        depthKm: 4.5,
        offsetX: 165,
        label: 'Upper Ice Fault Scarp',
        clueText: 'Clean vertical slip planes show the crust stretched and cracked open.',
        favorsTheory: 'upwelling',
      },
      {
        id: 'm1_n2',
        depthKm: 11.2,
        offsetX: 250,
        label: 'Chevron Band Boundary',
        clueText: 'Bright and dark water-ice layers meet at a sharp V-shaped angle.',
        favorsTheory: 'upwelling',
      },
      {
        id: 'm1_n3',
        depthKm: 17.0,
        offsetX: 185,
        label: 'Basal Talus Apron',
        clueText: 'Shattered ice boulders piled at the 20-km cliff base from millennia of rockfalls.',
        favorsTheory: 'shatter',
      },
    ],
    puzzleQuestions: [
      {
        id: 'm1_q1',
        evidenceTitle: 'Clue 1: Stretched Normal Faults',
        observation:
          'Your Laser Altimeter measured a smooth, continuous 20-km vertical fault wall where Miranda’s icy crust pulled apart and dropped down.',
        correctTheory: 'upwelling',
        explanation:
          'Correct! Giant extension faults form when warm buoyant ice rises from below (Tectonic Upwelling), stretching and cracking the outer shell.',
      },
      {
        id: 'm1_q2',
        evidenceTitle: 'Clue 2: Why Did the Drop Take ~12 Minutes?',
        observation:
          'Even from 20 km high, your probe accelerated very slowly because Miranda’s surface gravity is only 0.079 m/s².',
        correctTheory: 'upwelling',
        explanation:
          'Spot on! Low gravity also helps Miranda support such a massive 20-km ice cliff without collapsing under its own weight, while warm internal plumes reshape the surface.',
      },
    ],
  },
  {
    id: 2,
    title: 'Inverness Corona Chevron Survey',
    subtitle: 'Compare Tectonic Upwelling vs. Shatter-and-Reassemble',
    briefing:
      'Descend past Miranda’s iconic V-shaped Chevron strata! Scan 4 geological evidence beacons while weaving through faster cliff-face shrapnel, then classify each clue.',
    targetDepthKm: 20.0,
    shrapnelRate: 1.25,
    shrapnelSpeed: 195,
    hasCryoVents: false,
    evidenceNodes: [
      {
        id: 'm2_n1',
        depthKm: 3.8,
        offsetX: 230,
        label: 'Nested V-Chevron Ridges',
        clueText: 'Parallel concentric ridges curve neatly around an oval center.',
        favorsTheory: 'upwelling',
      },
      {
        id: 'm2_n2',
        depthKm: 8.6,
        offsetX: 150,
        label: 'Jigsaw Terrain Seam',
        clueText: 'Heavily cratered old crust sits abruptly beside smooth young grooves.',
        favorsTheory: 'shatter',
      },
      {
        id: 'm2_n3',
        depthKm: 13.5,
        offsetX: 270,
        label: 'Warm Ice Diapir Dome',
        clueText: 'Low-density pure ice pushed upward through denser rocky ice layers.',
        favorsTheory: 'upwelling',
      },
      {
        id: 'm2_n4',
        depthKm: 17.8,
        offsetX: 190,
        label: 'Impact Megabreccia Lens',
        clueText: 'Jumbled angular blocks suggest ancient violent asteroid collisions.',
        favorsTheory: 'shatter',
      },
    ],
    puzzleQuestions: [
      {
        id: 'm2_q1',
        evidenceTitle: 'Clue 1: Abrupt Jigsaw Terrain Seams',
        observation:
          'Ancient cratered terrain stops suddenly right next to grooved rectangular blocks—looking like mismatched puzzle pieces.',
        correctTheory: 'shatter',
        explanation:
          'Yes! That dramatic patchwork look is exactly why early Voyager 2 scientists first proposed the Shatter-and-Reassemble hypothesis!',
      },
      {
        id: 'm2_q2',
        evidenceTitle: 'Clue 2: Warm Ice Diapir Domes & Concentric Chevrons',
        observation:
          'Inside the coronae, symmetric V-shaped ridges and buoyant domes of cleaner ice rose smoothly from Miranda’s interior.',
        correctTheory: 'upwelling',
        explanation:
          'Exactly right! Rising warm-ice plumes ("diapirs") powered by tidal heating from Uranus’s other moons neatly explain the symmetric coronae.',
      },
      {
        id: 'm2_q3',
        evidenceTitle: 'Clue 3: Crater Count Age Differences',
        observation:
          'The three coronae have different numbers of craters, meaning they formed at different times rather than all at once after a single breakup.',
        correctTheory: 'upwelling',
        explanation:
          'Brilliant deduction! Because the coronae formed at different times, modern planetary geologists favor Tectonic Upwelling over a single shatter event.',
      },
    ],
  },
  {
    id: 3,
    title: 'Deep Patchwork Synthesis',
    subtitle: 'Full 20-km hazard drop through cryo-vents & core strata',
    briefing:
      'Final expedition! Watch for sideways cryo-plume gusts along the cliff as you scan 5 deep-canyon beacons and complete your planetary geology report.',
    targetDepthKm: 20.0,
    shrapnelRate: 1.55,
    shrapnelSpeed: 225,
    hasCryoVents: true,
    evidenceNodes: [
      {
        id: 'm3_n1',
        depthKm: 3.2,
        offsetX: 180,
        label: 'Tidal Resonance Layer',
        clueText: 'Orbital tugs from Umbriel & Ariel once flexed Miranda’s icy core.',
        favorsTheory: 'upwelling',
      },
      {
        id: 'm3_n2',
        depthKm: 7.0,
        offsetX: 275,
        label: 'Cryo-Vent Fracture',
        clueText: 'Ancient slushy water-ammonia ice welled up through deep fissures.',
        favorsTheory: 'upwelling',
      },
      {
        id: 'm3_n3',
        depthKm: 11.0,
        offsetX: 155,
        label: 'Shattered Rim Megablock',
        clueText: 'A tilted crustal slab fractured during early Solar System bombardment.',
        favorsTheory: 'shatter',
      },
      {
        id: 'm3_n4',
        depthKm: 14.8,
        offsetX: 260,
        label: 'Corona Uplift Terrace',
        clueText: 'Stepped fault terraces match slow, repeated internal convection.',
        favorsTheory: 'upwelling',
      },
      {
        id: 'm3_n5',
        depthKm: 18.2,
        offsetX: 195,
        label: '20-km Floor Core Sample',
        clueText: 'Pure crystalline water-ice mixed with dark organic-rich dust.',
        favorsTheory: 'upwelling',
      },
    ],
    puzzleQuestions: [
      {
        id: 'm3_q1',
        evidenceTitle: 'Final Synthesis 1: Tidal Heating Engine',
        observation:
          'Orbital interactions with Uranus’s neighboring moons (Ariel and Umbriel) squeezed Miranda’s interior, creating heat.',
        correctTheory: 'upwelling',
        explanation:
          'Correct! Tidal heating provided the energy needed for Tectonic Upwelling—even on a tiny frozen moon billions of kilometers from the Sun.',
      },
      {
        id: 'm3_q2',
        evidenceTitle: 'Final Synthesis 2: What About Early Impacts?',
        observation:
          'Ancient tilted megablocks and impact breccia show Miranda was still battered by giant comets and asteroids early in its history.',
        correctTheory: 'shatter',
        explanation:
          'Well observed! While Shatter-and-Reassemble is no longer the main explanation for the coronae, big impacts still helped fracture Miranda’s crust.',
      },
    ],
  },
];
