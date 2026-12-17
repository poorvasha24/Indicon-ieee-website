export type IntroPhase = 'playing' | 'exiting' | 'done';

export const INTRO_AUTO_EXIT_MS = 3300;
export const INTRO_EXIT_TRANSITION_MS = 850;

export const INTRO_LOGO_ALT = 'IEEE Education Society';

export function beginIntroExit(phase: IntroPhase): IntroPhase {
  return phase === 'playing' ? 'exiting' : phase;
}

export function finishIntroExit(phase: IntroPhase): IntroPhase {
  return phase === 'exiting' ? 'done' : phase;
}
