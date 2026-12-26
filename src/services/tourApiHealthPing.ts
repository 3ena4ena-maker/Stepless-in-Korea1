/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Lightweight zero-dependency TourAPI health heartbeat for initial app shell.
 * Keeps `koreaTourApiPlaceDetails` and `tourApiSpots` out of the home page bundle.
 */

const HEALTH_PING_SESSION_KEY = 'stepless_tourapi_health_pinged_v1';

export function pingTourApiLiveHealth(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.sessionStorage.getItem(HEALTH_PING_SESSION_KEY) === '1') {
      return;
    }
    window.sessionStorage.setItem(HEALTH_PING_SESSION_KEY, '1');
  } catch {
    // Ignore restricted sessionStorage environments
  }

  fetch('/api/tourapi/health', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  }).catch(() => {
    // Non-blocking background heartbeat
  });
}
