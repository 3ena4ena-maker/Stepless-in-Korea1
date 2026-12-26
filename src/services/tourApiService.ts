/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * 한국관광공사 (KTO) TourAPI 무장애 관광정보 통신 클라이언트 서비스
 * - 실서버(Cloudflare Pages Functions: /api/tourapi/*) 및 로컬(Express: /api/tourapi/*) 실시간 호출 지원
 * - 네트워크 지연 또는 정적 폴백 시 사전 검증된 로컬 데이터셋으로 콘솔 오류 없이 즉시 전환
 */

import {
  KOREA_TOUR_API_PLACE_DETAILS,
  OpenApiPlaceDetail,
  getKoreaTourApiPlaceDetail,
} from '../data/koreaTourApiPlaceDetails';
import { BUSAN_TOUR_API_SPOTS, TourApiBarrierFreeInfo } from '../data/tourApiSpots';
import { LiveBarrierFreePayload, normalizeHttpsImageUrl } from './tourApiEdgeHelper';

export interface TourApiDetailResponse {
  success: boolean;
  isLiveApi: boolean;
  source: string;
  data: OpenApiPlaceDetail | null;
  liveBarrierFree?: LiveBarrierFreePayload | null;
  error?: string;
}

export interface TourApiSearchResultItem {
  contentid: string;
  id: string;
  titleKo: string;
  titleEn: string;
  addr1Ko: string;
  addr1En: string;
  districtKo: string;
  districtEn: string;
  categoryKo: string;
  categoryEn: string;
  firstimage: string;
  tel: string;
  mapx?: number;
  mapy?: number;
  barrierFree?: TourApiBarrierFreeInfo | OpenApiPlaceDetail['barrierFree'];
  isVerified: boolean;
  source: string;
}

export interface TourApiSearchResponse {
  success: boolean;
  total: number;
  keyword: string;
  source: string;
  spots: TourApiSearchResultItem[];
  error?: string;
}

const HEALTH_PING_SESSION_KEY = 'stepless_tourapi_health_pinged_v1';

/**
 * 세션당 1회 백그라운드에서 /api/tourapi/health 를 호출하여
 * 실서버(Cloudflare Pages Functions) 및 로컬 서버에서 한국관광공사 OpenAPI 호출 실적을 유지합니다.
 */
export function pingTourApiLiveHealth(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.sessionStorage.getItem(HEALTH_PING_SESSION_KEY) === '1') {
      return;
    }
    window.sessionStorage.setItem(HEALTH_PING_SESSION_KEY, '1');
  } catch {
    // sessionStorage 차단 환경 무시
  }

  fetch('/api/tourapi/health', {
    method: 'GET',
    headers: { Accept: 'application/json' },
  }).catch(() => {
    // 백그라운드 헬스체크 실패 시 UI/콘솔 영향 없이 무시
  });
}

/**
 * 관광지 상세 정보를 한국관광공사 OpenAPI 프록시(/api/tourapi/detail/:id)를 통해 비동기로 가져옵니다.
 * 서버 응답 지연/폴백 시 사전 검증된 OpenAPI 데이터셋을 즉각 반환합니다.
 */
