import { Station, translateExitNumber } from '../types';
import { Language } from '../i18n/dictionary';
import { getStationCrosswalkPoints, CrosswalkPoint } from './crosswalkData';

const DEFAULT_GOOGLE_MAPS_API_KEY = 'AIzaSyDEKgT4EZLHN5agdtkadl7q8NHaeO_g4DE';

let googleMapsLoadPromise: Promise<boolean> | null = null;
let googleMapsDomObserverInstalled = false;

interface GoogleMapsWindow extends Window {
  GOOGLE_MAPS_AUTH_FAILED?: boolean;
  __googleMapsAuthListeners?: Array<() => void>;
  triggerGoogleMapsAuthFailure?: (reason?: string) => void;
  gm_authFailure?: () => void;
  onGoogleMapsAuthFailed?: () => void;
  google?: { maps?: { Map?: unknown } };
}

export function triggerGoogleMapsAuthFailure(reason?: string): void {
  if (typeof window === 'undefined') return;
  const win = window as GoogleMapsWindow;
  if (typeof win.triggerGoogleMapsAuthFailure === 'function') {
    win.triggerGoogleMapsAuthFailure(reason);
    return;
  }
  win.GOOGLE_MAPS_AUTH_FAILED = true;
  if (typeof win.onGoogleMapsAuthFailed === 'function') {
    try { win.onGoogleMapsAuthFailed(); } catch {}
  }
  if (Array.isArray(win.__googleMapsAuthListeners)) {
    win.__googleMapsAuthListeners.slice().forEach((fn) => {
      try { fn(); } catch {}
    });
  }
}

function hasBrokenGoogleMapsDomOverlay(): boolean {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.querySelector(
      '.gm-err-container, .gm-err-content, .gm-err-autocomplete, .gm-style .dismissButton, a[href*="g.co/dev/maps"]'
    )
  );
}

export function installGoogleMapsDomErrorWatch(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const win = window as GoogleMapsWindow;
  if (win.GOOGLE_MAPS_AUTH_FAILED) return;

  if (hasBrokenGoogleMapsDomOverlay()) {
    triggerGoogleMapsAuthFailure('dom-overlay-detected');
    return;
  }

  if (googleMapsDomObserverInstalled) return;
  const target = document.body || document.documentElement;
  if (!target) return;

  googleMapsDomObserverInstalled = true;
  const observer = new MutationObserver(() => {
    if (win.GOOGLE_MAPS_AUTH_FAILED) {
      observer.disconnect();
      return;
    }
    if (hasBrokenGoogleMapsDomOverlay()) {
      observer.disconnect();
      triggerGoogleMapsAuthFailure('dom-mutation-gm-err');
    }
  });
  observer.observe(target, { childList: true, subtree: true });
}

export function getGoogleMapsLocale(language: Language): string {
  switch (language) {
    case 'KR':
      return 'ko';
    case 'JA':
      return 'ja';
    case 'ZH_TW':
      return 'zh-TW';
    case 'ZH_CN':
      return 'zh-CN';
    case 'ES':
      return 'es';
    case 'FR':
      return 'fr';
    default:
      return 'en';
  }
}

export function subscribeGoogleMapsAuthFailure(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const win = window as GoogleMapsWindow;
  installGoogleMapsDomErrorWatch();
  if (!Array.isArray(win.__googleMapsAuthListeners)) {
    win.__googleMapsAuthListeners = [];
  }
  win.__googleMapsAuthListeners.push(listener);
  if (win.GOOGLE_MAPS_AUTH_FAILED) {
    queueMicrotask(() => {
      try { listener(); } catch {}
    });
  }
  return () => {
    if (!Array.isArray(win.__googleMapsAuthListeners)) return;
    win.__googleMapsAuthListeners = win.__googleMapsAuthListeners.filter((fn) => fn !== listener);
  };
}

export function isGoogleMapsReady(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as GoogleMapsWindow;
  if (win.GOOGLE_MAPS_AUTH_FAILED || hasBrokenGoogleMapsDomOverlay()) {
    if (!win.GOOGLE_MAPS_AUTH_FAILED) {
      triggerGoogleMapsAuthFailure('isGoogleMapsReady-overlay');
    }
    return false;
  }
  const ready = Boolean(win.google?.maps && typeof win.google.maps.Map === 'function');
  if (ready) {
    installGoogleMapsDomErrorWatch();
  }
  return ready;
}

