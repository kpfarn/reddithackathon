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
  const nextWordName = nextIsBoss
    ? nextIsGrandBoss
      ? 'the grand-boss word'
      : 'the boss word'
    : `word ${nextWordNumber}`;
  const nextMultipliers = getCargoMultipliers(nextIsBoss, nextIsGrandBoss);
  const bankTotal = banked + cargo;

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
      <p className="mt-1 text-xs leading-relaxed text-rd-muted dark:text-rd-dark-muted">
        Take it into {nextWordName}, or bank it now.
      </p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={onBank}
          disabled={busy}
          className="rounded-xl bg-rd-orange px-4 py-2.5 text-left text-sm font-semibold text-white transition-colors hover:bg-rd-orange-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="block">Bank {formatCargo(cargo)}</span>
          <span className="mt-0.5 block text-[11px] font-normal text-white/85">
            Safe · next word starts at 100
          </span>
        </button>
        <button
          type="button"
          onClick={onCarry}
          disabled={busy}
          className="rounded-xl border border-rd-border px-4 py-2.5 text-left text-sm font-semibold text-rd-text transition-colors hover:bg-rd-subtle disabled:cursor-not-allowed disabled:opacity-50 dark:border-rd-dark-border dark:text-rd-dark-text dark:hover:bg-rd-dark-subtle"
        >
          <span className="block">Carry {formatCargo(cargo)}</span>
          <span className="mt-0.5 block text-[11px] font-normal text-rd-muted dark:text-rd-dark-muted">
            Risk it for more
          </span>
        </button>
      </div>

      <div className="mt-3 space-y-1.5 rounded-lg bg-rd-subtle px-3 py-2 text-xs dark:bg-rd-dark-subtle">
        <div className="flex items-center justify-between gap-3">
          <span className="text-rd-muted dark:text-rd-dark-muted">
            Secured total if you bank
          </span>
          <span className="font-semibold tabular-nums text-rd-text dark:text-rd-dark-text">
            {formatCargo(bankTotal)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-rd-muted dark:text-rd-dark-muted">
            Next word, per checkpoint
          </span>
          <span className="font-semibold tabular-nums text-rd-text dark:text-rd-dark-text">
            correct ×{nextMultipliers.gain} · wrong ×{nextMultipliers.loss}
          </span>
        </div>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-rd-muted dark:text-rd-dark-muted">
        Bank keeps it safe. Carry risks it. Final score is banked + carried.
        {nextIsBoss
          ? ` The ${nextIsGrandBoss ? 'grand-boss' : 'boss'} word has no bank.`
          : ''}
      </p>
    </div>
  );
};
