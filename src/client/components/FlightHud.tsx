import type { StepStatus, WordProgress } from '../../shared/api';
import { Crate, PlaneGlyph } from './PlaneGlyph';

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

const PlaneToken = ({ crates }: { crates: number }) => {
  const visibleCrates = Math.min(crates, 3);
  return (
    <svg viewBox="0 0 120 64" className="block w-full" aria-hidden="true">
      <PlaneGlyph>
        <g key={crates} className="hud-crates">
          {[38, 54, 70].slice(0, visibleCrates).map((x) => (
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
      </PlaneGlyph>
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
