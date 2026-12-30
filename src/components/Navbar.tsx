import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { CONFIG } from '../config/studioConfig';
import { RouteView, navigateHash } from '../utils/router';
import { NorthbeamMark } from './NorthbeamMark';

interface NavbarProps {
  activeView: RouteView;
}

const NAV_ITEMS: {
  id: Exclude<RouteView, 'case-study'>;
  label: string;
  href: string;
}[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeView }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogPanelRef = useRef<HTMLElement>(null);

  const normalizedActive = activeView === 'case-study' ? 'work' : activeView;
  const activeLabel =
    NAV_ITEMS.find((item) => item.id === normalizedActive)?.label ?? 'Home';

  useEffect(() => {
    setMobileOpen(false);
  }, [activeView]);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
        return;
      }

      if (e.key === 'Tab' && dialogPanelRef.current) {
        const focusables = dialogPanelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    view: Exclude<RouteView, 'case-study'>
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    navigateHash(view);
  };

  return (
    <>
      <header className="fixed top-4 sm:top-5 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        {/* Desktop & Tablet Floating Frosted-Glass Pill (44px+ tap targets) */}
        <nav
          aria-label="Primary navigation"
          className="hidden sm:flex glass-pill-light pointer-events-auto rounded-full px-2 py-1.5 items-center gap-1.5 transition-all duration-300"
        >
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, 'home')}
            aria-label="Northbeam Home"
            className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0"
          >
            <NorthbeamMark className="w-5 h-5" />
          </a>

          <div className="flex items-center gap-1 font-mono text-[11px] tracking-[0.16em] uppercase">
            {NAV_ITEMS.map((item) => {
              const isMatch = normalizedActive === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.id)}
                  aria-current={isMatch ? 'page' : undefined}
                  className={`min-h-[44px] inline-flex items-center px-4 py-2 rounded-full transition-all whitespace-nowrap shrink-0 ${
                    isMatch
                      ? 'text-white bg-white/15'
                      : 'text-slate-200/80 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>

          <div
            className="flex items-center pl-2.5 pr-3 border-l border-white/15 ml-0.5"
            title={CONFIG.studio.availability}
          >
            <span
              className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot shadow-[0_0_10px_#34d399]"
              aria-hidden="true"
            />
            <span className="sr-only">{CONFIG.studio.availability}</span>
          </div>
        </nav>

        {/* Mobile Compact Pill Bar (< 640px, 44px+ tap targets) */}
        <nav
          aria-label="Mobile navigation bar"
          className="flex sm:hidden glass-pill-light pointer-events-auto rounded-full px-2 py-1.5 items-center justify-between w-full max-w-sm"
        >
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, 'home')}
            aria-label="Northbeam Home"
            className="min-h-[44px] flex items-center gap-2.5 pl-1 pr-2 rounded-full"
          >
            <span className="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center shrink-0">
              <NorthbeamMark className="w-4 h-4" />
            </span>
            <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-white">
              Northbeam
            </span>
          </a>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-slate-200">
              {activeLabel}
            </span>
            <button
              ref={toggleBtnRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-sidebar"
              className="w-11 h-11 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center text-white transition-colors"
            >
              {mobileOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Compact Non-Fullscreen Floating Glass Mobile Sidebar */}
      {mobileOpen && (
        <div
          id="mobile-nav-sidebar"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-[60] sm:hidden"
        >
          {/* Subtle Light-Blur Tap-Outside Backdrop so the page stays visible */}
          <div
            onClick={() => {
              setMobileOpen(false);
              toggleBtnRef.current?.focus();
            }}
            className="absolute inset-0 bg-black/75 backdrop-blur-[1px]"
            aria-hidden="true"
          />

          {/* Compact Floating Right Sidebar (Auto-height, ~72% width — never fullscreen) */}
          <aside
            ref={dialogPanelRef}
            className="sidebar-enter absolute top-20 right-4 w-[min(74vw,275px)] max-h-[calc(100vh-6rem)] overflow-y-auto rounded-3xl border border-white/20 bg-[radial-gradient(circle_at_90%_12%,_rgba(56,189,248,0.24)_0%,_rgba(24,62,98,0.32)_42%,_rgba(9,13,22,0.92)_90%)] backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] p-4 flex flex-col gap-3"
          >
            {/* Compact Header */}
            <div className="flex items-center justify-between px-1 pb-2.5 border-b border-white/12">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-slate-300">
                <NorthbeamMark className="w-3.5 h-3.5 text-white" />
                Navigation
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  toggleBtnRef.current?.focus();
                }}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Links */}
            <nav aria-label="Mobile sidebar links" className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isMatch = normalizedActive === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.id)}
                    aria-current={isMatch ? 'page' : undefined}
                    className={`min-h-[52px] flex items-center justify-between px-3.5 py-2.5 rounded-2xl border transition-all ${
                      isMatch
                        ? 'bg-white/14 border-white/30 text-white shadow-[0_8px_22px_rgba(29,78,122,0.28)]'
                        : 'bg-white/[0.03] border-transparent text-slate-200 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    <span className="block font-display text-base font-medium tracking-tight leading-tight">
                      {item.label}
                    </span>
                    <ArrowUpRight
                      className={`w-4 h-4 shrink-0 ${
                        isMatch ? 'text-sky-300' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
            </nav>

            {/* Compact Footer Action */}
            <div className="pt-2.5 border-t border-white/12 flex flex-col gap-2.5">
              <div className="flex items-center justify-between px-1 font-mono text-[9px] tracking-[0.14em] uppercase text-emerald-300">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot"
                    aria-hidden="true"
                  />
                  {CONFIG.studio.availability}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigateHash('contact');
                }}
                className="min-h-[44px] w-full rounded-full bg-white text-[#070a0f] font-mono text-[10px] tracking-[0.16em] uppercase font-semibold hover:bg-slate-200 transition-colors"
              >
                Start a Project →
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
