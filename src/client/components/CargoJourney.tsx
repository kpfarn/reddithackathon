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
  paper: '#e8e0c8',
  coast: '#9a8a6e',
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
    badgeY: 190,
    label: 'LANGUAGE',
    icon: 'language',
    color: MAP.blue,
    soft: MAP.blueSoft,
  },
  {
    x: 330,
    y: 170,
    badgeY: 190,
    label: 'MEANING',
    icon: 'book',
    color: MAP.green,
    soft: MAP.greenSoft,
  },
  {
    x: 450,
    y: 120,
    badgeY: 190,
    label: 'HOME',
    icon: 'home',
    color: MAP.coral,
    soft: MAP.orangeSoft,
  },
];

const LAND_PATH =
  'M0 150 C35 142 65 148 100 158 C135 168 155 150 190 150 C225 150 250 160 290 152 C330 144 360 156 400 150 C440 144 470 160 510 152 C550 144 580 150 610 148 L610 240 L0 240 Z';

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

const Canopy = ({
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
      d="M0 8 C-5 8 -8 4 -7 0 C-7 -5 -3 -8 1 -7 C3 -11 9 -10 10 -5 C14 -5 15 0 12 4 C10 8 4 9 0 8 Z"
      fill={MAP.jungleAlt}
      stroke={MAP.jungleEdge}
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
    <path
      d="M0 8 V14"
      stroke={MAP.ink}
      strokeWidth={1.5}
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

const Sun = ({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <circle r={12} fill={MAP.orangeSoft} stroke={MAP.ink} strokeWidth={1.5} />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
      <path
        key={angle}
        d="M0 -17 V-22"
        fill="none"
        stroke={MAP.coral}
        strokeWidth={2}
        strokeLinecap="round"
        transform={`rotate(${angle})`}
      />
    ))}
  </g>
);

const CLOUD_LETTERS: Record<string, [number, number][]> = {
  M: [
    [0, 0],
    [0, 3],
    [0, 6],
    [0, 9],
    [0, 12],
    [2, 4],
    [3, 2],
    [4, 4],
    [8, 0],
    [8, 3],
    [8, 6],
    [8, 9],
    [8, 12],
  ],
  O: [
    [0, 2],
    [0, 5],
    [0, 8],
    [0, 11],
    [2, 0],
    [4, 0],
    [6, 0],
    [8, 2],
    [8, 5],
    [8, 8],
    [8, 11],
    [2, 13],
    [4, 13],
    [6, 13],
  ],
  T: [
    [0, 0],
    [2, 0],
    [4, 0],
    [6, 0],
    [8, 0],
    [4, 2],
    [4, 4],
    [4, 6],
    [4, 8],
    [4, 10],
    [4, 12],
  ],
  H: [
    [0, 0],
    [0, 3],
    [0, 6],
    [0, 9],
    [0, 12],
    [8, 0],
    [8, 3],
    [8, 6],
    [8, 9],
    [8, 12],
    [2, 6],
    [4, 6],
    [6, 6],
  ],
  E: [
    [0, 0],
    [0, 3],
    [0, 6],
    [0, 9],
    [0, 12],
    [2, 0],
    [4, 0],
    [6, 0],
    [2, 6],
    [4, 6],
    [6, 6],
    [2, 12],
    [4, 12],
    [6, 12],
  ],
  R: [
    [0, 0],
    [0, 3],
    [0, 6],
    [0, 9],
    [0, 12],
    [2, 0],
    [4, 0],
    [6, 1],
    [7, 3],
    [6, 5],
    [4, 6],
    [2, 6],
    [4, 8],
    [5, 10],
    [6, 12],
  ],
  N: [
    [0, 0],
    [0, 3],
    [0, 6],
    [0, 9],
    [0, 12],
    [8, 0],
    [8, 3],
    [8, 6],
    [8, 9],
    [8, 12],
    [1, 3],
    [2, 5],
    [3, 7],
    [4, 9],
    [5, 11],
  ],
  G: [
    [0, 2],
    [0, 5],
    [0, 8],
    [0, 11],
    [2, 0],
    [4, 0],
    [6, 0],
    [8, 2],
    [8, 5],
    [2, 13],
    [4, 13],
    [6, 13],
    [8, 11],
    [5, 7],
    [6, 7],
  ],
  U: [
    [0, 0],
    [0, 3],
    [0, 6],
    [0, 9],
    [0, 12],
    [8, 0],
    [8, 3],
    [8, 6],
    [8, 9],
    [8, 12],
    [2, 13],
    [4, 13],
    [6, 13],
  ],
};

const CloudLetter = ({
  char,
  x,
  y,
}: {
  char: string;
  x: number;
  y: number;
}) => {
  const puffs = CLOUD_LETTERS[char];
  if (!puffs) return null;
  return (
    <g transform={`translate(${x} ${y})`}>
      {puffs.map(([px, py], index) => (
        <circle key={`edge-${index}`} cx={px} cy={py} r={3.2} fill="#cfeaf4" />
      ))}
      {puffs.map(([px, py], index) => (
        <circle
          key={`cloud-${index}`}
          cx={px}
          cy={py}
          r={2.5}
          fill={MAP.cream}
        />
      ))}
    </g>
  );
};

const CloudWord = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    {['MOTHER', 'TONGUE'].map((line, lineIndex) =>
      line
        .split('')
        .map((char, charIndex) => (
          <CloudLetter
            key={`${line}-${charIndex}`}
            char={char}
            x={charIndex * 11}
            y={lineIndex * 19}
          />
        ))
    )}
  </g>
);

