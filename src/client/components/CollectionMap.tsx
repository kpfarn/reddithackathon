import type { CollectionSummary, CountryProgress } from '../../shared/api';
import { getCulturalItem } from '../../shared/culture';

const MAP = {
  water: '#e3f6ff',
  waterLine: '#c6ecfb',
  land: '#b9e8c8',
  landAlt: '#a4dfb9',
  edge: '#7bc9a0',
  ink: '#123c4a',
  orange: '#b84424',
  cream: '#fff8e6',
  faint: '#8a9a94',
  white: '#ffffff',
} as const;

const POSITIONS: Record<string, { x: number; y: number }> = {
  ca: { x: 120, y: 95 },
  gl: { x: 205, y: 55 },
  mx: { x: 145, y: 165 },
  ht: { x: 200, y: 190 },
  pe: { x: 190, y: 260 },
  br: { x: 230, y: 250 },
  is: { x: 252, y: 62 },
  ie: { x: 272, y: 90 },
  no: { x: 300, y: 60 },
  se: { x: 315, y: 70 },
  fi: { x: 335, y: 65 },
  nl: { x: 290, y: 98 },
  de: { x: 310, y: 100 },
  cz: { x: 326, y: 108 },
  fr: { x: 285, y: 115 },
  es: { x: 275, y: 135 },
  it: { x: 315, y: 130 },
  gr: { x: 338, y: 140 },
  ru: { x: 400, y: 80 },
  iq: { x: 360, y: 145 },
  ir: { x: 380, y: 140 },
  il: { x: 340, y: 150 },
  pk: { x: 395, y: 150 },
  in: { x: 410, y: 170 },
  bd: { x: 425, y: 170 },
  cn: { x: 475, y: 130 },
  jp: { x: 525, y: 135 },
  kr: { x: 505, y: 130 },
  id: { x: 475, y: 220 },
  au: { x: 560, y: 260 },
  nz: { x: 615, y: 295 },
  ke: { x: 370, y: 210 },
  ao: { x: 345, y: 230 },
  za: { x: 360, y: 275 },
};

const REGION_LABELS = [
  { label: 'AMERICAS', x: 145, y: 28 },
  { label: 'EUROPE', x: 290, y: 42 },
  { label: 'AFRICA', x: 340, y: 190 },
  { label: 'ASIA', x: 500, y: 52 },
  { label: 'OCEANIA', x: 572, y: 330 },
] as const;

