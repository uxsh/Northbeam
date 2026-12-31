import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Loader2 } from 'lucide-react';
import { CONFIG, InquiryType } from '../config/studioConfig';
import { ContainerAutoHideScrollbar } from './CustomScrollbar';
import { Reveal } from './Reveal';

declare global {
  interface Window {
    Tally?: {
      loadEmbeds: () => void;
    };
  }
}

const TALLY_EMBED_URL =
  'https://tally.so/embed/rDVqEl?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1';
const TALLY_DIRECT_URL = 'https://tally.so/r/rDVqEl';
const TALLY_SCRIPT_URL = 'https://tally.so/widgets/embed.js';

interface ContactPageProps {
  presetInquiryType?: InquiryType | null;
  presetProjectTitle?: string | null;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  presetInquiryType,
  presetProjectTitle,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isFormLoaded, setIsFormLoaded] = useState(false);
  const [embedScriptFailed, setEmbedScriptFailed] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const initTallyEmbeds = useCallback(() => {
    if (typeof window !== 'undefined' && window.Tally) {
      window.Tally.loadEmbeds();
    }
  }, []);

  // Load Tally's official embed script once and re-invoke loadEmbeds() on route mounts
  useEffect(() => {
    if (typeof window !== 'undefined' && window.Tally) {
      initTallyEmbeds();
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${TALLY_SCRIPT_URL}"]`
    );

    const handleError = () => setEmbedScriptFailed(true);

    if (existingScript) {
      existingScript.addEventListener('load', initTallyEmbeds);
      existingScript.addEventListener('error', handleError);
      return () => {
        existingScript.removeEventListener('load', initTallyEmbeds);
        existingScript.removeEventListener('error', handleError);
      };
    }

    const script = document.createElement('script');
    script.src = TALLY_SCRIPT_URL;
    script.async = true;
    script.addEventListener('load', initTallyEmbeds);
    script.addEventListener('error', handleError);
    document.body.appendChild(script);

    return () => {
      script.removeEventListener('load', initTallyEmbeds);
      script.removeEventListener('error', handleError);
    };
  }, [initTallyEmbeds]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONFIG.studio.email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = CONFIG.studio.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2200);
  };

  return (
    <section
      id="page-contact"
      aria-label="Contact Northbeam Studio"
      className="page-enter bg-[radial-gradient(ellipse_at_20%_80%,_rgba(16,42,67,0.45)_0%,_#070a0f_70%)] relative overflow-hidden"
    >
      {/* Subtle ambient lights */}
      <div
        className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_78%_22%,_rgba(29,78,122,0.34)_0%,_rgba(56,189,248,0.08)_32%,_transparent_58%)]"
        aria-hidden="true"
      />

      {/* Brief "Copied" Toast */}
      {copiedEmail && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 glass-pill rounded-full px-4 py-2.5 flex items-center gap-2 font-mono text-xs text-emerald-300 border border-emerald-400/35"
        >
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          Copied {CONFIG.studio.email}
        </div>
      )}

      <div className="relative z-10 min-h-screen flex flex-col justify-center px-6 sm:px-10 md:px-14 pt-28 sm:pt-36 pb-20 sm:pb-28">
        <div className="max-w-5xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-start">
            {/* Left Info Column */}
            <Reveal className="lg:col-span-5 space-y-8 sm:space-y-10">
              <div>
                <p className="font-mono text-[11px] tracking-[0.22em] text-sky-300 uppercase mb-3">
                  Inquiries
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-light tracking-tight leading-tight text-white">
                  Tell us what you want to simplify or launch.
                </h1>
                <p className="mt-4 sm:mt-5 text-sm sm:text-base text-slate-200 leading-relaxed">
                  Share a short note below. You&apos;ll hear back directly within 24 hours with a
                  clear plan, fixed price, and delivery date.
                </p>
              </div>

              <div className="space-y-5 sm:space-y-6 border-t border-white/15 pt-6 sm:pt-8 font-mono text-xs">
                <div>
                  <p className="text-slate-300 uppercase tracking-[0.2em] mb-1.5">
                    Direct Email
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={`mailto:${CONFIG.studio.email}`}
                      className="text-white hover:text-sky-300 transition-colors text-sm py-1"
                    >
                      {CONFIG.studio.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label={`Copy email address ${CONFIG.studio.email}`}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/18 border border-white/20 text-[10px] tracking-[0.14em] uppercase text-white transition-colors"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          Copy Email
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-slate-300 uppercase tracking-[0.2em] mb-1">
                    Location
                  </p>
                  <p className="text-white">{CONFIG.studio.location}</p>
                </div>

                <div>
                  <p className="text-slate-300 uppercase tracking-[0.2em] mb-1">
                    Availability
                  </p>
                  <p className="inline-flex items-center gap-2 text-emerald-300">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot"
                      aria-hidden="true"
                    />
                    {CONFIG.studio.availability}
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Right Frosted-Glass Tally Embed Card */}
            <Reveal className="lg:col-span-7" delayMs={70}>
              <div className="glass-card rounded-3xl p-6 sm:p-10 lg:p-11">
                {(presetProjectTitle || presetInquiryType) && (
                  <div className="mb-6 rounded-2xl border border-sky-400/30 bg-sky-400/10 px-4 py-3 font-mono text-[11px] tracking-[0.12em] uppercase text-sky-200">
                    {presetProjectTitle
                      ? `Requesting build similar to: ${presetProjectTitle}`
                      : `Project focus: ${presetInquiryType}`}
                  </div>
                )}

                <div className="relative w-full">
                  <div
                    ref={scrollContainerRef}
                    className="custom-scroll-container relative min-h-[480px] max-h-[64vh] sm:max-h-[540px] w-full overflow-y-auto overflow-x-hidden pr-2.5 touch-pan-y"
                  >
                    {!isFormLoaded && (
                      <div
                        role="status"
                        aria-live="polite"
                        className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-300 pointer-events-none"
                      >
                        <Loader2
                          className="w-5 h-5 animate-spin text-sky-300"
                          aria-hidden="true"
                        />
                        <span className="font-mono text-[11px] tracking-[0.18em] uppercase">
                          Loading inquiry form...
                        </span>
                      </div>
                    )}

                    <iframe
                      src={TALLY_EMBED_URL}
                      width="100%"
                      frameBorder={0}
                      marginHeight={0}
                      marginWidth={0}
                      scrolling={embedScriptFailed ? 'auto' : 'no'}
                      title="Northbeam Studio Project Inquiry Form"
                      onLoad={() => {
                        setIsFormLoaded(true);
                        initTallyEmbeds();
                      }}
                      className={`w-full min-h-[480px] border-0 overflow-hidden bg-transparent transition-opacity duration-300 ${
                        isFormLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </div>

                  {/* Custom Auto-Hiding Scrollbar matching the website's scrollbar */}
                  <ContainerAutoHideScrollbar
                    containerRef={scrollContainerRef}
                    contentTrigger={isFormLoaded}
                  />
                </div>

                <div className="mt-4 pt-4 border-t border-white/12 flex items-center justify-end">
                  <a
                    href={TALLY_DIRECT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase text-slate-300 hover:text-white transition-colors py-1"
                  >
                    Form not loading? Open directly ↗
                    <ExternalLink className="w-3 h-3 sr-only" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
