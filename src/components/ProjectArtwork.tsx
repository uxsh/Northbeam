import React from 'react';

interface ProjectArtworkProps {
  projectId: string;
}

/**
 * Abstract architectural vector illustrations for each project card and case study.
 */
export const ProjectArtwork: React.FC<ProjectArtworkProps> = ({ projectId }) => {
  switch (projectId) {
    case 'meridian':
      return (
        <svg viewBox="0 0 320 260" className="w-full h-full opacity-90" aria-hidden="true">
          <rect
            x="28"
            y="34"
            width="264"
            height="192"
            rx="16"
            fill="rgba(255,255,255,0.06)"
            stroke="rgba(255,255,255,0.22)"
          />
          <rect x="48" y="58" width="90" height="8" rx="4" fill="#38bdf8" />
          <rect x="48" y="84" width="106" height="58" rx="10" fill="rgba(255,255,255,0.1)" />
          <rect
            x="166"
            y="84"
            width="106"
            height="58"
            rx="10"
            fill="rgba(56,189,248,0.18)"
            stroke="rgba(56,189,248,0.4)"
          />
          <rect x="48" y="156" width="224" height="14" rx="4" fill="rgba(255,255,255,0.08)" />
          <rect x="48" y="180" width="160" height="14" rx="4" fill="rgba(255,255,255,0.06)" />
        </svg>
      );

    case 'kestrel-roofing':
      return (
        <svg viewBox="0 0 320 260" className="w-full h-full opacity-90" aria-hidden="true">
          <path
            d="M50 165 L160 65 L270 165"
            fill="none"
            stroke="rgba(245,158,11,0.75)"
            strokeWidth="2.5"
          />
          <path
            d="M85 165 L160 95 L235 165"
            fill="rgba(245,158,11,0.12)"
            stroke="rgba(255,255,255,0.2)"
          />
          <rect
            x="65"
            y="182"
            width="190"
            height="32"
            rx="16"
            fill="rgba(255,255,255,0.08)"
            stroke="rgba(255,255,255,0.2)"
          />
          <rect x="77" y="193" width="90" height="10" rx="5" fill="#f59e0b" />
        </svg>
      );

    case 'ledgerline-ops':
      return (
        <svg viewBox="0 0 320 260" className="w-full h-full opacity-90" aria-hidden="true">
          <rect x="34" y="130" width="28" height="80" rx="6" fill="rgba(16,185,129,0.28)" />
          <rect x="78" y="96" width="28" height="114" rx="6" fill="rgba(16,185,129,0.45)" />
          <rect x="122" y="114" width="28" height="96" rx="6" fill="rgba(255,255,255,0.18)" />
          <rect x="166" y="70" width="28" height="140" rx="6" fill="rgba(16,185,129,0.75)" />
          <rect x="210" y="54" width="28" height="156" rx="6" fill="#10b981" />
          <rect x="254" y="88" width="28" height="122" rx="6" fill="rgba(255,255,255,0.22)" />
          <line x1="28" y1="212" x2="292" y2="212" stroke="rgba(255,255,255,0.2)" />
        </svg>
      );

    case 'cinder-brew':
    default:
      return (
        <svg viewBox="0 0 320 260" className="w-full h-full opacity-90" aria-hidden="true">
          <circle
            cx="160"
            cy="130"
            r="76"
            fill="none"
            stroke="rgba(225,29,72,0.5)"
            strokeWidth="1.5"
          />
          <circle
            cx="160"
            cy="130"
            r="52"
            fill="rgba(225,29,72,0.2)"
            stroke="rgba(255,255,255,0.2)"
          />
          <circle cx="160" cy="130" r="18" fill="#e11d48" />
          <line
            x1="60"
            y1="130"
            x2="260"
            y2="130"
            stroke="rgba(255,255,255,0.25)"
            strokeDasharray="4 6"
          />
        </svg>
      );
  }
};
