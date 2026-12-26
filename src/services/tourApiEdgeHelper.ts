/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Shared Korea Tourism Organization (KTO) TourAPI 4.0 server/edge handler
 * Used by Cloudflare Pages Functions (`functions/api/tourapi/*`) and Express (`server.ts`).
 * Secrets (`TOUR_API_SERVICE_KEY`, `KOREA_TOUR_API_KEY`) remain strictly server-side.
 */

import { BUSAN_TOUR_API_SPOTS, TourApiBarrierFreeInfo } from '../data/tourApiSpots';
import {
  KOREA_TOUR_API_PLACE_DETAILS,
  OpenApiBarrierFreeItem,
  OpenApiPlaceDetail,
  getKoreaTourApiPlaceDetail,
} from '../data/koreaTourApiPlaceDetails';

export interface TourApiEdgeEnv {
  TOUR_API_SERVICE_KEY?: string;
  KOREA_TOUR_API_KEY?: string;
}

export interface PagesFunctionContext<Params extends Record<string, string | string[] | undefined> = Record<string, string | undefined>> {
  request: Request;
  env: TourApiEdgeEnv;
  params: Params;
  waitUntil?: (promise: Promise<unknown>) => void;
}

interface KtoHeader {
  resultCode?: string;
  resultMsg?: string;
}

interface KtoRawCommonItem {
  contentid?: string | number;
  contenttypeid?: string | number;
  title?: string;
  firstimage?: string;
  firstimage2?: string;
  addr1?: string;
  addr2?: string;
  areacode?: string | number;
  zipcode?: string;
  mapx?: string | number;
  mapy?: string | number;
  tel?: string;
  overview?: string;
}

interface KtoRawIntroItem {
  infocenter?: string;
  infocentershopping?: string;
  infocenterfood?: string;
  infocenterleports?: string;
  infocenterlodging?: string;
  usetime?: string;
  usetimeculture?: string;
  opentime?: string;
  opentimefood?: string;
  restdate?: string;
  restdateculture?: string;
  restdateshopping?: string;
  restdatefood?: string;
  usefeeculture?: string;
  usefee?: string;
}

export interface LiveBarrierFreePayload {
  parking: string | null;
  route: string | null;
  wheelchair: string | null;
  exit: string | null;
  elevator: string | null;
  restroom: string | null;
  braileblock: string | null;
  helpdog: string | null;
  guidehuman: string | null;
  audioguide: string | null;
  bigprint: string | null;
  brailepromotion: string | null;
  guidesystem: string | null;
  handicapetc: string | null;
  stroller: string | null;
  lactationroom: string | null;
  babysparechair: string | null;
  infantsfamilyetc: string | null;
}

interface KtoEnvelope<T> {
  response?: {
    header?: KtoHeader;
    body?: {
      items?: '' | {
        item?: T | T[];
      };
      totalCount?: number;
    };
  };
}

interface LiveSpotFullDetail {
  contentId: string;
  title: string | null;
  contentTypeId: string | null;
  firstImage: string;
  addr1: string | null;
  addr2: string | null;
  zipcode: string | null;
  latitude: number | null;
  longitude: number | null;
  tel: string | null;
  overview: string | null;
  useTime: string | null;
  restDate: string | null;
  useFee: string | null;
  barrierFree: LiveBarrierFreePayload | null;
}

export interface EdgeSearchSpotItem {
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

const KTO_KOREAN_ENDPOINT = 'https://apis.data.go.kr/B551011/KorService2';
const KTO_ENGLISH_ENDPOINT = 'https://apis.data.go.kr/B551011/EngService2';
const KORWITH_ENDPOINT = 'https://apis.data.go.kr/B551011/KorWithService2';

export const KTO_SPOT_CONTENT_ID_MAP: Record<string, string | null> = {
  'spot-101': '126081',
  'spot-aquarium': '229912',
  'spot-xthesky': '2668973',
  'spot-106': '126079',
  'spot-songjeong': '126080',
  'spot-jagalchi-rooftop': '132190',
  'spot-107': '132190',
  'spot-bupyeong-market': '1878218',
  'spot-gukje-market': '1013716',
  'spot-108': '1918263',
  'spot-111': '126078',
  'spot-thebay101': '2350092',
  'spot-103': '130668',
  'spot-112': '2456837',
  'spot-artmuseum': '130166',
  'spot-104': '1825843',
  'spot-105': '126121',
  'spot-gamcheon': '1997221',
  'spot-huinnyeoul': '2684712',
  'spot-blueline': '2672393',
  'spot-yonggungsa': '126848',
  'spot-igidae': '1945309',
  'spot-shinsegae-centum': null,
  'spot-taejongdae': '126658',
  'spot-f1963': '2456767',
  'spot-busanstn': null,
  'spot-city-tour-bus': null,
};

export function resolveTourApiServiceKey(env?: TourApiEdgeEnv): string {
  const raw = (env?.TOUR_API_SERVICE_KEY || env?.KOREA_TOUR_API_KEY || '').trim();
  if (!raw) return '';
  return raw.includes('%') ? raw : encodeURIComponent(raw);
}

export function normalizeHttpsImageUrl(rawUrl?: string | null): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed || /\.bmp(\?|$)/i.test(trimmed)) return '';
  if (trimmed.startsWith('http://tong.visitkorea.or.kr/')) {
    return trimmed.replace(/^http:\/\//i, 'https://');
  }
  if (trimmed.startsWith('http://')) {
    return '';
  }
  return trimmed;
}

