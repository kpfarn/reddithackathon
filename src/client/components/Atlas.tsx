import { REGION_ORDER } from '../../shared/content';
import type {
  AtlasSummary,
  AtlasTarget,
  CountryProgress,
  CountryThread,
} from '../../shared/api';
import { getAtlasPercent, getCountryPercent } from '../../shared/game';

type AtlasProps = {
  countries: CountryProgress[];
  atlas: AtlasSummary;
  target: AtlasTarget;
  stats: { players: number; solves: number };
  onClose?: () => void;
  showHeader?: boolean;
};

const ThreadDots = ({ threads }: { threads: CountryThread[] }) => (
  <span className="flex items-center gap-0.5" aria-hidden="true">
    {threads.map((thread) => (
      <span
        key={thread.id}
        className={
          thread.discovered
            ? 'h-1.5 w-1.5 rounded-full bg-rd-orange'
            : 'h-1.5 w-1.5 rounded-full bg-rd-border dark:bg-rd-dark-border'
        }
      />
    ))}
  </span>
);

const CountryRow = ({ country }: { country: CountryProgress }) => {
  const percent = getCountryPercent(country);
  const full = country.total > 0 && country.discovered === country.total;

  return (
    <div
      className="rounded-lg border border-rd-border px-2.5 py-2 dark:border-rd-dark-border"
      title={country.threads
        .map(
          (thread) =>
            `${thread.language}: ${thread.discovered ? 'found' : 'waiting'} · ${thread.wordCount} word${thread.wordCount === 1 ? '' : 's'}`
        )
        .join('\n')}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span aria-hidden="true">{country.flag}</span>
          <span className="truncate text-xs font-medium text-rd-text dark:text-rd-dark-text">
            {country.name}
          </span>
        </div>
        <span
          className={[
            'text-[11px] font-semibold tabular-nums',
            full
              ? 'text-rd-green'
              : country.discovered > 0
                ? 'text-rd-orange'
                : 'text-rd-muted dark:text-rd-dark-muted',
          ].join(' ')}
        >
          {country.discovered}/{country.total}
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <ThreadDots threads={country.threads} />
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-rd-border dark:bg-rd-dark-border">
          <div
            className={[
              'h-full rounded-full',
              full ? 'bg-rd-green' : 'bg-rd-orange',
            ].join(' ')}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export const AtlasProgress = ({ atlas }: { atlas: AtlasSummary }) => {
  const percent = getAtlasPercent(atlas);
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-rd-muted dark:text-rd-dark-muted">
          Community atlas
        </span>
        <span className="font-semibold tabular-nums text-rd-text dark:text-rd-dark-text">
          {atlas.discovered}/{atlas.total} threads
        </span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-rd-border dark:bg-rd-dark-border">
        <div
          className="h-full rounded-full bg-rd-orange"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

export const Atlas = ({
  countries,
  atlas,
  target,
  stats,
  onClose,
  showHeader = true,
}: AtlasProps) => {
  const targetPercent =
    target.total === 0
      ? 0
      : Math.round((target.discovered / target.total) * 100);

  return (
    <div className="rounded-xl border border-rd-border bg-rd-card p-4 dark:border-rd-dark-border dark:bg-rd-dark-card">
      {showHeader ? (
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-rd-text dark:text-rd-dark-text">
              Community atlas
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-rd-muted dark:text-rd-dark-muted">
              Each word’s home fills a language thread. Countries with more
              languages need more discoveries to fill.
            </p>
          </div>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-full border border-rd-border px-3 py-1.5 text-xs font-semibold text-rd-text hover:bg-rd-subtle dark:border-rd-dark-border dark:text-rd-dark-text dark:hover:bg-rd-dark-subtle"
            >
              Close
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="mt-3">
        <AtlasProgress atlas={atlas} />
      </div>

      <div className="mt-3 rounded-lg border border-rd-border p-3 dark:border-rd-dark-border">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-rd-text dark:text-rd-dark-text">
            Target: {target.flag} {target.name}
          </span>
          <span className="font-semibold tabular-nums text-rd-orange">
            {target.completed
              ? 'Filled'
              : `${target.discovered}/${target.total}`}
          </span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-rd-border dark:bg-rd-dark-border">
          <div
            className="h-full rounded-full bg-rd-orange"
            style={{ width: `${targetPercent}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-rd-muted dark:text-rd-dark-muted">
          {target.completed
            ? 'The community filled this country.'
            : `Correct home answers here earn +${target.bonusPercent}% of your cargo.`}
        </p>
      </div>

      <div className="mt-4 space-y-3">
        {REGION_ORDER.map((region) => {
          const regionCountries = countries.filter(
            (country) => country.region === region
          );
          if (regionCountries.length === 0) return null;
          return (
            <section key={region}>
              <h3 className="text-xs font-semibold text-rd-muted dark:text-rd-dark-muted">
                {region}
              </h3>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {regionCountries.map((country) => (
                  <CountryRow key={country.code} country={country} />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-4 rounded-lg border border-rd-border p-3 dark:border-rd-dark-border">
        <div className="flex items-center justify-between gap-2 text-xs">
          <h3 className="font-semibold text-rd-text dark:text-rd-dark-text">
            Recent discoveries
          </h3>
          <span className="tabular-nums text-rd-muted dark:text-rd-dark-muted">
            {stats.players} players
          </span>
        </div>
        {atlas.recent.length === 0 ? (
          <p className="mt-2 text-xs text-rd-muted dark:text-rd-dark-muted">
            No threads yet. Trace the first word home.
          </p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {atlas.recent.map((discovery, index) => (
              <li
                key={`${discovery.threadId}-${discovery.word}-${index}`}
                className="flex items-center gap-1.5 text-xs text-rd-text dark:text-rd-dark-text"
              >
                <span aria-hidden="true">{discovery.flag}</span>
                <span className="font-medium">{discovery.language}</span>
                <span className="text-rd-faint dark:text-rd-dark-faint">·</span>
                <span className="truncate">{discovery.word}</span>
                <span className="ml-auto shrink-0 text-[11px] text-rd-muted dark:text-rd-dark-muted">
                  u/{discovery.username}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-rd-muted dark:text-rd-dark-muted">
        The atlas is shared by this community and persists across days.
      </p>
    </div>
  );
};
