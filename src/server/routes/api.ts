import { Hono } from 'hono';
import { context } from '@devvit/web/server';
import type {
  AtlasResponse,
  ErrorResponse,
  FinishResponse,
  GuessRequest,
  GuessResponse,
  GuessStep,
  InitResponse,
  StreakInfo,
  TeaserResponse,
} from '../../shared/api';
import { getCountryMeta, getWord } from '../../shared/content';
import {
  STEP_ORDER,
  allAnswered,
  applyCrateChange,
  buildDailyPuzzle,
  countCorrect,
  formatShareText,
  getAnswerField,
  getCountriesProgress,
  getDayKey,
  getStepAnswer,
  getStepAnswerLabel,
  toDailyWord,
} from '../../shared/game';
import {
  buildDayProgress,
  buildReview,
  isWordComplete,
} from '../core/progress';
import {
  discoverThread,
  getAtlasState,
  getAtlasSummary,
  getLeaderboard,
  getRankForUser,
  getStats,
  getStreak,
  loadDayState,
  recordFinish,
  saveAnswer,
  type StoredDayState,
} from '../core/storage';
import { getDailyTarget } from '../core/target';

export const api = new Hono();

api.onError((error, c) => {
  console.error('Mother Tongue API error:', error);
  return c.json<ErrorResponse>(
    {
      type: 'error',
      status: 'error',
      message: 'Something went wrong. Try again in a moment.',
    },
    500
  );
});

const getDayKeyFromContext = (): string => {
  const postData = context.postData;
  if (postData && typeof postData.dayKey === 'string') {
    return postData.dayKey;
  }
  return getDayKey();
};

const isGuessStep = (value: string): value is GuessStep =>
  value === 'origin' || value === 'meaning' || value === 'country';

const getPlayer = (): { userId: string; username: string } | null => {
  const userId = context.userId;
  if (!userId) return null;
  return { userId, username: context.username ?? 'redditor' };
};

api.get('/init', async (c) => {
  const player = getPlayer();
  if (!player) {
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message: 'Log in to play Mother Tongue.',
      },
      401
    );
  }

  const dayKey = getDayKeyFromContext();
  const puzzle = buildDailyPuzzle(dayKey);
  const [state, atlasState, streak, leaderboard, stats, rank] =
    await Promise.all([
      loadDayState(dayKey, player.userId),
      getAtlasState(),
      getStreak(player.userId),
      getLeaderboard(dayKey),
      getStats(),
      getRankForUser(dayKey, player.userId),
    ]);
  const target = await getDailyTarget(dayKey, atlasState.discovered);

  return c.json<InitResponse>({
    type: 'init',
    dayKey,
    puzzleNumber: puzzle.puzzleNumber,
    username: player.username,
    words: puzzle.words.map((word) => toDailyWord(word, dayKey)),
    countries: getCountriesProgress(atlasState.discovered),
    atlas: atlasState.summary,
    target,
    progress: buildDayProgress(puzzle.words, state, dayKey),
    streak,
    leaderboard,
    rank,
    stats,
  });
});

api.get('/teaser', async (c) => {
  const dayKey = getDayKeyFromContext();
  const puzzle = buildDailyPuzzle(dayKey);
  const player = getPlayer();
  const [atlasState, streak, rank] = await Promise.all([
    getAtlasState(),
    player ? getStreak(player.userId) : Promise.resolve({ count: 0, best: 0 }),
    player ? getRankForUser(dayKey, player.userId) : Promise.resolve(null),
  ]);
  const target = await getDailyTarget(dayKey, atlasState.discovered);

  return c.json<TeaserResponse>({
    type: 'teaser',
    dayKey,
    puzzleNumber: puzzle.puzzleNumber,
    word: puzzle.words[0]?.word ?? 'hello',
    atlas: atlasState.summary,
    target,
    streak,
    rank,
  });
});