function extractFirstItem<T>(envelope: KtoEnvelope<T> | null): T | null {
  const items = envelope?.response?.body?.items;
  if (!items || typeof items === 'string') return null;
  const raw = items.item;
  if (Array.isArray(raw)) return raw[0] ?? null;
  return raw ?? null;
}

function extractItemList<T>(envelope: KtoEnvelope<T> | null): T[] {
  const items = envelope?.response?.body?.items;
  if (!items || typeof items === 'string') return [];
  const raw = items.item;
  if (!raw) return [];
  return Array.isArray(raw) ? raw : [raw];
}

async function fetchKtoJson<T>(url: string, timeoutMs = 3500): Promise<{ ok: boolean; status: number; resultCode: string | null; parsed: KtoEnvelope<T> | null }> {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) {
      return { ok: false, status: res.status, resultCode: null, parsed: null };
    }
    const text = await res.text();
    const parsed = JSON.parse(text) as KtoEnvelope<T>;
    const resultCode = parsed?.response?.header?.resultCode ?? null;
    return {
      ok: resultCode === '0000',
      status: res.status,
      resultCode,
      parsed,
    };
  } catch {
    return { ok: false, status: 0, resultCode: null, parsed: null };
  }
}

async function fetchLiveKorWithSpotDetail(contentId: string, encodedKey: string): Promise<LiveSpotFullDetail | null> {
  if (!encodedKey || !contentId) return null;

  const commonUrl = `${KORWITH_ENDPOINT}/detailCommon2?serviceKey=${encodedKey}&MobileOS=ETC&MobileApp=SteplessBusan&_type=json&contentId=${encodeURIComponent(contentId)}`;
  const withUrl = `${KORWITH_ENDPOINT}/detailWithTour2?serviceKey=${encodedKey}&MobileOS=ETC&MobileApp=SteplessBusan&_type=json&contentId=${encodeURIComponent(contentId)}`;

  const [commonRes, withRes] = await Promise.all([
    fetchKtoJson<KtoRawCommonItem>(commonUrl, 3500),
    fetchKtoJson<Record<string, string | undefined>>(withUrl, 3500),
  ]);

  const commonItem = extractFirstItem(commonRes.parsed);
  const withItem = extractFirstItem(withRes.parsed);

  if (!commonItem && !withItem) {
    return null;
  }

  let introItem: KtoRawIntroItem | null = null;
  const contentTypeId = commonItem?.contenttypeid ? String(commonItem.contenttypeid) : null;
  if (contentTypeId) {
    const introUrl = `${KORWITH_ENDPOINT}/detailIntro2?serviceKey=${encodedKey}&MobileOS=ETC&MobileApp=SteplessBusan&_type=json&contentId=${encodeURIComponent(contentId)}&contentTypeId=${encodeURIComponent(contentTypeId)}`;
    const introRes = await fetchKtoJson<KtoRawIntroItem>(introUrl, 2500);
    introItem = extractFirstItem(introRes.parsed);
  }

  const lat = commonItem?.mapy !== undefined ? Number(commonItem.mapy) : NaN;
  const lng = commonItem?.mapx !== undefined ? Number(commonItem.mapx) : NaN;

  const barrierFree: LiveBarrierFreePayload | null = withItem
    ? {
        parking: withItem.parking || null,
        route: withItem.route || null,
        wheelchair: withItem.wheelchair || null,
        exit: withItem.exit || null,
        elevator: withItem.elevator || null,
        restroom: withItem.restroom || null,
        braileblock: withItem.braileblock || null,
        helpdog: withItem.helpdog || null,
        guidehuman: withItem.guidehuman || null,
        audioguide: withItem.audioguide || null,
        bigprint: withItem.bigprint || null,
        brailepromotion: withItem.brailepromotion || null,
        guidesystem: withItem.guidesystem || null,
        handicapetc: withItem.handicapetc || null,
        stroller: withItem.stroller || null,
        lactationroom: withItem.lactationroom || null,
        babysparechair: withItem.babysparechair || null,
        infantsfamilyetc: withItem.infantsfamilyetc || null,
      }
    : null;

  console.log(
    JSON.stringify({
      event: 'tourapi_detail_call',
      contentId,
      commonResultCode: commonRes.resultCode,
      withTourResultCode: withRes.resultCode,
    })
  );

  return {
    contentId,
    title: commonItem?.title || null,
    contentTypeId,
    firstImage: normalizeHttpsImageUrl(commonItem?.firstimage || commonItem?.firstimage2),
    addr1: commonItem?.addr1 || null,
    addr2: commonItem?.addr2 || null,
    zipcode: commonItem?.zipcode || null,
    latitude: Number.isFinite(lat) && lat > 30 ? lat : null,
    longitude: Number.isFinite(lng) && lng > 120 ? lng : null,
    tel:
      introItem?.infocenter ||
      introItem?.infocentershopping ||
      introItem?.infocenterfood ||
      introItem?.infocenterleports ||
      introItem?.infocenterlodging ||
      commonItem?.tel ||
      null,
    overview: commonItem?.overview || null,
    useTime:
      introItem?.usetime ||
      introItem?.usetimeculture ||
      introItem?.opentime ||
      introItem?.opentimefood ||
      null,
    restDate:
      introItem?.restdate ||
      introItem?.restdateculture ||
      introItem?.restdateshopping ||
      introItem?.restdatefood ||
      null,
    useFee: introItem?.usefeeculture || introItem?.usefee || null,
    barrierFree,
  };
}

