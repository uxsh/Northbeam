/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CONFIG, PROJECTS } from './config/studioConfig';
import { Navbar } from './components/Navbar';
import { NorthbeamMark } from './components/NorthbeamMark';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { WindowAutoHideScrollbar } from './components/CustomScrollbar';
import { HomePage } from './components/HomePage';
import { WorkCarousel } from './components/WorkCarousel';
import { CaseStudyPage } from './components/CaseStudyPage';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';
import { ParsedRoute, navigateHash, parseHashRoute } from './utils/router';

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() =>
    parseHashRoute(typeof window !== 'undefined' ? window.location.hash : '')
  );

  const [carouselIndex, setCarouselIndex] = useState<number>(() => {
    const initial = parseHashRoute(
      typeof window !== 'undefined' ? window.location.hash : ''
    );
    if (initial.projectId) {
      const idx = PROJECTS.findIndex((p) => p.id === initial.projectId);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });

  // Clean state-machine hashchange listener (zero overlapping setTimeouts)
  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      setRoute(parsed);

      if (parsed.projectId) {
        const idx = PROJECTS.findIndex((p) => p.id === parsed.projectId);
        if (idx >= 0) setCarouselIndex(idx);
      }

      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Sync document.title per active route
  useEffect(() => {
    if (route.view === 'case-study' && route.projectId) {
      const proj = PROJECTS.find((p) => p.id === route.projectId);
      document.title = proj
        ? `${proj.title} — ${CONFIG.studio.name} Studio`
        : `${CONFIG.studio.name} — Work`;
    } else if (route.view === 'work') {
      document.title = `Work — ${CONFIG.studio.name} Studio`;
    } else if (route.view === 'about') {
      document.title = `About — ${CONFIG.studio.name} Studio`;
    } else if (route.view === 'contact') {
      document.title = `Contact — ${CONFIG.studio.name} Studio`;
    } else {
      document.title = `${CONFIG.studio.name} — ${CONFIG.studio.tagline}`;
    }
  }, [route]);

  const activeCaseStudyProject =
    PROJECTS.find((p) => p.id === route.projectId) ?? PROJECTS[0];

  const routeKey = `${route.view}:${route.projectId ?? ''}:${route.presetInquiryType ?? ''}`;

  return (
    <div className="min-h-screen flex flex-col bg-obsidian text-white">
      {/* Subtle Film Grain Texture */}
      <div className="noise-overlay" aria-hidden="true" />

      {/* Subtle Scroll Progress Indicator */}
      <ScrollProgressBar routeKey={routeKey} />

      {/* Custom Auto-Hiding Website Scrollbar (Desktop & Mobile) */}
      <WindowAutoHideScrollbar routeKey={routeKey} />

      {/* Persistent Floating Frosted-Glass Navigation */}
      <Navbar activeView={route.view} />

      {/* Main Routed Content (Keyed clean state-machine mount) */}
      <main className="flex-1" key={routeKey}>
        {route.view === 'home' && <HomePage />}
        {route.view === 'work' && (
          <WorkCarousel
            activeIndex={carouselIndex}
            onChangeIndex={setCarouselIndex}
          />
        )}
        {route.view === 'case-study' && (
          <CaseStudyPage project={activeCaseStudyProject} />
        )}
        {route.view === 'about' && <AboutPage />}
        {route.view === 'contact' && (
          <ContactPage
            presetInquiryType={route.presetInquiryType}
            presetProjectTitle={route.presetProjectTitle}
          />
        )}
      </main>

      {/* Quiet Production Footer flowing seamlessly from page canvas */}
      <footer className="bg-[#070a0f] bg-[radial-gradient(ellipse_at_50%_100%,_rgba(29,78,122,0.22)_0%,_transparent_75%)] px-6 sm:px-10 md:px-14 py-12 sm:py-14">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5 sm:gap-4 font-mono text-[10px] tracking-[0.18em] uppercase text-slate-300">
          <span className="inline-flex items-center gap-2.5">
            <NorthbeamMark className="w-4 h-4 text-white/90" />
            <span>
              &copy; {CONFIG.studio.foundedYear} {CONFIG.studio.name} Studio
            </span>
          </span>
          <div className="flex items-center gap-6">
            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                navigateHash('work');
              }}
              className="min-h-[44px] inline-flex items-center hover:text-white transition-colors"
            >
              Work
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                navigateHash('about');
              }}
              className="min-h-[44px] inline-flex items-center hover:text-white transition-colors"
            >
              About
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                navigateHash('contact');
              }}
              className="min-h-[44px] inline-flex items-center hover:text-white transition-colors"
            >
              Contact
            </a>
          </div>
          <a
            href={`mailto:${CONFIG.studio.email}`}
            className="min-h-[44px] inline-flex items-center hover:text-white transition-colors lowercase tracking-normal text-xs"
          >
            {CONFIG.studio.email}
          </a>
        </div>
      </footer>
    </div>
  );
}