const PaperPlane = ({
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
      d="M-10 2 L10 -6 L2 2 L0 10 L-10 2 Z"
      fill={MAP.cream}
      stroke={MAP.ink}
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
    <path d="M-10 2 L0 10" fill="none" stroke={MAP.coral} strokeWidth={1.2} />
    <path
      d="M-18 8 Q-26 12 -34 8"
      fill="none"
      stroke={MAP.ink}
      strokeWidth={1}
      strokeDasharray="2 3"
      opacity={0.35}
    />
  </g>
);

const Kite = ({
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
      d="M0 -13 L11 0 L0 13 L-11 0 Z"
      fill={MAP.orangeSoft}
      stroke={MAP.ink}
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
    <path
      d="M0 -13 V13 M-11 0 H11"
      fill="none"
      stroke={MAP.coral}
      strokeWidth={1}
    />
    <path
      d="M0 13 C2 19 -4 21 -1 27 C2 32 -4 34 0 40"
      fill="none"
      stroke={MAP.ink}
      strokeWidth={1}
      strokeLinecap="round"
      opacity={0.5}
    />
    <path
      d="M2 20 L7 18 M-3 26 L2 24 M1 33 L6 31"
      fill="none"
      stroke={MAP.coral}
      strokeWidth={1.2}
      strokeLinecap="round"
    />
  </g>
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

      <defs>
        <clipPath id="cargo-biome-land">
          <path d={LAND_PATH} />
        </clipPath>
      </defs>

      <path d={LAND_PATH} fill={MAP.paper} />
      <g clipPath="url(#cargo-biome-land)">
        <path
          d="M0 100 H160 C150 130 170 160 156 190 C146 215 160 230 150 250 H0 Z"
          fill={MAP.jungle}
        />
        <path
          d="M145 100 H405 C395 130 415 160 400 190 C390 215 405 230 395 250 H145 Z"
          fill={MAP.highland}
        />
        <path
          d="M390 100 H525 C515 130 535 160 520 190 C510 215 525 230 515 250 H390 Z"
          fill={MAP.desert}
        />
        <path
          d="M510 100 H610 V250 H510 C520 230 505 210 515 190 C525 170 510 130 510 100 Z"
          fill={MAP.home}
        />
        <path
          d="M30 150 C60 162 76 184 72 208 C69 224 80 234 96 240"
          fill="none"
          stroke={MAP.blue}
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.4}
        />
      </g>
      <path d={LAND_PATH} fill="none" stroke={MAP.coast} strokeWidth={2} />

      <path
        d="M160 205 L185 168 L205 180 L230 145 L255 175 L280 158 L305 188 L330 160 L355 195 L380 205 Z"
        fill={MAP.highlandAlt}
        stroke={MAP.highlandEdge}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path
        d="M230 145 L241 163 L219 163 Z"
        fill={MAP.cream}
        stroke={MAP.ink}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <path
        d="M330 160 L339 174 L321 174 Z"
        fill={MAP.cream}
        stroke={MAP.ink}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <path
        d="M280 158 L288 170 L272 170 Z"
        fill={MAP.cream}
        stroke={MAP.ink}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />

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

      <Canopy x={42} y={184} scale={0.8} />
      <Canopy x={66} y={198} scale={1} />
      <Canopy x={90} y={182} scale={0.7} />
      <Canopy x={108} y={206} scale={0.9} />
      <Canopy x={128} y={190} scale={0.75} />
      <Canopy x={144} y={214} scale={0.65} />
      <Palm x={55} y={208} scale={0.55} />
      <Palm x={100} y={222} scale={0.5} />
      <Hut x={112} y={216} />
      <Hut x={134} y={224} />

      <Tree x={185} y={208} scale={0.65} />
      <Tree x={365} y={208} scale={0.7} />
      <Cactus x={420} y={214} scale={0.8} />
      <Cactus x={492} y={202} scale={0.7} />
      <City x={590} y={205} scale={0.65} />
      <Palm x={512} y={212} scale={0.5} />

      <Cloud x={330} y={34} scale={0.9} />
      <Cloud x={470} y={30} scale={0.55} />
      <CloudWord x={100} y={20} />
      <Sun x={560} y={48} scale={0.8} />
      <PaperPlane x={92} y={82} scale={0.75} />
      <Kite x={245} y={70} scale={0.7} />
      <Bird x={295} y={82} />
      <Bird x={405} y={62} />
      <Bird x={488} y={88} />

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

      <path
        d="M545 164 V150"
        fill="none"
        stroke={MAP.green}
        strokeWidth={2}
        strokeDasharray="2 5"
        opacity={0.4}
      />

      <g>
        <circle
          cx={545}
          cy={190}
          r={26}
          fill="none"
          stroke={MAP.green}
          strokeWidth={2.5}
          className="cargo-arrive"
        />
        <path
          d="M545 168 C531 168 523 180 525 192 C527 202 536 210 545 214 C554 210 563 202 565 192 C567 180 559 168 545 168 Z"
          fill={MAP.coral}
          stroke={MAP.ink}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <circle cx={545} cy={188} r={7.5} fill={MAP.white} />
        <path
          d="M540 188 L544 192 L551 184"
          fill="none"
          stroke={MAP.green}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x={545}
          y={162}
          textAnchor="middle"
          fontSize={15}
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
