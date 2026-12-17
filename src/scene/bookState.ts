export type ExperienceMode =
  | 'shelf'
  | 'focused'
  | 'opening'
  | 'illuminated'
  | 'closing';

export interface BookSpec {
  year: string;
  title: string;
  eraNote: string;
  color: string;
  accent: string;
  x: number;
  shelfY: number;
}

export const BOOK_DIMENSIONS = {
  width: 0.96,
  height: 1.62,
  thickness: 0.44,
  boardThickness: 0.042,
  baseRotY: 0.54,
  baseZ: 0.02,
} as const;

export const SHELF_LAYOUT = {
  lowerTopY: 0.62,
  upperTopY: 2.82,
  cameraCenterY: 2.95,
  baseCameraZ: 10.65,
  focusCameraZ: 9.95,
} as const;

export const BOOKS_SPEC: readonly BookSpec[] = [
  {
    year: '2022',
    title: 'Forest Edition',
    eraNote: 'Global Collaborative Learning Ecosystems',
    color: '#1f4b2c',
    accent: '#2d6b3f',
    x: -0.88,
    shelfY: SHELF_LAYOUT.upperTopY,
  },
  {
    year: '2023',
    title: 'Navy Edition',
    eraNote: 'Frontiers in Computing & Engineering Curricula',
    color: '#182948',
    accent: '#263f6e',
    x: 0.88,
    shelfY: SHELF_LAYOUT.upperTopY,
  },
  {
    year: '2024',
    title: 'Cognac Edition',
    eraNote: 'AI-Augmented Classrooms & Ethics in Practice',
    color: '#733c19',
    accent: '#995326',
    x: -1.55,
    shelfY: SHELF_LAYOUT.lowerTopY,
  },
  {
    year: '2025',
    title: 'Royal Purple Edition',
    eraNote: 'Cross-Disciplinary Accreditation & Research',
    color: '#3f1c52',
    accent: '#5b2975',
    x: 0.0,
    shelfY: SHELF_LAYOUT.lowerTopY,
  },
  {
    year: '2026',
    title: 'Teal Edition',
    eraNote: 'Next-Generation Society Archive & Vision',
    color: '#13525b',
    accent: '#1e7582',
    x: 1.55,
    shelfY: SHELF_LAYOUT.lowerTopY,
  },
] as const;

export interface ExperienceState {
  mode: ExperienceMode;
  selectedYear: string | null;
  hoveredYear: string | null;
  openElapsed: number;
  closeElapsed: number;
}

export const OPENING_DURATION_SEC = 3.1;
export const CLOSING_DURATION_SEC = 1.25;
export const MAX_COVER_HINGE_RAD = -2.55; // ~ -146 deg around left spine edge

export function createInitialExperienceState(): ExperienceState {
  return {
    mode: 'shelf',
    selectedYear: null,
    hoveredYear: null,
    openElapsed: 0,
    closeElapsed: 0,
  };
}

export function getActiveBooksSpec(
  archives: Record<string, { events: readonly unknown[] }>
): BookSpec[] {
  return BOOKS_SPEC.filter(
    (book) => (archives[book.year]?.events.length ?? 0) > 0
  );
}

export function handleShelfPointerClick(
  state: ExperienceState,
  clickedBookYear: string | null,
  availableBooks: readonly BookSpec[] = BOOKS_SPEC
): ExperienceState {
  if (state.mode === 'shelf') {
    if (!clickedBookYear) return state;
    const valid = availableBooks.some((b) => b.year === clickedBookYear);
    if (!valid) return state;
    return {
      ...state,
      mode: 'focused',
      selectedYear: clickedBookYear,
      openElapsed: 0,
      closeElapsed: 0,
    };
  }

  if (state.mode === 'focused') {
    if (clickedBookYear && clickedBookYear === state.selectedYear) {
      return {
        ...state,
        mode: 'opening',
        openElapsed: 0,
        closeElapsed: 0,
      };
    }
    return {
      ...state,
      mode: 'shelf',
      selectedYear: null,
      openElapsed: 0,
      closeElapsed: 0,
    };
  }

  return state;
}

