import { Hono } from 'hono';
import { context, reddit } from '@devvit/web/server';
import type { T1 } from '@devvit/shared-types/tid.js';
import type {
  AtlasResponse,
  CommentResponse,
  DecisionRequest,
  FlairResponse,
  DecisionResponse,
  ErrorResponse,
  FinishResponse,
  GuessRequest,
  GuessResponse,
  GuessStep,
  InitResponse,
  StreakInfo,
  TeaserResponse,
} from '../../shared/api';
import { COUNTRY_LIST, getCountryMeta, getWord } from '../../shared/content';
import {
  STEP_ORDER,
  WORDS_PER_DAY,
  allAnswered,
  applyCrateChange,
  buildDailyPuzzle,
  countCorrect,
  formatShareText,
  getAnswerField,
  getCountriesProgress,
  getDayKey,
  getFlightRisk,
  getStepAnswer,
  getStepAnswerLabel,
  toDailyWord,
} from '../../shared/game';
import {
  buildDayProgress,
  buildReview,
  isAwaitingDecision,
  isWordComplete,
} from '../core/progress';
import {
  collectItems,
  discoverThread,
  getAtlasState,
  getAtlasSummary,
  getCollectionSummary,
  getLeaderboard,
  hasCommented,
  getRankForUser,
  getStats,
  recordDecision,
  recordPerfectFlight,
  recordStart,
  getStreak,
  loadDayState,
  markCommented,
  recordFinish,
  saveAnswer,
  saveDecision,
  type StoredDayState,
} from '../core/storage';
import { ensureScoreThread } from '../core/scoreThread';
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
  const [state, atlasState, streak, leaderboard, stats, rank, collection] =
    await Promise.all([
      loadDayState(dayKey, player.userId),
      getAtlasState(),
      getStreak(player.userId),
      getLeaderboard(dayKey),
      getStats(),
      getRankForUser(dayKey, player.userId),
      getCollectionSummary(player.userId),
      recordStart(player.userId),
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
    progress: buildDayProgress(puzzle.words, state),
    streak,
    leaderboard,
    rank,
    collection,
    stats,
  });
});

api.get('/teaser', async (c) => {
  const dayKey = getDayKeyFromContext();
  const puzzle = buildDailyPuzzle(dayKey);
  const player = getPlayer();
  const [atlasState, streak, rank, collection] = await Promise.all([
    getAtlasState(),
    player ? getStreak(player.userId) : Promise.resolve({ count: 0, best: 0 }),
    player ? getRankForUser(dayKey, player.userId) : Promise.resolve(null),
    player
      ? getCollectionSummary(player.userId)
      : Promise.resolve({ collected: [], total: COUNTRY_LIST.length }),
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
    collection,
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
    correct && body.step === 'country' && entry.countryCode === target.code,
    state.doubleNext ? 2 : 1
  );
  const nextCorrectSteps = state.correctSteps + (correct ? 1 : 0);
  const nextAnswers = new Map(state.answers);
  nextAnswers.set(getAnswerField(entry.id, body.step), correct);
  const wordComplete = isWordComplete(
    puzzle.words,
    nextAnswers,
    state.wordIndex
  );
  const perfectWord = STEP_ORDER.every(
    (step) => nextAnswers.get(getAnswerField(entry.id, step)) === true
  );
  const riskActive = wordComplete && state.doubleNext;
  const { perfectFlightBonus, bankedLost } = getFlightRisk(
    riskActive,
    perfectWord,
    state.banked
  );
  const nextCargo = crateChange.nextCargo + perfectFlightBonus;
  const nextBanked = state.banked - bankedLost;

  await saveAnswer(
    dayKey,
    player.userId,
    entry.id,
    body.step,
    correct,
    nextCorrectSteps,
    nextCargo,
    nextBanked,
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
    banked: nextBanked,
  };
  if (wordComplete && perfectWord) {
    await collectItems(player.userId, [entry.countryCode]);
    if (riskActive) await recordPerfectFlight();
  }
  const collection = await getCollectionSummary(player.userId);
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
    delta: nextCargo - state.cargo,
    targetBonus: crateChange.targetBonus,
    perfectFlightBonus,
    bankedLost,
    progress: buildDayProgress(puzzle.words, nextState),
    country,
    atlas,
    target: updatedTarget,
    collection,
    wordComplete,
    awaitingDecision: wordComplete && state.wordIndex < WORDS_PER_DAY - 1,
    completed: false,
  });
});

