import type { ChangelogEntry } from '@/types';
import { formatTimestamp, cn } from '@/lib/utils';
import { Minus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface ChangelogTimelineProps {
  entries: ChangelogEntry[];
}

const ACTION_STYLES: Record<ChangelogEntry['action'], { color: string; icon: typeof Plus; label: string }> = {
  add: { color: 'bg-emerald-500 text-white', icon: Plus, label: '新增' },
  update: { color: 'bg-amber-500 text-white', icon: RotateCcw, label: '变更' },
  delete: { color: 'bg-rose-500 text-white', icon: Trash2, label: '删除' },
};

export function ChangelogTimeline({ entries }: ChangelogTimelineProps) {
  const [expanded, setExpanded] = useState(true);

  if (entries.length === 0) {
    return (
      <div className="text-sm text-slate-500 dark:text-slate-400 text-center py-12">
        暂无变更记录，导入或修改 Token 后将自动生成 Changelog
      </div>
    );
  }

  const display = expanded ? entries : entries.slice(0, 10);

  return (
    <div>
      <div className="relative pl-8">
        <div className="absolute left-[15px] top-2 bottom-2 w-px bg-gradient-to-b from-indigo-500/40 via-slate-200 dark:via-slate-700 to-transparent" />
        {display.map((entry) => {
          const style = ACTION_STYLES[entry.action];
          const Icon = style.icon;
          return (
            <div key={entry.id} className="relative pb-6 last:pb-0">
              <div
                className={cn(
                  'absolute -left-[22px] top-1 w-8 h-8 rounded-full flex items-center justify-center shadow-md',
                  style.color,
                )}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 ml-2 hover:border-indigo-500/30 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full',
                          entry.action === 'add' && 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
                          entry.action === 'update' && 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
                          entry.action === 'delete' && 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
                        )}
                      >
                        {style.label}
                      </span>
                      <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {entry.tokenName}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      {entry.action !== 'add' && entry.oldValue !== undefined && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 font-mono">
                          <Minus className="w-3 h-3" />
                          {String(entry.oldValue)}
                        </span>
                      )}
                      {entry.action !== 'delete' && entry.newValue !== undefined && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono">
                          <Plus className="w-3 h-3" />
                          {String(entry.newValue)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                    {formatTimestamp(entry.timestamp)}
                    {entry.source && <div className="text-right mt-0.5 opacity-70">@ {entry.source}</div>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {entries.length > 10 && (
        <div className="text-center pt-2">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-xs text-indigo-500 hover:text-indigo-400 font-medium"
          >
            {expanded ? '收起' : `查看全部 ${entries.length} 条记录`}
          </button>
        </div>
      )}
    </div>
  );
}
