import React, { useEffect, useState } from 'react';

interface ScrollProgressBarProps {
  routeKey: string;
}

/**
 * Subtle 2px top scroll-progress indicator across long editorial views.
 */
export const ScrollProgressBar: React.FC<ScrollProgressBarProps> = ({ routeKey }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 24) {
        setProgress(0);
        return;
      }
      const ratio = Math.min(1, Math.max(0, scrollTop / docHeight));
      setProgress(ratio);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [routeKey]);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[70] h-[2px] pointer-events-none bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-sky-400/70 via-white/85 to-sky-300/80 origin-left transition-transform duration-150 ease-out"
        style={{
          transform: `scaleX(${progress})`,
          opacity: progress > 0.01 ? 1 : 0,
        }}
      />
    </div>
  );
};
