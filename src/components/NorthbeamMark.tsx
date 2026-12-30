import React from 'react';

interface NorthbeamMarkProps {
  className?: string;
  accentBeam?: boolean;
}

/**
 * Minimalist geometric Northbeam studio mark.
 * Uses currentColor so it adapts cleanly across dark obsidian and light slate surfaces.
 */
export const NorthbeamMark: React.FC<NorthbeamMarkProps> = ({
  className = 'w-5 h-5',
  accentBeam = true,
}) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <line
        x1="12"
        y1="2.2"
        x2="12"
        y2="5.4"
        stroke={accentBeam ? '#38bdf8' : 'currentColor'}
        strokeOpacity={accentBeam ? 0.95 : 0.65}
        strokeWidth="1.9"
        strokeLinecap="square"
      />
      <path
        d="M6.2 18.2V6.8L17.8 17.2V5.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <line
        x1="12"
        y1="18.6"
        x2="12"
        y2="21.8"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="1.9"
        strokeLinecap="square"
      />
    </svg>
  );
};
