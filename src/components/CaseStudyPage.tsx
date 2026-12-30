import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Code2,
  ExternalLink,
  Wrench,
} from 'lucide-react';
import { PROJECTS, ProjectItem } from '../config/studioConfig';
import { navigateHash } from '../utils/router';
import { Reveal } from './Reveal';

interface CaseStudyPageProps {
  project: ProjectItem;
}

export const CaseStudyPage: React.FC<CaseStudyPageProps> = ({ project }) => {
  const [underHoodOpen, setUnderHoodOpen] = useState(false);

  const currentIdx = PROJECTS.findIndex((p) => p.id === project.id);
  const safeIdx = currentIdx >= 0 ? currentIdx : 0;
  const prevProject = PROJECTS[(safeIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(safeIdx + 1) % PROJECTS.length];

  return (
    <article
      id="page-case-study"
      aria-label={`${project.title} Case Study`}
      className="page-enter bg-[#070a0f] relative min-h-screen overflow-hidden"
    >
      {/* Continuous Ambient Backdrop spanning entire Case Study without horizontal seams */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{ background: project.glowBg }}
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#070a0f]/65 to-[#070a0f]/95" />
      </div>

      {/* Hero Banner */}
      <div className="relative z-10 pt-28 sm:pt-36 pb-16 sm:pb-20 px-6 sm:px-10 md:px-14">
        <div className="max-w-5xl mx-auto">
          <button
            type="button"
            onClick={() => navigateHash('work')}
            className="min-h-[44px] inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-slate-200 hover:text-white mb-8 sm:mb-10 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to All Work
          </button>

          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span
              className={`px-3 py-1 rounded-full border font-mono text-[10px] tracking-[0.18em] uppercase ${
                project.type === 'LIVE PRODUCT'
                  ? 'bg-sky-400/20 border-sky-300/45 text-sky-100'
                  : 'bg-white/12 border-white/25 text-white'
              }`}
            >
              {project.type}
            </span>
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-slate-300">
              {project.status}
            </span>
          </div>

          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-medium tracking-tight mb-5 text-white">
            {project.title}
          </h1>
          <p className="text-lg sm:text-xl text-slate-200 font-light max-w-2xl leading-relaxed">
            {project.tagline}
          </p>

          {/* Action Links */}
          <div className="flex flex-wrap items-center gap-3 mt-8 sm:mt-10">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#070a0f] font-mono text-xs tracking-[0.14em] uppercase font-medium hover:bg-slate-200 transition-colors"
              >
                Live Demo
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            {project.sourceUrl && project.sourceUrl !== project.liveUrl && (
              <a
                href={project.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/25 bg-white/8 text-white font-mono text-xs tracking-[0.14em] uppercase hover:bg-white/15 transition-colors"
              >
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                Source Code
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
              className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/25 bg-white/8 text-white font-mono text-xs tracking-[0.14em] uppercase hover:bg-white/15 transition-colors"
            >
              Request Similar Build
            </button>
          </div>

          {/* Micro-Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 border-t border-b border-white/15 py-6 sm:py-7 mt-12 sm:mt-14 font-mono text-xs">
            <div>
              <p className="text-slate-300 text-[10px] tracking-[0.2em] uppercase mb-1">Focus</p>
              <p className="text-white">{project.role}</p>
            </div>
            <div>
              <p className="text-slate-300 text-[10px] tracking-[0.2em] uppercase mb-1">Category</p>
              <p className="text-white">{project.type}</p>
            </div>
            <div>
              <p className="text-slate-300 text-[10px] tracking-[0.2em] uppercase mb-1">Turnaround</p>
              <p className="text-white">{project.timeline}</p>
            </div>
            <div>
              <p className="text-slate-300 text-[10px] tracking-[0.2em] uppercase mb-1">Status</p>
              <p style={{ color: project.accent }}>{project.status}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Client-Friendly Case Study Breakdown */}
      <div className="relative z-10 px-6 sm:px-10 md:px-14 pt-10 pb-24 sm:pb-32">
        <div className="max-w-5xl mx-auto space-y-14 sm:space-y-16 md:space-y-20">
          <Reveal>
            <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 border-b border-white/12 pb-12 sm:pb-16">
              <h2 className="md:col-span-4 font-mono text-[11px] tracking-[0.2em] text-sky-300 uppercase">
                The Challenge
              </h2>
              <div className="md:col-span-8 text-lg sm:text-xl text-slate-100 font-light leading-relaxed">
                {project.problem}
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 border-b border-white/12 pb-12 sm:pb-16">
              <h2 className="md:col-span-4 font-mono text-[11px] tracking-[0.2em] text-sky-300 uppercase">
                The Solution
              </h2>
              <div className="md:col-span-8 text-lg sm:text-xl text-slate-100 font-light leading-relaxed">
                {project.solution}
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 border-b border-white/12 pb-12 sm:pb-16">
              <h2 className="md:col-span-4 font-mono text-[11px] tracking-[0.2em] text-sky-300 uppercase">
                Key Features
              </h2>
              <div className="md:col-span-8">
                <ul className="space-y-4">
                  {project.keyFeatures.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-base text-slate-200">
                      <span
                        className="mt-2 w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ background: project.accent }}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 border-b border-white/12 pb-12 sm:pb-16">
              <h2 className="md:col-span-4 font-mono text-[11px] tracking-[0.2em] text-sky-300 uppercase">
                Deliverables
              </h2>
              <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.deliverables.map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-white/14 bg-white/[0.04] px-5 py-4 text-sm text-slate-100"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 border-b border-white/12 pb-12 sm:pb-16">
              <h2 className="md:col-span-4 font-mono text-[11px] tracking-[0.2em] text-sky-300 uppercase">
                The Result
              </h2>
              <div className="md:col-span-8 space-y-8">
                <p className="text-lg text-slate-100 font-light leading-relaxed">
                  {project.outcome}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {project.metrics.map((m) => (
                    <div key={m.label} className="glass-card rounded-2xl p-5">
                      <p
                        className="font-display text-2xl sm:text-3xl font-medium tabular-nums"
                        style={{ color: project.accent }}
                      >
                        {m.val}
                      </p>
                      <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-slate-300 mt-1">
                        {m.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </Reveal>

          <Reveal>
            <div
              className="relative glass-card rounded-3xl overflow-hidden min-h-[280px] sm:min-h-[340px] flex items-end"
              style={{ background: project.cardGradient }}
            >
              <img
                src={project.coverImage}
                alt={`${project.title} visual showcase`}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#05080f]/92 via-black/35 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10 p-7 sm:p-10 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-slate-200 mb-1">
                    {project.type === 'LIVE PRODUCT'
                      ? 'Live Product Showcase'
                      : 'Concept Study Showcase'}
                  </p>
                  <p className="font-display text-2xl sm:text-3xl font-medium text-white">
                    {project.title}
                  </p>
                </div>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-5 py-2.5 rounded-full bg-white text-[#070a0f] font-mono text-[10px] tracking-[0.14em] uppercase font-medium inline-flex items-center gap-1.5 hover:bg-slate-200 transition-colors self-start sm:self-auto"
                  >
                    Visit Live Site <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="rounded-2xl border border-white/15 bg-white/[0.03] overflow-hidden">
              <button
                type="button"
                aria-expanded={underHoodOpen}
                aria-controls="under-the-hood-drawer"
                onClick={() => setUnderHoodOpen((prev) => !prev)}
                className="w-full min-h-[56px] px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.05] transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 font-mono text-xs tracking-[0.16em] uppercase text-slate-100">
                  <Wrench className="w-4 h-4 text-sky-300" aria-hidden="true" />
                  Under the Hood
                  <span className="text-slate-300 hidden sm:inline">
                    — Technical Stack &amp; Architecture
                  </span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-300 transition-transform duration-200 ${
                    underHoodOpen ? 'rotate-180 text-sky-300' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {underHoodOpen && (
                <div
                  id="under-the-hood-drawer"
                  className="px-6 pb-6 pt-3 border-t border-white/12 space-y-5 text-sm text-slate-200"
                >
                  <p className="leading-relaxed text-slate-100">{project.underTheHood.summary}</p>
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-slate-300 mb-2">
                      Stack
                    </p>
                    <p className="font-mono text-xs text-sky-200">
                      {project.underTheHood.stack.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-slate-300 mb-2">
                      Engineering Notes
                    </p>
                    <ul className="space-y-2">
                      {project.underTheHood.notes.map((note) => (
                        <li key={note} className="flex items-start gap-2.5 text-slate-200">
                          <span
                            className="mt-2 w-1 h-1 rounded-full bg-slate-300 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </Reveal>

          {/* Bottom Previous / CTA / Next Project Navigation */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-8 sm:pt-10 border-t border-white/12">
            <button
              type="button"
              onClick={() => navigateHash('case-study', { projectId: prevProject.id })}
              className="min-h-[44px] inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] uppercase text-slate-200 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Prev: {prevProject.title}
            </button>

            <button
              type="button"
              onClick={() =>
                navigateHash('contact', {
                  inquiryType: project.inquiryType,
                  projectTitle: project.title,
                })
              }
              className="min-h-[44px] px-7 py-3.5 rounded-full bg-white text-[#070a0f] font-mono text-xs tracking-[0.16em] uppercase font-medium hover:bg-slate-200 transition-colors"
            >
              Request Similar Build →
            </button>

            <button
              type="button"
              onClick={() => navigateHash('case-study', { projectId: nextProject.id })}
              className="min-h-[44px] inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] uppercase text-slate-200 hover:text-white transition-colors"
            >
              Next: {nextProject.title}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
