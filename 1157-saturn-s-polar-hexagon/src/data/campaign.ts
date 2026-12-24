import type { ConceptCard, MilestoneConfig, TutorialStep } from '../types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    kicker: 'STEP 1 OF 4 · WELCOME TO THE LAB',
    title: 'Recreate Saturn\'s Polar Hexagon!',
    body: 'High above Saturn\'s north pole swirls a razor-sharp, 6-sided storm wider than two Earths. Real scientists reproduced this exact shape right here on Earth using a spinning tank of water!',
    calloutTitle: 'Your Mission',
    calloutText: 'Adjust the three lab controls to sculpt stable 3-, 5-, 6-, and 8-sided polygonal fluid waves. When a wave locks in, a golden ripple will reveal a real planetary science Field Note.'
  },
  {
    kicker: 'STEP 2 OF 4 · PLANETARY SPIN RATE',
    title: 'Spin Rate Controls the Coriolis Force',
    body: 'When a planet or water tank spins, moving fluid gets gently deflected sideways—this is called the Coriolis effect. Faster spin packs more wave crests around the circle.',
    calloutTitle: 'Quick Rule of Thumb',
    calloutText: 'Lower Spin Rate creates fewer sides (like a 3-sided triangle). Higher Spin Rate creates more sides (like a 6-sided hexagon or 8-sided octagon).'
  },
  {
    kicker: 'STEP 3 OF 4 · SHEAR & VISCOSITY',
    title: 'Sculpting Corners with Shear & Viscosity',
    body: 'Jet-Stream Shear is the speed difference between the fast inner fluid ring and slower outer ring. Fluid Viscosity is how thick or syrupy the liquid is—like honey (high) vs. water (low).',
    calloutTitle: 'Finding the Sweet Spot',
    calloutText: 'Too much viscosity smears the polygon into a plain circle. Too little viscosity lets chaotic eddies break the shape apart!'
  },
  {
    kicker: 'STEP 4 OF 4 · LOCK-IN & OSCILLOSCOPE',
    title: 'Watch the Stability Meter & Side View',
    body: 'Use the Top-Down Tank to see the geometric vortex take shape, and the Side-On Oscilloscope to inspect the curved water surface and live Rossby wave amplitude.',
    calloutTitle: 'Locking the Wave',
    calloutText: 'Follow the live tuning hint above the sliders. Once the Stability Meter reaches 100%, the wave locks in and reveals your next scientific discovery!'
  }
];

export const CONCEPTS: Record<string, ConceptCard> = {
  coriolis: {
    id: 'coriolis',
    term: 'Coriolis Effect & Rossby Waves',
    plainDefinition: 'On a spinning planet (or rotating lab tank), moving air or water curves sideways instead of traveling straight. This bending creates giant repeating ripples called Rossby waves.',
    whyItMatters: 'Rossby waves steer Earth\'s jet streams and weather patterns—and on giant gas planets like Saturn, they can wrap all the way around the pole into a closed polygon!',
    tryThis: 'Slide Planetary Spin Rate slowly up and down while watching the Side-On tank: notice how faster spin curves the water surface deeper at the center!'
  },
  shear: {
    id: 'shear',
    term: 'Differential Jet-Stream Shear',
    plainDefinition: 'Shear happens when two neighboring bands of fluid slide past each other at different speeds—like a fast lane on a highway next to a slow lane.',
    whyItMatters: 'Strong shear rolls up the boundary into swirling mini-vortices (eddies) that push against the jet stream, flattening the circular flow into straight polygon edges.',
    tryThis: 'Keep Spin Rate steady and raise Jet-Stream Shear: watch the outer eddies sharpen the polygon\'s corners.'
  },
  viscosity: {
    id: 'viscosity',
    term: 'Fluid Viscosity & Damping',
    plainDefinition: 'Viscosity measures how sticky or thick a fluid is. Maple syrup has high viscosity; thin air or water has low viscosity.',
    whyItMatters: 'In a lab tank, scientists mix glycerol into water to tune viscosity. Just enough viscosity smooths out noisy splashes so a crisp 6-sided Saturn hexagon can lock into place.',
    tryThis: 'Lower Fluid Viscosity to ~30 cP for Saturn\'s Hexagon—if you go too low, watch turbulence scramble the jet!'
  },
  scaling: {
    id: 'scaling',
    term: 'Dimensionless Scaling (Rossby & Reynolds)',
    plainDefinition: 'Scientists compare a 30-centimeter tabletop water tank to a 120,000-kilometer planet using pure ratios called Rossby (Ro) and Reynolds (Re) numbers.',
    whyItMatters: 'If two fluids share the same Rossby and Reynolds numbers, they behave identically—letting researchers test distant gas-giant storms right inside a university lab!',
    tryThis: 'Check the Ro and Re readouts on the Oscilloscope panel as you push into the extreme 8-sided Octagon regime.'
  }
};

