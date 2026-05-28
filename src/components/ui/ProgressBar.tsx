import { clsx } from 'clsx';

interface ProgressBarProps {
  value: number;
  max: number;
  variant?: 'normal' | 'warning' | 'overbudget';
  showLabel?: boolean;
  className?: string;
}

const trackClasses = {
  normal: 'bg-emerald-500',
  warning: 'bg-yellow-400',
  overbudget: 'bg-red-500',
};

/**
 * Animated progress bar with status-aware coloring.
 */
export function ProgressBar({ value, max, variant = 'normal', showLabel = false, className }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div className={clsx('flex flex-col gap-1', className)}>
      {showLabel && (
        <div className="flex justify-between text-xs text-slate-500">
          <span>{percent}%</span>
          <span>{value.toLocaleString('id-ID')} / {max.toLocaleString('id-ID')}</span>
        </div>
      )}
      <div
        className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={clsx('h-full rounded-full transition-all duration-500', trackClasses[variant])}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
