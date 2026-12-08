import { redis } from '@devvit/web/server';
import type { T1, T3 } from '@devvit/shared-types/tid.js';
import type {
  AtlasSummary,
  LeaderboardEntry,
  RecentDiscovery,
  StreakInfo,
} from '../../shared/api';
import {
  COUNTRY_LIST,
  TOTAL_THREADS,
  getCountryMeta,
  type WordEntry,
} from '../../shared/content';
import {
  CRATE_START,
  WORDS_PER_DAY,
  getAnswerField,
  getPreviousDayKey,
} from '../../shared/game';

const KEY_PREFIX = 'mt5';
const MAP_THREADS_KEY = `${KEY_PREFIX}:map:threads`;
const MAP_RECENT_KEY = `${KEY_PREFIX}:map:recent`;
const STATS_PLAYERS_KEY = `${KEY_PREFIX}:stats:players`;
const STATS_SOLVES_KEY = `${KEY_PREFIX}:stats:solves`;
const STATS_STARTS_KEY = `${KEY_PREFIX}:stats:starts`;
const STATS_DELIVER_KEY = `${KEY_PREFIX}:stats:deliver`;
const STATS_FLY_KEY = `${KEY_PREFIX}:stats:fly`;
const STATS_PERFECT_KEY = `${KEY_PREFIX}:stats:perfect`;

const dayUserKey = (dayKey: string, userId: string): string =>
  `${KEY_PREFIX}:day:${dayKey}:user:${userId}`;

const leaderboardKey = (dayKey: string): string =>
  `${KEY_PREFIX}:day:${dayKey}:leaderboard`;

const namesKey = (dayKey: string): string =>
  `${KEY_PREFIX}:day:${dayKey}:names`;

const streakKey = (userId: string): string =>
  `${KEY_PREFIX}:user:${userId}:streak`;

const collectionKey = (userId: string): string =>
  `${KEY_PREFIX}:user:${userId}:items`;

const isAnswerField = (field: string): boolean =>
  field.endsWith(':origin') ||
  field.endsWith(':meaning') ||
  field.endsWith(':country');

export type StoredDayState = {
  answers: Map<string, boolean>;
  correctSteps: number;
  cargo: number;
  banked: number;
  wordIndex: number;
  settledWords: number;
  doubleNext: boolean;
  completed: boolean;
  startedAt: number | null;
  finishedAt: number | null;
};

export const loadDayState = async (
  dayKey: string,
  userId: string
): Promise<StoredDayState> => {
  const hash = await redis.hGetAll(dayUserKey(dayKey, userId));
  const answers = new Map<string, boolean>();

  for (const [field, value] of Object.entries(hash)) {
    if (isAnswerField(field)) answers.set(field, value === '1');
  }

  return {
    answers,
    correctSteps: Number(hash.score ?? 0),
    cargo: Number(hash.cargo ?? CRATE_START),
    banked: Number(hash.banked ?? 0),
    wordIndex: Number(hash.wordIndex ?? 0),
    settledWords: Number(hash.settledWords ?? 0),
    doubleNext: hash.doubleNext === '1',
    completed: hash.completed === '1',
    startedAt: hash.started === undefined ? null : Number(hash.started),
    finishedAt: hash.finished === undefined ? null : Number(hash.finished),
  };
};

export const saveAnswer = async (
  dayKey: string,
  userId: string,
  wordId: string,
  step: 'origin' | 'meaning' | 'country',
  correct: boolean,
  correctSteps: number,
  cargo: number,
  banked: number,
  startedAt: number | null
): Promise<void> => {
  const values: Record<string, string> = {
    [getAnswerField(wordId, step)]: correct ? '1' : '0',
    score: String(correctSteps),
    cargo: String(cargo),
    banked: String(banked),
  };
  if (startedAt === null) values.started = String(Date.now());
  const key = dayUserKey(dayKey, userId);
  await redis.hSet(key, values);
  await redis.expire(key, 30 * 86_400);
};

export const saveDecision = async (
  dayKey: string,
  userId: string,
  cargo: number,
  banked: number,
  wordIndex: number,
  settledWords: number,
  doubleNext: boolean
): Promise<void> => {
  const key = dayUserKey(dayKey, userId);
  await redis.hSet(key, {
    cargo: String(cargo),
    banked: String(banked),
    wordIndex: String(wordIndex),
    settledWords: String(settledWords),
    doubleNext: doubleNext ? '1' : '0',
  });
  await redis.expire(key, 30 * 86_400);
};

