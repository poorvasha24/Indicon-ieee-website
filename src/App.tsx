import { useCallback, useEffect, useRef, useState } from 'react';
import { ArchiveOverlay } from './components/ArchiveOverlay';
import { IntroPreloader } from './components/IntroPreloader';
import {
  INTRO_AUTO_EXIT_MS,
  INTRO_EXIT_TRANSITION_MS,
  IntroPhase,
  beginIntroExit,
  finishIntroExit,
} from './components/introTiming';
import {
  AlcoveController,
  SceneUiSnapshot,
  mountAlcoveScene,
} from './scene/alcoveScene';

const INITIAL_UI: SceneUiSnapshot = {
  mode: 'shelf',
  selectedYear: null,
  hoveredYear: null,
  activeBook: null,
  hoveredBook: null,
};

type CurtainPhase = 'opaque' | 'fading' | 'done';

export default function App() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const goldOverlayRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<AlcoveController | null>(null);
  const exitDoneTimerRef = useRef<number>(0);

  const [ui, setUi] = useState<SceneUiSnapshot>(INITIAL_UI);
  const [fallbackError, setFallbackError] = useState<string | null>(null);
  const [curtainPhase, setCurtainPhase] = useState<CurtainPhase>('opaque');
  const [sceneReady, setSceneReady] = useState(false);
  const [introPhase, setIntroPhase] = useState<IntroPhase>('playing');

  const triggerIntroExit = useCallback(() => {
    controllerRef.current?.setSuspended(false);
    setIntroPhase((prev) => beginIntroExit(prev));
    window.clearTimeout(exitDoneTimerRef.current);
    exitDoneTimerRef.current = window.setTimeout(() => {
      setIntroPhase((prev) => finishIntroExit(prev));
    }, INTRO_EXIT_TRANSITION_MS + 150);
  }, []);

  useEffect(() => {
    controllerRef.current?.setSuspended(sceneReady && introPhase === 'playing');
  }, [sceneReady, introPhase]);

  useEffect(() => {
    if (!sceneReady) return;
    const autoTimer = window.setTimeout(() => {
      triggerIntroExit();
    }, INTRO_AUTO_EXIT_MS);

    return () => {
      window.clearTimeout(autoTimer);
    };
  }, [sceneReady, triggerIntroExit]);

  useEffect(() => {
    return () => {
      window.clearTimeout(exitDoneTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const container = viewportRef.current;
    if (!container) return;

    let cancelled = false;
    let settleTimer = 0;
    let hideTimer = 0;

    const triggerEntranceReveal = () => {
      if (cancelled) return;
      settleTimer = window.setTimeout(() => {
        if (cancelled) return;
        setCurtainPhase((prev) => (prev === 'opaque' ? 'fading' : prev));
        hideTimer = window.setTimeout(() => {
          if (!cancelled) setCurtainPhase('done');
        }, 1350);
      }, 100);
    };

    const boot = async () => {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise<void>((resolve) => window.setTimeout(resolve, 900)),
        ]);
      }
      if (cancelled) return;

      const controller = mountAlcoveScene(container, {
        onUiChange: (snapshot) => {
          if (cancelled) return;
          setUi(snapshot);
        },
        onGoldOverlayOpacity: (opacity) => {
          if (goldOverlayRef.current) {
            goldOverlayRef.current.style.opacity = opacity.toFixed(4);
          }
        },
        onSceneReady: () => {
          if (!cancelled) setSceneReady(true);
          triggerEntranceReveal();
        },
        onFallback: (msg) => {
          if (!cancelled) {
            setFallbackError(msg);
            setSceneReady(true);
            setCurtainPhase('done');
          }
        },
        onRestored: () => {
          if (!cancelled) setFallbackError(null);
        },
      });
      controllerRef.current = controller;
    };

    void boot();

    return () => {
      cancelled = true;
      window.clearTimeout(settleTimer);
      window.clearTimeout(hideTimer);
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        controllerRef.current?.resetView();
      } else if (e.key === 'Escape') {
        controllerRef.current?.returnToShelf();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <main
      className="relative w-full h-full"
      data-mode={ui.mode}
      data-selected-year={ui.selectedYear ?? ''}
      data-entrance={curtainPhase}
      data-intro={introPhase}
    >
      <div
        ref={viewportRef}
        id="viewport"
        className={`alcove-viewport${curtainPhase === 'opaque' ? ' entrance-initial' : curtainPhase === 'fading' ? ' entrance-settling' : ''}`}
        data-testid="alcove-viewport"
        aria-label="Interactive 3D IEEE Education Society Library Alcove"
      />

      <div
        ref={goldOverlayRef}
        className="gold-burst-screen"
        data-testid="gold-burst-overlay"
        aria-hidden="true"
      />

      {curtainPhase !== 'done' && (
        <div
          className={`scene-entrance-curtain${curtainPhase === 'fading' ? ' fading' : ''}`}
          data-testid="scene-entrance-curtain"
          aria-hidden="true"
          onTransitionEnd={(e) => {
            if (e.propertyName === 'opacity' && curtainPhase === 'fading') {
              setCurtainPhase('done');
            }
          }}
        />
      )}

      <IntroPreloader
        phase={introPhase}
        active={sceneReady}
        onExitTransitionEnd={() => {
          window.clearTimeout(exitDoneTimerRef.current);
          setIntroPhase((prev) => finishIntroExit(prev));
        }}
      />

      {ui.mode === 'illuminated' && ui.selectedYear && (
        <ArchiveOverlay
          year={ui.selectedYear}
          onCloseBook={() => controllerRef.current?.returnToShelf()}
        />
      )}

      {fallbackError && (
        <div className="fallback-banner" role="alert">
          <div className="fallback-card">
            <h1>3D Alcove Unavailable</h1>
            <p>{fallbackError}</p>
          </div>
        </div>
      )}
    </main>
  );
}
