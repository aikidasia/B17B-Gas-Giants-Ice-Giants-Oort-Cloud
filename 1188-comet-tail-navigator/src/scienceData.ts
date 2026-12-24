import { ConceptId, ScienceConcept, SpectrumMolecule } from './types';

export const SCIENCE_CONCEPTS: Record<ConceptId, ScienceConcept> = {
  ion_tail: {
    id: 'ion_tail',
    tag: 'COMET TAIL #1',
    title: 'Blue Ion Tail',
    plainExplanation:
      'Sunlight strips electrons off gas escaping the comet, creating glowing blue charged gas (ions). Fast solar wind blasts this tail straight away from the Sun like a windsock in a gale!',
    realWorldConnection:
      'Astronomers look for glowing ionized carbon monoxide (CO+) in blue ion tails to measure how fast the solar wind is blowing across deep space.',
  },
  dust_tail: {
    id: 'dust_tail',
    tag: 'COMET TAIL #2',
    title: 'Golden Dust Tail',
    plainExplanation:
      'As the comet warms, tiny rocky dust grains drift off its icy surface. Gentle sunlight pushes these heavier grains away from the Sun more slowly, so they lag slightly behind and form a sweeping golden curve.',
    realWorldConnection:
      'Every time Earth crosses a comet’s ancient golden dust trail, those tiny grains burn up in our sky as a meteor shower!',
  },
  solar_wind: {
    id: 'solar_wind',
    tag: 'SPACE WEATHER',
    title: 'Solar Wind',
    plainExplanation:
      'The Sun constantly blows an invisible stream of super-fast charged particles outward in every direction at over 400 kilometers per second. That wind forces the comet’s Ion Tail to point directly away from the Sun.',
    realWorldConnection:
      'Spacecraft like the Solar Orbiter and Parker Solar Probe carry plasma sensors to track solar wind gusts that can also trigger auroras on Earth.',
  },
  photon_pressure: {
    id: 'photon_pressure',
    tag: 'LIGHT PHYSICS',
    title: 'Photon Pressure',
    plainExplanation:
      'Even though light has no weight, packets of sunlight (photons) still carry momentum! Billions of photons gently nudge microscopic comet dust away from the Sun into a wide golden arc.',
    realWorldConnection:
      'Engineers use the exact same photon pressure to steer real "solar sail" spacecraft across the solar system without burning rocket fuel!',
  },
  coma_spectra: {
    id: 'coma_spectra',
    tag: 'SPECTROSCOPY',
    title: 'Coma Spectra',
    plainExplanation:
      'A comet’s glowing gas cloud (the coma) shines in specific rainbow wavelengths called a spectrum. Each chemical leaves its own light fingerprint—telling scientists what frozen ingredients are inside.',
    realWorldConnection:
      'Observatories and comet missions like ESA’s Rosetta use spectrometers to discover water vapor, carbon dioxide, and organic molecules preserved since the birth of our solar system.',
  },
  perihelion: {
    id: 'perihelion',
    tag: 'ORBITAL MILESTONE',
    title: 'Perihelion Swing',
    plainExplanation:
      'Perihelion is the closest point in a comet’s orbit to the Sun. Gravity pulls hardest here, whipping the comet to top speed while intense solar heat makes both tails grow longest and brightest!',
    realWorldConnection:
      'Because the comet rounds the Sun so quickly at perihelion, the anti-sunward direction swings rapidly—making vector tracking a fast-paced challenge for real mission navigators.',
  },
  outbound_tails: {
    id: 'outbound_tails',
    tag: 'KEY DISCOVERY!',
    title: 'Why Tails Point Ahead!',
    plainExplanation:
      'Look at the motion arrow! The comet is now racing AWAY from the Sun, yet both tails stream straight AHEAD of it. Comet tails are NOT smoke trails behind motion—they are wind socks blown away from the Sun!',
    realWorldConnection:
      'In the 1500s, astronomers first noticed comet tails always pointed away from the Sun, giving humanity one of the earliest clues that space is filled with solar wind and radiation pressure.',
  },
  solar_flare: {
    id: 'solar_flare',
    tag: 'HAZARD ALERT',
    title: 'Magnetic Solar Flare',
    plainExplanation:
      'When twisted magnetic fields on the Sun snap, they launch a dense shockwave of plasma outward. When a flare slams into a comet, it can kink, scramble, or even temporarily tear off its blue Ion Tail!',
    realWorldConnection:
      'In 2007, NASA’s STEREO spacecraft famously filmed a solar storm ripping the entire Ion Tail off Comet Encke before the comet quickly grew a brand-new tail.',
  },
};

export const COMA_MOLECULES: SpectrumMolecule[] = [
  {
    formula: 'H₂O',
    name: 'Water Vapor',
    color: 0x5ce1ff,
    fact: 'Frozen water ice sublimates straight into vapor as the comet warms near the Sun.',
  },
  {
    formula: 'CO⁺',
    name: 'Carbon Monoxide Ion',
    color: 0x3fa9ff,
    fact: 'Glows electric blue in sunlight, giving the straight Ion Tail its signature color!',
  },
  {
    formula: 'CN',
    name: 'Cyanogen Gas',
    color: 0x62ffd4,
    fact: 'Emits a bright violet-teal glow in the coma when excited by ultraviolet sunlight.',
  },
  {
    formula: 'SiO₂',
    name: 'Silicate Dust',
    color: 0xffcb66,
    fact: 'Tiny mineral grains that reflect warm golden sunlight along the curved Dust Tail.',
  },
  {
    formula: 'CO₂',
    name: 'Dry Ice Vapor',
    color: 0xa2d4ff,
    fact: 'Frozen carbon dioxide vents in active jets even far out in the chilly outer orbit.',
  },
  {
    formula: 'Na',
    name: 'Sodium Atoms',
    color: 0xffa64d,
    fact: 'Bright golden-orange sodium atoms sometimes form a delicate third tail near perihelion.',
  },
];
