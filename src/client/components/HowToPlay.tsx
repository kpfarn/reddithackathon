import { useEffect, useRef } from 'react';
import { CARGO_FLOOR, getCargoMultipliers } from '../../shared/game';
import { CargoJourney } from './CargoJourney';

type HowToPlayProps = {
  onClose: () => void;
};

const normal = getCargoMultipliers(false, false);
const grownCargo = Math.round(100 * normal.gain);
const shrunkCargo = Math.max(CARGO_FLOOR, Math.round(100 * normal.loss));

export const HowToPlay = ({ onClose }: HowToPlayProps) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-2 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-play-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto focus:outline-none"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="rounded-xl border border-rd-border bg-rd-card p-4 dark:border-rd-dark-border dark:bg-rd-dark-card">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="how-to-play-title"
                className="text-xl font-bold text-rd-text dark:text-rd-dark-text"
              >
                How to play
              </h2>
              <p className="mt-1 text-sm text-rd-muted dark:text-rd-dark-muted">
                Trace 3 borrowed words back to English.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close how to play"
              className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg text-rd-muted hover:bg-rd-subtle dark:text-rd-dark-muted dark:hover:bg-rd-dark-subtle"
            >
              ×
            </button>
          </div>

          <div className="mt-3 overflow-hidden rounded-xl">
            <CargoJourney detailed word="umbrella" />
          </div>

          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-rd-border p-3 dark:border-rd-dark-border">
              <p className="text-xs font-semibold text-rd-text dark:text-rd-dark-text">
                Cargo is your score
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                <span className="rounded-full bg-rd-green/10 px-2 py-0.5 text-rd-green">
                  ✓ 100 → {grownCargo}
                </span>
                <span className="rounded-full bg-rd-red/10 px-2 py-0.5 text-rd-red">
                  ✗ 100 → {shrunkCargo}
                </span>
                <span className="text-rd-muted dark:text-rd-dark-muted">
                  min {CARGO_FLOOR}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-rd-border p-3 dark:border-rd-dark-border">
              <p className="text-xs font-semibold text-rd-text dark:text-rd-dark-text">
                After words 1 &amp; 2
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
                <span className="rounded-md bg-rd-green/10 px-2 py-1 text-center text-rd-green">
                  Bank · keep
                </span>
                <span className="rounded-md bg-rd-orange/10 px-2 py-1 text-center text-rd-orange">
                  Carry · risk
                </span>
              </div>
              <p className="mt-1.5 text-[10px] text-rd-muted dark:text-rd-dark-muted">
                Word 3 is the boss.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-3 w-full rounded-full bg-rd-orange px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rd-orange-hover"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
