import type { ConceptId } from './types';

export interface TutorialStep {
  badge: string;
  title: string;
  body: string;
  vocab: string;
}

export interface ConceptCard {
  id: ConceptId;
  badge: string;
  title: string;
  body: string;
  vocab: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    badge: 'INTERACTIVE TUTORIAL • STEP 1 OF 3',
    title: 'Spot the Orbital Wiggles',
    body: 'Look at the glowing cyan dots along Uranus’s orbit. Each dot marks a year when Uranus drifted slightly away from its expected path. Tap or click at least 3 cyan dots to inspect which direction an invisible force is pulling Uranus!',
    vocab: '<strong>Orbital Residual:</strong> The tiny wobble between where a planet <em>should</em> be (dashed gold path) and where astronomers <em>actually</em> see it.',
  },
  {
    badge: 'INTERACTIVE TUTORIAL • STEP 2 OF 3',
    title: 'Rotate the Brass Astrolabe',
    body: 'Drag the golden brass astrolabe ring directly on the star chart—or use the Longitude & Mass sliders below—until your predicted gravity arrows line up with Uranus’s observed wiggles and reach over 85% Gravity Fit.',
    vocab: '<strong>Triangulation:</strong> Using multiple clues (several years of orbital tugs) to pinpoint the exact location of an unseen object.',
  },
  {
    badge: 'INTERACTIVE TUTORIAL • STEP 3 OF 3',
    title: 'Aim the Observatory Telescope',
    body: 'Once your coordinates are locked, look through the brass telescope eyepiece! Drag the night sky (or use arrow buttons) to find the steady cobalt-blue disc of Neptune—unlike twinkling stars, planets shine with calm, steady light.',
    vocab: '<strong>First-Night Discovery:</strong> In 1846, astronomers pointed a telescope at the exact spot predicted on paper and found Neptune within a single hour!',
  },
];

export const CONCEPT_CARDS: Record<ConceptId, ConceptCard> = {
  orbital_residuals: {
    id: 'orbital_residuals',
    badge: 'CONCEPT 1 • ORBITAL RESIDUALS',
    title: 'Why Is Uranus Wobbling?',
    body: 'After Uranus was discovered, astronomers carefully charted its path for decades. Yet year after year, Uranus sped up slightly, then slowed down—refusing to stay on its predicted gold line! Something massive and unseen had to be tugging on it from farther out in space.',
    vocab: '<strong>Plain English:</strong> An <em>orbital residual</em> is like noticing a sailboat drifting sideways even when the wheel is straight—a hidden current is pulling it!',
  },
  gravitational_perturbation: {
    id: 'gravitational_perturbation',
    badge: 'CONCEPT 2 • GRAVITATIONAL PERTURBATION',
    title: 'Invisible Gravity Tugs',
    body: 'Every planet pulls on every other planet through gravity. When Uranus approaches an unseen outer planet, gravity tugs it forward; after Uranus passes by, gravity pulls it backward. Now rotate your Brass Astrolabe and adjust the planet’s Mass until the Gravity Fit exceeds 85%!',
    vocab: '<strong>Gravitational Perturbation:</strong> A gentle gravitational tug from a neighboring planet that nudges an orbit slightly off-course.',
  },
  triangulation: {
    id: 'triangulation',
    badge: 'CONCEPT 3 • TELESCOPE TRIANGULATION',
    title: 'Scanning the Predicted Sector',
    body: 'Your math narrowed down the entire 360° sky to one tiny target sector! Pan the circular brass eyepiece around your predicted longitude. Background stars twinkle and stay pinpoint-sharp, while Neptune appears as a tiny, steady cobalt-blue disc.',
    vocab: '<strong>Celestial Longitude:</strong> A 0°–360° compass angle around the Sun that tells astronomers exactly where along the sky to point their telescope.',
  },
  supersonic_winds: {
    id: 'supersonic_winds',
    badge: 'CONCEPT 4 • SUPERSONIC METHANE WINDS',
    title: 'Fastest Winds in the Solar System!',
    body: 'Welcome to Neptune’s upper atmosphere! Even though Neptune is 30 times farther from the Sun than Earth, its internal heat drives screaming jet streams up to 2,100 km/h—faster than the speed of sound on Earth! Move your brass probe across 3 different latitude bands and click "Scan Reading".',
    vocab: '<strong>Methane Ice Clouds:</strong> Methane gas absorbs red sunlight and reflects deep blue light, giving Neptune its vivid cobalt color.',
  },
  great_dark_spot: {
    id: 'great_dark_spot',
    badge: 'CONCEPT 5 • THE GREAT DARK SPOT',
    title: 'Giant Transient Storms',
    body: 'You spotted a Great Dark Spot—an Earth-sized anti-cyclonic storm system! Unlike Jupiter’s centuries-old Great Red Spot, Neptune’s dark spots are transient: they form, drift across the blue clouds, and vanish within a few years.',
    vocab: '<strong>Transient Storm:</strong> A temporary giant hurricane in Neptune’s atmosphere framed by bright white high-altitude methane cirrus clouds.',
  },
};

export const GLOSSARY_ITEMS: Array<{ term: string; definition: string }> = [
  {
    term: 'Orbital Residual',
    definition: 'The tiny difference (wobble) between where gravity equations say a planet should be and where astronomers actually observe it.',
  },
  {
    term: 'Gravitational Perturbation',
    definition: 'The gentle gravitational pull that one planet exerts on another, causing small shifts in speed and orbital shape.',
  },
  {
    term: 'Triangulation & Astrolabe',
    definition: 'Using angles from multiple observations—measured with a graduated brass degree ring—to calculate the exact position of an unseen target.',
  },
  {
    term: 'Earth Mass (M⊕)',
    definition: 'A unit comparing a planet’s mass to Earth. Neptune is about 17 times as massive as Earth (17 M⊕)!',
  },
  {
    term: 'Supersonic Methane Winds',
    definition: 'High-speed atmospheric jet streams on Neptune reaching 2,100 km/h—faster than the speed of sound—whipping bright methane-ice clouds across the globe.',
  },
  {
    term: 'Great Dark Spot',
    definition: 'A massive, Earth-sized dark blue storm vortex on Neptune that forms and disappears over a few years.',
  },
];
