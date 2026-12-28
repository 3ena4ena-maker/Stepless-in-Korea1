/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Updated: 2026-08 August Busan Events & Calendar
 */

import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { pingTourApiLiveHealth } from './services/tourApiHealthPing';
import { 
  Train,
  Bus, 
  Search, 
  MapPin, 
  Compass, 
  HelpCircle, 
  Info, 
  Heart,
  AlertTriangle, 
  Baby, 
  Luggage, 
  Check, 
  Camera, 
  Send, 
  X, 
  CheckCircle2, 
  ExternalLink,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Plus,
  RefreshCw,
  Clock,
  ThumbsUp,
  Map,
  Accessibility,
  Trash2,
  Shield,
  Sparkles,
  Calendar,
  Landmark,
  UserCheck,
  ArrowRightLeft,
  ArrowLeft,
  Box,
  Layers
} from 'lucide-react';
import Header from './components/Header';
import { Language, pickLang, LANGUAGE_OPTIONS, parseLanguageFromPathname, buildLocalizedPath, getHreflangEntries } from './i18n/dictionary';
import { formatLineLabelI18n, getLocalizedStationTitle } from './i18n/stationTranslations';
import { useDomLocalizer } from './i18n/domLocalizer';
import BusanAffiliateQuickBar from './components/BusanAffiliateQuickBar';
import { HomeOverviewSection } from './components/HomeOverviewSection';
import { LocalizedRouteFaqSection } from './components/LocalizedRouteFaqSection';
import { STATIONS, INITIAL_REPORTS } from './data';
import { Station, ExitInfo, FacilityReport, StatusType, getExitDisplayName, translateExitNumber, getTranslatedStationName } from './types';
import { translateRecommendation, navigateToSpa } from './utils';

// Robust normalization between URL slugs (e.g. 'gourmet', 'barrier-free') and CategoryType ('GOURMET', 'BARRIER_FREE')
export function normalizeCategorySlug(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const clean = raw.trim().toLowerCase().replace(/_/g, '-');
  const mapping: Record<string, string> = {
    'gourmet': 'GOURMET',
    'foodie': 'GOURMET',
    'experience': 'EXPERIENCE',
    'market': 'MARKET',
    'attraction': 'ATTRACTION',
    'attractions': 'ATTRACTION',
    'day': 'DAY',
    '1night': '1NIGHT',
    '2nights': '2NIGHTS',
    '3nights': '3NIGHTS',
    '4nights': '4NIGHTS',
    'schedule': 'DAY',
    'subway': 'SUBWAY',
    'barrier-free': 'BARRIER_FREE',
    'barrierfree': 'BARRIER_FREE',
    'my-route': 'MY_ROUTE',
    'myroute': 'MY_ROUTE',
    'history': 'HISTORY',
  };
  if (mapping[clean]) return mapping[clean];
  const upper = raw.trim().toUpperCase();
  const validList = ['DAY', '1NIGHT', '2NIGHTS', '3NIGHTS', '4NIGHTS', 'GOURMET', 'MARKET', 'SCHEDULE', 'EXPERIENCE', 'SUBWAY', 'BARRIER_FREE', 'HISTORY', 'ATTRACTION', 'MY_ROUTE'];
  if (validList.includes(upper)) return upper;
  return null;
}

export function categoryToUrlSlug(cat: string | null | undefined): string {
  if (!cat) return '';
  const map: Record<string, string> = {
    'GOURMET': 'gourmet',
    'EXPERIENCE': 'experience',
    'MARKET': 'market',
    'ATTRACTION': 'attraction',
    'DAY': 'day',
    '1NIGHT': '1night',
    '2NIGHTS': '2nights',
    '3NIGHTS': '3nights',
    '4NIGHTS': '4nights',
    'SCHEDULE': 'day',
    'SUBWAY': 'subway',
    'BARRIER_FREE': 'barrier-free',
    'MY_ROUTE': 'my-route',
  };
  return map[cat] || cat.toLowerCase().replace(/_/g, '-');
}

import StationSearchBar, { searchStations } from './components/StationSearchBar';
import { AdSenseUnit, AdEligibilityParams, isAdEligibleScreen } from './components/AdSenseManager';
import { lazyPreloadable } from './utils/lazyPreloadable';

export const BusanItinerariesView = lazyPreloadable(() => import('./components/BusanItinerariesView'));
export const SiteIntroductionView = lazyPreloadable(() => import('./components/SiteIntroductionView'));
export const SubwayStationMap = lazyPreloadable(() => import('./components/SubwayStationMap'));
export const StationBarrierFreeCard = lazyPreloadable(() =>
  import('./components/StationBarrierFreeCard').then((m) => ({ default: m.StationBarrierFreeCard }))
);

// Dynamic tab loading fallback component for code-split views
const TabLoadingFallback = ({ text = "정보를 신속하게 불러오는 중..." }: { text?: string }) => (
  <div className="flex flex-col items-center justify-center min-h-[360px] p-8 text-center space-y-3 animate-fade-in google-anno-skip" data-ad-exclude="true" data-loading-fallback="true">
    <div className="w-9 h-9 border-3 border-emerald-100 border-t-[#8EA85E] rounded-full animate-spin"></div>
    <p className="text-sm font-bold text-slate-600">{text}</p>
  </div>
);

// Custom icons based on premium vector styles for seamless accessibility display
const EscalatorIcon = ({ className = "w-5 h-5 text-slate-700 flex-shrink-0" }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    {/* Passenger Circle Head */}
    <circle cx="10" cy="7.5" r="1.8" fill="currentColor" stroke="none" />
    {/* Passenger Body */}
    <path d="M 10 10.2 L 10 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    {/* Escalator Track Slope */}
    <path d="M 3.5 19.5 L 7.5 19.5 C 9.5 19.5, 10.5 18, 12 15.5 L 15.5 10 C 17 8, 18 7, 20.5 7 L 22.5 7" />
  </svg>
);

const ElevatorIcon = ({ className = "w-5 h-5 text-slate-700 flex-shrink-0" }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    {/* Elevator Cabin Frame */}
    <rect x="3" y="3" width="18" height="18" rx="2.5" />
    {/* Up Arrow Inside */}
    <path d="M 7.5 10 L 9.5 7 L 11.5 10 Z" fill="currentColor" stroke="none" />
    {/* Down Arrow Inside */}
    <path d="M 7.5 14 L 9.5 17 L 11.5 14 Z" fill="currentColor" stroke="none" />
    {/* Center door line */}
    <line x1="14.5" y1="3" x2="14.5" y2="21" strokeDasharray="2 2" strokeWidth="1.5" />
    {/* Door indicator arrows */}
    <path d="M 14.5 12 L 17.5 12" />
    <path d="M 17.5 12 L 16 10.5" />
    <path d="M 17.5 12 L 16 13.5" />
  </svg>
);

const StairsIcon = ({ className = "w-5 h-5 text-slate-500 flex-shrink-0" }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M 3.5 19.5 L 7.5 19.5 L 7.5 15.5 L 11.5 15.5 L 11.5 11.5 L 15.5 11.5 L 15.5 7.5 L 20.5 7.5" />
  </svg>
);

// Exit Display name helper is imported directly from Types.ts to ensure bilingual consistency across systems.

export interface TravelerRecommendation {
  id: string;
  author: string;
  topic: string;
  category: 'FOOD' | 'CAFE' | 'ATTRACTION' | 'TRANSIT' | 'OTHER';
  stationOrExit: string;
  content: string;
  upvotes: number;
  createdAt: string;
}

const DEFAULT_RECOMMENDATIONS: TravelerRecommendation[] = [
  {
    id: 'rec-1',
    author: 'BusanLover33',
    topic: '이재모피자 서면점 & 부산역본점',
    category: 'FOOD',
    stationOrExit: '부산역 5번출구 / 전포역 7번출구 근처',
    content: '이재모피자는 부산 로컬과 여행객 모두가 열광하는 최고의 치즈 피자 전문점입니다! 치즈 크러스트의 쫄깃함이 남달라요. 웨이팅이 기니 앱(테이블링 등)을 꼭 체크하세요.',
    upvotes: 42,
    createdAt: '2026-06-01T12:00:00Z'
  },
  {
    id: 'rec-2',
    author: 'NomadChris',
    topic: '전포 사잇길 소품샵 & 빈티지 카페 골목',
    category: 'CAFE',
    stationOrExit: '전포역 4번 및 8번출구',
    content: '전포 카페거리에서 조금만 위쪽으로 가면 나오는 사잇길에는 아기자기한 공방, 감성 넘치는 독립 서점, 개성 가득한 빈티지 편집숍들이 가득해요! 평탄하고 걸어 다니기 좋아 기분 좋게 느긋이 산책하기 최고입니다.',
    upvotes: 28,
    createdAt: '2026-06-03T15:30:00Z'
  },
  {
    id: 'rec-3',
    author: 'TransitPro',
    topic: '알뜰 부산 지하철 1일 무제한 패스',
    category: 'TRANSIT',
    stationOrExit: '모든 부산 지하철역 발권기',
    content: '하루 동안 지하철을 4회 이상 탈 계획이라면 1일권(정기승차권)을 사서 이용하는게 저렴해요! 어른 6,000원, 청소년 4,000원이고 1일권은 최초 사용 당일 부산 지하철 1 ~ 4호선에서 횟수 제한 없이 이용할 수 있어요!',
    upvotes: 35,
    createdAt: '2026-06-05T09:15:00Z'
  }
];

type TipsSubPageType =
  | 'index'
  | 'courses'
  | 'transit'
  | 'child-free'
  | 'bus-qr'
  | 'transfer'
  | 'taxi'
  | 'schedule'
  | 'community'
  | 'exploration';

type SiteSubPageType = 'about' | 'privacy' | 'terms' | 'contact' | 'data-source';
type ActiveRegionPageType = 'LINE1' | 'LINE2' | null;

interface ParsedUrlRouteState {
  language: Language;
  currentTab: string;
  isHomeLanding: boolean;
  selectedStationId: string;
  searchViewMode: 'INDEX' | 'DETAIL';
  selectedItineraryCategory: string | null;
  tipsSubPage: TipsSubPageType;
  explorationItemId: string | null;
  activeRegionPage: ActiveRegionPageType;
  siteSubPage: SiteSubPageType;
  barrierFreeCourseId: string | null;
  barrierFreePlaceId: string | null;
  redirectedUrlToReplace: string | null;
}

function parseRegionPageCode(raw: string | undefined): ActiveRegionPageType {
  if (!raw) return null;
  const upper = raw.toUpperCase();
  if (upper === 'LINE1' || upper === 'LINE2') return upper;
  return null;
}

function parseRouteStateFromLocation(rawPathname: string, rawSearch: string, rawHash = ''): ParsedUrlRouteState {
  let pathname = rawPathname || '/';
  const searchParams = new URLSearchParams(rawSearch || '');
  let redirectedUrlToReplace: string | null = null;

  const redirectedPath = searchParams.get('p');
  if (redirectedPath) {
    pathname = redirectedPath;
    const cleanSearch = searchParams.get('q');
    redirectedUrlToReplace = redirectedPath + (cleanSearch ? '?' + cleanSearch : '') + rawHash;
  }

  const { langFromUrl, cleanPathname } = parseLanguageFromPathname(pathname, rawSearch);
  const state: ParsedUrlRouteState = {
    language: langFromUrl || 'KR',
    currentTab: 'home',
    isHomeLanding: true,
    selectedStationId: 'seomyeon',
    searchViewMode: 'INDEX',
    selectedItineraryCategory: null,
    tipsSubPage: 'index',
    explorationItemId: null,
    activeRegionPage: null,
    siteSubPage: 'about',
    barrierFreeCourseId: null,
    barrierFreePlaceId: null,
    redirectedUrlToReplace,
  };

  const parts = cleanPathname.split('/');

  // Shared route data or /my-route
  if (
    searchParams.has('r') ||
    searchParams.has('route') ||
    searchParams.has('route_data') ||
    searchParams.has('shared_route') ||
    parts[1] === 'my-route'
  ) {
    state.selectedItineraryCategory = 'MY_ROUTE';
    state.currentTab = 'tips';
    state.tipsSubPage = 'courses';
    state.isHomeLanding = false;
    return state;
  }

  if (parts[1] && parts[1].startsWith('itinerary-')) {
    const rawSuffix = parts[1].replace('itinerary-', '');
    const matchedCategory = normalizeCategorySlug(rawSuffix);
    state.currentTab = 'tips';
    state.isHomeLanding = false;
    if (matchedCategory) {
      state.selectedItineraryCategory = matchedCategory;
      state.tipsSubPage = 'courses';
      state.activeRegionPage = parseRegionPageCode(parts[2]);
    } else {
      state.selectedItineraryCategory = null;
      state.tipsSubPage = 'index';
      state.activeRegionPage = null;
    }
    return state;
  }

  if (parts[1] && parts[1].startsWith('tips-')) {
    state.currentTab = 'tips';
    state.selectedItineraryCategory = null;
    state.isHomeLanding = false;
    const sub = parts[1].replace('tips-', '');
    if (sub === 'courses' || sub === 'itinerary') {
      state.tipsSubPage = 'courses';
      state.activeRegionPage = parseRegionPageCode(parts[2]);
    } else if (sub === 'transit' || sub === 'transfer') {
      state.tipsSubPage = 'transit';
    } else if (sub === 'child-free') {
      state.tipsSubPage = 'child-free';
    } else if (sub === 'bus-qr' || sub === 'qr-pay' || sub === 'qr') {
      state.tipsSubPage = 'bus-qr';
    } else if (sub === 'taxi') {
      state.tipsSubPage = 'taxi';
    } else if (sub === 'exploration' || sub === 'life-tips' || sub === 'hot-issues') {
      state.tipsSubPage = 'exploration';
      state.explorationItemId = parts[2] ? parts[2].toLowerCase() : null;
    } else {
      state.tipsSubPage = 'index';
    }
    return state;
  }

  if (parts[1] === 'barrier-free' || parts[1] === 'tourapi') {
    state.currentTab = 'tourapi';
    state.selectedItineraryCategory = 'BARRIER_FREE';
    state.isHomeLanding = false;
    const queryId = searchParams.get('id') || searchParams.get('contentId');
    if (queryId) {
      state.barrierFreePlaceId = queryId;
    } else if (parts[2] === 'detail') {
      state.barrierFreePlaceId = parts[3] || null;
    } else if (parts[2] === 'course' && parts[3]) {
      state.barrierFreeCourseId = parts[3];
    } else if (parts[2] === 'place' && parts[3]) {
      state.barrierFreePlaceId = parts[3];
    }
    return state;
  }

  if (parts[1] === 'place' && parts[2]) {
    state.currentTab = 'tourapi';
    state.selectedItineraryCategory = 'BARRIER_FREE';
    state.isHomeLanding = false;
    state.barrierFreePlaceId = parts[2];
    return state;
  }

  if (parts[1] === 'station' && parts[2]) {
    const stationId = parts[2].toLowerCase();
    if (STATIONS.some((s) => s.id === stationId)) {
      state.selectedStationId = stationId;
      state.searchViewMode = 'DETAIL';
      state.isHomeLanding = false;
      state.currentTab = 'search';
      return state;
    }
  }

  if (
    [
      'home',
      'search',
      'schedule',
      'tips',
      'about',
      'privacy',
      'terms',
      'contact',
      'data-source',
      'transit',
      'courses',
      'itineraries',
      'exploration',
    ].includes(parts[1])
  ) {
    if (parts[1] === 'privacy') {
      state.currentTab = 'about';
      state.siteSubPage = 'privacy';
      state.isHomeLanding = false;
    } else if (parts[1] === 'terms') {
      state.currentTab = 'about';
      state.siteSubPage = 'terms';
      state.isHomeLanding = false;
    } else if (parts[1] === 'contact') {
      state.currentTab = 'about';
      state.siteSubPage = 'contact';
      state.isHomeLanding = false;
    } else if (parts[1] === 'data-source' || parts[1] === 'data') {
      state.currentTab = 'about';
      state.siteSubPage = 'data-source';
      state.isHomeLanding = false;
    } else if (parts[1] === 'about') {
      state.currentTab = 'about';
      state.isHomeLanding = false;
      const sub = parts[2] ? parts[2].toLowerCase() : '';
      if (sub === 'privacy') state.siteSubPage = 'privacy';
      else if (sub === 'terms') state.siteSubPage = 'terms';
      else if (sub === 'contact') state.siteSubPage = 'contact';
      else if (sub === 'data-source' || sub === 'data') state.siteSubPage = 'data-source';
      else state.siteSubPage = 'about';
    } else if (parts[1] === 'transit') {
      state.currentTab = 'transit';
      state.tipsSubPage = 'transit';
      state.isHomeLanding = false;
    } else if (parts[1] === 'courses' || parts[1] === 'itineraries') {
      state.currentTab = 'courses';
      state.tipsSubPage = 'courses';
      state.isHomeLanding = false;
    } else if (parts[1] === 'exploration') {
      state.currentTab = 'exploration';
      state.tipsSubPage = 'exploration';
      state.isHomeLanding = false;
      state.explorationItemId = parts[2] ? parts[2].toLowerCase() : null;
    } else if (parts[1] === 'schedule') {
      state.currentTab = 'schedule';
      state.tipsSubPage = 'schedule';
      state.selectedItineraryCategory = null;
      state.isHomeLanding = false;
    } else if (parts[1] === 'home') {
      state.currentTab = 'home';
      state.isHomeLanding = true;
      state.selectedStationId = 'seomyeon';
    } else if (parts[1] === 'search') {
      state.currentTab = 'search';
      state.isHomeLanding = false;
      if (parts[2]) {
        const stationId = parts[2].toLowerCase();
        if (STATIONS.some((s) => s.id === stationId)) {
          state.selectedStationId = stationId;
          state.searchViewMode = 'DETAIL';
        } else {
          state.searchViewMode = 'INDEX';
        }
      } else {
        state.searchViewMode = 'INDEX';
      }
    } else if (parts[1] === 'tips') {
      state.currentTab = 'tips';
      state.isHomeLanding = false;
      if (parts[2] === 'courses' || parts[2] === 'itinerary') {
        state.tipsSubPage = 'courses';
        if (parts[3] === 'subway' && parts[4]) {
          state.selectedItineraryCategory = 'SUBWAY';
          state.activeRegionPage = parseRegionPageCode(parts[4]);
        } else if (parts[3]) {
          const matchedCat = normalizeCategorySlug(parts[3]);
          if (matchedCat) {
            state.selectedItineraryCategory = matchedCat;
            state.activeRegionPage = null;
          } else {
            state.selectedItineraryCategory = null;
            state.activeRegionPage = parseRegionPageCode(parts[3]);
          }
        }
      } else if (parts[2]) {
        const matchedCat = normalizeCategorySlug(parts[2]);
        if (matchedCat) {
          state.selectedItineraryCategory = matchedCat;
          state.tipsSubPage = 'courses';
        } else if (parts[2] === 'transit' || parts[2] === 'transfer') {
          state.tipsSubPage = 'transit';
        } else if (parts[2] === 'barrier-free' || parts[2] === 'tourapi') {
          state.selectedItineraryCategory = 'BARRIER_FREE';
          if (parts[3] === 'course' && parts[4]) {
            state.barrierFreeCourseId = parts[4];
          } else if (parts[3] === 'place' && parts[4]) {
            state.barrierFreePlaceId = parts[4];
          }
        } else if (parts[2] === 'child-free') {
          state.tipsSubPage = 'child-free';
        } else if (parts[2] === 'bus-qr' || parts[2] === 'qr-pay' || parts[2] === 'qr') {
          state.tipsSubPage = 'bus-qr';
        } else if (parts[2] === 'taxi') {
          state.tipsSubPage = 'taxi';
        } else if (parts[2] === 'exploration' || parts[2] === 'life-tips' || parts[2] === 'hot-issues') {
          state.tipsSubPage = 'exploration';
          state.explorationItemId = parts[3] ? parts[3].toLowerCase() : null;
        } else if (
          ['bujeon-masan', 'opera-house', 'luggage', 'rental', 'korean-cheat-codes', 'metro-reentry'].includes(
            parts[2].toLowerCase()
          )
        ) {
          state.tipsSubPage = 'exploration';
          state.explorationItemId = parts[2].toLowerCase();
        } else if (parseRegionPageCode(parts[2])) {
          state.tipsSubPage = 'courses';
          state.activeRegionPage = parseRegionPageCode(parts[2]);
        } else {
          state.tipsSubPage = 'index';
        }
      } else {
        state.tipsSubPage = 'index';
      }
    }
    return state;
  }

  if (parts[1]) {
    const stationId = parts[1].toLowerCase();
    if (STATIONS.some((s) => s.id === stationId)) {
      state.selectedStationId = stationId;
      state.isHomeLanding = false;
      state.currentTab = 'home';
      return state;
    }
  }

  return state;
}

