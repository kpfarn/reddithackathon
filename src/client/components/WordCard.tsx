import type {
  CountryProgress,
  DailyWord,
  GuessResponse,
  GuessStep,
  WordProgress,
} from '../../shared/api';
import { getCulturalItem } from '../../shared/culture';
import { TARGET_BONUS_CRATES } from '../../shared/crates';
import { STEP_ORDER, formatCargo } from '../../shared/ui';

type WordCardProps = {
  word: DailyWord;
  wordIndex: number;
  totalWords: number;
  progress: WordProgress;
  step: GuessStep | null;
  feedback: GuessResponse | null;
  countries: CountryProgress[];
  busy: boolean;
  nextLabel: string;
  cargo: number;
  doubleNext: boolean;
  onGuess: (value: string) => void;
  onNext: () => void;
};

const getStepTitle = (step: GuessStep, word: string): string => {
  if (step === 'origin') {
    return `Which language did English borrow “${word}” from?`;
  }
  if (step === 'meaning') {
    return `What did “${word}” literally mean before modern English?`;
  }
  return `Which country is at the heart of the route for “${word}”?`;
};

const OptionButton = ({
  label,
  marker,
  disabled,
  onClick,
}: {
  label: string;
  marker: string;
  disabled: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="group -mx-2 flex w-full items-center gap-3 border-b border-rd-text/20 px-2 py-2.5 text-left text-sm font-medium text-rd-text transition-colors hover:bg-rd-subtle/70 hover:text-rd-orange disabled:cursor-not-allowed disabled:opacity-40 dark:border-rd-dark-text/20 dark:text-rd-dark-text dark:hover:bg-rd-dark-subtle/70"
  >
    <span className="w-4 shrink-0 font-mono text-[10px] font-bold text-rd-muted group-hover:text-rd-orange dark:text-rd-dark-muted">
      {marker}
    </span>
    <span className="min-w-0">{label}</span>
  </button>
);

export const WordCard = ({
  word,
  wordIndex,
  totalWords,
  progress,
  step,
  feedback,
  countries,
  busy,
  nextLabel,
  cargo,
  doubleNext,
  onGuess,
  onNext,
}: WordCardProps) => {
  const countryByCode = new Map(
    countries.map((country) => [country.code, country])
  );
  const options =
    step === 'origin'
      ? word.originOptions
      : step === 'meaning'
        ? word.meaningOptions
        : step === 'country'
          ? word.countryOptions
          : [];

  const renderOption = (option: string, index: number) => {
    const marker = String.fromCharCode(65 + index);
    if (step === 'country') {
      const country = countryByCode.get(option);
      return (
        <OptionButton
          key={option}
          label={country ? `${country.flag}  ${country.name}` : option}
          marker={marker}
          disabled={busy}
          onClick={() => onGuess(option)}
        />
      );
    }
    return (
      <OptionButton
        key={option}
        label={option}
        marker={marker}
        disabled={busy}
        onClick={() => onGuess(option)}
      />
    );
  };

  const delta = feedback?.delta ?? 0;
  const targetBonus = feedback?.targetBonus ?? 0;
  const swing = doubleNext ? 2 : 1;
  const culturalItem =
    feedback?.step === 'country' ? getCulturalItem(feedback.answer) : null;
  const culturalDelivered =
    culturalItem !== null &&
    STEP_ORDER.every((step) => progress[step] === 'correct');
  const routeSteps = [
    { key: 'origin' as const, label: 'Borrowed from' },
    { key: 'meaning' as const, label: 'Meant' },
    { key: 'country' as const, label: 'Home' },
  ];

  return (
    <div className="border-t border-rd-text/25 pt-4 dark:border-rd-dark-text/25">
      <div className="flex items-center justify-between gap-2 border-b border-rd-text/20 pb-2 dark:border-rd-dark-text/20">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
          Delivery {wordIndex + 1} of {totalWords}
        </span>
        <div className="flex items-center gap-2">
          {doubleNext ? (
            <span className="text-[9px] font-bold uppercase tracking-wide text-rd-orange">
              Double
            </span>
          ) : null}
          <span className="font-mono text-sm font-bold tabular-nums text-rd-text dark:text-rd-dark-text">
            {formatCargo(cargo)}{' '}
            <span className="font-sans text-[10px] font-semibold uppercase tracking-wide text-rd-muted">
              carried
            </span>
          </span>
        </div>
      </div>

      <h2 className="mt-3 font-serif text-4xl font-bold leading-none tracking-tight text-rd-text dark:text-rd-dark-text">
        {word.word}
      </h2>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
        {word.family} · {word.region}
      </p>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1.5 border-y border-rd-text/20 py-2 dark:border-rd-dark-text/20">
        {routeSteps.map((routeStep, index) => {
          const status = progress[routeStep.key];
          const value = progress.reveals[routeStep.key];
          const labelTone =
            status === 'correct'
              ? 'text-rd-green'
              : status === 'wrong'
                ? 'text-rd-red'
                : 'text-rd-muted dark:text-rd-dark-muted';
          const mark =
            status === 'correct' ? '✓' : status === 'wrong' ? '×' : '·';
          return (
            <div key={routeStep.key} className="flex items-baseline gap-1.5">
              {index > 0 ? (
                <span
                  className="font-mono text-[10px] text-rd-faint dark:text-rd-dark-faint"
                  aria-hidden="true"
                >
                  →
                </span>
              ) : null}
              <span
                className={[
                  'text-[9px] font-bold uppercase tracking-[0.12em]',
                  labelTone,
                ].join(' ')}
              >
                {routeStep.label} {mark}
              </span>
              <span className="font-serif text-xs font-semibold leading-tight text-rd-text dark:text-rd-dark-text">
                {value ?? '?'}
              </span>
            </div>
          );
        })}
        <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-rd-muted sm:ml-auto dark:text-rd-dark-muted">
          → English
        </span>
      </div>

      {feedback ? (
        <div
          className={[
            'mt-4 border-t-2 pt-3',
            feedback.correct ? 'border-rd-green' : 'border-rd-red',
          ].join(' ')}
          aria-live="polite"
        >
          <p className="font-serif text-base font-bold text-rd-text dark:text-rd-dark-text">
            {feedback.correct ? 'Correct' : 'Not quite'} —{' '}
            {feedback.answerLabel}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-rd-muted dark:text-rd-dark-muted">
            {feedback.note}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] font-semibold">
            <span
              className={feedback.correct ? 'text-rd-green' : 'text-rd-red'}
            >
              {delta > 0 ? '+' : ''}
              {formatCargo(delta)} crate{Math.abs(delta) === 1 ? '' : 's'}
            </span>
            {targetBonus > 0 ? (
              <span className="text-rd-orange">
                +{targetBonus} bonus crate{targetBonus === 1 ? '' : 's'}
              </span>
            ) : null}
            {feedback.perfectFlightBonus > 0 ? (
              <span className="text-rd-green">
                +{feedback.perfectFlightBonus} perfect flight
              </span>
            ) : null}
            {feedback.bankedLost > 0 ? (
              <span className="text-rd-red">
                −{feedback.bankedLost} banked crate
              </span>
            ) : null}
            {feedback.country ? (
              <span className="font-sans text-rd-muted dark:text-rd-dark-muted">
                Atlas thread {feedback.correct ? 'found' : 'explored'} ·{' '}
                {feedback.country.flag} {feedback.country.name}{' '}
                {feedback.country.discovered}/{feedback.country.total}
              </span>
            ) : null}
          </div>
          {culturalItem ? (
            <div className="mt-2 flex items-center gap-2 border-t border-rd-text/20 pt-2 text-[11px] dark:border-rd-dark-text/20">
              <span className="text-base" aria-hidden="true">
                {culturalItem.emoji}
              </span>
              <span className="font-serif font-semibold text-rd-text dark:text-rd-dark-text">
                {culturalItem.name}
              </span>
              <span
                className={
                  culturalDelivered
                    ? 'ml-auto shrink-0 font-mono text-[10px] font-bold uppercase text-rd-green'
                    : 'ml-auto shrink-0 font-mono text-[10px] font-bold uppercase text-rd-muted dark:text-rd-dark-muted'
                }
              >
                {culturalDelivered ? 'Delivered' : 'Left behind'}
              </span>
            </div>
          ) : null}
          <button
            type="button"
            onClick={onNext}
            disabled={busy}
            className="mt-3 w-full bg-rd-text px-4 py-2.5 text-sm font-semibold text-rd-bg transition-colors hover:bg-rd-orange hover:text-white disabled:opacity-50 dark:bg-rd-dark-text dark:text-rd-dark-bg dark:hover:bg-rd-orange dark:hover:text-rd-dark-bg"
          >
            {nextLabel}
          </button>
        </div>
      ) : step ? (
        <div className="mt-4">
          <p className="font-serif text-xs italic text-rd-muted dark:text-rd-dark-muted">
            Layover {STEP_ORDER.indexOf(step) + 1} of 3
          </p>
          <p className="mt-1 font-serif text-lg font-bold leading-snug text-rd-text dark:text-rd-dark-text">
            {getStepTitle(step, word.word)}
          </p>
          <div
            className={[
              'mt-2 grid gap-x-4',
              step === 'country' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1',
            ].join(' ')}
          >
            {options.map(renderOption)}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px]">
            <span className="font-mono font-bold text-rd-green">
              ✓ +{swing} crate{swing === 1 ? '' : 's'}
            </span>
            <span className="text-rd-faint">/</span>
            <span className="font-mono font-bold text-rd-red">
              ✗ −{swing} crate{swing === 1 ? '' : 's'}
            </span>
            {step === 'country' ? (
              <span className="font-mono font-bold text-rd-orange">
                target +{TARGET_BONUS_CRATES} crate
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-center font-serif text-[11px] italic text-rd-muted dark:text-rd-dark-muted">
            Misses still show the answer.
          </p>
        </div>
      ) : (
        <p className="mt-4 font-serif text-sm italic text-rd-muted dark:text-rd-dark-muted">
          All layovers cleared.
        </p>
      )}
    </div>
  );
};
