import { useEffect, useState } from 'react';

type CargoJourneyProps = {
  word?: string;
  detailed?: boolean;
  className?: string;
};

type CheckpointIconKind = 'language' | 'book' | 'home';

type Checkpoint = {
  x: number;
  y: number;
  badgeY: number;
  label: string;
  value: string;
  icon: CheckpointIconKind;
  color: string;
  soft: string;
};

const MAP = {
  water: '#e3f6ff',
  waterLine: '#c6ecfb',
  land: '#b9e8c8',
  landAlt: '#a4dfb9',
  landEdge: '#7bc9a0',
  ink: '#123c4a',
  coral: '#ff5a36',
  cream: '#fff8e6',
  blue: '#2b8cc4',
  blueSoft: '#dff3ff',
  green: '#2f9e6b',
  greenSoft: '#ddf6e7',
  orangeSoft: '#ffe6c7',
  white: '#ffffff',
} as const;

const CHECKPOINTS: Checkpoint[] = [
  {
    x: 200,
    y: 150,
    badgeY: 100,
    label: 'LANGUAGE LAYOVER',
    value: 'Italian',
    icon: 'language',
    color: MAP.blue,
    soft: MAP.blueSoft,
  },
  {
    x: 330,
    y: 170,
    badgeY: 120,
    label: 'MEANING LAYOVER',
    value: 'little shadow',
    icon: 'book',
    color: MAP.green,
    soft: MAP.greenSoft,
  },
  {
    x: 450,
    y: 120,
    badgeY: 70,
    label: 'HOME LAYOVER',
    value: 'Italy',
    icon: 'home',
    color: MAP.coral,
    soft: MAP.orangeSoft,
  },
];

const ROUTE_PATH =
  'M80 190 C130 170 170 150 200 150 C240 150 290 170 330 170 C370 170 410 120 450 120 C490 120 520 150 545 150';

const ROUTE_LENGTH = 491.16;
const CHECKPOINT_DELAYS = [2.0, 4.43, 6.84];

const usePrefersReducedMotion = (): boolean => {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return reduced;
};

const CheckpointIcon = ({
  kind,
  color,
  soft,
}: {
  kind: CheckpointIconKind;
  color: string;
  soft: string;
}) => {
  if (kind === 'language') {
    return (
      <>
        <path
          d="M-12 -8 H12 Q15 -8 15 -5 V3 Q15 6 12 6 H-2 L-7 11 L-6 6 H-12 Q-15 6 -15 3 V-5 Q-15 -8 -12 -8 Z"
          fill={soft}
          stroke={color}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <circle cx={-5} cy={-1} r={1.2} fill={color} />
        <circle cx={0} cy={-1} r={1.2} fill={color} />
        <circle cx={5} cy={-1} r={1.2} fill={color} />
      </>
    );
  }

  if (kind === 'book') {
    return (
      <>
        <path
          d="M-11 -6 C-8 -9 -3 -9 0 -6 V8 C-3 5 -8 5 -11 8 Z"
          fill={soft}
          stroke={color}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <path
          d="M11 -6 C8 -9 3 -9 0 -6 V8 C3 5 8 5 11 8 Z"
          fill={soft}
          stroke={color}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <path d="M0 -6 V8" stroke={color} strokeWidth={1.5} />
      </>
    );
  }

  return (
    <>
      <path
        d="M0 -11 C-6 -11 -11 -6 -11 0 C-11 7 0 13 0 13 C0 13 11 7 11 0 C11 -6 6 -11 0 -11 Z"
        fill={soft}
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <circle cx={0} cy={0} r={3.5} fill={MAP.white} />
    </>
  );
};