export function loadGoogleMapsApi(language: Language = 'EN'): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);

  const win = window as GoogleMapsWindow;
  installGoogleMapsDomErrorWatch();

  if (win.GOOGLE_MAPS_AUTH_FAILED) {
    return Promise.resolve(false);
  }

  if (isGoogleMapsReady()) {
    return Promise.resolve(true);
  }

  if (googleMapsLoadPromise) {
    return googleMapsLoadPromise;
  }

  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || DEFAULT_GOOGLE_MAPS_API_KEY).trim();
  if (!apiKey) {
    return Promise.resolve(false);
  }

  googleMapsLoadPromise = new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (!ok) {
        googleMapsLoadPromise = null;
      }
      resolve(ok);
    };

    const unsubscribeAuth = subscribeGoogleMapsAuthFailure(() => {
      finish(false);
    });

    const waitUntilMapReady = (maxWaitMs = 5000) => {
      const startedAt = Date.now();
      const timer = window.setInterval(() => {
        if (win.GOOGLE_MAPS_AUTH_FAILED) {
          window.clearInterval(timer);
          unsubscribeAuth();
          finish(false);
          return;
        }
        if (isGoogleMapsReady()) {
          window.clearInterval(timer);
          unsubscribeAuth();
          finish(true);
          return;
        }
        if (Date.now() - startedAt >= maxWaitMs) {
          window.clearInterval(timer);
          unsubscribeAuth();
          finish(false);
        }
      }, 60);
    };

    const scriptId = 'google-maps-script';
    const existingScript = (document.getElementById(scriptId) ||
      document.querySelector('script[src*="maps.googleapis.com/maps/api/js"]')) as HTMLScriptElement | null;

    if (existingScript) {
      waitUntilMapReady(6000);
      return;
    }

    const locale = getGoogleMapsLocale(language === 'KR' ? 'EN' : language);
    const script = document.createElement('script');
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&hl=${encodeURIComponent(locale)}&language=${encodeURIComponent(locale)}&libraries=places`;
    script.async = true;
    script.onload = () => {
      waitUntilMapReady(4000);
    };
    script.onerror = () => {
      unsubscribeAuth();
      finish(false);
    };
    document.head.appendChild(script);
  });

  return googleMapsLoadPromise;
}

export function getLocalizedCrosswalkTitle(pt: CrosswalkPoint, language: Language): string {
  if (language === 'KR') return pt.nameKr;
  if (language === 'JA') return pt.nameEn.replace(/Crosswalk/gi, '横断歩道').replace(/Exit\s*(\d+)/gi, '$1番出口');
  if (language === 'ZH_TW') return pt.nameEn.replace(/Crosswalk/gi, '行人穿越道(斑馬線)').replace(/Exit\s*(\d+)/gi, '$1號出口');
  if (language === 'ZH_CN') return pt.nameEn.replace(/Crosswalk/gi, '人行横道(斑马线)').replace(/Exit\s*(\d+)/gi, '$1号出口');
  if (language === 'ES') return pt.nameEn.replace(/Crosswalk/gi, 'Paso de peatones').replace(/Exit\s*(\d+)/gi, 'Salida $1');
  if (language === 'FR') return pt.nameEn.replace(/Crosswalk/gi, 'Passage piéton').replace(/Exit\s*(\d+)/gi, 'Sortie $1');
  return pt.nameEn;
}

export function createGoogleMapExitMarker(
  map: any,
  exit: any,
  language: Language,
  lineColor: string
): any {
  let iconSvg = '';
  if (exit.hasElevator) {
    iconSvg = `
      <svg viewBox="0 0 24 24" fill="none" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width: 16px; height: 16px; flex-shrink: 0; display: inline-block; vertical-align: middle;">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="8.5" cy="8.5" r="1.5" fill="${lineColor}" stroke="none" />
        <path d="M 8.5 11 L 8.5 15" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round" />
        <path d="M 6.5 17 L 10.5 17" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round" />
        <path d="M 15.5 8 L 15.5 16" stroke="${lineColor}" stroke-width="2" stroke-linecap="round" />
        <polyline points="13.5,10 15.5,8 17.5,10" stroke="${lineColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <polyline points="13.5,14 15.5,16 17.5,14" stroke="${lineColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `;
  } else if (exit.hasEscalator) {
    iconSvg = `
      <svg viewBox="0 0 24 24" fill="none" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width: 16px; height: 16px; flex-shrink: 0; display: inline-block; vertical-align: middle;">
        <circle cx="10" cy="7.5" r="1.8" fill="${lineColor}" stroke="none" />
        <path d="M 10 10.2 L 10 14" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round" />
        <path d="M 3.5 19.5 L 7.5 19.5 C 9.5 19.5, 10.5 18, 12 15.5 L 15.5 10 C 17 8, 18 7, 20.5 7 L 22.5 7" />
      </svg>
    `;
  } else {
    iconSvg = `
      <svg viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width: 16px; height: 16px; flex-shrink: 0; display: inline-block; vertical-align: middle;">
        <path d="M 3.5 19.5 L 7.5 19.5 L 7.5 15.5 L 11.5 15.5 L 11.5 11.5 L 15.5 11.5 L 15.5 7.5 L 20.5 7.5" />
      </svg>
    `;
  }

  const markerWidth = 140;
  const markerHeight = 44;

  const overlayDiv = document.createElement('div');
  overlayDiv.style.position = 'absolute';
  overlayDiv.style.cursor = 'pointer';
  overlayDiv.style.userSelect = 'none';
  overlayDiv.style.zIndex = '50';
  overlayDiv.innerHTML = `
    <div style="width: ${markerWidth}px; height: ${markerHeight}px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; position: relative;">
      <div style="background-color: white; border: 2.5px solid ${lineColor}; border-radius: 9999px; padding: 5px 12px; font-weight: 850; font-size: 11px; white-space: nowrap; box-shadow: 0 4px 12px rgba(0,0,0,0.18); display: flex; align-items: center; gap: 4.5px; position: relative; margin-bottom: 2px;">
        <div style="display: flex; align-items: center; justify-content: center; min-width: 16px; height: 16px;">${iconSvg}</div>
        <span style="color: #0f172a; font-family: system-ui, sans-serif; letter-spacing: -0.02em; font-weight: 900;">${translateExitNumber(exit.number, language)}</span>
      </div>
      <div style="width: 0; height: 0; border-left: 6.5px solid transparent; border-right: 6.5px solid transparent; border-top: 7px solid ${lineColor}; margin-top: -1px;"></div>
    </div>
  `;

  class ExitOverlay extends window.google.maps.OverlayView {
    private position: any;
    private div: HTMLDivElement;

    constructor(pos: any, divEl: HTMLDivElement) {
      super();
      this.position = pos;
      this.div = divEl;
    }

    onAdd() {
      const panes = this.getPanes();
      panes.overlayMouseTarget.appendChild(this.div);

      this.div.addEventListener('click', (e) => {
        e.stopPropagation();
        map.panTo(this.position);
        const el = document.getElementById(`exit-item-${exit.number}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const tabBtn = document.getElementById(`expand-exit-btn-${exit.number}`);
          if (tabBtn) tabBtn.click();
        }
      });
    }

    draw() {
      const projection = this.getProjection();
      if (!projection) return;
      const point = projection.fromLatLngToDivPixel(this.position);
      if (point) {
        this.div.style.left = point.x - markerWidth * 0.5 + 'px';
        this.div.style.top = point.y - markerHeight + 'px';
      }
    }

    onRemove() {
      if (this.div && this.div.parentNode) {
        this.div.parentNode.removeChild(this.div);
      }
    }
  }

  const latLng = new window.google.maps.LatLng(exit.latitude, exit.longitude);
  const overlay = new ExitOverlay(latLng, overlayDiv);
  overlay.setMap(map);
  return overlay;
}

