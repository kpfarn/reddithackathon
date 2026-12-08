import type { StepStatus, WordProgress } from '../../shared/api';

type FlightHudProps = {
  wordIndex: number;
  totalWords: number;
  progress: WordProgress;
  crates: number;
  banked: number;
  doubleNext: boolean;
};

const LAYOVERS = [
  { key: 'origin' as const, label: 'Language' },
  { key: 'meaning' as const, label: 'Meaning' },
  { key: 'country' as const, label: 'Home' },
];

const Crate = ({ x }: { x: number }) => (
  <g>
    <rect
      x={x}
      y={24}
      width={14}
      height={14}
      fill="#ffe6c7"
      stroke="#123c4a"
      strokeWidth={1.5}
    />
    <path d={`M${x} 31 H${x + 14}`} stroke="#ff5a36" strokeWidth={1.5} />
    <path
      d={`M${x + 7} 24 V38`}
      stroke="#123c4a"
      strokeWidth={1}
      opacity={0.4}
    />
  </g>
);

const PlaneToken = ({ crates }: { crates: number }) => {
  const visibleCrates = Math.min(crates, 3);
  return (
    <svg viewBox="0 0 120 64" className="block w-full" aria-hidden="true">
      <g key={crates} className="hud-crates">
        {[46, 62, 78].slice(0, visibleCrates).map((x) => (
          <Crate key={x} x={x} />
        ))}
        {crates > 3 ? (
          <text
            x={104}
            y={34}
            fontSize={11}
            fontWeight={700}
            fontFamily="inherit"
            fill="#123c4a"
          >
            +{crates - 3}
          </text>
        ) : null}
      </g>
      <path
        d="M52 46 L38 60 L76 48 Z"
        fill="#ff5a36"
        stroke="#123c4a"
        strokeWidth={1.5}
      />
      <path
        d="M30 44 L18 50 L36 48 Z"
        fill="#ff5a36"
        stroke="#123c4a"
        strokeWidth={1.5}
      />
      <path
        d="M30 40 L22 24 L42 36 Z"
        fill="#ff5a36"
        stroke="#123c4a"
        strokeWidth={1.5}
      />
      <path
        d="M28 44 C33 37 47 35 64 38 C75 39 83 41 88 45 C92 47 93 49 91 51 C86 53 76 54 64 53 C48 52 34 50 28 47 C26 46 26 45 28 44 Z"
        fill="#fff8e6"
        stroke="#123c4a"
        strokeWidth={2}
      />
      <rect x={52} y={43} width={6} height={4} fill="#2b8cc4" />
      <rect x={64} y={43} width={6} height={4} fill="#2b8cc4" />
      <rect x={76} y={43} width={6} height={4} fill="#2b8cc4" />
    </svg>
  );
};

const dotTone = (status: StepStatus, current: boolean): string => {
  if (status === 'correct') return 'border-rd-green bg-rd-green';
  if (status === 'wrong') return 'border-rd-red bg-rd-red';
  if (current) return 'border-rd-orange bg-rd-bg';
  return 'border-rd-border bg-rd-bg dark:border-rd-dark-border dark:bg-rd-dark-bg';
};

export const FlightHud = ({
  wordIndex,
  totalWords,
  progress,
  crates,
  banked,
  doubleNext,
}: FlightHudProps) => {
  const currentIndex = LAYOVERS.findIndex(
    (layover) => progress[layover.key] === 'unanswered'
  );

  return (
    <div
      className="mt-3 border-y border-rd-text/20 py-2.5 dark:border-rd-dark-text/20"
      role="group"
      aria-label={`Delivery ${wordIndex + 1} of ${totalWords}. ${crates} crates carried, ${banked} banked.`}
    >
      <div className="flex items-center gap-3">
        <div className="w-24 shrink-0">
          <PlaneToken crates={crates} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-rd-muted dark:text-rd-dark-muted">
            <span>
              Delivery {wordIndex + 1}/{totalWords}
            </span>
            <span className="font-mono tracking-normal">
              {crates} carried · {banked} banked
            </span>
          </div>
          <div className="relative mt-2">
            <div className="absolute left-1 right-1 top-[5px] border-t border-dashed border-rd-border dark:border-rd-dark-border" />
            <div className="relative flex items-center justify-between">
              {LAYOVERS.map((layover, index) => (
                <span
                  key={layover.key}
                  role="img"
                  aria-label={`${layover.label}: ${progress[layover.key]}`}
                  className={[
                    'h-3 w-3 rounded-full border-2',
                    dotTone(progress[layover.key], index === currentIndex),
                  ].join(' ')}
                />
              ))}
            </div>
          </div>
          <div className="mt-1 flex items-center justify-between text-[8px] font-semibold uppercase tracking-[0.1em] text-rd-muted dark:text-rd-dark-muted">
            {LAYOVERS.map((layover) => (
              <span key={layover.key}>{layover.label}</span>
            ))}
          </div>
          {doubleNext ? (
            <p className="mt-1 font-mono text-[9px] font-bold uppercase text-rd-orange">
              Double stakes · perfect flight +1
              {banked > 0 ? ' · 1 banked at risk' : ''}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
};
