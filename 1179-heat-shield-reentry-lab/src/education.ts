import { BadgeId, ConceptId } from './types';

export interface TutorialStep {
  title: string;
  body: string;
  tip: string;
  highlight: 'mission' | 'angle' | 'shield' | 'launch';
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome, Entry Engineer!',
    body: 'Space probes arrive at planets moving tens of thousands of kilometers per hour. Instead of burning rocket fuel to brake, we use the planet’s own atmosphere to slow down!',
    tip: 'Start with Earth to learn the controls, then unlock Mars, Titan, Venus, and the extreme 47.8 km/s Jupiter entry.',
    highlight: 'mission',
  },
  {
    title: '1. Choose the Entry Corridor',
    body: 'The Entry Angle sets how steeply your probe dives into the atmosphere. Too shallow and the probe bounces off into space (“Skip-Out”). Too steep and the air slams into it too hard!',
    tip: 'Use the dashed green corridor arc on screen as your engineering guide.',
    highlight: 'angle',
  },
  {
    title: '2. Size the Ablative Heat Shield',
    body: 'A carbon-phenolic heat shield protects the probe by slowly charring and vaporizing (“ablating”) to carry scorching heat away. Thicker shields last longer, but extra weight makes the probe harder to slow down.',
    tip: 'Match shield thickness to the planet’s speed—Jupiter needs a much thicker shield than Mars!',
    highlight: 'shield',
  },
  {
    title: '3. Launch & Inspect Telemetry',
    body: 'Watch your live Altitude, Velocity, G-Force, Plasma Temperature, and Shield Remaining during entry. After landing (or a fiery test!), review the Telemetry Report and play the Slow-Motion Replay.',
    tip: 'Click LAUNCH PROBE whenever you are ready to run your first atmospheric entry!',
    highlight: 'launch',
  },
];

export interface ConceptInfo {
  id: ConceptId;
  title: string;
  tagline: string;
  explanation: string;
  realLife: string;
}

export const CONCEPTS: Record<ConceptId, ConceptInfo> = {
  entry_corridor: {
    id: 'entry_corridor',
    title: 'Entry Corridor',
    tagline: 'The narrow “Goldilocks” zone in the sky',
    explanation:
      'Every planet has a safe slice of angles for entering its atmosphere. Aim too shallow and the probe skips back into space; aim too steep and intense air pressure crushes or melts the craft.',
    realLife:
      'For Apollo astronauts returning from the Moon, hitting Earth’s entry corridor was like aiming a paper airplane through a 40-kilometer window from 384,000 kilometers away.',
  },
  bow_shock: {
    id: 'bow_shock',
    title: 'Plasma Bow Shock',
    tagline: 'A glowing cushion of superheated gas',
    explanation:
      'A blunt heat shield pushes a detached shock wave of compressed air ahead of the probe. The air gets so hot its atoms strip apart into glowing plasma—keeping most of the heat slightly off the surface!',
    realLife:
      'Engineers deliberately use round, blunt noses instead of pointy cones so the bow shock stands off the vehicle and carries heat around the sides.',
  },
  ablation: {
    id: 'ablation',
    title: 'Heat-Shield Ablation',
    tagline: 'Sacrificing layers to stay cool inside',
    explanation:
      'An ablative shield (like carbon-phenolic resin) intentionally chars, melts, and vaporizes layer by layer. The escaping gas absorbs huge amounts of thermal energy and blows it away into the wake.',
    realLife:
      'Even when the outside plasma glows hotter than lava—or hotter than the Sun on Jupiter—the instruments just centimeters behind the ablative shield stay near room temperature.',
  },
  g_force: {
    id: 'g_force',
    title: 'Aerodynamic G-Force',
    tagline: 'How hard the atmosphere slams the brakes',
    explanation:
      '1 g is the normal pull of Earth’s gravity. During atmospheric braking, air drag pushes back so hard that a probe can feel 10 g’s on Earth or over 200 g’s on Jupiter—meaning everything inside temporarily weighs 200 times more!',
    realLife:
      'Crewed capsules stay below ~8–12 g’s to protect astronauts, while sturdy robotic probes like Galileo at Jupiter are built to survive 230 g’s.',
  },
  skip_reentry: {
    id: 'skip_reentry',
    title: 'Skip-Out Trajectory',
    tagline: 'Bouncing off the atmosphere like a flat stone',
    explanation:
      'When a fast probe enters at too shallow an angle, the planet curves away underneath it while upper-atmosphere lift pushes it upward. The probe skips back out into deep space!',
    realLife:
      'Controlled “skip-entry” maneuvers are actually used by modern capsules to extend landing range—but an accidental skip-out can strand a probe in orbit.',
  },
  radiative_heating: {
    id: 'radiative_heating',
    title: 'Radiative Shock Heating',
    tagline: 'Blinding plasma light hotter than the Sun',
    explanation:
      'At extreme speeds (like Venus or Jupiter at 47.8 km/s), the violet-cyan plasma bow shock glows so fiercely that pure light radiation cooks the heat shield faster than hot air contact alone!',
    realLife:
      'At Jupiter, radiative heating turned the shock layer hotter than the surface of the Sun (~15,000 K), requiring heavy carbon-phenolic shielding.',
  },
};

export interface BadgeInfo {
  id: BadgeId;
  name: string;
  description: string;
  icon: string;
}

export const BADGES: Record<BadgeId, BadgeInfo> = {
  mission_cleared: {
    id: 'mission_cleared',
    name: 'Safe Entry',
    description: 'Completed atmospheric entry without skipping out or failing.',
    icon: '★',
  },
  corridor_ace: {
    id: 'corridor_ace',
    name: 'Corridor Ace',
    description: 'Kept peak deceleration comfortably below 72% of structural G-limit.',
    icon: '◎',
  },
  thermal_survivor: {
    id: 'thermal_survivor',
    name: 'Thermal Survivor',
    description: 'Landed with at least 25% of the ablative heat shield intact.',
    icon: '◆',
  },
  minimalist_shield: {
    id: 'minimalist_shield',
    name: 'Minimalist Shield',
    description: 'Succeeded with a lean, mass-saving heat shield design.',
    icon: '⚡',
  },
};