export const resetUserDay = async (
  dayKey: string,
  userId: string
): Promise<void> => {
  await Promise.all([
    redis.del(dayUserKey(dayKey, userId)),
    redis.zRem(leaderboardKey(dayKey), [userId]),
    redis.hDel(namesKey(dayKey), [userId]),
  ]);
};

export const getDiscoveredThreads = async (): Promise<Set<string>> => {
  const hash = await redis.hGetAll(MAP_THREADS_KEY);
  return new Set(Object.keys(hash));
};

const getRecentDiscoveries = async (): Promise<RecentDiscovery[]> => {
  const rows = await redis.zRange(MAP_RECENT_KEY, 0, 4, {
    reverse: true,
    by: 'score',
  });

  return rows.flatMap((row) => {
    const parts = row.member.split('|');
    if (parts.length < 9) return [];
    const [
      timestamp,
      threadId,
      language,
      word,
      countryCode,
      countryName,
      flag,
      username,
      dayKey,
    ] = parts;
    if (
      !timestamp ||
      !threadId ||
      !language ||
      !word ||
      !countryCode ||
      !countryName ||
      !flag ||
      !username ||
      !dayKey
    ) {
      return [];
    }
    return [
      {
        threadId,
        language,
        word,
        countryCode,
        countryName,
        flag,
        username,
        dayKey,
      },
    ];
  });
};

export const getAtlasSummary = async (): Promise<AtlasSummary> => {
  const discovered = await getDiscoveredThreads();
  return {
    discovered: discovered.size,
    total: TOTAL_THREADS,
    recent: await getRecentDiscoveries(),
  };
};

export const getAtlasState = async (): Promise<{
  discovered: Set<string>;
  summary: AtlasSummary;
}> => {
  const discovered = await getDiscoveredThreads();
  return {
    discovered,
    summary: {
      discovered: discovered.size,
      total: TOTAL_THREADS,
      recent: await getRecentDiscoveries(),
    },
  };
};

export const discoverThread = async (
  entry: WordEntry,
  username: string,
  dayKey: string
): Promise<void> => {
  const now = Date.now();
  await redis.hSet(MAP_THREADS_KEY, { [entry.threadId]: String(now) });

  const country = getCountryMeta(entry.countryCode);
  const member = [
    now,
    entry.threadId,
    entry.language,
    entry.word,
    entry.countryCode,
    country.name,
    country.flag,
    username,
    dayKey,
  ].join('|');

  await redis.zAdd(MAP_RECENT_KEY, { member, score: now });
  await redis.zRemRangeByRank(MAP_RECENT_KEY, 0, -51);
};

const getRank = async (
  dayKey: string,
  userId: string
): Promise<number | null> => {
  const rows = await redis.zRange(leaderboardKey(dayKey), 0, 99, {
    reverse: true,
    by: 'score',
  });
  const index = rows.findIndex((row) => row.member === userId);
  return index === -1 ? null : index + 1;
};

export const getLeaderboard = async (
  dayKey: string
): Promise<LeaderboardEntry[]> => {
  const [rows, names] = await Promise.all([
    redis.zRange(leaderboardKey(dayKey), 0, 9, {
      reverse: true,
      by: 'score',
    }),
    redis.hGetAll(namesKey(dayKey)),
  ]);

  return rows.map((row) => ({
    userId: row.member,
    username: names[row.member] ?? 'redditor',
    cargo: row.score,
  }));
};

export const getCollectedItems = async (userId: string): Promise<string[]> => {
  const hash = await redis.hGetAll(collectionKey(userId));
  return Object.keys(hash);
};

export const collectItems = async (
  userId: string,
  countryCodes: readonly string[]
): Promise<void> => {
  if (countryCodes.length === 0) return;
  const values = Object.fromEntries(
    countryCodes.map((code) => [code, '1'] as const)
  );
  const key = collectionKey(userId);
  await redis.hSet(key, values);
  await redis.expire(key, 3650 * 86_400);
};

export const getCollectionSummary = async (
  userId: string
): Promise<{ collected: string[]; total: number }> => ({
  collected: await getCollectedItems(userId),
  total: COUNTRY_LIST.length,
});

export const getStreak = async (userId: string): Promise<StreakInfo> => {
  const hash = await redis.hGetAll(streakKey(userId));
  return {
    count: Number(hash.count ?? 0),
    best: Number(hash.best ?? 0),
  };
};

