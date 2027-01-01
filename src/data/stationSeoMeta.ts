import { Language, pickLang } from '../i18n/dictionary';
import {
  formatLineLabelI18n,
  getLocalizedStationTitle,
  getStationLocalized,
} from '../i18n/stationTranslations';
import { Station } from '../types';
import { getTotalLockerCount, getLockerInfoText } from './lockerData';

export { getTotalLockerCount };

export interface SeoMetaPair {
  title: string;
  description: string;
}

export interface StationSeoMeta extends SeoMetaPair {
  h1: string;
  lead: string;
}

/**
 * Station-specific high-intent landmark & transfer hooks for all 22 Busan stations.
 * Engineered from live Google Search Console query data to lift CTR on high-impression
 * stations (Busan Stn, Centum City, Sasang, Gwangan, Osiria, Seomyeon, Haeundae, etc.)
 * while keeping EVERY exit number 100% faithful to src/data.ts.
 */
const STATION_LANDMARK_HOOKS: Record<string, Record<Language, string>> = {
  seomyeon: {
    KR: '1·2호선 환승·롯데백화점·전포카페거리',
    EN: 'Line 1 & 2 Transfer, Lotte Dept. Store & Jeonpo',
    JA: '1・2号線乗換・ロッテ百貨店・田浦カフェ通り',
    ZH_TW: '1・2號線轉乘・樂天百貨・田浦咖啡街',
    ZH_CN: '1・2号线换乘・乐天百货・田浦咖啡街',
    ES: 'Transbordo L1/L2, Lotte y Jeonpo',
    FR: 'Corresp. L1/L2, Lotte & Jeonpo',
  },
  busan: {
    KR: 'KTX 환승·구내도·북항 보행데크',
    EN: 'KTX Transfer, Exit Map & North Port Deck',
    JA: 'KTX乗換・構内図・北港デッキ',
    ZH_TW: 'KTX轉乘・出口地圖・北港步道',
    ZH_CN: 'KTX换乘・出口地图・北港步道',
    ES: 'Transbordo KTX y mapa de salidas',
    FR: 'Correspondance KTX et plan des sorties',
  },
  'centum-city': {
    KR: '신세계백화점·스파랜드·벡스코 지하연결',
    EN: 'Shinsegae Dept. Store, Spa Land & BEXCO Link',
    JA: '新世界百貨店・スパランド・BEXCO地下直結',
    ZH_TW: '新世界百貨・Spa Land・BEXCO地下連通',
    ZH_CN: '新世界百货・Spa Land・BEXCO地下连通',
    ES: 'Shinsegae, Spa Land y enlace BEXCO',
    FR: 'Shinsegae, Spa Land & accès BEXCO',
  },
  sasang: {
    KR: '김해공항 경전철 환승·서부버스터미널',
    EN: 'Gimhae Airport LRT Transfer & Bus Terminal',
    JA: '金海空港軽電鉄乗換・西部バスターミナル',
    ZH_TW: '金海機場輕軌轉乘・西部客運站',
    ZH_CN: '金海机场轻轨换乘・西部客运站',
    ES: 'Enlace tren Aeropuerto Gimhae y terminal',
    FR: 'Corresp. Aéroport Gimhae & gare routière',
  },
  gwangan: {
    KR: '광안리 해수욕장·토요일 드론쇼 최단 출구',
    EN: 'Gwangalli Beach & Saturday Drone Show Exits',
    JA: '広安里ビーチ・土曜ドローンショー最短出口',
    ZH_TW: '廣安里海灘・週六無人機秀最近出口',
    ZH_CN: '广安里海滩・周六无人机秀最近出口',
    ES: 'Playa Gwangalli y show de drones',
    FR: 'Plage Gwangalli & spectacle de drones',
  },
  osiria: {
    KR: '부산 롯데월드·루지·해동용궁사 버스 연결',
    EN: 'Lotte World Busan, Luge & Yonggungsa Bus',
    JA: 'ロッテワールド釜山・リュージュ・海東龍宮寺',
    ZH_TW: '釜山樂天世界・斜坡滑車・海東龍宮寺公車',
    ZH_CN: '釜山乐天世界・斜坡滑车・海东龙宫寺公交',
    ES: 'Lotte World Busan, Luge y Yonggungsa',
    FR: 'Lotte World Busan, Luge & Yonggungsa',
  },
  haeundae: {
    KR: '해운대 해수욕장·구남로·블루라인파크',
    EN: 'Haeundae Beach, Gunam-ro & Blueline Park',
    JA: '海雲台ビーチ・亀南路・ブルーラインパーク',
    ZH_TW: '海雲台海灘・龜南路・藍線公園',
    ZH_CN: '海云台海滩・龟南路・蓝线公园',
    ES: 'Playa Haeundae y Blueline Park',
    FR: 'Plage Haeundae & Blueline Park',
  },
  jagalchi: {
    KR: '자갈치시장·부평깡통시장·국제시장',
    EN: 'Jagalchi Fish Market, Kkangtong & Gukje Market',
    JA: 'チャガルチ市場・富平カントン・国際市場',
    ZH_TW: '札嘎其市場・富平罐頭・國際市場',
    ZH_CN: '札嘎其市场・富平罐头・国际市场',
    ES: 'Mercado Jagalchi, Kkangtong y Gukje',
    FR: 'Marchés Jagalchi, Kkangtong & Gukje',
  },
  nampo: {
    KR: '남포동 광복로·BIFF·롯데광복·영도대교',
    EN: 'Nampo-dong, BIFF, Lotte Gwangbok & Yeongdo',
    JA: '南浦洞光復路・BIFF・ロッテ光復・影島大橋',
    ZH_TW: '南浦洞光復路・BIFF・樂天光復・影島大橋',
    ZH_CN: '南浦洞光复路・BIFF・乐天光复・影岛大桥',
    ES: 'Nampo-dong, BIFF y puente Yeongdo',
    FR: 'Nampo-dong, BIFF & pont Yeongdo',
  },
  jeonpo: {
    KR: '전포카페거리·놀이마루 출구 안내',
    EN: 'Jeonpo Cafe Street & Exit Guide',
    JA: '田浦カフェ通り・最寄り出口案内',
    ZH_TW: '田浦咖啡街・最近出口指南',
    ZH_CN: '田浦咖啡街・最近出口指南',
    ES: 'Calle de Cafés Jeonpo y salidas',
    FR: 'Rue des Cafés Jeonpo & sorties',
  },
  bujeon: {
    KR: '부전시장·동해선/코레일 환승 안내',
    EN: 'Bujeon Market & Donghae Line Transfer',
    JA: '釜田市場・東海線/KORAIL乗換案内',
    ZH_TW: '釜田市場・東海線/Korail轉乘',
    ZH_CN: '釜田市场・东海线/Korail换乘',
    ES: 'Mercado Bujeon y enlace Línea Donghae',
    FR: 'Marché Bujeon & corresp. Ligne Donghae',
  },
  jungang: {
    KR: '40계단 문화거리·중앙동 카페·지하상가',
    EN: '40-Step Culture Street & Old Town Cafes',
    JA: '40階段文化通り・中央洞カフェ・地下街',
    ZH_TW: '40階梯文化街・中央洞咖啡・地下街',
    ZH_CN: '40阶梯文化街・中央洞咖啡・地下街',
    ES: 'Calle 40 Escalones y cafés locales',
    FR: 'Rue des 40 Marches & cafés locaux',
  },
  geumnyeonsan: {
    KR: '광안리 남단·수영구청·황령산 방면',
    EN: 'South Gwangalli Beach & Suyeong Office',
    JA: '広安里ビーチ南端・水営区庁方面',
    ZH_TW: '廣安里海灘南端・水營區廳方向',
    ZH_CN: '广安里海滩南端・水营区厅方向',
    ES: 'Sur de playa Gwangalli y Suyeong',
    FR: 'Sud de Gwangalli & mairie Suyeong',
  },
  bexco: {
    KR: '벡스코·시립미술관·동해선 환승',
    EN: 'BEXCO, Art Museum & Donghae Transfer',
    JA: 'BEXCO・市立美術館・東海線乗換',
    ZH_TW: 'BEXCO・市立美術館・東海線轉乘',
    ZH_CN: 'BEXCO・市立美术馆・东海线换乘',
    ES: 'BEXCO, Museo de Arte y L. Donghae',
    FR: 'BEXCO, Musée d’Art & L. Donghae',
  },
  suyeong: {
    KR: '2·3호선 환승·팔도시장·광안리 인근',
    EN: 'Line 2 & 3 Transfer & Paldo Market',
    JA: '2・3号線乗換・八道市場・広安里方面',
    ZH_TW: '2・3號線轉乘・八道市場・廣安里鄰近',
    ZH_CN: '2・3号线换乘・八道市场・广安里附近',
    ES: 'Transbordo L2/L3 y mercado Paldo',
    FR: 'Corresp. L2/L3 & marché Paldo',
  },
  songjeong: {
    KR: '송정해수욕장·블루라인파크 송정정거장',
    EN: 'Songjeong Beach & Blueline Park Station',
    JA: '松亭ビーチ・ブルーラインパーク松亭駅',
    ZH_TW: '松亭海灘・藍線公園松亭站',
    ZH_CN: '松亭海滩・蓝线公园松亭站',
    ES: 'Playa Songjeong y Blueline Park',
    FR: 'Plage Songjeong & Blueline Park',
  },
  dadaepo: {
    KR: '다대포해수욕장·꿈의 낙조분수·해변공원',
    EN: 'Dadaepo Beach & Sunset Fountain Park',
    JA: '多大浦ビーチ・夢の落日噴水・海辺公園',
    ZH_TW: '多大浦海灘・夢幻夕陽噴泉・海濱公園',
    ZH_CN: '多大浦海滩・梦幻夕阳喷泉・海滨公园',
    ES: 'Playa Dadaepo y Fuente del Atardecer',
    FR: 'Plage Dadaepo & Fontaine du Coucher de Soleil',
  },
  toseong: {
    KR: '감천문화마을 버스 환승·부산대병원',
    EN: 'Gamcheon Culture Village Bus & PNU Hospital',
    JA: '甘川文化村バス乗換・釜山大病院',
    ZH_TW: '甘川文化村公車轉乘・釜山大醫院',
    ZH_CN: '甘川文化村公交换乘・釜山大医院',
    ES: 'Bus Aldea Gamcheon y Hospital PNU',
    FR: 'Bus Village Gamcheon & Hôpital PNU',
  },
  dongbaek: {
    KR: '동백섬·누리마루 APEC·더베이101',
    EN: 'Dongbaekseom Island, APEC & The Bay 101',
    JA: '冬柏島・ヌリマルAPEC・ザベイ101',
    ZH_TW: '冬柏島・世峰樓APEC・The Bay 101',
    ZH_CN: '冬柏岛・世峰楼APEC・The Bay 101',
    ES: 'Isla Dongbaekseom y The Bay 101',
    FR: 'Île Dongbaekseom & The Bay 101',
  },
  namcheon: {
    KR: '빵천동 베이커리 거리·남천해변시장',
    EN: 'Namcheon Bakery Street & Beach Market',
    JA: 'パンチョンドン通り・南川海辺市場',
    ZH_TW: '南川洞麵包街・南川海邊市場',
    ZH_CN: '南川洞面包街・南川海边市场',
    ES: 'Calle de Panaderías Namcheon',
    FR: 'Rue des Boulangeries Namcheon',
  },
  oncheonjang: {
    KR: '허심청 온천·금강공원·온천천 산책로',
    EN: 'Heosimcheong Spa, Geumgang Park & Stream',
    JA: '虚心庁温泉・金剛公園・温泉川散策路',
    ZH_TW: '虛心廳溫泉・金剛公園・溫泉川步道',
    ZH_CN: '虚心厅温泉・金刚公园・温泉川步道',
    ES: 'Spa Heosimcheong y Parque Geumgang',
    FR: 'Spa Heosimcheong & Parc Geumgang',
  },
  beomeosa: {
    KR: '범어사 90번 버스 환승·금정산 입구',
    EN: 'Beomeosa Temple Bus #90 Transfer',
    JA: '梵魚寺90番バス乗換・金井山入口',
    ZH_TW: '梵魚寺90號公車轉乘・金井山入口',
    ZH_CN: '梵鱼寺90路公交换乘・金井山入口',
    ES: 'Enlace bus #90 Templo Beomeosa',
    FR: 'Corresp. bus #90 Temple Beomeosa',
  },
};

