/* eslint-disable react-refresh/only-export-components */
import './index.css';

import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { context, requestExpandedMode } from '@devvit/web/client';
import type { ErrorResponse, TeaserResponse } from '../shared/api';
import { getAtlasPercent, getTargetPercent } from '../shared/game';
import { CargoJourney } from './components/CargoJourney';
import { ProgressBar } from './components/ProgressBar';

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

  const targetPercent = teaser ? getTargetPercent(teaser.target) : 0;
  const atlasPercent = teaser ? getAtlasPercent(teaser.atlas) : 0;

  return (
    <div className="min-h-[248px] bg-rd-bg p-4 text-rd-text dark:bg-rd-dark-bg dark:text-rd-dark-text">
      <div className="flex items-center justify-between text-xs text-rd-muted dark:text-rd-dark-muted">
        <span className="font-semibold">
          {context.subredditName
            ? `r/${context.subredditName}`
            : 'Mother Tongue'}
        </span>
        <span>{teaser ? `#${teaser.puzzleNumber}` : '—'}</span>
      </div>

      <div className="mt-2 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Mother Tongue</h1>
          <p className="mt-1 text-sm text-rd-muted dark:text-rd-dark-muted">
            Guess the route. Keep the cargo.
          </p>
        </div>
        {teaser && teaser.streak.count > 0 ? (
          <span className="shrink-0 text-xs font-semibold text-rd-muted dark:text-rd-dark-muted">
            {teaser.streak.count}-day streak
          </span>
        ) : null}
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-rd-muted dark:text-rd-dark-muted">
          Today’s first word
        </p>
        <p className="text-base font-bold text-rd-text dark:text-rd-dark-text">
          {teaser?.word ?? '· · ·'}
        </p>
      </div>
      <div className="mt-1 overflow-hidden rounded-xl">
        <CargoJourney word={teaser?.word ?? 'word'} />
      </div>
      <p className="mt-1.5 text-center text-[11px] text-rd-muted dark:text-rd-dark-muted">
        3 words · 9 guesses · about a minute
      </p>

      {teaser ? (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-rd-text dark:text-rd-dark-text">
              Target: {teaser.target.flag} {teaser.target.name}
            </span>
            <span className="font-semibold tabular-nums text-rd-orange">
              {teaser.target.completed
                ? 'Filled'
                : `${teaser.target.discovered}/${teaser.target.total}`}
            </span>
          </div>
          <ProgressBar
            className="mt-1"
            percent={targetPercent}
            label={`${teaser.target.name} community target progress`}
          />
        </div>
      ) : null}

      <div className="mt-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-rd-muted dark:text-rd-dark-muted">
            Community atlas
          </span>
          <span className="font-semibold tabular-nums text-rd-text dark:text-rd-dark-text">
            {teaser ? `${teaser.atlas.discovered}/${teaser.atlas.total}` : '—'}
          </span>
        </div>
        <ProgressBar
          className="mt-1"
          percent={atlasPercent}
          label="Community atlas thread discovery"
        />
      </div>

      <button
        type="button"
        onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}
        className="mt-4 w-full rounded-full bg-rd-orange px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rd-orange-hover"
      >
        Play today’s 3 words
      </button>
      <p className="mt-2 text-center text-[11px] text-rd-muted dark:text-rd-dark-muted">
        Misses still reveal the route.
      </p>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<Splash />);
