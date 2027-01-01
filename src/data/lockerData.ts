import { Language } from '../i18n/dictionary';
import { formatLineLabelI18n } from '../i18n/stationTranslations';

export interface LockerCount {
  small: number;
  med?: number;
  large?: number;
  xlarge?: number;
}

export type StationLockerEntry = Record<string, LockerCount> | LockerCount;

export const STATION_LOCKER_DATA: Record<string, StationLockerEntry> = {
  seomyeon: {
    '1': { small: 38, med: 64, large: 14, xlarge: 46 },
    '2': { small: 58, large: 22, xlarge: 30 }
  },
  suyeong: {
    '2': { small: 10, large: 4, xlarge: 2 },
    '3': { small: 10, large: 6, xlarge: 4 }
  },
  bujeon: {
    '1': { small: 10, med: 12, xlarge: 4 }
  },
  jeonpo: { small: 32, large: 26, xlarge: 14 },
  haeundae: { small: 85, large: 40, xlarge: 29 },
  gwangan: { small: 50, large: 20, xlarge: 10 },
  nampo: { small: 33, med: 46, xlarge: 42 },
  busan: { small: 18, med: 52, large: 6, xlarge: 36 },
  jagalchi: { small: 34, med: 42, large: 4, xlarge: 27 },
  geumnyeonsan: { small: 18, large: 8, xlarge: 4 },
  dongbaek: { small: 12, large: 6, xlarge: 2 },
  bexco: {
    '2': { small: 32, large: 16, xlarge: 12 },
    '동해': { small: 10, large: 4, xlarge: 4 }
  },
  jungang: { small: 24, med: 30, large: 8, xlarge: 16 },
  dadaepo: { small: 30, med: 20, large: 12, xlarge: 18 },
  beomeosa: { small: 16, med: 12, xlarge: 6 },
  'centum-city': { small: 42, med: 24, large: 18, xlarge: 16 },
  sasang: {
    '2': { small: 36, med: 24, large: 14, xlarge: 20 },
    '김해': { small: 20, large: 10, xlarge: 10 }
  },
  toseong: { small: 18, med: 10, large: 6, xlarge: 6 },
  osiria: { small: 24, med: 12, large: 10, xlarge: 8 },
  songjeong: { small: 14, med: 8, large: 6, xlarge: 4 },
  namcheon: { small: 16, med: 8, large: 6, xlarge: 4 },
  oncheonjang: { small: 20, med: 12, large: 6, xlarge: 6 }
};

export const MAJOR_LOCKER_HUB_IDS: readonly string[] = [
  'seomyeon',
  'haeundae',
  'sasang',
  'nampo',
  'busan',
  'jagalchi',
  'centum-city',
  'gwangan',
  'bexco',
  'jungang',
] as const;

export function isMultiLineLockerData(
  data: StationLockerEntry
): data is Record<string, LockerCount> {
  return '1' in data || '2' in data || '3' in data || '동해' in data || '김해' in data;
}

export function sumLockerCount(counts: LockerCount): number {
  return (counts.small || 0) + (counts.med || 0) + (counts.large || 0) + (counts.xlarge || 0);
}

export function getTotalLockerCount(stationId: string): number {
  const data = STATION_LOCKER_DATA[stationId];
  if (!data) return 0;
  if (isMultiLineLockerData(data)) {
    return Object.values(data).reduce((acc, item) => acc + sumLockerCount(item), 0);
  }
  return sumLockerCount(data);
}

export const formatLockerCount = (data: LockerCount, lang: Language): string => {
  const parts: string[] = [];
  if (lang === 'KR') {
    if (data.small) parts.push(`소 ${data.small}`);
    if (data.med) parts.push(`중 ${data.med}`);
    if (data.large) parts.push(`대 ${data.large}`);
    if (data.xlarge) parts.push(`특대 ${data.xlarge}`);
  } else if (lang === 'JA') {
    if (data.small) parts.push(`小型 ${data.small}`);
    if (data.med) parts.push(`中型 ${data.med}`);
    if (data.large) parts.push(`大型 ${data.large}`);
    if (data.xlarge) parts.push(`特大 ${data.xlarge}`);
  } else if (lang === 'ZH_TW' || lang === 'ZH_CN') {
    if (data.small) parts.push(`小 ${data.small}`);
    if (data.med) parts.push(`中 ${data.med}`);
    if (data.large) parts.push(`大 ${data.large}`);
    if (data.xlarge) parts.push(`特大 ${data.xlarge}`);
  } else if (lang === 'ES') {
    if (data.small) parts.push(`Peq. ${data.small}`);
    if (data.med) parts.push(`Med. ${data.med}`);
    if (data.large) parts.push(`Gde. ${data.large}`);
    if (data.xlarge) parts.push(`XL ${data.xlarge}`);
  } else if (lang === 'FR') {
    if (data.small) parts.push(`Petit ${data.small}`);
    if (data.med) parts.push(`Moyen ${data.med}`);
    if (data.large) parts.push(`Grand ${data.large}`);
    if (data.xlarge) parts.push(`XL ${data.xlarge}`);
  } else {
    if (data.small) parts.push(`S ${data.small}`);
    if (data.med) parts.push(`M ${data.med}`);
    if (data.large) parts.push(`L ${data.large}`);
    if (data.xlarge) parts.push(`XL ${data.xlarge}`);
  }
  return parts.join(' ');
};

export const getLockerInfoText = (stationId: string, language: Language): string => {
  const data = STATION_LOCKER_DATA[stationId];
  if (!data) {
    if (language === 'KR') return '있음';
    if (language === 'JA') return 'あり';
    if (language === 'ZH_TW' || language === 'ZH_CN') return '有';
    if (language === 'ES' || language === 'FR') return 'Disponible';
    return 'Available';
  }

  if (isMultiLineLockerData(data)) {
    return Object.entries(data)
      .map(([line, counts]) => {
        const lineStr = formatLineLabelI18n(line, language);
        return `${lineStr}: ${formatLockerCount(counts, language)}`;
      })
      .join(' / ');
  }
  return formatLockerCount(data, language);
};