export function getStationSeoMeta(station: Station, lang: Language): StationSeoMeta {
  const stTitle = getLocalizedStationTitle(station, lang, true);
  const loc = getStationLocalized(station, lang);
  const lineNames = station.lines.map(l => formatLineLabelI18n(l, lang)).join('·');
  const recExits = loc ? loc.recommendedExits : (lang === 'KR' ? station.recommendedExits : (station.recommendedExitsEn || station.recommendedExits));
  const lockerTotal = getTotalLockerCount(station.id);
  const lockerDetail = getLockerInfoText(station.id, lang);
  const hook = STATION_LANDMARK_HOOKS[station.id]?.[lang] || '';

  const title = pickLang(lang, {
    KR: `${station.name} 출구 안내·물품보관함(${lockerTotal}개)·엘리베이터 | ${hook} | 스탭리스`,
    EN: `${station.englishName} Exit Map, Lockers (${lockerTotal}) & Elevator — ${hook} | Stepless`,
    JA: `${stTitle} 構内図・出口・コインロッカー(${lockerTotal})＆エレベーター｜${hook} | Stepless`,
    ZH_TW: `${stTitle} 出口指南・寄物櫃(${lockerTotal})＆電梯｜${hook} | Stepless`,
    ZH_CN: `${stTitle} 出口指南・寄存柜(${lockerTotal})＆电梯｜${hook} | Stepless`,
    ES: `${stTitle}: Mapa de salidas, consignas (${lockerTotal}) y ascensor — ${hook} | Stepless`,
    FR: `${stTitle} : Plan des sorties, consignes (${lockerTotal}) et ascenseur — ${hook} | Stepless`,
  });

  const description = pickLang(lang, {
    KR: `부산 ${lineNames} ${station.name}(${station.englishName}) 출구 안내, 물품보관함(${lockerTotal}개: ${lockerDetail}), 추천 엘리베이터·에스컬레이터 출구(${recExits}) 및 ${hook} 최단 동선을 한눈에 확인하세요.`,
    EN: `Busan Metro ${lineNames} ${station.englishName} complete exit map, luggage lockers (${lockerTotal} total: ${lockerDetail}), ${hook}, and step-free elevator/escalator exits (${recExits}).`,
    JA: `釜山地下鉄${lineNames}「${stTitle}」の出口・構内図、コインロッカー（計${lockerTotal}個：${lockerDetail}）、${hook}への最短ルートとエレベーター出口（${recExits}）を網羅。`,
    ZH_TW: `釜山地鐵${lineNames}「${stTitle}」出口地圖、行李寄物櫃（共 ${lockerTotal} 個：${lockerDetail}）、${hook}最近出口與電梯／電扶梯位置（${recExits}）完整攻略。`,
    ZH_CN: `釜山地铁${lineNames}“${stTitle}”出口地图、行李寄存柜（共 ${lockerTotal} 个：${lockerDetail}）、${hook}最近出口与直梯／扶梯位置（${recExits}）完整攻略。`,
    ES: `Mapa de salidas de ${stTitle} (${lineNames}, Metro de Busan), taquillas de equipaje (${lockerTotal}: ${lockerDetail}), acceso a ${hook} y ascensores (${recExits}).`,
    FR: `Plan des sorties de ${stTitle} (${lineNames}, Métro de Busan), consignes à bagages (${lockerTotal} : ${lockerDetail}), accès ${hook} et ascenseurs (${recExits}).`,
  });

  const h1 = pickLang(lang, {
    KR: `${station.name} (${station.englishName}) 출구 안내 · 물품보관함 · 엘리베이터 동선`,
    EN: `${station.englishName} Exit Map, Luggage Lockers & Step-Free Guide`,
    JA: `${stTitle} 出口案内・コインロッカー・エレベーター移動ガイド`,
    ZH_TW: `${stTitle} 出口指南・行李寄物櫃・電梯無障礙動線`,
    ZH_CN: `${stTitle} 出口指南・行李寄存柜・电梯无障碍动线`,
    ES: `${stTitle} — Salidas, Consignas de Equipaje y Ascensores`,
    FR: `${stTitle} — Sorties, Consignes à Bagages et Ascenseurs`,
  });

  const lead = pickLang(lang, {
    KR: `${lineNames} ${station.name}의 추천 출구(${recExits}), 물품보관함 총 ${lockerTotal}개(${lockerDetail}), ${hook} 연결 및 유모차·휠체어·캐리어 무장애 이동 안내입니다.`,
    EN: `Recommended exits (${recExits}), ${lockerTotal} luggage lockers (${lockerDetail}), ${hook} directions, and step-free stroller/wheelchair routes at ${station.englishName}.`,
    JA: `${lineNames} ${stTitle}の推奨出口（${recExits}）、コインロッカー計${lockerTotal}個（${lockerDetail}）、${hook}へのアクセスおよびバリアフリー動線案内です。`,
    ZH_TW: `${lineNames} ${stTitle} 推薦出口（${recExits}）、寄物櫃共 ${lockerTotal} 個（${lockerDetail}）、${hook} 接駁與無障礙移動指南。`,
    ZH_CN: `${lineNames} ${stTitle} 推荐出口（${recExits}）、寄存柜共 ${lockerTotal} 个（${lockerDetail}）、${hook} 接驳与无障碍出行指南。`,
    ES: `Salidas recomendadas (${recExits}), ${lockerTotal} consignas (${lockerDetail}), acceso a ${hook} y rutas sin escalones en ${stTitle}.`,
    FR: `Sorties recommandées (${recExits}), ${lockerTotal} consignes (${lockerDetail}), accès ${hook} et itinéraires sans marche à ${stTitle}.`,
  });

  return { title, description, h1, lead };
}

