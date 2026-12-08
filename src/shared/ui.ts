import type {
  AtlasSummary,
  AtlasTarget,
  CountryProgress,
  GuessStep,
} from './api';

export const STEP_ORDER: GuessStep[] = ['origin', 'meaning', 'country'];

export const formatCargo = (value: number): string =>
  Math.round(value).toLocaleString('en-US');

export const getAtlasPercent = (atlas: AtlasSummary): number => {
  if (atlas.total === 0) return 0;
  return Math.round((atlas.discovered / atlas.total) * 100);
};

export const getCountryPercent = (country: CountryProgress): number => {
  if (country.total === 0) return 0;
  return Math.round((country.discovered / country.total) * 100);
};

export const getTargetPercent = (target: AtlasTarget): number => {
  if (target.total === 0) return 0;
  return Math.round((target.discovered / target.total) * 100);
};
