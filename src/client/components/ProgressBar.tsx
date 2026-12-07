type ProgressBarProps = {
  percent: number;
  label: string;
  green?: boolean;
  className?: string;
};

export const ProgressBar = ({
  percent,
  label,
  green = false,
  className = '',
}: ProgressBarProps) => {
  const value = Math.min(100, Math.max(0, Math.round(percent)));

  return (
    <div
      className={[
        'h-1.5 overflow-hidden rounded-full bg-rd-border dark:bg-rd-dark-border',
        className,
      ].join(' ')}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <div
        className={[
          'h-full rounded-full transition-[width] duration-500 ease-out',
          green ? 'bg-rd-green' : 'bg-rd-orange',
        ].join(' ')}
        style={{ width: `${value}%` }}
      />
    </div>
  );
};
