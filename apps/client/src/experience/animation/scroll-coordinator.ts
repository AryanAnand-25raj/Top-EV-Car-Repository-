import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

let scrollTriggerRegistered = false;

function ensureScrollTriggerRegistered(): void {
  if (scrollTriggerRegistered) return;
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
  gsap.registerPlugin(ScrollTrigger);
  scrollTriggerRegistered = true;
}

export interface ScrollStateSnapshot {
  progress: number;
  velocity: number;
  isReducedMotion: boolean;
}

export interface ScrollCoordinatorOptions {
  triggerElement: HTMLElement;
  reducedMotion: boolean;
  onProgress?: (snapshot: ScrollStateSnapshot) => void;
  /** Injectable constructors for deterministic unit tests */
  createLenis?: () => LenisLike;
}

export interface LenisLike {
  on: (event: 'scroll', cb: (...args: unknown[]) => void) => void;
  raf: (timeMs: number) => void;
  scrollTo: (target: number, options?: { immediate?: boolean }) => void;
  destroy: () => void;
  velocity?: number;
}

export interface ScrollCoordinatorHandle {
  readonly state: ScrollStateSnapshot;
  readonly usesLenis: boolean;
  readonly hasInternalRaf: boolean;
  scrollToProgress: (p: number) => void;
  refresh: () => void;
  destroy: () => void;
}

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function computeNativeProgress(triggerElement: HTMLElement): number {
  if (typeof window === 'undefined') return 0;
  const rect = triggerElement.getBoundingClientRect();
  const totalScrollable = Math.max(triggerElement.offsetHeight - window.innerHeight, 1);
  const scrolled = Math.max(0, -rect.top);
  return clampProgress(scrolled / totalScrollable);
}

/**
 * Single synchronized scroll timing coordinator combining Lenis and GSAP ScrollTrigger.
 *
 * Guarantees:
 * - Lenis is initialized with `autoRaf: false` so it never spawns a competing RAF loop.
 * - `gsap.ticker` drives `lenis.raf(time * 1000)` and `lenis.on('scroll', ScrollTrigger.update)` keeps
 *   ScrollTrigger synchronized on the same frame.
 * - When `reducedMotion` is enabled, Lenis smooth inertia is bypassed completely and
 *   native browser scroll drives normalized progress `p ∈ [0, 1]`.
 */
export function createScrollCoordinator(
  options: ScrollCoordinatorOptions
): ScrollCoordinatorHandle {
  const { triggerElement, reducedMotion, onProgress, createLenis } = options;

  const state: ScrollStateSnapshot = {
    progress: 0,
    velocity: 0,
    isReducedMotion: reducedMotion,
  };

  let lenis: LenisLike | null = null;
  let tickerFn: ((time: number) => void) | null = null;
  let scrollTriggerInstance: ScrollTrigger | null = null;
  let nativeScrollHandler: (() => void) | null = null;
  let destroyed = false;

  const emit = (progress: number, velocity = 0) => {
    state.progress = clampProgress(progress);
    state.velocity = velocity;
    onProgress?.({ ...state });
  };

  if (reducedMotion) {
    // Reduced-motion path: bypass Lenis entirely and read native browser scroll position.
    nativeScrollHandler = () => {
      if (destroyed) return;
      emit(computeNativeProgress(triggerElement), 0);
    };
    window.addEventListener('scroll', nativeScrollHandler, { passive: true });
    window.addEventListener('resize', nativeScrollHandler, { passive: true });
    emit(computeNativeProgress(triggerElement), 0);
  } else {
    ensureScrollTriggerRegistered();
    lenis = createLenis
      ? createLenis()
      : (new Lenis({
          autoRaf: false,
          smoothWheel: true,
          lerp: 0.09,
        }) as unknown as LenisLike);

    lenis.on('scroll', ScrollTrigger.update);

    tickerFn = (timeSec: number) => {
      lenis?.raf(timeSec * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    scrollTriggerInstance = ScrollTrigger.create({
      trigger: triggerElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        if (destroyed) return;
        emit(self.progress, lenis?.velocity ?? 0);
      },
    });

    // Also mirror native scroll fallback if ScrollTrigger hasn't ticked in synthetic environments.
    nativeScrollHandler = () => {
      if (destroyed) return;
      ScrollTrigger.update();
    };
    window.addEventListener('scroll', nativeScrollHandler, { passive: true });
  }

  return {
    get state() {
      return state;
    },
    get usesLenis() {
      return lenis !== null;
    },
    get hasInternalRaf() {
      return false;
    },
    scrollToProgress(targetP: number) {
      const clamped = clampProgress(targetP);
      const totalScrollable = Math.max(triggerElement.offsetHeight - window.innerHeight, 0);
      const top = triggerElement.offsetTop + clamped * totalScrollable;
      if (lenis && !reducedMotion) {
        lenis.scrollTo(top, { immediate: false });
      } else {
        window.scrollTo({ top, behavior: 'auto' });
        emit(clamped, 0);
      }
    },
    refresh() {
      if (!reducedMotion) {
        ScrollTrigger.refresh();
      } else {
        emit(computeNativeProgress(triggerElement), 0);
      }
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (tickerFn) {
        gsap.ticker.remove(tickerFn);
        tickerFn = null;
      }
      if (scrollTriggerInstance) {
        scrollTriggerInstance.kill();
        scrollTriggerInstance = null;
      }
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      if (nativeScrollHandler) {
        window.removeEventListener('scroll', nativeScrollHandler);
        window.removeEventListener('resize', nativeScrollHandler);
        nativeScrollHandler = null;
      }
    },
  };
}
