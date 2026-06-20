import type { ContrastLevel } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface ContrastBadgeProps {
  ratio: number;
  level: ContrastLevel;
  compact?: boolean;
}

const STYLES: Record<ContrastLevel, string> = {
  AAA: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 ring-emerald-500/30',
  AA: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 ring-sky-500/30',
  'AA-large': 'bg-amber-500/15 text-amber-600 dark:text-amber-400 ring-amber-500/30',
  fail: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 ring-rose-500/30',
};

export function ContrastBadge({ ratio, level, compact = false }: ContrastBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full ring-1 font-semibold',
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs',
        STYLES[level],
      )}
      title={`Contrast ratio: ${ratio.toFixed(2)}`}
    >
      <span className="tracking-wide">{level}</span>
      <span className="opacity-70">{ratio.toFixed(1)}:1</span>
    </span>
  );
}
