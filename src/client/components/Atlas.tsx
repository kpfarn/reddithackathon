import { REGION_ORDER } from '../../shared/content';
import type {
  AtlasSummary,
  AtlasTarget,
  CollectionSummary,
  CountryProgress,
  CountryThread,
} from '../../shared/api';
import { getCulturalItem } from '../../shared/culture';
import { getAtlasPercent } from '../../shared/game';
import { CommunityTarget } from './CommunityTarget';
import { ProgressBar } from './ProgressBar';

type AtlasProps = {
  countries: CountryProgress[];
  atlas: AtlasSummary;
  target: AtlasTarget;
  targetRevealed?: boolean;
  collection: CollectionSummary;
  stats: {
    players: number;
    solves: number;
    starts: number;
    deliveries: number;
    flies: number;
    perfectFlights: number;
  };
  onClose?: () => void;
  showHeader?: boolean;
};

const ThreadStamps = ({ threads }: { threads: CountryThread[] }) => (
  <span className="flex flex-wrap items-center gap-1" aria-hidden="true">
    {threads.map((thread) => (
      <span
        key={thread.id}
        className={
          thread.discovered
            ? 'h-2 w-3 bg-rd-orange'
            : 'h-2 w-3 border border-rd-border dark:border-rd-dark-border'
        }
      />
    ))}
  </span>
);

const CountryRow = ({ country }: { country: CountryProgress }) => {
  const full = country.total > 0 && country.discovered === country.total;

  return (
    <div
      className="border-b border-rd-text/15 py-2 dark:border-rd-dark-text/15"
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
        <ThreadStamps threads={country.threads} />
        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-rd-muted dark:text-rd-dark-muted">
          {country.threads.length} thread
          {country.threads.length === 1 ? '' : 's'}
        </span>
      </div>
    </div>
  );
};

export const AtlasProgress = ({ atlas }: { atlas: AtlasSummary }) => {
  const percent = getAtlasPercent(atlas);
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-serif text-xs font-bold text-rd-muted dark:text-rd-dark-muted">
          Community atlas
        </span>
        <span className="font-mono text-xs font-semibold tabular-nums text-rd-text dark:text-rd-dark-text">
          {atlas.discovered}/{atlas.total} threads
        </span>
      </div>
      <div className="mt-1">
        <ProgressBar
          percent={percent}
          label="Community atlas thread discovery"
        />
      </div>
    </div>
  );
};

export const Atlas = ({
  countries,
  atlas,
  target,
  targetRevealed = true,
  collection,
  stats,
  onClose,
  showHeader = true,
}: AtlasProps) => {
  return (
    <div className="border border-rd-text/30 bg-rd-bg p-4 dark:border-rd-dark-text/30 dark:bg-rd-dark-bg">
      {showHeader ? (
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-rd-text dark:text-rd-dark-text">
              Community atlas
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-rd-muted dark:text-rd-dark-muted">
              Every home guess lights a thread, right or wrong. More languages
              means more discoveries.
            </p>
          </div>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 text-xs font-semibold text-rd-muted underline decoration-dotted underline-offset-4 hover:text-rd-orange dark:text-rd-dark-muted"
            >
              Close
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="mt-3">
        <AtlasProgress atlas={atlas} />
      </div>

      <div className="mt-3">
        <CommunityTarget target={target} revealed={targetRevealed} />
      </div>

      <div className="mt-4 border-y border-rd-text/20 py-3 dark:border-rd-dark-text/20">
        <div className="flex items-center justify-between gap-2 text-xs">
          <h3 className="font-serif text-sm font-bold text-rd-text dark:text-rd-dark-text">
            Your collection
          </h3>
          <span className="font-mono font-bold tabular-nums text-rd-orange">
            {collection.collected.length}/{collection.total}
          </span>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-x-4 sm:grid-cols-3">
          {countries.map((country) => {
            const item = getCulturalItem(country.code);
            const found = collection.collected.includes(country.code);
            return (
              <div
                key={country.code}
                className="flex min-w-0 items-baseline gap-1.5 border-b border-dashed border-rd-text/15 py-1.5 text-xs dark:border-rd-dark-text/15"
                title={`${country.name}: ${found ? 'collected' : 'not collected'}`}
              >
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-rd-muted dark:text-rd-dark-muted">
                  {country.code}
                </span>
                <span
                  className={
                    found
                      ? 'truncate text-rd-text dark:text-rd-dark-text'
                      : 'truncate text-rd-faint dark:text-rd-dark-faint'
                  }
                >
                  {item.name}
                </span>
                <span
                  className={
                    found
                      ? 'ml-auto text-rd-orange'
                      : 'ml-auto text-rd-faint dark:text-rd-dark-faint'
                  }
                >
                  {found ? '✓' : '·'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {REGION_ORDER.map((region) => {
          const regionCountries = countries.filter(
            (country) => country.region === region
          );
          if (regionCountries.length === 0) return null;
          return (
            <section key={region}>
              <h3 className="font-serif text-xs font-bold text-rd-muted dark:text-rd-dark-muted">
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

      <div className="mt-4 border-y border-rd-text/20 py-3 dark:border-rd-dark-text/20">
        <div className="flex items-center justify-between gap-2 text-xs">
          <h3 className="font-serif text-sm font-bold text-rd-text dark:text-rd-dark-text">
            Recent discoveries
          </h3>
          <span className="font-mono tabular-nums text-rd-muted dark:text-rd-dark-muted">
            {stats.players} players
          </span>
        </div>
        {atlas.recent.length === 0 ? (
          <p className="mt-2 text-xs text-rd-muted dark:text-rd-dark-muted">
            No threads yet. Guess a home country to start the atlas.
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
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-rd-text/15 pt-2 font-mono text-[10px] text-rd-muted dark:border-rd-dark-text/15 dark:text-rd-dark-muted">
          <span>{stats.starts} starts</span>
          <span>{stats.deliveries} delivered</span>
          <span>{stats.flies} flew on</span>
          <span>{stats.perfectFlights} perfect flights</span>
        </div>
      </div>

      <p className="mt-3 font-serif text-[11px] italic leading-relaxed text-rd-muted dark:text-rd-dark-muted">
        The atlas is shared by this community and persists across days.
      </p>
    </div>
  );
};
