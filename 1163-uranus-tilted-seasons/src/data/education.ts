import { ConceptCardData, ConceptId, ProbeType, TutorialStepData } from '../types';

export const TUTORIAL_STEPS: TutorialStepData[] = [
  {
    step: 1,
    total: 4,
    kicker: 'Mission Briefing 1/4',
    title: 'Welcome to Uranus: The Sideways Ice Giant',
    body: 'Billions of years ago, a colossal protoplanet slammed into young Uranus and knocked it onto its side! While Earth tilts at 23.5°, Uranus tilts at an extreme 98°—so it rolls around the Sun like a barrel.',
    callout: 'Look at the glowing N–S arrow passing through Uranus. That is its sideways spin axis!',
    vocab: [
      {
        term: 'Axial Tilt',
        definition: 'The angle a planet leans over as it spins, like a tilted spinning top.'
      },
      {
        term: 'Ice Giant',
        definition: 'A giant planet made mostly of dense, slushy water, ammonia, and methane ices.'
      }
    ],
    actionLabel: 'Next: 84-Year Seasons'
  },
  {
    step: 2,
    total: 4,
    kicker: 'Mission Briefing 2/4',
    title: '84-Year Orbit & 42-Year Polar Seasons',
    body: 'Uranus takes 84 Earth years to circle the Sun once. Because it stays tipped sideways the whole way around, its North Pole faces the Sun for 42 straight years of daylight, then plunges into 42 years of pitch-black winter!',
    callout: 'Use the bottom Time Bar (1x, 5x, 20x, Scrubber, or N. Summer / Equinox / S. Summer buttons) to watch sunlight shift across the poles.',
    vocab: [
      {
        term: 'Solstice',
        definition: 'The point in orbit when one pole leans directly toward the Sun for continuous daylight.'
      },
      {
        term: 'Equinox',
        definition: 'When the Sun shines directly over the equator, giving the whole planet rapid 17-hour days and nights.'
      }
    ],
    actionLabel: 'Next: Corkscrew Field'
  },
  {
    step: 3,
    total: 4,
    kicker: 'Mission Briefing 3/4',
    title: 'Map the Tumbling Corkscrew Magnetosphere',
    body: 'Uranus has one of the wildest magnetic fields in the solar system: it is tilted 59° from the spin axis AND pushed off-center! As Uranus spins, its magnetic field tumbles end-over-end and twists into a giant corkscrew.',
    callout: 'Tap or drag around Uranus with the Field Tracer tool to deploy magnetic buoys and trace the corkscrew field lines!',
    vocab: [
      {
        term: 'Magnetosphere',
        definition: 'An invisible magnetic bubble around a planet that deflects charged particles from the Sun.'
      }
    ],
    actionLabel: 'Next: Rings & Probes'
  },
  {
    step: 4,
    total: 4,
    kicker: 'Mission Briefing 4/4',
    title: 'Dark Rings & Real-World Atmospheric Probes',
    body: 'Uranus is circled by 13 narrow, charcoal-dark rings that stand vertically because of its sideways tilt. Toggle Ring Scan anytime to illuminate them! Mapping the magnetic field and logging seasons unlocks 3 scientific probes to launch.',
    callout: 'Your goal: Map 80%+ of the corkscrew field, observe all 3 seasonal phases, and launch all 3 atmospheric probes!',
    vocab: [
      {
        term: 'Atmospheric Probe',
        definition: 'A robotic spacecraft that dives into or orbits a planet to measure clouds, wind, and temperature.'
      }
    ],
    actionLabel: 'Begin Exploration'
  }
];

