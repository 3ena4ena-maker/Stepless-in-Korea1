import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App, {
  BusanItinerariesView,
  SiteIntroductionView,
  SubwayStationMap,
  StationBarrierFreeCard,
} from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { parseLanguageFromPathname } from './i18n/dictionary.ts';
import { ensureStaticPhraseCacheLoaded } from './i18n/domLocalizer.ts';
import { triggerGoogleMapsAuthFailure } from './utils/googleMapsHelper.ts';
import './index.css';

// Global error handler to catch third-party map auth/billing errors and route cleanly to Leaflet fallback
if (typeof window !== 'undefined') {
  const originalConsoleError = console.error;
  console.error = function (...args: unknown[]) {
    try {
      const msgStr = args
        .map((a) => {
          if (!a) return '';
          if (typeof a === 'object') {
            const errObj = a as { message?: string; stack?: string };
            return errObj.message || errObj.stack || String(a);
          }
          return String(a);
        })
        .join(' ');

      if (
        msgStr.includes('RefererNotAllowedMapError') ||
        msgStr.includes('InvalidKeyMapError') ||
        msgStr.includes('ApiNotActivatedMapError') ||
        msgStr.includes('BillingNotEnabledMapError') ||
        msgStr.includes('ExpiredKeyMapError') ||
        msgStr.includes('OverQuotaMapError') ||
        msgStr.includes('MissingKeyMapError') ||
        msgStr.includes('NoApiKeys') ||
        msgStr.includes('Google Maps JavaScript API error') ||
        msgStr.includes('You must enable Billing on the Google Cloud Project') ||
        msgStr.includes('g.co/dev/maps-no-account')
      ) {
        triggerGoogleMapsAuthFailure('main-console-error');
        return;
      }
    } catch {}
    return originalConsoleError.apply(console, args);
  };

  const originalOnError = window.onerror;
  window.onerror = function (message, source, lineno, colno, error) {
    const msgStr = String(message || '');
    const srcStr = String(source || '');

    if (
      msgStr === 'Script error.' ||
      msgStr.toLowerCase().includes('naver') ||
      msgStr.toLowerCase().includes('leaflet') ||
      msgStr.toLowerCase().includes('google') ||
      msgStr.toLowerCase().includes('referer') ||
      srcStr.toLowerCase().includes('naver') ||
      srcStr.toLowerCase().includes('leaflet') ||
      srcStr.toLowerCase().includes('googleapis')
    ) {
      return true;
    }

    if (originalOnError) {
      return originalOnError.call(window, message, source, lineno, colno, error);
    }
    return false;
  };

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason as { message?: string } | undefined;
    const reasonStr = reason ? String(reason.message || reason) : '';
    if (
      reasonStr.toLowerCase().includes('naver') ||
      reasonStr.toLowerCase().includes('leaflet') ||
      reasonStr.toLowerCase().includes('google') ||
      reasonStr.toLowerCase().includes('referer') ||
      reasonStr.toLowerCase().includes('script error')
    ) {
      event.preventDefault();
    }
  });
}

function collectInitialRoutePreloads(): Array<Promise<unknown>> {
  if (typeof window === 'undefined') return [];

  const searchParams = new URLSearchParams(window.location.search);
  const effectivePath = searchParams.get('p') || window.location.pathname;
  const { langFromUrl, cleanPathname } = parseLanguageFromPathname(effectivePath, window.location.search);

  if (typeof document !== 'undefined') {
    const effectiveLang = langFromUrl || 'KR';
    document.documentElement.lang =
      effectiveLang === 'KR' ? 'ko' :
      effectiveLang === 'JA' ? 'ja' :
      effectiveLang === 'ZH_TW' ? 'zh-Hant' :
      effectiveLang === 'ZH_CN' ? 'zh-Hans' :
      effectiveLang === 'ES' ? 'es' :
      effectiveLang === 'FR' ? 'fr' : 'en';
  }

  const preloads: Array<Promise<unknown>> = [];

  // Preload static phrase dictionary on JA / ZH_TW / ZH_CN / ES / FR so frame 1 paints 100% localized
  if (langFromUrl && langFromUrl !== 'KR' && langFromUrl !== 'EN') {
    preloads.push(ensureStaticPhraseCacheLoaded());
  }

  const hasSharedRouteQuery =
    searchParams.has('r') ||
    searchParams.has('route') ||
    searchParams.has('route_data') ||
    searchParams.has('shared_route');

  const parts = cleanPathname.split('/').filter(Boolean);
  const seg1 = (parts[0] || '').toLowerCase();
  const seg2 = (parts[1] || '').toLowerCase();
  const lowerClean = cleanPathname.toLowerCase();

  if (hasSharedRouteQuery || seg1 === 'my-route' || lowerClean.includes('my-route')) {
    preloads.push(
      BusanItinerariesView.preload().then(() =>
        import('./components/BusanItinerariesView').then((m) => m.MyTravelRouteMapViewLazy.preload())
      )
    );
    return preloads;
  }

  if (!seg1 || seg1 === 'home') {
    return preloads;
  }

  if (
    seg1 === 'about' ||
    seg1 === 'privacy' ||
    seg1 === 'terms' ||
    seg1 === 'contact' ||
    seg1 === 'data-source' ||
    seg1 === 'data'
  ) {
    preloads.push(SiteIntroductionView.preload());
    return preloads;
  }

  if (seg1 === 'station' || (seg1 === 'search' && Boolean(seg2))) {
    preloads.push(SubwayStationMap.preload(), StationBarrierFreeCard.preload());
    return preloads;
  }

  if (seg1 === 'search') {
    return preloads;
  }

  if (
    seg1 === 'barrier-free' ||
    seg1 === 'tourapi' ||
    seg1 === 'place' ||
    lowerClean.includes('barrier-free') ||
    lowerClean.includes('tourapi')
  ) {
    preloads.push(
      BusanItinerariesView.preload().then(() =>
        import('./components/BusanItinerariesView').then((m) => m.BarrierFreeTourApiViewLazy.preload())
      )
    );
    return preloads;
  }

  if (seg1 === 'schedule' || lowerClean.includes('schedule')) {
    preloads.push(
      BusanItinerariesView.preload().then(() =>
        import('./components/BusanItinerariesView').then((m) => m.BusanEventsCalendarViewLazy.preload())
      )
    );
    return preloads;
  }

  if (
    seg1 === 'tips' ||
    seg1.startsWith('tips-') ||
    seg1.startsWith('itinerary-') ||
    seg1 === 'courses' ||
    seg1 === 'itineraries' ||
    seg1 === 'transit' ||
    seg1 === 'exploration'
  ) {
    preloads.push(BusanItinerariesView.preload());
    return preloads;
  }

  // Fallback for direct station root slugs (e.g. /seomyeon, /busan-station)
  preloads.push(SubwayStationMap.preload(), StationBarrierFreeCard.preload());
  return preloads;
}

function mountApp() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
}

const initialPreloads = collectInitialRoutePreloads();
if (initialPreloads.length === 0) {
  mountApp();
} else {
  Promise.all(initialPreloads.map((p) => p.catch(() => null))).finally(mountApp);
}
