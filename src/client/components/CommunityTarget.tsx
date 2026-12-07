import type { AtlasTarget } from '../../shared/api';
import { getTargetPercent } from '../../shared/game';
import { ProgressBar } from './ProgressBar';

type CommunityTargetProps = {
  target: AtlasTarget;
  title?: string;
  showHint?: boolean;
  className?: string;
};

export const CommunityTarget = ({
  target,
  title = 'Community target',
  showHint = true,
  className = '',
}: CommunityTargetProps) => (
  <div
    className={[
      'rounded-lg border border-rd-border p-3 dark:border-rd-dark-border',
      className,
    ].join(' ')}
  >
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="font-semibold text-rd-text dark:text-rd-dark-text">
        {title}: {target.flag} {target.name}
      </span>
      <span className="font-semibold tabular-nums text-rd-orange">
        {target.completed ? 'Filled' : `${target.discovered}/${target.total}`}
      </span>
    </div>
    <ProgressBar
      className="mt-1.5"
      percent={getTargetPercent(target)}
      label={`${target.name} community target progress`}
    />
    {showHint ? (
      <p className="mt-1.5 text-xs text-rd-muted dark:text-rd-dark-muted">
        {target.completed
          ? 'The community filled this country.'
          : `Correct home answers here earn +${target.bonusPercent}% of your cargo.`}
      </p>
    ) : null}
  </div>
);