function makeBarrierFreeItem(
  existing: OpenApiBarrierFreeItem | undefined,
  descKo: string,
  defaults: Pick<OpenApiBarrierFreeItem, 'titleKo' | 'titleEn' | 'icon' | 'tag'>
): OpenApiBarrierFreeItem {
  return {
    available: true,
    titleKo: existing?.titleKo || defaults.titleKo,
    titleEn: existing?.titleEn || defaults.titleEn,
    descKo,
    descEn: existing?.descEn || descKo,
    icon: existing?.icon || defaults.icon,
    tag: existing?.tag || defaults.tag,
  };
}

export async function buildTourApiHealthPayload(env?: TourApiEdgeEnv) {
  const encodedKey = resolveTourApiServiceKey(env);
  const checkedAt = new Date().toISOString();

  if (!encodedKey) {
    return {
      ok: true,
      liveOpenApi: false,
      keyConfigured: false,
      checkedAt,
      endpoints: [],
      source: 'local-verified-fallback',
    };
  }

  const checks = [
    {
      name: 'KorService2/areaBasedList2',
      url: `${KTO_KOREAN_ENDPOINT}/areaBasedList2?serviceKey=${encodedKey}&numOfRows=1&pageNo=1&MobileOS=ETC&MobileApp=SteplessBusan&_type=json&areaCode=6`,
    },
    {
      name: 'KorWithService2/detailWithTour2',
      url: `${KORWITH_ENDPOINT}/detailWithTour2?serviceKey=${encodedKey}&MobileOS=ETC&MobileApp=SteplessBusan&_type=json&contentId=126081`,
    },
    {
      name: 'EngService2/areaBasedList2',
      url: `${KTO_ENGLISH_ENDPOINT}/areaBasedList2?serviceKey=${encodedKey}&numOfRows=1&pageNo=1&MobileOS=ETC&MobileApp=SteplessBusan&_type=json&areaCode=6`,
    },
  ];

  const results = await Promise.all(
    checks.map(async (item) => {
      const res = await fetchKtoJson<KtoRawCommonItem>(item.url, 4000);
      return {
        name: item.name,
        ok: res.ok,
        httpStatus: res.status,
        resultCode: res.resultCode,
      };
    })
  );

  const liveOpenApi = results.some((r) => r.ok);
  console.log(
    JSON.stringify({
      event: 'tourapi_health_ping',
      checkedAt,
      liveOpenApi,
      results,
    })
  );

  return {
    ok: true,
    liveOpenApi,
    keyConfigured: true,
    checkedAt,
    endpoints: results,
    source: liveOpenApi ? 'Korea Tourism Organization TourAPI 4.0 (Live)' : 'local-verified-fallback',
  };
}

