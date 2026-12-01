import React from 'react';
import { HelpCircle } from 'lucide-react';
import { Language, pickLang } from '../i18n/dictionary';

interface FaqItem {
  q: string;
  a: string;
}

const ROUTE_FAQS_BY_LANG: Record<Language, FaqItem[]> = {
  KR: [
    {
      q: '부산 여행 코스는 일정별(당일치기·1박2일·2박3일·3박4일)로 어떻게 짜는 것이 가장 좋나요?',
      a: '1박 2일·2박 3일 부산 여행은 첫째 날 동부산(해운대 해수욕장·블루라인파크 스카이캡슐·광안리 드론쇼 야경), 둘째 날 원도심(자갈치시장·국제시장·감천문화마을·영도 흰여울문화마을), 셋째 날 기장(해동용궁사·오시리아 루지·롯데월드) 또는 서면·전포카페거리 순서로 권역을 묶어 이동하는 것이 가장 효율적입니다.',
    },
    {
      q: '김해국제공항(PUS)에서 해운대·서면·남포동·부산역까지 대중교통으로 어떻게 가나요?',
      a: '김해공항역에서 부산김해경전철을 타고 사상역(2호선 환승)으로 이동하면 서면역까지 약 25분, 광안·해운대역까지 약 50~60분이 소요됩니다. 부산역·남포동·자갈치 방면은 사상역(2호선)에서 서면역(1호선)으로 환승하면 엘리베이터로 계단 없이 이동할 수 있습니다.',
    },
    {
      q: '부산 지하철역에서 유모차·휠체어·캐리어 이동 시 엘리베이터 출구와 무료 환승 기준은 어떻게 되나요?',
      a: '서면역(7·11·12·13번), 부산역(4·6번), 해운대역(1·3번), 광안역(3·5번), 남포역(1·7번), 자갈치역(3·6·10번) 등 주요 거점역의 지상 직결 엘리베이터 출구를 스탭리스에서 확인할 수 있으며, 하차 태그 후 30분 이내 지하철-버스 간 최대 2회 무료 환승 및 만 6~12세 어린이 요금 무료 혜택이 적용됩니다.',
    },
    {
      q: '유모차·아이 동반 가족·부모님 효도여행·휠체어로 가기 좋은 부산 무장애(배리어프리) 명소는 어디인가요?',
      a: '해운대 해수욕장 호안도로 우든 데크길, 동백섬 누리마루 APEC하우스 평지 산책로, 광안리 해변 테마거리, 다대포 해변공원 무장애 생태탐방로, 국립해양박물관, 부산시립미술관, 신세계 센텀시티가 단차와 계단이 없어 보행 약자와 가족 여행객에게 가장 추천됩니다.',
    },
  ],
  EN: [
    {
      q: 'How should I plan a 2-day, 3-day, or 4-day Busan itinerary?',
      a: 'For an efficient 2 to 3-day Busan trip, spend Day 1 in East Busan (Haeundae Beach, Blueline Park Sky Capsule, and Gwangalli Beach Saturday drone show), Day 2 in Old Town & Yeongdo (Gamcheon Culture Village, Jagalchi Market, Gukje Market, and Huinnyeoul Culture Village), and Day 3 in Gijang (Haedong Yonggungsa Temple, Osiria) or Seomyeon & Jeonpo Cafe Street.',
    },
    {
      q: 'How do I get from Gimhae International Airport (PUS) to Haeundae, Seomyeon, or Busan Station?',
      a: 'Take the Busan-Gimhae Light Rail Transit (LRT) from Gimhae Airport Station 3 stops to Sasang Station and transfer via elevator to Subway Line 2. Seomyeon takes about 20 minutes and Gwangalli/Haeundae takes 45–55 minutes directly on Line 2. For Busan Station or Nampo-dong, transfer from Line 2 to Line 1 at Seomyeon Station.',
    },
    {
      q: 'How can I find elevator exits in Busan subway stations and how do free transit transfers work?',
      a: 'Stepless in Busan maps verified street-level elevator exit numbers across major Busan Metro stations (including Seomyeon Exits 7/11/12/13, Busan Station Exits 4/6, Haeundae Exits 1/3, and Jagalchi Exits 3/6/10). Tapping a T-money or EZL card when alighting grants up to 2 free transfers within 30 minutes between subway lines and city buses.',
    },
    {
      q: 'What are the best stroller-friendly and wheelchair-accessible attractions in Busan?',
      a: 'Top barrier-free attractions with flat boardwalks, elevators, and accessible restrooms include Haeundae Beach Wooden Deck, Dongbaekseom Nurimaru APEC House, Gwangalli Beach Promenade, Dadaepo Beach Eco-Trail, National Maritime Museum, Busan Museum of Art, and Shinsegae Centum City.',
    },
  ],
  JA: [
    {
      q: '釜山旅行のモデルコース（1泊2日・2泊3日・3泊4日）はどう回るのが効率的ですか？',
      a: '1日目は東釜山（海雲台ビーチ・ブルーラインパークのスカイカプセル・広安里ドローンショー）、2日目は旧都心（甘川文化村・チャガルチ市場・国際市場・影島ヒニョウル文化村）、3日目は機張（海東龍宮寺・オシリア）または西面・田浦カフェ通りを巡るエリア別ルートが最もスムーズです。',
    },
    {
      q: '金海国際空港（PUS）から西面・海雲台・南浦洞・釜山駅へのアクセス方法は？',
      a: '金海空港駅から釜山金海軽電鉄で3駅の沙上駅へ移動し、エレベーターで地下鉄2号線に乗り換えます。西面駅まで約20分、広安・海雲台駅まで乗換なしで約45〜55分です。釜山駅や南浦洞・チャガルチへは西面駅で1号線に乗り換えられます。',
    },
    {
      q: '釜山の地下鉄でスーツケースやベビーカー・車椅子向けのエレベーター出口と無料乗換ルールは？',
      a: '西面駅（7・11・12・13番出口）、釜山駅（4・6番）、海雲台駅（1・3番）、チャガルチ駅（3・6・10番）など主要駅の地上直結エレベーター出口を案内しています。交通カードで降車タッチ後30分以内なら地下鉄と市内バス間を最大2回まで無料乗換できます。',
    },
    {
      q: '子連れ（ベビーカー）・親孝行旅行・車椅子におすすめの釜山バリアフリー観光地は？',
      a: '海雲台ビーチのウッドデッキ遊歩道、冬柏島（ヌリマルAPECハウス）散策路、広安里ビーチ遊歩道、多大浦海辺公園の生態探訪路、国立海洋博物館、新世界百貨店センタムシティ店が段差なく快適に楽しめます。',
    },
  ],
  ZH_TW: [
    {
      q: '釜山自由行三天兩夜、四天三夜行程怎麼安排最順路？',
      a: '建議依區域規劃最省時：Day 1 東釜山海景線（海雲台海水浴場、藍線公園膠囊列車、廣安里夜景與週六無人機秀）；Day 2 舊城區與影島線（甘川洞文化村、札嘎其市場、國際市場、白淺灘文化村）；Day 3 機張與市中心（海東龍宮寺、樂天世界或西面田浦咖啡街）。',
    },
    {
      q: '從金海國際機場（PUS）怎麼去西面、海雲台、南浦洞或釜山站？',
      a: '從金海機場站搭乘釜山金海輕軌 3 站至沙上站，透過無障礙電梯轉乘地鐵 2 號線：前往西面站約 20 分鐘，前往廣安站與海雲台站免換車約 45～55 分鐘；前往釜山站、南浦洞則在西面站轉乘地鐵 1 號線即可。',
    },
    {
      q: '帶嬰兒車、大件行李或長輩去釜山，如何查詢地鐵電梯出口與公車免費轉乘？',
      a: 'Stepless 整理了西面站（7/11/12/13 號出口）、釜山站（4/6 號）、海雲台站（1/3 號）、札嘎其站（3/6/10 號）等主要車站的地面直達電梯出口。持 T-money 等交通卡下車刷卡後，30 分鐘內轉乘地鐵與公車享最多 2 次免費轉乘。',
    },
    {
      q: '釜山親子旅遊（推嬰兒車）、孝親遊與輪椅族最推薦哪些無障礙景點？',
      a: '最推薦全程平坦無階梯的海雲台海濱木棧道、冬柏島 APEC 世峰樓步道、廣安里海濱長廊、多大浦海濱公園生態步道、國立海洋博物館與新世界百貨 Centum City。',
    },
  ],
  ZH_CN: [
    {
      q: '釜山自由行三天两夜、四天三晚行程怎么安排最合理？',
      a: '按区域串联最省力：Day 1 东釜山海景线（海云台海水浴场、蓝线公园胶囊小火车、广安里夜景与周六无人机秀）；Day 2 老城区与影岛线（甘川文化村、札嘎其市场、国际市场、影岛白浅滩文化村）；Day 3 机张与市中心（海东龙宫寺、奥西利亚或西面田浦咖啡街）。',
    },
    {
      q: '从金海国际机场（PUS）怎么去西面、海云台、南浦洞或釜山站？',
      a: '从金海机场站乘坐釜山金海轻轨 3 站至沙上站，通过无障碍直梯换乘地铁 2 号线：前往西面站约 20 分钟，前往广安站和海云台站直达约 45～55 分钟；前往釜山站、南浦洞可在西面站换乘地铁 1 号线。',
    },
    {
      q: '带婴儿车、行李箱或父母去釜山旅游，如何查询地铁电梯出口与免费换乘规则？',
      a: 'Stepless 详细标注了西面站（7/11/12/13 号出口）、釜山站（4/6 号）、海云台站（1/3 号）、札嘎其站（3/6/10 号）等核心车站地面直梯出口。持 T-money 等交通卡下车刷卡后，30 分钟内换乘地铁与公交可享最多 2 次免费换乘。',
    },
    {
      q: '带孩子（婴儿车）、带父母长辈或轮椅出行，釜山有哪些无障碍推荐景点？',
      a: '推荐全程平坦无台阶的海云台海滨木栈道、冬柏岛 APEC 世峰楼步道、广安里海滨长廊、多大浦海滨公园生态步道、国立海洋博物馆与新世界百货 Centum City。',
    },
  ],
  ES: [
    {
      q: '¿Cómo organizar un itinerario de 2, 3 o 4 días en Busán?',
      a: 'Lo más práctico es dividir la ruta por zonas: Día 1 en el este de Busán (Playa Haeundae, Sky Capsule de Blueline Park y espectáculo nocturno de drones en Gwangalli); Día 2 en el casco antiguo y Yeongdo (Aldea Cultural de Gamcheon, Mercado Jagalchi, Mercado Gukje y Aldea Huinnyeoul); Día 3 en Gijang (Templo Haedong Yonggungsa) o Seomyeon y la calle de cafés de Jeonpo.',
    },
    {
      q: '¿Cómo ir del Aeropuerto Internacional de Gimhae (PUS) a Haeundae, Seomyeon o la Estación de Busán?',
      a: 'Toma el tren ligero Busan-Gimhae desde el aeropuerto durante 3 paradas hasta la Estación Sasang y haz transbordo por ascensor a la Línea 2 del metro. Llegarás a Seomyeon en unos 20 minutos y a Gwangalli o Haeundae en 45–55 minutos sin cambiar de línea. Para la Estación KTX de Busán o Nampo-dong, cambia a la Línea 1 en Seomyeon.',
    },
    {
      q: '¿Dónde consultar las salidas con ascensor del metro de Busán y los transbordos gratuitos?',
      a: 'Stepless indica los números exactos de salida con ascensor a nivel de calle en las principales estaciones del metro de Busán (Seomyeon Salidas 7/11/12/13, Estación de Busán Salidas 4/6, Haeundae Salidas 1/3). Al validar tu tarjeta T-money o EZL al bajar, dispones de hasta 2 transbordos gratuitos en 30 minutos entre metro y autobús urbano.',
    },
    {
      q: '¿Cuáles son las mejores atracciones sin escalones para cochecitos de bebé y sillas de ruedas en Busán?',
      a: 'Destacan el paseo entarimado de la Playa Haeundae, el sendero costero de la isla Dongbaekseom (Nurimaru APEC House), el paseo marítimo de Gwangalli, el sendero ecológico de Dadaepo, el Museo Marítimo Nacional y Shinsegae Centum City.',
    },
  ],
  FR: [
    {
      q: 'Comment organiser un itinéraire de 2, 3 ou 4 jours à Busan ?',
      a: 'Regroupez vos visites par secteur : Jour 1 à l’est de Busan (plage de Haeundae, Sky Capsule du Blueline Park et spectacle nocturne de drones à Gwangalli) ; Jour 2 dans la vieille ville et à Yeongdo (village culturel de Gamcheon, marché aux poissons de Jagalchi, marché Gukje et village de Huinnyeoul) ; Jour 3 à Gijang (temple Haedong Yonggungsa) ou à Seomyeon et Jeonpo.',
    },
    {
      q: 'Comment rejoindre Haeundae, Seomyeon ou la gare de Busan depuis l’aéroport international de Gimhae (PUS) ?',
      a: 'Prenez le métro léger Busan-Gimhae sur 3 arrêts jusqu’à la station Sasang, puis empruntez l’ascenseur vers la Ligne 2 du métro. Comptez environ 20 minutes jusqu’à Seomyeon et 45 à 55 minutes en trajet direct jusqu’à Gwangalli et Haeundae. Pour la gare KTX de Busan ou Nampo-dong, prenez la correspondance Ligne 1 à Seomyeon.',
    },
    {
      q: 'Comment repérer les sorties avec ascenseur du métro de Busan et profiter des correspondances gratuites ?',
      a: 'Stepless répertorie les sorties équipées d’ascenseurs directs vers la rue dans les principales stations du métro de Busan (Seomyeon sorties 7/11/12/13, Gare de Busan sorties 4/6, Haeundae sorties 1/3). En badgeant votre carte T-money ou EZL à la descente, vous bénéficiez de 2 correspondances gratuites dans les 30 minutes entre métro et bus.',
    },
    {
      q: 'Quels sont les meilleurs lieux accessibles aux poussettes et fauteuils roulants à Busan ?',
      a: 'La promenade en bois de la plage de Haeundae, le sentier côtier de l’île de Dongbaekseom (Nurimaru APEC House), le front de mer de Gwangalli, le sentier écologique de Dadaepo, le Musée Maritime National et Shinsegae Centum City offrent un parcours plat et sans marche.',
    },
  ],
};

