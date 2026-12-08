type DeliveryDecisionProps = {
  cargo: number;
  banked: number;
  nextWordNumber: number;
  busy: boolean;
  onDeliver: () => void;
  onFly: () => void;
};

export const DeliveryDecision = ({
  cargo,
  banked,
  nextWordNumber,
  busy,
  onDeliver,
  onFly,
}: DeliveryDecisionProps) => (
  <div className="border-t border-rd-text/25 pt-4 dark:border-rd-dark-text/25">
    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-rd-muted dark:text-rd-dark-muted">
      Delivery secured
    </p>
    <h2 className="mt-1 font-serif text-xl font-bold text-rd-text dark:text-rd-dark-text">
      Deliver now, or fly on?
    </h2>
    <p className="mt-1 text-xs leading-relaxed text-rd-muted dark:text-rd-dark-muted">
      Lock your crates in, or keep them at risk for double stakes on delivery{' '}
      {nextWordNumber}.
    </p>

    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <button
        type="button"
        onClick={onDeliver}
        disabled={busy}
        className="group border border-rd-text/30 p-3 text-left text-rd-text transition-colors hover:border-rd-orange hover:text-rd-orange disabled:cursor-not-allowed disabled:opacity-50 dark:border-rd-dark-text/30 dark:text-rd-dark-text"
      >
        <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-rd-muted group-hover:text-rd-orange dark:text-rd-dark-muted">
          Safe
        </span>
        <span className="mt-1 block font-serif text-lg font-bold">
          Deliver {cargo}
        </span>
        <span className="mt-0.5 block text-[11px] font-medium text-rd-muted dark:text-rd-dark-muted">
          Lock it in. Delivery {nextWordNumber} starts at 0.
        </span>
      </button>
      <button
        type="button"
        onClick={onFly}
        disabled={busy}
        className="group bg-rd-orange p-3 text-left text-white transition-colors hover:bg-rd-orange-hover disabled:cursor-not-allowed disabled:opacity-50 dark:text-rd-dark-bg"
      >
        <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-white/70 dark:text-rd-dark-bg/70">
          Risk
        </span>
        <span className="mt-1 block font-serif text-lg font-bold">
          Fly on with {cargo}
        </span>
        <span className="mt-0.5 block text-[11px] font-medium text-white/80 dark:text-rd-dark-bg/80">
          Double stakes. Perfect flight +1.
          {banked > 0 ? ' Risk 1 banked crate.' : ''}
        </span>
      </button>
    </div>

    <p className="mt-2 font-mono text-[10px] text-rd-muted dark:text-rd-dark-muted">
      Banked: {banked} · carried: {cargo}
    </p>
  </div>
);