const updateStreak = async (
  userId: string,
  dayKey: string
): Promise<StreakInfo> => {
  const key = streakKey(userId);
  const hash = await redis.hGetAll(key);
  const lastDay = hash.lastDay ?? '';
  const count = Number(hash.count ?? 0);
  const best = Number(hash.best ?? 0);

  if (lastDay === dayKey) return { count, best };

  const nextCount = lastDay === getPreviousDayKey(dayKey) ? count + 1 : 1;
  const nextBest = Math.max(best, nextCount);
  await redis.hSet(key, {
    lastDay: dayKey,
    count: String(nextCount),
    best: String(nextBest),
  });
  return { count: nextCount, best: nextBest };
};

export const recordStart = async (userId: string): Promise<void> => {
  const key = STATS_STARTS_KEY;
  await redis.hSet(key, { [userId]: '1' });
  await redis.expire(key, 3650 * 86_400);
};

export const recordDecision = async (
  action: 'deliver' | 'fly'
): Promise<void> => {
  await redis.incrBy(
    action === 'deliver' ? STATS_DELIVER_KEY : STATS_FLY_KEY,
    1
  );
};

export const recordPerfectFlight = async (): Promise<void> => {
  await redis.incrBy(STATS_PERFECT_KEY, 1);
};

export const getStats = async (): Promise<{
  players: number;
  solves: number;
  starts: number;
  deliveries: number;
  flies: number;
  perfectFlights: number;
}> => {
  const [players, solves, starts, deliveries, flies, perfectFlights] =
    await Promise.all([
      redis.hLen(STATS_PLAYERS_KEY),
      redis.get(STATS_SOLVES_KEY),
      redis.hLen(STATS_STARTS_KEY),
      redis.get(STATS_DELIVER_KEY),
      redis.get(STATS_FLY_KEY),
      redis.get(STATS_PERFECT_KEY),
    ]);
  return {
    players,
    solves: Number(solves ?? 0),
    starts,
    deliveries: Number(deliveries ?? 0),
    flies: Number(flies ?? 0),
    perfectFlights: Number(perfectFlights ?? 0),
  };
};

export const recordFinish = async (
  dayKey: string,
  userId: string,
  username: string,
  totalCargo: number,
  correctSteps: number,
  updateTodayStreak: boolean
): Promise<{ rank: number | null; streak: StreakInfo }> => {
  await redis.hSet(dayUserKey(dayKey, userId), {
    completed: '1',
    finished: String(Date.now()),
    cargo: String(totalCargo),
    banked: '0',
    wordIndex: String(WORDS_PER_DAY),
    settledWords: String(WORDS_PER_DAY),
    doubleNext: '0',
  });
  const boardKey = leaderboardKey(dayKey);
  const nameKey = namesKey(dayKey);
  await redis.zAdd(boardKey, { member: userId, score: totalCargo });
  await redis.hSet(nameKey, { [userId]: username });
  await Promise.all([
    redis.expire(boardKey, 30 * 86_400),
    redis.expire(nameKey, 30 * 86_400),
    redis.expire(dayUserKey(dayKey, userId), 30 * 86_400),
  ]);
  await redis.hSet(STATS_PLAYERS_KEY, { [userId]: '1' });
  await redis.incrBy(STATS_SOLVES_KEY, correctSteps);

  const streak = updateTodayStreak
    ? await updateStreak(userId, dayKey)
    : await getStreak(userId);

  return { rank: await getRank(dayKey, userId), streak };
};

export const getRankForUser = getRank;

const scoreThreadKey = (postId: T3): string =>
  `${KEY_PREFIX}:post:${postId}:score-thread`;

const isCommentId = (value: string): value is T1 => value.startsWith('t1_');

export const getScoreThreadId = async (postId: T3): Promise<T1 | null> => {
  const value = await redis.get(scoreThreadKey(postId));
  return value && isCommentId(value) ? value : null;
};

export const setScoreThreadId = async (
  postId: T3,
  commentId: T1
): Promise<void> => {
  await redis.set(scoreThreadKey(postId), commentId, {
    expiration: new Date(Date.now() + 90 * 86_400_000),
  });
};

const commentedKey = (dayKey: string, userId: string): string =>
  `${KEY_PREFIX}:day:${dayKey}:user:${userId}:commented`;

export const hasCommented = async (
  dayKey: string,
  userId: string
): Promise<boolean> => (await redis.get(commentedKey(dayKey, userId))) === '1';

export const markCommented = async (
  dayKey: string,
  userId: string
): Promise<void> => {
  const key = commentedKey(dayKey, userId);
  await redis.set(key, '1', {
    expiration: new Date(Date.now() + 30 * 86_400_000),
  });
};