export async function buildTourApiDetailPayload(id: string, env?: TourApiEdgeEnv) {
  const encodedKey = resolveTourApiServiceKey(env);
  const detail = getKoreaTourApiPlaceDetail(id);

  if (!detail) {
    const spot = BUSAN_TOUR_API_SPOTS.find((s) => s.contentid === id);
    const isNumeric = /^\d+$/.test(id);
    if (!spot && !isNumeric) {
      return {
        success: true,
        isLiveApi: false,
        source: '한국관광공사 공공데이터',
        data: null,
      };
    }

    const targetContentId = spot ? spot.contentid : id;
    const liveDetail = encodedKey ? await fetchLiveKorWithSpotDetail(targetContentId, encodedKey) : null;
    const isLiveApi = Boolean(liveDetail?.title);
    const titleKo = liveDetail?.title || spot?.titleKo || '관광지';

    const synthesized: OpenApiPlaceDetail = {
      id,
      contentId: targetContentId,
      nameKo: titleKo,
      nameEn: spot?.titleEn || titleKo,
      districtKo: spot?.districtKo || '부산',
      districtEn: spot?.districtEn || 'Busan',
      categoryKo: spot?.categoryKo || '관광지',
      categoryEn: spot?.categoryEn || 'Attraction',
      firstImage: normalizeHttpsImageUrl(spot?.firstimage) || liveDetail?.firstImage || '',
      additionalImages: [],
      addressRoadKo: liveDetail?.addr1 || spot?.addr1Ko || '부산광역시',
      addressRoadEn: spot?.addr1En || 'Busan, Republic of Korea',
      addressLotKo: liveDetail?.addr2 || '',
      addressLotEn: '',
      zipcode: liveDetail?.zipcode || '',
      tel: liveDetail?.tel || spot?.tel || '',
      latitude: liveDetail?.latitude ?? (spot?.mapy ? Number(spot.mapy) : 35.1796),
      longitude: liveDetail?.longitude ?? (spot?.mapx ? Number(spot.mapx) : 129.0756),
      nearestStationNameKo: spot?.nearestStationNameKo || '인근 도시철도역',
      nearestStationNameEn: spot?.nearestStationNameEn || 'Nearby Metro Station',
      recommendedExit: spot?.recommendedElevatorExit || '엘리베이터',
      walkingDistanceMeters: 300,
      walkingTimeMinutes: 5,
      transitTipKo: '방문 전 역 안내 및 무장애 편의시설 정보를 확인하세요.',
      transitTipEn: 'Check station elevator guide before visiting.',
      overviewKo: liveDetail?.overview || spot?.overviewKo || '한국관광공사에 등록된 부산 관광지 정보입니다.',
      overviewEn: spot?.overviewEn || 'Information on tourist destinations in Busan registered with the Korea Tourism Organization.',
      barrierFree: {},
      apiSource: isLiveApi
        ? '한국관광공사 공공데이터포털 KorWithService2 실시간 OpenAPI'
        : '한국관광공사 공공데이터포털 KorWithService2 무장애 관광정보',
      modifiedTime: new Date().toISOString().slice(0, 10).replace(/-/g, ''),
    };

    return {
      success: true,
      isLiveApi,
      apiMatched: true,
      source: synthesized.apiSource,
      liveBarrierFree: liveDetail?.barrierFree || null,
      data: synthesized,
    };
  }

  const targetContentId =
    KTO_SPOT_CONTENT_ID_MAP[id] !== undefined
      ? KTO_SPOT_CONTENT_ID_MAP[id]
      : /^\d+$/.test(detail.contentId)
      ? detail.contentId
      : null;

  const liveDetail =
    encodedKey && targetContentId ? await fetchLiveKorWithSpotDetail(targetContentId, encodedKey) : null;
  const isLiveApi = Boolean(liveDetail && (liveDetail.title || liveDetail.barrierFree));

  const mergedBarrierFree: OpenApiPlaceDetail['barrierFree'] = { ...detail.barrierFree };
  if (liveDetail?.barrierFree) {
    const bf = liveDetail.barrierFree;
    if (bf.wheelchair) {
      mergedBarrierFree.wheelchair = makeBarrierFreeItem(mergedBarrierFree.wheelchair, bf.wheelchair, {
        titleKo: '휠체어 접근 및 주출입구',
        titleEn: 'Wheelchair Access',
        icon: '♿',
        tag: '단차 없는 평탄 출입로',
      });
    }
    if (bf.parking) {
      mergedBarrierFree.parking = makeBarrierFreeItem(mergedBarrierFree.parking, bf.parking, {
        titleKo: '장애인 전용 주차구역',
        titleEn: 'Accessible Parking',
        icon: '🅿️',
        tag: '전용 주차면 완비',
      });
    }
    if (bf.restroom) {
      mergedBarrierFree.restroom = makeBarrierFreeItem(mergedBarrierFree.restroom, bf.restroom, {
        titleKo: '장애인 화장실',
        titleEn: 'Accessible Restroom',
        icon: '🚻',
        tag: '남녀 구분 장애인 화장실',
      });
    }
    if (bf.route || bf.exit) {
      mergedBarrierFree.route = makeBarrierFreeItem(
        mergedBarrierFree.route,
        [bf.route, bf.exit].filter(Boolean).join(' / '),
        {
          titleKo: '출입로 및 이동 동선',
          titleEn: 'Ramps & Pathways',
          icon: '🛣️',
          tag: '완만한 경사로 / 단차 없음',
        }
      );
    }
    if (bf.elevator) {
      mergedBarrierFree.elevator = makeBarrierFreeItem(mergedBarrierFree.elevator, bf.elevator, {
        titleKo: '엘리베이터 시설',
        titleEn: 'Elevator',
        icon: '🛗',
        tag: '장애인용 엘리베이터',
      });
    }
    if (bf.braileblock || bf.brailepromotion) {
      mergedBarrierFree.tactilePaving = makeBarrierFreeItem(
        mergedBarrierFree.tactilePaving,
        [bf.braileblock, bf.brailepromotion].filter(Boolean).join(' / '),
        {
          titleKo: '점자블록 및 유도안내',
          titleEn: 'Tactile Paving',
          icon: '🦯',
          tag: '점자블록 완비',
        }
      );
    }
    if (bf.stroller || bf.lactationroom || bf.babysparechair) {
      mergedBarrierFree.stroller = makeBarrierFreeItem(
        mergedBarrierFree.stroller,
        [bf.stroller, bf.lactationroom, bf.babysparechair].filter(Boolean).join(' / '),
        {
          titleKo: '유아차 및 수유 편의시설',
          titleEn: 'Stroller & Nursery',
          icon: '👶',
          tag: '유아차 동반 친화',
        }
      );
    }
  }

  // Keep verified curated HTTPS firstImage to prevent http:// mixed content or mismatched thumbnails
  const safeFirstImage = normalizeHttpsImageUrl(detail.firstImage) || liveDetail?.firstImage || '';

  const mergedData: OpenApiPlaceDetail = {
    ...detail,
    contentId: targetContentId || detail.contentId,
    firstImage: safeFirstImage,
    additionalImages: [],
    ...(liveDetail?.overview ? { overviewKo: liveDetail.overview } : {}),
    ...(liveDetail?.tel ? { tel: liveDetail.tel } : {}),
    ...(liveDetail?.addr1 ? { addressRoadKo: liveDetail.addr1 } : {}),
    ...(liveDetail?.addr2 ? { addressLotKo: liveDetail.addr2 } : {}),
    ...(liveDetail?.zipcode ? { zipcode: liveDetail.zipcode } : {}),
    ...(liveDetail?.useTime ? { useTimeKo: liveDetail.useTime } : {}),
    ...(liveDetail?.restDate ? { restDateKo: liveDetail.restDate } : {}),
    ...(liveDetail?.useFee ? { feeKo: liveDetail.useFee } : {}),
    barrierFree: mergedBarrierFree,
  };

  return {
    success: true,
    isLiveApi,
    apiMatched: targetContentId !== null,
    source: isLiveApi
      ? '한국관광공사 공공데이터포털 KorWithService2 실시간 OpenAPI'
      : '한국관광공사 공공데이터포털 KorWithService2 무장애 관광정보',
    liveBarrierFree: liveDetail?.barrierFree || null,
    data: mergedData,
  };
}