export const MILESTONES: MilestoneConfig[] = [
  {
    id: 'm1_triangle',
    index: 0,
    shortLabel: 'M1 · 3-Side',
    title: '3-Sided Triangular Vortex',
    atmosphereLabel: 'Lab Calibration Tank (Water-Glycerol)',
    targetSides: 3,
    targetParams: { spinRate: 30, shear: 35, viscosity: 60 },
    startParams: { spinRate: 20, shear: 22, viscosity: 74 },
    tolerance: { spin: 12, shear: 12, viscosity: 15 },
    conceptId: 'coriolis',
    fieldNote: {
      id: 'note_triangle',
      milestoneId: 'm1_triangle',
      sides: 3,
      title: 'Field Note 01: Birth of a Rossby Polygon',
      subtitle: 'Mode m = 3 · Slow-Spin Laboratory Tank',
      summary: 'You locked a 3-sided standing Rossby wave! Even in a round cylindrical tank, rotating fluid naturally breaks circular symmetry into a geometric triangle when the jet stream shears against slower surrounding water.',
      realWorldFact: 'In 2010, fluid physicists at Oxford University spun a 30-cm acrylic tank on a turntable and generated triangles, squares, pentagons, and hexagons—proving Saturn\'s storm needs no solid mountain or rocky core underneath.',
      labConnection: 'Low Spin Rate + thicker fluid (60 cP) allows only 3 long wavelengths to fit around the polar ring.'
    }
  },
  {
    id: 'm2_pentagon',
    index: 1,
    shortLabel: 'M2 · 5-Side',
    title: '5-Sided Pentagonal Wave',
    atmosphereLabel: 'Ice-Giant Polar Jet Preset',
    targetSides: 5,
    targetParams: { spinRate: 54, shear: 58, viscosity: 42 },
    startParams: { spinRate: 38, shear: 42, viscosity: 58 },
    tolerance: { spin: 11, shear: 11, viscosity: 14 },
    conceptId: 'shear',
    fieldNote: {
      id: 'note_pentagon',
      milestoneId: 'm2_pentagon',
      sides: 5,
      title: 'Field Note 02: Shear-Sculpted Corners',
      subtitle: 'Mode m = 5 · Differential Jet-Stream Instability',
      summary: 'By boosting both Spin Rate and Jet-Stream Shear, you folded the circular current into a 5-sided pentagon! Five counter-rotating teal eddies now nestle outside the golden vertices, holding each straight wall taut.',
      realWorldFact: 'NASA\'s Juno spacecraft discovered persistent geometric cyclone polygons around Jupiter\'s poles too—a pentagon of 5 storms encircling Jupiter\'s south pole and an octagon of 8 around its north pole!',
      labConnection: 'Higher differential shear supplies the energy that bends the jet into sharper, shorter facets.'
    }
  },
  {
    id: 'm3_hexagon',
    index: 2,
    shortLabel: 'M3 · 6-Side',
    title: 'Saturn\'s Polar Hexagon',
    atmosphereLabel: 'Saturn North Pole (78°N Latitude)',
    targetSides: 6,
    targetParams: { spinRate: 68, shear: 70, viscosity: 30 },
    startParams: { spinRate: 54, shear: 58, viscosity: 44 },
    tolerance: { spin: 10, shear: 10, viscosity: 13 },
    conceptId: 'viscosity',
    fieldNote: {
      id: 'note_hexagon',
      milestoneId: 'm3_hexagon',
      sides: 6,
      title: 'Field Note 03: Saturn\'s 29,000-km Hexagon',
      subtitle: 'Mode m = 6 · Cassini 13-Year Odyssey Observation',
      summary: 'Magnificent! You reproduced Saturn\'s iconic 6-sided north-pole jet stream. Winds race around this golden-ochre hexagon at over 320 km/h (200 mph), enclosing a massive central hurricane eye right at the pole.',
      realWorldFact: 'First glimpsed by Voyager in 1981 and studied for 13 years by Cassini (2004–2017), Saturn\'s Hexagon is wider than two Earths side-by-side. Over Saturn\'s seasons, sunlight shifted its polar haze from deep winter teal to golden-ochre!',
      labConnection: 'Low viscosity (30 cP) paired with brisk spin and strong shear locks the exact m = 6 standing Rossby wave.'
    }
  },
  {
    id: 'm4_octagon',
    index: 3,
    shortLabel: 'M4 · 8-Side',
    title: '8-Sided Octagonal Jet Stream',
    atmosphereLabel: 'Super-Rotating Gas Giant Extreme',
    targetSides: 8,
    targetParams: { spinRate: 92, shear: 92, viscosity: 16 },
    startParams: { spinRate: 72, shear: 74, viscosity: 30 },
    tolerance: { spin: 10, shear: 10, viscosity: 12 },
    conceptId: 'scaling',
    fieldNote: {
      id: 'note_octagon',
      milestoneId: 'm4_octagon',
      sides: 8,
      title: 'Field Note 04: Scaling Tanks to Giant Planets',
      subtitle: 'Mode m = 8 · High-Reynolds Super-Rotating Regime',
      summary: 'Incredible precision! At extreme spin, strong shear, and very low viscosity, you stabilized an 8-sided octagonal Rossby wave on the razor\'s edge of turbulence.',
      realWorldFact: 'Planetary scientists use dimensionless Rossby and Reynolds numbers to bridge scales of 400 million to 1—connecting tabletop water tanks directly to Saturn, Jupiter, and distant exoplanets.',
      labConnection: 'Campaign complete! Try Free Lab Sandbox to explore every polygon from 3 to 8 sides.'
    }
  }
];
