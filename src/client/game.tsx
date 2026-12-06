/* eslint-disable react-refresh/only-export-components */
import './index.css';

import { StrictMode, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { context, showShareSheet, showToast } from '@devvit/web/client';
import type {
  DailyWord,
  DecisionAction,
  FinishResponse,
  GuessResponse,
  GuessStep,
  InitResponse,
  WordProgress,
} from '../shared/api';
import { STEP_ORDER, formatCargo, getIsGrandBoss } from '../shared/game';
import { Atlas } from './components/Atlas';
import { BankCarryCard } from './components/BankCarryCard';
import { Results } from './components/Results';
import { WordCard } from './components/WordCard';
import { useGame } from './hooks/useGame';

type ActiveStep = {
  word: DailyWord;
  wordIndex: number;
  step: GuessStep;
};

type FeedbackState = {
  response: GuessResponse;
  word: DailyWord;
  wordIndex: number;
  step: GuessStep;
  progress: WordProgress;
};

const emptyWordProgress: WordProgress = {
  origin: 'unanswered',
  meaning: 'unanswered',
  country: 'unanswered',
  reveals: { origin: null, meaning: null, country: null },
};

const findActiveStep = (data: InitResponse): ActiveStep | null => {
  if (data.progress.completed || data.progress.awaitingDecision) return null;
  const word = data.words[data.progress.wordIndex];
  if (!word) return null;
  const progress = data.progress.words[word.id];
  if (!progress) return null;
  for (const step of STEP_ORDER) {
    if (progress[step] === 'unanswered') {
      return { word, wordIndex: data.progress.wordIndex, step };
    }
  }
  return null;
};

const LoadingCard = () => (
  <div className="rounded-xl border border-rd-border bg-rd-card p-4 dark:border-rd-dark-border dark:bg-rd-dark-card">
    <div className="h-3 w-24 animate-pulse rounded bg-rd-border dark:bg-rd-dark-border" />
    <div className="mt-4 h-10 w-48 animate-pulse rounded bg-rd-border dark:bg-rd-dark-border" />
    <div className="mt-4 space-y-2">
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-10 animate-pulse rounded-lg bg-rd-subtle dark:bg-rd-dark-subtle"
        />
      ))}
    </div>
  </div>
);

const ErrorCard = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) => (
  <div className="rounded-xl border border-rd-border bg-rd-card p-4 text-center dark:border-rd-dark-border dark:bg-rd-dark-card">
    <p className="text-sm font-semibold text-rd-text dark:text-rd-dark-text">
      {message}
    </p>
    <button
      type="button"
      onClick={onRetry}
      className="mt-3 rounded-full bg-rd-orange px-4 py-2 text-sm font-semibold text-white hover:bg-rd-orange-hover"
    >
      Try again
    </button>
  </div>
);

const TargetBanner = ({ data }: { data: InitResponse }) => {
  const target = data.target;
  const percent =
    target.total === 0
      ? 0
      : Math.round((target.discovered / target.total) * 100);

  return (
    <div className="rounded-lg border border-rd-border p-3 dark:border-rd-dark-border">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-rd-text dark:text-rd-dark-text">
          Community target: {target.flag} {target.name}
        </span>
        <span className="font-semibold tabular-nums text-rd-orange">
          {target.completed
            ? 'Filled'
            : `${target.discovered}/${target.total}`}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-rd-border dark:bg-rd-dark-border">
        <div
          className="h-full rounded-full bg-rd-orange"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1.5 text-xs text-rd-muted dark:text-rd-dark-muted">
        {target.completed
          ? 'The community filled this country.'
          : `Correct home answers here earn +${target.bonusPercent}% of your cargo.`}
      </p>
    </div>
  );
};

