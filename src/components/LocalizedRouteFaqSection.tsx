import React from 'react';
import { HelpCircle } from 'lucide-react';
import { STATIONS } from '../data';
import { BUSAN_ITINERARIES } from '../data/itineraries';
import { Language, pickLang } from '../i18n/dictionary';
import { translatePhraseSync } from '../i18n/domLocalizer';
import {
  formatLineLabelI18n,
  getLocalizedStationTitle,
  getStationLocalized,
} from '../i18n/stationTranslations';

interface FaqItem {
  q: string;
  a: string;
}

export interface LocalizedRouteFaqSectionProps {
  language: Language;
  currentTab: string;
  isHomeLanding: boolean;
  searchViewMode: 'INDEX' | 'DETAIL';
  selectedStationId: string;
  tipsSubPage: string;
  selectedItineraryCategory: string | null;
}

const EDITORIAL_COURSE_CATEGORIES = new Set<string>([
  'GOURMET',
  'EXPERIENCE',
  'MARKET',
  'ATTRACTION',
  'DAY',
  '1NIGHT',
  '2NIGHTS',
  '3NIGHTS',
  '4NIGHTS',
  'SUBWAY',
]);

/**
 * Renders strictly topic-specific Q&A items ONLY on:
 * - Station detail pages (`/station/:id`): 2 station-specific elevator/transfer Q&As
 * - Editorial course detail pages (`/tips/courses/:slug`): 1 course-specific route Q&A
 *
 * Returns `null` on policy pages (`/about*`), utility/hub pages (`/search`, `/my-route`, `/tips`, `/tips/courses`),
 * transit tip articles (`/tips/child-free`, `/tips/bus-qr`, `/tips/taxi`, `/tips/transit`), exploration pages,
 * `/schedule`, and `/barrier-free` — preventing unrelated repeated FAQs across pages.
 */
