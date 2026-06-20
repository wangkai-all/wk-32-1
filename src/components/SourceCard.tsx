import type { TokenSource } from '@/types';
import { formatTimestamp, cn } from '@/lib/utils';
import { Database, Figma, Layers, Palette, Trash2 } from 'lucide-react';

interface SourceCardProps {
  source: TokenSource;
  onRemove?: () => void;
}

const ICON_MAP: Record<TokenSource['format'], typeof Figma> = {
  figma: Figma,
  'style-dictionary': Layers,
  tailwind: Palette,
};

const FORMAT_COLORS: Record<TokenSource['format'], string> = {
  figma: 'from-purple-500 to-pink-500',
  'style-dictionary': 'from-sky-500 to-indigo-500',
  tailwind: 'from-cyan-500 to-emerald-500',
};

export function SourceCard({ source, onRemove }: SourceCardProps) {
  const Icon = ICON_MAP[source.format];
  return (
    <div
      className={cn(
        'group relative rounded-xl p-4 border border-slate-200 dark:border-slate-800',
        'bg-white dark:bg-slate-900 transition-all duration-300 hover:-translate-y-0.5',
        'hover:shadow-xl hover:shadow-slate-900/5 dark:hover:shadow-black/30 overflow-hidden',
      )}
    >
      <div
        className={cn(
          'absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-80',
          FORMAT_COLORS[source.format],
        )}
      />
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-br text-white shadow-md',
              FORMAT_COLORS[source.format],
            )}
          >
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {source.name}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
              {source.format.replace('-', ' ')}
            </div>
          </div>
        </div>
        {onRemove && (
          <button
            onClick={onRemove}
            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
            title="移除"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Database className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-700 dark:text-slate-300">{source.tokenCount}</span>
          tokens
        </div>
        <div className="text-xs text-slate-400 dark:text-slate-500">{formatTimestamp(source.importedAt)}</div>
      </div>
    </div>
  );
}
