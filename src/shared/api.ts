import type { Region } from './regions';

export type StepStatus = 'unanswered' | 'correct' | 'wrong';

export type GuessStep = 'origin' | 'meaning' | 'country';

export type WordProgress = {
  origin: StepStatus;
  meaning: StepStatus;
  country: StepStatus;
  reveals: {
    origin: string | null;
    meaning: string | null;
    country: string | null;
  };
};

export type DayProgress = {
  words: Record<string, WordProgress>;
  correctSteps: number;
  completed: boolean;
  cargo: number;
  banked: number;
  wordIndex: number;
  settledWords: number;
  awaitingDecision: boolean;
  dailyTotal: number;
  doubleNext: boolean;
};

export type DailyWord = {
  id: string;
  word: string;
  family: string;
  region: Region;
  originOptions: string[];
  meaningOptions: string[];
  countryOptions: string[];
};

export type CountryThread = {
  id: string;
  language: string;
  discovered: boolean;
  wordCount: number;
};

export type CountryProgress = {
  code: string;
  name: string;
  flag: string;
  region: Region;
  threads: CountryThread[];
  discovered: number;
  total: number;
};

export type AtlasTarget = {
  code: string;
  name: string;
  flag: string;
  discovered: number;
  total: number;
  completed: boolean;
  bonusCrates: number;
};

export type RecentDiscovery = {
  threadId: string;
  language: string;
  word: string;
  countryCode: string;
  countryName: string;
  flag: string;
  username: string;
  dayKey: string;
};

export type AtlasSummary = {
  discovered: number;
  total: number;
  recent: RecentDiscovery[];
};

export type CollectionSummary = {
  collected: string[];
  total: number;
};

export type StreakInfo = {
  count: number;
  best: number;
};

export type LeaderboardEntry = {
  userId: string;
  username: string;
  cargo: number;
};

export type InitResponse = {
  type: 'init';
  dayKey: string;
  puzzleNumber: number;
  username: string;
  words: DailyWord[];
  countries: CountryProgress[];
  atlas: AtlasSummary;
  target: AtlasTarget;
  progress: DayProgress;
  streak: StreakInfo;
  leaderboard: LeaderboardEntry[];
  rank: number | null;
  collection: CollectionSummary;
  stats: {
    players: number;
    solves: number;
    starts: number;
    deliveries: number;
    flies: number;
    perfectFlights: number;
  };
};

export type TeaserResponse = {
  type: 'teaser';
  dayKey: string;
  puzzleNumber: number;
  word: string;
  atlas: AtlasSummary;
  target: AtlasTarget;
  streak: StreakInfo;
  rank: number | null;
  collection: CollectionSummary;
};

export type GuessRequest = {
  wordId: string;
  step: GuessStep;
  guess: string;
};

export type GuessResponse = {
  type: 'guess';
  correct: boolean;
  step: GuessStep;
  answer: string;
  answerLabel: string;
  note: string;
  delta: number;
  targetBonus: number;
  perfectFlightBonus: number;
  bankedLost: number;
  progress: DayProgress;
  country: CountryProgress | null;
  atlas: AtlasSummary;
  target: AtlasTarget;
  collection: CollectionSummary;
  wordComplete: boolean;
  awaitingDecision: boolean;
  completed: boolean;
};

export type DecisionAction = 'deliver' | 'fly';

export type DecisionRequest = {
  action: DecisionAction;
};

export type DecisionResponse = {
  type: 'decision';
  action: DecisionAction;
  progress: DayProgress;
  target: AtlasTarget;
};

export type ReviewWord = {
  word: string;
  language: string;
  literal: string;
  countryCode: string;
  countryName: string;
  flag: string;
  note: string;
  progress: WordProgress;
};

export type FinishResponse = {
  type: 'finish';
  cargo: number;
  correctSteps: number;
  banked: number;
  rank: number | null;
  streak: StreakInfo;
  atlas: AtlasSummary;
  target: AtlasTarget;
  collection: CollectionSummary;
  shareText: string;
  leaderboard: LeaderboardEntry[];
  review: ReviewWord[];
  stats: {
    players: number;
    solves: number;
    starts: number;
    deliveries: number;
    flies: number;
    perfectFlights: number;
  };
};

export type AtlasResponse = {
  type: 'atlas';
  countries: CountryProgress[];
  atlas: AtlasSummary;
  target: AtlasTarget;
  collection: CollectionSummary;
  stats: {
    players: number;
    solves: number;
    starts: number;
    deliveries: number;
    flies: number;
    perfectFlights: number;
  };
};

export type CommentResponse = {
  type: 'comment';
  status: 'posted' | 'already';
  message: string;
};

export type FlairResponse = {
  type: 'flair';
  text: string;
  message: string;
};

export type ErrorResponse = {
  type: 'error';
  status: 'error';
  message: string;
};
