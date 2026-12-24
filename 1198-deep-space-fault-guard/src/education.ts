import { ConceptEntry, ConceptId, TutorialStepDef } from './types';

export const CONCEPT_ORDER: ConceptId[] = [
  'bit_flip',
  'tmr',
  'majority_voter',
  'watchdog',
  'safe_mode',
];

export const CONCEPTS: Record<ConceptId, ConceptEntry> = {
  bit_flip: {
    id: 'bit_flip',
    shortLabel: 'Bit Flip',
    tag: 'SPACE RADIATION HAZARD',
    title: 'Cosmic-Ray Bit Flip',
    body: 'Computers store every instruction as tiny 1s and 0s called bits. Deep in space, high-energy cosmic rays zip right through spacecraft shielding and can knock a memory bit from a 1 into a 0 (or 0 into a 1)!',
    howItWorks:
      'In the game: Watch for glowing magenta cosmic rays striking Channels A, B, or C. A flipped channel turns red and sends scrambled data like "1010" instead of "1011". Tap a flipped CPU anytime to manually scrub it clean!',
    realWorld:
      'Real-World Link: Scientists call this a Single-Event Upset (SEU). Near Pluto, radio signals take over 9 hours round-trip to Earth, so a probe cannot wait for human engineers to fix a flipped bit.',
  },
  tmr: {
    id: 'tmr',
    shortLabel: 'Triple Redundancy',
    tag: 'FAULT-TOLERANT DESIGN',
    title: 'Triple-Modular Redundancy (TMR)',
    body: 'Instead of trusting just one flight computer, deep-space probes run three identical computers (Channels A, B, and C) side by side doing the exact same math at the exact same time.',
    howItWorks:
      'In the game: All three CPU modules send matching binary packets across the circuit board. If one computer gets hit by a cosmic ray, the other two still hold the true answer.',
    realWorld:
      'Real-World Link: Aerospace engineers build triple redundancy into rockets, satellites, and deep-space probes so a single radiation strike never ruins a billion-dollar mission.',
  },
  majority_voter: {
    id: 'majority_voter',
    shortLabel: 'Majority Voter',
    tag: 'ERROR-CORRECTION GATE',
    title: 'Majority Voter & Auto-Scrub',
    body: 'A Majority Voter compares the answers from Channels A, B, and C. If two computers agree and one disagrees, the Voter picks the 2-to-1 majority answer and ignores the flipped bit!',
    howItWorks:
      'In the game: When the Voter Gate is ON, single-bit flips are automatically outvoted and earn bonus points. With Auto-Scrub ON, the Voter also sends a green repair pulse back to heal the flipped CPU.',
    realWorld:
      'Real-World Link: Hardware voters check signals millions of times per second. Memory "scrubbing" rewrites the corrected value back into RAM before a second cosmic ray can hit another channel.',
  },
  watchdog: {
    id: 'watchdog',
    shortLabel: 'Watchdog Timer',
    tag: 'AUTONOMOUS GUARDIAN',
    title: 'Watchdog Timer',
    body: 'What if two channels flip at the same time and fool the Voter? A Watchdog Timer constantly listens for a healthy "heartbeat" from the flight computer. If the computer freezes or sends corrupted commands, the Watchdog steps in!',
    howItWorks:
      'In the game: Keep the Watchdog armed! When a critical error slips past the Voter, the Watchdog automatically catches it and triggers a protected Safe-Mode Reboot instead of letting the probe lose control.',
    realWorld:
      'Real-World Link: Watchdog timers are simple, ultra-reliable hardware countdown clocks used in spacecraft, medical devices, and cars to automatically restart frozen software.',
  },
  safe_mode: {
    id: 'safe_mode',
    shortLabel: 'Safe Mode',
    tag: 'AUTONOMOUS RECOVERY',
    title: 'Safe Mode & Earth Antenna Lock',
    body: 'When a serious fault happens billions of miles from home, the probe enters Safe Mode: it pauses science cameras, rotates its High-Gain Antenna to point straight at Earth, and runs a clean memory reboot.',
    howItWorks:
      'In the game: During Safe Mode, tap the High-Gain Antenna (or the amber button) to lock onto Earth—or enable the Auto Earth-Lock script so the spacecraft aims itself automatically while rebooting!',
    realWorld:
      'Real-World Link: Real outer-planet flyby probes have survived sudden Safe-Mode reboots days before closest approach, automatically re-pointing at Earth and returning to peak science right on schedule.',
  },
};

export const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    index: 0,
    tag: 'TUTORIAL 1 / 5 • COSMIC-RAY BIT FLIPS',
    body: 'A cosmic ray just flipped a bit on Channel B! Look at the red CPU module—click or tap CPU B directly on the board to scrub it clean.',
    conceptToShow: 'bit_flip',
  },
  {
    index: 1,
    tag: 'TUTORIAL 2 / 5 • MAJORITY VOTER GATE',
    body: 'Now turn ON the Voter Gate (bottom bar or tap the hexagonal Voter module) so Channels A, B, and C can outvote single-bit flips 2-to-1!',
    conceptToShow: 'majority_voter',
    highlightToggle: 'voterEnabled',
  },
  {
    index: 2,
    tag: 'TUTORIAL 3 / 5 • WATCH TMR IN ACTION',
    body: 'Great! A cosmic ray is incoming. Watch the Majority Voter outvote the bad bit automatically and send a green Auto-Scrub pulse back to heal the CPU.',
    conceptToShow: 'tmr',
  },
  {
    index: 3,
    tag: 'TUTORIAL 4 / 5 • WATCHDOG & SAFE MODE',
    body: 'Turn ON the Watchdog Timer so your probe can survive a critical Dual-Bit Storm when two channels flip at once!',
    conceptToShow: 'watchdog',
    highlightToggle: 'watchdogEnabled',
  },
  {
    index: 4,
    tag: 'TUTORIAL 5 / 5 • SAFE-MODE RECOVERY',
    body: 'Dual-Bit Storm! Safe Mode activated. Point the High-Gain Antenna at Earth (tap the Antenna or amber button) to finish the Clean Reboot!',
    conceptToShow: 'safe_mode',
  },
];
