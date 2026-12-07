import {
  COUNTRIES,
  REGION_ORDER,
  TOTAL_THREADS,
  WORDS,
  getCountryMeta,
  type WordEntry,
} from './content';
import type {
  AtlasSummary,
  AtlasTarget,
  CountryProgress,
  DailyWord,
  DayProgress,
  GuessStep,
} from './api';

const MS_PER_DAY = 86_400_000;
const LAUNCH_DAY = '2026-12-05';
const WORDS_PER_DAY = 3;

export const CARGO_START = 100;
export const CARGO_FLOOR = 25;
export const TARGET_BONUS_PERCENT = 25;

export type CargoMultipliers = {
  gain: number;
  loss: number;
};

export const getIsGrandBoss = (dayKey: string): boolean => {
  const date = new Date(`${dayKey}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.getUTCDay() === 0;
};

export const getCargoMultipliers = (
  isBoss: boolean,
  isGrandBoss: boolean
): CargoMultipliers => {
  if (!isBoss) return { gain: 1.5, loss: 0.7 };
  return isGrandBoss ? { gain: 2, loss: 0.5 } : { gain: 1.75, loss: 0.5 };
};

export const formatCargo = (value: number): string =>
  Math.round(value).toLocaleString('en-US');

export type CargoChange = {
  nextCargo: number;
  delta: number;
  targetBonus: number;
};

export const applyCargoChange = (
  cargo: number,
  correct: boolean,
  isBoss: boolean,
  isGrandBoss: boolean,
  targetBonusPercent = 0
): CargoChange => {
  const { gain, loss } = getCargoMultipliers(isBoss, isGrandBoss);
  const grownCargo = correct
    ? Math.round(cargo * gain)
    : Math.max(CARGO_FLOOR, Math.round(cargo * loss));
  const targetBonus =
    correct && targetBonusPercent > 0
      ? Math.round(cargo * (targetBonusPercent / 100))
      : 0;
  const nextCargo = grownCargo + targetBonus;
  return {
    nextCargo,
    delta: nextCargo - cargo,
    targetBonus,
  };
};

export const STEP_ORDER: GuessStep[] = ['origin', 'meaning', 'country'];

export const getDayKey = (date = new Date()): string =>
  date.toISOString().slice(0, 10);

export const getPreviousDayKey = (dayKey: string): string => {
  const date = new Date(`${dayKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return getDayKey(date);
};

export const getPuzzleNumber = (dayKey: string): number => {
  const launch = Date.parse(`${LAUNCH_DAY}T00:00:00.000Z`);
  const day = Date.parse(`${dayKey}T00:00:00.000Z`);
  if (Number.isNaN(day)) return 1;
  return Math.max(1, Math.floor((day - launch) / MS_PER_DAY) + 1);
};

export const hashString = (value: string): number => {
  let hash = 2_166_136_261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16_777_619);
  }
  return hash >>> 0;
};

export const mulberry32 = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
};

export const shuffle = <T>(items: readonly T[], rng: () => number): T[] => {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rng() * (index + 1));
    const current = result[index];
    const swap = result[swapIndex];
    if (current === undefined || swap === undefined) continue;
    result[index] = swap;
    result[swapIndex] = current;
  }
  return result;
};

export const unique = <T>(items: readonly T[]): T[] => [...new Set(items)];

const ALL_LANGUAGES = unique(WORDS.map((word) => word.language));
const ALL_LITERALS = unique(WORDS.map((word) => word.literal));

export type DailyPuzzle = {
  dayKey: string;
  puzzleNumber: number;
  words: WordEntry[];
};

export const buildDailyPuzzle = (dayKey: string): DailyPuzzle => {
  const rng = mulberry32(hashString(`${dayKey}:daily`));
  const shuffled = shuffle(WORDS, rng);
  const picked: WordEntry[] = [];
  const countries = new Set<string>();
  const languages = new Set<string>();

  for (const word of shuffled) {
    if (picked.length >= WORDS_PER_DAY) break;
    if (countries.has(word.countryCode) || languages.has(word.language)) {
      continue;
    }
    picked.push(word);
    countries.add(word.countryCode);
    languages.add(word.language);
  }

  // Relax the uniqueness rule if the bank is ever too small.
  for (const word of shuffled) {
    if (picked.length >= WORDS_PER_DAY) break;
    if (picked.some((entry) => entry.id === word.id)) continue;
    picked.push(word);
  }

  return {
    dayKey,
    puzzleNumber: getPuzzleNumber(dayKey),
    words: picked,
  };
};

export const buildOriginOptions = (
  entry: WordEntry,
  dayKey: string
): string[] => {
  const rng = mulberry32(hashString(`${dayKey}:${entry.id}:origin`));
  const others = ALL_LANGUAGES.filter(
    (language) => language !== entry.language
  );
  const picks = shuffle(others, rng).slice(0, 3);
  return shuffle([entry.language, ...picks], rng);
};