const GameApp = () => {
  const {
    data,
    loading,
    busy,
    error,
    notice,
    clearNotice,
    guess,
    decide,
    finish,
    refreshAtlas,
    reload,
  } = useGame();
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [result, setResult] = useState<FinishResponse | null>(null);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const requestedFinish = useRef(false);

  const active = useMemo(() => (data ? findActiveStep(data) : null), [data]);

  useEffect(() => {
    if (!atlasOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAtlasOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [atlasOpen]);

  useEffect(() => {
    if (
      data?.progress.completed &&
      !feedback &&
      !result &&
      !requestedFinish.current
    ) {
      requestedFinish.current = true;
      void finish().then((finished) => {
        if (finished) setResult(finished);
      });
    }
  }, [data, feedback, result, finish]);

  const handleGuess = async (value: string) => {
    if (!active) return;
    const response = await guess(active.word.id, active.step, value);
    if (response) {
      setFeedback({
        response,
        word: active.word,
        wordIndex: active.wordIndex,
        step: active.step,
        progress: response.progress.words[active.word.id] ?? emptyWordProgress,
      });
    }
  };

  const handleNext = async () => {
    if (!feedback) return;
    const shouldFinish =
      feedback.response.wordComplete && !feedback.response.awaitingDecision;
    setFeedback(null);
    if (shouldFinish) {
      requestedFinish.current = true;
      const finished = await finish();
      if (finished) setResult(finished);
    }
  };

  const handleDecide = async (action: DecisionAction) => {
    const response = await decide(action);
    if (response) setFeedback(null);
  };

  const handleFinish = async () => {
    requestedFinish.current = true;
    const finished = await finish();
    if (finished) setResult(finished);
  };

  const openAtlas = () => {
    setAtlasOpen(true);
    void refreshAtlas();
  };

  const handleShare = async () => {
    if (!result) return;
    try {
      await showShareSheet({
        title: 'Mother Tongue',
        text: result.shareText,
      });
      showToast('Result copied or shared');
    } catch (shareError) {
      console.error('Mother Tongue share failed', shareError);
      showToast('Could not open the share sheet');
    }
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-rd-bg p-3 dark:bg-rd-dark-bg">
        <div className="mx-auto w-full max-w-2xl">
          <LoadingCard />
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen bg-rd-bg p-3 dark:bg-rd-dark-bg">
        <div className="mx-auto w-full max-w-2xl">
          <ErrorCard message={error} onRetry={() => void reload()} />
        </div>
      </div>
    );
  }

  if (!data) return null;

  const community = context.subredditName
    ? `r/${context.subredditName}`
    : 'this community';
  const nextIsBoss = data.progress.wordIndex + 1 === 2;
  const nextIsGrandBoss = nextIsBoss && getIsGrandBoss(data.dayKey);
  const displayCargo = result
    ? result.cargo
    : data.progress.completed
      ? data.progress.dailyTotal
      : data.progress.cargo;
  const displayBanked = result ? result.banked : data.progress.banked;

  const nextLabel = feedback
    ? feedback.response.awaitingDecision
      ? 'Deliver word'
      : feedback.response.wordComplete
        ? 'See results'
        : feedback.step === 'origin'
          ? 'Next: literal meaning'
          : feedback.step === 'meaning'
            ? 'Next: home country'
            : 'Next checkpoint'
    : 'Continue';

  return (
    <div className="min-h-screen bg-rd-bg text-rd-text dark:bg-rd-dark-bg dark:text-rd-dark-text">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-3 py-3">
        <header className="border-b border-rd-border pb-2 dark:border-rd-dark-border">
          <div className="flex items-center justify-between text-xs text-rd-muted dark:text-rd-dark-muted">
            <span className="font-semibold">{community}</span>
            <span>#{data.puzzleNumber}</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <h1 className="text-xl font-bold">Mother Tongue</h1>
            <button
              type="button"
              onClick={openAtlas}
              className="text-xs font-semibold text-rd-blue hover:underline"
            >
              Atlas {data.atlas.discovered}/{data.atlas.total}
            </button>
          </div>
          <div className="mt-2 grid grid-cols-3 divide-x divide-rd-border border-y border-rd-border py-1.5 text-center text-xs dark:divide-rd-dark-border dark:border-rd-dark-border">
            <div>
              <p className="text-rd-muted dark:text-rd-dark-muted">Cargo</p>
              <p className="font-bold tabular-nums">{formatCargo(displayCargo)}</p>
            </div>
            <div>
              <p className="text-rd-muted dark:text-rd-dark-muted">Banked</p>
              <p className="font-bold tabular-nums">
                {formatCargo(displayBanked)}
              </p>
            </div>
            <div>
              <p className="text-rd-muted dark:text-rd-dark-muted">Streak</p>
              <p className="font-bold tabular-nums">
                {data.streak.count > 0
                  ? `${data.streak.count} day${data.streak.count === 1 ? '' : 's'}`
                  : '—'}
              </p>
            </div>
          </div>
        </header>

        {result ? null : <TargetBanner data={data} />}

        {notice ? (
          <button
            type="button"
            onClick={clearNotice}
            className="rounded-lg border border-rd-orange/30 bg-rd-orange/5 px-3 py-2 text-left text-xs font-medium text-rd-orange"
          >
            {notice} · tap to dismiss
          </button>
        ) : null}

        {result ? (
          <Results
            result={result}
            puzzleNumber={data.puzzleNumber}
            username={data.username}
            onShare={() => void handleShare()}
            onOpenAtlas={openAtlas}
          />
        ) : feedback ? (
          <WordCard
            word={feedback.word}
            wordIndex={feedback.wordIndex}
            totalWords={data.words.length}
            progress={feedback.progress}
            step={feedback.step}
            feedback={feedback.response}
            countries={data.countries}
            busy={busy}
            nextLabel={nextLabel}
            cargo={feedback.response.progress.cargo}
            isBoss={feedback.response.progress.isBoss}
            isGrandBoss={feedback.response.progress.isGrandBoss}
            onGuess={(value) => void handleGuess(value)}
            onNext={() => void handleNext()}
          />
        ) : data.progress.awaitingDecision ? (
          <BankCarryCard
            cargo={data.progress.cargo}
            banked={data.progress.banked}
            wordIndex={data.progress.wordIndex}
            nextIsBoss={nextIsBoss}
            nextIsGrandBoss={nextIsGrandBoss}
            busy={busy}
            onBank={() => void handleDecide('bank')}
            onCarry={() => void handleDecide('carry')}
          />
        ) : active ? (
          <WordCard
            word={active.word}
            wordIndex={active.wordIndex}
            totalWords={data.words.length}
            progress={data.progress.words[active.word.id] ?? emptyWordProgress}
            step={active.step}
            feedback={null}
            countries={data.countries}
            busy={busy}
            nextLabel="Continue"
            cargo={data.progress.cargo}
            isBoss={data.progress.isBoss}
            isGrandBoss={data.progress.isGrandBoss}
            onGuess={(value) => void handleGuess(value)}
            onNext={() => void handleNext()}
          />
        ) : (
          <div className="rounded-xl border border-rd-border bg-rd-card p-4 text-center dark:border-rd-dark-border dark:bg-rd-dark-card">
            <p className="text-xs text-rd-muted dark:text-rd-dark-muted">
              Route complete
            </p>
            <h2 className="mt-1 text-lg font-bold">
              All three words are in.
            </h2>
            <button
              type="button"
              onClick={() => void handleFinish()}
              className="mt-3 rounded-full bg-rd-orange px-4 py-2 text-sm font-semibold text-white hover:bg-rd-orange-hover"
            >
              See results
            </button>
          </div>
        )}

        <footer className="pb-2 text-center text-xs text-rd-muted dark:text-rd-dark-muted">
          A daily word game for {community}.
        </footer>
      </div>

      {atlasOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-2 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Community atlas"
          onClick={() => setAtlasOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto"
            onClick={(event) => event.stopPropagation()}
          >
            <Atlas
              countries={data.countries}
              atlas={data.atlas}
              target={data.target}
              stats={data.stats}
              onClose={() => setAtlasOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameApp />
  </StrictMode>
);
