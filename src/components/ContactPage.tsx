import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, Loader2, ShieldCheck } from 'lucide-react';
import { CONFIG, InquiryType } from '../config/studioConfig';
import { Reveal } from './Reveal';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const PROJECT_TYPES: InquiryType[] = [
  'Website',
  'Dashboard',
  'Launch Page',
  'Custom App',
];

interface FormErrors {
  name?: string;
  email?: string;
  brief?: string;
  turnstile?: string;
}

interface ContactPageProps {
  presetInquiryType?: InquiryType | null;
  presetProjectTitle?: string | null;
}

const MIN_FORM_DWELL_MS = 2000;
const SUBMISSION_COOLDOWN_MS = 30000;
const COOLDOWN_STORAGE_KEY = 'nb_last_inquiry_ts';

const readLastSubmitTs = (): number => {
  try {
    const raw = window.sessionStorage.getItem(COOLDOWN_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
};

const writeLastSubmitTs = (ts: number): void => {
  try {
    window.sessionStorage.setItem(COOLDOWN_STORAGE_KEY, String(ts));
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
};

export const ContactPage: React.FC<ContactPageProps> = ({
  presetInquiryType,
  presetProjectTitle,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState<InquiryType>(
    presetInquiryType ?? 'Website'
  );
  const [brief, setBrief] = useState('');
  // Honeypot trap field (remains empty for human visitors)
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>(
    'idle'
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const mountedAtRef = useRef<number>(Date.now());

  // Sync pre-selected project type when arriving from "Request Similar Build"
  useEffect(() => {
    if (presetInquiryType) {
      setProjectType(presetInquiryType);
    }
  }, [presetInquiryType]);

  // Cloudflare Turnstile state
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);

  const isTurnstileConfigured = CONFIG.turnstileSiteKey.length > 0;
  const isSubmissionConfigured =
    CONFIG.isProxiedContactEndpoint || CONFIG.web3formsAccessKey.length > 0;

  /**
   * Cloudflare Turnstile Initialization:
   * Configured via VITE_TURNSTILE_SITE_KEY in .env / Cloudflare Pages settings.
   */
  useEffect(() => {
    if (!isTurnstileConfigured || !turnstileContainerRef.current) return;

    let attachedScript: HTMLScriptElement | null = null;

    const mountWidget = () => {
      if (!window.turnstile || !turnstileContainerRef.current) return;
      if (turnstileWidgetIdRef.current) {
        window.turnstile.remove(turnstileWidgetIdRef.current);
      }
      turnstileWidgetIdRef.current = window.turnstile.render(
        turnstileContainerRef.current,
        {
          sitekey: CONFIG.turnstileSiteKey,
          theme: 'dark',
          callback: (token: string) => {
            setTurnstileToken(token);
            setErrors((prev) => ({ ...prev, turnstile: undefined }));
          },
          'expired-callback': () => setTurnstileToken(''),
          'error-callback': () => {
            setTurnstileToken('');
            setErrors((prev) => ({
              ...prev,
              turnstile: 'Security verification could not load. Please retry or email us directly.',
            }));
          },
        }
      );
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
    );

    if (window.turnstile) {
      mountWidget();
    } else if (!existingScript) {
      const script = document.createElement('script');
      script.src =
        'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.addEventListener('load', mountWidget);
      attachedScript = script;
      document.head.appendChild(script);
    } else {
      existingScript.addEventListener('load', mountWidget);
      attachedScript = existingScript;
    }

    return () => {
      if (attachedScript) {
        attachedScript.removeEventListener('load', mountWidget);
      }
      if (window.turnstile && turnstileWidgetIdRef.current) {
        window.turnstile.remove(turnstileWidgetIdRef.current);
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [isTurnstileConfigured]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedBrief = brief.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      nextErrors.name = 'Please enter your name (2–100 characters).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail) || trimmedEmail.length > 254) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (trimmedBrief.length < 15 || trimmedBrief.length > 3000) {
      nextErrors.brief =
        'Please share a short summary of what you need (15–3,000 characters).';
    }

    if (isTurnstileConfigured && !turnstileToken) {
      nextErrors.turnstile =
        'Please complete the quick security check before sending.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setServerError(null);

    // Silent honeypot rejection for automated spam bots
    if (honeypot.trim().length > 0) {
      setSubmitStatus('success');
      return;
    }

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // Basic dwell-time & session rate-limit hygiene
    const now = Date.now();
    if (now - mountedAtRef.current < MIN_FORM_DWELL_MS) {
      setSubmitStatus('error');
      setServerError('Please wait a moment and try submitting again.');
      return;
    }

    const lastTs = readLastSubmitTs();
    const elapsed = now - lastTs;
    if (lastTs > 0 && elapsed < SUBMISSION_COOLDOWN_MS) {
      const waitSec = Math.ceil((SUBMISSION_COOLDOWN_MS - elapsed) / 1000);
      setSubmitStatus('error');
      setServerError(
        `Please wait ${waitSec}s before sending another inquiry, or email ${CONFIG.studio.email} directly.`
      );
      return;
    }

    if (!isSubmissionConfigured) {
      setSubmitStatus('error');
      setServerError(
        `Online form submissions are not active yet. Please email us directly at ${CONFIG.studio.email} and we'll reply within 24 hours.`
      );
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const payload: Record<string, string | boolean> = {
        subject: `New Northbeam Inquiry — ${projectType} (${name.trim()})`,
        from_name: 'Northbeam Studio Website',
        name: name.trim(),
        email: email.trim(),
        project_type: projectType,
        reference_project: presetProjectTitle ?? 'None specified',
        message: brief.trim(),
        botcheck: false,
      };

      // Omit access_key in browser payload when submitting through a server-side proxy
      if (!CONFIG.isProxiedContactEndpoint) {
        payload.access_key = CONFIG.web3formsAccessKey;
      }

      if (isTurnstileConfigured && turnstileToken) {
        payload['cf-turnstile-response'] = turnstileToken;
      }

      const response = await fetch(CONFIG.web3formsEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (response.ok && data.success) {
        writeLastSubmitTs(Date.now());
        setSubmitStatus('success');
        setName('');
        setEmail('');
        setProjectType('Website');
        setBrief('');
        setHoneypot('');
        setErrors({});
        setTurnstileToken('');
        if (window.turnstile && turnstileWidgetIdRef.current) {
          window.turnstile.reset(turnstileWidgetIdRef.current);
        }
      } else {
        setSubmitStatus('error');
        setServerError(
          data.message ||
            'Something went wrong while sending your note. Please try again in a moment.'
        );
      }
    } catch {
      setSubmitStatus('error');
      setServerError(
        `Could not connect to send the form. Please try again or email ${CONFIG.studio.email} directly.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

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

  const handleReset = () => {
    setSubmitStatus('idle');
    setServerError(null);
    setErrors({});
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

            {/* Right Frosted-Glass Form Card */}
            <Reveal className="lg:col-span-7" delayMs={70}>
              <div className="glass-card rounded-3xl p-6 sm:p-10 lg:p-11">
                {submitStatus === 'success' ? (
                  <div
                    className="text-center py-10 space-y-4"
                    role="status"
                    aria-live="polite"
                  >
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center mx-auto">
                      <Check className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <h2 className="font-display text-2xl">Inquiry received.</h2>
                    <p className="text-sm text-slate-200 max-w-sm mx-auto leading-relaxed">
                      Thank you for reaching out to Northbeam. We&apos;ll reply within 24 hours
                      with clear next steps.
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="min-h-[44px] mt-4 px-6 py-2.5 rounded-full border border-white/25 font-mono text-[10px] tracking-[0.16em] uppercase hover:bg-white/10 transition-colors"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    {/* Honeypot field hidden from screen readers and keyboard flow */}
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="contact-company-website">Leave this field empty</label>
                      <input
                        id="contact-company-website"
                        name="botcheck"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    {presetProjectTitle && (
                      <div className="rounded-2xl border border-sky-400/30 bg-sky-400/10 px-4 py-3 font-mono text-[11px] tracking-[0.12em] uppercase text-sky-200">
                        Requesting build similar to: {presetProjectTitle}
                      </div>
                    )}

                    {submitStatus === 'error' && serverError && (
                      <div
                        role="alert"
                        className="flex items-start gap-3 rounded-2xl border border-rose-400/35 bg-rose-500/10 px-4 py-3.5 text-sm text-rose-200"
                      >
                        <AlertCircle
                          className="w-4 h-4 mt-0.5 shrink-0 text-rose-400"
                          aria-hidden="true"
                        />
                        <p className="leading-relaxed">{serverError}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block font-mono text-[10px] tracking-[0.2em] uppercase text-slate-200 mb-2"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          maxLength={100}
                          required
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name)
                              setErrors((prev) => ({ ...prev, name: undefined }));
                          }}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={
                            errors.name ? 'contact-name-error' : undefined
                          }
                          placeholder="Alex Rivera"
                          className={`min-h-[44px] w-full bg-white/8 border rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400/75 focus:outline-none transition-colors ${
                            errors.name
                              ? 'border-rose-400/70 focus:border-rose-300'
                              : 'border-white/15 focus:border-white/50'
                          }`}
                        />
                        {errors.name && (
                          <p
                            id="contact-name-error"
                            className="mt-1.5 text-xs text-rose-300"
                          >
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block font-mono text-[10px] tracking-[0.2em] uppercase text-slate-200 mb-2"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          maxLength={254}
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email)
                              setErrors((prev) => ({ ...prev, email: undefined }));
                          }}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={
                            errors.email ? 'contact-email-error' : undefined
                          }
                          placeholder="alex@company.com"
                          className={`min-h-[44px] w-full bg-white/8 border rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400/75 focus:outline-none transition-colors ${
                            errors.email
                              ? 'border-rose-400/70 focus:border-rose-300'
                              : 'border-white/15 focus:border-white/50'
                          }`}
                        />
                        {errors.email && (
                          <p
                            id="contact-email-error"
                            className="mt-1.5 text-xs text-rose-300"
                          >
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Interactive Project Type Selector (44px+ tap targets) */}
                    <div>
                      <span
                        id="project-type-label"
                        className="block font-mono text-[10px] tracking-[0.2em] uppercase text-slate-200 mb-2.5"
                      >
                        What are you looking to build?
                      </span>
                      <div
                        role="radiogroup"
                        aria-labelledby="project-type-label"
                        className="flex flex-wrap gap-2"
                      >
                        {PROJECT_TYPES.map((type) => {
                          const isSelected = projectType === type;
                          return (
                            <button
                              key={type}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              onClick={() => setProjectType(type)}
                              className={`min-h-[44px] px-4 py-2 rounded-full border font-mono text-[10px] tracking-[0.14em] uppercase transition-all whitespace-nowrap ${
                                isSelected
                                  ? 'border-white bg-white text-[#070a0f] font-medium'
                                  : 'border-white/25 bg-white/8 text-slate-200 hover:border-white/55 hover:text-white'
                              }`}
                            >
                              {type}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-brief"
                        className="block font-mono text-[10px] tracking-[0.2em] uppercase text-slate-200 mb-2"
                      >
                        Project Overview
                      </label>
                      <textarea
                        id="contact-brief"
                        name="message"
                        rows={4}
                        maxLength={3000}
                        required
                        value={brief}
                        onChange={(e) => {
                          setBrief(e.target.value);
                          if (errors.brief)
                            setErrors((prev) => ({ ...prev, brief: undefined }));
                        }}
                        aria-invalid={Boolean(errors.brief)}
                        aria-describedby={
                          errors.brief ? 'contact-brief-error' : undefined
                        }
                        placeholder="Share what's slowing things down today, your rough timeline, and what success looks like..."
                        className={`w-full bg-white/8 border rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400/75 focus:outline-none transition-colors resize-none ${
                          errors.brief
                            ? 'border-rose-400/70 focus:border-rose-300'
                            : 'border-white/15 focus:border-white/50'
                        }`}
                      />
                      {errors.brief && (
                        <p
                          id="contact-brief-error"
                          className="mt-1.5 text-xs text-rose-300"
                        >
                          {errors.brief}
                        </p>
                      )}
                    </div>

                    {/* Cloudflare Turnstile Container */}
                    {(isTurnstileConfigured || errors.turnstile) && (
                      <div className="space-y-1.5">
                        {isTurnstileConfigured && (
                          <div
                            id="turnstile-widget-container"
                            ref={turnstileContainerRef}
                            className="min-h-[65px]"
                          />
                        )}
                        {errors.turnstile && (
                          <p className="text-xs text-rose-300">{errors.turnstile}</p>
                        )}
                      </div>
                    )}

                    {!isTurnstileConfigured && (
                      <div className="flex items-center gap-2 text-[11px] font-mono tracking-[0.12em] uppercase text-slate-300">
                        <ShieldCheck
                          className="w-3.5 h-3.5 text-sky-300 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Spam-filtered inquiry form</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="min-h-[48px] w-full py-3.5 rounded-full bg-white text-[#070a0f] font-mono text-xs tracking-[0.18em] uppercase font-medium hover:bg-slate-200 disabled:opacity-60 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          Sending Inquiry...
                        </>
                      ) : (
                        'Send Inquiry →'
                      )}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