export const CollectionMap = ({
  countries,
  collection,
}: {
  countries: CountryProgress[];
  collection: CollectionSummary;
}) => (
  <div>
    <div className="overflow-hidden border border-rd-text/20 bg-[#e3f6ff] dark:border-rd-dark-text/20">
      <svg
        viewBox="0 0 720 360"
        className="block w-full"
        role="img"
        aria-label={`Collection map: ${collection.collected.length} of ${collection.total} countries collected`}
      >
        <rect width={720} height={360} fill={MAP.water} />

        <path
          d="M42 320 q10 -6 20 0 t20 0"
          fill="none"
          stroke={MAP.waterLine}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <path
          d="M560 35 q10 -6 20 0 t20 0"
          fill="none"
          stroke={MAP.waterLine}
          strokeWidth={2.5}
          strokeLinecap="round"
        />

        <path
          d="M70 95 C85 65 125 45 170 55 C205 62 235 85 230 115 C225 145 200 160 180 180 C160 200 135 190 115 170 C95 150 70 130 70 95 Z"
          fill={MAP.land}
          stroke={MAP.edge}
          strokeWidth={2}
        />
        <path
          d="M185 35 C205 30 225 38 230 55 C235 72 220 82 205 78 C190 74 180 62 180 50 C180 43 182 38 185 35 Z"
          fill={MAP.landAlt}
          stroke={MAP.edge}
          strokeWidth={2}
        />
        <path
          d="M192 182 C198 178 206 180 207 186 C208 192 200 196 194 193 C190 190 190 186 192 182 Z"
          fill={MAP.landAlt}
          stroke={MAP.edge}
          strokeWidth={1.5}
        />
        <path
          d="M185 200 C210 190 235 205 240 230 C245 260 230 295 210 315 C190 335 175 310 168 285 C160 260 165 220 185 200 Z"
          fill={MAP.landAlt}
          stroke={MAP.edge}
          strokeWidth={2}
        />
        <path
          d="M255 75 C270 55 305 50 330 65 C350 78 350 100 340 118 C330 135 310 142 292 132 C278 125 265 138 255 128 C243 118 242 92 248 82 C250 78 252 76 255 75 Z"
          fill={MAP.landAlt}
          stroke={MAP.edge}
          strokeWidth={2}
        />
        <path
          d="M300 145 C325 132 365 138 388 160 C405 180 395 220 382 250 C370 282 350 305 332 298 C314 292 308 265 298 242 C288 220 280 190 290 170 C292 160 295 150 300 145 Z"
          fill={MAP.land}
          stroke={MAP.edge}
          strokeWidth={2}
        />
        <path
          d="M345 75 C380 52 445 48 505 62 C560 75 610 100 605 135 C600 170 565 195 525 205 C490 213 455 198 425 195 C392 192 370 175 352 152 C336 132 330 100 336 86 C338 80 341 77 345 75 Z"
          fill={MAP.landAlt}
          stroke={MAP.edge}
          strokeWidth={2}
        />
        <path
          d="M465 210 C475 204 487 208 490 218 C493 228 484 235 474 232 C464 229 460 218 465 210 Z"
          fill={MAP.landAlt}
          stroke={MAP.edge}
          strokeWidth={1.5}
        />
        <path
          d="M520 235 C545 222 580 228 602 245 C624 262 622 288 600 303 C578 318 545 315 525 300 C505 285 500 255 520 235 Z"
          fill={MAP.land}
          stroke={MAP.edge}
          strokeWidth={2}
        />
        <path
          d="M608 290 C618 284 628 292 624 302 C620 312 608 310 606 300 C605 296 606 292 608 290 Z"
          fill={MAP.landAlt}
          stroke={MAP.edge}
          strokeWidth={1.5}
        />

        {REGION_LABELS.map((region) => (
          <text
            key={region.label}
            x={region.x}
            y={region.y}
            textAnchor="middle"
            fontSize={9}
            fontWeight={700}
            fontFamily="inherit"
            letterSpacing={1.6}
            fill={MAP.ink}
            opacity={0.45}
          >
            {region.label}
          </text>
        ))}

        {countries.map((country) => {
          const position = POSITIONS[country.code];
          if (!position) return null;
          const item = getCulturalItem(country.code);
          const found = collection.collected.includes(country.code);
          return (
            <g
              key={country.code}
              transform={`translate(${position.x} ${position.y})`}
            >
              <title>
                {`${country.name}: ${item.name} — ${
                  found ? 'collected' : 'waiting'
                }`}
              </title>
              {found ? (
                <>
                  <circle
                    r={10}
                    fill={MAP.cream}
                    stroke={MAP.orange}
                    strokeWidth={2.5}
                  />
                  <text
                    y={1}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={11}
                    fontFamily="inherit"
                  >
                    {item.emoji}
                  </text>
                </>
              ) : (
                <circle
                  r={4}
                  fill={MAP.cream}
                  stroke={MAP.faint}
                  strokeWidth={1.5}
                  opacity={0.8}
                />
              )}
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
        <span className="h-1.5 w-1.5 rounded-full border border-rd-muted dark:border-rd-dark-muted" />
        Waiting
      </span>
      <span className="ml-auto font-mono text-rd-orange">
        {collection.collected.length}/{collection.total}
      </span>
    </div>
  </div>
);
