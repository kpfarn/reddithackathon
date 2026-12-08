/**
 * Mother Tongue content bank.
 *
 * Etymologies are deliberately short and simplified. The `literal` field is
 * the older sense of the word, not a full dictionary definition. When a word's
 * origin is disputed, the note says so instead of pretending certainty.
 */

import { BASE_WORDS } from './baseWords';
import { EXTRA_WORDS } from './extraWords';

export type Region = 'Americas' | 'Europe' | 'Africa' | 'Asia' | 'Oceania';

export type CountryMeta = {
  code: string;
  name: string;
  flag: string;
  region: Region;
};

export type WordEntry = {
  id: string;
  word: string;
  language: string;
  family: string;
  countryCode: string;
  threadId: string;
  literal: string;
  note: string;
};

export type CountryContent = CountryMeta & {
  threads: {
    id: string;
    language: string;
    wordCount: number;
  }[];
};

export const REGION_ORDER: Region[] = [
  'Americas',
  'Europe',
  'Africa',
  'Asia',
  'Oceania',
];

export const COUNTRY_LIST: CountryMeta[] = [
  // Americas
  { code: 'ca', name: 'Canada', flag: '🇨🇦', region: 'Americas' },
  { code: 'gl', name: 'Greenland', flag: '🇬🇱', region: 'Americas' },
  { code: 'mx', name: 'Mexico', flag: '🇲🇽', region: 'Americas' },
  { code: 'ht', name: 'Haiti', flag: '🇭🇹', region: 'Americas' },
  { code: 'pe', name: 'Peru', flag: '🇵🇪', region: 'Americas' },
  { code: 'br', name: 'Brazil', flag: '🇧🇷', region: 'Americas' },

  // Europe
  { code: 'fi', name: 'Finland', flag: '🇫🇮', region: 'Europe' },
  { code: 'ru', name: 'Russia', flag: '🇷🇺', region: 'Europe' },
  { code: 'cz', name: 'Czechia', flag: '🇨🇿', region: 'Europe' },
  { code: 'de', name: 'Germany', flag: '🇩🇪', region: 'Europe' },
  { code: 'fr', name: 'France', flag: '🇫🇷', region: 'Europe' },
  { code: 'es', name: 'Spain', flag: '🇪🇸', region: 'Europe' },
  { code: 'it', name: 'Italy', flag: '🇮🇹', region: 'Europe' },
  { code: 'gr', name: 'Greece', flag: '🇬🇷', region: 'Europe' },
  { code: 'ie', name: 'Ireland', flag: '🇮🇪', region: 'Europe' },
  { code: 'se', name: 'Sweden', flag: '🇸🇪', region: 'Europe' },
  { code: 'nl', name: 'Netherlands', flag: '🇳🇱', region: 'Europe' },
  { code: 'no', name: 'Norway', flag: '🇳🇴', region: 'Europe' },
  { code: 'is', name: 'Iceland', flag: '🇮🇸', region: 'Europe' },

  // Africa
  { code: 'ke', name: 'Kenya', flag: '🇰🇪', region: 'Africa' },
  { code: 'ao', name: 'Angola', flag: '🇦🇴', region: 'Africa' },
  { code: 'za', name: 'South Africa', flag: '🇿🇦', region: 'Africa' },

  // Asia
  { code: 'iq', name: 'Iraq', flag: '🇮🇶', region: 'Asia' },
  { code: 'ir', name: 'Iran', flag: '🇮🇷', region: 'Asia' },
  { code: 'in', name: 'India', flag: '🇮🇳', region: 'Asia' },
  { code: 'pk', name: 'Pakistan', flag: '🇵🇰', region: 'Asia' },
  { code: 'bd', name: 'Bangladesh', flag: '🇧🇩', region: 'Asia' },
  { code: 'cn', name: 'China', flag: '🇨🇳', region: 'Asia' },
  { code: 'jp', name: 'Japan', flag: '🇯🇵', region: 'Asia' },
  { code: 'kr', name: 'South Korea', flag: '🇰🇷', region: 'Asia' },
  { code: 'id', name: 'Indonesia', flag: '🇮🇩', region: 'Asia' },
  { code: 'il', name: 'Israel', flag: '🇮🇱', region: 'Asia' },

  // Oceania
  { code: 'au', name: 'Australia', flag: '🇦🇺', region: 'Oceania' },
  { code: 'nz', name: 'New Zealand', flag: '🇳🇿', region: 'Oceania' },
];

const COUNTRY_BY_CODE = new Map(COUNTRY_LIST.map((c) => [c.code, c]));

export const getCountryMeta = (code: string): CountryMeta => {
  const country = COUNTRY_BY_CODE.get(code);
  if (country) return country;
  return { code, name: code.toUpperCase(), flag: '🏳️', region: 'Asia' };
};

export const WORDS: WordEntry[] = [...BASE_WORDS, ...EXTRA_WORDS];

const threadsByCountry = new Map<
  string,
  Map<string, { id: string; language: string; wordCount: number }>
>();

for (const word of WORDS) {
  const threads =
    threadsByCountry.get(word.countryCode) ??
    new Map<string, { id: string; language: string; wordCount: number }>();
  const existing = threads.get(word.threadId);
  if (existing) {
    existing.wordCount += 1;
  } else {
    threads.set(word.threadId, {
      id: word.threadId,
      language: word.language,
      wordCount: 1,
    });
  }
  threadsByCountry.set(word.countryCode, threads);
}

export const COUNTRIES: CountryContent[] = COUNTRY_LIST.flatMap((meta) => {
  const threads = threadsByCountry.get(meta.code);
  if (!threads) return [];
  return [{ ...meta, threads: [...threads.values()] }];
});

export const TOTAL_THREADS = COUNTRIES.reduce(
  (total, country) => total + country.threads.length,
  0
);

export const TOTAL_WORDS = WORDS.length;

export const getWord = (id: string): WordEntry | undefined =>
  WORDS.find((word) => word.id === id);
