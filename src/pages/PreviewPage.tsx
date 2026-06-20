import { useState } from 'react';
import { SwatchGrid } from '@/components/SwatchGrid';
import { ConflictPanel } from '@/components/ConflictPanel';
import { ReferenceGraph } from '@/components/ReferenceGraph';
import { useTokenStore } from '@/store';
import { PageHeader } from './ImportPage';
import { AlertTriangle, Eye, Network, Palette } from 'lucide-react';
import { cn } from '@/lib/utils';

type Tab = 'swatches' | 'conflicts' | 'references';

const TABS: { value: Tab; label: string; icon: typeof Palette; desc: string }[] = [
  { value: 'swatches', label: 'Swatch 预览', icon: Palette, desc: '颜色可视化与对比度检测' },
  { value: 'conflicts', label: '冲突合并', icon: AlertTriangle, desc: '同名不同值 Token 合并' },
  { value: 'references', label: '引用关系', icon: Network, desc: 'Token 引用依赖与循环检测' },
];

export function PreviewPage() {
  const [tab, setTab] = useState<Tab>('swatches');
  const { resolvedTokens, conflicts, resolveConflict, circularPaths } = useTokenStore();
  const unresolved = conflicts.filter((c) => !c.resolved).length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Step 3 / 预览"
        title="Token 预览与质量检查"
        desc="Swatch 色板可视化、可访问性对比度检测、冲突合并、引用关系图与循环引用检测。"
      />

      <div className="grid grid-cols-4 gap-3">
        <StatCard label="Token 总数" value={resolvedTokens.length} icon={Eye} />
        <StatCard
          label="颜色 Token"
          value={resolvedTokens.filter((t) => t.type === 'color').length}
          icon={Palette}
          color="from-indigo-500 to-purple-500"
        />
        <StatCard
          label="冲突数"
          value={conflicts.length}
          sub={unresolved > 0 ? `${unresolved} 待处理` : undefined}
          icon={AlertTriangle}
          color={unresolved > 0 ? 'from-amber-500 to-rose-500' : 'from-emerald-500 to-teal-500'}
        />
        <StatCard
          label="循环引用"
          value={circularPaths.length}
          icon={Network}
          color={circularPaths.length > 0 ? 'from-rose-500 to-fuchsia-500' : 'from-sky-500 to-indigo-500'}
        />
      </div>

      <div className="flex gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 w-fit">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.value;
          const badge = t.value === 'conflicts' && unresolved > 0 ? unresolved : undefined;
          return (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={cn(
                'group relative inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                active
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200',
              )}
            >
              <Icon className="w-4 h-4" />
              {t.label}
              {badge !== undefined && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="animate-[fadeIn_0.25s_ease-out]">
        {tab === 'swatches' && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <Legend color="#10B981" text="AAA ≥ 7:1" />
              <Legend color="#0EA5E9" text="AA ≥ 4.5:1" />
              <Legend color="#F59E0B" text="AA Large ≥ 3:1" />
              <Legend color="#EF4444" text="Fail < 3:1" />
              <span className="ml-2 opacity-60">分别基于白底与深色底背景计算</span>
            </div>
            <SwatchGrid tokens={resolvedTokens} />
          </div>
        )}
        {tab === 'conflicts' && <ConflictPanel conflicts={conflicts} onResolve={resolveConflict} />}
        {tab === 'references' && (
          <div className="space-y-4">
            {circularPaths.length > 0 && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-700 dark:text-rose-300">
                <div className="font-semibold mb-2">检测到 {circularPaths.length} 个循环引用：</div>
                <ul className="list-disc pl-5 text-xs space-y-1 font-mono">
                  {circularPaths.map((p, i) => (
                    <li key={i}>{p.join(' → ')}</li>
                  ))}
                </ul>
              </div>
            )}
            <ReferenceGraph tokens={resolvedTokens} />
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  color = 'from-slate-500 to-slate-600',
}: {
  label: string;
  value: number;
  sub?: string;
  icon: typeof Palette;
  color?: string;
}) {
  return (
    <div
      className={cn(
        'relative rounded-xl p-4 border border-slate-200 dark:border-slate-800',
        'bg-white dark:bg-slate-900 overflow-hidden',
      )}
    >
      <div className={cn('absolute -top-16 -right-16 w-32 h-32 rounded-full bg-gradient-to-br opacity-10 blur-2xl', color)} />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
            {label}
          </div>
          <div className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </div>
          {sub && <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{sub}</div>}
        </div>
        <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center text-white bg-gradient-to-br shadow-md', color)}>
          <Icon className="w-4.5 h-4.5" />
        </div>
      </div>
    </div>
  );
}

function Legend({ color, text }: { color: string; text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
      {text}
    </span>
  );
}