export const buildMeaningOptions = (
  entry: WordEntry,
  dayKey: string
): string[] => {
  const rng = mulberry32(hashString(`${dayKey}:${entry.id}:meaning`));
  const others = ALL_LITERALS.filter((literal) => literal !== entry.literal);
  const picks = shuffle(others, rng).slice(0, 3);
  return shuffle([entry.literal, ...picks], rng);
};

export const buildCountryOptions = (
  entry: WordEntry,
  dayKey: string
): string[] => {
  const rng = mulberry32(hashString(`${dayKey}:${entry.id}:country`));
  const home = getCountryMeta(entry.countryCode);
  const sameRegion = COUNTRIES.filter(
    (country) => country.region === home.region && country.code !== home.code
  );
  const otherRegions = COUNTRIES.filter(
    (country) => country.region !== home.region && country.code !== home.code
  );
  const picks = [
    ...shuffle(sameRegion, rng),
    ...shuffle(otherRegions, rng),
  ].slice(0, 5);
  return shuffle([home.code, ...picks.map((country) => country.code)], rng);
};

export const toDailyWord = (entry: WordEntry, dayKey: string): DailyWord => {
  const country = getCountryMeta(entry.countryCode);
  return {
    id: entry.id,
    word: entry.word,
    family: entry.family,
    region: country.region,
    originOptions: buildOriginOptions(entry, dayKey),
    meaningOptions: buildMeaningOptions(entry, dayKey),
    countryOptions: buildCountryOptions(entry, dayKey),
  };
};

export const getCountriesProgress = (
  discovered: ReadonlySet<string>
): CountryProgress[] =>
  COUNTRIES.map((country) => {
    const threads = country.threads.map((thread) => ({
      ...thread,
      discovered: discovered.has(thread.id),
    }));
    const found = threads.filter((thread) => thread.discovered).length;
    return {
      code: country.code,
      name: country.name,
      flag: country.flag,
      region: country.region,
      threads,
      discovered: found,
      total: threads.length,
    };
  }).sort((left, right) => {
    const regionDelta =
      REGION_ORDER.indexOf(left.region) - REGION_ORDER.indexOf(right.region);
    if (regionDelta !== 0) return regionDelta;
    return left.name.localeCompare(right.name);
  });

export const getAnswerField = (wordId: string, step: GuessStep): string =>
  `${wordId}:${step}`;

export const getStepAnswer = (entry: WordEntry, step: GuessStep): string => {
  if (step === 'origin') return entry.language;
  if (step === 'meaning') return entry.literal;
  return entry.countryCode;
};

export const getStepAnswerLabel = (
  entry: WordEntry,
  step: GuessStep
): string => {
  if (step === 'country') {
    const country = getCountryMeta(entry.countryCode);
    return `${country.flag} ${country.name}`;
  }
  return getStepAnswer(entry, step);
};

export const countCorrect = (
  words: readonly WordEntry[],
  answers: ReadonlyMap<string, boolean>
): number => {
  let total = 0;
  for (const word of words) {
    for (const step of STEP_ORDER) {
      if (answers.get(`${word.id}:${step}`) === true) total += 1;
    }
  }
  return total;
};

export const allAnswered = (
  words: readonly WordEntry[],
  answers: ReadonlyMap<string, boolean>
): boolean =>
  words.every((word) =>
    STEP_ORDER.every((step) => answers.has(`${word.id}:${step}`))
  );

export const formatShareText = (
  puzzleNumber: number,
  words: readonly WordEntry[],
  progress: DayProgress,
  atlas: AtlasSummary,
  community?: string
): string => {
  const rows = words.map((word) => {
    const wordProgress = progress.words[word.id];
    return STEP_ORDER.map((step) => {
      const status = wordProgress?.[step] ?? 'unanswered';
      if (status === 'correct') return '🟩';
      if (status === 'wrong') return '🟥';
      return '⬜';
    }).join('');
  });
  return [
    `Mother Tongue #${puzzleNumber} · ${formatCargo(progress.dailyTotal)} cargo`,
    ...rows,
    `${progress.correctSteps}/9 correct · Atlas ${atlas.discovered}/${atlas.total}${
      community ? ` · r/${community}` : ''
    }`,
  ].join('\n');
};

export const getAtlasPercent = (atlas: AtlasSummary): number => {
  if (atlas.total === 0) return 0;
  return Math.round((atlas.discovered / atlas.total) * 100);
};

export const getCountryPercent = (country: CountryProgress): number => {
  if (country.total === 0) return 0;
  return Math.round((country.discovered / country.total) * 100);
};

export const getTargetPercent = (target: AtlasTarget): number => {
  if (target.total === 0) return 0;
  return Math.round((target.discovered / target.total) * 100);
};

export const TOTAL_ATLAS_THREADS = TOTAL_THREADS;