export async function fetchTourApiPlaceDetail(placeId: string): Promise<TourApiDetailResponse> {
  const localFallback = getKoreaTourApiPlaceDetail(placeId);

  if (typeof window !== 'undefined') {
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 4000);

      const res = await fetch(`/api/tourapi/detail/${encodeURIComponent(placeId)}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });

      window.clearTimeout(timeoutId);

      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const json = (await res.json()) as {
          isLiveApi?: boolean;
          source?: string;
          data?: OpenApiPlaceDetail | null;
          liveBarrierFree?: LiveBarrierFreePayload | null;
        };
        if (json?.data) {
          return {
            success: true,
            isLiveApi: Boolean(json.isLiveApi),
            source: json.source || '한국관광공사 공공데이터포털 KorWithService2 OpenAPI',
            data: json.data,
            liveBarrierFree: json.liveBarrierFree || null,
          };
        }
      }
    } catch {
      // 로컬 검증 데이터셋으로 무중단 폴백
    }
  }

  if (localFallback) {
    return {
      success: true,
      isLiveApi: false,
      source: '한국관광공사 공공데이터포털 KorWithService2 무장애 관광정보',
      data: localFallback,
    };
  }

  return {
    success: false,
    isLiveApi: false,
    source: '데이터를 찾을 수 없음',
    data: null,
    error: '해당 관광지의 무장애 상세 정보를 불러올 수 없습니다.',
  };
}

function searchLocalVerifiedSpots(rawKeyword: string): TourApiSearchResultItem[] {
  const kwLower = rawKeyword.trim().toLowerCase();
  if (!kwLower) return [];

  const matched = new Map<string, TourApiSearchResultItem>();

  BUSAN_TOUR_API_SPOTS.forEach((spot) => {
    const hit =
      spot.titleKo?.toLowerCase().includes(kwLower) ||
      spot.titleEn?.toLowerCase().includes(kwLower) ||
      spot.districtKo?.toLowerCase().includes(kwLower) ||
      spot.addr1Ko?.toLowerCase().includes(kwLower) ||
      spot.overviewKo?.toLowerCase().includes(kwLower);

    if (hit) {
      matched.set(spot.contentid, {
        contentid: spot.contentid,
        id: spot.contentid,
        titleKo: spot.titleKo,
        titleEn: spot.titleEn,
        addr1Ko: spot.addr1Ko,
        addr1En: spot.addr1En,
        districtKo: spot.districtKo,
        districtEn: spot.districtEn,
        categoryKo: spot.categoryKo,
        categoryEn: spot.categoryEn,
        firstimage: normalizeHttpsImageUrl(spot.firstimage),
        tel: spot.tel,
        mapx: spot.mapx,
        mapy: spot.mapy,
        barrierFree: spot.barrierFree,
        isVerified: true,
        source: '한국관광공사 무장애 관광정보 검증 데이터셋',
      });
    }
  });

  Object.values(KOREA_TOUR_API_PLACE_DETAILS).forEach((detail) => {
    const hit =
      detail.nameKo?.toLowerCase().includes(kwLower) ||
      detail.nameEn?.toLowerCase().includes(kwLower) ||
      detail.districtKo?.toLowerCase().includes(kwLower) ||
      detail.addressRoadKo?.toLowerCase().includes(kwLower) ||
      detail.overviewKo?.toLowerCase().includes(kwLower);

    if (hit && !matched.has(detail.contentId)) {
      matched.set(detail.contentId, {
        contentid: detail.contentId,
        id: detail.id,
        titleKo: detail.nameKo,
        titleEn: detail.nameEn,
        addr1Ko: detail.addressRoadKo,
        addr1En: detail.addressRoadEn,
        districtKo: detail.districtKo,
        districtEn: detail.districtEn,
        categoryKo: detail.categoryKo,
        categoryEn: detail.categoryEn,
        firstimage: normalizeHttpsImageUrl(detail.firstImage),
        tel: detail.tel,
        mapx: detail.longitude,
        mapy: detail.latitude,
        barrierFree: detail.barrierFree,
        isVerified: true,
        source: '한국관광공사 KorWithService2 검증 데이터',
      });
    }
  });

  return Array.from(matched.values());
}

/**
 * 한국관광공사 TourAPI 프록시(/api/tourapi/search)를 이용하여 관광지를 키워드로 검색합니다.
 */
export async function searchTourApiSpots(keyword: string): Promise<TourApiSearchResponse> {
  const trimmed = keyword?.trim() || '';
  if (!trimmed) {
    return {
      success: true,
      total: 0,
      keyword: '',
      source: 'empty',
      spots: [],
    };
  }

  if (typeof window !== 'undefined') {
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 5000);

      const res = await fetch(`/api/tourapi/search?keyword=${encodeURIComponent(trimmed)}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });

      window.clearTimeout(timeoutId);

      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const json = (await res.json()) as {
          total?: number;
          keyword?: string;
          source?: string;
          spots?: TourApiSearchResultItem[];
        };
        if (Array.isArray(json?.spots)) {
          return {
            success: true,
            total: json.total ?? json.spots.length,
            keyword: json.keyword || trimmed,
            source: json.source || '한국관광공사 TourAPI',
            spots: json.spots,
          };
        }
      }
    } catch {
      // 로컬 검증 데이터셋 폴백
    }
  }

  const localSpots = searchLocalVerifiedSpots(trimmed);
  return {
    success: true,
    total: localSpots.length,
    keyword: trimmed,
    source: '한국관광공사 TourAPI 무장애 공공데이터',
    spots: localSpots,
  };
}
