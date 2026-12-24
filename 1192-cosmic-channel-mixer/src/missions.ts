import type { MissionConfig } from './types';

export const MISSIONS: MissionConfig[] = [
  {
    id: 'jupiter',
    index: 0,
    planetName: 'Jupiter',
    subtitle: 'Great Red Spot & Ammonia Clouds',
    probeName: 'Probe J-7 Optical Imager',
    initialMode: 'true',
    targetMode: 'true',
    objectiveText: 'Align the Red, Green, and Blue grayscale frames and fix exposure drift to reveal Jupiter in True Human-Eye Color.',
    trueGlowColor: 'rgba(244, 186, 120, 0.34)',
    falseGlowColor: 'rgba(84, 214, 255, 0.38)',
    channels: [
      {
        id: 'red',
        label: 'Red Filter',
        wavelength: '650 nm',
        shortCode: 'R',
        swatchColor: '#ff5d6c',
        trueColorTint: [1.0, 0.06, 0.02],
        falseColorTint: [1.0, 0.35, 0.1],
        targetOffsetX: 0,
        targetOffsetY: 0,
        initialOffsetX: -14,
        initialOffsetY: 9,
        targetExposure: 1.0,
        initialExposure: 0.62,
        plainExplanation: 'Captures red light bouncing off Jupiter’s rust-colored storm clouds and bright ammonia bands.',
        scienceDetail: 'Spacecraft shoot sharp black-and-white pictures through a rotating glass red filter, then scientists tint it red on Earth.'
      },
      {
        id: 'green',
        label: 'Green Filter',
        wavelength: '550 nm',
        shortCode: 'G',
        swatchColor: '#4be38a',
        trueColorTint: [0.05, 1.0, 0.04],
        falseColorTint: [0.15, 0.95, 0.85],
        targetOffsetX: 0,
        targetOffsetY: 0,
        initialOffsetX: 11,
        initialOffsetY: -10,
        targetExposure: 1.0,
        initialExposure: 1.38,
        plainExplanation: 'Measures middle-spectrum green light, balancing the warm cream cloud zones and darker belts.',
        scienceDetail: 'Because Jupiter spins once every 10 hours, the probe shifts between snapshots—causing green and red fringes until aligned.'
      },
      {
        id: 'blue',
        label: 'Blue Filter',
        wavelength: '450 nm',
        shortCode: 'B',
        swatchColor: '#4fa8ff',
        trueColorTint: [0.02, 0.08, 1.0],
        falseColorTint: [0.62, 0.25, 1.0],
        targetOffsetX: 0,
        targetOffsetY: 0,
        initialOffsetX: 8,
        initialOffsetY: 13,
        targetExposure: 1.0,
        initialExposure: 0.68,
        plainExplanation: 'Picks up short blue wavelengths. The Great Red Spot looks very dark here because it absorbs blue light!',
        scienceDetail: 'When Red, Green, and Blue grayscale frames line up pixel-for-pixel, they recreate what human eyes would see from space.'
      }
    ],
    introConcept: {
      id: 'concept_grayscale',
      badge: 'SPACE CAMERA BASICS',
      title: 'Why Do Space Probes Shoot in Grayscale?',
      body: 'Deep-space cameras don’t use normal phone color sensors. Instead, they snap ultra-sharp black-and-white photos through separate color filters. Combining those frames lets scientists make both natural True Color portraits and special chemistry maps!',
      tip: 'Line up the shifted R, G, and B channels and tune their Exposure until each channel locks green.'
    },
    trivia: {
      planetId: 'jupiter',
      title: 'Jupiter’s Giant Storm & Ammonia Swirls',
      subtitle: 'Unlocked by High-Accuracy True Color Calibration',
      imagePath: 'assets/trivia_jupiter.png',
      facts: [
        'The Great Red Spot is a raging high-pressure storm wider than Earth that has been swirling for over 300 years.',
        'Jupiter’s striped cream and rust bands are made of frozen ammonia crystals whipped around the planet by jet streams faster than 350 mph.',
        'In blue-filter raw frames, the Great Red Spot looks nearly black because its chemical compounds soak up blue sunlight!'
      ],
      realWorldNote: 'Real mission teams at NASA and ESA align raw filter frames from probes like Juno and Cassini using this exact workflow.'
    }
  },
  {
    id: 'uranus',
    index: 1,
    planetName: 'Uranus',
    subtitle: 'Hidden Methane Haze & Polar Hood',
    probeName: 'Probe U-4 Spectral Imager',
    initialMode: 'true',
    targetMode: 'false',
    objectiveText: 'Switch to False-Color Science mode, then align Red, Methane (890nm), and Infrared channels to uncover Uranus’s hidden polar hood and storm bands.',
    trueGlowColor: 'rgba(130, 224, 232, 0.32)',
    falseGlowColor: 'rgba(232, 114, 255, 0.42)',
    channels: [
      {
        id: 'red',
        label: 'Red Filter',
        wavelength: '650 nm',
        shortCode: 'R',
        swatchColor: '#ff6b78',
        trueColorTint: [0.52, 0.86, 0.90],
        falseColorTint: [0.06, 0.56, 0.78],
        targetOffsetX: 0,
        targetOffsetY: 0,
        initialOffsetX: -12,
        initialOffsetY: -9,
        targetExposure: 1.0,
        initialExposure: 1.35,
        plainExplanation: 'Shows the smooth aquamarine upper atmosphere that human eyes see from space.',
        scienceDetail: 'Methane gas in Uranus’s sky absorbs red sunlight, leaving the planet looking like a pale blue-green marble in True Color.'
      },
      {
        id: 'methane',
        label: 'Methane Band',
        wavelength: '890 nm',
        shortCode: 'CH4',
        swatchColor: '#e86bff',
        trueColorTint: [0.16, 0.22, 0.26],
        falseColorTint: [0.85, 0.14, 0.72],
        targetOffsetX: 0,
        targetOffsetY: 0,
        initialOffsetX: 15,
        initialOffsetY: 11,
        targetExposure: 1.0,
        initialExposure: 0.56,
        plainExplanation: 'A special invisible-light filter tuned to methane gas! Deep clouds look dark while high-altitude polar haze glows bright.',
        scienceDetail: 'At 890 nanometers, methane molecules soak up almost all sunlight—so only the highest ice clouds and polar hood reflect light back.'
      },
      {
        id: 'ir',
        label: 'Infrared Filter',
        wavelength: '1600 nm',
        shortCode: 'IR',
        swatchColor: '#ffb347',
        trueColorTint: [0.08, 0.12, 0.16],
        falseColorTint: [0.76, 0.44, 0.08],
        targetOffsetX: 0,
        targetOffsetY: 0,
        initialOffsetX: -9,
        initialOffsetY: 14,
        targetExposure: 1.0,
        initialExposure: 1.42,
        plainExplanation: 'Peers deeper through the chilly haze to spotlight hidden storm belts and Uranus’s faint tilted rings.',
        scienceDetail: 'Because human eyes cannot see infrared or 890nm methane light, scientists assign bright false colors so our brains can spot patterns.'
      }
    ],
    introConcept: {
      id: 'concept_false_color',
      badge: 'NEW SYSTEM: FALSE-COLOR SCIENCE',
      title: 'Seeing the Invisible with Methane & Infrared',
      body: 'In True Color, Uranus looks like a smooth pale-blue billiard ball! Its storms are hidden under chilly methane haze. Switch to False-Color Science mode to map invisible Methane (890 nm) and Infrared light into vivid colors our eyes can read.',
      tip: 'Click "False-Color Science" in the top bar first, then align all 3 filters!'
    },
    trivia: {
      planetId: 'uranus',
      title: 'Uranus’s Sideways Spin & Methane Polar Hood',
      subtitle: 'Unlocked by High-Accuracy False-Color Calibration',
      imagePath: 'assets/trivia_uranus.png',
      facts: [
        'Uranus is tipped 98 degrees on its side—it rolls around the Sun like a giant bowling ball, giving each pole 42 years of nonstop sunlight!',
        'When spring arrives at a pole, sunlight triggers a bright glowing cap of frozen methane haze called the Polar Hood.',
        'False-color infrared and methane images revealed huge hidden storm clouds and delicate vertical rings that looked invisible in early snapshots.'
      ],
      realWorldNote: 'Astronomers using the Hubble and Webb space telescopes rely on 890 nm methane filters to track Uranus’s seasonal weather.'
    }
  },
  {
    id: 'neptune',
    index: 2,
    planetName: 'Neptune',
    subtitle: 'Deep Supersonic Storms & Methane-Ice Clouds',
    probeName: 'Probe N-9 Deep-Space Imager',
    initialMode: 'false',
    targetMode: 'false',
    objectiveText: 'Calibrate all 4 spectral channels (UV, Red, Methane, Infrared) in False-Color Science mode to map Neptune’s supersonic dark vortex and high methane-ice clouds.',
    trueGlowColor: 'rgba(72, 130, 255, 0.36)',
    falseGlowColor: 'rgba(110, 240, 255, 0.42)',
    channels: [
      {
        id: 'uv',
        label: 'Ultraviolet',
        wavelength: '340 nm',
        shortCode: 'UV',
        swatchColor: '#9b7bff',
        trueColorTint: [0.12, 0.22, 0.48],
        falseColorTint: [0.58, 0.32, 1.0],
        targetOffsetX: 0,
        targetOffsetY: 0,
        initialOffsetX: -15,
        initialOffsetY: -11,
        targetExposure: 1.0,
        initialExposure: 0.6,
        plainExplanation: 'Detects high-energy ultraviolet light scattered by thin upper-atmosphere haze around Neptune’s storms.',
        scienceDetail: 'UV frames highlight the bright icy collar ringing Neptune’s dark vortices and show where upper haze thickens near the poles.'
      },
      {
        id: 'red',
        label: 'Red Filter',
        wavelength: '650 nm',
        shortCode: 'R',
        swatchColor: '#ff6472',
        trueColorTint: [0.16, 0.42, 0.88],
        falseColorTint: [0.12, 0.48, 1.0],
        targetOffsetX: 0,
        targetOffsetY: 0,
        initialOffsetX: 13,
        initialOffsetY: -8,
        targetExposure: 1.0,
        initialExposure: 1.36,
        plainExplanation: 'Anchors the deep royal-blue atmosphere and sharply outlines the swirling Dark Vortex.',
        scienceDetail: 'Deep inside the dark vortex, fewer bright cloud decks block the view, creating a dramatic oval hole in the atmosphere.'
      },
      {
        id: 'methane',
        label: 'Methane Band',
        wavelength: '890 nm',
        shortCode: 'CH4',
        swatchColor: '#36f2e6',
        trueColorTint: [0.22, 0.32, 0.42],
        falseColorTint: [0.18, 1.0, 0.96],
        targetOffsetX: 0,
        targetOffsetY: 0,
        initialOffsetX: 10,
        initialOffsetY: 15,
        targetExposure: 1.0,
        initialExposure: 0.58,
        plainExplanation: 'Makes high-altitude frozen methane-ice cirrus streaks glow like neon ribbons against the dark sky!',
        scienceDetail: 'These companion clouds form like mountain wave clouds on Earth as supersonic winds rush up and over the dark storm.'
      },
      {
        id: 'ir',
        label: 'Infrared Filter',
        wavelength: '1600 nm',
        shortCode: 'IR',
        swatchColor: '#ffaa44',
        trueColorTint: [0.06, 0.1, 0.18],
        falseColorTint: [1.0, 0.52, 0.18],
        targetOffsetX: 0,
        targetOffsetY: 0,
        initialOffsetX: -11,
        initialOffsetY: 12,
        targetExposure: 1.0,
        initialExposure: 1.4,
        plainExplanation: 'Maps warmer deep cloud bands and bright equatorial energy rising from inside Neptune.',
        scienceDetail: 'Neptune radiates more than twice as much heat from its interior as it receives from the distant Sun, powering extreme weather.'
      }
    ],
    introConcept: {
      id: 'concept_multispectral',
      badge: 'NEW FILTER: ULTRAVIOLET 340 nm',
      title: 'Full Multi-Spectral Storm Mapping',
      body: 'Welcome to the outer Solar System! You now have 4 spacecraft filters—including Ultraviolet (340 nm) to spot upper haze, Methane (890 nm) for bright ice streaks, and Infrared (1600 nm) for deep thermal bands.',
      tip: 'Align all 4 filters in False-Color Science mode—try dragging directly on Neptune to line up each layer!'
    },
    trivia: {
      planetId: 'neptune',
      title: 'Supersonic Winds & Methane-Ice Clouds',
      subtitle: 'Unlocked by High-Accuracy Multi-Spectral Calibration',
      imagePath: 'assets/trivia_neptune.png',
      facts: [
        'Neptune has the fastest winds in our Solar System—screaming at over 1,200 mph, faster than the speed of sound on Earth!',
        'Bright white-cyan streaks spotted in 890 nm Methane frames are frozen methane-ice clouds floating high above the deep dark vortex.',
        'Unlike Jupiter’s centuries-old Great Red Spot, Neptune’s giant Dark Spots appear, drift across the planet, and vanish over a few years.'
      ],
      realWorldNote: 'Combining UV, Visible, Methane, and Infrared filters lets planetary scientists build 3D weather maps of alien atmospheres.'
    }
  }
];