export default function App() {
  const [initialRoute] = useState<ParsedUrlRouteState>(() => {
    try {
      if (typeof window !== 'undefined') {
        return parseRouteStateFromLocation(
          window.location.pathname,
          window.location.search,
          window.location.hash
        );
      }
    } catch {}
    return parseRouteStateFromLocation('/', '');
  });

  const [currentTab, setCurrentTab] = useState<string>(initialRoute.currentTab);
  const [visitedTabs, setVisitedTabs] = useState<Record<string, boolean>>(() => ({
    [initialRoute.currentTab]: true,
  }));

  useEffect(() => {
    setVisitedTabs(prev => ({ ...prev, [currentTab]: true }));
  }, [currentTab]);

  const [language, setLanguage] = useState<Language>(initialRoute.language);

  useEffect(() => {
    try {
      localStorage.setItem('stepless_language', language);
    } catch {}
  }, [language]);

  useDomLocalizer(language);
  const [selectedStationId, setSelectedStationId] = useState<string>(initialRoute.selectedStationId);
  const [searchViewMode, setSearchViewMode] = useState<'INDEX' | 'DETAIL'>(initialRoute.searchViewMode);
  const [isHomeLanding, setIsHomeLanding] = useState<boolean>(initialRoute.isHomeLanding);
  const [showPrivacyModal, setShowPrivacyModal] = useState<boolean>(false);
  const [showTermsModal, setShowTermsModal] = useState<boolean>(false);
  const [activePathFilter, setActivePathFilter] = useState<'ALL' | 'ACCESSIBLE' | 'CARRY'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedItineraryCategory, setSelectedItineraryCategory] = useState<string | null>(
    initialRoute.selectedItineraryCategory
  );
  const [tipsSubPage, setTipsSubPage] = useState<TipsSubPageType>(initialRoute.tipsSubPage);
  const [explorationItemId, setExplorationItemId] = useState<string | null>(initialRoute.explorationItemId);
  const [activeRegionPage, setActiveRegionPage] = useState<ActiveRegionPageType>(initialRoute.activeRegionPage);
  const [siteSubPage, setSiteSubPage] = useState<SiteSubPageType>(initialRoute.siteSubPage);
  const [barrierFreeCourseId, setBarrierFreeCourseId] = useState<string | null>(initialRoute.barrierFreeCourseId);
  const [barrierFreePlaceId, setBarrierFreePlaceId] = useState<string | null>(initialRoute.barrierFreePlaceId);
  
  // Geolocation states
  const [geoLoading, setGeoLoading] = useState<boolean>(false);
  const [geoResult, setGeoResult] = useState<{
    stationName: string;
    distance: number;
    exitNumber: string;
    details: string;
    lat: number;
    lng: number;
  } | null>(null);

  // Live reports state
  const [reports, setReports] = useState<FacilityReport[]>(INITIAL_REPORTS);
  
  // Create Report states
  const [reportStation, setReportStation] = useState<string>('seomyeon');
  const [reportExit, setReportExit] = useState<string>('7번 출구');
  const [reportFacility, setReportFacility] = useState<'ELEVATOR' | 'ESCALATOR' | 'RAMP' | 'TOILET' | 'OTHER'>('ELEVATOR');
  const [reportIssue, setReportIssue] = useState<'BROKEN' | 'MAINTENANCE' | 'CONSTRUCTION' | 'OTHER'>('BROKEN');
  const [reportText, setReportText] = useState<string>('');
  const [reportImage, setReportImage] = useState<string | null>(null);
  const [submittingReport, setSubmittingReport] = useState<boolean>(false);
  const [reportSuccess, setReportSuccess] = useState<boolean>(false);

  // Active expanded exit details
  const [expandedExitNum, setExpandedExitNum] = useState<string | null>(null);


  // Traveler Recommendations states
  const [recommendations, setRecommendations] = useState<TravelerRecommendation[]>(() => {
    const saved = localStorage.getItem('busan_traveler_recs');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error("Failed to parse saved recommendations:", e);
      }
    }
    return DEFAULT_RECOMMENDATIONS;
  });

  // Synchronize traveler recommendations from backend on local dev server only (static hosting uses verified local defaults)
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      ((window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') || window.location.port !== '3000')
    ) {
      return;
    }
    fetch("/api/recommendations")
      .then(res => {
        const contentType = res.headers.get("content-type");
        if (res.ok && contentType && contentType.includes("application/json")) {
          return res.json();
        }
        throw new Error("API response is not JSON or server is unverified");
      })
      .then(data => {
        if (Array.isArray(data)) {
          setRecommendations(data);
          localStorage.setItem('busan_traveler_recs', JSON.stringify(data));
        }
      })
      .catch(err => {
        // Quiet fallback to local storage / default state if backend route returns HTML
        console.warn("Backend recommendations API unavailable, using local cache/defaults:", err.message);
      });
  }, []);

  const [newRecAuthor, setNewRecAuthor] = useState('');
  const [newRecTopic, setNewRecTopic] = useState('');
  const [newRecCategory, setNewRecCategory] = useState<'FOOD' | 'CAFE' | 'ATTRACTION' | 'TRANSIT' | 'OTHER'>('FOOD');
  const [newRecStation, setNewRecStation] = useState('');
  const [newRecContent, setNewRecContent] = useState('');
  // Auto remove initial HTML loading screen on React mount
  useEffect(() => {
    try {
      const loader = document.getElementById('app-loading-screen');
      if (loader) {
        loader.style.display = 'none';
        loader.remove();
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const isInitialRoutingCompleteRef = useRef<boolean>(false);
  const initialMountSignatureRef = useRef<string | null>(null);

  const [hasUpvoted, setHasUpvoted] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('busan_traveler_upvotes');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  // User's own written recommendation IDs
  const [myRecIds, setMyRecIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('busan_my_rec_ids');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Operator (Admin) Mode states
  const [isAdminMode, setIsAdminMode] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        return localStorage.getItem('isAdmin') === 'true' || 
               localStorage.getItem('isAdminMode') === 'true' ||
               sessionStorage.getItem('isAdmin') === 'true' ||
               sessionStorage.getItem('isAdminMode') === 'true';
      }
    } catch {}
    return false;
  });
  const [adminPasswordInput, setAdminPasswordInput] = useState<string>('');
  const [adminError, setAdminError] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Keep window global in sync for emergency access and map handlers
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).isAdmin = isAdminMode;
      (window as any).isAdminMode = isAdminMode;
    }
  }, [isAdminMode]);

  const toggleAdminMode = () => {
    setIsAdminMode(prev => {
      const next = !prev;
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('isAdmin', String(next));
          localStorage.setItem('isAdminMode', String(next));
          sessionStorage.setItem('isAdmin', String(next));
          sessionStorage.setItem('isAdminMode', String(next));
          (window as any).isAdmin = next;
          (window as any).isAdminMode = next;
        }
      } catch (e) {
        // ignore storage quota errors
      }
      const msg = next 
        ? (language === 'KR' ? '관리자/좌표 측정 모드가 활성화되었습니다' : 'Admin / Coordinate mode activated')
        : (language === 'KR' ? '관리자/좌표 측정 모드가 비활성화되었습니다' : 'Admin / Coordinate mode deactivated');
      setToastMessage(msg);
      setTimeout(() => {
        setToastMessage(null);
      }, 3500);
      return next;
    });
  };

  // Delete confirmation state to avoid window.confirm (iframe safety)
  const [deleteConfId, setDeleteConfId] = useState<string | null>(null);

  // Category filter state for traveler recommendations board
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  // Busan Travel Itinerary Curation States
  const [activeItineraryCategory, setActiveItineraryCategory] = useState<'ALL' | 'TRANSIT' | 'LINE1' | 'LINE2'>('ALL');
  const [expandedItineraries, setExpandedItineraries] = useState<Record<string, boolean>>({
    'transit-subway': true, // Auto-expand first item for instant engagement
  });

  const toggleItinerary = (id: string) => {
    setExpandedItineraries(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Handling Path-based Client-side routing on mount and popstate
  useEffect(() => {
    const timer = window.setTimeout(() => {
      pingTourApiLiveHealth();
    }, 1500);

    // Idle background prefetch of major subviews AFTER initial screen is painted & interactive
    const idlePrefetch = () => {
      BusanItinerariesView.preload().catch(() => {});
      SubwayStationMap.preload().catch(() => {});
      StationBarrierFreeCard.preload().catch(() => {});
      SiteIntroductionView.preload().catch(() => {});
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | null = null;
    let prefetchTimer: number | null = null;
    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(idlePrefetch, { timeout: 2500 });
    } else {
      prefetchTimer = window.setTimeout(idlePrefetch, 1800);
    }

    return () => {
      window.clearTimeout(timer);
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (prefetchTimer !== null) {
        window.clearTimeout(prefetchTimer);
      }
    };
  }, []);

  useEffect(() => {
    if (initialRoute.redirectedUrlToReplace) {
      window.history.replaceState(null, '', initialRoute.redirectedUrlToReplace);
    }

    const handleUrlRouting = () => {
      const parsed = parseRouteStateFromLocation(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      if (parsed.redirectedUrlToReplace) {
        window.history.replaceState(null, '', parsed.redirectedUrlToReplace);
      }
      setLanguage(parsed.language);
      setCurrentTab(parsed.currentTab);
      setIsHomeLanding(parsed.isHomeLanding);
      setSelectedStationId(parsed.selectedStationId);
      setSearchViewMode(parsed.searchViewMode);
      setSelectedItineraryCategory(parsed.selectedItineraryCategory);
      setTipsSubPage(parsed.tipsSubPage);
      setExplorationItemId(parsed.explorationItemId);
      setActiveRegionPage(parsed.activeRegionPage);
      setSiteSubPage(parsed.siteSubPage);
      setBarrierFreeCourseId(parsed.barrierFreeCourseId);
      setBarrierFreePlaceId(parsed.barrierFreePlaceId);
    };

    isInitialRoutingCompleteRef.current = true;
    window.addEventListener('popstate', handleUrlRouting);
    return () => {
      window.removeEventListener('popstate', handleUrlRouting);
    };
  }, [initialRoute]);

  // Synchronize dynamic URL path, document headers metadata (SEO-friendly) and scroll to top on tab switch
  useEffect(() => {
    // Scroll window to top whenever tab or view changes to avoid blank space from previous scroll offset
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch (e) {
      try {
        window.scrollTo(0, 0);
      } catch (err) {
        // ignore
      }
    }

    // 1. Change URL path safely
    let cleanRoutePath = '/';
    try {
      if (currentTab === 'home') {
        if (isHomeLanding) {
          cleanRoutePath = '/';
        } else if (selectedStationId) {
          cleanRoutePath = `/station/${selectedStationId}`;
        }
      } else {
        let expectedPath = `/${currentTab}`;
        if (currentTab === 'search') {
          if (searchViewMode === 'DETAIL' && selectedStationId) {
            expectedPath = `/station/${selectedStationId}`;
          } else {
            expectedPath = '/search';
          }
        } else if (currentTab === 'transit') {
          if (tipsSubPage === 'child-free') expectedPath = '/tips/child-free';
          else if (tipsSubPage === 'bus-qr') expectedPath = '/tips/bus-qr';
          else if (tipsSubPage === 'taxi') expectedPath = '/tips/taxi';
          else expectedPath = '/tips/transit';
        } else if (currentTab === 'courses') {
          if (selectedItineraryCategory) {
            if (selectedItineraryCategory === 'MY_ROUTE') {
              expectedPath = '/my-route';
            } else if (selectedItineraryCategory === 'BARRIER_FREE') {
              expectedPath = '/barrier-free';
            } else {
              const catSlug = categoryToUrlSlug(selectedItineraryCategory);
              if (selectedItineraryCategory === 'SUBWAY' && activeRegionPage) {
                expectedPath = `/tips/courses/subway/${activeRegionPage.toLowerCase()}`;
              } else {
                expectedPath = `/tips/courses/${catSlug}`;
              }
            }
          } else if (activeRegionPage) {
            expectedPath = `/tips/courses/${activeRegionPage.toLowerCase()}`;
          } else {
            expectedPath = '/tips/courses';
          }
        } else if (currentTab === 'schedule') {
          expectedPath = '/schedule';
        } else if (currentTab === 'exploration') {
          if (explorationItemId) {
            expectedPath = `/tips/exploration/${explorationItemId}`;
          } else {
            expectedPath = '/tips/exploration';
          }
        } else if (currentTab === 'tips' || currentTab === 'transit' || currentTab === 'courses' || currentTab === 'schedule' || currentTab === 'exploration') {
          if (tipsSubPage === 'courses') {
            if (selectedItineraryCategory) {
              if (selectedItineraryCategory === 'MY_ROUTE') {
                expectedPath = '/my-route';
              } else if (selectedItineraryCategory === 'BARRIER_FREE') {
                expectedPath = '/barrier-free';
              } else {
                const catSlug = categoryToUrlSlug(selectedItineraryCategory);
                if (selectedItineraryCategory === 'SUBWAY' && activeRegionPage) {
                  expectedPath = `/tips/courses/subway/${activeRegionPage.toLowerCase()}`;
                } else {
                  expectedPath = `/tips/courses/${catSlug}`;
                }
              }
            } else if (activeRegionPage) {
              expectedPath = `/tips/courses/${activeRegionPage.toLowerCase()}`;
            } else {
              expectedPath = '/tips/courses';
            }
          } else if (selectedItineraryCategory) {
            if (selectedItineraryCategory === 'MY_ROUTE') {
              expectedPath = '/my-route';
            } else if (selectedItineraryCategory === 'BARRIER_FREE') {
              expectedPath = '/barrier-free';
            } else {
              const catSlug = categoryToUrlSlug(selectedItineraryCategory);
              expectedPath = `/tips/courses/${catSlug}`;
            }
          } else if (tipsSubPage === 'transit') {
            expectedPath = '/tips/transit';
          } else if (tipsSubPage === 'child-free') {
            expectedPath = '/tips/child-free';
          } else if (tipsSubPage === 'bus-qr') {
            expectedPath = '/tips/bus-qr';
          } else if (tipsSubPage === 'taxi') {
            expectedPath = '/tips/taxi';
          } else if (tipsSubPage === 'exploration') {
            if (explorationItemId) {
              expectedPath = `/tips/exploration/${explorationItemId}`;
            } else {
              expectedPath = '/tips/exploration';
            }
          } else if (tipsSubPage === 'schedule') {
            expectedPath = '/schedule';
          } else {
            if (activeRegionPage) {
              expectedPath = `/tips/${activeRegionPage.toLowerCase()}`;
            } else {
              expectedPath = '/tips';
            }
          }
        } else if (currentTab === 'tourapi') {
          if (barrierFreePlaceId) {
            expectedPath = `/barrier-free/detail?id=${encodeURIComponent(barrierFreePlaceId)}`;
          } else if (barrierFreeCourseId) {
            expectedPath = `/barrier-free/course/${barrierFreeCourseId}`;
          } else {
            expectedPath = '/barrier-free';
          }
        } else if (currentTab === 'about') {
          if (siteSubPage === 'privacy') {
            expectedPath = '/about/privacy';
          } else if (siteSubPage === 'terms') {
            expectedPath = '/about/terms';
          } else if (siteSubPage === 'contact') {
            expectedPath = '/about/contact';
          } else if (siteSubPage === 'data-source') {
            expectedPath = '/about/data-source';
          } else {
            expectedPath = '/about';
          }
        }
        cleanRoutePath = expectedPath;
      }

      const currentStateSignature = [
        currentTab,
        String(isHomeLanding),
        selectedStationId,
        searchViewMode,
        selectedItineraryCategory || '',
        tipsSubPage,
        activeRegionPage || '',
        siteSubPage,
        explorationItemId || '',
        language,
      ].join('|');

      if (initialMountSignatureRef.current === null) {
        initialMountSignatureRef.current = currentStateSignature;
      } else if (
        isInitialRoutingCompleteRef.current &&
        currentStateSignature !== initialMountSignatureRef.current
      ) {
        initialMountSignatureRef.current = '';
        let localizedExpectedPath = buildLocalizedPath(cleanRoutePath, language);
        if (selectedItineraryCategory === 'MY_ROUTE' && (window.location.search.includes('r=') || window.location.search.includes('route='))) {
          localizedExpectedPath += window.location.search;
        }
        const currentUrlPath = window.location.pathname + window.location.search;
        if (currentUrlPath !== localizedExpectedPath && window.location.pathname !== localizedExpectedPath) {
          window.history.pushState(
            { tab: currentTab, category: selectedItineraryCategory, subPage: tipsSubPage, regionPage: activeRegionPage, siteSubPage, searchViewMode, stationId: selectedStationId, explorationItemId, language },
            '',
            localizedExpectedPath
          );
        }
      }
    } catch (e) {
      console.warn('URL pushState error ignored:', e);
    }

    // 2. Change metadata (Dynamic Title, Description, Keywords, and OpenGraph tags in all 7 languages)
    if (typeof document !== 'undefined' && document.body) {
      const adEligible = isAdEligibleScreen({
        currentTab,
        searchViewMode,
        selectedStationId,
        tipsSubPage,
        siteSubPage,
        selectedItineraryCategory,
        explorationItemId,
        showPrivacyModal,
        showTermsModal,
        submittingReport,
        reportSuccess,
        geoLoading,
        isAdminMode,
      });
      const adEligibleFlag = adEligible ? 'true' : 'false';
      document.body.dataset.adEligible = adEligibleFlag;
      document.documentElement.dataset.adEligible = adEligibleFlag;
    }

    let pageTitle = pickLang(language, {
      KR: "부산 여행 코스 추천 & 지하철 무장애 가이드 | Busan Trip Plan & Step-Free Itinerary | 스탭리스 Stepless",
      EN: "Busan Travel Guide, 1–5 Day Itineraries & Step-Free Subway Map | Stepless in Busan",
      JA: "釜山旅行おすすめモデルコース(日帰り〜4泊5日)＆地下鉄エレベーター完全ガイド | Stepless",
      ZH_TW: "釜山自由行攻略・推薦行程(一日遊～五天四夜)＆地鐵電梯無障礙指南 | Stepless",
      ZH_CN: "釜山旅游攻略・自由行路线推荐(一日游～五天四晚)＆地铁无障碍直梯指南 | Stepless",
      ES: "Guía de Viaje a Busan: Qué Ver, Itinerarios (1 a 5 Días) y Metro Sin Escalones | Stepless",
      FR: "Guide de Voyage à Busan : Que Voir, Itinéraires (1 à 5 Jours) et Métro Sans Marche | Stepless",
    });
    let pageDesc = pickLang(language, {
      KR: "부산 명소·맛집·전통시장 추천 여행 코스(당일치기~4박5일), 나만의 맞춤 여행 루트 플래너, 주요 22개 지하철역 엘리베이터 위치 및 유모차·휠체어 배리어프리 동선 가이드.",
      EN: "Plan your Busan trip with curated 1 to 5-day Busan itineraries, local food & market tours, custom travel route planner, and step-free elevator exits for 22 major Busan subway stations.",
      JA: "釜山の人気観光スポット・絶品グルメ・伝統市場モデルコース(日帰り〜4泊5日)、カスタム旅程プランナー、主要22駅の地下鉄エレベーター出口＆ベビーカー・車椅子バリアフリー案内。",
      ZH_TW: "釜山必訪景點、在地美食、傳統市場推薦行程(一日遊～五天四夜)、自訂旅遊路線規劃，以及 22 個主要地鐵站電梯出口與嬰兒車・輪椅無障礙動線指南。",
      ZH_CN: "釜山必去景点、地道美食、传统市场推荐路线(一日游～五天四晚)、自定义旅游行程规划，以及 22 个主要地铁站无障碍直梯出口与婴儿车・轮椅出行指南。",
      ES: "Planifica tu viaje a Busan con itinerarios recomendados de 1 a 5 días, gastronomía, mercados tradicionales, planificador de rutas y salidas con ascensor en 22 estaciones de metro.",
      FR: "Préparez votre voyage à Busan avec des itinéraires de 1 à 5 jours, gastronomie, marchés traditionnels, planificateur d’itinéraire et sorties avec ascenseur dans 22 stations de métro.",
    });

    if (currentTab === 'search' && searchViewMode === 'INDEX') {
      pageTitle = pickLang(language, {
        KR: "부산 주요 22개 지하철역 엘리베이터·출구 검색 | Busan Subway Elevator Directory | 스탭리스 Stepless",
        EN: "Busan Subway Elevator Directory (22 Major Stations) & Step-Free Exit Map | Stepless",
        JA: "釜山地下鉄 主要22駅エレベーター出口＆バリアフリー乗換ディレクトリ | Stepless",
        ZH_TW: "釜山地鐵 22 個主要車站電梯出口＆無障礙轉乘總覽 | Stepless",
        ZH_CN: "釜山地铁 22 个主要车站无障碍直梯出口＆换乘名录 | Stepless",
        ES: "Directorio de Ascensores del Metro de Busan (22 Estaciones Principales) | Stepless",
        FR: "Répertoire des Ascenseurs du Métro de Busan (22 Stations Principales) | Stepless",
      });
      pageDesc = pickLang(language, {
        KR: "서면역, 부산역, 해운대역, 광안역, 센텀시티역, 남포역, 자갈치역 등 부산 22개 핵심 지하철역의 엘리베이터·에스컬레이터 출구 번호와 무장애 환승 경로를 한눈에 비교하고 검색하세요.",
        EN: "Compare elevator and escalator exit numbers, accessible restrooms, and step-free transfer pathways across all 22 major Busan subway stations including Seomyeon, Busan Station, Haeundae, Gwangan, and Nampo.",
        JA: "西面駅・釜山駅・海雲台駅・広安駅・南浦駅・チャガルチ駅など釜山地下鉄主要22駅の地上直結エレベーター出口番号、エスカレーター、多目的トイレ、乗換ルートを一覧比較。",
        ZH_TW: "一次比較西面站、釜山站、海雲台站、廣安站、南浦站、札嘎其站等釜山 22 個主要地鐵站的地面電梯出口編號、電扶梯、無障礙廁所與轉乘動線。",
        ZH_CN: "一览比较西面站、釜山站、海云台站、广安站、南浦站、札嘎其站等釜山 22 个主要地铁站的地面直梯出口编号、扶梯、无障碍卫生间与换乘路线。",
        ES: "Compara los números de salida con ascensor, escaleras mecánicas, baños accesibles y rutas de transbordo sin escalones en las 22 principales estaciones del metro de Busan.",
        FR: "Comparez les numéros de sortie avec ascenseur, escalators, toilettes accessibles et correspondances sans marche dans les 22 principales stations du métro de Busan.",
      });
    } else if (((currentTab === 'home' && !isHomeLanding) || (currentTab === 'search' && searchViewMode === 'DETAIL')) && selectedStationId) {
      const activeST = STATIONS.find(s => s.id === selectedStationId);
      if (activeST) {
        const stLocalTitle = getLocalizedStationTitle(activeST, language, true);
        pageTitle = pickLang(language, {
          KR: `${activeST.name} (${activeST.englishName}) 엘리베이터 위치 & 유모차 무장애 동선 | 스탭리스 Stepless`,
          EN: `${stLocalTitle} Elevator Exits & Step-Free Busan Subway Guide | Stepless`,
          JA: `${stLocalTitle} エレベーター位置・出口案内＆バリアフリー乗換マップ | Stepless`,
          ZH_TW: `${stLocalTitle} 電梯位置・出口指南＆無障礙轉乘地圖 | Stepless`,
          ZH_CN: `${stLocalTitle} 电梯位置・出口指南＆无障碍换乘地图 | Stepless`,
          ES: `${stLocalTitle} — Ubicación de Ascensores, Salidas y Mapa Sin Escalones | Stepless`,
          FR: `${stLocalTitle} — Ascenseurs, Sorties et Plan d'Accès Sans Marche | Stepless`,
        });
        pageDesc = pickLang(language, {
          KR: `${activeST.name} (${activeST.englishName}) 지하철역의 지상 직결 엘리베이터 출구 번호와 유모차, 캐리어, 휠체어 이용자를 위한 계단 없는 추천 동선 정보를 안내합니다.`,
          EN: `Find exact street-level elevator exit numbers, escalator access, and step-free stroller & luggage routes at ${stLocalTitle} on the Busan Subway.`,
          JA: `釜山地下鉄 ${stLocalTitle} の地上直結エレベーター出口番号、エスカレーター、多目的トイレ、ベビーカー・スーツケース向け階段なし移動ルート案内。`,
          ZH_TW: `釜山地鐵 ${stLocalTitle} 地面直達電梯出口編號、電扶梯、無障礙廁所與嬰兒車・大型行李無階梯轉乘路線指南。`,
          ZH_CN: `釜山地铁 ${stLocalTitle} 地面直达电梯出口编号、扶梯、无障碍卫生间与婴儿车・大件行李无台阶换乘路线指南。`,
          ES: `Guía de salidas con ascensor a nivel de calle, escaleras mecánicas, baños accesibles y rutas sin escalones en ${stLocalTitle} del metro de Busan.`,
          FR: `Guide des sorties avec ascenseur au niveau de la rue, escaliers mécaniques, toilettes accessibles et itinéraires sans marches à ${stLocalTitle}.`,
        });
      }
    } else if (currentTab === 'about') {
      if (siteSubPage === 'privacy') {
        pageTitle = pickLang(language, {
          KR: "개인정보처리방침 (Privacy Policy) | 스탭리스 Stepless",
          EN: "Privacy Policy & Cookie / Google AdSense Disclosure | Stepless in Busan",
          JA: "プライバシーポリシー（個人情報保護方針・CookieおよびGoogle AdSense案内）| Stepless",
          ZH_TW: "隱私權政策（Privacy Policy・Cookie 與 Google AdSense 廣告說明）| Stepless",
          ZH_CN: "隐私政策（Privacy Policy・Cookie 与 Google AdSense 广告说明）| Stepless",
          ES: "Política de Privacidad y Uso de Cookies / Google AdSense | Stepless in Busan",
          FR: "Politique de Confidentialité et Utilisation des Cookies / Google AdSense | Stepless in Busan",
        });
        pageDesc = pickLang(language, {
          KR: "스텝리스(Stepless, https://stepless.kr)의 개인정보처리방침, Google 및 제3자 광고 쿠키(Cookie) 사용·이전 방문 기록 기반 맞춤형 광고 및 해제(Opt-out) 안내.",
          EN: "Official Privacy Policy for Stepless in Busan (https://stepless.kr), detailing geolocation handling, cookies, Google Analytics, and third-party Google AdSense advertising cookie disclosures.",
          JA: "Stepless in Busan (https://stepless.kr) のプライバシーポリシー。位置情報の端末内処理、第三者配信事業者の広告Cookie使用およびGoogle AdSenseオプトアウト規定。",
          ZH_TW: "Stepless in Busan (https://stepless.kr) 官方隱私權政策，說明位置資訊處理、Google 及第三方廣告供應商 Cookie 使用與個人化廣告停用方式。",
          ZH_CN: "Stepless in Busan (https://stepless.kr) 官方隐私政策，说明位置信息处理、Google 及第三方广告供应商 Cookie 使用与个性化广告停用方式。",
          ES: "Política de privacidad oficial de Stepless in Busan (https://stepless.kr), detallando geolocalización, cookies publicitarias de terceros y opciones de inhabilitación de Google AdSense.",
          FR: "Politique de confidentialité officielle de Stepless in Busan (https://stepless.kr) détaillant la géolocalisation, les cookies publicitaires tiers et la désactivation Google AdSense.",
        });
      } else if (siteSubPage === 'terms') {
        pageTitle = pickLang(language, {
          KR: "서비스 이용약관 (Terms of Service) | 스탭리스 Stepless",
          EN: "Terms of Service & Public Data Disclaimer | Stepless in Busan",
          JA: "利用規約（Terms of Service・免責事項および著作権について）| Stepless",
          ZH_TW: "服務條款（Terms of Service・設施營運變動免責聲明與著作權）| Stepless",
          ZH_CN: "服务条款（Terms of Service・设施运营变动免责声明与著作权）| Stepless",
          ES: "Términos de Servicio y Aviso Legal sobre Datos Públicos | Stepless in Busan",
          FR: "Conditions d’Utilisation et Mentions Légales | Stepless in Busan",
        });
        pageDesc = pickLang(language, {
          KR: "스텝리스(Stepless, https://stepless.kr) 서비스 이용약관, 승강설비 현장 점검·운행 변동 면책 고지 및 저작권 안내.",
          EN: "Terms of Service for Stepless in Busan (https://stepless.kr), including subway elevator maintenance disclaimers, operating hour notices, and intellectual property rights.",
          JA: "Stepless in Busan (https://stepless.kr) のサービス利用規約。地下鉄エレベーターの緊急点検・運休に関する免責事項およびコンテンツ著作権について。",
          ZH_TW: "Stepless in Busan (https://stepless.kr) 服務條款，包含地鐵電梯臨時維修免責聲明、營業時間變動提醒與原創內容著作權保護說明。",
          ZH_CN: "Stepless in Busan (https://stepless.kr) 服务条款，包含地铁电梯临时维修免责声明、营业时间变动提醒与原创内容著作权保护说明。",
          ES: "Términos de Servicio de Stepless in Busan (https://stepless.kr), incluyendo avisos sobre mantenimiento de ascensores y derechos de propiedad intelectual.",
          FR: "Conditions d’utilisation de Stepless in Busan (https://stepless.kr), incluant les avertissements sur la maintenance des ascenseurs et la propriété intellectuelle.",
        });
      } else if (siteSubPage === 'contact') {
        pageTitle = pickLang(language, {
          KR: "정보 오류 제보 및 제휴 문의 (Contact Us) | 스탭리스 Stepless",
          EN: "Contact Us — Report Subway Elevator Status & Partnership Inquiries | Stepless",
          JA: "お問い合わせ・エレベーター点検情報提供・パートナーシップ窓口 | Stepless",
          ZH_TW: "聯絡我們・回報地鐵電梯維修資訊＆無障礙景點合作提案 | Stepless",
          ZH_CN: "联系我们・反馈地铁电梯维修信息＆无障碍景点合作提案 | Stepless",
          ES: "Contacto — Reportar Estado de Ascensores y Consultas de Colaboración | Stepless",
          FR: "Contactez-Nous — Signaler l’État d’un Ascenseur et Partenariats | Stepless",
        });
        pageDesc = pickLang(language, {
          KR: "부산 지하철 엘리베이터 고장·점검 제보, 새로운 무장애 여행지·맛집 추천 및 파트너십 공식 문의 창구 안내.",
          EN: "Contact the Stepless in Busan editorial team (floreur88@gmail.com) to report subway elevator maintenance, suggest wheelchair/stroller-friendly Busan spots, or inquire about partnerships.",
          JA: "釜山地下鉄のエレベーター故障・点検情報の提供、車椅子・ベビーカーで入りやすいおすすめスポットの推薦、お問い合わせ窓口（floreur88@gmail.com）。",
          ZH_TW: "歡迎聯絡 Stepless in Busan 編輯團隊（floreur88@gmail.com），回報釜山地鐵電梯臨時維修狀況或推薦無障礙友善店家。",
          ZH_CN: "欢迎联系 Stepless in Busan 编辑团队（floreur88@gmail.com），反馈釜山地铁电梯临时维修状况或推荐无障碍友好店家。",
          ES: "Contacta al equipo editorial de Stepless in Busan (floreur88@gmail.com) para informar sobre ascensores en mantenimiento o recomendar lugares accesibles.",
          FR: "Contactez l’équipe éditoriale de Stepless in Busan (floreur88@gmail.com) pour signaler un ascenseur en maintenance ou suggérer un lieu accessible.",
        });
      } else if (siteSubPage === 'data-source') {
        pageTitle = pickLang(language, {
          KR: "공공데이터 출처 및 배리어프리 검증 기준 안내 | 스탭리스 Stepless",
          EN: "Public Data Sources & Barrier-Free Field Verification Methodology | Stepless",
          JA: "公共データ出典およびバリアフリー現地検証プロセスについて | Stepless",
          ZH_TW: "公共數據資料來源＆無障礙現場勘查驗證標準說明 | Stepless",
          ZH_CN: "公共数据资料来源＆无障碍现场勘查验证标准说明 | Stepless",
          ES: "Fuentes de Datos Públicos y Metodología de Verificación Sin Barreras | Stepless",
          FR: "Sources de Données Publiques et Méthodologie de Vérification sur le Terrain | Stepless",
        });
        pageDesc = pickLang(language, {
          KR: "스텝리스가 활용하는 부산교통공사 도시철도 공공데이터, 한국관광공사 TourAPI 무장애 열린관광지(KorWithService2) 및 현장 실사 검증 프로세스를 공개합니다.",
          EN: "How Stepless in Busan cross-verifies data from Busan Transportation Corporation, Korea Tourism Organization TourAPI 4.0 (KorWithService2), Visit Busan, and on-site pedestrian audits.",
          JA: "釜山交通公社の都市鉄道昇降設備データ、韓国観光公社TourAPI 4.0（KorWithService2）、釜山広域市公共データおよび現地実査による検証基準を公開。",
          ZH_TW: "公開 Stepless in Busan 所採用之釜山交通公社地鐵升降設施數據、韓國觀光公社 TourAPI 4.0（KorWithService2）與編輯實地交叉驗證流程。",
          ZH_CN: "公开 Stepless in Busan 所采用之釜山交通公社地铁升降设施数据、韩国观光公社 TourAPI 4.0（KorWithService2）与编辑实地交叉验证流程。",
          ES: "Conoce cómo Stepless in Busan verifica los datos oficiales de la Corporación de Transporte de Busan, TourAPI KorWithService2 y auditorías a pie.",
          FR: "Découvrez comment Stepless in Busan recoupe les données officielles de la Busan Transportation Corporation, de TourAPI KorWithService2 et des audits terrain.",
        });
      } else {
        pageTitle = pickLang(language, {
          KR: "스텝리스(Stepless in Busan) 서비스 소개 및 에디토리얼 원칙 | 스탭리스 Stepless",
          EN: "About Stepless in Busan — Editorial Mission & Step-Free Verification Standards | Stepless",
          JA: "Stepless in Busan（ステップレス）について｜運営理念とバリアフリー検証基準 | Stepless",
          ZH_TW: "關於 Stepless in Busan（無階梯釜山）｜服務理念與無障礙實地驗證標準 | Stepless",
          ZH_CN: "关于 Stepless in Busan（无台阶釜山）｜服务理念与无障碍实地验证标准 | Stepless",
          ES: "Sobre Stepless in Busan — Misión Editorial y Estándares de Verificación Accesible | Stepless",
          FR: "À Propos de Stepless in Busan — Mission Éditoriale et Normes de Vérification | Stepless",
        });
        pageDesc = pickLang(language, {
          KR: "계단 없는 부산여행 스텝리스(Stepless)의 설립 배경, 보행 약자(휠체어·유모차·캐리어)를 위한 부산 주요 22개 지하철역 엘리베이터 데이터 검증 기준 및 현지 에디터 소개.",
          EN: "Learn about Stepless in Busan (Chief Editor: Floreur), our mission to empower wheelchair users, stroller families, seniors, and suitcase travelers with verified Busan subway elevator and itinerary guides.",
          JA: "車椅子利用者、ベビーカー同伴の家族、シニア、スーツケース旅行者が階段の壁なく釜山を楽しめるよう創設されたローカルバリアフリー旅行ガイド「Stepless in Busan」の運営方針。",
          ZH_TW: "了解 Stepless in Busan（總編輯：Floreur）的創立初衷：為輪椅使用者、推嬰兒車家庭、長輩與行李箱旅客提供經過實地驗證的釜山 22 個主要地鐵站電梯出口與無障礙旅遊行程。",
          ZH_CN: "了解 Stepless in Busan（总编辑：Floreur）的创立初衷：为轮椅使用者、推婴儿车家庭、长辈与行李箱游客提供经过实地验证的釜山 22 个主要地铁站直梯出口与无障碍旅游路线。",
          ES: "Conoce Stepless in Busan (Editora Jefe: Floreur), nuestra misión de ayudar a usuarios de sillas de ruedas, familias con cochecitos y viajeros con maletas a recorrer Busan sin escalones.",
          FR: "Découvrez Stepless in Busan (Rédactrice en chef : Floreur) et notre mission : permettre aux utilisateurs de fauteuils roulants, familles avec poussette et voyageurs de visiter Busan sans marche.",
        });
      }
    } else if (['tips', 'transit', 'courses', 'schedule', 'exploration'].includes(currentTab)) {
      if (selectedItineraryCategory) {
        const catTitles: Record<string, Record<Language, string>> = {
          GOURMET: {
            KR: '부산 식도락 맛집 여행 코스 추천 | 스탭리스 Stepless',
            EN: 'Busan Food Tour & Best Local Restaurants Itinerary | Stepless',
            JA: '釜山グルメ・食べ歩きおすすめモデルコース（デジクッパ・ミルミョン・海鮮・カフェ） | Stepless',
            ZH_TW: '釜山美食必吃推薦行程（豬肉湯飯・小麥冷麵・札嘎其海鮮・田浦咖啡街） | Stepless',
            ZH_CN: '釜山美食必吃推荐路线（猪肉汤饭・小麦冷面・札嘎其海鲜・田浦咖啡街） | Stepless',
            ES: 'Ruta Gastronómica por Busan: Dónde Comer Platos Locales y Cafeterías | Stepless',
            FR: 'Itinéraire Gastronomique à Busan : Spécialités Locales, Fruits de Mer et Cafés | Stepless',
          },
          EXPERIENCE: {
            KR: '부산 체험 & 박물관 여행 코스 추천 | 스탭리스 Stepless',
            EN: 'Busan Museums, Art & Cultural Experience Itinerary | Stepless',
            JA: '釜山ミュージアム・文化体験おすすめコース（アルテミュージアム・F1963・国立海洋博物館） | Stepless',
            ZH_TW: '釜山博物館・文化體驗推薦行程（Arte Museum・F1963・國立海洋博物館） | Stepless',
            ZH_CN: '釜山博物馆・文化体验推荐路线（Arte Museum・F1963・国立海洋博物馆） | Stepless',
            ES: 'Museos y Experiencias Culturales en Busan (Arte Museum, F1963, Museo Marítimo) | Stepless',
            FR: 'Musées et Expériences Culturelles à Busan (Arte Museum, F1963, Musée Maritime) | Stepless',
          },
          MARKET: {
            KR: '부산 전통시장 투어 추천 코스 | 스탭리스 Stepless',
            EN: 'Busan Traditional Markets & Night Market Tour Itinerary | Stepless',
            JA: '釜山伝統市場・夜市めぐりモデルコース（チャガルチ市場・国際市場・富平カントン夜市） | Stepless',
            ZH_TW: '釜山傳統市場・夜市巡禮行程（札嘎其市場・國際市場・富平罐頭夜市） | Stepless',
            ZH_CN: '釜山传统市场・夜市巡礼路线（札嘎其市场・国际市场・富平罐头夜市） | Stepless',
            ES: 'Ruta por los Mercados Tradicionales y Nocturnos de Busan (Jagalchi, Gukje) | Stepless',
            FR: 'Visite des Marchés Traditionnels et de Nuit de Busan (Jagalchi, Gukje) | Stepless',
          },
          ATTRACTION: {
            KR: '부산 대표 핵심 명소 여행 코스 | 스탭리스 Stepless',
            EN: 'Top Busan Attractions & Must-Visit Landmarks Itinerary | Stepless',
            JA: '釜山定番観光スポット・名所モデルコース（海雲台・広安里・甘川文化村・海東龍宮寺） | Stepless',
            ZH_TW: '釜山必去代表景點行程（海雲台・廣安里・甘川洞文化村・白淺灘・海東龍宮寺） | Stepless',
            ZH_CN: '釜山必去代表景点路线（海云台・广安里・甘川文化村・白浅滩・海东龙宫寺） | Stepless',
            ES: 'Principales Atracciones Qué Ver en Busan (Haeundae, Gwangalli, Gamcheon) | Stepless',
            FR: 'Sites Incontournables à Visiter à Busan (Haeundae, Gwangalli, Gamcheon) | Stepless',
          },
          DAY: {
            KR: '부산 당일치기 여행 추천 코스 | 스탭리스 Stepless',
            EN: '1-Day Busan Itinerary & Day Trip Plan | Stepless',
            JA: '釜山日帰りモデルコース（東釜山・旧都心・カフェツアー完全ガイド） | Stepless',
            ZH_TW: '釜山一日遊精華行程推薦（東釜山海景・舊城區甘川洞・特色咖啡巡禮） | Stepless',
            ZH_CN: '釜山一日游精华路线推荐（东釜山海景・老城区甘川洞・特色咖啡巡礼） | Stepless',
            ES: 'Itinerario de 1 Día en Busan: Qué Ver en una Excursión de un Día | Stepless',
            FR: 'Itinéraire d’1 Jour à Busan : Que Voir en une Journée | Stepless',
          },
          '1NIGHT': {
            KR: '부산 1박 2일 여행 추천 코스 | 스탭리스 Stepless',
            EN: '2-Day 1-Night Busan Trip Itinerary & Weekend Plan | Stepless',
            JA: '釜山1泊2日おすすめモデルコース（王道スポット・夜景・グルメ満喫） | Stepless',
            ZH_TW: '釜山兩天一夜自由行推薦行程（經典海景・夜景・必吃美食攻略） | Stepless',
            ZH_CN: '釜山两天一夜自由行推荐路线（经典海景・夜景・必吃美食攻略） | Stepless',
            ES: 'Itinerario de 2 Días y 1 Noche en Busan: Playas, Mercados y Vistas Nocturnas | Stepless',
            FR: 'Itinéraire de 2 Jours et 1 Nuit à Busan : Plages, Marchés et Vues de Nuit | Stepless',
          },
          '2NIGHTS': {
            KR: '부산 2박 3일 여행 추천 코스 | 스탭리스 Stepless',
            EN: '3-Day 2-Night Busan Trip Plan & Complete Itinerary | Stepless',
            JA: '釜山2泊3日王道モデルコース（海雲台・広安里・甘川文化村・影島・機張） | Stepless',
            ZH_TW: '釜山三天兩夜自由行完整行程（海雲台・廣安里・甘川洞・影島・機張全攻略） | Stepless',
            ZH_CN: '釜山三天两夜自由行完整路线（海云台・广安里・甘川洞・影岛・机张全攻略） | Stepless',
            ES: 'Itinerario de 3 Días y 2 Noches en Busan: Ruta Completa por la Ciudad | Stepless',
            FR: 'Itinéraire de 3 Jours et 2 Nuits à Busan : Parcours Complet de la Ville | Stepless',
          },
          '3NIGHTS': {
            KR: '부산 3박 4일 여유로운 힐링 여행 추천 코스 | 스탭리스 Stepless',
            EN: '4-Day 3-Night Relaxed Busan Trip Plan & Slow Travel Itinerary | Stepless',
            JA: '釜山3泊4日ゆったり癒しモデルコース（海辺散策・美術館・温泉・伝統市場） | Stepless',
            ZH_TW: '釜山四天三夜慢活療癒自由行（海濱步道・美術館・溫泉・傳統市場） | Stepless',
            ZH_CN: '釜山四天三晚慢享疗愈自由行（海滨步道・美术馆・温泉・传统市场） | Stepless',
            ES: 'Itinerario de 4 Días y 3 Noches en Busan: Viaje Relajado por Playas y Cultura | Stepless',
            FR: 'Itinéraire de 4 Jours et 3 Nuits à Busan : Voyage Détente entre Plages et Culture | Stepless',
          },
          '4NIGHTS': {
            KR: '부산 4박 5일 전 지역 일주 여행 추천 코스 | 스탭리스 Stepless',
            EN: '5-Day 4-Night Grand Busan Trip Itinerary (All Regions) | Stepless',
            JA: '釜山4泊5日全エリア完全制覇モデルコース（旧都心・西釜山・西面・海雲台・機張） | Stepless',
            ZH_TW: '釜山五天四夜全區深度自由行（舊城區・多大浦・西面・海雲台・松亭・機張） | Stepless',
            ZH_CN: '釜山五天四晚全区深度自由行（老城区・多大浦・西面・海云台・松亭・机张） | Stepless',
            ES: 'Itinerario de 5 Días y 4 Noches en Busan: Gran Ruta por Todas las Regiones | Stepless',
            FR: 'Itinéraire de 5 Jours et 4 Nuits à Busan : Grand Tour de Toutes les Régions | Stepless',
          },
          SUBWAY: {
            KR: '부산도시철도 지하철 테마 여행 코스 | 스탭리스 Stepless',
            EN: 'Busan Subway Line 1 & 2 Step-Free Travel Itinerary | Stepless',
            JA: '釜山地下鉄1・2号線で行く駅近バリアフリー観光コース | Stepless',
            ZH_TW: '釜山地鐵 1・2 號線沿線無障礙景點推薦路線 | Stepless',
            ZH_CN: '釜山地铁 1・2 号线沿线无障碍景点推荐路线 | Stepless',
            ES: 'Ruta Turística en Metro por Busan (Líneas 1 y 2 Sin Escalones) | Stepless',
            FR: 'Itinéraire Touristique en Métro à Busan (Lignes 1 et 2 Sans Marche) | Stepless',
          },
          BARRIER_FREE: {
            KR: '부산 무장애(배리어프리) 열린관광지 코스 | 스탭리스 Stepless',
            EN: 'Wheelchair & Stroller Accessible Busan Trip Itinerary | Stepless',
            JA: '釜山バリアフリー観光スポット＆ベビーカー・車椅子おすすめコース | Stepless',
            ZH_TW: '釜山無障礙旅遊景點＆嬰兒車・輪椅推薦路線指南 | Stepless',
            ZH_CN: '釜山无障碍旅游景点＆婴儿车・轮椅推荐路线指南 | Stepless',
            ES: 'Turismo Accesible en Busan: Atracciones para Silla de Ruedas y Carritos | Stepless',
            FR: 'Tourisme Accessible à Busan : Sites pour Fauteuil Roulant et Poussette | Stepless',
          },
          MY_ROUTE: {
            KR: '나만의 맞춤 부산 여행 코스 만들기 | 스탭리스 Stepless',
            EN: 'Custom Busan Trip Route Planner & Itinerary Builder | Stepless',
            JA: 'マイ旅行ルートプランナー｜釜山カスタム旅程作成＆乗換案内 | Stepless',
            ZH_TW: '我的釜山旅遊路線規劃器｜自訂自由行行程＆地鐵公車導航 | Stepless',
            ZH_CN: '我的釜山旅游路线规划器｜自定义自由行行程＆地铁公交导航 | Stepless',
            ES: 'Planificador de Rutas Personalizadas en Busan y Direcciones de Transporte | Stepless',
            FR: 'Planificateur d’Itinéraire Personnalisé à Busan et Transports en Commun | Stepless',
          },
        };
        const catDescs: Record<string, Record<Language, string>> = {
          GOURMET: {
            KR: '돼지국밥·밀면·씨앗호떡·자갈치 활어회·전포 스페셜티 카페 등 부산 로컬 맛집과 유모차·휠체어 진입이 편한 식도락 코스를 안내합니다.',
            EN: 'Discover verified Busan local restaurants, pork soup alleys, seafood spots, bakeries, and specialty cafes with step-free transit access.',
            JA: 'デジクッパ・ミルミョン・海鮮・ベーカリー・田浦カフェ通りなど、地下鉄エレベーターからアクセスしやすい釜山厳選グルメコース。',
            ZH_TW: '精選豬肉湯飯、小麥冷麵、海鮮、烘焙名店與田浦咖啡街等鄰近地鐵電梯出口的釜山必吃美食路線。',
            ZH_CN: '精选猪肉汤饭、小麦冷面、海鲜、烘焙名店与田浦咖啡街等邻近地铁直梯出口的釜山必吃美食路线。',
            ES: 'Descubre los mejores restaurantes locales, mercados de marisco, panaderías y cafeterías de especialidad en Busan con acceso sin escalones.',
            FR: 'Découvrez les meilleurs restaurants locaux, fruits de mer, boulangeries et cafés de spécialité à Busan accessibles sans marche.',
          },
          EXPERIENCE: {
            KR: '국립해양박물관·부산근현대역사관·아르떼뮤지엄·부산시립미술관·허심청 온천 등 엘리베이터와 경사로가 완비된 부산 체험·박물관 코스.',
            EN: 'Explore Busan museums, cultural spaces, observatories, and hot springs equipped with elevators, ramps, and stroller/wheelchair rentals.',
            JA: '国立海洋博物館・アルテミュージアム・釜山近現代歴史館・虚心庁温泉などエレベーター完備の体験＆ミュージアムコース。',
            ZH_TW: '串聯國立海洋博物館、Arte Museum、釜山近現代歷史館與虛心廳溫泉等電梯與斜坡完善的體驗與博物館路線。',
            ZH_CN: '串联国立海洋博物馆、Arte Museum、釜山近现代历史馆与虚心厅温泉等直梯与坡道完善的体验与博物馆路线。',
            ES: 'Explora museos, espacios culturales, miradores y aguas termales en Busan equipados con ascensores y rampas accesibles.',
            FR: 'Explorez les musées, espaces culturels, observatoires et thermes de Busan équipés d’ascenseurs et de rampes accessibles.',
          },
          MARKET: {
            KR: '자갈치시장·국제시장·부평깡통야시장·부전시장 및 구포·기장·노포·다대포·송정·월내 5일장 장날 일정과 평탄한 아케이드 동선을 안내합니다.',
            EN: 'Guide to Busan traditional markets and 5-day periodic market schedules (Jagalchi, Gukje, Bupyeong Kkangtong, Bujeon, Gupo, Gijang) with flat arcade access.',
            JA: 'チャガルチ市場・国際市場・富平カントン夜市・釜田市場および亀浦・老浦・松亭などの5日市（定期市）開催日と平坦アーケード案内。',
            ZH_TW: '完整整理札嘎其市場、國際市場、富平罐頭夜市、釜田市場及五日市集開市日期與平坦拱廊無障礙動線。',
            ZH_CN: '完整整理札嘎其市场、国际市场、富平罐头夜市、釜田市场及五日大集赶集日期与平坦拱廊无障碍动线。',
            ES: 'Guía de mercados tradicionales y mercados periódicos cada 5 días en Busan (Jagalchi, Gukje, Bupyeong Kkangtong) con pasillos cubiertos llanos.',
            FR: 'Guide des marchés traditionnels et marchés des 5 jours à Busan (Jagalchi, Gukje, Bupyeong Kkangtong) avec galeries couvertes plates.',
          },
          ATTRACTION: {
            KR: '해운대 해수욕장·블루라인파크·광안리·감천문화마을·흰여울문화마을·태종대·해동용궁사 등 부산 핵심 명소 무장애 이동 및 대중교통 연계 가이드.',
            EN: 'Step-free transit and viewing tips for Busan’s top landmarks including Haeundae, Blueline Park, Gwangalli, Gamcheon, Taejongdae, and Haedong Yonggungsa.',
            JA: '海雲台・ブルーラインパーク・広安里・甘川文化村・太宗台・海東龍宮寺など釜山代表名所のバリアフリー移動＆アクセス案内。',
            ZH_TW: '海雲台、藍線公園、廣安里、甘川文化村、太宗台、海東龍宮寺等釜山必訪地標的無障礙動線與交通接駁指南。',
            ZH_CN: '海云台、蓝线公园、广安里、甘川文化村、太宗台、海东龙宫寺等釜山必游地标的无障碍动线与交通接驳指南。',
            ES: 'Consejos de acceso sin escalones y transporte hacia los principales monumentos y playas de Busan (Haeundae, Gwangalli, Gamcheon, Taejongdae).',
            FR: 'Conseils d’accès sans marche et transports vers les sites incontournables de Busan (Haeundae, Gwangalli, Gamcheon, Taejongdae).',
          },
          DAY: {
            KR: '하루 만에 알차게 둘러보는 동부산 오션뷰 코스, 원도심·영도 로컬 코스, 스페셜티 커피 투어 등 부산 당일치기 무장애 추천 일정.',
            EN: 'Make the most of one day in Busan with curated step-free day-trip routes across East Busan beaches, historic downtown & Yeongdo, or specialty coffee alleys.',
            JA: '1日で満喫する東釜山オーシャンビュー、旧都心＆影島ローカル旅、スペシャルティカフェ巡りの日帰りバリアフリーモデルコース。',
            ZH_TW: '一天玩遍東釜山海景、原都心與影島人文、或精品咖啡巡禮的釜山一日遊無障礙推薦行程。',
            ZH_CN: '一天玩遍东釜山海景、原都心与影岛人文、或精品咖啡巡礼的釜山一日游无障碍推荐路线。',
            ES: 'Aprovecha al máximo un día en Busan con rutas sin escalones por las playas del este, el centro histórico y Yeongdo o cafeterías de especialidad.',
            FR: 'Profitez pleinement d’une journée à Busan grâce à nos parcours sans marche entre plages de l’Est, centre historique & Yeongdo ou cafés de spécialité.',
          },
          '1NIGHT': {
            KR: '주말 1박 2일 동안 부산역·원도심(감천·자갈치·흰여울)과 동부산(광안리·해운대·해변열차·해동용궁사) 핵심 코스를 계단 걱정 없이 잇는 최적 동선.',
            EN: 'Optimal 2-day 1-night Busan itinerary linking Old Town & Yeongdo on Day 1 with Gwangalli, Haeundae Blueline Park, and Haedong Yonggungsa on Day 2.',
            JA: '1日目に旧都心・影島、2日目に広安里・海雲台海辺列車・海東龍宮寺を段差なく効率よく巡る釜山1泊2日王道コース。',
            ZH_TW: '第一天暢遊原都心與影島、第二天串聯廣安里、海雲台海濱列車與海東龍宮寺的釜山兩天一夜最佳無障礙行程。',
            ZH_CN: '第一天畅游原都心与影岛、第二天串联广安里、海云台海滨列车与海东龙宫寺的釜山两天一夜最佳无障碍路线。',
            ES: 'Itinerario óptimo de 2 días y 1 noche en Busan conectando el casco antiguo y Yeongdo con Gwangalli, Haeundae y Haedong Yonggungsa.',
            FR: 'Itinéraire optimal de 2 jours et 1 nuit à Busan reliant la vieille ville et Yeongdo à Gwangalli, Haeundae et Haedong Yonggungsa.',
          },
          '2NIGHTS': {
            KR: '해운대·광안리 동부산 해안선부터 서면·전포 카페거리, 남포동·자갈치·영도 원도심까지 권역별로 여유롭게 즐기는 2박 3일 부산 정석 코스.',
            EN: 'Complete 3-day 2-night Busan itinerary grouped by region—covering East Busan beaches, Seomyeon & Jeonpo cafes, and Old Town markets without backtracking.',
            JA: '東釜山ビーチ、西面・田浦カフェ通り、南浦・チャガルチ・影島をエリア別に無理なく巡る釜山2泊3日決定版モデルコース。',
            ZH_TW: '分區串聯東釜山海景、西面田浦咖啡街與南浦札嘎其影島，不走回頭路的釜山三天兩夜經典推薦行程。',
            ZH_CN: '分区串联东釜山海景、西面田浦咖啡街与南浦札嘎其影岛，不走回头路的釜山三天两夜经典推荐路线。',
            ES: 'Ruta completa de 3 días y 2 noches en Busan organizada por zonas: playas del este, cafés de Jeonpo y mercados tradicionales del centro.',
            FR: 'Parcours complet de 3 jours et 2 nuits à Busan organisé par quartier : plages de l’Est, cafés de Jeonpo et marchés traditionnels.',
          },
          '3NIGHTS': {
            KR: '아이 동반 가족과 부모님 효도여행에 맞춘 평지 해변 데크길, 미술관·박물관, 온천, 전통시장 중심의 여유로운 부산 3박 4일 힐링 일정.',
            EN: 'Relaxed 4-day 3-night Busan slow-travel itinerary tailored for families with strollers and seniors, featuring flat boardwalks, museums, and hot springs.',
            JA: '子連れ家族や親孝行旅行に最適な、平坦な海辺デッキ・美術館・温泉・市場をゆったり巡る釜山3泊4日癒やしコース。',
            ZH_TW: '專為親子推車家庭與帶長輩孝親遊設計，結合平坦海濱木棧道、博物館、溫泉與傳統市場的釜山四天三夜慢旅。',
            ZH_CN: '专为亲子推车家庭与带长辈出游设计，结合平坦海滨木栈道、博物馆、温泉与传统市场的釜山四天三晚慢游。',
            ES: 'Itinerario relajado de 4 días y 3 noches en Busan ideal para familias y mayores, con paseos marítimos llanos, museos y aguas termales.',
            FR: 'Itinéraire détente de 4 jours et 3 nuits à Busan idéal en famille ou avec des seniors, mêlant promenades plates, musées et thermes.',
          },
          '4NIGHTS': {
            KR: '동부산(기장·송정·해운대·광안리), 중부산(서면·동래), 원도심(남포·영도), 서부산(다대포·을숙도)까지 부산 전 권역을 아우르는 4박 5일 완주 코스.',
            EN: 'Grand 5-day 4-night Busan itinerary spanning East Busan (Gijang & Haeundae), Seomyeon, Old Town & Yeongdo, and West Busan (Dadaepo & Eulsukdo sunset).',
            JA: '機張・海雲台・広安里から西面・東莱、南浦・影島、西釜山（多大浦・乙淑島夕景）まで全エリアを網羅する釜山4泊5日コース。',
            ZH_TW: '完整涵蓋東釜山機張海雲台、西面東萊、南浦影島至西釜山多大浦與乙淑島夕陽的釜山五天四夜全區深度行程。',
            ZH_CN: '完整涵盖东釜山机张海云台、西面东莱、南浦影岛至西釜山多大浦与乙淑岛夕阳的釜山五天四晚全区深度路线。',
            ES: 'Gran ruta de 5 días y 4 noches por todas las regiones de Busan: Gijang, Haeundae, Seomyeon, Yeongdo y la puesta de sol en Dadaepo.',
            FR: 'Grand tour de 5 jours et 4 nuits à travers toutes les régions de Busan : Gijang, Haeundae, Seomyeon, Yeongdo et le coucher de soleil à Dadaepo.',
          },
          SUBWAY: {
            KR: '부산 도시철도 1호선과 2호선 주요 엘리베이터 출구에서 바로 이어지는 역세권 무장애 명소·공원·시장 테마 여행 코스.',
            EN: 'Explore Busan’s best attractions, parks, and markets connected directly to Subway Line 1 and Line 2 street-level elevator exits.',
            JA: '釜山地下鉄1号線・2号線の地上直結エレベーター出口からすぐ行ける駅近バリアフリー名所・公園・市場テーマコース。',
            ZH_TW: '精選由釜山地鐵 1 號線與 2 號線地面電梯出口即可輕鬆抵達的車站周邊無障礙景點、生態公園與市場路線。',
            ZH_CN: '精选由釜山地铁 1 号线与 2 号线地面直梯出口即可轻松抵达的车站周边无障碍景点、生态公园与市场路线。',
            ES: 'Recorre los mejores parques, mercados y monumentos de Busan conectados directamente con salidas con ascensor de las Líneas 1 y 2.',
            FR: 'Parcourez les meilleurs parcs, marchés et sites de Busan reliés directement aux sorties avec ascenseur des Lignes 1 et 2.',
          },
          BARRIER_FREE: {
            KR: '한국관광공사 TourAPI 무장애 인증 데이터와 현장 검증을 결합한 휠체어·유모차·시니어 맞춤 부산 열린관광지 가이드.',
            EN: 'Verified wheelchair-accessible and stroller-friendly attractions in Busan backed by Korea Tourism Organization barrier-free facility data.',
            JA: '韓国観光公社TourAPIバリアフリー認証データと現地確認に基づく、車椅子・ベビーカー向け釜山バリアフリー観光地ガイド。',
            ZH_TW: '結合韓國觀光公社 TourAPI 無障礙認證資料與實地勘查的釜山輪椅・嬰兒車友善開放景點指南。',
            ZH_CN: '结合韩国观光公社 TourAPI 无障碍认证数据与实地勘查的釜山轮椅・婴儿车友好开放景点指南。',
            ES: 'Atracciones accesibles para sillas de ruedas y cochecitos en Busan verificadas con datos oficiales de TourAPI.',
            FR: 'Sites accessibles aux fauteuils roulants et poussettes à Busan vérifiés avec les données officielles TourAPI.',
          },
          MY_ROUTE: {
            KR: '부산 명소·맛집·시장을 담아 지도 위 동선 순서 조정, 구간별 거리 계산 및 네이버 지도·구글맵 길찾기를 실행하는 맞춤 루트 도구입니다. 장소 추가 방법과 기기 브라우저(localStorage) 저장 방식을 확인하세요.',
            EN: 'Interactive Busan route planner tool: add restaurants, landmarks, and markets, reorder stops on the map, launch Google Maps transit directions, and keep your list privately in browser localStorage.',
            JA: '釜山の観光名所・グルメ・市場を追加して順番を並び替え、区間距離計算やGoogleマップ乗換検索を実行できるルート作成ツール。スポット追加方法とブラウザ内(localStorage)保存の仕組みを案内します。',
            ZH_TW: '將釜山景點、美食與傳統市場加入專屬路線，於地圖調整順序並一鍵開啟 Google Maps 大眾運輸導航。完整說明新增地點方式、瀏覽器本機(localStorage)儲存機制與推薦行程起點。',
            ZH_CN: '将釜山景点、美食与传统市场加入专属路线，在地图调整顺序并一键打开 Google Maps 公共交通导航。完整说明添加地点方式、浏览器本地(localStorage)存储机制与推荐路线起点。',
            ES: 'Herramienta interactiva para crear tu ruta por Busan: añade lugares, ordena paradas en el mapa, abre indicaciones en Google Maps y guarda tus datos localmente en el navegador (localStorage).',
            FR: 'Outil interactif d’itinéraire à Busan : ajoutez des lieux, réorganisez vos étapes sur la carte, lancez Google Maps et conservez vos données localement dans votre navigateur (localStorage).',
          },
        };
        if (catTitles[selectedItineraryCategory]) {
          pageTitle = pickLang(language, catTitles[selectedItineraryCategory]);
        }
        if (catDescs[selectedItineraryCategory]) {
          pageDesc = pickLang(language, catDescs[selectedItineraryCategory]);
        }
      } else if (tipsSubPage === 'child-free') {
        pageTitle = pickLang(language, {
          KR: "어린이 대중교통 무료 요금 안내 (만 6~12세 대상·교통카드 등록 방법) | 스탭리스 Stepless",
          EN: "Busan Children Free Public Transit Fare Guide (Ages 6–12 Eligibility & Card Registration) | Stepless",
          JA: "釜山 子供の公共交通運賃無料ガイド（満6〜12歳対象・子供用交通カード登録方法）| Stepless",
          ZH_TW: "釜山兒童大眾運輸免費搭車指南（滿 6～12 歲適用對象＆兒童交通卡登錄教學）| Stepless",
          ZH_CN: "釜山儿童公共交通免费乘车指南（满 6～12 岁适用对象＆儿童交通卡登记方法）| Stepless",
          ES: "Transporte Público Gratuito para Niños en Busan (6 a 12 Años y Registro de Tarjeta) | Stepless",
          FR: "Transports Publics Gratuits pour les Enfants à Busan (6 à 12 Ans et Carte Enfant) | Stepless",
        });
        pageDesc = pickLang(language, {
          KR: "만 6세~12세 어린이(외국인 관광객 포함)를 대상으로 부산 시내버스·마을버스·지하철 1~4호선 요금이 0원 적용되는 대상 기준과 편의점 생년월일 교통카드 등록 방법, 제외 노선(2000번·동해선)을 안내합니다.",
          EN: "All children ages 6–12 (including international tourists) ride Busan city buses, village buses, and Subway Lines 1–4 for 0 KRW. Learn convenience-store birth-date card registration and exclusions (Express Bus 2000 & Donghae Line).",
          JA: "外国人旅行者を含む満6〜12歳の子供全員を対象に釜山市内バス・マウルバス・地下鉄1〜4号線が0円になる対象年齢基準、コンビニでの生年月日カード登録手順、対象外路線（急行2000番・東海線）を解説します。",
          ZH_TW: "包含外國旅客在內，滿 6～12 歲兒童搭乘釜山市區公車、社區巴士與地鐵 1～4 號線享 0 元免費優惠。完整說明超商購買交通卡登錄生日流程與除外路線（2000 號急行巴士、東海線）。",
          ZH_CN: "包含外国游客在内，满 6～12 岁儿童乘坐釜山市区公交、社区巴士与地铁 1～4 号线享 0 元免费优惠。详解便利店购买交通卡登记出生日期流程与除外路线（2000 路快线、东海线）。",
          ES: "Todos los niños de 6 a 12 años (incluidos turistas extranjeros) viajan por 0 KRW en autobuses urbanos y Líneas 1–4 del metro de Busan. Consulta cómo registrar la fecha de nacimiento en la tarjeta y las líneas excluidas.",
          FR: "Tous les enfants de 6 à 12 ans (touristes étrangers inclus) voyagent gratuitement (0 KRW) dans les bus et lignes 1 à 4 du métro de Busan. Découvrez l’enregistrement de la date de naissance sur la carte et les lignes exclues.",
        });
      } else if (tipsSubPage === 'bus-qr') {
        pageTitle = pickLang(language, {
          KR: "부산 시내버스 모바일 QR 간편결제 가이드 (결제 방법·전 노선 적용 범위·요금 규정) | 스탭리스 Stepless",
          EN: "Busan City Bus Mobile QR Payment Guide (Zero Pay, Alipay & Coverage Rules) | Stepless",
          JA: "釜山市内バス モバイルQR決済ガイド（PayPay・Alipay対応・全路線適用範囲と運賃規定）| Stepless",
          ZH_TW: "釜山市區公車行動 QR 付款指南（支援 Alipay・WeChat Pay・全路線適用範圍與車資規定）| Stepless",
          ZH_CN: "釜山市区公交手机 QR 扫码乘车指南（支持支付宝・微信支付・全路线适用范围与票价规定）| Stepless",
          ES: "Pago Móvil con Código QR en Autobuses de Busan (Método, Cobertura y Tarifa de 1.700 KRW) | Stepless",
          FR: "Paiement Mobile par QR Code dans les Bus de Busan (Méthode, Réseau Couvert et Tarif 1 700 KRW) | Stepless",
        });
        pageDesc = pickLang(language, {
          KR: "현금·실물 교통카드 없이 차내 제로페이 QR코드를 스캔해 탑승하는 3단계 결제 방법(제로페이·알리페이·위챗페이·유니온페이·페이페이 지원), 부산 시내버스 전 노선 적용 범위 및 1인 1,700원 균일 요금·환승 미적용 규정을 안내합니다.",
          EN: "How to board any Busan city bus without cash or a T-money card by scanning the in-bus Zero Pay QR code (supports Alipay, WeChat Pay, UnionPay, PayPay, Zero Pay): 3-step payment flow, all-city-bus coverage, flat 1,700 KRW fare, and no-transfer rule.",
          JA: "現金や実物の交通カードなしで車内のZero Pay QRコードをスキャンして乗車する3ステップ（PayPay・Alipay・WeChat Pay・UnionPay対応）、釜山市内バス全路線の適用範囲、1人1,700ウォン均一運賃・乗換割引対象外ルールを案内します。",
          ZH_TW: "免現金與實體交通卡，掃描車內 Zero Pay QR Code 即可搭乘釜山市區公車全路線（支援 Alipay、WeChat Pay、UnionPay、PayPay）：3 步驟付款教學、每人均一價 1,700 韓元與不適用轉乘優惠規定說明。",
          ZH_CN: "无需现金与实体交通卡，扫描车内 Zero Pay 二维码即可乘坐釜山市区公交全路线（支持支付宝 Alipay、微信支付 WeChat Pay、银联 UnionPay、PayPay）：3 步扫码流程、每人 1,700 韩元均一票价及无换乘优惠规则说明。",
          ES: "Cómo subir a todas las líneas de autobuses urbanos de Busan sin efectivo ni tarjeta física escaneando el código QR de Zero Pay a bordo (compatible con Alipay, WeChat Pay, UnionPay y PayPay), tarifa fija de 1.700 KRW y normas sin descuento de transbordo.",
          FR: "Comment monter dans tous les bus urbains de Busan sans espèces ni carte physique en scannant le QR code Zero Pay à bord (compatible Alipay, WeChat Pay, UnionPay, PayPay) : paiement en 3 étapes, tarif fixe de 1 700 KRW et absence de correspondance gratuite.",
        });
      } else if (tipsSubPage === 'taxi') {
        pageTitle = pickLang(language, {
          KR: "부산 택시 이용법 & 호출 앱 가이드 (기본요금 4,800원·카카오T·k.ride·우버·수하물 팁) | 스탭리스 Stepless",
          EN: "Busan Taxi Fare & Calling App Guide (Kakao T, k.ride, Uber, Dongbaek & Large Vans) | Stepless",
          JA: "釜山タクシーの乗り方＆配車アプリ完全ガイド（初乗り4,800ウォン・Kakao T・k.ride・Uber）| Stepless",
          ZH_TW: "釜山計程車搭乘＆叫車 App 指南（起跳價 4,800 韓元・Kakao T・k.ride・Uber・大型車行李攻略）| Stepless",
          ZH_CN: "釜山出租车乘坐＆叫车 App 指南（起步价 4,800 韩元・Kakao T・k.ride・Uber・大件行李攻略）| Stepless",
          ES: "Cómo Tomar Taxi en Busan y Apps de Llamada (Tarifa Base 4.800 KRW, Kakao T, k.ride y Uber) | Stepless",
          FR: "Prendre un Taxi à Busan et Applications VTC (Tarif de Base 4 800 KRW, Kakao T, k.ride et Uber) | Stepless",
        });
        pageDesc = pickLang(language, {
          KR: "부산 택시 기본요금(2km 4,800원)·결제 수단부터 내·외국인 맞춤 호출 앱(카카오T·k.ride·우버·동백택시) 비교, 대형 캐리어 다수 동반 시 벤티 대형 밴 호출 요령, 부산역·김해공항 주요 택시 승강장 및 분실물 연락처를 안내합니다.",
          EN: "Complete guide to riding taxis in Busan: 4,800 KRW base fare (2 km) and card/T-money payment, comparing Kakao T, k.ride (for international cards), Uber, and Dongbaek Taxi, booking Venti large vans for suitcases, plus major taxi stands at KTX Busan Station and Gimhae Airport.",
          JA: "釜山タクシーの初乗り運賃（2km 4,800ウォン）とカード・交通カード決済、旅行者向け配車アプリ比較（Kakao T・海外カード対応k.ride・Uber・椿タクシー）、大型スーツケース向けの大型バン(Venti)手配、釜山駅・金海空港のタクシー乗り場と忘れ物連絡先を解説。",
          ZH_TW: "完整整理釜山計程車起跳車資（2 公里 4,800 韓元）與刷卡／交通卡付款方式、國內外旅客叫車 App 比較（Kakao T、支援海外信用卡的 k.ride、Uber、冬柏計程車）、多件大行李預約 Venti 大型車技巧，以及釜山站與金海機場計程車招呼站資訊。",
          ZH_CN: "完整整理釜山出租车起步价（2 公里 4,800 韩元）与刷卡／交通卡支付方式、国内外游客叫车 App 对比（Kakao T、支持海外信用卡的 k.ride、Uber、冬柏出租车）、多件大行李预约 Venti 大型车技巧，以及釜山站与金海机场出租车乘车点信息。",
          ES: "Guía práctica para tomar taxi en Busan: tarifa base de 4.800 KRW (2 km), pago con tarjeta o T-money, comparativa de apps (Kakao T, k.ride para tarjetas extranjeras, Uber y Dongbaek), furgonetas Venti para equipaje y paradas oficiales en la estación KTX y el aeropuerto.",
          FR: "Guide pratique des taxis à Busan : tarif de base de 4 800 KRW (2 km), paiement par carte ou T-money, comparatif des applications (Kakao T, k.ride pour cartes étrangères, Uber, Dongbaek), vans Venti pour grandes valises et stations officielles à la gare KTX et à l’aéroport.",
        });
      } else if (tipsSubPage === 'transit' || tipsSubPage === 'transfer') {
        pageTitle = pickLang(language, {
          KR: "부산 대중교통 이용 팁 5대 핵심 가이드 (무료 환승·캐리어 규정·물품보관함) | 스탭리스 Stepless",
          EN: "Busan Public Transit Guide: Subway-Bus Transfers & Luggage Rules | Stepless",
          JA: "釜山公共交通ガイド：地下鉄・バス無料乗換＆大型スーツケース持込規定 | Stepless",
          ZH_TW: "釜山大眾運輸攻略：地鐵公車免費轉乘＆大型行李箱搭車規定 | Stepless",
          ZH_CN: "釜山公共交通攻略：地铁公交免费换乘＆大件行李箱乘车规定 | Stepless",
          ES: "Guía de Transporte Público en Busan: Transbordos Metro-Autobús y Equipaje | Stepless",
          FR: "Guide des Transports Publics à Busan : Correspondances Métro-Bus et Bagages | Stepless",
        });
        pageDesc = pickLang(language, {
          KR: "부산 도시철도·시내버스·마을버스 30분 이내 무료 환승 기준, 28인치 대형 캐리어 시내버스 반입 규정, 지하철 물품보관함(T-Luggage) 및 1일 무제한 승차권 활용법을 상세 안내합니다.",
          EN: "Everything you need to know about Busan public transit: 30-minute free transfers between subway and city buses, 24–28 inch suitcase restrictions on buses, low-floor buses, and subway luggage lockers.",
          JA: "釜山地下鉄と市内バス・マウルバスの30分以内無料乗換システム、大型スーツケースの市内バス持ち込み制限、ノンステップバスの確認方法、主要駅コインロッカー(T-Luggage)活用法を詳しく解説。",
          ZH_TW: "詳解釜山地鐵與市區公車・社區巴士 30 分鐘內免費轉乘規定、24～28 吋大型行李箱搭乘公車限制、低底盤公車查詢方式與地鐵站行李寄物櫃(T-Luggage)指南。",
          ZH_CN: "详解釜山地铁与市区公交・社区巴士 30 分钟内免费换乘规定、24～28 寸大件行李箱乘坐公交限制、低地板公交查询方式与地铁站行李寄存柜(T-Luggage)指南。",
          ES: "Todo sobre el transporte público en Busan: transbordos gratuitos en 30 minutos entre metro y autobús, restricciones de maletas grandes en autobuses, autobuses de piso bajo y consignas.",
          FR: "Tout savoir sur les transports à Busan : correspondances gratuites en 30 minutes entre métro et bus, restrictions pour les grandes valises dans les bus, bus à plancher bas et consignes.",
        });
      } else if (tipsSubPage === 'schedule' || currentTab === 'schedule') {
        pageTitle = pickLang(language, {
          KR: "부산 주요 축제·행사 월별 캘린더 & 무장애 관람 가이드 | 스탭리스 Stepless",
          EN: "Busan Festivals & Events Calendar (Gwangalli Drone Show, Fireworks) | Stepless",
          JA: "釜山祭り・イベント月別カレンダー（広安里ドローンショー・花火大会・映画祭） | Stepless",
          ZH_TW: "釜山慶典活動月曆（廣安里無人機秀・釜山煙火節・國際影展） | Stepless",
          ZH_CN: "釜山庆典活动月历（广安里无人机表演・釜山烟花节・国际电影节） | Stepless",
          ES: "Calendario de Festivales y Eventos de Busan (Show de Drones Gwangalli, Fuegos Artificiales) | Stepless",
          FR: "Calendrier des Festivals et Événements de Busan (Spectacle de Drones Gwangalli, Feux d'Artifice) | Stepless",
        });
        pageDesc = pickLang(language, {
          KR: "광안리 M 드론라이트쇼 상설 공연 시간, 부산항축제, 부산바다축제, 부산국제록페스티벌, 부산국제영화제(BIFF), 부산불꽃축제 등 월별 주요 행사 일정과 지하철 엘리베이터 이동 팁을 제공합니다.",
          EN: "Monthly calendar of Busan festivals including the Saturday Gwangalli M Drone Light Show, Busan International Film Festival (BIFF), Fireworks Festival, and step-free subway exit access.",
          JA: "毎週土曜開催の広安里Mドローンライトショー、釜山国際映画祭(BIFF)、釜山花火大会、海雲台光祭りなど月別イベント日程と地下鉄エレベーター観覧アクセス案内。",
          ZH_TW: "整理每週六廣安里 M 無人機燈光秀、釜山國際影展(BIFF)、釜山煙火節、海雲台燈節等每月慶典日程與地鐵電梯無障礙觀賞動線。",
          ZH_CN: "整理每周六广安里 M 无人机灯光秀、釜山国际电影节(BIFF)、釜山烟花节、海云台灯节等每月庆典日程与地铁直梯无障碍观赏动线。",
          ES: "Calendario mensual de festivales de Busan: espectáculo semanal de drones en Gwangalli, BIFF, Festival de Fuegos Artificiales y accesos sin escalones en metro.",
          FR: "Calendrier mensuel des festivals de Busan : spectacle hebdomadaire de drones à Gwangalli, BIFF, Festival de Feux d’Artifice et accès sans marche en métro.",
        });
      } else if (tipsSubPage === 'exploration' || currentTab === 'exploration') {
        const explorationSubMeta: Record<string, { title: Record<Language, string>; desc: Record<Language, string> }> = {
          luggage: {
            title: {
              KR: "부산 무료 짐 보관소 총정리 (부산역·서면·해운대·광안리) - 부산 탐구생활 | 스탭리스 Stepless",
              EN: "4 Free Luggage Storage Locations in Busan (Busan Station, Seomyeon, Haeundae, Gwangalli) | Stepless",
              JA: "釜山の無料荷物・スーツケース預かり所4選（釜山駅・西面・海雲台・広安里）| Stepless",
              ZH_TW: "釜山 4 大免費行李寄放處總整理（釜山站・西面・海雲台・廣安里）| Stepless",
              ZH_CN: "釜山 4 大免费行李寄存处汇总（釜山站・西面・海云台・广安里）| Stepless",
              ES: "4 Lugares de Consigna de Equipaje Gratuita en Busan (Estación de Busan, Seomyeon, Haeundae, Gwangalli) | Stepless",
              FR: "4 Consignes à Bagages Gratuites à Busan (Gare de Busan, Seomyeon, Haeundae, Gwangalli) | Stepless",
            },
            desc: {
              KR: "부산에서 캐리어와 여행 가방을 무료로 보관할 수 있는 4곳(부산트래블라운지, 롯데백화점 부산본점, 해운대 플랫폼, 광안리 관광안내소) 운영시간과 위치를 안내합니다.",
              EN: "Where to store your suitcases for free in Busan before hotel check-in or after check-out: Busan Travel Lounge, Lotte Department Store Seomyeon, Haeundae Platform, and Gwangalli Tourist Information Center.",
              JA: "ホテルのチェックイン前やチェックアウト後に重いスーツケースを無料で預けられる釜山公式4スポットの営業時間とアクセス。",
              ZH_TW: "整理釜山 4 處免費行李寄放處（釜山旅遊休息室、樂天百貨西面本店、海雲台 Platform、廣安里觀光案內所）地址與無障礙路線。",
              ZH_CN: "整理釜山 4 处免费行李寄存处（釜山旅游休息室、乐天百货西面总店、海云台 Platform、广安里旅游咨询处）地址与无障碍路线。",
              ES: "Dónde guardar tus maletas gratis en Busan antes del check-in o después del check-out cerca de las principales estaciones de metro.",
              FR: "Où déposer gratuitement vos valises à Busan avant le check-in ou après le check-out près des principales stations de métro.",
            },
          },
          rental: {
            title: {
              KR: "보행 약자 & 가족을 위한 부산 유모차·휠체어 무료 대여소 총정리 | 스탭리스 Stepless",
              EN: "Free Stroller & Wheelchair Rental Locations in Busan (Attractions & Museums) | Stepless",
              JA: "釜山のベビーカー・車椅子 無料レンタル場所一覧（観光案内所・博物館・百貨店）| Stepless",
              ZH_TW: "釜山免費租借嬰兒車＆輪椅地點總整理（主要景點・博物館・百貨公司）| Stepless",
              ZH_CN: "釜山免费租借婴儿车＆轮椅地点汇总（主要景点・博物馆・百货公司）| Stepless",
              ES: "Lugares de Alquiler Gratuito de Cochecitos y Sillas de Ruedas en Busan | Stepless",
              FR: "Lieux de Prêt Gratuit de Poussettes et Fauteuils Roulants à Busan | Stepless",
            },
            desc: {
              KR: "광안리 관광안내소, 태종대유원지, 국립해양박물관, 벡스코, 신세계·롯데백화점 등 부산 주요 명소의 유모차·수동휠체어 무료 대여 장소와 이용 방법을 안내합니다.",
              EN: "Directory of free baby stroller and manual wheelchair rental desks across Busan: Gwangalli Tourist Info, National Maritime Museum, Busan National Science Museum, BEXCO, and major department stores.",
              JA: "広安里観光案内所、国立海洋博物館、国立釜山科学館、BEXCO、新世界・ロッテ百貨店などベビーカーや手動車椅子を無料レンタルできる施設一覧。",
              ZH_TW: "整理憑護照或證件即可免費借用嬰兒車與手動輪椅的釜山景點與設施：廣安里觀光案內所、國立海洋博物館、BEXCO、新世界與樂天百貨。",
              ZH_CN: "整理凭护照或证件即可免费借用婴儿车与手动轮椅的釜山景点与设施：广安里旅游咨询处、国立海洋博物馆、BEXCO、新世界与乐天百货。",
              ES: "Directorio de préstamo gratuito de cochecitos de bebé y sillas de ruedas manuales en Busan presentando tu pasaporte.",
              FR: "Répertoire des prêts gratuits de poussettes et fauteuils roulants manuels à Busan sur présentation d’une pièce d’identité.",
            },
          },
          'metro-reentry': {
            title: {
              KR: "부산 지하철 반대편 승강장 실수 시 10분 내 무료 재진입 팁 | 스탭리스 Stepless",
              EN: "Busan Subway 10-Minute Free Re-Entry Rule (Wrong Platform Direction Fix) | Stepless",
              JA: "釜山地下鉄の反対ホーム誤入場「10分以内・無料再入場」制度ガイド | Stepless",
              ZH_TW: "釜山地鐵進錯月台方向免驚！10 分鐘內免費重新進站轉乘規定 | Stepless",
              ZH_CN: "釜山地铁进错站台方向别慌！10 分钟内免费重新进站换乘规定 | Stepless",
              ES: "Regla de Reingreso Gratuito en 10 Minutos del Metro de Busan (Cambio de Andén) | Stepless",
              FR: "Règle de Réentrée Gratuite en 10 Minutes dans le Métro de Busan (Changement de Quai) | Stepless",
            },
            desc: {
              KR: "부산 도시철도 상대식 승강장에서 행선지 방향을 착각해 개찰구를 잘못 통과했을 때 추가 요금 없이 10분 이내 무료로 반대편 개찰구로 재진입하는 제도 안내.",
              EN: "Entered the wrong side platform on the Busan Subway? Learn how to tap out and tap back into the opposite direction gate within 10 minutes at the same station for 0 KRW extra fare.",
              JA: "釜山地下鉄1〜4号線で同じ駅の改札を10分以内にタッチして出入りすれば追加運賃0円で反対側ホームへ入り直せる公式ルールを解説。",
              ZH_TW: "釜山地鐵 1～4 號線提供「同站 10 分鐘內感應出站再進站免扣基本車資」制度，推嬰兒車與輪椅也能安心換邊。",
              ZH_CN: "釜山地铁 1～4 号线提供“同站 10 分钟内刷卡出站再进站免扣基本车费”制度，推婴儿车与轮椅也能安心换边。",
              ES: "Aprende cómo salir y volver a entrar por el torniquete opuesto en menos de 10 minutos en la misma estación del metro de Busan sin tarifa adicional.",
              FR: "Découvrez comment sortir et rentrer sur le quai opposé dans les 10 minutes à la même station du métro de Busan sans payer de supplément.",
            },
          },
          'korean-cheat-codes': {
            title: {
              KR: "5초 만에 배우는 초간단 실전 한국어 & 부산 여행 필수 회화 치트키 | 스탭리스 Stepless",
              EN: "5-Second Survival Korean & Busan Phrases for Accessible Travel | Stepless",
              JA: "5秒で使える！釜山旅行＆バリアフリー移動の必須韓国語フレーズ集 | Stepless",
              ZH_TW: "5 秒即學即用！釜山自由行點餐、問電梯與無障礙求助必備韓語會話卡 | Stepless",
              ZH_CN: "5 秒即学即用！釜山自由行点餐、问电梯与无障碍求助必备韩语会话卡 | Stepless",
              ES: "Frases Esenciales en Coreano en 5 Segundos para Viajar por Busan Sin Barreras | Stepless",
              FR: "Phrases Coréennes Essentielles en 5 Secondes pour Voyager à Busan Sans Marche | Stepless",
            },
            desc: {
              KR: "외국인 여행객이 부산 식당, 전통시장, 지하철역, 택시에서 바로 써먹는 초간단 한국어 발음 가이드와 배리어프리 도움 요청 표현을 정리했습니다.",
              EN: "Practical romanized Korean phrases for international travelers in Busan: asking where the elevator is, checking stroller/wheelchair access at restaurants, ordering non-spicy food, and paying by card.",
              JA: "釜山の食堂や市場、地下鉄駅でそのまま使える簡単韓国語フレーズ集。「エレベーターはどこですか？」など発音付きで紹介。",
              ZH_TW: "專為外國旅客整理的釜山實戰韓語發音指南：「請問電梯在哪裡？」、「嬰兒車／輪椅可以進去嗎？」等必備表達。",
              ZH_CN: "专为外国游客整理的釜山实战韩语发音指南：“请问电梯在哪里？”、“婴儿车／轮椅可以进去吗？”等必备表达。",
              ES: "Frases prácticas en coreano romanizado para viajeros en Busan: preguntar dónde está el ascensor y pedir comida sin picante.",
              FR: "Phrases pratiques en coréen romanisé pour voyager à Busan : demander où se trouve l’ascenseur et commander au restaurant.",
            },
          },
          'bujeon-masan': {
            title: {
              KR: "2027년 부전~마산 복선전철 부분 개통 전망 & 서부산 무장애 철도망 가이드 | 스탭리스 Stepless",
              EN: "Bujeon–Masan Express Rail Outlook & West Busan Step-Free Transfer Guide | Stepless",
              JA: "釜田〜馬山複線電鉄の開通展望＆西釜山（沙上駅・釜田駅）バリアフリー乗換ガイド | Stepless",
              ZH_TW: "釜田～馬山複線電鐵開通展望＆西釜山（釜田站・沙上站）無障礙轉乘指南 | Stepless",
              ZH_CN: "釜田～马山复线电铁开通展望＆西釜山（釜田站・沙上站）无障碍换乘指南 | Stepless",
              ES: "Perspectiva del Tren Bujeon–Masan y Guía de Transbordo Accesible en el Oeste de Busan | Stepless",
              FR: "Ligne Ferroviaire Bujeon–Masan et Guide de Correspondance Sans Marche à l’Ouest de Busan | Stepless",
            },
            desc: {
              KR: "부전역과 사상역(김해국제공항 경전철 환승), 서부산을 잇는 부전~마산 복선전철 개통 소식과 광역전철 무장애 엘리베이터 환승 동선 기대 효과를 분석합니다.",
              EN: "How the upcoming Bujeon–Masan double-track railway connects Gimhae Airport gateway Sasang Station with Bujeon Station and the Donghae Line for faster step-free travel across Busan.",
              JA: "東海線の起点・釜田駅と金海国際空港の玄関口・沙上駅を直結する「釜田〜馬山複線電鉄」の整備状況とバリアフリー移動ガイド。",
              ZH_TW: "解析串聯東海線起點「釜田站」與金海國際機場門戶「沙上站」的釜田～馬山複線電鐵與無障礙轉乘動線。",
              ZH_CN: "解析串联东海线起点“釜田站”与金海国际机场门户“沙上站”的釜田～马山复线电铁与无障碍换乘动线。",
              ES: "Cómo la línea ferroviaria Bujeon–Masan conectará la estación de Sasang (Aeropuerto de Gimhae) con Bujeon y la Línea Donghae.",
              FR: "Comment la ligne ferroviaire Bujeon–Masan reliera Sasang (aéroport de Gimhae) à Bujeon et à la ligne Donghae.",
            },
          },
          'opera-house': {
            title: {
              KR: "부산항 북항 랜드마크 부산오페라하우스 & 친수공원 무장애 산책로 가이드 | 스탭리스 Stepless",
              EN: "Busan North Port Waterfront Park & Opera House Step-Free Pedestrian Deck Guide | Stepless",
              JA: "釜山港北港親水公園＆釜山オペラハウス バリアフリー空中歩行デッキ散歩ガイド | Stepless",
              ZH_TW: "釜山港北港親水公園＆釜山歌劇院：KTX 釜山站直結無障礙空中步道散步指南 | Stepless",
              ZH_CN: "釜山港北港亲水公园＆釜山歌剧院：KTX 釜山站直连无障碍空中步道散步指南 | Stepless",
              ES: "Parque Costero del Puerto Norte de Busan y Ópera de Busan: Paseo Sin Escalones | Stepless",
              FR: "Parc Maritime du Port Nord de Busan et Opéra de Busan : Promenade Sans Marche | Stepless",
            },
            desc: {
              KR: "KTX 부산역 공중보행데크와 직접 연결되는 부산항 북항 재개발지구 친수공원과 향후 개관할 해양 문화 랜드마크 부산오페라하우스의 무장애 보행 동선을 소개합니다.",
              EN: "Walk directly from KTX Busan Station 2F concourse to the North Port Waterfront Park and Busan Opera House site with zero stairs using the elevated pedestrian bridge, moving walkways, and elevators.",
              JA: "KTX釜山駅2階コンコースからエレベーター・動く歩道完備の空中歩行デッキを渡り、階段ゼロで北港親水公園へアクセスする散策コース。",
              ZH_TW: "從 KTX 釜山站 2 樓大廳透過設有大型電梯與電動步道的空中行人天橋，全程零階梯直達釜山港北港親水公園海濱步道。",
              ZH_CN: "从 KTX 釜山站 2 楼大厅通过设有大型电梯与自动人行道的空中步行廊桥，全程零台阶直达釜山港北港亲水公园海滨步道。",
              ES: "Camina directamente desde el 2.º piso de la estación KTX de Busan hasta el Parque Costero del Puerto Norte sin un solo escalón.",
              FR: "Marchez directement depuis le 2e étage de la gare KTX de Busan jusqu’au Parc Maritime du Port Nord sans aucune marche.",
            },
          },
        };

        if (explorationItemId && explorationSubMeta[explorationItemId]) {
          pageTitle = pickLang(language, explorationSubMeta[explorationItemId].title);
          pageDesc = pickLang(language, explorationSubMeta[explorationItemId].desc);
        } else {
          pageTitle = pickLang(language, {
            KR: "부산 탐구생활 로컬 매거진 (무료 짐 보관소·유모차 대여·지하철 꿀팁) | 스탭리스 Stepless",
            EN: "Busan Exploration Local Magazine: Free Luggage Lounges, Stroller Rentals & Subway Hacks | Stepless",
            JA: "釜山探究生活ローカルマガジン：無料荷物預かり所・ベビーカー貸出・地下鉄裏ワザ | Stepless",
            ZH_TW: "釜山探究生活在地誌：4大免費寄放行李處、免費租借嬰兒車輪椅＆地鐵隱藏秘訣 | Stepless",
            ZH_CN: "釜山探究生活在地图志：4大免费行李寄存处、免费租借婴儿车轮椅＆地铁隐藏技巧 | Stepless",
            ES: "Revista Local de Busan: Consignas Gratuitas, Alquiler de Cochecitos y Trucos de Metro | Stepless",
            FR: "Magazine Local de Busan : Consignes Gratuites, Location de Poussettes et Astuces Métro | Stepless",
          });
          pageDesc = pickLang(language, {
            KR: "부산 현지인만 아는 무료 캐리어 보관소 4곳, 유모차·휠체어 무료 대여소, 지하철 반대편 승강장 10분 무료 재진입 팁, 부전~마산 복선전철 및 부산오페라하우스 소식을 전합니다.",
            EN: "In-depth local editor features on Busan: 4 free luggage storage locations, free stroller and wheelchair rental spots, the 10-minute free subway gate re-entry rule, survival Korean phrases, and North Port Opera House boardwalk.",
            JA: "釜山の無料スーツケース預かり所4選、ベビーカー・車椅子の無料レンタル場所、地下鉄の反対ホーム誤入場10分以内無料再入場ルール、北港親水公園など深掘りコラム集。",
            ZH_TW: "深入整理釜山 4 處免費行李寄放服務、主要景點免費嬰兒車與輪椅租借處、地鐵進錯月台 10 分鐘內免費重進閘門規定、實用韓語會話與北港親水公園無障礙步道專題。",
            ZH_CN: "深入整理釜山 4 处免费行李寄存服务、主要景点免费婴儿车与轮椅租借处、地铁进错站台 10 分钟内免费重进闸机规定、实用韩语会话与北港亲水公园无障碍步道专题。",
            ES: "Artículos locales en profundidad sobre Busan: 4 consignas gratuitas de equipaje, préstamo gratuito de sillas de ruedas y cochecitos, reingreso gratuito al metro en 10 minutos y frases útiles en coreano.",
            FR: "Articles locaux approfondis sur Busan : 4 consignes à bagages gratuites, prêt gratuit de fauteuils roulants et poussettes, réentrée gratuite au métro en 10 minutes et phrases coréennes utiles.",
          });
        }
      } else {
        pageTitle = pickLang(language, {
          KR: "부산 테마별 & 일정별 추천 여행 코스 총정리 | Busan Trip Plan & Itineraries | 스탭리스 Stepless",
          EN: "Busan Travel Itineraries Hub: 8 Themes & 1 to 5-Day Trip Plans | Stepless",
          JA: "釜山おすすめモデルコース総まとめ（グルメ・観光・市場・日帰り〜4泊5日）| Stepless",
          ZH_TW: "釜山自由行推薦行程總整理（美食・景點・傳統市場・一日遊至五天四夜）| Stepless",
          ZH_CN: "釜山自由行推荐路线汇总（美食・景点・传统市场・一日游至五天四晚）| Stepless",
          ES: "Itinerarios Recomendados por Busan: Gastronomía, Atracciones y Planes de 1 a 5 Días | Stepless",
          FR: "Itinéraires Recommandés à Busan : Gastronomie, Sites et Circuits de 1 à 5 Jours | Stepless",
        });
        pageDesc = pickLang(language, {
          KR: "식도락(맛집), 체험·박물관, 전통시장, 핵심 명소 및 당일치기·1박2일·2박3일·3박4일·4박5일 부산 추천 여행 코스와 무장애 지하철 연계 가이드를 확인하세요.",
          EN: "Explore all curated Busan travel courses: local food & ocean-view cafes, museums & cultural spaces, traditional markets, top attractions, and 1-day to 5-day step-free Busan itineraries.",
          JA: "釜山のグルメ・海辺カフェ、博物館・文化体験、伝統市場、定番観光スポット、日帰り〜4泊5日のバリアフリーモデルコースを一覧でチェック。",
          ZH_TW: "一覽釜山在地美食海景咖啡、博物館文化體驗、傳統市場、必訪地標與一日遊至五天四夜無障礙推薦行程。",
          ZH_CN: "一览釜山本地美食海景咖啡、博物馆文化体验、传统市场、必游地标与一日游至五天四晚无障碍推荐路线。",
          ES: "Explora todas las rutas recomendadas por Busan: gastronomía, museos, mercados tradicionales, atracciones principales e itinerarios de 1 a 5 días sin escalones.",
          FR: "Explorez tous les parcours recommandés à Busan : gastronomie, musées, marchés traditionnels, sites majeurs et itinéraires de 1 à 5 jours sans marche.",
        });
      }
    } else if (currentTab === 'tourapi') {
      pageTitle = pickLang(language, {
        KR: "부산 무장애 관광지 & 배리어프리 열린관광지 | Accessible Busan Guide | 스탭리스 Stepless",
        EN: "Wheelchair & Stroller Accessible Attractions in Busan | Stepless",
        JA: "釜山バリアフリー観光スポット＆ベビーカー・車椅子おすすめコース | Stepless",
        ZH_TW: "釜山無障礙旅遊景點＆嬰兒車・輪椅推薦路線指南 | Stepless",
        ZH_CN: "釜山无障碍旅游景点＆婴儿车・轮椅推荐路线指南 | Stepless",
        ES: "Turismo Accesible en Busan: Atracciones para Silla de Ruedas y Carritos | Stepless",
        FR: "Tourisme Accessible à Busan : Sites pour Fauteuil Roulant et Poussette | Stepless",
      });
      pageDesc = pickLang(language, {
        KR: "한국관광공사 TourAPI 무장애 열린관광지 데이터와 현장 검증을 결합한 휠체어·유모차·시니어 맞춤 부산 배리어프리 명소 및 추천 코스 가이드.",
        EN: "Explore verified wheelchair-accessible and stroller-friendly attractions in Busan with ramp, elevator, accessible restroom, and mobility rental details from Korea Tourism Organization TourAPI.",
        JA: "韓国観光公社TourAPI公式バリアフリーデータと現地確認を組み合わせた、車椅子・ベビーカー・シニア向け釜山バリアフリー観光スポット案内。",
        ZH_TW: "結合韓國觀光公社 TourAPI 官方無障礙設施資料與實地驗證的釜山輪椅・嬰兒車・長輩友善景點與路線指南。",
        ZH_CN: "结合韩国观光公社 TourAPI 官方无障碍设施数据与实地验证的釜山轮椅・婴儿车・长辈友好景点与路线指南。",
        ES: "Guía de atracciones accesibles para sillas de ruedas y cochecitos en Busan con datos oficiales de rampas, ascensores y baños adaptados de TourAPI.",
        FR: "Guide des sites accessibles aux fauteuils roulants et poussettes à Busan avec données officielles TourAPI sur les rampes, ascenseurs et sanitaires PMR.",
      });
    }

    document.title = pageTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', pageDesc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', pageTitle);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', pageDesc);
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', pageTitle);
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', pageDesc);

    // 3. Synchronize <html lang>, localized <link rel="canonical">, <meta property="og:url">, <meta property="og:locale">, and <link rel="alternate" hreflang="...">
    try {
      const langOpt = LANGUAGE_OPTIONS.find(o => o.code === language) || LANGUAGE_OPTIONS[0];
      document.documentElement.lang = langOpt.htmlLang;

      const localizedCanonicalPath = buildLocalizedPath(cleanRoutePath.split('?')[0], language);
      const fullLocalizedUrl = `https://stepless.kr${localizedCanonicalPath}`;

      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (canonicalEl) canonicalEl.setAttribute('href', fullLocalizedUrl);

      const ogUrlEl = document.querySelector('meta[property="og:url"]');
      if (ogUrlEl) ogUrlEl.setAttribute('content', fullLocalizedUrl);

      const ogLocaleEl = document.querySelector('meta[property="og:locale"]');
      if (ogLocaleEl) ogLocaleEl.setAttribute('content', langOpt.ogLocale);

      // Update or inject hreflang tags for all 7 languages
      const hreflangEntries = getHreflangEntries(cleanRoutePath.split('?')[0]);
      document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(el => el.remove());
      for (const entry of hreflangEntries) {
        const link = document.createElement('link');
        link.setAttribute('rel', 'alternate');
        link.setAttribute('hreflang', entry.hreflang);
        link.setAttribute('href', entry.href);
        document.head.appendChild(link);
      }
    } catch (e) {
      // ignore head manipulation errors
    }
  }, [selectedStationId, currentTab, isHomeLanding, searchViewMode, selectedItineraryCategory, tipsSubPage, activeRegionPage, siteSubPage, language, explorationItemId]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const timer = setTimeout(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 50);

    return () => clearTimeout(timer);
  }, [currentTab, selectedStationId, isHomeLanding, selectedItineraryCategory, tipsSubPage, activeRegionPage, explorationItemId]);

  useEffect(() => {
    localStorage.setItem('busan_traveler_upvotes', JSON.stringify(hasUpvoted));
  }, [hasUpvoted]);

  useEffect(() => {
    localStorage.setItem('busan_traveler_recs', JSON.stringify(recommendations));
  }, [recommendations]);

  // Automatic Translation States using server-side Gemini 3.5 Flash
  const [translatedRecs, setTranslatedRecs] = useState<Record<string, { topic: string; content: string; stationOrExit: string }>>(() => {
    try {
      const saved = localStorage.getItem('busan_traveler_recs_en');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });
  const [translatingIds, setTranslatingIds] = useState<Record<string, boolean>>({});

  const translatedRecsRef = React.useRef(translatedRecs);
  const translatingIdsRef = React.useRef(translatingIds);

  useEffect(() => {
    translatedRecsRef.current = translatedRecs;
    localStorage.setItem('busan_traveler_recs_en', JSON.stringify(translatedRecs));
  }, [translatedRecs]);

  useEffect(() => {
    translatingIdsRef.current = translatingIds;
  }, [translatingIds]);

  const isLocalBackendHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
    window.location.port === '3000';

  useEffect(() => {
    if (language !== 'EN') return;

    // On static production hosting (Cloudflare Pages), resolve synchronously via verified local translator with 0 network requests
    if (!isLocalBackendHost) {
      let changed = false;
      const nextMap = { ...translatedRecsRef.current };
      recommendations.forEach((rec) => {
        if (!nextMap[rec.id]) {
          nextMap[rec.id] = translateRecommendation(rec, 'EN');
          changed = true;
        }
      });
      if (changed) {
        translatedRecsRef.current = nextMap;
        setTranslatedRecs(nextMap);
        try {
          localStorage.setItem('busan_traveler_recs_en', JSON.stringify(nextMap));
        } catch {}
      }
      return;
    }

    // Use a local copy to prevent duplicate network calls in the exact same loop tick
    const currentFetching = { ...translatingIdsRef.current };

    recommendations.forEach((rec) => {
      if (translatedRecsRef.current[rec.id] || currentFetching[rec.id]) return;

      // Mark as fetching immediately in local tracker and ref synchronously
      currentFetching[rec.id] = true;
      translatingIdsRef.current[rec.id] = true;
      setTranslatingIds(prev => ({ ...prev, [rec.id]: true }));

      fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: rec.topic,
          content: rec.content,
          stationOrExit: rec.stationOrExit
        })
      })
      .then(res => {
        if (res.ok) {
          return res.json();
        }
        throw new Error("Translation API failed");
      })
      .then(data => {
        setTranslatedRecs(prev => {
          const updated = {
            ...prev,
            [rec.id]: {
              topic: data.topic,
              content: data.content,
              stationOrExit: data.stationOrExit
            }
          };
          localStorage.setItem('busan_traveler_recs_en', JSON.stringify(updated));
          return updated;
        });
      })
      .catch(err => {
        console.warn("Translation API failed, using local offline fallback for ID:", rec.id, err);
        const fallback = translateRecommendation(rec, 'EN');
        setTranslatedRecs(prev => {
          const updated = {
            ...prev,
            [rec.id]: fallback
          };
          localStorage.setItem('busan_traveler_recs_en', JSON.stringify(updated));
          return updated;
        });
      })
      .finally(() => {
        setTranslatingIds(prev => ({ ...prev, [rec.id]: false }));
        translatingIdsRef.current[rec.id] = false;
      });
    });
  }, [language, recommendations, isLocalBackendHost]);

  const handleManualTranslate = (rec: TravelerRecommendation) => {
    if (translatingIds[rec.id]) return;

    if (!isLocalBackendHost) {
      const fallback = translateRecommendation(rec, 'EN');
      setTranslatedRecs(prev => {
        const updated = { ...prev, [rec.id]: fallback };
        try { localStorage.setItem('busan_traveler_recs_en', JSON.stringify(updated)); } catch {}
        return updated;
      });
      return;
    }

    setTranslatingIds(prev => ({ ...prev, [rec.id]: true }));
    translatingIdsRef.current[rec.id] = true;

    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: rec.topic,
        content: rec.content,
        stationOrExit: rec.stationOrExit
      })
    })
    .then(res => {
      if (res.ok) return res.json();
      throw new Error("Translation failed");
    })
    .then(data => {
      setTranslatedRecs(prev => {
        const updated = {
          ...prev,
          [rec.id]: {
            topic: data.topic,
            content: data.content,
            stationOrExit: data.stationOrExit
          }
        };
        localStorage.setItem('busan_traveler_recs_en', JSON.stringify(updated));
        return updated;
      });
    })
    .catch(err => {
      console.warn("Manual translation API failed, using local offline fallback for ID:", rec.id, err);
      const fallback = translateRecommendation(rec, 'EN');
      setTranslatedRecs(prev => {
        const updated = {
          ...prev,
          [rec.id]: fallback
        };
        localStorage.setItem('busan_traveler_recs_en', JSON.stringify(updated));
        return updated;
      });
    })
    .finally(() => {
      setTranslatingIds(prev => ({ ...prev, [rec.id]: false }));
      translatingIdsRef.current[rec.id] = false;
    });
  };

  const handleAddRecommendation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecAuthor.trim() || !newRecTopic.trim() || !newRecContent.trim()) return;

    const newId = `rec-${Date.now()}`;
    const newRec: TravelerRecommendation = {
      id: newId,
      author: newRecAuthor.trim(),
      topic: newRecTopic.trim(),
      category: newRecCategory,
      stationOrExit: newRecStation.trim() || (language === 'KR' ? '모든 구역' : 'All Area'),
      content: newRecContent.trim(),
      upvotes: 0,
      createdAt: new Date().toISOString()
    };

    // 1. Optimistic UI Updates - renders on screen instantly
    setRecommendations(prev => {
      const updated = [newRec, ...prev];
      localStorage.setItem('busan_traveler_recs', JSON.stringify(updated));
      return updated;
    });
    setMyRecIds(prev => {
      const updated = [...prev, newId];
      localStorage.setItem('busan_my_rec_ids', JSON.stringify(updated));
      return updated;
    });

    // Reset inputs immediately
    setNewRecAuthor('');
    setNewRecTopic('');
    setNewRecCategory('FOOD');
    setNewRecStation('');
    setNewRecContent('');

    if (!isLocalBackendHost) {
      const fallback = translateRecommendation(newRec, 'EN');
      setTranslatedRecs(prev => {
        const updated = { ...prev, [newId]: fallback };
        try { localStorage.setItem('busan_traveler_recs_en', JSON.stringify(updated)); } catch {}
        return updated;
      });
      return;
    }

    // 2. Synchronize with server-side JSON database in the background
    fetch("/api/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newRec)
    })
    .then(res => {
      if (res.ok) return res.json();
      throw new Error("Failed to save recommendation on server");
    })
    .then((syncedRec: TravelerRecommendation) => {
      console.log("Successfully synchronized with server database:", syncedRec);
    })
    .catch(err => {
      console.error("Server sync failed, recommendation remains in local storage:", err);
    });

    // 3. Translate immediately in background so it's cached and ready instantly when switching language!
    setTranslatingIds(prev => ({ ...prev, [newId]: true }));
    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: newRec.topic,
        content: newRec.content,
        stationOrExit: newRec.stationOrExit
      })
    })
    .then(res => {
      if (res.ok) return res.json();
      throw new Error("Translation failed");
    })
    .then(data => {
      setTranslatedRecs(prev => {
        const updated = {
          ...prev,
          [newId]: {
            topic: data.topic,
            content: data.content,
            stationOrExit: data.stationOrExit
          }
        };
        localStorage.setItem('busan_traveler_recs_en', JSON.stringify(updated));
        return updated;
      });
    })
    .catch(err => {
      console.error("Instant translation failed:", err);
    })
    .finally(() => {
      setTranslatingIds(prev => ({ ...prev, [newId]: false }));
    });
  };

  const handleDeleteRecommendation = (id: string) => {
    // Delete from state immediately (Optimistic UI)
    setRecommendations(prev => {
      const updated = prev.filter(rec => rec.id !== id);
      try { localStorage.setItem('busan_traveler_recs', JSON.stringify(updated)); } catch {}
      return updated;
    });
    setMyRecIds(prev => {
      const updated = prev.filter(item => item !== id);
      localStorage.setItem('busan_my_rec_ids', JSON.stringify(updated));
      return updated;
    });
    setDeleteConfId(null);

    if (!isLocalBackendHost) return;

    // Call server to persist deletion
    fetch(`/api/recommendations/${id}`, {
      method: "DELETE"
    })
    .catch(err => {
      console.error("Failed to delete recommendation on server:", err);
    });
  };

  const handleUpvote = (id: string) => {
    const isUpvoting = !hasUpvoted[id];

    // Optimistic UI updates
    setHasUpvoted(prev => {
      const updated = { ...prev, [id]: isUpvoting };
      try { localStorage.setItem('busan_traveler_upvotes', JSON.stringify(updated)); } catch {}
      return updated;
    });
    setRecommendations(prev => {
      const updated = prev.map(rec => rec.id === id ? { ...rec, upvotes: Math.max(0, rec.upvotes + (isUpvoting ? 1 : -1)) } : rec);
      try { localStorage.setItem('busan_traveler_recs', JSON.stringify(updated)); } catch {}
      return updated;
    });

    if (!isLocalBackendHost) return;

    // Persist upvote count on server
    fetch(`/api/recommendations/${id}/upvote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ upvote: isUpvoting })
    })
    .then(res => {
      if (res.ok) return res.json();
      throw new Error("Upvote failed");
    })
    .then((updatedRec: TravelerRecommendation) => {
      // Re-synchronize with exact server count
      setRecommendations(prev => prev.map(rec => rec.id === id ? updatedRec : rec));
    })
    .catch(err => {
      console.error("Failed to update upvote on server:", err);
      // Rollback optimistic state transition
      setHasUpvoted(prev => ({ ...prev, [id]: !isUpvoting }));
      setRecommendations(prev => prev.map(rec => rec.id === id ? { ...rec, upvotes: Math.max(0, rec.upvotes + (isUpvoting ? -1 : 1)) } : rec));
    });
  };

  const toggleLanguage = () => {
    setLanguage(prev => {
      const idx = LANGUAGE_OPTIONS.findIndex(o => o.code === prev);
      const nextIdx = (idx + 1) % LANGUAGE_OPTIONS.length;
      return LANGUAGE_OPTIONS[nextIdx].code;
    });
  };

  const findNearestStepFreeExit = (lat: number, lng: number) => {
    const getDistanceInMeters = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      const ky = 111132;
      const kx = Math.cos(lat1 * Math.PI / 180) * 111319;
      const dx = Math.abs(lon1 - lon2) * kx;
      const dy = Math.abs(lat1 - lat2) * ky;
      return Math.round(Math.sqrt(dx * dx + dy * dy));
    };

    const candidates: { station: Station; exit: ExitInfo; distance: number }[] = [];
    STATIONS.forEach(station => {
      station.exits.forEach(exit => {
        if (exit.hasElevator || exit.isAccessible) {
          const dist = getDistanceInMeters(lat, lng, exit.latitude, exit.longitude);
          candidates.push({ station, exit, distance: dist });
        }
      });
    });

    if (candidates.length > 0) {
      candidates.sort((a, b) => a.distance - b.distance);
      return candidates[0];
    }
    return null;
  };

  const requestNearbyGuide = () => {
    setGeoLoading(true);
    setGeoResult(null);

    const processPosition = (userLat: number, userLng: number, isSimulated: boolean) => {
      const nearest = findNearestStepFreeExit(userLat, userLng);
      if (nearest) {
        setSelectedStationId(nearest.station.id);
        
        const stationName = nearest.station.name;
        const exitNumber = nearest.exit.number;
        const distance = nearest.distance;
        
        setGeoResult({
          stationName,
          exitNumber,
          distance,
          details: '',
          lat: nearest.exit.latitude,
          lng: nearest.exit.longitude
        });

        // Smooth scroll to the Naver Map container
        setTimeout(() => {
          const mapEl = document.getElementById('station-map-container');
          if (mapEl) {
            mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 250);
      }
      setGeoLoading(false);
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setTimeout(() => {
            processPosition(position.coords.latitude, position.coords.longitude, false);
          }, 800);
        },
        () => {
          // Simulation fallback for sandboxed iframe
          setTimeout(() => {
            // Seomyeon street fallback (near Judith Taehwa)
            const simulatedLat = 35.1584;
            const simulatedLng = 129.0595;
            processPosition(simulatedLat, simulatedLng, true);
          }, 800);
        },
        { timeout: 5000, enableHighAccuracy: true }
      );
    } else {
      setTimeout(() => {
        const simulatedLat = 35.1584;
        const simulatedLng = 129.0595;
        processPosition(simulatedLat, simulatedLng, true);
      }, 800);
    }
  };

  const handleAddReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportText.trim()) return;

    setSubmittingReport(true);

    setTimeout(() => {
      const selectedStation = STATIONS.find(s => s.id === reportStation);
      const newReport: FacilityReport = {
        id: `report-${Date.now()}`,
        stationId: reportStation,
        stationName: selectedStation ? selectedStation.name : '부산 지하철역',
        exitNumber: reportExit,
        facilityType: reportFacility,
        reportType: reportIssue,
        details: reportText,
        image: reportImage || undefined,
        status: 'PENDING',
        createdAt: new Date().toISOString()
      };

      setReports(prev => [newReport, ...prev]);
      setReportText('');
      setReportImage(null);
      setSubmittingReport(false);
      setReportSuccess(true);

      // Dismiss success alert automatically
      setTimeout(() => {
        setReportSuccess(false);
      }, 4000);
    }, 600);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReportImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Get active station details based on selection or search
  const activeStation = STATIONS.find(s => s.id === selectedStationId) || STATIONS[0];

  const focusedExitCoords = (geoResult && activeStation.name === geoResult.stationName)
    ? { latitude: geoResult.lat, longitude: geoResult.lng }
    : null;

  // Helper for rendering status markers
  const getExitStatusText = (status: StatusType) => {
    switch(status) {
      case 'OPERATIONAL': 
        return language === 'KR' ? '운행 원활' : 'Normal';
      case 'MAINTENANCE': 
        return language === 'KR' ? '보수 점검' : 'Service';
      case 'BLOCKED': 
        return language === 'KR' ? '계단 진입만' : 'Stairs Only';
    }
  };



  // Filter exits of station by Stroller vs Carrier vs All
  const getFilteredExits = (station: Station) => {
    return station.exits.filter(exit => {
      if (activePathFilter === 'ACCESSIBLE') {
        return exit.hasElevator && exit.isAccessible;
      }
      if (activePathFilter === 'CARRY') {
        return exit.hasElevator || exit.hasEscalator;
      }
      return true;
    });
  };

  const adParams: AdEligibilityParams = {
    currentTab,
    searchViewMode,
    selectedStationId,
    tipsSubPage,
    siteSubPage,
    selectedItineraryCategory,
    explorationItemId,
    showPrivacyModal,
    showTermsModal,
    submittingReport,
    reportSuccess,
    geoLoading,
    isAdminMode,
    searchQuery
  };

  const handleMainTabSelect = (tab: string) => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const validTabs = ['home', 'search', 'transit', 'courses', 'schedule', 'exploration', 'about', 'tourapi', 'tips'];
    const targetTab = validTabs.includes(tab) ? tab : 'home';
    setCurrentTab(targetTab);

    if (targetTab === 'home') {
      setIsHomeLanding(true);
      setSelectedStationId('seomyeon');
      setExpandedExitNum(null);
    } else if (targetTab === 'search') {
      setIsHomeLanding(false);
      setSearchViewMode('INDEX');
      setExpandedExitNum(null);
      setSearchQuery('');
    } else {
      setIsHomeLanding(false);
    }

    if (targetTab === 'transit') {
      setSelectedItineraryCategory(null);
      setTipsSubPage('transit');
      setActiveRegionPage(null);
      setBarrierFreePlaceId(null);
      setBarrierFreeCourseId(null);
      navigateToSpa('/tips/transit', { tab: 'transit', subPage: 'transit' });
    } else if (targetTab === 'courses') {
      setSelectedItineraryCategory(null);
      setTipsSubPage('courses');
      setActiveRegionPage(null);
      setBarrierFreePlaceId(null);
      setBarrierFreeCourseId(null);
      navigateToSpa('/tips/courses', { tab: 'courses', subPage: 'courses', category: null });
    } else if (targetTab === 'schedule') {
      setSelectedItineraryCategory(null);
      setTipsSubPage('schedule');
      setActiveRegionPage(null);
      setBarrierFreePlaceId(null);
      setBarrierFreeCourseId(null);
      navigateToSpa('/schedule', { tab: 'schedule', subPage: 'schedule' });
    } else if (targetTab === 'exploration') {
      setSelectedItineraryCategory(null);
      setTipsSubPage('exploration');
      setExplorationItemId(null);
      setActiveRegionPage(null);
      setBarrierFreePlaceId(null);
      setBarrierFreeCourseId(null);
      navigateToSpa('/tips/exploration', { tab: 'exploration', subPage: 'exploration' });
    } else if (targetTab === 'tips') {
      setSelectedItineraryCategory(null);
      setTipsSubPage('courses');
      setActiveRegionPage(null);
      setBarrierFreePlaceId(null);
      setBarrierFreeCourseId(null);
    } else if (targetTab === 'about') {
      setSiteSubPage('about');
      navigateToSpa('/about', { tab: 'about' });
    } else if (targetTab === 'tourapi') {
      setSelectedItineraryCategory('BARRIER_FREE');
      setBarrierFreePlaceId(null);
      setBarrierFreeCourseId(null);
      navigateToSpa('/barrier-free');
    } else {
      setBarrierFreePlaceId(null);
      setBarrierFreeCourseId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBF9] text-[#11161B] font-sans antialiased flex flex-col">
      <div>
        {/* Toast Notification Banner */}
        {toastMessage && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[9999] bg-[#11161B] text-white border border-slate-700/80 px-5 py-3 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-3 animate-fade-in transition-all">
            <span className="text-xl shrink-0">🛠️</span>
            <span className="text-xs sm:text-sm font-semibold tracking-tight">{toastMessage}</span>
          </div>
        )}

        {/* Navigation Header */}
        <Header 
          currentTab={currentTab} 
          tipsSubPage={tipsSubPage}
          setCurrentTab={(tab) => handleMainTabSelect(tab)} 
          language={language} 
          toggleLanguage={toggleLanguage} 
          onSelectLanguage={(lang) => setLanguage(lang)} 
          onToggleAdminMode={toggleAdminMode}
          isAdminMode={isAdminMode}
        />

        {/* Core Main Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-0 sm:pt-6 sm:pb-0 animate-fade-in">
          
          {/* Tab 1: HOME LANDING VIEW */}
          {currentTab === 'home' && (
            <div className="space-y-4">
              {/* Feature Hero banner removed as requested */}
              {isHomeLanding && (
                <>
                  {/* Dynamic Geolocation Finder Outcome Panel */}
                  {geoResult && (
                    <div className="bg-sky-50 border border-sky-100 p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-left shadow-sm animate-fade-in" id="geo-result-container">
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-sky-200/50 text-[#F06A00] rounded-2xl shrink-0 mt-1">
                          <MapPin className="w-6 h-6 fill-sky-200" />
                        </div>
                        <div>
                          <h4 className="text-xl font-extrabold font-heading text-slate-800">
                            {getExitDisplayName(geoResult.stationName, geoResult.exitNumber, language)}
                          </h4>
                          <p className="text-sm font-bold text-[#F06A00] mt-1">
                            {language === 'KR' 
                              ? `현재 위치에서 도보 약 ${geoResult.distance}m` 
                              : `Approx. ${geoResult.distance}m Away on Foot`}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center md:self-center self-end mt-2 md:mt-0">
                        <button
                          onClick={() => window.open(`https://map.naver.com/v5/search/${geoResult.stationName} ${geoResult.exitNumber}`)}
                          className="text-xs font-bold text-[#F06A00] bg-orange-50 hover:bg-orange-100/80 border border-orange-200/40 px-5 py-3 rounded-xl transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                        >
                          {language === 'KR' ? '네이버 지도 도보 길안내 시작' : 'Launch Naver Map Guide'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Home Overview Section */}
                  <HomeOverviewSection 
                    language={language}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    onSelectStation={(stId) => {
                      setSelectedStationId(stId);
                      setSearchViewMode('DETAIL');
                      setCurrentTab('search');
                      setIsHomeLanding(false);
                      navigateToSpa(`/station/${stId}`, { tab: 'search', stationId: stId });
                      try {
                        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                      } catch (e) {
                        window.scrollTo(0, 0);
                      }
                    }}
                    onNavigateToSearch={(q) => {
                      const queryToUse = q !== undefined ? q : searchQuery;
                      if (q !== undefined) {
                        setSearchQuery(q);
                      }
                      if (queryToUse && queryToUse.trim().length > 0) {
                        const matches = searchStations(queryToUse, STATIONS);
                        if (matches.length > 0) {
                          setSelectedStationId(matches[0].station.id);
                          setSearchViewMode('DETAIL');
                          if (matches[0].matchedExit) {
                            setExpandedExitNum(matches[0].matchedExit);
                          }
                        }
                      }
                      setCurrentTab('search');
                      setIsHomeLanding(false);
                      setTimeout(() => {
                        const targetEl = document.getElementById('search-station-detail-top') || document.getElementById('search-tab-map-container');
                        if (targetEl) {
                          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        } else {
                          window.scrollTo(0, 0);
                        }
                      }, 100);
                    }}
                    onNavigateToReport={() => {
                      setCurrentTab('about');
                      navigateToSpa('/about', { tab: 'about' });
                    }}
                    onNavigateToAbout={() => {
                      setCurrentTab('about');
                      setSiteSubPage('about');
                      navigateToSpa('/about', { tab: 'about' });
                      window.scrollTo(0, 0);
                    }}
                    onNavigateToNearby={() => {
                      requestNearbyGuide();
                    }}
                    onNavigateToItinerary={(category) => {
                      if (category) {
                        setSelectedItineraryCategory(category);
                      }
                      setCurrentTab('courses');
                      setTipsSubPage('courses');
                      const catSlug = category ? categoryToUrlSlug(category) : '';
                      navigateToSpa(catSlug ? `/tips/courses/${catSlug}` : '/tips/courses', { tab: 'courses', subPage: 'courses', category: category || null });
                      try {
                        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                      } catch (e) {
                        window.scrollTo(0, 0);
                      }
                    }}
                    onNavigateToGuide={(subPage) => {
                      setIsHomeLanding(false);
                      if (subPage === 'barrier-free') {
                        setCurrentTab('tourapi');
                        setSelectedItineraryCategory('BARRIER_FREE');
                        navigateToSpa('/barrier-free', { tab: 'tourapi' });
                      } else if (subPage === 'schedule') {
                        setCurrentTab('schedule');
                        setTipsSubPage('schedule');
                        navigateToSpa('/schedule', { tab: 'schedule', subPage: 'schedule' });
                      } else if (subPage === 'exploration') {
                        setCurrentTab('exploration');
                        setTipsSubPage('exploration');
                        navigateToSpa('/tips/exploration', { tab: 'exploration', subPage: 'exploration' });
                      } else {
                        setCurrentTab('transit');
                        setTipsSubPage(subPage);
                        navigateToSpa(`/tips/${subPage}`, { tab: 'transit', subPage });
                      }
                      window.scrollTo(0, 0);
                    }}
                  />
                </>
              )}

            </div>
          )}

          {/* Tab 2: SEARCH / BENTO GRID VIEW */}
          {(visitedTabs['search'] || currentTab === 'search') && (
            <div className={currentTab === 'search' ? 'space-y-8 text-left' : 'hidden'}>
              {searchViewMode === 'INDEX' ? (
                /* === 전용 서치 허브 페이지 (검색창 + 원하는 지하철역 선택 박스만 노출) === */
                <div className="space-y-8 animate-fadeIn">
                  {/* Search Header */}
                  <div>
                    <h1 className="text-2xl font-extrabold font-heading text-slate-800">
                      {pickLang(language, {
                        KR: '부산 지하철역 출구 정보 둘러보기',
                        EN: 'Subway Exit Information Index',
                        JA: '釜山地下鉄 駅・出口バリアフリー案内',
                        ZH_TW: '釜山地鐵站出口無障礙資訊總覽',
                        ZH_CN: '釜山地铁站出口无障碍信息总览',
                        ES: 'Índice de Salidas Accesibles del Metro de Busan',
                        FR: 'Index des Sorties Accessibles du Métro de Busan',
                      })}
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                      {pickLang(language, {
                        KR: '부산 핵심 주요 22개 역의 엘리베이터·에스컬레이터 출구 번호와 무장애 동선을 한눈에 비교하고 탐색해보세요.',
                        EN: 'Compare elevator and escalator exit numbers and step-free pathways across 22 major Busan subway stations.',
                        JA: '釜山の主要22駅のエレベーター・エスカレーター・段差なし出口情報をひと目で比較・検索できます。',
                        ZH_TW: '一目了然比較並搜尋釜山 22 個主要地鐵站的電梯、電扶梯與無階梯出口資訊。',
                        ZH_CN: '一目了然比较并搜索釜山 22 个主要地铁站的直梯、扶梯与无台阶出口信息。',
                        ES: 'Compara las salidas con ascensor, escaleras mecánicas y rutas sin escalones en las 22 principales estaciones del metro de Busan.',
                        FR: 'Comparez les sorties avec ascenseur, escalators et parcours sans marche dans les 22 principales stations du métro de Busan.',
                      })}
                    </p>

                    {/* Search Bar Input */}
                    <div className="mt-6 max-w-xl">
                      <StationSearchBar
                        language={language}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        onSelectStation={(stId, matchedExit) => {
                          setSelectedStationId(stId);
                          if (matchedExit) {
                            setExpandedExitNum(matchedExit);
                          } else {
                            setExpandedExitNum(null);
                          }
                          setSearchViewMode('DETAIL');
                          setCurrentTab('search');
                          setIsHomeLanding(false);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        onNavigateToSearch={(q) => {
                          if (q !== undefined) {
                            setSearchQuery(q);
                          }
                          const queryToUse = q !== undefined ? q : searchQuery;
                          if (queryToUse && queryToUse.trim().length > 0) {
                            const matches = searchStations(queryToUse, STATIONS);
                            if (matches.length > 0) {
                              setSelectedStationId(matches[0].station.id);
                              if (matches[0].matchedExit) {
                                setExpandedExitNum(matches[0].matchedExit);
                              }
                              setSearchViewMode('DETAIL');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          }
                          setCurrentTab('search');
                          setIsHomeLanding(false);
                        }}
                      />
                    </div>
                  </div>

                  {/* 원하는 지하철역 선택 박스 */}
                  <div id="search-selected-station-details" className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shrink-0"></span>
                      <span className="text-base leading-none">📍</span>
                      <h3 className="text-base sm:text-lg font-bold font-heading text-slate-800">
                        {pickLang(language, {
                          KR: '원하는 지하철역 선택',
                          EN: 'Select Subway Station',
                          JA: '地下鉄駅を選択',
                          ZH_TW: '選擇地鐵站',
                          ZH_CN: '选择地铁站',
                          ES: 'Seleccionar estación de metro',
                          FR: 'Sélectionner une station de métro',
                        })}
                      </h3>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-5 gap-1.5 sm:gap-3">
                      {STATIONS.map((st) => {
                        const lineStr = st.lines.map(l => formatLineLabelI18n(l, language)).join('·');
                        const translatedName = getTranslatedStationName(st.name, language);
                        const mobileTitleClass =
                          translatedName.length > 13
                            ? 'text-[10px] sm:text-base leading-tight'
                            : translatedName.length > 8
                            ? 'text-[11px] sm:text-base leading-tight'
                            : 'text-xs sm:text-base leading-snug';
                        return (
                          <a
                            key={st.id}
                            href={buildLocalizedPath(`/station/${st.id}`, language)}
                            onClick={(e) => {
                              e.preventDefault();
                              setSelectedStationId(st.id);
                              setExpandedExitNum(null);
                              setSearchViewMode('DETAIL');
                              navigateToSpa(`/station/${st.id}`, { tab: 'search', stationId: st.id });
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="px-1.5 py-2 sm:p-3 rounded-xl sm:rounded-2xl border text-center transition-all cursor-pointer flex flex-col justify-center items-center gap-0.5 active:scale-95 bg-white border-slate-300 hover:border-[#8EA85E] hover:bg-slate-50 text-slate-800 shadow-2xs hover:shadow-xs group min-w-0 no-underline"
                          >
                            <span className={`font-bold ${mobileTitleClass} font-heading text-slate-800 group-hover:text-[#8EA85E] transition-colors break-keep w-full`}>
                              {translatedName}
                            </span>
                            <div className="text-[10px] sm:text-xs font-semibold inline-flex items-center justify-center flex-wrap gap-0.5 leading-tight">
                              {lineStr.split('·').map((part, idx) => {
                                let colorClass = 'text-blue-600 font-bold';
                                if (part.includes('1')) {
                                  colorClass = 'text-orange-600 font-bold';
                                } else if (part.includes('2')) {
                                  colorClass = 'text-emerald-600 font-bold';
                                } else if (part.includes('3')) {
                                  colorClass = 'text-amber-700 font-bold';
                                } else if (part.includes('동해')) {
                                  colorClass = 'text-sky-600 font-bold';
                                } else if (part.includes('김해')) {
                                  colorClass = 'text-purple-600 font-bold';
                                }

                                return (
                                  <React.Fragment key={idx}>
                                    {idx > 0 && (
                                      <span className="text-slate-300 font-normal">·</span>
                                    )}
                                    <span className={colorClass}>{part}</span>
                                  </React.Fragment>
                                );
                              })}
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </div>

                  {/* 부산 주요 46개 지하철역 무장애 출구 & 엘리베이터 요약 디렉토리 (정적 HTML과 동일한 본문 노출) */}
                  <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold font-heading text-slate-800">
                        {pickLang(language, {
                          KR: `부산 주요 ${STATIONS.length}개 지하철역 엘리베이터 & 무장애 출구 일람`,
                          EN: `Busan ${STATIONS.length} Major Subway Stations Elevator & Step-Free Exit Directory`,
                          JA: `釜山地下鉄 主要${STATIONS.length}駅 エレベーター＆バリアフリー出口一覧`,
                          ZH_TW: `釜山地鐵 主要 ${STATIONS.length} 站 電梯與無障礙出口總覽表`,
                          ZH_CN: `釜山地铁 主要 ${STATIONS.length} 站 电梯与无障碍出口总览表`,
                          ES: `Directorio de Ascensores y Salidas Accesibles (${STATIONS.length} Estaciones de Busan)`,
                          FR: `Répertoire des Ascenseurs et Sorties Accessibles (${STATIONS.length} Stations de Busan)`,
                        })}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1 aeo-direct-answer">
                        {pickLang(language, {
                          KR: '각 지하철역의 지상 직결 엘리베이터 추천 출구 번호와 승강장-대합실 무장애 이동 동선 요약입니다. 역 이름을 누르면 상세 지도와 출구별 사진·타임라인을 확인할 수 있습니다.',
                          EN: 'Summary of street-level elevator exit numbers and platform-to-concourse step-free transfer routes for each station. Select any station name for detailed maps and exit timelines.',
                          JA: '各駅の地上直結エレベーター推奨出口番号とホーム〜改札間のバリアフリー移動ルート一覧です。駅名をタップすると詳細マップと出口別案内を確認できます。',
                          ZH_TW: '彙整各站地面直達電梯推薦出口編號與月台至大廳無障礙轉乘動線。點擊站名即可查看詳細出口地圖與動線時間軸。',
                          ZH_CN: '汇总各站地面直达直梯推荐出口编号与站台至站厅无障碍换乘路线。点击站名即可查看详细出口地图与路线时间轴。',
                          ES: 'Resumen de salidas recomendadas con ascensor a nivel de calle y rutas sin escalones por estación. Haz clic en cualquier estación para ver el mapa detallado.',
                          FR: 'Résumé des sorties recommandées avec ascenseur et des itinéraires sans marche par station. Cliquez sur une station pour afficher le plan détaillé.',
                        })}
                      </p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-y border-slate-200 text-slate-700 font-bold">
                            <th className="py-2.5 px-3 whitespace-nowrap">
                              {pickLang(language, { KR: '지하철역', EN: 'Station', JA: '駅名', ZH_TW: '車站', ZH_CN: '车站', ES: 'Estación', FR: 'Station' })}
                            </th>
                            <th className="py-2.5 px-3 whitespace-nowrap">
                              {pickLang(language, { KR: '노선', EN: 'Lines', JA: '路線', ZH_TW: '路線', ZH_CN: '线路', ES: 'Líneas', FR: 'Lignes' })}
                            </th>
                            <th className="py-2.5 px-3">
                              {pickLang(language, { KR: '추천 엘리베이터/에스컬레이터 출구', EN: 'Recommended Elevator / Escalator Exits', JA: '推奨エレベーター／エスカレーター出口', ZH_TW: '推薦電梯／電扶梯出口', ZH_CN: '推荐直梯／扶梯出口', ES: 'Salidas con Ascensor / Escalera', FR: 'Sorties Ascenseur / Escalator' })}
                            </th>
                            <th className="py-2.5 px-3 hidden md:table-cell">
                              {pickLang(language, { KR: '엘리베이터 상세 위치 및 이동 팁', EN: 'Elevator Location & Step-Free Note', JA: 'エレベーター位置＆移動のポイント', ZH_TW: '電梯位置與無障礙動線說明', ZH_CN: '电梯位置与无障碍路线说明', ES: 'Ubicación del Ascensor', FR: 'Emplacement de l’Ascenseur' })}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {STATIONS.map((st) => {
                            const stName = getLocalizedStationTitle(st, language, true);
                            const lineLabel = st.lines.map(l => formatLineLabelI18n(l, language)).join(' · ');
                            const recExitText = language === 'KR' ? st.recommendedExits : (st.recommendedExitsEn || st.recommendedExits);
                            const elevLocText = language === 'KR' ? st.elevatorLocationDesc : (st.elevatorLocationDescEn || st.elevatorLocationDesc);
                            return (
                              <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="py-2.5 px-3 font-bold whitespace-nowrap">
                                  <a
                                    href={buildLocalizedPath(`/station/${st.id}`, language)}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      setSelectedStationId(st.id);
                                      setExpandedExitNum(null);
                                      setSearchViewMode('DETAIL');
                                      navigateToSpa(`/station/${st.id}`, { tab: 'search', stationId: st.id });
                                      window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="text-[#5B7332] hover:underline"
                                  >
                                    {stName}
                                  </a>
                                </td>
                                <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">{lineLabel}</td>
                                <td className="py-2.5 px-3 text-slate-700 font-medium">{recExitText}</td>
                                <td className="py-2.5 px-3 text-slate-500 hidden md:table-cell">{elevLocText}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>
              ) : (
                /* === 지하철역 개별 상세 페이지 (DETAIL) === */
                <div className="space-y-8 animate-fadeIn">
                  {/* 상단 뒤로가기 바 & 빠른 역 검색 */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchViewMode('INDEX');
                        navigateToSpa('/search', { tab: 'search' });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:text-emerald-700 hover:border-emerald-300 font-bold text-sm shadow-2xs transition-all cursor-pointer group w-fit active:scale-95"
                    >
                      <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:-translate-x-1 transition-transform" />
                      <span>{pickLang(language, { KR: '다른 지하철역 검색하기 (목록)', EN: 'Back to Station Search', JA: '他の地下鉄駅を検索（一覧へ）', ZH_TW: '搜尋其他地鐵站（返回列表）', ZH_CN: '搜索其他地铁站（返回列表）', ES: 'Volver al listado de estaciones', FR: 'Retour à la liste des stations' })}</span>
                    </button>

                    <div className="w-full sm:w-72">
                      <StationSearchBar
                        language={language}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        placeholder={pickLang(language, { KR: '다른 역/출구 빠른 검색...', EN: 'Search station/exit...', JA: '他の駅・出口を検索...', ZH_TW: '快速搜尋其他車站／出口...', ZH_CN: '快速搜索其他车站／出口...', ES: 'Buscar estación o salida...', FR: 'Rechercher station ou sortie...' })}
                        onSelectStation={(stId, matchedExit) => {
                          setSelectedStationId(stId);
                          if (matchedExit) {
                            setExpandedExitNum(matchedExit);
                          } else {
                            setExpandedExitNum(null);
                          }
                          setSearchViewMode('DETAIL');
                          navigateToSpa(`/station/${stId}`, { tab: 'search', stationId: stId });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        onNavigateToSearch={(q) => {
                          if (q !== undefined) {
                            setSearchQuery(q);
                          }
                          const queryToUse = q !== undefined ? q : searchQuery;
                          if (queryToUse && queryToUse.trim().length > 0) {
                            const matches = searchStations(queryToUse, STATIONS);
                            if (matches.length > 0) {
                              setSelectedStationId(matches[0].station.id);
                              if (matches[0].matchedExit) {
                                setExpandedExitNum(matches[0].matchedExit);
                              }
                            }
                          }
                        }}
                      />
                    </div>
                  </div>

                  {/* Station Map directly below back button */}
                  <div id="search-station-detail-top" className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <Suspense fallback={<div className="h-64 sm:h-96 flex items-center justify-center bg-slate-50 text-slate-400 font-bold text-sm">지도를 불러오는 중...</div>}>
                      <SubwayStationMap station={activeStation} language={language} focusedExitCoords={focusedExitCoords} isAdminMode={isAdminMode} />
                    </Suspense>
                  </div>

                  {/* 📋 Station Barrier-Free Movement Summary Table & Step-by-Step Info */}
                  <Suspense fallback={<div className="h-40 flex items-center justify-center bg-slate-50 rounded-3xl text-slate-400 font-bold text-sm">출구 및 편의시설 정보를 불러오는 중...</div>}>
                    <StationBarrierFreeCard station={activeStation} language={language} />
                  </Suspense>

              {/* Station Selection Banner (페이지 가장 아랫쪽으로 배치) */}
              <div id="search-selected-station-details" className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shrink-0"></span>
                  <span className="text-base leading-none">📍</span>
                  <h3 className="text-base sm:text-lg font-bold font-heading text-slate-800">
                    {pickLang(language, {
                      KR: '원하는 지하철역 선택',
                      EN: 'Select Subway Station',
                      JA: '地下鉄駅を選択',
                      ZH_TW: '選擇地鐵站',
                      ZH_CN: '选择地铁站'
                    })}
                  </h3>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-5 gap-1.5 sm:gap-3">
                  {STATIONS.map((st) => {
                    const lineStr = st.lines.map(l => formatLineLabelI18n(l, language)).join('·');
                    const isSelected = selectedStationId === st.id;
                    const translatedName = getTranslatedStationName(st.name, language);
                    const mobileTitleClass =
                      translatedName.length > 13
                        ? 'text-[10px] sm:text-base leading-tight'
                        : translatedName.length > 8
                        ? 'text-[11px] sm:text-base leading-tight'
                        : 'text-xs sm:text-base leading-snug';
                    return (
                      <a
                        key={st.id}
                        href={buildLocalizedPath(`/station/${st.id}`, language)}
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedStationId(st.id);
                          setExpandedExitNum(null);
                          navigateToSpa(`/station/${st.id}`, { tab: 'search', stationId: st.id });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`px-1.5 py-2 sm:p-3 rounded-xl sm:rounded-2xl border text-center transition-all cursor-pointer flex flex-col justify-center items-center gap-0.5 active:scale-95 min-w-0 no-underline ${
                          isSelected
                            ? 'bg-[#8EA85E] border-[#8EA85E] text-white shadow-sm ring-2 ring-[#8EA85E]/20'
                            : 'bg-white border-slate-300 hover:border-[#8EA85E] hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <span className={`font-bold ${mobileTitleClass} font-heading break-keep w-full ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                          {translatedName}
                        </span>
                        <div className="text-[10px] sm:text-xs font-semibold inline-flex items-center justify-center flex-wrap gap-0.5 leading-tight">
                          {lineStr.split('·').map((part, idx) => {
                            let colorClass = isSelected ? 'text-white/90 font-bold' : 'text-blue-600 font-bold';
                            if (part.includes('1')) {
                              colorClass = isSelected ? 'text-amber-200 font-bold' : 'text-orange-600 font-bold';
                            } else if (part.includes('2')) {
                              colorClass = isSelected ? 'text-emerald-100 font-bold' : 'text-emerald-600 font-bold';
                            } else if (part.includes('3')) {
                              colorClass = isSelected ? 'text-amber-100 font-bold' : 'text-amber-700 font-bold';
                            } else if (part.includes('동해')) {
                              colorClass = isSelected ? 'text-sky-100 font-bold' : 'text-sky-600 font-bold';
                            } else if (part.includes('김해')) {
                              colorClass = isSelected ? 'text-purple-100 font-bold' : 'text-purple-600 font-bold';
                            }

                            return (
                              <React.Fragment key={idx}>
                                {idx > 0 && (
                                  <span className={isSelected ? 'text-white/60 font-normal' : 'text-slate-300 font-normal'}>·</span>
                                )}
                                <span className={colorClass}>{part}</span>
                              </React.Fragment>
                            );
                          })}
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

          {/* Tab 3 & 4: TRAVEL TIPS & BUSAN MAJOR SCHEDULE VIEW & BARRIER FREE */}
          {(visitedTabs['tips'] || visitedTabs['schedule'] || visitedTabs['tourapi'] || visitedTabs['transit'] || visitedTabs['courses'] || visitedTabs['exploration'] || ['tips', 'schedule', 'tourapi', 'transit', 'courses', 'exploration'].includes(currentTab)) && (
            <div className={['tips', 'schedule', 'tourapi', 'transit', 'courses', 'exploration'].includes(currentTab) ? ((currentTab === 'tips' && tipsSubPage === 'index') || currentTab === 'schedule' ? 'space-y-1 sm:space-y-2' : 'space-y-6') : 'hidden'}>
              <Suspense fallback={<TabLoadingFallback text={language === 'KR' ? "여행 루트 및 추천 코스를 불러오는 중..." : "Loading travel routes and courses..."} />}>
                <BusanItinerariesView 
                  language={language}
                  initialCategory={currentTab === 'tourapi' ? 'BARRIER_FREE' : (selectedItineraryCategory as any)}
                  initialBarrierFreeCourseId={barrierFreeCourseId}
                  initialBarrierFreePlaceId={barrierFreePlaceId}
                  onBack={() => {
                    setSelectedItineraryCategory(null);
                    setBarrierFreeCourseId(null);
                    setBarrierFreePlaceId(null);
                    setExplorationItemId(null);
                    setTipsSubPage('index');
                    if (currentTab === 'schedule' || currentTab === 'tourapi' || currentTab === 'transit' || currentTab === 'exploration') {
                      setCurrentTab('courses');
                    }
                    navigateToSpa('/tips', { tab: 'tips', subPage: 'index', category: null });
                  }}
                  onSelectCategory={(category) => {
                    setSelectedItineraryCategory(category);
                    setBarrierFreeCourseId(null);
                    setBarrierFreePlaceId(null);
                    if (category === 'BARRIER_FREE') {
                      setCurrentTab('tourapi');
                      navigateToSpa('/barrier-free', { tab: 'tourapi' });
                    } else if (category) {
                      const catSlug = categoryToUrlSlug(category);
                      navigateToSpa(`/tips/courses/${catSlug}`, { tab: 'tips', subPage: 'courses', category });
                    } else {
                      if (tipsSubPage === 'courses') {
                        navigateToSpa('/tips/courses', { tab: 'tips', subPage: 'courses', category: null });
                      } else {
                        navigateToSpa('/tips', { tab: 'tips', subPage: 'index', category: null });
                      }
                    }
                  }}
                  onOpenBarrierFreeDetail={(placeId) => {
                    setBarrierFreePlaceId(placeId);
                    setBarrierFreeCourseId(null);
                    setCurrentTab('tourapi');
                    setSelectedItineraryCategory('BARRIER_FREE');
                    const targetUrl = `/barrier-free/detail?id=${encodeURIComponent(placeId)}`;
                    navigateToSpa(targetUrl, { tab: 'tourapi', placeId });
                  }}
                  onBackToBarrierFreeList={() => {
                    setBarrierFreePlaceId(null);
                    setBarrierFreeCourseId(null);
                    setCurrentTab('tourapi');
                    setSelectedItineraryCategory('BARRIER_FREE');
                    navigateToSpa('/barrier-free', { tab: 'tourapi' });
                  }}
                  tipsSubPage={
                    currentTab === 'schedule' ? 'schedule' :
                    currentTab === 'transit' ? (['transit', 'child-free', 'bus-qr', 'taxi', 'transfer'].includes(tipsSubPage) ? tipsSubPage : 'transit') :
                    currentTab === 'courses' ? 'courses' :
                    currentTab === 'exploration' ? 'exploration' :
                    tipsSubPage
                  }
                  initialExplorationItemId={explorationItemId}
                  onSelectExplorationItem={setExplorationItemId}
                  setTipsSubPage={(page) => {
                    if (page === 'schedule') {
                      setCurrentTab('schedule');
                    } else if (currentTab === 'schedule') {
                      setCurrentTab('tips');
                    }
                    if (page === 'index' || page === 'courses') {
                      setSelectedItineraryCategory(null);
                      setBarrierFreeCourseId(null);
                      setBarrierFreePlaceId(null);
                      if (currentTab === 'tourapi') {
                        setCurrentTab('tips');
                      }
                    }
                    setTipsSubPage(page);
                    if (page === 'index') {
                      navigateToSpa('/tips', { tab: 'tips', subPage: 'index', category: null });
                    } else if (page === 'courses') {
                      navigateToSpa('/tips/courses', { tab: 'tips', subPage: 'courses', category: null });
                    } else if (page === 'transit') {
                      navigateToSpa('/tips/transit', { tab: 'tips', subPage: 'transit' });
                    } else if (page === 'schedule') {
                      navigateToSpa('/schedule', { tab: 'schedule', subPage: 'schedule' });
                    } else if (page === 'child-free') {
                      navigateToSpa('/tips/child-free', { tab: 'tips', subPage: 'child-free' });
                    } else if (page === 'bus-qr') {
                      navigateToSpa('/tips/bus-qr', { tab: 'tips', subPage: 'bus-qr' });
                    } else if (page === 'taxi') {
                      navigateToSpa('/tips/taxi', { tab: 'tips', subPage: 'taxi' });
                    } else if (page === 'exploration') {
                      setExplorationItemId(null);
                      navigateToSpa('/tips/exploration', { tab: 'tips', subPage: 'exploration' });
                    }
                  }}
                  activeRegionPage={activeRegionPage}
                  setActiveRegionPage={setActiveRegionPage}
                  onSelectStation={(stationId, exitNum) => {
                    setSelectedStationId(stationId);
                    if (exitNum) {
                      setExpandedExitNum(exitNum);
                    }
                    setSearchViewMode('DETAIL');
                    setCurrentTab('search');
                    setIsHomeLanding(false);
                    setTimeout(() => {
                      const targetEl = document.getElementById('search-station-detail-top') || document.getElementById('search-tab-map-container');
                      if (targetEl) {
                        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      } else {
                        window.scrollTo(0, 0);
                      }
                    }, 100);
                  }}
                />
                {/* 🎟️ Busan Travel Pass & Hands-Free Luggage Delivery Quick Booking */}
                {currentTab !== 'schedule' &&
                  currentTab !== 'exploration' &&
                  tipsSubPage !== 'schedule' &&
                  tipsSubPage !== 'exploration' &&
                  selectedItineraryCategory !== 'MY_ROUTE' &&
                  !(
                    (currentTab === 'courses' || (currentTab === 'tips' && tipsSubPage === 'courses')) &&
                    !selectedItineraryCategory
                  ) && (
                    <BusanAffiliateQuickBar
                      language={language}
                      variant={
                        currentTab === 'transit' ||
                        (currentTab === 'tips' && ['transit', 'child-free', 'bus-qr', 'taxi', 'transfer'].includes(tipsSubPage))
                          ? 'luggage-only'
                          : 'full'
                      }
                    />
                  )}
                {/* Google AdSense Unit rendered strictly INSIDE Suspense so it never fires on loading screens */}
                {(currentTab !== 'tips' || tipsSubPage !== 'index') && currentTab !== 'schedule' && (
                  <AdSenseUnit currentParams={adParams} />
                )}
              </Suspense>
            </div>
          )}

          {/* New Tab 5: ABOUT THE SITE */}
          {(visitedTabs['about'] || currentTab === 'about') && (
            <div className={currentTab === 'about' ? '' : 'hidden'}>
              <Suspense fallback={<TabLoadingFallback text={language === 'KR' ? "사이트 소개 페이지를 불러오는 중..." : "Loading about page..."} />}>
                <SiteIntroductionView 
                  language={language} 
                  initialPage={siteSubPage}
                  onSubTabChange={(sub) => setSiteSubPage(sub)}
                />
              </Suspense>
            </div>
          )}


        </main>
      </div>

      {/* 📖 Topic-Specific Subpage Q&A (Renders ONLY station-specific Q&A on /station/:id and course-specific Q&A on /tips/courses/:slug; null everywhere else) */}
      {!(currentTab === 'home' && isHomeLanding) && (
        <LocalizedRouteFaqSection
          language={language}
          currentTab={currentTab}
          isHomeLanding={isHomeLanding}
          searchViewMode={searchViewMode}
          selectedStationId={selectedStationId}
          tipsSubPage={tipsSubPage}
          selectedItineraryCategory={selectedItineraryCategory}
        />
      )}

      {/* 🔍 In-Flow Bottom Quick Station Search (Never overlays headings, cards, or legal footer links) */}
      {!(currentTab === 'home' && isHomeLanding) && currentTab !== 'search' && currentTab !== 'about' && (
        <div
          id="global-floating-bottom-search"
          className="max-w-2xl mx-auto w-full px-4 sm:px-6 mt-8 mb-4"
        >
          <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs p-1.5 transition-all">
            <StationSearchBar
              language={language}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onSelectStation={(stId, exitNum) => {
                setSelectedStationId(stId);
                if (exitNum) {
                  setExpandedExitNum(exitNum);
                }
                setSearchViewMode('DETAIL');
                setCurrentTab('search');
                setIsHomeLanding(false);
                navigateToSpa(buildLocalizedPath(`/station/${stId}`, language), { tab: 'search', stationId: stId });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateToSearch={(q) => {
                if (q !== undefined) {
                  setSearchQuery(q);
                }
                const queryToUse = q !== undefined ? q : searchQuery;
                if (queryToUse && queryToUse.trim().length > 0) {
                  const matches = searchStations(queryToUse, STATIONS);
                  if (matches.length > 0) {
                    setSelectedStationId(matches[0].station.id);
                    if (matches[0].matchedExit) {
                      setExpandedExitNum(matches[0].matchedExit);
                    }
                    setSearchViewMode('DETAIL');
                    setCurrentTab('search');
                    setIsHomeLanding(false);
                    navigateToSpa(buildLocalizedPath(`/station/${matches[0].station.id}`, language), { tab: 'search', stationId: matches[0].station.id });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                  }
                }
                setCurrentTab('search');
                setIsHomeLanding(false);
                navigateToSpa(buildLocalizedPath('/search', language), { tab: 'search' });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              dropdownPosition="top"
              placeholder={pickLang(language, {
                KR: '어디로 가시나요? 역 이름 검색 (예: 서면, 해운대)',
                EN: 'Search any station... (e.g. Seomyeon, Haeundae)',
                JA: 'どちらへ行かれますか？駅名を検索（例：西面、海雲台）',
                ZH_TW: '請問您要去哪裡？搜尋站名（例：西面、海雲台）',
                ZH_CN: '请问您要去哪里？搜索站名（例：西面、海云台）',
                ES: '¿Adónde vas? Busca estación (ej.: Seomyeon, Haeundae)',
                FR: 'Où allez-vous ? Rechercher une station (ex. : Seomyeon, Haeundae)',
              })}
            />
          </div>
        </div>
      )}

      {/* Footer information section */}
      <footer className="mt-4 bg-[#8EA85E]/15 backdrop-blur-md text-slate-700 text-left border-t border-[#8EA85E]/30 pt-6 sm:pt-7 pb-24 md:pb-14 rounded-t-[2rem]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3" translate="no" data-no-localize="true">
              <div className="flex flex-col text-left leading-[0.92]">
                <span className="text-base font-black font-heading tracking-tight text-slate-900">
                  STEPLESS
                </span>
                <span className="text-base font-black font-heading tracking-tight text-slate-900">
                  IN BUSAN
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-sm font-medium">
              {pickLang(language, {
                KR: '계단 없는 안전한 이동 경로와 로컬 팁을 전하는 부산 무장애 지하철 가이드.',
                EN: 'Step-free transit exits and curated local travel tips for Busan.',
                JA: '段差のない安全な移動ルートとローカルの知恵を届ける釜山バリアフリー地下鉄ガイド。',
                ZH_TW: '提供無階梯安全移動路線與在地旅遊攻略的釜山無障礙地鐵指南。',
                ZH_CN: '提供无台阶安全出行路线与本地旅游攻略的釜山无障碍地铁指南。',
                ES: 'Guía accesible del metro de Busán con salidas sin escalones y consejos locales.',
                FR: 'Guide accessible du métro de Busan : sorties sans marche et conseils locaux.',
              })}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {pickLang(language, {
                KR: '관련 서비스 & 커뮤니티',
                EN: 'Agencies & Community',
                JA: '関連機関＆コミュニティ',
                ZH_TW: '相關機構與社群',
                ZH_CN: '相关机构与社区',
                ES: 'Organismos y Comunidad',
                FR: 'Organismes & Communauté',
              })}
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <a href="https://www.humetro.busan.kr" target="_blank" rel="noopener noreferrer" className="text-slate-700 hover:text-[#728b43] hover:underline flex items-center gap-1 transition-colors">
                  <span>{pickLang(language, { KR: '부산교통공사 (Humetro)', EN: 'Busan Transportation Corp. (Humetro)', JA: '釜山交通公社 (Humetro)', ZH_TW: '釜山交通公社 (Humetro)', ZH_CN: '釜山交通公社 (Humetro)', ES: 'Corporación de Transporte de Busán (Humetro)', FR: 'Busan Transportation Corp. (Humetro)' })}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://www.reddit.com/r/BusanTravelTips/" target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-1 font-bold text-[#ff4500]">
                  <span>{pickLang(language, { KR: '레딧 커뮤니티 (Reddit)', EN: 'Reddit Community', JA: 'Reddit コミュニティ', ZH_TW: 'Reddit 旅遊社群', ZH_CN: 'Reddit 旅游社区', ES: 'Comunidad en Reddit', FR: 'Communauté Reddit' })}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://www.data.go.kr" target="_blank" rel="noopener noreferrer" className="text-slate-700 hover:text-[#728b43] hover:underline flex items-center gap-1 transition-colors">
                  <span>{pickLang(language, { KR: '공공데이터포털 연계', EN: 'Korea Public Data Portal', JA: '韓国公共データポータル連携', ZH_TW: '韓國公共數據入口網站', ZH_CN: '韩国公共数据门户', ES: 'Portal de Datos Públicos de Corea', FR: 'Portail des données publiques de Corée' })}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://www.visitbusan.net" target="_blank" rel="noopener noreferrer" className="text-slate-700 hover:text-[#728b43] hover:underline flex items-center gap-1 transition-colors">
                  <span>{pickLang(language, { KR: '비짓부산 배리어프리 투어', EN: 'Visit Busan Official Tourism', JA: 'Visit Busan 公式観光情報', ZH_TW: 'Visit Busan 釜山官方旅遊網', ZH_CN: 'Visit Busan 釜山官方旅游网', ES: 'Turismo Oficial Visit Busan', FR: 'Office de Tourisme Visit Busan' })}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-heading text-left flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#8EA85E]" />
              <span>{pickLang(language, { KR: '운영자 정보 및 제휴 문의', EN: 'Operator & Inquiries', JA: '運営者情報・お問い合わせ', ZH_TW: '營運者資訊與聯絡', ZH_CN: '运营者信息与联系', ES: 'Operador y Contacto', FR: 'Éditeur & Contact' })}</span>
            </h4>
            <div className="text-xs font-sans text-slate-700 space-y-0.5" translate="no" data-no-localize="true">
              <p>
                {language === 'KR' ? (
                  <>운영: <strong className="text-slate-900">스텝레스 (Stepless)</strong> · 총괄: <strong className="text-slate-900">플로레르 (Floreur)</strong></>
                ) : (
                  <>Publisher: <strong className="text-slate-900">Stepless in Busan</strong> · Editor: <strong className="text-slate-900">Floreur</strong></>
                )}
              </p>
            </div>
            <p className="text-xs font-sans text-slate-600 leading-relaxed">
              {pickLang(language, {
                KR: '데이터 오류 제보 및 제휴 문의는 언제든 편하게 연락해 주세요.',
                EN: 'For comments or suggesting accessibility paths, contact the support team.',
                JA: 'データの誤り報告やバリアフリー経路の情報提供はお気軽にご連絡ください。',
                ZH_TW: '若發現資料勘誤或有無障礙路線建議，歡迎隨時與我們聯繫。',
                ZH_CN: '若发现数据勘误或有无障碍路线建议，欢迎随时与我们联系。',
                ES: 'Para reportar correcciones de datos o consultas, escríbenos en cualquier momento.',
                FR: 'Pour signaler une mise à jour ou nous contacter, écrivez-nous à tout moment.',
              })}
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={buildLocalizedPath('/about/contact', language)}
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentTab('about');
                  setSiteSubPage('contact');
                  navigateToSpa(buildLocalizedPath('/about/contact', language), { tab: 'about', subPage: 'contact' });
                  window.scrollTo(0, 0);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#8EA85E] hover:bg-[#7b944f] text-white font-bold text-xs transition-colors cursor-pointer shadow-xs no-underline inline-flex items-center"
              >
                ✉️ {pickLang(language, { KR: '문의 보내기', EN: 'Contact Us', JA: 'お問い合わせ', ZH_TW: '聯絡我們', ZH_CN: '联系我们', ES: 'Contáctanos', FR: 'Nous contacter' })}
              </a>
              <a
                href="mailto:floreur88@gmail.com"
                translate="no"
                data-no-localize="true"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/80 hover:bg-white text-slate-800 font-mono text-xs font-bold transition-colors border border-[#8EA85E]/30 shadow-2xs backdrop-blur-sm"
              >
                <span>📧 floreur88@gmail.com</span>
              </a>
            </div>
          </div>
        </div>

        {/* AdSense & Cookie Privacy Policy Notice */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 pt-4 border-t border-[#8EA85E]/20">
          <p className="text-2xs sm:text-xs text-slate-600 leading-relaxed font-sans text-left">
            📢{' '}
            {pickLang(language, {
              KR: '안내: 구글 맞춤형 광고 및 쿠키 설정 안내는 ',
              EN: 'Notice: Details on Google personalized ads and cookie settings are available in our ',
              JA: 'ご案内：Googleパーソナライズド広告およびCookie設定については',
              ZH_TW: '說明：關於 Google 個人化廣告與 Cookie 設定，請參閱',
              ZH_CN: '说明：关于 Google 个性化广告与 Cookie 设置，请参阅',
              ES: 'Aviso: La información sobre anuncios personalizados de Google y cookies está disponible en nuestra ',
              FR: 'Information : Les détails sur les annonces personnalisées Google et les cookies figurent dans notre ',
            })}
            <a
              href={buildLocalizedPath('/about/privacy', language)}
              onClick={(e) => {
                e.preventDefault();
                setCurrentTab('about');
                setSiteSubPage('privacy');
                navigateToSpa(buildLocalizedPath('/about/privacy', language), { tab: 'about', subPage: 'privacy' });
                window.scrollTo(0, 0);
              }}
              className="text-[#6C8540] hover:text-[#526630] underline font-bold cursor-pointer"
            >
              {pickLang(language, {
                KR: '개인정보처리방침',
                EN: 'Privacy Policy',
                JA: 'プライバシーポリシー',
                ZH_TW: '隱私權政策',
                ZH_CN: '隐私政策',
                ES: 'Política de Privacidad',
                FR: 'Politique de Confidentialité',
              })}
            </a>
            {pickLang(language, {
              KR: '에서 확인하실 수 있습니다.',
              EN: '.',
              JA: 'をご確認ください。',
              ZH_TW: '。',
              ZH_CN: '。',
              ES: '.',
              FR: '.',
            })}
          </p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[#8EA85E]/20 mt-4 pt-4 text-xs text-slate-600 flex flex-col sm:flex-row justify-between items-center gap-3">
          <span className="font-semibold text-slate-600" translate="no" data-no-localize="true">© 2026 Stepless (floreur). All rights reserved.</span>
          
          {/* Prominent Legal Links Bar */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 justify-center sm:justify-end">
            <a 
              href={buildLocalizedPath('/about', language)}
              onClick={(e) => {
                e.preventDefault();
                setCurrentTab('about');
                setSiteSubPage('about');
                navigateToSpa(buildLocalizedPath('/about', language), { tab: 'about', subPage: 'about' });
                window.scrollTo(0, 0);
              }}
              className="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white hover:text-[#8EA85E] border border-[#8EA85E]/30 text-slate-700 font-bold text-xs transition-colors shadow-2xs backdrop-blur-sm cursor-pointer no-underline"
            >
              {pickLang(language, { KR: '👤 운영자 소개', EN: 'Operator', JA: '運営者紹介', ZH_TW: '營運者介紹', ZH_CN: '运营者介绍', ES: 'Sobre nosotros', FR: 'À propos' })}
            </a>
            <a 
              href={buildLocalizedPath('/about/contact', language)}
              onClick={(e) => {
                e.preventDefault();
                setCurrentTab('about');
                setSiteSubPage('contact');
                navigateToSpa(buildLocalizedPath('/about/contact', language), { tab: 'about', subPage: 'contact' });
                window.scrollTo(0, 0);
              }}
              className="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white hover:text-[#8EA85E] border border-[#8EA85E]/30 text-slate-700 font-bold text-xs transition-colors shadow-2xs backdrop-blur-sm cursor-pointer no-underline"
            >
              {pickLang(language, { KR: '✉️ 정보 오류 요청 제보 및 문의', EN: 'Inquiries & Edits', JA: '情報提供・お問い合わせ', ZH_TW: '勘誤回報與聯絡', ZH_CN: '勘误反馈与联系', ES: 'Contacto', FR: 'Contact' })}
            </a>
            <a 
              href={buildLocalizedPath('/about/privacy', language)}
              onClick={(e) => {
                e.preventDefault();
                setCurrentTab('about');
                setSiteSubPage('privacy');
                navigateToSpa(buildLocalizedPath('/about/privacy', language), { tab: 'about', subPage: 'privacy' });
                window.scrollTo(0, 0);
              }}
              className="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white hover:text-[#8EA85E] border border-[#8EA85E]/30 text-slate-700 font-bold text-xs transition-colors shadow-2xs backdrop-blur-sm cursor-pointer no-underline"
            >
              {pickLang(language, { KR: '🔒 개인정보처리방침', EN: 'Privacy', JA: 'プライバシーポリシー', ZH_TW: '隱私權政策', ZH_CN: '隐私政策', ES: 'Privacidad', FR: 'Confidentialité' })}
            </a>
            <a 
              href={buildLocalizedPath('/about/terms', language)}
              onClick={(e) => {
                e.preventDefault();
                setCurrentTab('about');
                setSiteSubPage('terms');
                navigateToSpa(buildLocalizedPath('/about/terms', language), { tab: 'about', subPage: 'terms' });
                window.scrollTo(0, 0);
              }}
              className="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white hover:text-[#8EA85E] border border-[#8EA85E]/30 text-slate-700 font-bold text-xs transition-colors shadow-2xs backdrop-blur-sm cursor-pointer no-underline"
            >
              {pickLang(language, { KR: '📄 이용약관', EN: 'Terms', JA: '利用規約', ZH_TW: '服務條款', ZH_CN: '服务条款', ES: 'Términos', FR: 'Conditions' })}
            </a>
            <a 
              href={buildLocalizedPath('/about/data-source', language)}
              onClick={(e) => {
                e.preventDefault();
                setCurrentTab('about');
                setSiteSubPage('data-source');
                navigateToSpa(buildLocalizedPath('/about/data-source', language), { tab: 'about', subPage: 'data-source' });
                window.scrollTo(0, 0);
              }}
              className="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white hover:text-[#8EA85E] border border-[#8EA85E]/30 text-slate-700 font-bold text-xs transition-colors shadow-2xs backdrop-blur-sm cursor-pointer no-underline"
            >
              {pickLang(language, { KR: '📊 데이터 출처', EN: 'Data Sources', JA: 'データ出典', ZH_TW: '資料來源', ZH_CN: '数据来源', ES: 'Fuentes de datos', FR: 'Sources' })}
            </a>
            <a 
              href="https://www.reddit.com/r/BusanTravelTips/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white hover:text-orange-600 border border-[#8EA85E]/30 text-slate-700 font-bold text-xs transition-colors shadow-2xs backdrop-blur-sm cursor-pointer inline-flex items-center gap-1"
            >
              <span>{pickLang(language, { KR: '레딧 커뮤니티', EN: 'Reddit', JA: 'Reddit', ZH_TW: 'Reddit', ZH_CN: 'Reddit', ES: 'Reddit', FR: 'Reddit' })}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>

      {/* Terms of Service Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in google-anno-skip" data-ad-exclude="true">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col max-h-[85vh] animate-slide-up">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-800 font-heading">
                {language === 'KR' ? '📄 Stepless 서비스 이용약관' : '📄 Stepless Terms of Service'}
              </h3>
              <button 
                onClick={() => setShowTermsModal(false)}
                className="p-2 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto text-left text-xs sm:text-sm text-slate-600 space-y-4">
              <p className="font-semibold text-slate-700">
                {language === 'KR' 
                  ? '본 약관은 Stepless(이하 "서비스")가 제공하는 부산 지하철 편리한 교통 경로 안내 서비스의 이용에 관한 조건 및 규정을 양 당사자 계약의 일환으로 정의합니다.' 
                  : 'This agreement governs your use of the Stepless easy-access transit pathways search engine and traveler guidelines.'}
              </p>

              <div>
                <h4 className="font-bold text-slate-850 text-sm mb-1">{language === 'KR' ? '제 1 조 (목적)' : 'Article 1 (Purpose)'}</h4>
                <p>
                  {language === 'KR' 
                    ? '본 서비스는 휠체어 이용자, 유모차 소지 보행자, 무거운 수하물(캐리어) 동반 관광객 등 이동약자 편의 경로를 제공하고 실증적 통로를 보존하는 공익적 안내 솔루션 제공을 목적으로 합니다.' 
                    : 'The service assists travelers of reduced mobility (including wheelchair, stroller, or bulky luggage holders) finding flat elevators/escalators.'}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-850 text-sm mb-1">{language === 'KR' ? '제 2 조 (정보 정합성의 면책성)' : 'Article 2 (Limitation of Liability)'}</h4>
                <p>
                  {language === 'KR'
                    ? '1. 본 플랫폼 내 노출되는 출구 정보, 엘리베이터 위치 정보, 및 편의시설 가동 상태는 공공데이터 자원 및 사용자 제보 항목을 상시 수동 정제한 결과물입니다. 실시간 기계 고장, 기상 악화, 또는 역사 보수 계획에 의한 일시중단 등 사정에 따라 현지와 일부 불일치 및 오차가 존재할 수 있으며 당사는 이에 대하여 법적 완전성을 보증하지 아니합니다.'
                    : '1. All accessibility statuses, lifts layout and geolocation marks are maintained based on general transit open-data and crowd-sourced validation. Physical or temporal differences can occur due to unannounced machine malfunctions or repair cycles.'}
                </p>
                <p className="mt-1">
                  {language === 'KR'
                    ? '2. 보행 및 횡단보도 이용 시 반드시 실제 거리 신호등의 안내 및 육안 확인 결과에 따르시길 바라며, 현장 사고와 관련된 물적·인적 귀책 사유를 전면 배제합니다.'
                    : '2. Pedestrians must prioritize local street signals and real-world conditions over navigation suggestions. Stepless disclaims all damages associated with physical incidents.'}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-850 text-sm mb-1">{language === 'KR' ? '제 3 조 (이용자의 권리와 의무)' : 'Article 3 (Visitor Reports)'}</h4>
                <p>
                  {language === 'KR'
                    ? '이용자는 맵 상 시설에 관한 의견을 자유롭게 제보할 수 있습니다. 다만, 악의적인 가짜 고장 신고, 특정 단체를 비방하는 내용을 리포트 란에 상습 도배 시에는 계정 차단 및 관련 정보가 사법 당국에 백업될 수 있음에 유의하십시오.'
                    : 'Users agree to file authentic information only. Fraudulent reports or spam will lead to instant termination of access.'}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setShowTermsModal(false)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs sm:text-sm rounded-xl cursor-pointer shadow-sm transition-colors"
              >
                {language === 'KR' ? '동의 및 닫기' : 'Acknowledge & Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in google-anno-skip" data-ad-exclude="true">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col max-h-[85vh] animate-slide-up">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-800 font-heading">
                {language === 'KR' ? '🔒 개인정보처리방침 (Privacy Policy)' : '🔒 Privacy Policy'}
              </h3>
              <button 
                onClick={() => setShowPrivacyModal(false)}
                className="p-2 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto text-left text-xs sm:text-sm text-slate-600 space-y-4">
              <div className="bg-blue-50/80 p-4 border border-blue-100 rounded-2xl text-blue-800 font-semibold text-xs sm:text-sm">
                {language === 'KR' 
                  ? '📢 구글 애드센스(Google AdSense) 광고 파트너십 구축에 따른 필수 투명성 준수 사항을 온전히 고지하는 개인정보 보호 규정입니다.'
                  : '📢 Important: Under GDPR & Google AdSense transparency mandates, this document contains detailed cookie disclosures about advertising targeting.'}
              </div>

              <div>
                <h4 className="font-bold text-slate-850 text-sm mb-1">{language === 'KR' ? '1. 개인인식 정보 및 위치 프라이버시 보호' : '1. Personal and Geolocation Data'}</h4>
                <p>
                  {language === 'KR'
                    ? 'Stepless 서비스는 주민등록번호, 휴대전화 등 식별 가능한 어떠한 형태의 직접적인 회원 개인정보도 수집, 가공, 또는 해외 전송하지 않는 프라이버시-퍼스트 환경입니다. 내 주변 출구 탐색 기능은 모바일 기기 내 "로컬 샌드박스 Geolocation API" 상에서만 일회적 거리 연산으로 작동하며 외부 서버로 결코 발송되지 않습니다.'
                    : 'Stepless strictly avoids gathering direct identifiable demographics (names or SSNs) or transmitting real-time coordinates. Your location is processed solely within your dynamic local browser session.'}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-850 text-sm mb-1 text-emerald-800">{language === 'KR' ? '2. Google 및 제3자 광고 쿠키(Cookie) 사용 고지' : '2. Google & Third-Party Advertising Cookies'}</h4>
                <p className="font-medium">
                  {language === 'KR'
                    ? '1) 본 사이트는 무료 무장애 이동 가이드 운영 유지를 위하여 Google 애드센스(Google AdSense) 광고 서비스를 이용합니다.'
                    : '1) We use Google AdSense to sustain free barrier-free field inspections and continuous guide updates.'}
                </p>
                <p className="font-medium mt-1">
                  {language === 'KR'
                    ? '2) Google 및 기타 제3자 광고업체는 이용자의 본 사이트 또는 다른 웹사이트 방문 기록을 바탕으로 광고를 제공하기 위해 쿠키(Cookie)를 사용할 수 있습니다.'
                    : '2) Third-party vendors, including Google, use cookies to serve ads based on a user’s prior visits to this website or other websites.'}
                </p>
                <p className="font-medium mt-1">
                  {language === 'KR'
                    ? '3) Google의 광고 쿠키 사용으로 Google 및 파트너는 이용자의 본 사이트 및 인터넷상의 다른 사이트 방문 기록을 기반으로 맞춤형 광고를 게재할 수 있습니다.'
                    : '3) Google’s use of advertising cookies enables it and its partners to serve ads to users based on their visit to this site and/or other sites on the Internet.'}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-850 text-sm mb-1">{language === 'KR' ? '3. 맞춤형 광고 쿠키 해제 및 관리 안내 (Opt-out)' : '3. Personalized Advertising Opt-out Instructions'}</h4>
                <p>
                  {language === 'KR'
                    ? 'Google 광고 쿠키를 통한 맞춤형 광고는 Google 광고 설정에서 해제할 수 있으며, 일부 제3자 광고업체의 쿠키는 www.aboutads.info 에서 관리·차단할 수 있습니다.'
                    : 'Users may opt out of personalized advertising by visiting Google Ads Settings, or opt out of third-party vendors’ use of cookies for personalized advertising by visiting www.aboutads.info.'}
                </p>
                <ul className="list-disc pl-5 space-y-1.5 mt-2 font-semibold text-slate-800 text-xs sm:text-sm">
                  <li>
                    <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                      <span>{language === 'KR' ? '🔗 구글 개인 마케팅 광고 설정 관리' : '🔗 Google Personal Ads Setting Controller'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </li>
                  <li>
                    <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                      <span>{language === 'KR' ? '🔗 미국 디지털광고협회(DAA) 쿠키 수집 정지 리스트' : '🔗 Digital Advertising Alliance (DAA) Cookie Opt-Out Central'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-slate-850 text-sm mb-1">{language === 'KR' ? '4. 문의 및 보안 의견 접수' : '4. Inquiries & User Rights'}</h4>
                <p>
                  {language === 'KR'
                    ? '구글 광고 정책 위반 의심 사례, 리포트 불충분 문의, 기타 개인정보 보호 정책에 관한 고견은 floreur88@gmail.com 으로 연락 주시면 신속하게 조처하겠습니다.'
                    : 'For privacy inquiries, cookie preferences, or data corrections, please contact us at floreur88@gmail.com.'}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setShowPrivacyModal(false)}
                className="px-5 py-2.5 bg-[#8EA85E] hover:bg-[#7b944f] text-white font-bold text-xs sm:text-sm rounded-xl cursor-pointer shadow-sm transition-colors"
              >
                {language === 'KR' ? '약관 동의 및 확인' : 'Accept & Complete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 📱 Sticky Mobile Bottom Navigation Bar (At-a-glance 1-tap switching) */}
      <nav 
        className="md:hidden fixed bottom-0 left-0 right-0 z-[1000] bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-2 py-1.5 flex justify-around items-center"
        aria-label="Mobile Bottom Navigation"
      >
        {[
          { id: 'home', label: pickLang(language, { KR: '홈', EN: 'Home', JA: 'ホーム', ZH_TW: '首頁', ZH_CN: '首页', ES: 'Inicio', FR: 'Accueil' }), icon: Compass },
          { id: 'search', label: pickLang(language, { KR: '역 검색', EN: 'Stations', JA: '駅検索', ZH_TW: '車站搜尋', ZH_CN: '车站搜索', ES: 'Metro', FR: 'Métro' }), icon: Train },
          { id: 'transit', label: pickLang(language, { KR: '교통 팁', EN: 'Transit', JA: '交通ヒント', ZH_TW: '交通指南', ZH_CN: '交通指南', ES: 'Transporte', FR: 'Transport' }), icon: Bus },
          { id: 'courses', label: pickLang(language, { KR: '추천 코스', EN: 'Courses', JA: 'コース', ZH_TW: '推薦路線', ZH_CN: '推荐路线', ES: 'Rutas', FR: 'Circuits' }), icon: Map },
          { id: 'schedule', label: pickLang(language, { KR: '일정표', EN: 'Schedule', JA: '日程表', ZH_TW: '行事曆', ZH_CN: '日程表', ES: 'Eventos', FR: 'Agenda' }), icon: Calendar },
          { id: 'exploration', label: pickLang(language, { KR: '탐구생활', EN: 'Explore', JA: '探求生活', ZH_TW: '探索生活', ZH_CN: '探索生活', ES: 'Explorar', FR: 'Explorer' }), icon: Sparkles },
        ].map(item => {
          const Icon = item.icon;
          const isActive = (item.id === currentTab) ||
            (item.id === 'transit' && (currentTab === 'transit' || (currentTab === 'tips' && ['transit', 'child-free', 'bus-qr', 'transfer', 'taxi'].includes(tipsSubPage)))) ||
            (item.id === 'courses' && (currentTab === 'courses' || currentTab === 'tourapi' || currentTab.startsWith('itinerary-') || (currentTab === 'tips' && ['courses', 'index'].includes(tipsSubPage)))) ||
            (item.id === 'schedule' && (currentTab === 'schedule' || (currentTab === 'tips' && tipsSubPage === 'schedule'))) ||
            (item.id === 'exploration' && (currentTab === 'exploration' || (currentTab === 'tips' && ['exploration', 'community'].includes(tipsSubPage))));
          return (
            <button
              key={item.id}
              id={`mobile-bottom-nav-${item.id}`}
              onClick={() => {
                handleMainTabSelect(item.id);
              }}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
                isActive 
                  ? 'text-[#8EA85E] font-black scale-105' 
                  : 'text-slate-400 font-medium hover:text-slate-600'
              }`}
            >
              <div className={`p-1 rounded-lg ${isActive ? 'bg-[#8EA85E]/15 text-[#8EA85E]' : ''}`}>
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              </div>
              <span className="text-[10px] leading-tight mt-0.5 tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
