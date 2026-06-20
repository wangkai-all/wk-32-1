import type { MergeStrategy, TokenConflict } from '@/types';
import { applyMergeStrategy } from '@/merger';
import { cn } from '@/lib/utils';
import { AlertTriangle, Check, Minus, Plus } from 'lucide-react';

interface ConflictPanelProps {
  conflicts: TokenConflict[];
  onResolve: (id: string, strategy: MergeStrategy, manualValue?: string) => void;
}

const STRATEGIES: { value: MergeStrategy; label: string; desc: string }[] = [
  { value: 'use-first', label: '使用首值', desc: '保留第一个导入源的值' },
  { value: 'use-last', label: '使用末值', desc: '保留最后导入源的值' },
  { value: 'use-newest', label: '最新导入', desc: '使用最新导入的值' },
  { value: 'manual', label: '手动输入', desc: '自定义合并结果' },
];

export function ConflictPanel({ conflicts, onResolve }: ConflictPanelProps) {
  if (conflicts.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 mb-4">
          <Check className="w-7 h-7" />
        </div>
        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">无冲突</div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          所有 Token 均已成功合并，无同名不同值冲突
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {conflicts.map((c) => (
        <ConflictCard key={c.id} conflict={c} onResolve={onResolve} />
      ))}
    </div>
  );
}

interface ConflictCardProps {
  conflict: TokenConflict;
  onResolve: (id: string, strategy: MergeStrategy, manualValue?: string) => void;
}

function ConflictCard({ conflict, onResolve }: ConflictCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border overflow-hidden transition-all',
        conflict.resolved
          ? 'border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/5'
          : 'border-amber-500/30 bg-amber-500/5 dark:bg-amber-500/5',
      )}
    >
      <div className="flex items-start justify-between gap-3 p-4 border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
              conflict.resolved
                ? 'bg-emerald-500/15 text-emerald-500'
                : 'bg-amber-500/15 text-amber-500',
            )}
          >
            {conflict.resolved ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          </div>
          <div>
            <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
              {conflict.tokenName}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 capitalize">
              {conflict.type} · {conflict.values.length} 个不同值
            </div>
          </div>
        </div>
        <div
          className={cn(
            'text-xs font-semibold px-2.5 py-1 rounded-full',
            conflict.resolved
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
          )}
        >
          {conflict.resolved ? '已解决' : '待处理'}
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {conflict.values.map((v, idx) => (
            <div
              key={idx}
              className={cn(
                'p-3 rounded-lg border text-xs font-mono',
                conflict.resolvedValue === v.value
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900',
              )}
            >
              <div className="text-[10px] uppercase tracking-wide opacity-60 mb-1">
                {v.sourceName}
              </div>
              <div className="break-all">{v.value}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {STRATEGIES.map((s) => (
            <button
              key={s.value}
              onClick={() => onResolve(conflict.id, s.value)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                conflict.strategy === s.value
                  ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-500/50',
              )}
              title={s.desc}
            >
              {s.label}
            </button>
          ))}
        </div>

        {conflict.strategy === 'manual' && (
          <div className="flex gap-2">
            <input
              defaultValue={conflict.resolvedValue}
              onBlur={(e) => onResolve(conflict.id, 'manual', e.target.value)}
              placeholder="输入手动合并后的值"
              className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            <button
              onClick={(e) => {
                const input = (e.currentTarget.previousElementSibling as HTMLInputElement);
                onResolve(conflict.id, 'manual', input.value);
              }}
              className="px-4 py-2 rounded-lg bg-emerald-500 text-white text-xs font-medium hover:bg-emerald-600 transition-colors"
            >
              确认
            </button>
          </div>
        )}

        {conflict.resolved && (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 text-xs">
            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="text-emerald-700 dark:text-emerald-300">
              合并结果：<code className="font-mono">{conflict.resolvedValue}</code>
              {conflict.strategy !== 'manual' && (
                <span className="opacity-60 ml-1">(策略: {strategyLabel(conflict.strategy)})</span>
              )}
            </span>
            <Minus className="w-3 h-3 text-emerald-500 ml-auto" />
            <Plus className="w-3 h-3 text-emerald-500" />
          </div>
        )}
      </div>
    </div>
  );
}

function strategyLabel(s: MergeStrategy) {
  return STRATEGIES.find((x) => x.value === s)?.label ?? s;
}
