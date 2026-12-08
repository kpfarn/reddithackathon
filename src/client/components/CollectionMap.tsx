import type { CollectionSummary, CountryProgress } from '../../shared/api';
import { getCulturalItem } from '../../shared/culture';
import { COUNTRY_CENTERS, COUNTRY_PATHS } from './worldPaths';

const MAP = {
  ink: '#123c4a',
  orange: '#b84424',
  cream: '#fff8e6',
} as const;

const LABEL_OFFSETS: Record<string, { x: number; y: number }> = {
  is: { x: -6, y: 0 },
  ie: { x: -8, y: -4 },
  no: { x: -14, y: -6 },
  se: { x: 10, y: -8 },
  fi: { x: 14, y: -4 },
  nl: { x: -8, y: -2 },
  de: { x: 5, y: 5 },
  cz: { x: 8, y: 12 },
  fr: { x: -8, y: 8 },
  es: { x: -8, y: 4 },
  it: { x: 8, y: 8 },
  gr: { x: 12, y: 12 },
};

export const CollectionMap = ({
  countries,
  collection,
}: {
  countries: CountryProgress[];
  collection: CollectionSummary;
}) => (
  <div>
    <div className="relative overflow-hidden border border-rd-text/20 bg-[#e3f6ff] dark:border-rd-dark-text/20">
      <img
        src="/world-map.svg"
        alt=""
        aria-hidden="true"
        width={950}
        height={620}
        className="block h-auto w-full"
        draggable={false}
      />
      <svg
        viewBox="0 0 950 620"
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label={`Collection map: ${collection.collected.length} of ${collection.total} countries collected`}
      >
        {countries.map((country) => {
          const paths = COUNTRY_PATHS[country.code] ?? [];
          const center = COUNTRY_CENTERS[country.code];
          const offset = LABEL_OFFSETS[country.code];
          const item = getCulturalItem(country.code);
          const found = collection.collected.includes(country.code);
          return (
            <g key={country.code}>
              {paths.map((path, index) => (
                <path
                  key={index}
                  d={path}
                  fill={found ? MAP.orange : MAP.cream}
                  fillOpacity={found ? 0.92 : 0.55}
                  stroke={found ? MAP.cream : MAP.ink}
                  strokeOpacity={found ? 0.95 : 0.35}
                  strokeWidth={0.65}
                  strokeLinejoin="round"
                >
                  <title>
                    {`${country.name}: ${item.name} — ${
                      found ? 'collected' : 'waiting'
                    }`}
                  </title>
                </path>
              ))}
              {found && center ? (
                <g
                  transform={`translate(${center.x + (offset?.x ?? 0)} ${
                    center.y + (offset?.y ?? 0)
                  })`}
                >
                  <circle
                    r={6.5}
                    fill={MAP.cream}
                    stroke={MAP.orange}
                    strokeWidth={1.5}
                  />
                  <text
                    y={0.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={8.5}
                    fontFamily="inherit"
                  >
                    {item.emoji}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-rd-muted dark:text-rd-dark-muted">
      <span className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full border-2 border-rd-orange bg-[#fff8e6]" />
        Collected
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-none border border-rd-faint bg-[#fff8e6]/60 dark:border-rd-dark-faint" />
        Waiting
      </span>
      <span className="ml-auto font-mono text-rd-orange">
        {collection.collected.length}/{collection.total}
      </span>
    </div>
  </div>
);
