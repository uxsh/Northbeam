/**
 * ============================================================================
 * NORTHBEAM STUDIO — SINGLE CENTRAL CONFIGURATION (CONFIG)
 * ============================================================================
 * Update your studio email, live product links, Web3Forms key, Cloudflare
 * Turnstile site key, copy, FAQs, and project cover images in this file.
 *
 * TO REPLACE PROJECT COVER IMAGES:
 * Drop your own .jpg / .png / .webp files inside `public/images/work/`
 * and update `coverImage` on any project below (e.g. '/images/work/my-shot.jpg').
 */

export type ProjectBadge = 'LIVE PRODUCT' | 'CONCEPT STUDY';
export type WorkFilter =
  | 'All'
  | 'Live Products'
  | 'Websites'
  | 'Dashboards'
  | 'Launch Pages';
export type InquiryType = 'Website' | 'Dashboard' | 'Launch Page' | 'Custom App';

export interface ProjectMetric {
  label: string;
  val: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  type: ProjectBadge;
  /** Category used by the "All Work" filter pills */
  workFilter: Exclude<WorkFilter, 'All' | 'Live Products'>;
  /** Pre-selected option when clicking "Request Similar Build" */
  inquiryType: InquiryType;
  /** Path to poster/cover image in `public/images/work/` */
  coverImage: string;
  role: string;
  timeline: string;
  status: string;
  /** Plain-English summary for business owners & founders */
  tagline: string;
  accent: string;
  glowBg: string;
  cardGradient: string;
  /** External links (shown when present) */
  liveUrl?: string;
  sourceUrl?: string;
  /** Client-facing Case Study narrative (zero jargon) */
  problem: string;
  solution: string;
  keyFeatures: string[];
  deliverables: string[];
  outcome: string;
  metrics: ProjectMetric[];
  /** Tucked inside the collapsible "Under the Hood" drawer on Case Study pages only */
  underTheHood: {
    summary: string;
    stack: string[];
    notes: string[];
  };
}

const MERIDIAN_URL = 'https://openmeridian.vercel.app/';

const envStr = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';

/**
 * Only permit relative same-origin proxy paths (e.g. '/api/contact') or HTTPS endpoints.
 */
const resolveSafeEndpoint = (raw: string, fallback: string): string => {
  const candidate = raw.trim();
  if (!candidate) return fallback;
  if (candidate.startsWith('/') && !candidate.startsWith('//')) return candidate;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === 'https:' ? parsed.toString() : fallback;
  } catch {
    return fallback;
  }
};