const Tree = ({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 -10 L7 4 H-7 Z" fill={MAP.green} />
    <path d="M0 -4 L5 7 H-5 Z" fill={MAP.green} opacity={0.85} />
    <path
      d="M0 7 V12"
      stroke={MAP.ink}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </g>
);

export const CargoJourney = ({
  word = 'word',
  detailed = false,
  className = '',
}: CargoJourneyProps) => {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <svg
      viewBox="0 0 610 240"
      className={['block w-full', className].join(' ')}
      role="img"
      aria-label={`A small airplane carries crates on top as it traces a flight path for the word ${word} through language, old meaning, and home layovers to English`}
    >
      <title>A flight path to English</title>

      <rect width={610} height={240} fill={MAP.water} />

      <path
        d="M300 40 q10 -6 20 0 t20 0"
        fill="none"
        stroke={MAP.waterLine}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <path
        d="M388 210 q10 -6 20 0 t20 0"
        fill="none"
        stroke={MAP.waterLine}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <path
        d="M32 118 q10 -6 20 0 t20 0"
        fill="none"
        stroke={MAP.waterLine}
        strokeWidth={2.5}
        strokeLinecap="round"
      />

      <path
        d="M0 145 C28 134 58 140 78 156 C98 172 122 164 146 180 C166 194 162 218 146 240 L0 240 Z"
        fill={MAP.land}
        stroke={MAP.landEdge}
        strokeWidth={2}
      />
      <path
        d="M132 124 C160 110 194 120 216 110 C242 98 270 106 296 116 C322 126 344 118 370 132 C396 146 408 172 390 194 C372 214 338 204 308 210 C278 216 250 200 220 208 C190 216 160 202 150 182 C140 162 116 138 132 124 Z"
        fill={MAP.landAlt}
        stroke={MAP.landEdge}
        strokeWidth={2}
      />
      <path
        d="M468 128 C496 108 530 112 558 122 C590 134 610 150 610 180 L610 240 L478 240 C456 218 452 190 462 166 C468 152 460 140 468 128 Z"
        fill={MAP.land}
        stroke={MAP.landEdge}
        strokeWidth={2}
      />
      <path
        d="M34 44 C48 34 74 36 86 48 C98 60 90 78 72 82 C54 86 36 74 30 60 C26 52 28 48 34 44 Z"
        fill={MAP.landAlt}
        stroke={MAP.landEdge}
        strokeWidth={2}
      />

      <Tree x={52} y={56} scale={0.8} />
      <Tree x={68} y={64} scale={0.65} />
      <Tree x={255} y={194} scale={0.8} />
      <Tree x={580} y={200} scale={0.8} />

      <rect
        x={20}
        y={220}
        width={120}
        height={12}
        fill={MAP.cream}
        stroke={MAP.landEdge}
        strokeWidth={2}
        strokeDasharray="5 5"
      />

      <path
        d={ROUTE_PATH}
        fill="none"
        stroke={MAP.ink}
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="2 8"
        opacity={0.22}
      />
      <path
        d={ROUTE_PATH}
        fill="none"
        stroke={MAP.coral}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={ROUTE_LENGTH}
        strokeDashoffset={ROUTE_LENGTH}
        className="flight-trail"
      />

      {CHECKPOINTS.map((checkpoint) => (
        <path
          key={`line-${checkpoint.label}`}
          d={`M${checkpoint.x} ${checkpoint.badgeY + 20} V${checkpoint.y}`}
          fill="none"
          stroke={checkpoint.color}
          strokeWidth={2}
          strokeDasharray="2 5"
          opacity={0.4}
        />
      ))}

      <g
        className="cargo-route"
        transform={reducedMotion ? 'translate(80 190)' : undefined}
      >
        {reducedMotion ? null : (
          <animateMotion
            path={ROUTE_PATH}
            dur="9s"
            repeatCount="indefinite"
            rotate="auto"
          />
        )}
        <g transform="translate(-80 -190)">
          <g className="cargo-crate-one">
            <rect
              x={74}
              y={168}
              width={12}
              height={12}
              fill={MAP.orangeSoft}
              stroke={MAP.ink}
              strokeWidth={1.5}
            />
            <path d="M74 174 H86" stroke={MAP.coral} strokeWidth={1.5} />
            <path
              d="M80 168 V180"
              stroke={MAP.ink}
              strokeWidth={1}
              opacity={0.4}
            />
          </g>
          <g className="cargo-crate-two">
            <rect
              x={90}
              y={168}
              width={12}
              height={12}
              fill={MAP.orangeSoft}
              stroke={MAP.ink}
              strokeWidth={1.5}
            />
            <path d="M90 174 H102" stroke={MAP.coral} strokeWidth={1.5} />
            <path
              d="M96 168 V180"
              stroke={MAP.ink}
              strokeWidth={1}
              opacity={0.4}
            />
          </g>
          <path
            d="M76 192 L62 208 L100 196 Z"
            fill={MAP.coral}
            stroke={MAP.ink}
            strokeWidth={1.5}
          />
          <path
            d="M54 190 L42 196 L60 194 Z"
            fill={MAP.coral}
            stroke={MAP.ink}
            strokeWidth={1.5}
          />
          <path
            d="M54 186 L46 170 L66 182 Z"
            fill={MAP.coral}
            stroke={MAP.ink}
            strokeWidth={1.5}
          />
          <path
            d="M52 190 C58 182 76 180 96 184 C106 186 113 189 116 193 C118 196 116 198 111 199 C92 201 70 200 58 197 C52 195 50 192 52 190 Z"
            fill={MAP.cream}
            stroke={MAP.ink}
            strokeWidth={2}
          />
          <rect x={70} y={186} width={6} height={4} fill={MAP.blue} />
          <rect x={82} y={186} width={6} height={4} fill={MAP.blue} />
          <rect x={94} y={186} width={6} height={4} fill={MAP.blue} />
        </g>
      </g>

      {CHECKPOINTS.map((checkpoint, index) => (
        <g key={checkpoint.label}>
          <circle
            cx={checkpoint.x}
            cy={checkpoint.badgeY}
            r={26}
            strokeWidth={2.5}
            fill="none"
            stroke={checkpoint.color}
            className="cargo-ping"
            style={{ animationDelay: `${CHECKPOINT_DELAYS[index] ?? 0}s` }}
          />
          <circle
            cx={checkpoint.x}
            cy={checkpoint.badgeY}
            r={20}
            fill={MAP.white}
            stroke={checkpoint.color}
            strokeWidth={2.5}
          />
          <g transform={`translate(${checkpoint.x} ${checkpoint.badgeY})`}>
            <CheckpointIcon
              kind={checkpoint.icon}
              color={checkpoint.color}
              soft={checkpoint.soft}
            />
          </g>
          <text
            x={checkpoint.x}
            y={checkpoint.badgeY - 28}
            textAnchor="middle"
            fontSize={13.5}
            fontWeight={700}
            fontFamily="inherit"
            letterSpacing={0.6}
            fill={MAP.ink}
            stroke={MAP.white}
            strokeWidth={4}
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {checkpoint.label}
          </text>
          {detailed ? (
            <text
              x={checkpoint.x}
              y={checkpoint.badgeY - 46}
              textAnchor="middle"
              fontSize={17}
              fontWeight={700}
              fontFamily="inherit"
              fill={MAP.ink}
              stroke={MAP.white}
              strokeWidth={4}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {checkpoint.value}
            </text>
          ) : null}
        </g>
      ))}

      <g>
        <circle
          cx={545}
          cy={100}
          r={30}
          fill="none"
          stroke={MAP.green}
          strokeWidth={2.5}
          className="cargo-arrive"
        />
        <path
          d="M545 78 C530 96 524 106 545 122 C566 106 560 96 545 78 Z"
          fill={MAP.coral}
          stroke={MAP.ink}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <circle cx={545} cy={96} r={8} fill={MAP.white} />
        <path
          d="M540 96 L544 100 L551 92"
          fill="none"
          stroke={MAP.green}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x={545}
          y={64}
          textAnchor="middle"
          fontSize={18}
          fontWeight={700}
          fontFamily="inherit"
          fill={MAP.ink}
          stroke={MAP.white}
          strokeWidth={4}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          English
        </text>
      </g>
    </svg>
  );
};
