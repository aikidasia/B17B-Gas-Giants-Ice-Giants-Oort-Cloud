import type { ConceptCard } from './types';

export interface TutorialStep {
  id: string;
  title: string;
  body: string;
  highlightSelector: string;
  actionHint: string;
}

export const MISSION1_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Step 1/4: Raw Spacecraft Filters',
    body: 'Space probes take sharp grayscale photos through Red, Green, and Blue glass filters. Look at the planet—the 3 frames drifted while the probe flew past Jupiter!',
    highlightSelector: '#viewport-panel',
    actionHint: 'Click Next to start aligning the Red filter.'
  },
  {
    id: 'align',
    title: 'Step 2/4: Fix Spacecraft Drift',
    body: 'Use the X / Y Drift sliders—or drag directly on Jupiter—until the Red frame lines up cleanly with the planet edge.',
    highlightSelector: '.channel-card.selected .align-group',
    actionHint: 'Try moving the X & Y sliders toward 0 px.'
  },
  {
    id: 'exposure',
    title: 'Step 3/4: Correct Exposure Drift',
    body: 'Sometimes a filter snapshot is too dim or too bright. Slide Exposure into the green optimal zone until the channel badge locks green!',
    highlightSelector: '.channel-card.selected .exposure-group',
    actionHint: 'Tune Exposure near 1.00× until LOCKED appears.'
  },
  {
    id: 'calibrate',
    title: 'Step 4/4: Calibrate & Unlock Trivia',
    body: 'Lock all channels to push Calibration Accuracy above 90%, test the Blink button to compare Raw vs. Calibrated, then press Calibrate & Analyze!',
    highlightSelector: '#calibrate-btn',
    actionHint: 'Reach 90%+ accuracy for Gold Bonus & Jupiter Trivia!'
  }
];

export const GLOSSARY: Record<string, ConceptCard> = {
  true_color: {
    id: 'true_color',
    badge: 'VIEW MODE',
    title: 'True Human-Eye Color',
    body: 'Combines Red, Green, and Blue filters the same way human eyes see light. It shows what an astronaut looking out a spaceship window would naturally see.',
    tip: 'Great for Jupiter’s warm rust and cream clouds!'
  },
  false_color: {
    id: 'false_color',
    badge: 'VIEW MODE',
    title: 'False-Color Science Map',
    body: 'Assigns bright colors to invisible wavelengths like Ultraviolet (340 nm), Methane-Band (890 nm), and Infrared (1600 nm). It isn’t "fake"—it translates hidden chemistry and cloud heights into colors our eyes can study!',
    tip: 'Essential for spotting hidden storms on Uranus and Neptune.'
  },
  blink: {
    id: 'blink',
    badge: 'LAB TOOL',
    title: 'Compare / Blink Comparator',
    body: 'Astronomers rapidly flip ("blink") between raw uncalibrated probe data and their calibrated composite to double-check that storm bands and edges are sharper.',
    tip: 'Tap Blink (or press B) anytime to compare before and after.'
  },
  drift: {
    id: 'drift',
    badge: 'CALIBRATION TERM',
    title: 'Spacecraft Motion Drift',
    body: 'Spacecraft zoom past planets at tens of thousands of miles per hour while the planet spins beneath them. Each filter snapshot lands a few pixels shifted and must be aligned.',
    tip: 'Drag on the planet or nudge X/Y sliders to align each channel.'
  },
  exposure: {
    id: 'exposure',
    badge: 'CALIBRATION TERM',
    title: 'Exposure Drift',
    body: 'Filters let different amounts of sunlight through, so one raw frame can look washed-out while another looks dim. Adjusting Exposure balances brightness accurately.',
    tip: 'Watch the channel readout change from DIM or BRIGHT to OPTIMAL.'
  }
};
