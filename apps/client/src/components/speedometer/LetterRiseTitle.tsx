import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export interface LetterRiseTitleProps {
  text: string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Giant editorial title that animates letter-by-letter out of an overflow mask
 * grouped strictly by word so words never break awkwardly mid-word, while
 * preserving a single clean accessible heading string for screen readers.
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

  const words = text.split(' ');

  return (
    <h1 ref={containerRef} className={`${className} letter-rise-title`} aria-label={text}>
      {words.map((word, wIdx) => (
        <span key={`${wIdx}-${word}`} className="letter-rise-word" aria-hidden="true">
          {Array.from(word).map((char, cIdx) => (
            <span key={`${wIdx}-${cIdx}-${char}`} className="letter-rise-mask">
              <span data-letter-char="" className="letter-rise-char">
                {char}
              </span>
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
