import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export const SPEED_STREAK_COUNT = 3 as const;
export const SPEED_STREAK_STAGGER_SECONDS = 0.08 as const;
export const SPEED_STREAK_DURATION_SECONDS = 0.62 as const;

export interface SpeedStreaksProps {
  /** Changes whenever a new vehicle enters to re-trigger the 3-bar wipe */
  triggerKey: string | number;
  color: string;
  reducedMotion?: boolean;
}

const STREAK_INDICES = [0, 1, 2] as const;

/**
 * Renders exactly 3 thin horizontal speed-streak bars in the entering vehicle's
 * brand/profile accent color, animating `scaleX(1) -> scaleX(0)` with
 * `transformOrigin: 'right center'`, `ease: 'power3.out'`, and exact `0.08s` stagger.
 */
export function SpeedStreaks({
  triggerKey,
  color,
  reducedMotion = false,
}: SpeedStreaksProps) {
  const barRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const bars = barRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (bars.length === 0) return;

    if (reducedMotion) {
      gsap.set(bars, { scaleX: 0, opacity: 0, transformOrigin: 'right center' });
      return;
    }

    const tween = gsap.fromTo(
      bars,
      {
        scaleX: 1,
        opacity: 0.92,
        transformOrigin: 'right center',
      },
      {
        scaleX: 0,
        opacity: 0,
        duration: SPEED_STREAK_DURATION_SECONDS,
        ease: 'power3.out',
        stagger: SPEED_STREAK_STAGGER_SECONDS,
        overwrite: 'auto',
      }
    );

    return () => {
      tween.kill();
    };
  }, [triggerKey, color, reducedMotion]);

  return (
    <div
      className="speed-streaks-layer"
      aria-hidden="true"
      data-testid="speed-streaks"
      data-streak-color={color}
      data-stagger-seconds={SPEED_STREAK_STAGGER_SECONDS}
    >
      {STREAK_INDICES.map((index) => (
        <div
          key={index}
          ref={(el) => {
            barRefs.current[index] = el;
          }}
          className="speed-streak-bar"
          data-testid="speed-streak-bar"
          data-streak-index={index}
          data-stagger-delay={(index * SPEED_STREAK_STAGGER_SECONDS).toFixed(2)}
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${color} 45%, #ffffff 100%)`,
            boxShadow: `0 0 22px ${color}`,
            transformOrigin: 'right center',
          }}
        />
      ))}
    </div>
  );
}