api.post('/decide', async (c) => {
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

  const body = await c.req.json<DecisionRequest>();
  if (body.action !== 'deliver' && body.action !== 'fly') {
    return c.json<ErrorResponse>(
      { type: 'error', status: 'error', message: 'Choose deliver or fly.' },
      400
    );
  }

  const dayKey = getDayKeyFromContext();
  const puzzle = buildDailyPuzzle(dayKey);
  const state = await loadDayState(dayKey, player.userId);

  if (!isAwaitingDecision(puzzle.words, state)) {
    return c.json<ErrorResponse>(
      { type: 'error', status: 'error', message: 'No delivery to settle.' },
      400
    );
  }

  const deliver = body.action === 'deliver';
  const nextBanked = deliver ? state.banked + state.cargo : state.banked;
  const nextCargo = deliver ? 0 : state.cargo;
  const nextDouble = !deliver;
  await recordDecision(body.action);
  const nextWordIndex = state.wordIndex + 1;
  const nextSettledWords = state.settledWords + 1;

  await saveDecision(
    dayKey,
    player.userId,
    nextCargo,
    nextBanked,
    nextWordIndex,
    nextSettledWords,
    nextDouble
  );

  const nextState: StoredDayState = {
    ...state,
    cargo: nextCargo,
    banked: nextBanked,
    wordIndex: nextWordIndex,
    settledWords: nextSettledWords,
    doubleNext: nextDouble,
  };
  const target = await getDailyTarget(dayKey);

  return c.json<DecisionResponse>({
    type: 'decision',
    action: body.action,
    progress: buildDayProgress(puzzle.words, nextState),
    target,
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
        message: 'Finish both deliveries first.',
      },
      400
    );
  }

  const correctSteps = countCorrect(puzzle.words, state.answers);
  const perfectCountries = puzzle.words
    .filter((word) =>
      STEP_ORDER.every(
        (step) => state.answers.get(getAnswerField(word.id, step)) === true
      )
    )
    .map((word) => word.countryCode);
  await collectItems(player.userId, perfectCountries);
  const collection = await getCollectionSummary(player.userId);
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
    totalCargo = state.banked + state.cargo;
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
    wordIndex: WORDS_PER_DAY,
    settledWords: WORDS_PER_DAY,
    doubleNext: false,
  };
  const progress = buildDayProgress(puzzle.words, completedState);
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
    collection,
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

api.post('/comment', async (c) => {
  const player = getPlayer();
  if (!player) {
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message: 'Log in to post your result.',
      },
      401
    );
  }

  const dayKey = getDayKeyFromContext();
  const puzzle = buildDailyPuzzle(dayKey);
  const state = await loadDayState(dayKey, player.userId);

  if (!state.completed) {
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message: 'Finish the route before posting it.',
      },
      400
    );
  }

  if (await hasCommented(dayKey, player.userId)) {
    return c.json<CommentResponse>({
      type: 'comment',
      status: 'already',
      message: 'Your result is already in the daily thread.',
    });
  }

  const postId = context.postId;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message: 'This route is not attached to a post.',
      },
      400
    );
  }

  const atlas = await getAtlasSummary();
  const progress = buildDayProgress(puzzle.words, state);
  const text = formatShareText(
    puzzle.puzzleNumber,
    puzzle.words,
    progress,
    atlas,
    context.subredditName
  );

  let scoreThreadId: T1;
  try {
    scoreThreadId = await ensureScoreThread(postId);
  } catch (scoreThreadError) {
    console.error('Mother Tongue score thread failed', scoreThreadError);
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message: 'Could not open the daily score thread. Try again.',
      },
      400
    );
  }

  try {
    await reddit.submitComment({
      id: scoreThreadId,
      text,
      runAs: 'USER',
    });
  } catch (commentError) {
    console.error('Mother Tongue user score comment failed', commentError);
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message:
          'Could not post your score as your Reddit account. Check your login and try again.',
      },
      400
    );
  }

  await markCommented(dayKey, player.userId);

  return c.json<CommentResponse>({
    type: 'comment',
    status: 'posted',
    message: 'Your result is in the daily thread.',
  });
});

api.post('/flair', async (c) => {
  const player = getPlayer();
  if (!player) {
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message: 'Log in to set your flair.',
      },
      401
    );
  }

  const subredditName = context.subredditName;
  if (!subredditName) {
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message: 'This route is not attached to a community.',
      },
      400
    );
  }

  const collection = await getCollectionSummary(player.userId);
  const complete = collection.collected.length === collection.total;
  const text = complete
    ? `Cartographer · ${collection.collected.length}/${collection.total}`
    : `Mother Tongue · ${collection.collected.length}/${collection.total}`;

  try {
    await reddit.setUserFlair({
      subredditName,
      username: player.username,
      text,
      backgroundColor: complete ? '#123C4A' : '#B84424',
      textColor: 'light',
    });
  } catch (flairError) {
    console.error('Mother Tongue flair failed', flairError);
    return c.json<ErrorResponse>(
      {
        type: 'error',
        status: 'error',
        message:
          'Could not set flair. This community may not have user flair enabled.',
      },
      400
    );
  }

  return c.json<FlairResponse>({
    type: 'flair',
    text,
    message: 'Your collection flair is set.',
  });
});

api.get('/atlas', async (c) => {
  const dayKey = getDayKeyFromContext();
  const player = getPlayer();
  const [atlasState, stats, collection] = await Promise.all([
    getAtlasState(),
    getStats(),
    player
      ? getCollectionSummary(player.userId)
      : Promise.resolve({ collected: [], total: COUNTRY_LIST.length }),
  ]);
  const target = await getDailyTarget(dayKey, atlasState.discovered);

  return c.json<AtlasResponse>({
    type: 'atlas',
    countries: getCountriesProgress(atlasState.discovered),
    atlas: atlasState.summary,
    target,
    collection,
    stats,
  });
});
