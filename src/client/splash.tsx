/* eslint-disable react-refresh/only-export-components */
import './index.css';

import type { MouseEvent } from 'react';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { context, requestExpandedMode } from '@devvit/web/client';
import type { ErrorResponse, TeaserResponse } from '../shared/api';
import { getAtlasPercent } from '../shared/ui';
import { CargoJourney } from './components/CargoJourney';
import { ProgressBar } from './components/ProgressBar';

const CloudButton = ({
  onClick,
}: {
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="group relative mx-auto mt-3 block w-full max-w-[340px]"
  >
    <svg viewBox="0 0 320 88" className="block w-full" aria-hidden="true">
      <path
        d="M40 72 C20 72 8 60 16 48 C2 34 16 16 36 20 C42 4 66 0 80 12 C94 -2 120 2 130 18 C146 4 172 10 178 28 C196 16 222 24 224 42 C244 38 262 52 256 66 C274 70 282 84 264 88 H48 C38 88 34 78 40 72 Z"
        strokeWidth={2.5}
        strokeLinejoin="round"
        transform="translate(18 0)"
        className="fill-rd-text stroke-rd-orange transition-colors group-hover:fill-rd-orange dark:fill-rd-dark-text"
      />
    </svg>
    <span className="absolute inset-0 flex items-center justify-center gap-2.5 px-6 text-sm font-bold text-rd-bg transition-colors group-hover:text-white dark:text-rd-dark-bg dark:group-hover:text-rd-dark-bg">
      <span
        className="h-0 w-0 border-y-[7px] border-l-[10px] border-y-transparent border-l-rd-orange transition-colors group-hover:border-l-white dark:group-hover:border-l-rd-dark-bg"
        aria-hidden="true"
      />
      Play today’s 2 words
    </span>
  </button>
);

const Splash = () => {
  const [teaser, setTeaser] = useState<TeaserResponse | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch('/api/teaser')
      .then((response) => response.json())
      .then((payload: TeaserResponse | ErrorResponse) => {
        if (mounted && payload.type === 'teaser') setTeaser(payload);
      })
      .catch((error) => {
        console.error('Mother Tongue teaser failed', error);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const atlasPercent = teaser ? getAtlasPercent(teaser.atlas) : 0;

  return (
    <div className="min-h-[248px] bg-rd-bg p-4 text-rd-text dark:bg-rd-dark-bg dark:text-rd-dark-text">
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
        <span>
          {context.subredditName
            ? `r/${context.subredditName}`
            : 'Mother Tongue'}
        </span>
        <span className="font-mono tracking-normal">
          {teaser ? `Flight #${teaser.puzzleNumber}` : '—'}
        </span>
      </div>

      <div className="mt-2 flex items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold leading-none">
            Mother Tongue
          </h1>
          <p className="mt-1 text-sm text-rd-muted dark:text-rd-dark-muted">
            Load crates. Deliver items.
          </p>
        </div>
        {teaser && teaser.streak.count > 0 ? (
          <span className="shrink-0 font-mono text-xs font-semibold text-rd-muted dark:text-rd-dark-muted">
            {teaser.streak.count}-day streak
          </span>
        ) : null}
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
          Today’s first word
        </p>
        <p className="font-serif text-lg font-bold text-rd-text dark:text-rd-dark-text">
          {teaser?.word ?? '· · ·'}
        </p>
      </div>
      <CloudButton
        onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}
      />
      <div className="mt-1 overflow-hidden border-y border-rd-text/20 dark:border-rd-dark-text/20">
        <CargoJourney word={teaser?.word ?? 'word'} />
      </div>
      <p className="mt-1.5 text-center text-[11px] text-rd-muted dark:text-rd-dark-muted">
        2 deliveries · 6 layovers · one route to English
      </p>

      {teaser ? (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-serif font-bold text-rd-text dark:text-rd-dark-text">
              Delivery target
            </span>
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
              Sealed
            </span>
          </div>
          <p className="mt-1 font-serif text-[11px] italic text-rd-muted dark:text-rd-dark-muted">
            Revealed on the home layover.
          </p>
        </div>
      ) : null}

      <div className="mt-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-serif font-bold text-rd-muted dark:text-rd-dark-muted">
            Community atlas
          </span>
          <span className="font-mono font-semibold tabular-nums text-rd-text dark:text-rd-dark-text">
            {teaser ? `${teaser.atlas.discovered}/${teaser.atlas.total}` : '—'}
          </span>
        </div>
        <ProgressBar
          className="mt-1"
          percent={atlasPercent}
          label="Community atlas thread discovery"
        />
        <p className="mt-1 font-mono text-[10px] text-rd-muted dark:text-rd-dark-muted">
          Collection{' '}
          {teaser
            ? `${teaser.collection.collected.length}/${teaser.collection.total}`
            : '—'}
        </p>
      </div>

      <p className="mt-2 text-center font-serif text-[11px] italic text-rd-muted dark:text-rd-dark-muted">
        Misses still reveal the route.
      </p>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<Splash />);
