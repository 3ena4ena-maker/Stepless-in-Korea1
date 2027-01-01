import React from 'react';
import { Language } from '../i18n/dictionary';
import { formatLineLabelI18n } from '../i18n/stationTranslations';
import {
  LockerCount,
  STATION_LOCKER_DATA,
  MAJOR_LOCKER_HUB_IDS,
  isMultiLineLockerData,
  getTotalLockerCount,
  formatLockerCount,
  getLockerInfoText,
} from './lockerData';

export type { LockerCount };
export {
  STATION_LOCKER_DATA,
  MAJOR_LOCKER_HUB_IDS,
  getTotalLockerCount,
  formatLockerCount,
  getLockerInfoText,
};

export const getLineColor = (line: string): string => {
  switch (line) {
    case '1':
      return '#F06A00';
    case '2':
      return '#2DA643';
    case '3':
      return '#BB8C00';
    case '4':
      return '#005BAB';
    case '동해':
      return '#004960';
    case '김해':
    case '부산김해':
      return '#6B4BA3';
    default:
      return '#004481';
  }
};

export const renderLockerBadges = (data: LockerCount, lang: Language): React.ReactNode => {
  const categories = [
    { 
      key: 'small', 
      labels: { KR: '소형', EN: 'S', JA: '小型', ZH_TW: '小型', ZH_CN: '小型', ES: 'Peq.', FR: 'Petit' },
      badgeClass: 'bg-[#F2F8F4] border-[#D4EAD9]', 
      numClass: 'text-[#1B5E20]',
      labelClass: 'text-[#2D7344]'
    },
    { 
      key: 'med', 
      labels: { KR: '중형', EN: 'M', JA: '中型', ZH_TW: '中型', ZH_CN: '中型', ES: 'Med.', FR: 'Moyen' },
      badgeClass: 'bg-[#F1F6FB] border-[#D3E3F2]', 
      numClass: 'text-[#1E4976]',
      labelClass: 'text-[#2B6094]'
    },
    { 
      key: 'large', 
      labels: { KR: '대형', EN: 'L', JA: '大型', ZH_TW: '大型', ZH_CN: '大型', ES: 'Gde.', FR: 'Grand' },
      badgeClass: 'bg-[#FDF7EE] border-[#F5E5C9]', 
      numClass: 'text-[#7A450A]',
      labelClass: 'text-[#9A5B13]'
    },
    { 
      key: 'xlarge', 
      labels: { KR: '특대', EN: 'XL', JA: '特大', ZH_TW: '特大', ZH_CN: '特大', ES: 'XL', FR: 'XL' },
      badgeClass: 'bg-[#FDF2F4] border-[#F7D3D9]', 
      numClass: 'text-[#931D38]',
      labelClass: 'text-[#B8324F]'
    },
  ] as const;

  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 justify-start" translate="no" data-no-localize="true">
      {categories.map(({ key, labels, badgeClass, numClass, labelClass }) => {
        const val = data[key];
        if (!val) return null;
        const label = labels[lang] || labels.EN;
        return (
          <span 
            key={key} 
            className={`inline-flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-lg text-xs font-bold border ${badgeClass} shadow-2xs whitespace-nowrap`}
          >
            <span className={`font-semibold text-[11px] ${labelClass}`}>{label}</span>
            <span className={`font-black text-xs sm:text-sm tracking-tight ${numClass}`}>{val}</span>
          </span>
        );
      })}
    </div>
  );
};

export const renderLockerInfo = (stationId: string, language: Language): React.ReactNode => {
  const data = STATION_LOCKER_DATA[stationId];
  if (!data) {
    return (
      <div className="flex items-center py-1 text-slate-400 font-medium text-xs">
        {language === 'KR'
          ? '역내 보관함 정보 미비 / 현장 확인 필요'
          : language === 'JA'
          ? '構内コインロッカー情報なし / 現地確認'
          : language === 'ZH_TW'
          ? '站內寄物櫃資訊準備中 / 請於現場確認'
          : language === 'ZH_CN'
          ? '站内寄存柜信息准备中 / 请于现场确认'
          : language === 'ES'
          ? 'Información de consignas no disponible / Verificar en estación'
          : language === 'FR'
          ? 'Information consignes non disponible / Vérifier sur place'
          : 'No locker data available'}
      </div>
    );
  }

  if (isMultiLineLockerData(data)) {
    return (
      <div className="flex flex-col gap-2 w-full">
        {Object.entries(data).map(([line, counts]) => {
          const lineStr = formatLineLabelI18n(line, language);
          return (
            <div key={line} className="flex flex-wrap sm:flex-nowrap items-center justify-start gap-2 sm:gap-3 w-full pb-1.5 last:pb-0 border-b border-dashed border-slate-200/60 last:border-0">
              <span 
                className="text-xs sm:text-[13px] font-black shrink-0 whitespace-nowrap self-start sm:self-center tracking-tight"
                style={{ color: getLineColor(line) }}
              >
                {lineStr}
              </span>
              {renderLockerBadges(counts, language)}
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div className="flex justify-start w-full">
      {renderLockerBadges(data, language)}
    </div>
  );
};