export function LocalizedRouteFaqSection({ language }: { language: Language }) {
  const faqs = ROUTE_FAQS_BY_LANG[language] || ROUTE_FAQS_BY_LANG.EN;

  return (
    <section
      id="aeo-qa-section"
      aria-label={pickLang(language, {
        KR: '자주 묻는 질문과 핵심 답변 (부산 여행 & 무장애 교통 Q&A)',
        EN: 'Frequently Asked Questions: Busan Travel & Step-Free Subway',
        JA: 'よくある質問（釜山旅行モデルコース・空港アクセス・地下鉄エレベーターQ&A）',
        ZH_TW: '釜山自由行常見問題 Q&A（行程規劃・機場交通・地鐵電梯）',
        ZH_CN: '釜山自由行常见问题 Q&A（行程规划・机场交通・地铁直梯）',
        ES: 'Preguntas Frecuentes sobre Viajar a Busán y Metro Accesible',
        FR: 'Questions Fréquentes sur un Voyage à Busan et le Métro Accessible',
      })}
      className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 mb-4"
    >
      <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 shadow-2xs text-left">
        <div className="flex items-center gap-2 mb-4">
          <HelpCircle className="w-5 h-5 text-[#8EA85E] shrink-0" />
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
            {pickLang(language, {
              KR: '부산 여행 & 무장애 대중교통 자주 묻는 질문 (FAQ)',
              EN: 'Busan Travel & Step-Free Subway FAQ',
              JA: '釜山旅行＆バリアフリー交通 よくある質問（FAQ）',
              ZH_TW: '釜山自由行＆無障礙交通 常見問題（FAQ）',
              ZH_CN: '釜山自由行＆无障碍交通 常见问题（FAQ）',
              ES: 'Preguntas Frecuentes: Viaje a Busán y Transporte Sin Escalones',
              FR: 'Questions Fréquentes : Voyage à Busan & Transports Sans Marche',
            })}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {faqs.map((item, idx) => (
            <article
              key={idx}
              className="bg-[#FBFBF9] border border-[#E5E2DC] rounded-xl p-4 space-y-1.5"
            >
              <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                Q. {item.q}
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-medium">
                {item.a}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
