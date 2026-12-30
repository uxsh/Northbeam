import { InquiryType, PROJECTS } from '../config/studioConfig';

export type RouteView = 'home' | 'work' | 'case-study' | 'about' | 'contact';

export interface ParsedRoute {
  view: RouteView;
  projectId: string | null;
  presetInquiryType: InquiryType | null;
  presetProjectTitle: string | null;
}

const VALID_INQUIRY_TYPES: InquiryType[] = [
  'Website',
  'Dashboard',
  'Launch Page',
  'Custom App',
];

/**
 * Parses window.location.hash into a structured route state.
 * Supports:
 *   #home (or empty)
 *   #work
 *   #work/<project-id>
 *   #about
 *   #contact
 *   #contact?type=Dashboard&ref=Ledgerline+Ops
 */
export function parseHashRoute(rawHash: string): ParsedRoute {
  const withoutHash = rawHash.replace(/^#\/?/, '').trim();
  const [pathPartRaw, queryPart = ''] = withoutHash.split('?');
  const pathPart = pathPartRaw.replace(/\/+$/, '').toLowerCase();

  const params = new URLSearchParams(queryPart);
  const rawType = params.get('type') as InquiryType | null;
  const presetInquiryType =
    rawType && VALID_INQUIRY_TYPES.includes(rawType) ? rawType : null;
  const rawRef = params.get('ref')?.trim();
  const presetProjectTitle = rawRef ? rawRef.slice(0, 80) : null;

  if (!pathPart || pathPart === 'home') {
    return {
      view: 'home',
      projectId: null,
      presetInquiryType: null,
      presetProjectTitle: null,
    };
  }

  if (pathPart === 'work') {
    return {
      view: 'work',
      projectId: null,
      presetInquiryType: null,
      presetProjectTitle: null,
    };
  }

  if (pathPart.startsWith('work/')) {
    const slug = pathPart.slice('work/'.length);
    const matched = PROJECTS.find((p) => p.id.toLowerCase() === slug);
    if (matched) {
      return {
        view: 'case-study',
        projectId: matched.id,
        presetInquiryType: null,
        presetProjectTitle: null,
      };
    }
    return {
      view: 'work',
      projectId: null,
      presetInquiryType: null,
      presetProjectTitle: null,
    };
  }

  if (pathPart === 'about') {
    return {
      view: 'about',
      projectId: null,
      presetInquiryType: null,
      presetProjectTitle: null,
    };
  }

  if (pathPart === 'contact') {
    return {
      view: 'contact',
      projectId: null,
      presetInquiryType,
      presetProjectTitle,
    };
  }

  return {
    view: 'home',
    projectId: null,
    presetInquiryType: null,
    presetProjectTitle: null,
  };
}

export interface NavigateOptions {
  projectId?: string | null;
  inquiryType?: InquiryType | null;
  projectTitle?: string | null;
}

export function toHashPath(view: RouteView, options?: NavigateOptions): string {
  if (view === 'case-study' && options?.projectId) {
    return `#work/${options.projectId}`;
  }
  if (view === 'work') return '#work';
  if (view === 'about') return '#about';
  if (view === 'contact') {
    if (options?.inquiryType) {
      const params = new URLSearchParams();
      params.set('type', options.inquiryType);
      if (options.projectTitle) params.set('ref', options.projectTitle);
      return `#contact?${params.toString()}`;
    }
    return '#contact';
  }
  return '#home';
}

/**
 * Updates browser location hash (pushing a history entry for Back/Forward support).
 */
export function navigateHash(view: RouteView, options?: NavigateOptions): void {
  const nextHash = toHashPath(view, options);
  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash;
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}
