import { INTRO_LOGO_ALT, IntroPhase } from './introTiming';

interface IntroPreloaderProps {
  phase: IntroPhase;
  active: boolean;
  onExitTransitionEnd: () => void;
}

const INTRO_LOGO_SRC = '/assets/ieee-edusociety-logo.png';

export function IntroPreloader({
  phase,
  active,
  onExitTransitionEnd,
}: IntroPreloaderProps) {
  if (phase === 'done') return null;

  const isExiting = phase === 'exiting';

  return (
    <div
      className={`intro-preloader${active ? ' intro-active' : ''}${isExiting ? ' exiting' : ''}`}
      data-testid="intro-preloader"
      data-intro-phase={phase}
      data-intro-active={active ? 'true' : 'false'}
      role="region"
      aria-label={INTRO_LOGO_ALT}
      onTransitionEnd={(e) => {
        if (
          e.target === e.currentTarget &&
          e.propertyName === 'opacity' &&
          isExiting
        ) {
          onExitTransitionEnd();
        }
      }}
    >
      <div className="intro-preloader-ambient" aria-hidden="true" />

      <div className="intro-logo-stage">
        <img
          src={INTRO_LOGO_SRC}
          alt={INTRO_LOGO_ALT}
          className="intro-logo-img"
          draggable={false}
        />
        <div className="intro-logo-sheen" aria-hidden="true" />
      </div>
    </div>
  );
}
