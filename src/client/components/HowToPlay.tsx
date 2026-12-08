import { useEffect, useRef } from 'react';
import { CRATE_FLOOR, TARGET_BONUS_CRATES } from '../../shared/game';
import { CargoJourney } from './CargoJourney';

type HowToPlayProps = {
  onClose: () => void;
};

const RULES = [
  { label: 'Right layover', value: '+1 crate', tone: 'text-rd-green' },
  { label: 'Missed layover', value: '−1 crate', tone: 'text-rd-red' },
  {
    label: 'Target home answer',
    value: `+${TARGET_BONUS_CRATES} bonus crate`,
    tone: 'text-rd-orange',
  },
  {
    label: 'After delivery 1',
    value: 'deliver or fly',
    tone: 'text-rd-orange',
  },
  { label: 'Perfect word route', value: 'item + stamp', tone: 'text-rd-green' },
] as const;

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
        <div className="border border-rd-text/30 bg-rd-bg p-4 dark:border-rd-dark-text/30 dark:bg-rd-dark-bg">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="how-to-play-title"
                className="font-serif text-2xl font-bold text-rd-text dark:text-rd-dark-text"
              >
                How to play
              </h2>
              <p className="mt-1 text-sm text-rd-muted dark:text-rd-dark-muted">
                Start with 0 crates. Each layover loads or loses one.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close how to play"
              className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center text-lg text-rd-muted hover:text-rd-orange dark:text-rd-dark-muted"
            >
              ×
            </button>
          </div>

          <div className="mt-3 overflow-hidden border border-rd-text/30 dark:border-rd-dark-text/30">
            <CargoJourney detailed word="umbrella" />
          </div>

          <ol className="mt-3 divide-y divide-rd-text/20 border-y border-rd-text/20 text-xs dark:divide-rd-dark-text/20 dark:border-rd-dark-text/20">
            {RULES.map((rule, index) => (
              <li
                key={rule.label}
                className="grid grid-cols-[1.25rem_1fr_auto] items-baseline gap-2 py-2"
              >
                <span className="font-mono text-[9px] text-rd-faint dark:text-rd-dark-faint">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-rd-text dark:text-rd-dark-text">
                  {rule.label}
                </span>
                <span className={['font-mono font-bold', rule.tone].join(' ')}>
                  {rule.value}
                </span>
              </li>
            ))}
          </ol>

          <p className="mt-2 font-serif text-[11px] italic leading-relaxed text-rd-muted dark:text-rd-dark-muted">
            The target stays sealed until the country layover. Fly on doubles
            the next delivery, risks 1 banked crate, and pays +1 for a perfect
            flight. Crates never go below {CRATE_FLOOR}. Perfect words bring a
            small celebration and a collection stamp.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-3 w-full bg-rd-text px-4 py-2.5 text-sm font-semibold text-rd-bg transition-colors hover:bg-rd-orange hover:text-white dark:bg-rd-dark-text dark:text-rd-dark-bg dark:hover:bg-rd-orange dark:hover:text-white"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
