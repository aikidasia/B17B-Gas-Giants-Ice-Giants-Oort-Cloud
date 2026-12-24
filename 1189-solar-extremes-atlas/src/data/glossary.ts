import { GlossaryTerm } from '../types';

export const GLOSSARY: Record<string, GlossaryTerm> = {
  greenhouse_effect: {
    id: 'greenhouse_effect',
    term: 'Greenhouse Effect',
    definition:
      'When gases like carbon dioxide let sunlight in but trap outgoing heat (infrared energy) near a planet’s surface.',
    analogy:
      'Like a parked car in the sun with its windows rolled up — heat gets in easily but cannot escape.',
  },
  bulk_density: {
    id: 'bulk_density',
    term: 'Bulk Density',
    definition:
      'How tightly packed a planet’s total mass is inside its total volume, measured in grams per cubic centimeter (g/cm³).',
    analogy:
      'A bowling ball and a beach ball can be the same size, but the bowling ball has much higher density because its insides are packed heavier.',
  },
  core_iron_fraction: {
    id: 'core_iron_fraction',
    term: 'Core Iron Fraction',
    definition:
      'The share of a rocky planet’s mass made of dense iron and nickel sunk deep into its metallic core.',
    analogy:
      'Like a chocolate truffle with a heavy steel marble hidden at the center — the bigger the metal core, the denser the world.',
  },
  hydrogen_compressibility: {
    id: 'hydrogen_compressibility',
    term: 'Hydrogen Compressibility',
    definition:
      'Hydrogen gas is super fluffy at low gravity, but under colossal weight (like inside Jupiter) it squeezes into dense liquid metal.',
    analogy:
      'A single pillow is light and airy, but stacking 1,000 pillows on top of it crushes the bottom pillow flat and dense.',
  },
  angular_momentum: {
    id: 'angular_momentum',
    term: 'Angular Momentum',
    definition:
      'The spinning momentum of a rotating object. As a giant gas cloud shrinks to form a planet, it spins faster to conserve this momentum.',
    analogy:
      'Like an ice skater pulling their arms inward to spin dramatically faster.',
  },
  plate_tectonics: {
    id: 'plate_tectonics',
    term: 'Plate Tectonics',
    definition:
      'The slow movement of giant slabs of a planet’s outer crust floating over hotter rock below.',
    analogy:
      'Like conveyor-belt rafts drifting across a pool — on Earth, moving plates carry volcanoes away from hot magma plumes.',
  },
  crustal_rifting: {
    id: 'crustal_rifting',
    term: 'Crustal Rifting',
    definition:
      'When a planet’s rigid outer rock layer stretches and cracks apart under huge internal tension, opening a gigantic canyon.',
    analogy:
      'Like pulling the crust of a freshly baked loaf of bread apart until a deep split opens across the top.',
  },
  inverse_square_law: {
    id: 'inverse_square_law',
    term: 'Inverse Square Law',
    definition:
      'Gravity grows stronger with more mass, but weakens rapidly as you move farther from a planet’s center (by distance squared).',
    analogy:
      'Standing twice as far from a campfire makes its warmth feel four times weaker — gravity drops off the exact same way.',
  },
  atmospheric_pressure: {
    id: 'atmospheric_pressure',
    term: 'Atmospheric Pressure',
    definition:
      'The total weight of all the air pressing down on every square centimeter of a planet’s surface, measured in bars (Earth = 1 bar).',
    analogy:
      'Like diving deep in a swimming pool — the deeper the column of fluid above you, the stronger it squeezes.',
  },
  keplers_third_law: {
    id: 'keplers_third_law',
    term: "Kepler's Third Law",
    definition:
      'A law of orbital motion showing that planets closer to the Sun feel stronger gravity and must zip around much faster to stay in orbit.',
    analogy:
      'Like a coin spiraling faster and faster as it rolls closer to the center of a wishing-well funnel.',
  },
  axial_tilt: {
    id: 'axial_tilt',
    term: 'Axial Tilt',
    definition:
      'The angle between a planet’s spinning pole and straight up-and-down relative to its orbit around the Sun.',
    analogy:
      'Like a spinning top leaning slightly to one side — Uranus leans so far it practically rolls on its side!',
  },
  escape_velocity: {
    id: 'escape_velocity',
    term: 'Escape Velocity',
    definition:
      'The minimum launch speed needed to break completely free from a world’s gravitational pull without ever falling back.',
    analogy:
      'Like throwing a ball upward out of a deep valley — the deeper the valley, the harder you must throw to clear the rim.',
  },
};

export const GLOSSARY_LIST: GlossaryTerm[] = Object.values(GLOSSARY);

/**
 * Converts text containing [[termId|Display Label]] into safe HTML with interactive
 * underlined vocabulary buttons that open the K-12 glossary popover.
 */
export function renderGlossaryHTML(raw: string): string {
  const escaped = raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped.replace(
    /\[\[([a-z0-9_]+)\|([^\]]+)\]\]/g,
    (_match, termId: string, label: string) =>
      `<button type="button" class="glossary-term" data-term="${termId}">${label}</button>`
  );
}
