import { Language } from '../i18n/dictionary';

export const GA4_MEASUREMENT_ID = 'G-0ZPTVB7H7G';

type GtagCommand = 'js' | 'config' | 'event' | 'set';
type GtagParamValue = string | number | boolean | undefined;

interface GtagWindow extends Window {
  dataLayer?: unknown[];
  gtag?: (
    command: GtagCommand,
    target: string | Date,
    params?: Record<string, GtagParamValue>
  ) => void;
}

let lastTrackedPageKey = '';
let outboundDelegationActive = false;

function getGtagFn(): GtagWindow['gtag'] | null {
  if (typeof window === 'undefined') return null;
  const win = window as GtagWindow;
  if (typeof win.gtag === 'function') {
    return win.gtag;
  }
  return null;
}

function sendGaEvent(eventName: string, params: Record<string, GtagParamValue>): void {
  const gtag = getGtagFn();
  if (!gtag) return;
  try {
    gtag('event', eventName, params);
  } catch {
    // Analytics must never interrupt user interactions
  }
}

export interface PageViewPayload {
  pagePath: string;
  pageTitle: string;
  language: Language;
  routeGroup: string;
}

export function trackPageView({
  pagePath,
  pageTitle,
  language,
  routeGroup,
}: PageViewPayload): void {
  if (typeof window === 'undefined') return;
  const cleanTitle = pageTitle.trim();
  if (!cleanTitle) return;

  const cleanPath = pagePath.startsWith('/') ? pagePath : `/${pagePath}`;
  const dedupeKey = `${cleanPath}|${cleanTitle}`;
  if (dedupeKey === lastTrackedPageKey) return;
  lastTrackedPageKey = dedupeKey;

  sendGaEvent('page_view', {
    page_path: cleanPath,
    page_location: `${window.location.origin}${cleanPath}${window.location.search}`,
    page_title: cleanTitle,
    content_language: language,
    route_group: routeGroup,
  });
}

export interface StationSearchPayload {
  query: string;
  language: Language;
  matchedStationId?: string | null;
  matchedExit?: string | null;
  resultCount: number;
}

export function trackStationSearch({
  query,
  language,
  matchedStationId,
  matchedExit,
  resultCount,
}: StationSearchPayload): void {
  const trimmed = query.trim().slice(0, 80);
  if (!trimmed) return;
  sendGaEvent('station_search', {
    search_term: trimmed,
    content_language: language,
    matched_station_id: matchedStationId || 'none',
    matched_exit: matchedExit || 'none',
    result_count: resultCount,
  });
}

export interface ExitDetailOpenPayload {
  stationId: string;
  exitNumber: string;
  language: Language;
}

export function trackExitDetailOpen({
  stationId,
  exitNumber,
  language,
}: ExitDetailOpenPayload): void {
  if (!stationId || !exitNumber) return;
  sendGaEvent('exit_detail_open', {
    station_id: stationId,
    exit_number: exitNumber,
    content_language: language,
  });
}

export type MapProvider = 'naver' | 'google' | 'kakao';

export interface MapOutboundClickPayload {
  provider: MapProvider;
  destination: string;
  url: string;
  context: string;
  language: Language;
}

export function trackMapOutboundClick({
  provider,
  destination,
  url,
  context,
  language,
}: MapOutboundClickPayload): void {
  sendGaEvent('map_outbound_click', {
    map_provider: provider,
    destination_label: destination.slice(0, 100),
    outbound_url: url.slice(0, 200),
    click_context: context,
    content_language: language,
  });
}

export interface LanguageSwitchPayload {
  fromLanguage: Language;
  toLanguage: Language;
  currentPath: string;
}

export function trackLanguageSwitch({
  fromLanguage,
  toLanguage,
  currentPath,
}: LanguageSwitchPayload): void {
  if (fromLanguage === toLanguage) return;
  sendGaEvent('language_switch', {
    from_language: fromLanguage,
    to_language: toLanguage,
    page_path: currentPath,
  });
}

export interface RouteSpotAddPayload {
  placeTitle: string;
  category: string;
  totalSpots: number;
}

export function trackRouteSpotAdd({
  placeTitle,
  category,
  totalSpots,
}: RouteSpotAddPayload): void {
  sendGaEvent('route_spot_add', {
    place_name: placeTitle.slice(0, 100),
    place_category: category.slice(0, 40),
    total_spots: totalSpots,
  });
}

export interface LuggageGuideClickPayload {
  fromStationId: string;
  language: Language;
}

export function trackLuggageGuideClick({
  fromStationId,
  language,
}: LuggageGuideClickPayload): void {
  sendGaEvent('luggage_guide_click', {
    from_station_id: fromStationId,
    content_language: language,
  });
}

function detectMapProvider(href: string): MapProvider | null {
  const lower = href.toLowerCase();
  if (lower.includes('map.naver.com') || lower.includes('naver.me')) return 'naver';
  if (lower.includes('maps.google.com') || lower.includes('google.com/maps')) return 'google';
  if (lower.includes('map.kakao.com')) return 'kakao';
  return null;
}

/**
 * Attaches a single delegated click listener to track outbound Naver / Google / Kakao
 * map link clicks across every component without duplicating onClick handlers.
 */
export function initOutboundMapClickTracking(getLanguage: () => Language): () => void {
  if (typeof document === 'undefined' || outboundDelegationActive) {
    return () => {};
  }
  outboundDelegationActive = true;

  const handler = (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    const provider = detectMapProvider(href);
    if (!provider) return;

    const destination =
      anchor.getAttribute('title') ||
      anchor.getAttribute('aria-label') ||
      anchor.textContent?.trim() ||
      provider;

    trackMapOutboundClick({
      provider,
      destination,
      url: href,
      context: window.location.pathname,
      language: getLanguage(),
    });
  };

  document.addEventListener('click', handler, { capture: true });

  return () => {
    document.removeEventListener('click', handler, { capture: true });
    outboundDelegationActive = false;
  };
}
