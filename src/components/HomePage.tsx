import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ExternalLink } from 'lucide-react';
import { CONFIG, PROJECTS } from '../config/studioConfig';
import { navigateHash } from '../utils/router';
import { NorthbeamMark } from './NorthbeamMark';
import { Reveal } from './Reveal';

export const HomePage: React.FC = () => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const sectionRef = useRef<HTMLElement>(null);
  const featuredProjects = PROJECTS.slice(0, 3);

  // Smooth scroll-linked parallax & ambient orb drift (respects prefers-reduced-motion)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion) {
      el.style.setProperty('--scroll-y', '0');
      return;
    }

    let rafId = 0;
    const updateScrollVar = () => {
      rafId = 0;
      el.style.setProperty('--scroll-y', String(window.scrollY));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollVar);
      }
    };

    updateScrollVar();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="page-home"
      aria-label="Northbeam Studio Home"
      className="page-enter bg-[#070a0f] text-[#0d1117]"
    >
      {/* =====================================================================
          BAND 1: SWISS-TECH HERO (Seamless vertical dissolve into dark canvas)
          ===================================================================== */}
      <div className="relative isolate min-h-screen w-full flex flex-col justify-between gap-8 overflow-hidden bg-slateSurface px-6 sm:px-10 md:px-14 pt-28 sm:pt-32 pb-12 sm:pb-16">
        {/* Background Layer: Bright Matte Slate + Steel-Blue Ambient Glow + Scroll-Parallax Monolith */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_44%,_#f1f3f6_0%,_#e6e8ea_54%,_#d2d8e0_100%)]" />
          <div
            className="absolute top-1/2 left-1/2 w-[82vw] max-w-[920px] h-[82vw] max-h-[920px] rounded-full bg-[radial-gradient(circle,_rgba(29,78,122,0.24)_0%,_rgba(16,42,67,0.1)_46%,_transparent_72%)] blur-2xl"
            style={{
              transform:
                'translate(-50%, calc(-50% + var(--scroll-y, 0) * 0.08px))',
            }}
          />

          {/* Architectural Monochrome Monolith Silhouette */}
          <svg
            viewBox="0 0 800 800"
            className="absolute top-1/2 left-1/2 w-[92vw] max-w-[660px] h-auto opacity-90 will-change-transform"
            style={{
              transform:
                'translate(-50%, calc(-48% + var(--scroll-y, 0) * 0.14px))',
            }}
          >
            <defs>
              <linearGradient id="monolithCore" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#05070a" />
                <stop offset="55%" stopColor="#121822" />
                <stop offset="100%" stopColor="#263140" />
              </linearGradient>
              <linearGradient id="ringGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#070a0f" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#1d4e7a" stopOpacity="0.22" />
              </linearGradient>
            </defs>
            <circle
              cx="400"
              cy="400"
              r="275"
              fill="none"
              stroke="#0d1117"
              strokeOpacity="0.16"
              strokeWidth="1"
            />
            <circle
              cx="400"
              cy="400"
              r="215"
              fill="none"
              stroke="#0d1117"
              strokeOpacity="0.24"
              strokeWidth="1"
              strokeDasharray="6 10"
            />
            <path
              d="M275 560 C270 360, 290 190, 400 175 C510 190, 530 360, 525 560 Z"
              fill="url(#monolithCore)"
            />
            <path
              d="M355 185 L445 185 L485 560 L395 560 Z"
              fill="#030508"
              opacity="0.55"
            />
            <rect x="295" y="340" width="210" height="3" fill="#e6e8ea" opacity="0.88" />
            <circle
              cx="400"
              cy="425"
              r="54"
              fill="none"
              stroke="url(#ringGrad)"
              strokeWidth="1.5"
            />
            <circle cx="400" cy="425" r="5" fill="#e6e8ea" />
          </svg>

          {/* Soft Atmospheric Slate Mist across center horizon so hero typography stays razor-sharp */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[96vw] max-w-[980px] h-[260px] sm:h-[320px] rounded-full bg-[radial-gradient(ellipse_at_center,_rgba(230,232,234,0.94)_0%,_rgba(230,232,234,0.8)_44%,_rgba(230,232,234,0)_76%)] blur-xl" />

          {/* Seamless Bottom Gradient Dissolve into Unified Obsidian Canvas (No Horizontal Line) */}
          <div className="absolute inset-x-0 bottom-0 h-32 sm:h-44 bg-gradient-to-b from-transparent via-[#0b1320]/30 to-[#070a0f]" />
        </div>

        {/* Top Micro-Metadata Strip */}
        <div className="relative z-10 flex items-center justify-between font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#0d1117]/85 border-b border-[#0d1117]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <NorthbeamMark accentBeam={false} className="w-4 h-4 text-[#0d1117]" />
            <span className="font-semibold text-[#0d1117]">NORTHBEAM</span>
          </div>
          <div className="flex items-center gap-6">
            <span className="text-[#0d1117] font-semibold">
              EST. {CONFIG.studio.foundedYear}
            </span>
          </div>
        </div>

        {/* Center Oversized Display Typography */}
        <div
          className="relative z-10 flex flex-col items-center justify-center text-center my-auto py-12 will-change-transform"
          style={{
            transform: 'translateY(calc(var(--scroll-y, 0) * -0.06px))',
          }}
        >
          <div
            className="w-full flex items-center justify-between max-w-6xl mx-auto px-2 mb-5 text-[#0d1117]"
            aria-hidden="true"
          >
            <div className="crosshair text-[#0d1117]" />
            <div className="crosshair text-[#0d1117]" />
          </div>

          <h1 className="font-display font-semibold uppercase tracking-[0.12em] text-[clamp(2.35rem,7.8vw,6.6rem)] leading-[0.96] text-[#0b0f16] drop-shadow-[0_2px_24px_rgba(230,232,234,0.95)] select-none">
            NORTHBEAM <span className="font-light text-[#1d4e7a]">/</span>
          </h1>
          <p className="font-display font-medium uppercase tracking-[0.36em] text-[clamp(1.15rem,3.1vw,2.45rem)] mt-3 text-[#0b0f16] pl-[0.36em] drop-shadow-[0_2px_18px_rgba(230,232,234,0.95)] select-none">
            WORKS
          </p>

          <div className="mt-8 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#0d1117]/25 bg-white/75 backdrop-blur-md font-mono text-[10px] tracking-[0.18em] uppercase text-[#0d1117] font-medium">
            <span
              className="w-1.5 h-1.5 rounded-full bg-emerald-600 pulse-dot"
              aria-hidden="true"
            />
            {CONFIG.studio.availability}
          </div>
        </div>

        {/* Bottom Hero Editorial Metadata & Floating Dock */}
        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-end justify-between gap-6 pt-6">
          <div className="flex items-end gap-4 bg-[#e6e8ea]/75 backdrop-blur-md px-3.5 py-1.5 rounded-full md:bg-transparent md:backdrop-blur-none md:p-0">
            <span className="font-display font-semibold tracking-[0.1em] text-2xl sm:text-4xl uppercase leading-none text-[#0d1117]">
              CLIENT-FIRST
            </span>
          </div>

          {/* Bottom Floating Frosted Control Dock (44px+ tap targets) */}
          <div className="glass-pill-light rounded-full p-1.5 flex items-center gap-1 font-mono text-[11px] tracking-[0.14em] uppercase text-white">
            <button
              type="button"
              onClick={() => navigateHash('work')}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-white text-[#070a0f] font-medium hover:bg-slate-200 transition-colors whitespace-nowrap"
            >
              See Work →
            </button>
            <button
              type="button"
              onClick={() => navigateHash('about')}
              className="min-h-[44px] px-4 py-2.5 rounded-full text-slate-100 hover:text-white transition-colors whitespace-nowrap"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => navigateHash('contact')}
              className="min-h-[44px] px-4 py-2.5 rounded-full text-slate-100 hover:text-white transition-colors whitespace-nowrap"
            >
              Contact
            </button>
          </div>

          {/* Decorative Barcode SVG */}
          <div className="hidden lg:flex flex-col items-end gap-1 opacity-85" aria-hidden="true">
            <svg viewBox="0 0 110 22" className="w-28 h-5 fill-[#0d1117]">
              <rect x="0" y="0" width="3" height="22" />
              <rect x="6" y="0" width="1" height="22" />
              <rect x="10" y="0" width="4" height="22" />
              <rect x="18" y="0" width="2" height="22" />
              <rect x="23" y="0" width="1" height="22" />
              <rect x="28" y="0" width="5" height="22" />
              <rect x="37" y="0" width="2" height="22" />
              <rect x="42" y="0" width="3" height="22" />
              <rect x="49" y="0" width="1" height="22" />
              <rect x="54" y="0" width="4" height="22" />
              <rect x="62" y="0" width="2" height="22" />
              <rect x="68" y="0" width="5" height="22" />
              <rect x="77" y="0" width="1" height="22" />
              <rect x="82" y="0" width="3" height="22" />
              <rect x="89" y="0" width="2" height="22" />
              <rect x="95" y="0" width="4" height="22" />
              <rect x="103" y="0" width="2" height="22" />
              <rect x="108" y="0" width="2" height="22" />
            </svg>
            <span className="font-mono text-[9px] tracking-[0.25em] text-[#0d1117]/80">
              NB-2026-IDX
            </span>
          </div>
        </div>
      </div>

      {/* =====================================================================
          UNIFIED CONTINUOUS AMBIENT FLOW (Bands 2–5 — Zero Section Seams)
          ===================================================================== */}
      <div className="relative overflow-hidden bg-[#070a0f] text-white">
        {/* Continuous Multi-Orb Ambient Lighting Field spanning all bands smoothly */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div
            className="absolute -top-24 right-[-10%] w-[68vw] max-w-[820px] h-[68vw] max-h-[820px] rounded-full bg-[radial-gradient(circle,_rgba(29,78,122,0.34)_0%,_rgba(16,42,67,0.14)_48%,_transparent_72%)] blur-3xl will-change-transform"
            style={{
              transform: 'translateY(calc(var(--scroll-y, 0) * 0.04px))',
            }}
          />
          <div
            className="absolute top-[28%] left-[-14%] w-[72vw] max-w-[860px] h-[72vw] max-h-[860px] rounded-full bg-[radial-gradient(circle,_rgba(56,189,248,0.16)_0%,_rgba(21,58,92,0.22)_46%,_transparent_74%)] blur-3xl will-change-transform"
            style={{
              transform: 'translateY(calc(var(--scroll-y, 0) * -0.03px))',
            }}
          />
          <div
            className="absolute top-[56%] right-[-12%] w-[66vw] max-w-[780px] h-[66vw] max-h-[780px] rounded-full bg-[radial-gradient(circle,_rgba(16,185,129,0.14)_0%,_rgba(29,78,122,0.2)_45%,_transparent_74%)] blur-3xl will-change-transform"
            style={{
              transform: 'translateY(calc(var(--scroll-y, 0) * 0.03px))',
            }}
          />
          <div className="absolute bottom-[-8%] left-[10%] w-[76vw] max-w-[920px] h-[60vw] max-h-[700px] rounded-full bg-[radial-gradient(circle,_rgba(29,78,122,0.32)_0%,_rgba(11,24,41,0.2)_48%,_transparent_74%)] blur-3xl" />
        </div>

        {/* BAND 2: CLIENT OUTCOMES STRIP */}
        <div className="relative z-10 px-6 sm:px-10 md:px-14 pt-24 pb-20 sm:pt-28 sm:pb-24 md:pt-32 md:pb-28">
          <div className="max-w-7xl mx-auto">
            <Reveal>
              <div className="mb-12 sm:mb-14">
                <p className="font-mono text-[11px] tracking-[0.22em] text-sky-300 uppercase mb-2.5">
                  Outcomes
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-light tracking-wide text-white">
                  For measurable results
                </h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-white/14 bg-white/[0.02] backdrop-blur-sm">
              {CONFIG.outcomes.map((item, idx) => (
                <Reveal key={item.title} delayMs={idx * 70}>
                  <div className="p-7 sm:p-10 lg:p-11 border-r border-b border-white/14 hover:bg-white/[0.04] transition-colors group h-full flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center font-mono text-[11px] text-slate-300 mb-7 sm:mb-9">
                        <span className={`transition-colors ${item.accentClass}`}>
                          {item.label}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-normal mb-3 text-white">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed mb-8">
                        {item.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const targetExists = PROJECTS.some(
                          (p) => p.id === item.targetProjectId
                        );
                        if (targetExists) {
                          navigateHash('case-study', { projectId: item.targetProjectId });
                        } else {
                          navigateHash('work');
                        }
                      }}
                      className="min-h-[44px] font-mono text-[11px] tracking-[0.16em] uppercase text-slate-100 hover:text-white inline-flex items-center gap-2 self-start"
                    >
                      {item.ctaLabel} <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* BAND 3: FEATURED WORK PREVIEW */}
        <div className="relative z-10 px-6 sm:px-10 md:px-14 py-20 sm:py-24 md:py-28">
          <div className="max-w-7xl mx-auto">
            <Reveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 sm:mb-14 gap-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.22em] text-sky-300 uppercase mb-2.5">
                    Featured
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-light tracking-wide text-white">
                    Live Demo &amp; Case Study
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigateHash('work')}
                  className="min-h-[44px] inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] uppercase text-sky-200 hover:text-white transition-colors self-start sm:self-auto"
                >
                  Explore All <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </Reveal>

            <div className="border-t border-white/14">
              {featuredProjects.map((project, idx) => {
                const leadMetric = project.metrics[0];
                return (
                  <Reveal key={project.id} delayMs={idx * 60}>
                    <div className="py-8 sm:py-10 md:py-11 border-b border-white/14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center hover:bg-white/[0.03] px-2 sm:px-4 transition-colors">
                      <div className="lg:col-span-4 space-y-2">
                        <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] uppercase">
                          <span
                            className={
                              project.type === 'LIVE PRODUCT'
                                ? 'text-sky-300'
                                : 'text-slate-300'
                            }
                          >
                            {project.type}
                          </span>
                          <span className="text-slate-500" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-slate-300">{project.timeline}</span>
                        </div>
                        <h3 className="font-display text-2xl sm:text-3xl font-normal text-white">
                          {project.title}
                        </h3>
                      </div>

                      <p className="lg:col-span-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                        {project.tagline}
                      </p>

                      <div className="lg:col-span-2">
                        {leadMetric && (
                          <div>
                            <p
                              className="font-display text-2xl font-medium tabular-nums"
                              style={{ color: project.accent }}
                            >
                              {leadMetric.val}
                            </p>
                            <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-slate-300">
                              {leadMetric.label}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="lg:col-span-2 flex flex-wrap lg:justify-end gap-2">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] px-4 py-2 rounded-full border border-white/25 text-slate-100 hover:text-white hover:border-white/50 font-mono text-[10px] tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-colors"
                          >
                            Live <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            navigateHash('case-study', { projectId: project.id })
                          }
                          className="min-h-[44px] px-5 py-2 rounded-full bg-white/12 hover:bg-white text-white hover:text-[#070a0f] font-mono text-[10px] tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-colors"
                        >
                          Case Study <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>

        {/* BAND 4: HOW WORKING TOGETHER WORKS */}
        <div className="relative z-10 px-6 sm:px-10 md:px-14 py-20 sm:py-24 md:py-28">
          <div className="max-w-7xl mx-auto">
            <Reveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 sm:mb-14 gap-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.22em] text-sky-300 uppercase mb-2.5">
                    How It Works
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-light tracking-wide text-white">
                    From Brief to Live
                  </h2>
                </div>
                <p className="text-sm text-slate-300 max-w-sm leading-relaxed">
                  Direct communication with the person building your project, with clear milestones
                  every step of the way.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {CONFIG.processSteps.map((step, idx) => (
                <Reveal key={step.title} delayMs={idx * 80}>
                  <div className="glass-card rounded-3xl p-7 sm:p-9 lg:p-10 h-full flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.18em] uppercase mb-7 sm:mb-9">
                        <span className="text-sky-300">{step.timing}</span>
                      </div>
                      <h3 className="font-display text-2xl font-normal mb-3 text-white">
                        {step.title}
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* BAND 5: PROOF HONESTY NOTE, FAQ ACCORDION & CLOSING CTA */}
        <div className="relative z-10 px-6 sm:px-10 md:px-14 pt-20 pb-24 sm:pt-24 sm:pb-28 md:pt-28 md:pb-32">
          <div className="max-w-7xl mx-auto space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Left: Closing CTA */}
              <Reveal className="lg:col-span-5 space-y-6">
                <div className="pt-2 space-y-5">
                  <h3 className="font-display text-3xl font-light tracking-tight text-white">
                    Ready to launch or simplify your workflow?
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigateHash('contact')}
                      className="min-h-[44px] px-7 py-3.5 rounded-full bg-white text-[#070a0f] font-mono text-xs tracking-[0.16em] uppercase font-medium hover:bg-slate-200 transition-colors"
                    >
                      Start a Project →
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateHash('work')}
                      className="min-h-[44px] px-6 py-3.5 rounded-full border border-white/25 text-white font-mono text-xs tracking-[0.16em] uppercase hover:bg-white/10 transition-colors"
                    >
                      Browse All Work
                    </button>
                  </div>
                </div>
              </Reveal>

              {/* Right: Short FAQ Accordion */}
              <Reveal className="lg:col-span-7" delayMs={80}>
                <p className="font-mono text-[11px] tracking-[0.22em] text-slate-300 uppercase mb-4">
                  Common Questions
                </p>
                <div className="border-t border-white/15">
                  {CONFIG.faqs.map((faq, idx) => {
                    const isOpen = openFaqIdx === idx;
                    const panelId = `home-faq-panel-${idx}`;
                    return (
                      <div key={faq.question} className="border-b border-white/15">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          className="w-full min-h-[56px] py-5 flex items-center justify-between gap-4 text-left font-display text-lg sm:text-xl text-white hover:text-sky-200 transition-colors"
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={`w-5 h-5 shrink-0 text-slate-300 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-sky-300' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen && (
                          <div
                            id={panelId}
                            className="pb-6 pr-8 text-sm sm:text-base text-slate-300 leading-relaxed"
                          >
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