export const CONCEPTS: Record<ConceptId, ConceptCardData> = {
  axial_tilt: {
    id: 'axial_tilt',
    kicker: 'Planetary Science',
    title: '98° Sideways Axial Tilt',
    body: 'Unlike Earth or Jupiter, Uranus spins almost completely on its side. Scientists believe one or more Earth-sized protoplanets collided with Uranus early in solar system history, knocking its spin axis over to 98 degrees.',
    callout: 'Because its tilt is past 90°, Uranus technically spins backward (retrograde) compared to most planets!',
    vocab: [
      {
        term: 'Retrograde Spin',
        definition: 'Spinning in the opposite direction from most other planets in the solar system.'
      }
    ]
  },
  polar_seasons: {
    id: 'polar_seasons',
    kicker: 'Seasonal Milestone Logged',
    title: '42 Years of Sun, 42 Years of Night',
    body: 'At Uranus’s solstices, one pole stares almost straight at the Sun for 42 Earth years while the opposite pole stays in total darkness. Surprisingly, the poles actually receive slightly more total sunlight over an 84-year orbit than the equator does!',
    callout: 'Watch the Solar Telemetry panel as you jump between North Summer, Equinox, and South Summer.',
    vocab: [
      {
        term: 'Polar Night',
        definition: 'A long stretch of darkness when a pole leans away from the Sun and never sees sunrise.'
      },
      {
        term: 'Solar Illumination',
        definition: 'How much direct sunlight hits a region of a planet’s surface or cloud tops.'
      }
    ]
  },
  corkscrew_field: {
    id: 'corkscrew_field',
    kicker: 'Magnetosphere Discovery',
    title: 'The Tumbling Corkscrew Magnetosphere',
    body: 'Nice trace! Uranus’s magnetic field is tilted 59° from its spin axis and shifted one-third of the way off-center. As the planet spins every 17.2 hours, the magnetic field wobbles wildly, twisting downstream into a corkscrew spiral.',
    callout: 'Switch to Close-Up view to watch the off-center magnetic dipole tumble in real time!',
    vocab: [
      {
        term: 'Magnetic Dipole',
        definition: 'A magnetic field with a North and South pole, like a giant bar magnet inside a planet.'
      },
      {
        term: 'Salty Ocean Dynamo',
        definition: 'Scientists think Uranus’s weird field is generated in a shallow, electrically conducting icy-water layer rather than its deep core.'
      }
    ]
  },
  solar_wind: {
    id: 'solar_wind',
    kicker: 'Space Weather',
    title: 'Solar Wind Deflection & Bow Shock',
    body: 'The Sun constantly blows a fast stream of charged particles called the solar wind. When that stream hits Uranus’s tumbling corkscrew magnetosphere, the magnetic field deflects the particles around a curved shield called a bow shock—opening and closing like a cosmic switch every day!',
    callout: 'Real-world connection: Space weather scientists study planetary magnetospheres to protect satellites and astronauts from radiation.',
    vocab: [
      {
        term: 'Solar Wind',
        definition: 'A steady breeze of invisible, electrically charged particles streaming outward from the Sun.'
      },
      {
        term: 'Bow Shock',
        definition: 'The curved front boundary where a planet’s magnetic field slows down and bends the incoming solar wind.'
      }
    ]
  },
  dark_rings: {
    id: 'dark_rings',
    kicker: 'Ring Scanner Active',
    title: 'Faint Vertical Dark Rings',
    body: 'Uranus has 13 narrow, delicate rings made of boulder-sized chunks of ice coated in dark, carbon-rich dust—making them almost as dark as charcoal! Because they orbit around Uranus’s tilted equator, they stand nearly vertical.',
    callout: 'Real-world discovery: Astronomers first discovered Uranus’s rings in 1977 when they watched a distant star blink out as the rings passed in front of it!',
    vocab: [
      {
        term: 'Occultation',
        definition: 'When a planet or its rings pass in front of a background star, briefly dimming its light.'
      }
    ]
  },
  probe_methane: {
    id: 'probe_methane',
    kicker: 'Probe Deployed: Methane Cloud Probe',
    title: 'Why Is Uranus Pale Cyan?',
    body: 'Your Methane Cloud Probe dove into the upper atmosphere! Sunlight bounces off icy clouds below a layer of methane gas. Methane absorbs red light and reflects pale blue-cyan light back into space—giving Uranus its serene aquamarine glow.',
    callout: 'Real-world workflow: Planetary scientists use spectrometers on probes to identify gases by the exact colors of light they absorb.',
    vocab: [
      {
        term: 'Methane (CH₄)',
        definition: 'A natural gas in Uranus’s atmosphere that soaks up red sunlight, leaving cyan and blue.'
      },
      {
        term: 'Spectrometer',
        definition: 'A scientific instrument that splits light into colors to measure what an atmosphere is made of.'
      }
    ]
  },
  probe_solar: {
    id: 'probe_solar',
    kicker: 'Probe Deployed: Solar Wind Analyzer',
    title: 'Measuring the Magnetotail Corkscrew',
    body: 'Your Solar Wind Analyzer is now orbiting outside the bow shock! It measures how the 59°-tilted magnetic field twists the solar wind into a spiraling tail millions of kilometers long—creating flickering polar auroras in unexpected places.',
    callout: 'Real-world mission: Only one spacecraft—Voyager 2 in 1986—has ever flown past Uranus. NASA has prioritized a future Uranus Orbiter and Probe mission!',
    vocab: [
      {
        term: 'Magnetometer',
        definition: 'A sensitive compass-like sensor on a spacecraft that measures magnetic field strength and direction.'
      }
    ]
  },
  probe_mantle: {
    id: 'probe_mantle',
    kicker: 'Probe Deployed: Deep Ice-Mantle Scanner',
    title: 'Inside the Slushy Ice Giant',
    body: 'Your Deep Ice-Mantle Scanner peered beneath the pale clouds using gravity and radio waves! Unlike gas giants Jupiter and Saturn, most of Uranus’s mass is a hot, dense, high-pressure ocean of water, ammonia, and methane "ices" swirling above a rocky core.',
    callout: 'Real-world connection: Radio science tracks tiny shifts in a spacecraft’s signal to map a planet’s hidden interior without drilling.',
    vocab: [
      {
        term: 'Superionic Ice',
        definition: 'Water compressed so tightly inside ice giants that it stays hot and electrically conductive—helping power the magnetic field!'
      }
    ]
  },
  mission_complete: {
    id: 'mission_complete',
    kicker: 'Mission Complete',
    title: 'Ice-Giant Planetary Scientist!',
    body: 'Outstanding work! You tracked Uranus across its extreme 84-year sideways seasons, mapped its tumbling corkscrew magnetosphere, scanned its vertical dark rings, and deployed all three real-world atmospheric probes.',
    callout: 'Feel free to keep experimenting in Sandbox Mode—scrub through all 84 years, zoom into Close-Up view, or open the Field Guide anytime!',
    vocab: [
      {
        term: 'Key Takeaway',
        definition: '98° axial tilt = 42-year polar seasons; 59° off-center magnetic dipole = tumbling corkscrew magnetosphere.'
      }
    ]
  }
};

export const PROBE_SPECS: Record<
  ProbeType,
  { name: string; shortName: string; unlockHint: string; conceptId: ConceptId; textureKey: string }
> = {
  methane: {
    name: 'Methane Cloud Probe',
    shortName: 'Methane Probe',
    unlockHint: 'Map 35% field',
    conceptId: 'probe_methane',
    textureKey: 'probe_methane'
  },
  solar: {
    name: 'Solar Wind Analyzer',
    shortName: 'Solar Analyzer',
    unlockHint: 'Map 60% + 2 seasons',
    conceptId: 'probe_solar',
    textureKey: 'probe_solar'
  },
  mantle: {
    name: 'Deep Ice-Mantle Scanner',
    shortName: 'Ice Scanner',
    unlockHint: 'Launch 2 probes',
    conceptId: 'probe_mantle',
    textureKey: 'probe_mantle'
  }
};
