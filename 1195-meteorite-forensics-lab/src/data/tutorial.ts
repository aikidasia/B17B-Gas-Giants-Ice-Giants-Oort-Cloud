import { SpecimenProgress, ToolId } from '../types';

export interface TutorialStepInfo {
  stepIndex: number;
  totalSteps: number;
  highlightTool?: ToolId;
  highlightClassify?: boolean;
  message: string;
}

export function getTutorialStep(
  specimenId: string,
  activeTool: ToolId,
  progress: SpecimenProgress,
  tutorialDone: boolean
): TutorialStepInfo | null {
  if (tutorialDone || specimenId !== 'alh01' || progress.classified) {
    return null;
  }

  if (!progress.microscopeDone) {
    if (activeTool !== 'microscope') {
      return {
        stepIndex: 1,
        totalSteps: 5,
        highlightTool: 'microscope',
        message: 'Select 1. Microscope to inspect the paper-thin slice of ALH-01.',
      };
    }
    const found = progress.taggedTargetIds.length;
    return {
      stepIndex: 1,
      totalSteps: 5,
      highlightTool: 'microscope',
      message: `Drag to scan the thin section & click the glowing rings to tag 3 micro-inclusions (${found}/3 found). Try toggling Polarized Light (XPL)!`,
    };
  }

  if (!progress.magnetismDone) {
    return {
      stepIndex: 2,
      totalSteps: 5,
      highlightTool: 'magnetism',
      message:
        activeTool === 'magnetism'
          ? 'Drag the neodymium magnet close to ALH-01 (or click "Run Magnetic Test") to measure its pull!'
          : 'Great eye! Next, open 2. Magnetism to test how much metal is hidden inside ALH-01.',
    };
  }

  if (!progress.densityDone) {
    return {
      stepIndex: 3,
      totalSteps: 5,
      highlightTool: 'density',
      message:
        activeTool === 'density'
          ? 'Click "1. Weigh Specimen" on the brass scale, then "2. Submerge in Water" to compute its density!'
          : 'Nice reading! Now open 3. Density to weigh ALH-01 and measure its water displacement.',
    };
  }

  if (!progress.spectrometerDone) {
    return {
      stepIndex: 4,
      totalSteps: 5,
      highlightTool: 'spectrometer',
      message:
        activeTool === 'spectrometer'
          ? 'Click "Fire Extraction Laser", then compare reference worlds below and click "Log Matching World"!'
          : 'Almost done! Open 4. Gas Spec to analyze trapped ancient gas bubbles inside ALH-01.',
    };
  }

  return {
    stepIndex: 5,
    totalSteps: 5,
    highlightClassify: true,
    message:
      'All 4 lab clues logged in your Journal! Click "Classify & Publish Report" to trace ALH-01 to its parent world.',
  };
}
