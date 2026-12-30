import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Bidirectional scroll-triggered reveal powered by IntersectionObserver.
 * Animates smoothly as elements enter from below (scrolling down) or
 * from above (scrolling back up), while honoring `prefers-reduced-motion`.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delayMs = 0,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [visible, setVisible] = useState<boolean>(reducedMotion);
  const [enterDirection, setEnterDirection] = useState<'down' | 'up'>('down');

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
          } else {
            const rect = entry.boundingClientRect;
            // Only reset when clearly outside the viewport to prevent edge flicker
            if (rect.top >= window.innerHeight - 10) {
              setEnterDirection('down');
              setVisible(false);
            } else if (rect.bottom <= 10) {
              setEnterDirection('up');
              setVisible(false);
            }
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '-12px 0px -12px 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const directionClass = enterDirection === 'up' ? 'from-top' : 'from-bottom';

  return (
    <div
      ref={ref}
      style={visible && delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`reveal-block ${directionClass} ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