export function getSearchDirectorySeoMeta(lang: Language): SeoMetaPair {
  return {
    title: pickLang(lang, {
      KR: '부산 지하철 22개 주요 역 출구 안내·물품보관함·엘리베이터 검색 | 스탭리스 Stepless',
      EN: 'Busan Metro Map & 22 Station Exit Guide — Transfers, Lockers & Elevators | Stepless',
      JA: '釜山地下鉄 路線・主要22駅 出口案内・コインロッカー＆エレベーター検索 | Stepless',
      ZH_TW: '釜山地鐵主要 22 站出口總覽｜機場/KTX轉乘・寄物櫃＆電梯搜尋 | Stepless',
      ZH_CN: '釜山地铁主要 22 站出口总览｜机场/KTX换乘・寄存柜＆电梯搜索 | Stepless',
      ES: 'Mapa del Metro de Busan y 22 Estaciones: Salidas, Consignas y Ascensores | Stepless',
      FR: 'Plan du Métro de Busan et 22 Stations : Sorties, Consignes & Ascenseurs | Stepless',
    }),
    description: pickLang(lang, {
      KR: '서면역, 부산역(KTX), 사상역(김해공항 경전철), 해운대역, 광안역, 센텀시티역, 남포역, 자갈치역 등 부산 22개 핵심 지하철역의 출구 번호, 물품보관함 수량, 엘리베이터·에스컬레이터와 환승 동선을 한눈에 검색하세요.',
      EN: 'Search Busan Metro exits, airport (Sasang LRT) & KTX (Busan Station) transfers, coin locker counts, escalators, and step-free elevators across 22 major stations including Seomyeon, Haeundae, Gwangan, Centum City, and Nampo.',
      JA: '西面駅・釜山駅(KTX)・沙上駅(金海空港軽電鉄)・海雲台駅・広安駅・センタムシティ駅・南浦駅・チャガルチ駅など主要22駅の出口案内、コインロッカー数、エレベーター・乗換ルートを一括検索。',
      ZH_TW: '一次搜尋西面站、釜山站(KTX)、沙上站(金海機場輕軌)、海雲台站、廣安站、Centum City站、南浦站、札嘎其站等 22 個主要車站出口編號、寄物櫃數量與電梯位置。',
      ZH_CN: '一站搜索西面站、釜山站(KTX)、沙上站(金海机场轻轨)、海云台站、广安站、Centum City站、南浦站、札嘎其站等 22 个主要车站出口编号、寄存柜数量与电梯位置。',
      ES: 'Busca salidas del metro de Busan, transbordos KTX/Aeropuerto, consignas de equipaje y ascensores en 22 estaciones principales como Seomyeon, Busan Station, Haeundae, Gwangalli y Nampo.',
      FR: 'Recherchez les sorties du métro de Busan, correspondances KTX/Aéroport, consignes à bagages et ascenseurs dans 22 stations majeures : Seomyeon, Gare de Busan, Haeundae, Gwangalli et Nampo.',
    }),
  };
}