export function LocalizedRouteFaqSection({
  language,
  currentTab,
  isHomeLanding,
  searchViewMode,
  selectedStationId,
  tipsSubPage,
  selectedItineraryCategory,
}: LocalizedRouteFaqSectionProps) {
  const isStationDetail =
    ((currentTab === 'search' && searchViewMode === 'DETAIL') ||
      (currentTab === 'home' && !isHomeLanding)) &&
    Boolean(selectedStationId);

  const isEditorialCourseDetail =
    (currentTab === 'courses' || (currentTab === 'tips' && tipsSubPage === 'courses')) &&
    Boolean(selectedItineraryCategory && EDITORIAL_COURSE_CATEGORIES.has(selectedItineraryCategory));

  let heading = '';
  const faqs: FaqItem[] = [];

  if (isStationDetail) {
    const st = STATIONS.find((s) => s.id === selectedStationId);
    if (!st) return null;

    const stTitle = getLocalizedStationTitle(st, language);
    const loc = getStationLocalized(st, language);
    const lineNames = st.lines.map((l) => formatLineLabelI18n(l, language)).join(' · ');
    const recExits =
      language === 'KR'
        ? st.recommendedExits
        : loc
        ? loc.recommendedExits
        : st.recommendedExitsEn || st.recommendedExits;
    const elevDesc =
      language === 'KR'
        ? st.elevatorLocationDesc
        : loc
        ? loc.elevatorLocationDesc
        : st.elevatorLocationDescEn || st.elevatorLocationDesc;
    const transferDesc =
      language === 'KR'
        ? st.transferRouteDesc
        : loc
        ? loc.transferRouteDesc
        : translatePhraseSync(st.transferRouteDescEn || st.transferRouteDesc, language);
    const precautions =
      language === 'KR'
        ? st.precautions
        : loc
        ? loc.precautions
        : translatePhraseSync(st.precautionsEn || st.precautions, language);

    heading = pickLang(language, {
      KR: `${st.name} 엘리베이터·무장애 환승 핵심 Q&A`,
      EN: `${st.englishName} — Elevator & Step-Free Transfer Q&A`,
      JA: `${stTitle} — エレベーター・バリアフリー乗換 よくある質問`,
      ZH_TW: `${stTitle} — 電梯與無障礙轉乘重點問答`,
      ZH_CN: `${stTitle} — 直梯与无障碍换乘重点问答`,
      ES: `${stTitle} — Preguntas Clave sobre Ascensores y Transbordo`,
      FR: `${stTitle} — Questions Clés sur les Ascenseurs et Correspondances`,
    });

    faqs.push(
      {
        q: pickLang(language, {
          KR: `${st.name}에서 유모차·휠체어·캐리어로 지상에 나가는 엘리베이터는 몇 번 출구에 있나요?`,
          EN: `Which exit has the street-level elevator at ${st.englishName} (${lineNames}) for strollers, wheelchairs, and luggage?`,
          JA: `${stTitle}（${lineNames}）でベビーカー・車椅子・スーツケースが使える地上エレベーターは何番出口ですか？`,
          ZH_TW: `${stTitle}（${lineNames}）適合嬰兒車、輪椅與大型行李箱搭乘的地面電梯在哪個出口？`,
          ZH_CN: `${stTitle}（${lineNames}）适合婴儿车、轮椅与大件行李箱乘坐的地面直梯在哪个出口？`,
          ES: `¿Qué salida tiene ascensor a nivel de calle en ${stTitle} (${lineNames}) para cochecitos, sillas de ruedas y maletas?`,
          FR: `Quelle sortie dispose d’un ascenseur vers la rue à ${stTitle} (${lineNames}) pour poussettes, fauteuils roulants et valises ?`,
        }),
        a: pickLang(language, {
          KR: `${st.name}(${lineNames})의 추천 엘리베이터·무장애 출구는 ${recExits}입니다. ${elevDesc} (역 내 엘리베이터 ${st.elevatorCount}대, 에스컬레이터 ${st.escalatorCount}대 운영)`,
          EN: `At ${st.englishName} (${lineNames}), the recommended step-free elevator/escalator exits are ${recExits}. ${elevDesc} (Equipped with ${st.elevatorCount} elevators and ${st.escalatorCount} escalators.)`,
          JA: `${stTitle}（${lineNames}）の推奨エレベーター・バリアフリー出口は「${recExits}」です。${elevDesc}（構内エレベーター${st.elevatorCount}基・エスカレーター${st.escalatorCount}基完備）`,
          ZH_TW: `${stTitle}（${lineNames}）的推薦電梯與無障礙出口為「${recExits}」。${elevDesc}（站內設有 ${st.elevatorCount} 座電梯與 ${st.escalatorCount} 座電扶梯）`,
          ZH_CN: `${stTitle}（${lineNames}）的推荐直梯与无障碍出口为“${recExits}”。${elevDesc}（站内设有 ${st.elevatorCount} 部电梯与 ${st.escalatorCount} 部自动扶梯）`,
          ES: `En ${stTitle} (${lineNames}), las salidas recomendadas con ascensor son: ${recExits}. ${elevDesc} (Cuenta con ${st.elevatorCount} ascensores y ${st.escalatorCount} escaleras mecánicas).`,
          FR: `À ${stTitle} (${lineNames}), les sorties recommandées avec ascenseur sont : ${recExits}. ${elevDesc} (Équipée de ${st.elevatorCount} ascenseurs et ${st.escalatorCount} escalators).`,
        }),
      },
      {
        q: pickLang(language, {
          KR: `${st.name} 환승 동선과 보행 약자·가족 여행객 이동 시 주의할 점은 무엇인가요?`,
          EN: `What is the step-free transfer route and traveler tip at ${st.englishName}?`,
          JA: `${stTitle}での階段なし乗換ルートと移動時の注意点は？`,
          ZH_TW: `${stTitle}的無階梯轉乘動線與無障礙通行注意事項是什麼？`,
          ZH_CN: `${stTitle}的无台阶换乘路线与无障碍出行注意事项是什么？`,
          ES: `¿Cuál es la ruta de transbordo sin escalones y qué consejos seguir en ${stTitle}?`,
          FR: `Quel est l’itinéraire de correspondance sans marche et les conseils pratiques à ${stTitle} ?`,
        }),
        a: `${transferDesc} ${precautions}`.trim(),
      }
    );
  } else if (isEditorialCourseDetail && selectedItineraryCategory) {
    const course = BUSAN_ITINERARIES.find((c) => c.category === selectedItineraryCategory);
    if (!course) return null;

    const courseTitle =
      language === 'KR' ? course.titleKo : translatePhraseSync(course.titleEn, language);
    const stopNames = course.steps
      .slice(0, 6)
      .map((s) => (language === 'KR' ? s.titleKo : translatePhraseSync(s.titleEn, language)))
      .join(' → ');
    const tipText =
      language === 'KR' ? course.overallTipKo : translatePhraseSync(course.overallTipEn, language);

    heading = pickLang(language, {
      KR: `${courseTitle} — 핵심 동선 Q&A`,
      EN: `${courseTitle} — Key Route Q&A`,
      JA: `${courseTitle} — コース巡り順 Q&A`,
      ZH_TW: `${courseTitle} — 路線重點問答`,
      ZH_CN: `${courseTitle} — 路线重点问答`,
      ES: `${courseTitle} — Pregunta Clave del Recorrido`,
      FR: `${courseTitle} — Question Clé de l’Itinéraire`,
    });

    faqs.push({
      q: pickLang(language, {
        KR: `${courseTitle}의 핵심 방문 순서와 무장애 이동 팁은 무엇인가요?`,
        EN: `What is the recommended route and step-free transit tip for ${courseTitle}?`,
        JA: `「${courseTitle}」のおすすめ巡り順とバリアフリー移動のコツは？`,
        ZH_TW: `「${courseTitle}」的推薦順遊路線與無障礙交通秘訣是什麼？`,
        ZH_CN: `“${courseTitle}”的推荐顺游路线与无障碍交通秘诀是什么？`,
        ES: `¿Cuál es el recorrido recomendado y el consejo de transporte para ${courseTitle}?`,
        FR: `Quel est le parcours recommandé et l’astuce transport pour ${courseTitle} ?`,
      }),
      a: `${stopNames ? `${stopNames}. ` : ''}${tipText}`.trim(),
    });
  }

  if (faqs.length === 0) {
    return null;
  }

  return (
    <section
      id="aeo-qa-section"
      aria-label={heading}
      className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 mb-4"
    >
      <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5 sm:p-6 shadow-2xs text-left">
        <div className="flex items-center gap-2 mb-4">
          <HelpCircle className="w-5 h-5 text-[#8EA85E] shrink-0" />
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
            {heading}
          </h2>
        </div>
        <div className={`grid grid-cols-1 ${faqs.length > 1 ? 'md:grid-cols-2' : ''} gap-3 sm:gap-4`}>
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