export const CONFIG = {
  studio: {
    name: 'Northbeam',
    tagline: 'Independent Design & Engineering Studio',
    email: envStr(import.meta.env.VITE_STUDIO_EMAIL) || 'northbeamworks@outlook.com',
    location: 'India / Remote (IST UTC+5:30)',
    locationShort: 'India / Remote',
    availability: 'Available for work',
    foundedYear: '2026',
  },

  /**
   * Contact Form & Anti-Spam Configuration (configured via .env / Cloudflare Pages env vars)
   *
   * SECURITY NOTE FOR STATIC DEPLOYMENTS:
   * Any VITE_* variable is embedded into the public client bundle at build time and visible
   * to visitors inspecting network traffic or JS assets. Web3Forms access keys are designed as
   * public submission identifiers, NOT private secrets.
   *
   * If you require strict key isolation, custom rate limiting, or server-side Origin/Referer
   * enforcement, set VITE_CONTACT_PROXY_URL=/api/contact to route submissions through a
   * Cloudflare Pages Function / Worker that holds WEB3FORMS_ACCESS_KEY and TURNSTILE_SECRET_KEY
   * privately on the server and verifies Turnstile tokens via Cloudflare's siteverify API.
   */
  web3formsAccessKey: envStr(import.meta.env.VITE_WEB3FORMS_ACCESS_KEY),
  web3formsEndpoint: resolveSafeEndpoint(
    envStr(import.meta.env.VITE_CONTACT_PROXY_URL),
    'https://api.web3forms.com/submit'
  ),
  isProxiedContactEndpoint: Boolean(envStr(import.meta.env.VITE_CONTACT_PROXY_URL)),
  turnstileSiteKey: envStr(import.meta.env.VITE_TURNSTILE_SITE_KEY),

  /** Home — Client Outcomes */
  outcomes: [
    {
      label: 'MORE LEADS',
      accentClass: 'group-hover:text-sky-400',
      title: 'More Booked Calls',
      description:
        'Clear, mobile-ready websites and simple quote calculators that turn casual visitors into paying leads without long forms.',
      targetProjectId: 'kestrel-roofing',
      ctaLabel: 'See Kestrel Study',
    },
    {
      label: 'LESS ADMIN WORK',
      accentClass: 'group-hover:text-emerald-400',
      title: 'Fewer Spreadsheets',
      description:
        'Calm weekly dashboards that put cashflow, orders, and overdue tasks on one screen—so you stop stitching files together on Fridays.',
      targetProjectId: 'ledgerline-ops',
      ctaLabel: 'See Ledgerline Study',
    },
    {
      label: 'FASTER LAUNCHES',
      accentClass: 'group-hover:text-rose-400',
      title: 'Launch in Days',
      description:
        'Focused product and waitlist pages built to test real customer demand quickly, collect early signups, and look credible on day one.',
      targetProjectId: 'cinder-brew',
      ctaLabel: 'See Cinder Study',
    },
  ],

  /** Home & About — How Working Together Works */
  processSteps: [
    {
      timing: 'Within 24 Hours',
      title: 'Scope in 24h',
      description:
        'Send a short brief or jump on a 20-minute call. You get a plain-English plan, a fixed price, and a firm delivery date the next day.',
    },
    {
      timing: 'Days 3 - 10',
      title: 'Build & Preview',
      description:
        'You get a private live preview link early in the week so you can click through on your phone and laptop before anything is finalized.',
    },
    {
      timing: 'Days 7 - 14',
      title: 'Launch & Handoff',
      description:
        'We publish on fast, reliable hosting, connect your custom domain and inquiry forms, and hand over full ownership with simple editing notes.',
    },
  ],

  faqs: [
    {
      question: 'How long does a typical project take?',
      answer:
        'Focused launch pages take around 7 days. Conversion websites and quote flows take 10–14 days. Custom dashboards and multi-screen tools typically take 2–4 weeks depending on your workflows.',
    },
    {
      question: 'How does pricing work?',
      answer:
        'Every project is quoted as a clear, fixed flat fee after our 24-hour scope—never open-ended hourly billing or surprise agency retainers.',
    },
    {
      question: 'Do I own everything after launch?',
      answer:
        'Yes, 100%. Your domain, website files, form notifications, and content belong entirely to you with zero ongoing lock-in.',
    },
    {
      question: 'What if I need changes after we preview?',
      answer:
        'Two focused rounds of revisions are built into every sprint while you review the live preview link, so every word, button, and layout feels right before launch.',
    },
  ],

  /**
   * Portfolio Projects & Case Studies (Single Source of Truth)
   * - Add, edit, or reorder items below to update Home, Work Carousel, All Work filters, and Case Studies.
   * - Any project (both 'LIVE PRODUCT' and 'CONCEPT STUDY') can include an optional `liveUrl`
   *   to surface "Live" / "Live Demo" / "Visit Live Site" links across all views.
   * - Set `type: 'LIVE PRODUCT'` to promote a concept demo into a production product.
   */
  projects: [
    {
      id: 'meridian',
      title: 'Meridian',
      type: 'LIVE PRODUCT',
      workFilter: 'Dashboards',
      inquiryType: 'Custom App',
      coverImage: '/images/work/meridian.svg',
      role: 'Design & Product Build',
      timeline: '4 Weeks',
      status: 'Live Demo',
      tagline:
        'A calm, fast workspace for small teams to organize daily tasks without bloat.',
      accent: '#38bdf8',
      glowBg:
        'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.34) 0%, rgba(18, 58, 92, 0.65) 45%, #070a0f 100%)',
      cardGradient:
        'linear-gradient(155deg, #0d2137 0%, #1d4e7a 48%, #070d16 100%)',
      liveUrl: MERIDIAN_URL,
      sourceUrl: MERIDIAN_URL,
      problem:
        'Small teams often get trapped between basic note apps that get messy fast and heavy enterprise tools that take more time to update than the actual work.',
      solution:
        'Built a focused team workspace that opens instantly, keeps priorities visible at a glance, and lets everyone update task progress in two clicks.',
      keyFeatures: [
        'Clean task board with quick keyboard shortcuts and clear status lanes',
        'Simple team access, priority filters, and distraction-free views',
        'Works smoothly across laptops, tablets, and phones',
        'Fast loading speeds from anywhere in the world',
      ],
      deliverables: [
        'Product Design & Flow',
        'Interactive Team Workspace',
        'Mobile & Desktop Layouts',
        'Live Public Hosting Setup',
      ],
      outcome:
        'Serves as a live interactive demo—proof that we design and ship complete, reliable software ready for real daily use.',
      metrics: [
        { label: 'Focus Time', val: '+35%' },
        { label: 'Page Load', val: '< 0.8s' },
        { label: 'Availability', val: 'LIVE' },
      ],
      underTheHood: {
        summary:
          'Built with a type-safe full-stack architecture and edge-cached delivery for instant transitions and zero layout shift.',
        stack: ['TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'Vercel Edge'],
        notes: [
          'Optimistic UI updates keep task drag, status changes, and filters instantaneous.',
          'Modular state architecture separates workspace views from persistence.',
        ],
      },
    },
    {
      id: 'kestrel-roofing',
      title: 'Kestrel Roofing',
      type: 'CONCEPT STUDY',
      workFilter: 'Websites',
      inquiryType: 'Website',
      coverImage: '/images/work/kestrel-roofing.svg',
      role: 'Website & Lead Flow',
      timeline: '10 Days',
      status: 'Concept Study',
      tagline:
        'A mobile-first local service site with a 3-click instant estimate flow.',
      accent: '#f59e0b',
      glowBg:
        'radial-gradient(circle at 50% 42%, rgba(245, 158, 11, 0.32) 0%, rgba(78, 48, 16, 0.65) 45%, #070a0f 100%)',
      cardGradient:
        'linear-gradient(155deg, #27221b 0%, #5c4323 50%, #0d0b09 100%)',
      problem:
        'Homeowners searching for local trades on their phone leave quickly when phone numbers are hidden and quote requests ask 12 tedious questions.',
      solution:
        'Created a trust-first landing page centered around a 3-step price range estimator and a clear tap-to-call button visible right away.',
      keyFeatures: [
        'Instant tap-to-call button and local service guarantees at the top',
        'Interactive 3-click quote estimator (service → home size → estimate)',
        'Spam-filtered lead capture sending clean summaries straight to your inbox',
        'Fast mobile loading built for local search visitors',
      ],
      deliverables: [
        'Conversion Copy & Layout',
        '3-Click Quote Calculator',
        'Mobile-First Website',
        'Spam-Protected Lead Form',
      ],
      outcome:
        'Turns a slow, 10-field contact page into a 30-second estimate experience—helping local service owners capture more qualified phone and email leads.',
      metrics: [
        { label: 'Quote Flow', val: '3 Clicks' },
        { label: 'Mobile Score', val: '100%' },
        { label: 'Form Drop-off', val: '-70%' },
      ],
      underTheHood: {
        summary:
          'Static-first bundle deployed on global edge nodes with zero heavy runtime overhead and Web3Forms + Turnstile spam filtering.',
        stack: ['React', 'TypeScript', 'Tailwind CSS', 'Web3Forms', 'Cloudflare Pages'],
        notes: [
          'Zero-backend static bundle ensures sub-second First Contentful Paint on 4G mobile networks.',
          'Accessible form validation and semantic local business schema markup.',
        ],
      },
    },
    {
      id: 'ledgerline-ops',
      title: 'Ledgerline Ops',
      type: 'CONCEPT STUDY',
      workFilter: 'Dashboards',
      inquiryType: 'Dashboard',
      coverImage: '/images/work/ledgerline-ops.svg',
      role: 'Operations Dashboard',
      timeline: '2 Weeks',
      status: 'Concept Study',
      tagline:
        'One calm weekly dashboard replacing five messy manual spreadsheets.',
      accent: '#10b981',
      glowBg:
        'radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.32) 0%, rgba(10, 56, 44, 0.68) 45%, #070a0f 100%)',
      cardGradient:
        'linear-gradient(155deg, #07221c 0%, #0f4c3f 48%, #060b0a 100%)',
      problem:
        'Founders and small operations teams lose hours every Friday copying numbers across five different spreadsheets just to check cashflow and open orders.',
      solution:
        'Designed a single-screen weekly overview showing revenue, pending orders, and overdue invoices with instant filters and one-click spreadsheet downloads.',
      keyFeatures: [
        'At-a-glance summary cards for weekly revenue, orders, and overdue bills',
        'Quick search, status filter buttons, and date-range switching',
        'Clean easy-to-scan lists with one-click CSV report download',
        'Phone-friendly layout for checking business numbers between meetings',
      ],
      deliverables: [
        'Weekly Workflow Review',
        'Executive Summary View',
        'Interactive Filtering & Search',
        'One-Click Report Export',
      ],
      outcome:
        'Cuts hours of repetitive weekly number-crunching down to a single screen where bottlenecks stand out immediately.',
      metrics: [
        { label: 'Weekly Prep', val: '1 Screen' },
        { label: 'Export', val: '1-Click CSV' },
        { label: 'Admin Saved', val: '4 hrs/wk' },
      ],
      underTheHood: {
        summary:
          'Componentized React dashboard using tabular numeric alignment, memoized filter pipelines, and client-side RFC-4180 CSV serialization.',
        stack: ['TypeScript', 'React', 'Tailwind CSS', 'Tabular Data Grid', 'CSV Serializer'],
        notes: [
          'Strict tabular-nums typography guarantees vertical alignment across currency columns.',
          'Composable filter predicates support multi-criteria search without API roundtrips.',
        ],
      },
    },
    {
      id: 'cinder-brew',
      title: 'Cinder Brew',
      type: 'CONCEPT STUDY',
      workFilter: 'Launch Pages',
      inquiryType: 'Launch Page',
      coverImage: '/images/work/cinder-brew.svg',
      role: 'Brand & Launch Page',
      timeline: '7 Days',
      status: 'Concept Study',
      tagline:
        'High-contrast product launch and waitlist page built to validate demand fast.',
      accent: '#fb7185',
      glowBg:
        'radial-gradient(circle at 50% 42%, rgba(225, 29, 72, 0.34) 0%, rgba(68, 16, 28, 0.68) 45%, #070a0f 100%)',
      cardGradient:
        'linear-gradient(155deg, #260c12 0%, #5e1726 48%, #0c0708 100%)',
      problem:
        'New products often stay hidden for months because founders wait on a huge custom website before testing whether real customers want to buy.',
      solution:
        'Crafted a bold, single-page launch experience with sharp product storytelling, clear pricing tiers, and an instant waitlist signup.',
      keyFeatures: [
        'Memorable opening visual that immediately explains the product',
        'Clear flavor/feature breakdown and straightforward pricing cards',
        'Instant waitlist signup with clear confirmation feedback',
        'Social-ready preview cards when shared in messages or feeds',
      ],
      deliverables: [
        'Launch Story & Copy',
        'Custom Editorial Page',
        'Waitlist Signup Flow',
        'Social Share Setup',
      ],
      outcome:
        'Takes a new product from rough idea to a credible, shareable launch link in 7 days—ready for early buyers and feedback.',
      metrics: [
        { label: 'Turnaround', val: '7 Days' },
        { label: 'Primary Goal', val: 'Waitlist' },
        { label: 'Readability', val: 'Crisp' },
      ],
      underTheHood: {
        summary:
          'Lightweight static build with custom inline artwork, Open Graph social metadata, and zero external image dependencies.',
        stack: ['HTML5', 'TypeScript', 'Tailwind CSS', 'Open Graph SEO', 'Edge CDN'],
        notes: [
          'Local cover imagery eliminates external asset latency and broken-image risk.',
          'CSS-only reveal transitions honor prefers-reduced-motion out of the box.',
        ],
      },
    },
  ] as ProjectItem[],
};

export const PROJECTS = CONFIG.projects;
