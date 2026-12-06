import { formatCargo, getCargoMultipliers } from '../../shared/game';

type BankCarryCardProps = {
  cargo: number;
  banked: number;
  wordIndex: number;
  nextIsBoss: boolean;
  nextIsGrandBoss: boolean;
  busy: boolean;
  onBank: () => void;
  onCarry: () => void;
};

export const BankCarryCard = ({
  cargo,
  banked,
  wordIndex,
  nextIsBoss,
  nextIsGrandBoss,
  busy,
  onBank,
  onCarry,
}: BankCarryCardProps) => {
  const nextWordNumber = wordIndex + 2;
  const nextMultipliers = getCargoMultipliers(nextIsBoss, nextIsGrandBoss);
  const risk = `+${Math.round((nextMultipliers.gain - 1) * 100)}% / -${Math.round(
    (1 - nextMultipliers.loss) * 100
  )}%`;

  return (
    <div className="rounded-xl border border-rd-border bg-rd-card p-4 dark:border-rd-dark-border dark:bg-rd-dark-card">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-rd-text dark:text-rd-dark-text">
          Word {wordIndex + 1} delivered
        </span>
        <span className="tabular-nums text-rd-muted dark:text-rd-dark-muted">
          Banked {formatCargo(banked)}
        </span>
      </div>

      <p className="mt-3 text-3xl font-bold tabular-nums text-rd-text dark:text-rd-dark-text">
        {formatCargo(cargo)}
        <span className="ml-1 text-base font-medium text-rd-muted dark:text-rd-dark-muted">
          cargo
        </span>
      </p>
      <p className="mt-1 text-xs text-rd-muted dark:text-rd-dark-muted">
        Bank it, or carry it into word {nextWordNumber}
        {nextIsBoss ? ' — the boss' : ''}.
      </p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={onBank}
          disabled={busy}
          className="rounded-full bg-rd-orange px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rd-orange-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          Bank {formatCargo(cargo)}
        </button>
        <button
          type="button"
          onClick={onCarry}
          disabled={busy}
          className="rounded-full border border-rd-border px-4 py-2.5 text-sm font-semibold text-rd-text transition-colors hover:bg-rd-subtle disabled:cursor-not-allowed disabled:opacity-50 dark:border-rd-dark-border dark:text-rd-dark-text dark:hover:bg-rd-dark-subtle"
        >
          Carry {formatCargo(cargo)}
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between rounded-lg bg-rd-subtle px-3 py-2 text-xs dark:bg-rd-dark-subtle">
        <span className="text-rd-muted dark:text-rd-dark-muted">
          Next word risk
        </span>
        <span className="font-semibold tabular-nums text-rd-text dark:text-rd-dark-text">
          {risk}
        </span>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-rd-muted dark:text-rd-dark-muted">
        Bank locks the cargo into your daily total and resets to 100. Carry
        keeps it at risk. Banked cargo cannot be touched.
      </p>
    </div>
  );
};
