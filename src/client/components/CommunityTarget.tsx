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
  title = 'Delivery target',
  showHint = true,
  className = '',
}: CommunityTargetProps) => (
  <div
    className={[
      'border-y border-rd-text/20 py-2.5 dark:border-rd-dark-text/20',
      className,
    ].join(' ')}
  >
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="font-serif text-sm font-bold text-rd-text dark:text-rd-dark-text">
        {title}: {target.flag} {target.name}
      </span>
      <span className="font-mono text-xs font-semibold tabular-nums text-rd-orange">
        {target.completed ? 'Filled' : `${target.discovered}/${target.total}`}
      </span>
    </div>
    <ProgressBar
      className="mt-1.5"
      percent={getTargetPercent(target)}
      label={`${target.name} community target progress`}
    />
    {showHint ? (
      <p className="mt-1.5 font-serif text-[11px] italic text-rd-muted dark:text-rd-dark-muted">
        {target.completed
          ? 'The community filled this country.'
          : `Home guesses fill it. Correct home answers load +${target.bonusCrates} bonus crate.${
              target.bonusCrates === 1 ? '' : 's'
            }`}
      </p>
    ) : null}
  </div>
);