export function createGoogleMapCrosswalkMarker(
  map: any,
  pt: CrosswalkPoint,
  language: Language
): any {
  const crosswalkWidth = 32;
  const crosswalkHeight = 32;

  const overlayDiv = document.createElement('div');
  overlayDiv.style.position = 'absolute';
  overlayDiv.style.cursor = 'pointer';
  overlayDiv.style.userSelect = 'none';
  overlayDiv.style.zIndex = '40';
  const titleText = getLocalizedCrosswalkTitle(pt, language);
  overlayDiv.title = titleText;
  overlayDiv.innerHTML = `
    <div style="width: ${crosswalkWidth}px; height: ${crosswalkHeight}px; display: flex; align-items: center; justify-content: center; background-color: #ffffff; border: 2.5px solid #2563eb; border-radius: 9999px; box-shadow: 0 3px 10px rgba(0,0,0,0.18);">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg" style="display: block;">
        <g fill="#2563eb">
          <polygon points="4.5,5 5.5,5 2.5,19 0.5,19" />
          <polygon points="6.5,5 7.5,5 5.5,19 3.7,19" />
          <polygon points="8.5,5 9.5,5 8.5,19 6.8,19" />
          <polygon points="10.5,5 11.5,5 11.3,19 9.8,19" />
          <polygon points="12.5,5 13.5,5 14.2,19 12.7,19" />
          <polygon points="14.5,5 15.5,5 17.2,19 15.5,19" />
          <polygon points="16.5,5 17.5,5 20.3,19 18.5,19" />
          <polygon points="18.5,5 19.5,5 23.5,19 21.5,19" />
        </g>
      </svg>
    </div>
  `;

  class CrosswalkOverlay extends window.google.maps.OverlayView {
    private position: any;
    private div: HTMLDivElement;

    constructor(pos: any, divEl: HTMLDivElement) {
      super();
      this.position = pos;
      this.div = divEl;
    }

    onAdd() {
      const panes = this.getPanes();
      panes.overlayMouseTarget.appendChild(this.div);
    }

    draw() {
      const projection = this.getProjection();
      if (!projection) return;
      const point = projection.fromLatLngToDivPixel(this.position);
      if (point) {
        this.div.style.left = point.x - crosswalkWidth * 0.5 + 'px';
        this.div.style.top = point.y - crosswalkHeight * 0.5 + 'px';
      }
    }

    onRemove() {
      if (this.div && this.div.parentNode) {
        this.div.parentNode.removeChild(this.div);
      }
    }
  }

  const latLng = new window.google.maps.LatLng(pt.lat, pt.lng);
  const overlay = new CrosswalkOverlay(latLng, overlayDiv);
  overlay.setMap(map);
  return overlay;
}
