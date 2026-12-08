import { useEffect, useState } from 'react';
import { Crate, PlaneGlyph } from './PlaneGlyph';

type CargoJourneyProps = {
  word?: string;
  className?: string;
};

type CheckpointIconKind = 'language' | 'book' | 'home';

type Checkpoint = {
  x: number;
  y: number;
  badgeY: number;
  label: string;
  icon: CheckpointIconKind;
  color: string;
  soft: string;
};

const MAP = {
  water: '#dcf2fa',
  waterLine: '#b8e6f4',
  jungle: '#9fddb1',
  jungleAlt: '#86d09d',
  jungleEdge: '#4f9e78',
  highland: '#d9cfb8',
  highlandAlt: '#c4b79a',
  highlandEdge: '#8e8068',
  desert: '#f1d39d',
  desertAlt: '#e6bf7c',
  desertEdge: '#bd9456',
  home: '#b9e6a7',
  homeAlt: '#a5d994',
  homeEdge: '#5ea875',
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
    icon: 'language',
    color: MAP.blue,
    soft: MAP.blueSoft,
  },
  {
    x: 330,
    y: 170,
    badgeY: 120,
    label: 'MEANING LAYOVER',
    icon: 'book',
    color: MAP.green,
    soft: MAP.greenSoft,
  },
  {
    x: 450,
    y: 120,
    badgeY: 70,
    label: 'HOME LAYOVER',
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

const Palm = ({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path
      d="M0 14 C-3 8 -1 2 2 -2"
      fill="none"
      stroke={MAP.ink}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <path
      d="M2 -2 C-8 -10 -16 -12 -20 -8"
      fill="none"
      stroke={MAP.jungleEdge}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <path
      d="M2 -2 C-6 -14 -10 -20 -6 -24"
      fill="none"
      stroke={MAP.jungleEdge}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <path
      d="M2 -2 C4 -14 12 -18 18 -20"
      fill="none"
      stroke={MAP.jungleEdge}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <path
      d="M2 -2 C12 -8 18 -6 22 -2"
      fill="none"
      stroke={MAP.jungleEdge}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </g>
);

const Cactus = ({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path
      d="M0 12 V-10 M0 2 H-6 V-5 M0 6 H6 V-2"
      fill="none"
      stroke={MAP.jungleEdge}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

const Hut = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect
      x={-5}
      y={-4}
      width={10}
      height={8}
      fill={MAP.cream}
      stroke={MAP.ink}
      strokeWidth={1.5}
    />
    <path
      d="M-7 -4 L0 -10 L7 -4 Z"
      fill={MAP.coral}
      stroke={MAP.ink}
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
  </g>
);

const City = ({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect
      x={-27}
      y={-12}
      width={8}
      height={12}
      fill={MAP.cream}
      stroke={MAP.ink}
      strokeWidth={1.5}
    />
    <path
      d="M-29 -12 L-23 -17 L-17 -12 Z"
      fill={MAP.coral}
      stroke={MAP.ink}
      strokeWidth={1.5}
    />
    <rect
      x={-15}
      y={-20}
      width={9}
      height={20}
      fill={MAP.cream}
      stroke={MAP.ink}
      strokeWidth={1.5}
    />
    <path
      d="M-17 -20 L-10.5 -26 L-4 -20 Z"
      fill={MAP.coral}
      stroke={MAP.ink}
      strokeWidth={1.5}
    />
    <rect
      x={-2}
      y={-15}
      width={10}
      height={15}
      fill={MAP.cream}
      stroke={MAP.ink}
      strokeWidth={1.5}
    />
    <path
      d="M-4 -15 L3 -21 L10 -15 Z"
      fill={MAP.coral}
      stroke={MAP.ink}
      strokeWidth={1.5}
    />
    <rect
      x={12}
      y={-9}
      width={7}
      height={9}
      fill={MAP.cream}
      stroke={MAP.ink}
      strokeWidth={1.5}
    />
    <path
      d="M10 -9 L15.5 -14 L21 -9 Z"
      fill={MAP.coral}
      stroke={MAP.ink}
      strokeWidth={1.5}
    />
    <path d="M24 0 V-22" fill="none" stroke={MAP.ink} strokeWidth={1.5} />
    <path
      d="M24 -22 H30 L24 -16 Z"
      fill={MAP.coral}
      stroke={MAP.ink}
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
    <circle
      cx={24}
      cy={-24}
      r={2}
      fill={MAP.coral}
      stroke={MAP.ink}
      strokeWidth={1.2}
    />
  </g>
);

const Mountain = ({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path
      d="M-32 32 L0 -42 L32 32 Z"
      fill={MAP.highlandAlt}
      stroke={MAP.highlandEdge}
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <path
      d="M-12 4 L0 -42 L12 4 Q0 10 -12 4 Z"
      fill={MAP.cream}
      stroke={MAP.ink}
      strokeWidth={1.4}
      strokeLinejoin="round"
    />
  </g>
);

const Cloud = ({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) => (
  <path
    transform={`translate(${x} ${y}) scale(${scale})`}
    d="M-24 2 C-26 -8 -14 -14 -6 -8 C-2 -16 12 -16 16 -6 C26 -8 30 0 24 6 H-22 C-30 6 -30 4 -24 2 Z"
    fill={MAP.cream}
    opacity={0.9}
  />
);

const Bird = ({ x, y }: { x: number; y: number }) => (
  <path
    transform={`translate(${x} ${y})`}
    d="M-5 0 Q-2 -4 0 0 Q2 -4 5 0"
    fill="none"
    stroke={MAP.ink}
    strokeWidth={1.8}
    strokeLinecap="round"
  />
);

export const CargoJourney = ({
  word = 'word',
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
        fill={MAP.jungle}
        stroke={MAP.jungleEdge}
        strokeWidth={2}
      />
      <path
        d="M132 124 C160 110 194 120 216 110 C242 98 270 106 296 116 C322 126 344 118 370 132 C396 146 408 172 390 194 C372 214 338 204 308 210 C278 216 250 200 220 208 C190 216 160 202 150 182 C140 162 116 138 132 124 Z"
        fill={MAP.highland}
        stroke={MAP.highlandEdge}
        strokeWidth={2}
      />
      <path
        d="M468 128 C496 108 530 112 558 122 C590 134 610 150 610 180 L610 240 L478 240 C456 218 452 190 462 166 C468 152 460 140 468 128 Z"
        fill={MAP.desert}
        stroke={MAP.desertEdge}
        strokeWidth={2}
      />
      <path
        d="M34 44 C48 34 74 36 86 48 C98 60 90 78 72 82 C54 86 36 74 30 60 C26 52 28 48 34 44 Z"
        fill={MAP.jungleAlt}
        stroke={MAP.jungleEdge}
        strokeWidth={2}
      />

      <path
        d="M30 150 C60 162 76 184 72 208 C69 224 80 234 96 240"
        fill="none"
        stroke={MAP.blue}
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.45}
      />

      <path
        d="M500 150 C525 130 574 134 598 154 C610 172 600 212 570 220 C540 226 510 208 503 182 Z"
        fill={MAP.home}
        stroke={MAP.homeEdge}
        strokeWidth={2}
      />

      <Mountain x={205} y={185} scale={0.9} />
      <Mountain x={265} y={195} scale={1.15} />
      <Mountain x={328} y={185} scale={0.8} />

      <path
        d="M420 210 Q452 190 486 210"
        fill="none"
        stroke={MAP.desertEdge}
        strokeWidth={2}
        opacity={0.55}
      />
      <path
        d="M455 225 Q487 206 520 225"
        fill="none"
        stroke={MAP.desertEdge}
        strokeWidth={2}
        opacity={0.55}
      />
      <path
        d="M495 194 Q520 178 545 194"
        fill="none"
        stroke={MAP.desertEdge}
        strokeWidth={2}
        opacity={0.55}
      />

      <Palm x={52} y={56} scale={0.55} />
      <Palm x={68} y={64} scale={0.45} />
      <Palm x={52} y={196} scale={0.75} />
      <Palm x={88} y={208} scale={0.9} />
      <Palm x={125} y={184} scale={0.65} />
      <Hut x={110} y={218} />
      <Hut x={136} y={226} />
      <Tree x={250} y={205} scale={0.7} />
      <Tree x={370} y={205} scale={0.75} />
      <Cactus x={420} y={214} scale={0.9} />
      <Cactus x={485} y={198} scale={0.8} />
      <Cactus x={600} y={214} scale={0.8} />
      <Palm x={580} y={200} scale={0.75} />
      <City x={552} y={188} scale={0.8} />

      <Cloud x={330} y={34} scale={0.9} />
      <Cloud x={535} y={42} scale={0.65} />
      <Bird x={250} y={82} />
      <Bird x={405} y={62} />
      <Bird x={488} y={88} />

      <g
        fill={MAP.ink}
        opacity={0.45}
        fontFamily="inherit"
        fontSize={8}
        fontWeight={700}
        letterSpacing={1.4}
        textAnchor="middle"
      >
        <text x={63} y={232}>
          JUNGLE
        </text>
        <text x={265} y={232}>
          HIGHLANDS
        </text>
        <text x={485} y={232}>
          DESERT
        </text>
        <text x={570} y={232}>
          HOME
        </text>
      </g>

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
          <g transform="translate(18 146)">
            <PlaneGlyph>
              <g className="cargo-crate-one">
                <Crate x={54} />
              </g>
              <g className="cargo-crate-two">
                <Crate x={70} />
              </g>
            </PlaneGlyph>
          </g>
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