export function returnToShelf(state: ExperienceState): ExperienceState {
  if (state.mode === 'shelf' && state.selectedYear === null) {
    return state;
  }
  if (state.mode === 'illuminated' || state.mode === 'opening') {
    return {
      ...state,
      mode: 'closing',
      closeElapsed: 0,
    };
  }
  return {
    ...state,
    mode: 'shelf',
    selectedYear: null,
    openElapsed: 0,
    closeElapsed: 0,
  };
}

export function advanceOpeningState(
  state: ExperienceState,
  deltaSeconds: number
): ExperienceState {
  if (state.mode === 'opening') {
    const nextElapsed = Math.max(0, state.openElapsed + Math.max(0, deltaSeconds));
    if (nextElapsed >= OPENING_DURATION_SEC) {
      return {
        ...state,
        mode: 'illuminated',
        openElapsed: OPENING_DURATION_SEC,
      };
    }
    return {
      ...state,
      openElapsed: nextElapsed,
    };
  }

  if (state.mode === 'closing') {
    const nextClose = Math.max(0, state.closeElapsed + Math.max(0, deltaSeconds));
    if (nextClose >= CLOSING_DURATION_SEC) {
      return {
        ...state,
        mode: 'shelf',
        selectedYear: null,
        openElapsed: 0,
        closeElapsed: 0,
      };
    }
    return {
      ...state,
      closeElapsed: nextClose,
    };
  }

  return state;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function smoothstep01(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export interface OpeningTimeline {
  coverOpenT: number;
  hingeAngleRad: number;
  pageGlowT: number;
  lightBurstT: number;
  particlesT: number;
  screenFillT: number;
}

export function computeOpeningTimeline(openElapsed: number): OpeningTimeline {
  const coverOpenT = easeInOutCubic(openElapsed / 1.05);
  const hingeAngleRad = coverOpenT === 0 ? 0 : coverOpenT * MAX_COVER_HINGE_RAD;
  const pageGlowT = easeOutCubic((openElapsed - 0.18) / 0.88);
  const lightBurstT = easeInOutCubic((openElapsed - 0.36) / 1.85);
  const particlesT = clamp01((openElapsed - 0.32) / 2.45);
  const screenFillT = smoothstep01((openElapsed - 1.9) / 1.15);

  return {
    coverOpenT,
    hingeAngleRad,
    pageGlowT,
    lightBurstT,
    particlesT,
    screenFillT,
  };
}

export function computeClosingTimeline(closeElapsed: number): OpeningTimeline {
  const progress = clamp01(closeElapsed / CLOSING_DURATION_SEC);
  const screenFillT = 1 - smoothstep01(progress / 0.38);
  const coverCloseT = easeInOutCubic((progress - 0.16) / 0.72);
  const coverOpenT = 1 - coverCloseT;
  const hingeAngleRad = coverOpenT === 0 ? 0 : coverOpenT * MAX_COVER_HINGE_RAD;
  const pageGlowT = 1 - smoothstep01(progress / 0.7);
  const lightBurstT = 1 - smoothstep01(progress / 0.55);
  const particlesT = Math.max(0, 1 - progress * 1.6);

  return {
    coverOpenT,
    hingeAngleRad,
    pageGlowT,
    lightBurstT,
    particlesT,
    screenFillT,
  };
}

export interface FocusedBookPose {
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
}

export function computeFocusedBookPose(
  viewportAspect: number,
  openSlideT = 0
): FocusedBookPose {
  let scale = 1.14;
  if (viewportAspect < 0.72) {
    scale = 0.78;
  } else if (viewportAspect < 1.0) {
    scale = 0.94;
  }

  const slide = clamp01(openSlideT);
  return {
    x: slide * (0.28 * scale),
    y: SHELF_LAYOUT.cameraCenterY - BOOK_DIMENSIONS.height * scale * 0.5,
    z: 5.45,
    rotY: 0,
    scale,
  };
}
