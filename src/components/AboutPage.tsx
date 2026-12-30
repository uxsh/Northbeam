import React from 'react';
import { CONFIG } from '../config/studioConfig';
import { navigateHash } from '../utils/router';
import { Reveal } from './Reveal';

export const AboutPage: React.FC = () => {
  return (
    <section
      id="page-about"
      aria-label="About Northbeam Studio"
      className="page-enter relative overflow-hidden"
    >
      <div className="min-h-screen w-full bg-[radial-gradient(ellipse_at_20%_45%,_#1d4e7a_0%,_#102a43_42%,_#070a0f_92%)] px-6 sm:px-10 md:px-14 pt-28 sm:pt-36 pb-20 sm:pb-28">
        <div className="max-w-7xl mx-auto">
          {/* Top Metadata */}
          <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-slate-200 uppercase border-b border-white/15 pb-4 mb-10 sm:mb-14">
            <span>Studio Profile</span>
            <span>
              {CONFIG.studio.name.toUpperCase()} / {CONFIG.studio.foundedYear}
            </span>
          </div>

          {/* Split Editorial Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-center">
            {/* Left: Abstract Silhouette & Vertical Editorial Typography */}
            <Reveal className="lg:col-span-5 relative flex items-center justify-center min-h-[340px] sm:min-h-[440px]">
              <div
                className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(56,189,248,0.24)_0%,_transparent_68%)] blur-2xl"
                aria-hidden="true"
              />
              <svg
                viewBox="0 0 400 480"
                className="w-full max-w-[360px] h-auto relative z-10 drop-shadow-2xl"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="profileSilhouette" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#020408" />
                    <stop offset="70%" stopColor="#09111d" />
                    <stop offset="100%" stopColor="#1d4e7a" />
                  </linearGradient>
                </defs>
                <circle
                  cx="200"
                  cy="210"
                  r="145"
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1"
                />
                <path
                  d="M90 460 C95 300, 115 110, 225 90 C285 80, 315 140, 300 210 C288 265, 250 285, 248 330 L275 460 Z"
                  fill="url(#profileSilhouette)"
                />
                <rect
                  x="200"
                  y="168"
                  width="96"
                  height="22"
                  rx="11"
                  fill="rgba(255,255,255,0.88)"
                />
                <line
                  x1="60"
                  y1="179"
                  x2="340"
                  y2="179"
                  stroke="rgba(255,255,255,0.22)"
                  strokeDasharray="4 6"
                />
              </svg>
              <div
                className="hidden sm:block vertical-text absolute left-0 top-1/2 -translate-y-1/2 font-display text-5xl tracking-[0.22em] text-white/15 uppercase font-bold select-none"
                aria-hidden="true"
              >
                STUDIO
              </div>
            </Reveal>

            {/* Right: Plain-English Studio Philosophy */}
            <div className="lg:col-span-7 space-y-8 sm:space-y-10">
              <Reveal>
                <div>
                  <div className="inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] text-sky-300 uppercase mb-4">
                    <span>About Northbeam</span>
                    <span className="w-8 h-px bg-sky-300/60" aria-hidden="true" />
                    <span>How It Works</span>
                  </div>
                  <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight leading-[1.05] text-white">
                    Direct collaboration.
                    <br />
                    <span className="text-slate-200/85 font-light">
                      Clear business results.
                    </span>
                    <br />
                    Zero agency bloat.
                  </h1>
                </div>
              </Reveal>

              <Reveal delayMs={60}>
                <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl font-light">
                  Northbeam is an independent design and build studio based in India, started in{' '}
                  {CONFIG.studio.foundedYear}. We help local businesses, founders, and small teams
                  replace slow websites and scattered weekly spreadsheets with calm, dependable
                  tools. You work directly with the person designing and building your site—no
                  account managers, no vague timelines, and no confusing jargon.
                </p>
              </Reveal>

              {/* Compact Studio Process List */}
              <div className="pt-6 sm:pt-8 border-t border-white/15 space-y-0">
                {CONFIG.processSteps.map((step, idx) => (
                  <Reveal key={step.title} delayMs={idx * 60}>
                    <div className="py-5 sm:py-6 border-b border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-sky-300">
                          {step.timing}
                        </span>
                        <h2 className="font-display text-xl text-white">{step.title}</h2>
                      </div>
                      <p className="text-sm text-slate-300 sm:text-right max-w-md">
                        {step.description}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal delayMs={120}>
                <div className="pt-4 sm:pt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigateHash('contact')}
                    className="min-h-[44px] px-7 py-3.5 rounded-full bg-white text-[#070a0f] font-mono text-xs tracking-[0.16em] uppercase font-medium hover:bg-sky-100 transition-colors"
                  >
                    Start a Project →
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateHash('work')}
                    className="min-h-[44px] px-6 py-3.5 rounded-full border border-white/25 text-white font-mono text-xs tracking-[0.16em] uppercase hover:bg-white/10 transition-colors"
                  >
                    View Work
                  </button>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
