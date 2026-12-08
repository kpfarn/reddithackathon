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
              Delivery target: {teaser.target.flag} {teaser.target.name}
            </span>
            <span className="font-mono font-semibold tabular-nums text-rd-orange">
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

      <button
        type="button"
        onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}
        className="mt-4 w-full bg-rd-text px-4 py-2.5 text-sm font-semibold text-rd-bg transition-colors hover:bg-rd-orange hover:text-white dark:bg-rd-dark-text dark:text-rd-dark-bg dark:hover:bg-rd-orange dark:hover:text-white"
      >
        Play today’s 2 words
      </button>
      <p className="mt-2 text-center font-serif text-[11px] italic text-rd-muted dark:text-rd-dark-muted">
        Misses still reveal the route.
      </p>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<Splash />);
