import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createScrollCoordinator,
  type ScrollCoordinatorHandle,
} from './scroll-coordinator.js';

export interface UseExperienceScrollResult {
  /** High-frequency ref read directly by R3F `useFrame` without causing React re-renders */
  progressRef: React.MutableRefObject<number>;
  /** Synchronized normalized progress `p ∈ [0, 1]` for HUD/chapter components */
  progress: number;
  scrollToProgress: (p: number) => void;
}

export function useExperienceScroll(
  containerRef: React.RefObject<HTMLElement | null>,
  reducedMotion: boolean
): UseExperienceScrollResult {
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
        setProgress((prev) =>
          Math.abs(prev - snapshot.progress) > 0.0025 ? snapshot.progress : prev
        );
      },
    });
    handleRef.current = coordinator;

    return () => {
      coordinator.destroy();
      handleRef.current = null;
    };
  }, [containerRef, reducedMotion]);

  const scrollToProgress = useCallback((p: number) => {
    handleRef.current?.scrollToProgress(p);
  }, []);

  return {
    progressRef,
    progress,
    scrollToProgress,
  };
}
