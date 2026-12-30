import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Hand,
} from 'lucide-react';
import { PROJECTS, WorkFilter } from '../config/studioConfig';
import { navigateHash } from '../utils/router';
import { Reveal } from './Reveal';

interface WorkCarouselProps {
  activeIndex: number;
  onChangeIndex: (idx: number) => void;
}

const FILTER_OPTIONS: WorkFilter[] = [
  'All',
  'Live Products',
  'Websites',
  'Dashboards',
  'Launch Pages',
];

export const WorkCarousel: React.FC<WorkCarouselProps> = ({
  activeIndex,
  onChangeIndex,
}) => {
  const [viewportWidth, setViewportWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [activeFilter, setActiveFilter] = useState<WorkFilter>('All');

  // Pointer-physics drag state
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);

  const pointerActiveRef = useRef(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const didDragRef = useRef(false);
  const samplesRef = useRef<Array<{ x: number; t: number }>>([]);

  const total = PROJECTS.length;
  const stride = viewportWidth < 640 ? 220 : 285;
  const activeProject = PROJECTS[activeIndex] ?? PROJECTS[0];

  const moveCarousel = useCallback(
    (dir: number) => {
      onChangeIndex(((activeIndex + dir) % total + total) % total);
    },
    [activeIndex, onChangeIndex, total]
  );

  const openActiveCaseStudy = useCallback(() => {
    navigateHash('case-study', { projectId: activeProject.id });
  }, [activeProject.id]);

  // Responsive card spacing
  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Keyboard navigation (ArrowLeft / ArrowRight / Enter)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveCarousel(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveCarousel(-1);
      } else if (e.key === 'Enter' && target?.closest('#carousel-stage')) {
        e.preventDefault();
        openActiveCaseStudy();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moveCarousel, openActiveCaseStudy]);

  // Window-level pointer listeners for smooth 60fps drag + release velocity snap
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!pointerActiveRef.current) return;

      const dx = e.clientX - startXRef.current;
      const dy = e.clientY - startYRef.current;

      if (!didDragRef.current) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.2) {
          pointerActiveRef.current = false;
          setIsDragging(false);
          setDragOffsetPx(0);
          dragOffsetRef.current = 0;
          return;
        }
        didDragRef.current = true;
        setIsDragging(true);
      }

      dragOffsetRef.current = dx;
      setDragOffsetPx(dx);

      const now = performance.now();
      const samples = samplesRef.current;
      samples.push({ x: e.clientX, t: now });
      while (samples.length > 0 && now - samples[0].t > 120) {
        samples.shift();
      }
    };

    const finishDrag = () => {
      if (!pointerActiveRef.current) return;
      pointerActiveRef.current = false;

      if (didDragRef.current) {
        const samples = samplesRef.current;
        let velocityPxPerMs = 0;
        if (samples.length >= 2) {
          const first = samples[0];
          const last = samples[samples.length - 1];
          const dt = last.t - first.t;
          if (dt > 0) {
            velocityPxPerMs = (last.x - first.x) / dt;
          }
        }

        const projectedPx = dragOffsetRef.current + velocityPxPerMs * 180;
        const rawSteps = Math.round(-projectedPx / stride);
        const clampedSteps = Math.max(-2, Math.min(2, rawSteps));

        if (clampedSteps !== 0) {
          onChangeIndex(((activeIndex + clampedSteps) % total + total) % total);
        }

        window.setTimeout(() => {
          didDragRef.current = false;
        }, 40);
      }

      setIsDragging(false);
      setDragOffsetPx(0);
      dragOffsetRef.current = 0;
      samplesRef.current = [];
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, [activeIndex, onChangeIndex, stride, total]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerActiveRef.current = true;
    didDragRef.current = false;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    dragOffsetRef.current = 0;
    samplesRef.current = [{ x: e.clientX, t: performance.now() }];
  };

  const handleCardActivate = (idx: number) => {
    if (didDragRef.current) return;
    if (idx === activeIndex) {
      openActiveCaseStudy();
    } else {
      onChangeIndex(idx);
    }
  };

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return PROJECTS;
    if (activeFilter === 'Live Products') {
      return PROJECTS.filter((p) => p.type === 'LIVE PRODUCT');
    }
    return PROJECTS.filter((p) => p.workFilter === activeFilter);
  }, [activeFilter]);

  const fractionalShift = -dragOffsetPx / stride;

  return (
    <section
      id="page-work"
      aria-label="Work Archive"
      className="page-enter bg-[#070a0f] relative overflow-hidden"
    >
      {/* Continuous Atmospheric Blurred Cover-Image + Radial Glow Backdrop (Spans whole Work page seamlessly) */}
      <div
        id="work-ambient-bg"
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden ambient-transition"
        style={{ background: activeProject.glowBg }}
        aria-hidden="true"
      >
        <img
          src={activeProject.coverImage}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-35 blur-3xl scale-125 transition-opacity duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070a0f]/55 via-[#070a0f]/35 to-[#070a0f]/90" />
      </div>

      {/* =====================================================================
          TOP STAGE: INTERACTIVE 3D POINTER-PHYSICS COVER-FLOW CAROUSEL
          ===================================================================== */}
      <div className="relative z-10 min-h-[calc(100svh-1rem)] flex flex-col justify-between gap-8 sm:gap-10 md:gap-12 px-5 sm:px-10 md:px-14 pt-28 sm:pt-32 pb-20 sm:pb-28">
        {/* Header Metadata */}
        <div className="max-w-6xl mx-auto w-full flex items-end justify-between px-2">
          <div>
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-slate-200 uppercase mb-1">
              Selected Work
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-light tracking-wide text-white">
              Featured
            </h1>
          </div>

          <div
            className="flex items-center gap-1.5 pb-1"
            aria-label={`Project ${activeIndex + 1} of ${total}`}
          >
            {PROJECTS.map((proj, idx) => (
              <button
                key={proj.id}
                type="button"
                aria-label={`Show ${proj.title}`}
                onClick={() => onChangeIndex(idx)}
                className="min-w-[32px] min-h-[44px] flex items-center justify-center"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? 'w-6 bg-white'
                      : 'w-1.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* 3D Spatial Cover-Flow Stage */}
        <div
          id="carousel-stage"
          role="region"
          aria-roledescription="carousel"
          aria-label="Interactive project showcase. Drag horizontally or use arrow keys."
          onPointerDown={handleStagePointerDown}
          className={`carousel-stage relative w-full h-[54vh] min-h-[400px] max-h-[540px] my-2 sm:my-4 flex items-center justify-center overflow-visible ${
            isDragging ? 'is-dragging' : ''
          }`}
        >
          <div className="relative w-full h-full">
            {PROJECTS.map((project, idx) => {
              let offset = idx - (activeIndex + fractionalShift);
              while (offset > total / 2) offset -= total;
              while (offset < -total / 2) offset += total;

              const absOff = Math.abs(offset);
              const isCenter = idx === activeIndex && !isDragging;
              const isClosestDuringDrag = absOff < 0.45;

              const translateX = offset * stride;
              const translateZ = Math.max(-320, 60 - absOff * 240);
              const rotateY = Math.max(-42, Math.min(42, offset * -22));
              const scale = Math.max(0.7, 1 - absOff * 0.18);
              const opacity = Math.max(0.3, 1 - absOff * 0.36);
              const zIndex = Math.round(20 - absOff * 4);
              const brightness = Math.max(0.62, 1.04 - absOff * 0.35);

              return (
                <div
                  key={project.id}
                  role="button"
                  tabIndex={0}
                  aria-label={
                    isCenter
                      ? `${project.title} (${project.type}) — Tap to open case study`
                      : `Focus ${project.title} (${project.type})`
                  }
                  aria-pressed={isCenter}
                  onClick={() => handleCardActivate(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCardActivate(idx);
                    }
                  }}
                  className="carousel-card border border-white/20 shadow-2xl flex flex-col justify-between p-6 sm:p-7 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-inset"
                  style={{
                    background: project.cardGradient,
                    transform: `translate(-50%, -50%) translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex,
                    filter: `brightness(${brightness})`,
                    boxShadow: isClosestDuringDrag
                      ? `0 34px 90px rgba(0,0,0,0.72), 0 0 65px ${project.accent}38`
                      : '0 20px 45px rgba(0,0,0,0.48)',
                  }}
                >
                  {/* Full-Bleed Cover Image + Contrast Scrim */}
                  <img
                    src={project.coverImage}
                    alt={`${project.title} cover preview`}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#05080f]/95 via-[#05080f]/55 to-[#05080f]/25 pointer-events-none"
                    aria-hidden="true"
                  />

                  {/* Top Meta */}
                  <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase text-white">
                    <span
                      className={`px-2.5 py-1 rounded-full border backdrop-blur-md ${
                        project.type === 'LIVE PRODUCT'
                          ? 'bg-sky-400/25 border-sky-300/50 text-sky-100'
                          : 'bg-black/45 border-white/25 text-white'
                      }`}
                    >
                      {project.type}
                    </span>
                    <span className="text-slate-200">{project.timeline}</span>
                  </div>

                  {/* Bottom Card Info */}
                  <div className="relative z-10">
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white mb-1.5 drop-shadow-sm">
                      {project.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed line-clamp-2">
                      {project.tagline}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Spatial Frosted-Glass Dock */}
        <div className="max-w-xl mx-auto w-full flex flex-col items-center gap-4 sm:gap-5 pt-2 sm:pt-4">
          <div className="glass-pill rounded-full px-3 py-3 flex items-center justify-between w-full gap-3">
            <button
              type="button"
              onClick={() => moveCarousel(-1)}
              aria-label="Previous project"
              className="w-11 h-11 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors text-white/90 hover:text-white shrink-0"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3 flex-1 min-w-0 px-1">
              <img
                src={activeProject.coverImage}
                alt=""
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-xl object-cover border border-white/20 shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-display text-sm sm:text-base font-medium text-white truncate">
                  {activeProject.title}
                </span>
                <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.18em] text-slate-200 uppercase truncate">
                  {activeProject.type}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={openActiveCaseStudy}
              className="hidden sm:inline-flex min-h-[44px] items-center px-5 py-2 rounded-full bg-white text-[#070a0f] font-mono text-[10px] tracking-[0.14em] uppercase font-medium hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              Open Case Study
            </button>

            <button
              type="button"
              onClick={() => moveCarousel(1)}
              aria-label="Next project"
              className="w-11 h-11 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors text-white/90 hover:text-white shrink-0"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={openActiveCaseStudy}
            className="sm:hidden w-full max-w-xs min-h-[44px] py-3 rounded-full bg-white text-[#070a0f] font-mono text-[11px] tracking-[0.16em] uppercase font-medium"
          >
            Open Case Study →
          </button>

          <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-slate-300 text-center">
            <Hand className="w-3.5 h-3.5" aria-hidden="true" />
            Tap to read
          </p>
        </div>
      </div>

      {/* =====================================================================
          BELOW CAROUSEL: COMPLETE "ALL WORK" INDEX (Seamless Ambient Flow, No Line)
          ===================================================================== */}
      <div className="relative z-10 bg-gradient-to-b from-transparent via-[#070a0f]/55 to-[#070a0f]/85 px-6 sm:px-10 md:px-14 pt-20 pb-24 sm:pt-28 sm:pb-32 md:pt-32 md:pb-36">
        <div className="max-w-7xl mx-auto">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-16">
              <div>
                <p className="font-mono text-[11px] tracking-[0.22em] text-sky-300 uppercase mb-2">
                  Complete Index
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-light tracking-wide text-white">
                  All Work
                </h2>
              </div>

              {/* Category Filter Pills */}
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="flex flex-wrap gap-2"
              >
                {FILTER_OPTIONS.map((filter) => {
                  const isActive = activeFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls="work-index-grid"
                      onClick={() => setActiveFilter(filter)}
                      className={`min-h-[44px] px-4 py-2 rounded-full border font-mono text-[11px] tracking-[0.14em] uppercase transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-white text-[#070a0f] border-white font-medium'
                          : 'bg-white/8 text-slate-200 border-white/18 hover:border-white/45 hover:text-white'
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Responsive Project Index Grid */}
          <div
            id="work-index-grid"
            role="tabpanel"
            aria-label={`${activeFilter} projects`}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-9"
          >
            {filteredProjects.length === 0 ? (
              <div className="md:col-span-2 glass-card rounded-3xl p-10 text-center text-slate-300">
                No projects match this category yet.
              </div>
            ) : (
              filteredProjects.map((project, idx) => {
              const primaryMetric = project.metrics[0];
              return (
                <Reveal key={project.id} delayMs={idx * 50}>
                  <article className="glass-card rounded-3xl overflow-hidden flex flex-col justify-between h-full">
                    <div
                      className="relative h-48 sm:h-56 w-full overflow-hidden"
                      style={{ background: project.cardGradient }}
                    >
                      <img
                        src={project.coverImage}
                        alt={`${project.title} preview`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#070a0f]/95 via-black/35 to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase">
                        <span
                          className={`px-2.5 py-1 rounded-full border backdrop-blur-md ${
                            project.type === 'LIVE PRODUCT'
                              ? 'bg-sky-400/25 border-sky-300/50 text-sky-100'
                              : 'bg-black/50 border-white/25 text-white'
                          }`}
                        >
                          {project.type}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-black/50 border border-white/20 text-slate-100 backdrop-blur-md">
                          {project.workFilter}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 sm:p-8 lg:p-9 flex-1 flex flex-col justify-between gap-6 sm:gap-8">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-display text-2xl sm:text-3xl font-normal text-white mb-2">
                            {project.title}
                          </h3>
                          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                            {project.tagline}
                          </p>
                        </div>

                        {primaryMetric && (
                          <div className="text-right shrink-0 pl-2">
                            <p
                              className="font-display text-xl font-medium tabular-nums leading-none"
                              style={{ color: project.accent }}
                            >
                              {primaryMetric.val}
                            </p>
                            <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-slate-300 mt-1">
                              {primaryMetric.label}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-white/12">
                        <button
                          type="button"
                          onClick={() =>
                            navigateHash('case-study', { projectId: project.id })
                          }
                          className="min-h-[44px] px-5 py-2.5 rounded-full bg-white text-[#070a0f] font-mono text-[11px] tracking-[0.14em] uppercase font-medium hover:bg-slate-200 transition-colors inline-flex items-center gap-1.5"
                        >
                          Case Study <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[44px] px-4 py-2.5 rounded-full border border-white/25 bg-white/8 text-white hover:bg-white/15 font-mono text-[11px] tracking-[0.14em] uppercase inline-flex items-center gap-1.5 transition-colors"
                          >
                            Live Demo <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            navigateHash('contact', {
                              inquiryType: project.inquiryType,
                              projectTitle: project.title,
                            })
                          }
                          className="min-h-[44px] px-4 py-2.5 rounded-full border border-white/20 text-slate-200 hover:text-white hover:border-white/45 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ml-auto"
                        >
                          Request Similar Build
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
