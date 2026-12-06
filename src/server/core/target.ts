import { redis } from '@devvit/web/server';
import type { AtlasTarget } from '../../shared/api';
import type { CountryProgress } from '../../shared/api';
import {
  TARGET_BONUS_PERCENT,
  buildDailyPuzzle,
  getCountriesProgress,
  hashString,
  mulberry32,
} from '../../shared/game';
import { getDiscoveredThreads } from './storage';

const pickCandidate = (
  candidates: CountryProgress[],
  dayKey: string
): CountryProgress | undefined => {
  if (candidates.length === 0) return undefined;
  const rng = mulberry32(hashString(`${dayKey}:target`));
  const index = Math.floor(rng() * candidates.length);
  return candidates[index] ?? candidates[0];
};

export const getDailyTarget = async (
  dayKey: string,
  discoveredInput?: ReadonlySet<string>
): Promise<AtlasTarget> => {
  const discovered = discoveredInput ?? (await getDiscoveredThreads());
  const countries = getCountriesProgress(discovered);
  const key = `mt2:day:${dayKey}:target`;
  const stored = await redis.get(key);
  let code = stored;

  if (!code) {
    const puzzleCountries = new Set(
      buildDailyPuzzle(dayKey).words.map((word) => word.countryCode)
    );
    const unfinished = countries.filter(
      (country) => country.discovered < country.total
    );
    const dayUnfinished = unfinished.filter((country) =>
      puzzleCountries.has(country.code)
    );
    const oneLeft = dayUnfinished.filter(
      (country) => country.total - country.discovered === 1
    );
    const twoLeft = dayUnfinished.filter(
      (country) => country.total - country.discovered === 2
    );
    const pool =
      oneLeft.length > 0
        ? oneLeft
        : twoLeft.length > 0
          ? twoLeft
          : dayUnfinished.length > 0
            ? dayUnfinished
            : unfinished;
    const chosen =
      pickCandidate(pool, dayKey) ?? pickCandidate(countries, dayKey);
    code = chosen?.code ?? '';

    if (code) {
      await redis.set(key, code, {
        expiration: new Date(Date.now() + 7 * 86_400_000),
      });
    }
  }

  const country =
    countries.find((candidate) => candidate.code === code) ?? countries[0];

  if (!country) {
    return {
      code: '',
      name: 'the atlas',
      flag: '🏳️',
      discovered: 0,
      total: 0,
      completed: false,
      bonusPercent: TARGET_BONUS_PERCENT,
    };
  }

  return {
    code: country.code,
    name: country.name,
    flag: country.flag,
    discovered: country.discovered,
    total: country.total,
    completed: country.total > 0 && country.discovered === country.total,
    bonusPercent: TARGET_BONUS_PERCENT,
  };
};
