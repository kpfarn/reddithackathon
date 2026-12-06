import type {
  CountryProgress,
  DailyWord,
  GuessResponse,
  GuessStep,
  WordProgress,
} from '../../shared/api';
import { formatCargo } from '../../shared/game';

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
  isBoss: boolean;
  isGrandBoss: boolean;
  onGuess: (value: string) => void;
  onNext: () => void;
};

const STEP_TITLES: Record<GuessStep, string> = {
  origin: 'Which language did English borrow it from?',
  meaning: 'What did it literally mean?',
  country: 'Where does this word call home?',
};

const STEP_HINTS: Record<GuessStep, string> = {
  origin: 'One of these is the source language.',
  meaning: 'The older sense, before the modern one.',
  country: 'Pick the country at the heart of its route.',
};

const OptionButton = ({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="w-full rounded-lg border border-rd-border bg-rd-card px-3 py-2.5 text-left text-sm font-medium text-rd-text transition-colors hover:bg-rd-subtle disabled:cursor-not-allowed disabled:opacity-50 dark:border-rd-dark-border dark:bg-rd-dark-card dark:text-rd-dark-text dark:hover:bg-rd-dark-subtle"
  >
    {label}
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
  isBoss,
  isGrandBoss,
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

  const renderOption = (option: string) => {
    if (step === 'country') {
      const country = countryByCode.get(option);
      return (
        <OptionButton
          key={option}
          label={country ? `${country.flag}  ${country.name}` : option}
          disabled={busy}
          onClick={() => onGuess(option)}
        />
      );
    }
    return (
      <OptionButton
        key={option}
        label={option}
        disabled={busy}
        onClick={() => onGuess(option)}
      />
    );
  };

  const delta = feedback?.delta ?? 0;
  const targetBonus = feedback?.targetBonus ?? 0;
  const routeSteps = [
    { key: 'origin' as const, label: 'from' },
    { key: 'meaning' as const, label: 'means' },
    { key: 'country' as const, label: 'home' },
  ];

  return (
    <div className="rounded-xl border border-rd-border bg-rd-card p-4 dark:border-rd-dark-border dark:bg-rd-dark-card">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-rd-muted dark:text-rd-dark-muted">
          Word {wordIndex + 1} of {totalWords}
        </span>
        <div className="flex items-center gap-2">
          {isBoss ? (
            <span className="font-semibold text-rd-orange">
              {isGrandBoss ? 'Grand boss' : 'Boss word'}
            </span>
          ) : null}
          <span className="font-semibold tabular-nums text-rd-text dark:text-rd-dark-text">
            {formatCargo(cargo)} cargo
          </span>
        </div>
      </div>

      <h2 className="mt-3 text-3xl font-bold leading-tight text-rd-text dark:text-rd-dark-text">
        {word.word}
      </h2>
      <p className="mt-1 text-xs text-rd-muted dark:text-rd-dark-muted">
        {word.family} · {word.region}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-1 text-xs">
        {routeSteps.map((routeStep) => {
          const status = progress[routeStep.key];
          const value = progress.reveals[routeStep.key];
          return (
            <span key={routeStep.key} className="flex items-center gap-1">
              <span
                className={
                  status === 'correct'
                    ? 'text-rd-green'
                    : status === 'wrong'
                      ? 'text-rd-red'
                      : 'text-rd-muted dark:text-rd-dark-muted'
                }
              >
                <span className="opacity-70">{routeStep.label}</span>{' '}
                <span className="font-medium">{value ?? '?'}</span>
              </span>
              <span className="text-rd-faint dark:text-rd-dark-faint">→</span>
            </span>
          );
        })}
        <span className="font-medium text-rd-text dark:text-rd-dark-text">
          English
        </span>
      </div>

      {feedback ? (
        <div
          className={[
            'mt-4 rounded-lg border-l-4 p-3',
            feedback.correct
              ? 'border-rd-green bg-rd-green/5'
              : 'border-rd-red bg-rd-red/5',
          ].join(' ')}
          aria-live="polite"
        >
          <p className="text-sm font-semibold text-rd-text dark:text-rd-dark-text">
            {feedback.correct ? 'Correct' : 'Not quite'} —{' '}
            {feedback.answerLabel}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-rd-muted dark:text-rd-dark-muted">
            {feedback.note}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span
              className={
                feedback.correct ? 'text-rd-green' : 'text-rd-red'
              }
            >
              {delta > 0 ? '+' : ''}
              {formatCargo(delta)} cargo
            </span>
            {targetBonus > 0 ? (
              <span className="text-rd-orange">
                +{formatCargo(targetBonus)} target bonus
              </span>
            ) : null}
            {feedback.country ? (
              <span className="text-rd-muted dark:text-rd-dark-muted">
                {feedback.correct ? 'Thread found' : 'Thread explored'} ·{' '}
                {feedback.country.flag} {feedback.country.name}{' '}
                {feedback.country.discovered}/{feedback.country.total}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onNext}
            disabled={busy}
            className="mt-3 w-full rounded-full bg-rd-orange px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rd-orange-hover disabled:opacity-50"
          >
            {nextLabel}
          </button>
        </div>
      ) : step ? (
        <div className="mt-4">
          <p className="text-sm font-semibold text-rd-text dark:text-rd-dark-text">
            {STEP_TITLES[step]}
          </p>
          <p className="mt-0.5 text-xs text-rd-muted dark:text-rd-dark-muted">
            {STEP_HINTS[step]}
          </p>
          <div
            className={[
              'mt-2 grid gap-2',
              step === 'country' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1',
            ].join(' ')}
          >
            {options.map(renderOption)}
          </div>
          <p className="mt-3 text-center text-xs text-rd-muted dark:text-rd-dark-muted">
            One guess per checkpoint. A wrong guess still reveals the route.
          </p>
        </div>
      ) : (
        <p className="mt-4 text-sm text-rd-muted dark:text-rd-dark-muted">
          All checkpoints answered.
        </p>
      )}
    </div>
  );
};
