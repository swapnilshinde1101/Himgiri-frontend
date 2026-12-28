import { clsx } from 'clsx';

interface QuotaUsageBarProps {
  label: string;
  current: number;
  max?: number | null;
}

export default function QuotaUsageBar({ label, current, max }: QuotaUsageBarProps) {
  const hasLimit = typeof max === 'number' && max > 0;
  const pct = hasLimit ? Math.min(100, Math.round((current / max) * 100)) : 0;
  const isAtLimit = hasLimit && current >= max;
  const isNearLimit = hasLimit && !isAtLimit && pct >= 80;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-gray-600">{label}</span>
        <span
          className={clsx(
            'font-mono font-bold',
            isAtLimit ? 'text-red-600' : isNearLimit ? 'text-amber-600' : 'text-gray-900'
          )}
        >
          {hasLimit ? `${current} / ${max}` : `${current} (Unlimited)`}
        </span>
      </div>
      {hasLimit && (
        <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
          <div
            className={clsx(
              'h-full rounded-full transition-all duration-300',
              isAtLimit ? 'bg-red-500' : isNearLimit ? 'bg-amber-500' : 'bg-emerald-500'
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}
