/* eslint-disable react-refresh/only-export-components */
import './index.css';

import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { context, requestExpandedMode } from '@devvit/web/client';
import type { ErrorResponse, TeaserResponse } from '../shared/api';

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

  const targetPercent = teaser
    ? teaser.target.total === 0
      ? 0
      : Math.round(
          (teaser.target.discovered / teaser.target.total) * 100
        )
    : 0;
  const atlasPercent = teaser
    ? teaser.atlas.total === 0
      ? 0
      : Math.round((teaser.atlas.discovered / teaser.atlas.total) * 100)
    : 0;

  return (
    <div className="min-h-[248px] bg-rd-bg p-4 text-rd-text dark:bg-rd-dark-bg dark:text-rd-dark-text">
      <div className="flex items-center justify-between text-xs text-rd-muted dark:text-rd-dark-muted">
        <span className="font-semibold">
          {context.subredditName ? `r/${context.subredditName}` : 'Mother Tongue'}
        </span>
        <span>{teaser ? `#${teaser.puzzleNumber}` : '—'}</span>
      </div>

      <div className="mt-2 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Mother Tongue</h1>
          <p className="mt-1 text-sm text-rd-muted dark:text-rd-dark-muted">
            Carry three borrowed words home. Bank the cargo or risk it on the
            boss.
          </p>
        </div>
        {teaser && teaser.streak.count > 0 ? (
          <span className="shrink-0 text-xs font-semibold text-rd-muted dark:text-rd-dark-muted">
            {teaser.streak.count} day streak
          </span>
        ) : null}
      </div>

      <div className="mt-3 rounded-lg border border-rd-border bg-rd-subtle p-3 dark:border-rd-dark-border dark:bg-rd-dark-subtle">
        <p className="text-xs font-semibold text-rd-muted dark:text-rd-dark-muted">
          Today’s first word
        </p>
        <p className="mt-1 text-2xl font-bold">
          {teaser?.word ?? '· · ·'}
        </p>
        <p className="mt-1 text-xs text-rd-muted dark:text-rd-dark-muted">
          3 words · 3 checkpoints each · about a minute
        </p>
      </div>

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
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-rd-border dark:bg-rd-dark-border">
            <div
              className="h-full rounded-full bg-rd-orange"
              style={{ width: `${targetPercent}%` }}
            />
          </div>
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
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-rd-border dark:bg-rd-dark-border">
          <div
            className="h-full rounded-full bg-rd-orange"
            style={{ width: `${atlasPercent}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}
        className="mt-4 w-full rounded-full bg-rd-orange px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rd-orange-hover"
      >
        Play today’s run
      </button>
      <p className="mt-2 text-center text-[11px] text-rd-muted dark:text-rd-dark-muted">
        The atlas is shared by this community.
      </p>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<Splash />);
