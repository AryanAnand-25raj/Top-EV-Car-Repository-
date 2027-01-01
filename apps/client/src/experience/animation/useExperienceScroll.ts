import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createScrollCoordinator, type ScrollCoordinatorHandle } from './scroll-coordinator.js';

export interface UseExperienceScrollResult {
  /** High-frequency ref read directly by R3F `useFrame` without causing React re-renders */
  progressRef: React.MutableRefObject<number>;
  /** Synchronized normalized progress `p ∈ [0, 1]` for HUD/chapter components */
  progress: number;
  playing: boolean;
  toggleDrive: () => void;
  scrollToProgress: (p: number) => void;
}

export function useExperienceScroll(
  containerRef: React.RefObject<HTMLElement | null>,
  reducedMotion: boolean
): UseExperienceScrollResult {
  const [playing, setPlaying] = useState(false);
  const progressRef = useRef<number>(0);
  const handleRef = useRef<ScrollCoordinatorHandle | null>(null);
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const coordinator = createScrollCoordinator({
      triggerElement: el,
      reducedMotion,
      onProgress: (snapshot) => {
        progressRef.current = snapshot.progress;
        setProgress(snapshot.progress);
      },
    });
    handleRef.current = coordinator;

    return () => {
      coordinator.destroy();
      handleRef.current = null;
    };
  }, [containerRef, reducedMotion]);

  useEffect(() => {
    if (!playing) return;
    const stop = () => setPlaying(false);
    const coordinator = handleRef.current;
    if (reducedMotion || !coordinator) {
      stop();
      return;
    }
    const start = progressRef.current >= 0.99 ? 0 : progressRef.current;
    const playhead = { p: start };
    // Use the existing GSAP clock. Manual input immediately hands control back.
    const tour = gsap.to(playhead, {
      p: 1,
      ease: 'none',
      duration: 32 * (1 - start),
      onUpdate: () => coordinator.scrollToProgress(playhead.p, true),
      onComplete: stop,
    });
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'visibilitychange'];
    const interrupt = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('[data-drive-play]')) return;
      stop();
    };
    events.forEach((name) => document.addEventListener(name, interrupt, { passive: true }));
    return () => {
      tour.kill();
      events.forEach((name) => document.removeEventListener(name, interrupt));
    };
  }, [playing, reducedMotion]);

  const scrollToProgress = useCallback((p: number) => {
    setPlaying(false);
    handleRef.current?.scrollToProgress(p);
  }, []);

  return {
    progressRef,
    progress,
    playing,
    toggleDrive: () => setPlaying((prev) => !prev),
    scrollToProgress,
  };
}
