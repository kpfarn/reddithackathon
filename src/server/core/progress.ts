import type {
  DayProgress,
  ReviewWord,
  StepStatus,
  WordProgress,
} from '../../shared/api';
import { getCountryMeta, type WordEntry } from '../../shared/content';
import {
  STEP_ORDER,
  getAnswerField,
  getIsGrandBoss,
} from '../../shared/game';
import type { StoredDayState } from './storage';

const toStatus = (value: boolean | undefined): StepStatus => {
  if (value === undefined) return 'unanswered';
  return value ? 'correct' : 'wrong';
};

export const buildWordProgress = (
  entry: WordEntry,
  answers: ReadonlyMap<string, boolean>
): WordProgress => {
  const origin = answers.get(getAnswerField(entry.id, 'origin'));
  const meaning = answers.get(getAnswerField(entry.id, 'meaning'));
  const country = answers.get(getAnswerField(entry.id, 'country'));
  const countryMeta = getCountryMeta(entry.countryCode);

  return {
    origin: toStatus(origin),
    meaning: toStatus(meaning),
    country: toStatus(country),
    reveals: {
      origin: origin === undefined ? null : entry.language,
      meaning: meaning === undefined ? null : entry.literal,
      country: country === undefined ? null : countryMeta.name,
    },
  };
};

export const isWordComplete = (
  words: readonly WordEntry[],
  answers: ReadonlyMap<string, boolean>,
  index: number
): boolean => {
  const word = words[index];
  if (!word) return false;
  return STEP_ORDER.every((step) =>
    answers.has(getAnswerField(word.id, step))
  );
};

export const isAwaitingDecision = (
  words: readonly WordEntry[],
  state: StoredDayState
): boolean =>
  state.settledWords === state.wordIndex &&
  state.wordIndex < 2 &&
  isWordComplete(words, state.answers, state.wordIndex);

export const buildDayProgress = (
  words: readonly WordEntry[],
  state: StoredDayState,
  dayKey: string
): DayProgress => {
  const awaitingDecision = isAwaitingDecision(words, state);
  const isBoss = state.wordIndex === 2;
  const isGrandBoss = isBoss && getIsGrandBoss(dayKey);

  return {
    words: Object.fromEntries(
      words.map((word) => [word.id, buildWordProgress(word, state.answers)])
    ),
    correctSteps: state.correctSteps,
    completed: state.completed,
    cargo: state.cargo,
    banked: state.banked,
    wordIndex: state.wordIndex,
    settledWords: state.settledWords,
    awaitingDecision,
    dailyTotal: state.completed ? state.banked : state.banked + state.cargo,
    isBoss,
    isGrandBoss,
  };
};

export const buildReview = (
  words: readonly WordEntry[],
  state: StoredDayState
): ReviewWord[] =>
  words.map((entry) => {
    const country = getCountryMeta(entry.countryCode);
    return {
      word: entry.word,
      language: entry.language,
      literal: entry.literal,
      countryCode: entry.countryCode,
      countryName: country.name,
      flag: country.flag,
      note: entry.note,
      progress: buildWordProgress(entry, state.answers),
    };
  });