export async function buildTourApiSearchPayload(rawKeyword: string, env?: TourApiEdgeEnv) {
  const trimmed = rawKeyword.trim();
  if (!trimmed) {
    return { total: 0, keyword: '', spots: [] as EdgeSearchSpotItem[], source: 'empty' };
  }

  const kwLower = trimmed.toLowerCase();
  const matchedSpotsMap = new Map<string, EdgeSearchSpotItem>();

  BUSAN_TOUR_API_SPOTS.forEach((spot) => {
    const match =
      spot.titleKo?.toLowerCase().includes(kwLower) ||
      spot.titleEn?.toLowerCase().includes(kwLower) ||
      spot.districtKo?.toLowerCase().includes(kwLower) ||
      spot.addr1Ko?.toLowerCase().includes(kwLower) ||
      spot.overviewKo?.toLowerCase().includes(kwLower);

    if (match) {
      matchedSpotsMap.set(spot.contentid, {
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
    const match =
      detail.nameKo?.toLowerCase().includes(kwLower) ||
      detail.nameEn?.toLowerCase().includes(kwLower) ||
      detail.districtKo?.toLowerCase().includes(kwLower) ||
      detail.addressRoadKo?.toLowerCase().includes(kwLower) ||
      detail.overviewKo?.toLowerCase().includes(kwLower);

    if (match && !matchedSpotsMap.has(detail.contentId)) {
      matchedSpotsMap.set(detail.contentId, {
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

  const encodedKey = resolveTourApiServiceKey(env);
  let isLiveSuccess = false;

  if (encodedKey) {
    const withSearchUrl = `${KORWITH_ENDPOINT}/searchKeyword2?serviceKey=${encodedKey}&MobileOS=ETC&MobileApp=SteplessBusan&_type=json&keyword=${encodeURIComponent(trimmed)}&areaCode=6&numOfRows=20&pageNo=1`;
    const withRes = await fetchKtoJson<KtoRawCommonItem>(withSearchUrl, 3500);
    let liveItems = extractItemList(withRes.parsed);

    if (liveItems.length === 0) {
      const korSearchUrl = `${KTO_KOREAN_ENDPOINT}/searchKeyword2?serviceKey=${encodedKey}&MobileOS=ETC&MobileApp=SteplessBusan&_type=json&keyword=${encodeURIComponent(trimmed)}&numOfRows=20&pageNo=1`;
      const korRes = await fetchKtoJson<KtoRawCommonItem>(korSearchUrl, 3500);
      liveItems = extractItemList(korRes.parsed).filter(
        (item) => (item.addr1 && item.addr1.includes('부산')) || String(item.areacode ?? '') === '6'
      );
    }

    if (liveItems.length > 0) {
      isLiveSuccess = true;
      liveItems.forEach((item) => {
        const cid = item.contentid ? String(item.contentid) : '';
        if (!cid || matchedSpotsMap.has(cid)) return;
        matchedSpotsMap.set(cid, {
          contentid: cid,
          id: cid,
          titleKo: item.title || trimmed,
          titleEn: item.title || trimmed,
          addr1Ko: item.addr1 || '부산광역시',
          addr1En: 'Busan, Republic of Korea',
          districtKo: item.addr1?.split(' ')?.[1] || '부산',
          districtEn: 'Busan',
          categoryKo: '관광명소',
          categoryEn: 'Attraction',
          firstimage: normalizeHttpsImageUrl(item.firstimage || item.firstimage2),
          tel: item.tel || '',
          mapx: item.mapx !== undefined ? Number(item.mapx) : undefined,
          mapy: item.mapy !== undefined ? Number(item.mapy) : undefined,
          isVerified: false,
          source: '한국관광공사 TourAPI 실시간 검색',
        });
      });
    }

    console.log(
      JSON.stringify({
        event: 'tourapi_search_call',
        keyword: trimmed,
        isLiveSuccess,
        resultCount: matchedSpotsMap.size,
      })
    );
  }

  return {
    total: matchedSpotsMap.size,
    keyword: trimmed,
    source: isLiveSuccess
      ? '한국관광공사 실시간 TourAPI + 무장애 검증 데이터'
      : '한국관광공사 TourAPI 무장애 공공데이터',
    spots: Array.from(matchedSpotsMap.values()),
  };
}

export function createJsonResponse(payload: unknown, cacheControl = 'public, max-age=120, s-maxage=300'): Response {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
    },
  });
}
