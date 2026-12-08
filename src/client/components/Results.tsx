import { useEffect, useState } from 'react';
import { navigateTo } from '@devvit/web/client';
import type { FinishResponse } from '../../shared/api';
import { getCulturalItem } from '../../shared/culture';
import { STEP_ORDER, formatCargo, getAtlasPercent } from '../../shared/game';
import { AtlasProgress } from './Atlas';
import { CommunityTarget } from './CommunityTarget';

type ResultsProps = {
  result: FinishResponse;
  puzzleNumber: number;
  username: string;
  onShare: () => void;
  onOpenAtlas: () => void;
};

const NextPuzzleCountdown = () => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const next = new Date();
  next.setUTCHours(24, 0, 0, 0);
  const remaining = Math.max(0, next.getTime() - now);
  const hours = Math.floor(remaining / 3_600_000);
  const minutes = Math.floor((remaining % 3_600_000) / 60_000);

  return (
    <span className="tabular-nums">
      {hours}h {minutes}m
    </span>
  );
};

export const Results = ({
  result,
  puzzleNumber,
  username,
  onShare,
  onOpenAtlas,
}: ResultsProps) => {
  const percent = getAtlasPercent(result.atlas);
  const exploredThreads = result.review.filter(
    (word) => word.progress.country !== 'unanswered'
  ).length;
  const deliveredItems = result.review.filter((word) =>
    STEP_ORDER.every((step) => word.progress[step] === 'correct')
  ).length;

  return (
    <div className="border-t border-rd-text/25 pt-4 dark:border-rd-dark-text/25">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
            Mother Tongue #{puzzleNumber} · route complete
          </p>
          <p className="mt-1 font-mono text-5xl font-bold leading-none tabular-nums text-rd-text dark:text-rd-dark-text">
            {formatCargo(result.cargo)}
            <span className="ml-1 font-sans text-[10px] font-semibold uppercase tracking-wide text-rd-muted">
              crates
            </span>
          </p>
          <p className="mt-1 font-mono text-xs text-rd-muted dark:text-rd-dark-muted">
            {result.correctSteps}/6 layovers correct
          </p>
          <p className="mt-0.5 font-serif text-[11px] italic text-rd-muted dark:text-rd-dark-muted">
            The leaderboard ranks crates, not layovers.
          </p>
        </div>
        <div className="text-right text-xs text-rd-muted dark:text-rd-dark-muted">
          <p className="font-mono font-bold text-rd-text dark:text-rd-dark-text">
            {result.rank ? `Rank #${result.rank}` : 'Top 100+'}
          </p>
          <p className="mt-0.5 font-mono">{result.streak.count}-day streak</p>
        </div>
      </div>

      <div className="mt-3 border-y border-rd-text/20 py-3 dark:border-rd-dark-text/20">
        <div className="flex items-center justify-between gap-2 text-xs">
          <h3 className="font-serif text-sm font-bold text-rd-text dark:text-rd-dark-text">
            Cultural deliveries
          </h3>
          <span
            className={
              deliveredItems === result.review.length
                ? 'font-mono font-bold text-rd-green'
                : 'font-mono font-bold text-rd-orange'
            }
          >
            {deliveredItems}/{result.review.length} delivered
          </span>
        </div>
        <p className="mt-1 font-serif text-[11px] italic text-rd-muted dark:text-rd-dark-muted">
          Small celebrations from each word’s home country. Perfect routes
          deliver them.
        </p>
        <p className="mt-1 font-mono text-[10px] text-rd-muted dark:text-rd-dark-muted">
          {`Collection ${result.collection.collected.length}/${result.collection.total}`}
        </p>
        <div className="mt-2 grid grid-cols-1 divide-y divide-rd-text/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-rd-dark-text/20">
          {result.review.map((word) => {
            const delivered = STEP_ORDER.every(
              (step) => word.progress[step] === 'correct'
            );
            const item = getCulturalItem(word.countryCode);
            return (
              <div
                key={word.word}
                className="flex items-start gap-2 py-2 sm:px-2.5 sm:py-0 sm:first:pl-0 sm:last:pr-0"
              >
                <span className="text-xl" aria-hidden="true">
                  {item.emoji}
                </span>
                <div className="min-w-0">
                  <p className="font-serif text-sm font-bold text-rd-text dark:text-rd-dark-text">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-[10px] text-rd-muted dark:text-rd-dark-muted">
                    {word.flag} {word.countryName} · “{word.word}”
                  </p>
                </div>
                <span
                  className={
                    delivered
                      ? 'ml-auto shrink-0 font-mono text-[9px] font-bold uppercase tracking-wide text-rd-green'
                      : 'ml-auto shrink-0 font-mono text-[9px] font-bold uppercase tracking-wide text-rd-muted dark:text-rd-dark-muted'
                  }
                >
                  {delivered ? 'Delivered' : 'Left behind'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-3">
        <CommunityTarget target={result.target} />
      </div>

      <div className="mt-3 border-y border-rd-text/20 py-3 dark:border-rd-dark-text/20">
        <AtlasProgress atlas={result.atlas} />
        <p className="mt-2 text-xs text-rd-muted dark:text-rd-dark-muted">
          {exploredThreads} language thread
          {exploredThreads === 1 ? '' : 's'} traced this run ·{' '}
          {result.stats.players} players · {result.stats.solves} correct
          layovers
        </p>
        <p className="mt-1 font-mono text-[10px] text-rd-muted dark:text-rd-dark-muted">
          {result.stats.starts} starts · {result.stats.deliveries} delivered ·{' '}
          {result.stats.flies} flew on · {result.stats.perfectFlights} perfect
          flights
        </p>
        <p className="mt-1 text-xs text-rd-muted dark:text-rd-dark-muted">
          {result.atlas.discovered === 0
            ? 'The atlas is empty. The first thread is yours.'
            : `${percent}% of the language threads in this bank have been found by this community.`}
        </p>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={onShare}
          className="bg-rd-text px-4 py-2.5 text-sm font-semibold text-rd-bg transition-colors hover:bg-rd-orange hover:text-white dark:bg-rd-dark-text dark:text-rd-dark-bg dark:hover:bg-rd-orange dark:hover:text-white"
        >
          Share result
        </button>
        <button
          type="button"
          onClick={onOpenAtlas}
          className="border border-rd-text/40 px-4 py-2.5 text-sm font-semibold text-rd-text transition-colors hover:border-rd-orange hover:text-rd-orange dark:border-rd-dark-text/40 dark:text-rd-dark-text"
        >
          Open atlas
        </button>
      </div>

      <div className="mt-4">
        <h3 className="font-serif text-sm font-bold text-rd-text dark:text-rd-dark-text">
          Your route
        </h3>
        <div className="mt-1.5 divide-y divide-rd-text/20 border-y border-rd-text/20 dark:divide-rd-dark-text/20 dark:border-rd-dark-text/20">
          {result.review.map((word) => {
            const correct = STEP_ORDER.filter(
              (step) => word.progress[step] === 'correct'
            ).length;
            return (
              <div key={word.word} className="px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-serif text-base font-bold text-rd-text dark:text-rd-dark-text">
                    {word.word}
                  </p>
                  <span
                    className={
                      correct === 3
                        ? 'font-mono text-xs font-bold text-rd-green'
                        : 'font-mono text-xs font-bold text-rd-orange'
                    }
                  >
                    {correct}/3
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-rd-muted dark:text-rd-dark-muted">
                  {word.language} · literally “{word.literal}” · {word.flag}{' '}
                  {word.countryName}
                </p>
                <p className="mt-1 text-xs text-rd-muted dark:text-rd-dark-muted">
                  {word.note}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    navigateTo(
                      `https://www.etymonline.com/word/${encodeURIComponent(word.word)}`
                    )
                  }
                  className="mt-1 text-xs font-semibold text-rd-blue underline decoration-dotted underline-offset-4 hover:text-rd-orange"
                >
                  Etymonline
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4">
        <h3 className="font-serif text-sm font-bold text-rd-text dark:text-rd-dark-text">
          Today’s leaderboard
        </h3>
        {result.leaderboard.length === 0 ? (
          <p className="mt-1.5 font-serif text-xs italic text-rd-muted dark:text-rd-dark-muted">
            You are the first finisher.
          </p>
        ) : (
          <ol className="mt-1.5 divide-y divide-rd-text/20 border-y border-rd-text/20 dark:divide-rd-dark-text/20 dark:border-rd-dark-text/20">
            {result.leaderboard.map((entry, index) => (
              <li
                key={`${entry.userId}-${index}`}
                className={[
                  'flex items-center gap-2 px-3 py-2 text-xs',
                  entry.username === username
                    ? 'font-semibold text-rd-orange'
                    : 'text-rd-text dark:text-rd-dark-text',
                ].join(' ')}
              >
                <span className="w-4 text-right font-mono tabular-nums text-rd-muted dark:text-rd-dark-muted">
                  {index + 1}
                </span>
                <span className="truncate">u/{entry.username}</span>
                <span className="ml-auto font-mono tabular-nums">
                  {formatCargo(entry.cargo)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className="mt-4 text-center font-serif text-xs italic text-rd-muted dark:text-rd-dark-muted">
        Next route in <NextPuzzleCountdown /> · 00:00 UTC
      </p>
    </div>
  );
};
