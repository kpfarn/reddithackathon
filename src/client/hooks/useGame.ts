import { useCallback, useEffect, useState } from 'react';
import type {
  AtlasResponse,
  CommentResponse,
  DecisionAction,
  FlairResponse,
  DecisionResponse,
  ErrorResponse,
  FinishResponse,
  GuessResponse,
  GuessStep,
  InitResponse,
} from '../../shared/api';

export const useGame = () => {
  const [data, setData] = useState<InitResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [commented, setCommented] = useState(false);
  const [flairSet, setFlairSet] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/init');
      const payload: InitResponse | ErrorResponse = await response.json();
      if (!response.ok || payload.type !== 'init') {
        setError(
          payload.type === 'error'
            ? payload.message
            : 'Could not load today’s route.'
        );
        return;
      }
      setData(payload);
    } catch (loadError) {
      console.error('Mother Tongue init failed', loadError);
      setError('Could not load today’s route. Try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const guess = useCallback(
    async (
      wordId: string,
      step: GuessStep,
      value: string
    ): Promise<GuessResponse | null> => {
      setBusy(true);
      setNotice(null);
      try {
        const response = await fetch('/api/guess', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ wordId, step, guess: value }),
        });
        const payload: GuessResponse | ErrorResponse = await response.json();
        if (!response.ok || payload.type !== 'guess') {
          setNotice(
            payload.type === 'error'
              ? payload.message
              : 'That guess did not save.'
          );
          return null;
        }

        setData((previous) => {
          if (!previous) return previous;
          const updatedCountry = payload.country;
          const countries = updatedCountry
            ? previous.countries.map((country) =>
                country.code === updatedCountry.code ? updatedCountry : country
              )
            : previous.countries;

          return {
            ...previous,
            countries,
            atlas: payload.atlas,
            target: payload.target,
            collection: payload.collection,
            progress: payload.progress,
          };
        });

        return payload;
      } catch (guessError) {
        console.error('Mother Tongue guess failed', guessError);
        setNotice('The atlas could not be reached. Try again.');
        return null;
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const decide = useCallback(
    async (action: DecisionAction): Promise<DecisionResponse | null> => {
      setBusy(true);
      setNotice(null);
      try {
        const response = await fetch('/api/decide', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action }),
        });
        const payload: DecisionResponse | ErrorResponse = await response.json();
        if (!response.ok || payload.type !== 'decision') {
          setNotice(
            payload.type === 'error'
              ? payload.message
              : 'Could not settle the delivery.'
          );
          return null;
        }

        setData((previous) =>
          previous
            ? {
                ...previous,
                progress: payload.progress,
                target: payload.target,
              }
            : previous
        );

        return payload;
      } catch (decisionError) {
        console.error('Mother Tongue decision failed', decisionError);
        setNotice('Could not settle the delivery. Try again.');
        return null;
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const finish = useCallback(async (): Promise<FinishResponse | null> => {
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch('/api/finish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const payload: FinishResponse | ErrorResponse = await response.json();
      if (!response.ok || payload.type !== 'finish') {
        setNotice(
          payload.type === 'error'
            ? payload.message
            : 'Could not finish today’s route.'
        );
        return null;
      }

      setData((previous) =>
        previous
          ? {
              ...previous,
              atlas: payload.atlas,
              target: payload.target,
              collection: payload.collection,
              streak: payload.streak,
              rank: payload.rank,
              leaderboard: payload.leaderboard,
              stats: payload.stats,
              progress: {
                ...previous.progress,
                completed: true,
                cargo: payload.cargo,
                banked: payload.banked,
                wordIndex: previous.words.length,
                settledWords: previous.words.length,
                awaitingDecision: false,
                dailyTotal: payload.cargo,
                doubleNext: false,
                correctSteps: payload.correctSteps,
              },
            }
          : previous
      );

      return payload;
    } catch (finishError) {
      console.error('Mother Tongue finish failed', finishError);
      setNotice('Could not finish today’s route. Try again.');
      return null;
    } finally {
      setBusy(false);
    }
  }, []);

  const comment = useCallback(async (): Promise<CommentResponse | null> => {
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch('/api/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const payload: CommentResponse | ErrorResponse = await response.json();
      if (!response.ok || payload.type !== 'comment') {
        setNotice(
          payload.type === 'error'
            ? payload.message
            : 'Could not post to the daily thread.'
        );
        return null;
      }

      setCommented(true);
      return payload;
    } catch (commentError) {
      console.error('Mother Tongue comment failed', commentError);
      setNotice('Could not post to the daily thread. Try again.');
      return null;
    } finally {
      setBusy(false);
    }
  }, []);

  const setFlair = useCallback(async (): Promise<FlairResponse | null> => {
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch('/api/flair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const payload: FlairResponse | ErrorResponse = await response.json();
      if (!response.ok || payload.type !== 'flair') {
        setNotice(
          payload.type === 'error'
            ? payload.message
            : 'Could not set your collection flair.'
        );
        return null;
      }

      setFlairSet(true);
      return payload;
    } catch (flairError) {
      console.error('Mother Tongue flair failed', flairError);
      setNotice('Could not set your collection flair. Try again.');
      return null;
    } finally {
      setBusy(false);
    }
  }, []);

  const refreshAtlas = useCallback(async () => {
    try {
      const response = await fetch('/api/atlas');
      const payload: AtlasResponse | ErrorResponse = await response.json();
      if (!response.ok || payload.type !== 'atlas') return;
      setData((previous) =>
        previous
          ? {
              ...previous,
              countries: payload.countries,
              atlas: payload.atlas,
              target: payload.target,
              collection: payload.collection,
              stats: payload.stats,
            }
          : previous
      );
    } catch (refreshError) {
      console.error('Mother Tongue atlas refresh failed', refreshError);
    }
  }, []);

  return {
    data,
    loading,
    busy,
    error,
    notice,
    clearNotice: () => setNotice(null),
    guess,
    decide,
    finish,
    comment,
    commented,
    setFlair,
    flairSet,
    refreshAtlas,
    reload: load,
  } as const;
};