api.post('/guess', async (c) => {
  const player = getPlayer();
  if (!player) {
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message: 'Log in to play Mother Tongue.',
      },
      401
    );
  }

  const body = await c.req.json<GuessRequest>();
  if (
    typeof body.wordId !== 'string' ||
    typeof body.guess !== 'string' ||
    typeof body.step !== 'string' ||
    !isGuessStep(body.step)
  ) {
    return c.json<ErrorResponse>(
      { type: 'error', status: 'error', message: 'Invalid guess.' },
      400
    );
  }

  const dayKey = getDayKeyFromContext();
  const puzzle = buildDailyPuzzle(dayKey);
  const entry = getWord(body.wordId);
  if (!entry) {
    return c.json<ErrorResponse>(
      { type: 'error', status: 'error', message: 'Unknown word.' },
      400
    );
  }

  const state = await loadDayState(dayKey, player.userId);
  if (state.completed) {
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message: 'Today’s route is already finished.',
      },
      400
    );
  }

  const activeWord = puzzle.words[state.wordIndex];
  if (!activeWord || activeWord.id !== entry.id) {
    return c.json<ErrorResponse>(
      { type: 'error', status: 'error', message: 'That word is not active.' },
      400
    );
  }

  const activeStep = STEP_ORDER.find(
    (step) => !state.answers.has(getAnswerField(entry.id, step))
  );
  if (!activeStep || activeStep !== body.step) {
    return c.json<ErrorResponse>(
      { type: 'error', status: 'error', message: 'That layover is closed.' },
      400
    );
  }

  const atlasState = await getAtlasState();
  const target = await getDailyTarget(dayKey, atlasState.discovered);

  const correct = body.guess.trim() === getStepAnswer(entry, body.step);
  const crateChange = applyCrateChange(
    state.cargo,
    correct,
    correct && body.step === 'country' && entry.countryCode === target.code
  );
  const nextCargo = crateChange.nextCargo;
  const nextCorrectSteps = state.correctSteps + (correct ? 1 : 0);
  const nextAnswers = new Map(state.answers);
  nextAnswers.set(getAnswerField(entry.id, body.step), correct);
  const wordComplete = isWordComplete(
    puzzle.words,
    nextAnswers,
    state.wordIndex
  );
  const advance = wordComplete && state.wordIndex < 2;
  const nextWordIndex = advance ? state.wordIndex + 1 : state.wordIndex;
  const nextSettledWords = advance
    ? state.settledWords + 1
    : state.settledWords;

  await saveAnswer(
    dayKey,
    player.userId,
    entry.id,
    body.step,
    correct,
    nextCorrectSteps,
    nextCargo,
    nextWordIndex,
    nextSettledWords,
    state.startedAt
  );

  let country: GuessResponse['country'] = null;
  let atlas = atlasState.summary;
  let updatedTarget = target;

  if (body.step === 'country') {
    await discoverThread(entry, player.username, dayKey);
    const newAtlasState = await getAtlasState();
    atlas = newAtlasState.summary;
    country =
      getCountriesProgress(newAtlasState.discovered).find(
        (item) => item.code === entry.countryCode
      ) ?? null;
    updatedTarget = await getDailyTarget(dayKey, newAtlasState.discovered);
  }

  const nextState: StoredDayState = {
    ...state,
    answers: nextAnswers,
    correctSteps: nextCorrectSteps,
    cargo: nextCargo,
    wordIndex: nextWordIndex,
    settledWords: nextSettledWords,
  };
  const home = getCountryMeta(entry.countryCode);

  return c.json<GuessResponse>({
    type: 'guess',
    correct,
    step: body.step,
    answer: getStepAnswer(entry, body.step),
    answerLabel:
      body.step === 'country'
        ? `${home.flag} ${home.name}`
        : getStepAnswerLabel(entry, body.step),
    note: entry.note,
    delta: crateChange.delta,
    targetBonus: crateChange.targetBonus,
    progress: buildDayProgress(puzzle.words, nextState, dayKey),
    country,
    atlas,
    target: updatedTarget,
    wordComplete,
    awaitingDecision: false,
    completed: false,
  });
});

api.post('/finish', async (c) => {
  const player = getPlayer();
  if (!player) {
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message: 'Log in to play Mother Tongue.',
      },
      401
    );
  }

  const dayKey = getDayKeyFromContext();
  const puzzle = buildDailyPuzzle(dayKey);
  const state = await loadDayState(dayKey, player.userId);

  if (!allAnswered(puzzle.words, state.answers)) {
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message: 'Finish all three deliveries first.',
      },
      400
    );
  }

  const correctSteps = countCorrect(puzzle.words, state.answers);
  let totalCargo: number;
  let rank: number | null;
  let streak: StreakInfo;

  if (state.completed) {
    totalCargo = state.cargo;
    [rank, streak] = await Promise.all([
      getRankForUser(dayKey, player.userId),
      getStreak(player.userId),
    ]);
  } else {
    totalCargo = state.cargo;
    const finished = await recordFinish(
      dayKey,
      player.userId,
      player.username,
      totalCargo,
      correctSteps,
      dayKey === getDayKey()
    );
    rank = finished.rank;
    streak = finished.streak;
  }

  const completedState: StoredDayState = {
    ...state,
    correctSteps,
    completed: true,
    cargo: totalCargo,
    banked: 0,
    wordIndex: 3,
    settledWords: 3,
  };
  const progress = buildDayProgress(puzzle.words, completedState, dayKey);
  const atlas = await getAtlasSummary();
  const target = await getDailyTarget(dayKey);
  const [leaderboard, review, stats] = await Promise.all([
    getLeaderboard(dayKey),
    Promise.resolve(buildReview(puzzle.words, state)),
    getStats(),
  ]);

  return c.json<FinishResponse>({
    type: 'finish',
    cargo: totalCargo,
    correctSteps,
    banked: 0,
    rank,
    streak,
    atlas,
    target,
    shareText: formatShareText(
      puzzle.puzzleNumber,
      puzzle.words,
      progress,
      atlas,
      context.subredditName
    ),
    leaderboard,
    review,
    stats,
  });
});

api.get('/atlas', async (c) => {
  const dayKey = getDayKeyFromContext();
  const [atlasState, stats] = await Promise.all([getAtlasState(), getStats()]);
  const target = await getDailyTarget(dayKey, atlasState.discovered);

  return c.json<AtlasResponse>({
    type: 'atlas',
    countries: getCountriesProgress(atlasState.discovered),
    atlas: atlasState.summary,
    target,
    stats,
  });
});
