import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export interface LetterRiseTitleProps {
  text: string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Giant editorial title that animates letter-by-letter out of an overflow mask
 * whenever the active EV changes, while preserving a single accessible heading
 * string for screen readers.
 */
export function LetterRiseTitle({
  text,
  reducedMotion = false,
  className = 'display-heading',
}: LetterRiseTitleProps) {
  const containerRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const chars = el.querySelectorAll<HTMLSpanElement>('[data-letter-char]');
    if (chars.length === 0) return;

    if (reducedMotion) {
      gsap.set(chars, { yPercent: 0, opacity: 1 });
      return;
    }

    const tween = gsap.fromTo(
      chars,
      { yPercent: 115, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.56,
        stagger: 0.024,
        ease: 'power3.out',
        overwrite: 'auto',
      }
    );

    return () => {
      tween.kill();
    };
  }, [text, reducedMotion]);

  return (
    <h1 ref={containerRef} className={`${className} letter-rise-title`} aria-label={text}>
      {Array.from(text).map((char, idx) => (
        <span key={`${idx}-${char}`} className="letter-rise-mask" aria-hidden="true">
          <span data-letter-char="" className="letter-rise-char">
            {char === ' ' ? '\u00A0' : char}
          </span>
        </span>
      ))}
    </h1>
  );
}