export function getLuggageGuideSeoMeta(lang: Language): SeoMetaPair {
  return {
    title: pickLang(lang, {
      KR: '부산 무료 짐보관소 4곳 & 지하철 물품보관함(코인로커) 총정리 (부산역·서면·해운대·광안리) | 스탭리스',
      EN: 'Busan Luggage Storage & Subway Lockers (Seomyeon, Busan Stn, Haeundae, Free Spots) | Stepless',
      JA: '釜山 荷物預かり 無料4選＆主要駅のコインロッカー完全ガイド（西面・釜山駅・海雲台・沙上）| Stepless',
      ZH_TW: '釜山免費寄放行李4處＆地鐵寄物櫃總整理（西面・釜山站・海雲台・廣安里・沙上）| Stepless',
      ZH_CN: '釜山免费行李寄存4处＆地铁寄存柜总整理（西面・釜山站・海云台・广安里・沙上）| Stepless',
      ES: 'Consigna de Equipaje Gratis en Busan y Taquillas del Metro (Seomyeon, Haeundae) | Stepless',
      FR: 'Consigne à Bagages Gratuite à Busan et Casiers du Métro (Seomyeon, Haeundae) | Stepless',
    }),
    description: pickLang(lang, {
      KR: '부산 무료 짐보관소 4곳(부산트래블라운지·롯데백화점 서면·해운대 플랫폼·광안리 관광안내소) 운영시간·주소와 서면역(272개)·해운대역(154개)·사상역(134개)·남포역(121개)·부산역(112개) 등 주요 지하철역 코인로커 수량·요금 비교.',
      EN: 'Compare 4 free luggage storage lounges in Busan (Busan Travel Lounge, Lotte Dept. Store Seomyeon, Haeundae Platform, Gwangalli Info) plus paid coin locker counts & sizes at Seomyeon (272), Haeundae (154), Sasang (134), Nampo (121), Busan Station (112), and Centum City (100).',
      JA: '無料でスーツケースを預けられる釜山公式4スポットと、西面駅(272個)・海雲台駅(154個)・沙上駅(134個)・南浦駅(121個)・釜山駅(112個)・センタムシティ駅(100個)など主要駅のコインロッカーサイズ別数・料金・利用方法を比較。',
      ZH_TW: '一次比較釜山 4 大免費行李寄放處（釜山旅遊休息室、樂天百貨西面、海雲台 Platform、廣安里觀光案內所）與西面(272)、海雲台(154)、沙上(134)、南浦(121)、釜山站(112)、Centum City(100)等地鐵寄物櫃數量與尺寸。',
      ZH_CN: '一站比较釜山 4 大免费行李寄存处（釜山旅游休息室、乐天百货西面、海云台 Platform、广安里旅游咨询处）与西面(272)、海云台(154)、沙上(134)、南浦(121)、釜山站(112)、Centum City(100)等地铁寄存柜数量与尺寸。',
      ES: 'Compara 4 consignas gratuitas en Busan y el número y tamaño de taquillas de pago en las estaciones de Seomyeon (272), Haeundae (154), Sasang (134), Nampo (121), Estación de Busan (112) y Centum City (100).',
      FR: 'Comparez 4 consignes gratuites à Busan ainsi que le nombre et la taille des casiers payants à Seomyeon (272), Haeundae (154), Sasang (134), Nampo (121), Gare de Busan (112) et Centum City (100).',
    }),
  };
}
