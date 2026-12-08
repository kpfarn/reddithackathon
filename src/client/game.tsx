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
import { STEP_ORDER, formatCargo } from '../shared/ui';
import { Atlas } from './components/Atlas';
import { CommunityTarget } from './components/CommunityTarget';
import { DeliveryDecision } from './components/DeliveryDecision';
import { FlightHud } from './components/FlightHud';
import { HowToPlay } from './components/HowToPlay';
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
  if (data.progress.completed) return null;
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
  <div className="border-y border-rd-text/25 bg-transparent py-4 dark:border-rd-dark-text/25">
    <div className="h-3 w-24 animate-pulse bg-rd-border dark:bg-rd-dark-border" />
    <div className="mt-4 h-10 w-48 animate-pulse bg-rd-border dark:bg-rd-dark-border" />
    <div className="mt-4 space-y-2">
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-10 animate-pulse bg-rd-subtle dark:bg-rd-dark-subtle"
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
  <div className="border-y border-rd-text/25 py-6 text-center dark:border-rd-dark-text/25">
    <p className="text-sm font-semibold text-rd-text dark:text-rd-dark-text">
      {message}
    </p>
    <button
      type="button"
      onClick={onRetry}
      className="mt-3 bg-rd-text px-4 py-2 text-sm font-semibold text-rd-bg transition-colors hover:bg-rd-orange hover:text-white dark:bg-rd-dark-text dark:text-rd-dark-bg dark:hover:bg-rd-orange dark:hover:text-rd-dark-bg"
    >
      Try again
    </button>
  </div>
);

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
    comment,
    commented,
    setFlair,
    flairSet,
    refreshAtlas,
    reload,
  } = useGame();
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [result, setResult] = useState<FinishResponse | null>(null);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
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
    if (!feedback || !data) return;
    const isLastWord = feedback.wordIndex + 1 >= data.words.length;
    const shouldFinish = feedback.response.wordComplete && isLastWord;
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

  const handleComment = async () => {
    const response = await comment();
    if (response) showToast(response.message);
  };

  const handleFlair = async () => {
    const response = await setFlair();
    showToast(
      response
        ? response.message
        : 'Could not set flair. This community may not have user flair enabled.'
    );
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
  const displayCargo = result ? result.cargo : data.progress.dailyTotal;
  const collection = result ? result.collection : data.collection;
  const currentWord = data.words[data.progress.wordIndex];
  const hudProgress =
    feedback?.progress ??
    (currentWord
      ? (data.progress.words[currentWord.id] ?? emptyWordProgress)
      : emptyWordProgress);
  const hudCrates = feedback?.response.progress.cargo ?? data.progress.cargo;
  const hudBanked = feedback?.response.progress.banked ?? data.progress.banked;
  const doubleNext =
    feedback?.response.progress.doubleNext ?? data.progress.doubleNext;
  const revealTarget =
    result !== null ||
    (feedback ? feedback.step === 'country' : active?.step === 'country');

  const nextLabel = feedback
    ? feedback.response.wordComplete
      ? feedback.wordIndex + 1 >= data.words.length
        ? 'See results'
        : 'Next: deliver or fly'
      : feedback.step === 'origin'
        ? 'Next: literal meaning'
        : feedback.step === 'meaning'
          ? 'Next: home country'
          : 'Next layover'
    : 'Continue';

  return (
    <div className="min-h-screen bg-rd-bg text-rd-text dark:bg-rd-dark-bg dark:text-rd-dark-text">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-3 py-3">
        <header className="border-b border-rd-text/25 pb-3 dark:border-rd-dark-text/25">
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
            <span>{community}</span>
            <span className="font-mono tracking-normal">
              Flight #{data.puzzleNumber}
            </span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-3">
            <div>
              <h1 className="font-serif text-3xl font-bold leading-none tracking-tight text-rd-text dark:text-rd-dark-text">
                Mother Tongue
              </h1>
              <p className="mt-1 text-xs text-rd-muted dark:text-rd-dark-muted">
                Word courier · two deliveries a day
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="text-rd-blue underline decoration-dotted underline-offset-4 hover:text-rd-orange"
              >
                How to play
              </button>
              <button
                type="button"
                onClick={openAtlas}
                className="text-rd-blue underline decoration-dotted underline-offset-4 hover:text-rd-orange"
              >
                Atlas{' '}
                <span className="font-mono">
                  {data.atlas.discovered}/{data.atlas.total}
                </span>
              </button>
            </div>
          </div>
          <dl className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-rd-text/20 pt-2 dark:border-rd-dark-text/20">
            <div className="flex items-baseline gap-1.5">
              <dt className="text-[9px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
                Crates
              </dt>
              <dd className="font-mono text-sm font-bold tabular-nums">
                {formatCargo(displayCargo)}
              </dd>
            </div>
            <div className="flex items-baseline gap-1.5">
              <dt className="text-[9px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
                Collection
              </dt>
              <dd className="font-mono text-sm font-bold tabular-nums">
                {collection.collected.length}/{collection.total}
              </dd>
            </div>
            <div className="flex items-baseline gap-1.5">
              <dt className="text-[9px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
                Streak
              </dt>
              <dd className="font-mono text-sm font-bold tabular-nums">
                {data.streak.count > 0
                  ? `${data.streak.count} day${data.streak.count === 1 ? '' : 's'}`
                  : '—'}
              </dd>
            </div>
          </dl>
        </header>

        {result ? null : (
          <CommunityTarget target={data.target} revealed={revealTarget} />
        )}

        {result || data.progress.completed ? null : (
          <FlightHud
            wordIndex={data.progress.wordIndex}
            totalWords={data.words.length}
            progress={hudProgress}
            crates={hudCrates}
            banked={hudBanked}
            doubleNext={data.progress.awaitingDecision ? false : doubleNext}
          />
        )}

        {notice ? (
          <button
            type="button"
            onClick={clearNotice}
            className="border-l-2 border-rd-orange pl-3 text-left text-xs font-medium text-rd-orange"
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
            onComment={() => void handleComment()}
            commented={commented}
            commenting={busy}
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
            doubleNext={feedback.response.progress.doubleNext}
            onGuess={(value) => void handleGuess(value)}
            onNext={() => void handleNext()}
          />
        ) : data.progress.awaitingDecision ? (
          <DeliveryDecision
            cargo={data.progress.cargo}
            banked={data.progress.banked}
            nextWordNumber={data.progress.wordIndex + 2}
            busy={busy}
            onDeliver={() => void handleDecide('deliver')}
            onFly={() => void handleDecide('fly')}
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
            doubleNext={data.progress.doubleNext}
            onGuess={(value) => void handleGuess(value)}
            onNext={() => void handleNext()}
          />
        ) : (
          <div className="border-y border-rd-text/25 py-6 text-center dark:border-rd-dark-text/25">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
              Route complete
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold">
              Both deliveries are in.
            </h2>
            <button
              type="button"
              onClick={() => void handleFinish()}
              className="mt-3 bg-rd-text px-4 py-2 text-sm font-semibold text-rd-bg transition-colors hover:bg-rd-orange hover:text-white dark:bg-rd-dark-text dark:text-rd-dark-bg dark:hover:bg-rd-orange dark:hover:text-rd-dark-bg"
            >
              See results
            </button>
          </div>
        )}

        <footer className="pb-2 text-center font-serif text-xs italic text-rd-muted dark:text-rd-dark-muted">
          A daily word game for {community}.
        </footer>
      </div>

      {helpOpen ? <HowToPlay onClose={() => setHelpOpen(false)} /> : null}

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
              targetRevealed={revealTarget}
              collection={data.collection}
              stats={data.stats}
              onFlair={() => void handleFlair()}
              flairBusy={busy}
              flairSet={flairSet}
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
