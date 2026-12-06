import { useEffect, useState } from 'react';
import { navigateTo } from '@devvit/web/client';
import type { FinishResponse } from '../../shared/api';
import { STEP_ORDER, formatCargo, getAtlasPercent } from '../../shared/game';
import { AtlasProgress } from './Atlas';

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

const TargetRow = ({ result }: { result: FinishResponse }) => {
  const target = result.target;
  const percent =
    target.total === 0
      ? 0
      : Math.round((target.discovered / target.total) * 100);

  return (
    <div className="rounded-lg border border-rd-border p-3 dark:border-rd-dark-border">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-rd-text dark:text-rd-dark-text">
          Target: {target.flag} {target.name}
        </span>
        <span className="font-semibold tabular-nums text-rd-orange">
          {target.completed ? 'Filled' : `${target.discovered}/${target.total}`}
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

  return (
    <div className="rounded-xl border border-rd-border bg-rd-card p-4 dark:border-rd-dark-border dark:bg-rd-dark-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs text-rd-muted dark:text-rd-dark-muted">
            Mother Tongue #{puzzleNumber} · route complete
          </p>
          <p className="mt-1 text-4xl font-bold tabular-nums text-rd-text dark:text-rd-dark-text">
            {formatCargo(result.cargo)}
            <span className="ml-1 text-base font-medium text-rd-muted dark:text-rd-dark-muted">
              cargo
            </span>
          </p>
          <p className="mt-1 text-xs text-rd-muted dark:text-rd-dark-muted">
            {result.correctSteps}/9 checkpoints correct
          </p>
        </div>
        <div className="text-right text-xs text-rd-muted dark:text-rd-dark-muted">
          <p className="font-semibold text-rd-text dark:text-rd-dark-text">
            {result.rank ? `#${result.rank} today` : 'Top 100+'}
          </p>
          <p className="mt-0.5">
            {result.streak.count} day streak
          </p>
        </div>
      </div>

      <div className="mt-3">
        <TargetRow result={result} />
      </div>

      <div className="mt-3 rounded-lg border border-rd-border p-3 dark:border-rd-dark-border">
        <AtlasProgress atlas={result.atlas} />
        <p className="mt-2 text-xs text-rd-muted dark:text-rd-dark-muted">
          {exploredThreads} language thread
          {exploredThreads === 1 ? '' : 's'} explored today ·{' '}
          {result.stats.players} players · {result.stats.solves} correct steps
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
          className="rounded-full bg-rd-orange px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rd-orange-hover"
        >
          Share result
        </button>
        <button
          type="button"
          onClick={onOpenAtlas}
          className="rounded-full border border-rd-border px-4 py-2.5 text-sm font-semibold text-rd-text transition-colors hover:bg-rd-subtle dark:border-rd-dark-border dark:text-rd-dark-text dark:hover:bg-rd-dark-subtle"
        >
          Open atlas
        </button>
      </div>

      <div className="mt-4">
        <h3 className="text-xs font-semibold text-rd-muted dark:text-rd-dark-muted">
          Your route
        </h3>
        <div className="mt-1.5 divide-y divide-rd-border rounded-lg border border-rd-border dark:divide-rd-dark-border dark:border-rd-dark-border">
          {result.review.map((word) => {
            const correct = STEP_ORDER.filter(
              (step) => word.progress[step] === 'correct'
            ).length;
            return (
              <div key={word.word} className="px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-rd-text dark:text-rd-dark-text">
                    {word.word}
                  </p>
                  <span
                    className={
                      correct === 3
                        ? 'text-xs font-semibold text-rd-green'
                        : 'text-xs font-semibold text-rd-orange'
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
                  className="mt-1 text-xs font-semibold text-rd-blue hover:underline"
                >
                  Etymonline
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-xs font-semibold text-rd-muted dark:text-rd-dark-muted">
          Today’s leaderboard
        </h3>
        {result.leaderboard.length === 0 ? (
          <p className="mt-1.5 text-xs text-rd-muted dark:text-rd-dark-muted">
            You are the first finisher.
          </p>
        ) : (
          <ol className="mt-1.5 divide-y divide-rd-border rounded-lg border border-rd-border dark:divide-rd-dark-border dark:border-rd-dark-border">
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
                <span className="w-4 text-right tabular-nums text-rd-muted dark:text-rd-dark-muted">
                  {index + 1}
                </span>
                <span className="truncate">u/{entry.username}</span>
                <span className="ml-auto tabular-nums">
                  {formatCargo(entry.cargo)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-rd-muted dark:text-rd-dark-muted">
        Next route in <NextPuzzleCountdown /> · 00:00 UTC
      </p>
    </div>
  );
};
