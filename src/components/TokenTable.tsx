import { useState } from 'react';
import type { DesignToken } from '@/types';
import { cn } from '@/lib/utils';
import { ChevronDown, Search } from 'lucide-react';

interface TokenTableProps {
  tokens: DesignToken[];
}

export function TokenTable({ tokens }: TokenTableProps) {
  const [search, setSearch] = useState('');
  const [groupBy, setGroupBy] = useState<'type' | 'none'>('type');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const filtered = tokens.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      String(t.value).toLowerCase().includes(search.toLowerCase()),
  );

  if (filtered.length === 0) {
    return (
      <div className="text-sm text-slate-500 dark:text-slate-400 text-center py-12">
        未找到匹配的 Token
      </div>
    );
  }

  const groups = new Map<string, DesignToken[]>();
  if (groupBy === 'type') {
    for (const t of filtered) {
      const arr = groups.get(t.type) ?? [];
      arr.push(t);
      groups.set(t.type, arr);
    }
  }

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: prev[key] === undefined ? false : !prev[key] }));
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div className="flex items-center gap-3 p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="搜索 Token 名称或值..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>
        <select
          value={groupBy}
          onChange={(e) => setGroupBy(e.target.value as 'type' | 'none')}
          className="px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        >
          <option value="type">按类型分组</option>
          <option value="none">不分组</option>
        </select>
      </div>

      <div className="overflow-auto max-h-[520px]">
        {groupBy === 'type' ? (
          Array.from(groups.entries()).map(([type, list]) => {
            const expanded = expandedGroups[type] !== false;
            return (
              <div key={type}>
                <button
                  onClick={() => toggleGroup(type)}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <span className="flex items-center gap-2 capitalize">
                    <ChevronDown
                      className={cn('w-3.5 h-3.5 transition-transform', !expanded && '-rotate-90')}
                    />
                    {type}
                    <span className="text-slate-400 font-normal normal-case tracking-normal">
                      ({list.length})
                    </span>
                  </span>
                </button>
                {expanded && <TokenRows tokens={list} />}
              </div>
            );
          })
        ) : (
          <TokenRows tokens={filtered} />
        )}
      </div>
    </div>
  );
}

function TokenRows({ tokens }: { tokens: DesignToken[] }) {
  return (
    <table className="w-full text-sm">
      <thead className="bg-slate-50 dark:bg-slate-900/50 sticky top-0">
        <tr className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <th className="text-left font-semibold px-4 py-2">名称</th>
          <th className="text-left font-semibold px-4 py-2">类型</th>
          <th className="text-left font-semibold px-4 py-2">值</th>
          <th className="text-left font-semibold px-4 py-2">描述</th>
        </tr>
      </thead>
      <tbody>
        {tokens.map((t) => (
          <tr
            key={t.id}
            className="border-t border-slate-100 dark:border-slate-800 hover:bg-indigo-500/5 transition-colors"
          >
            <td className="px-4 py-2.5 font-mono text-xs">{t.name}</td>
            <td className="px-4 py-2.5">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium capitalize">
                {t.type}
              </span>
            </td>
            <td className="px-4 py-2.5 font-mono text-xs">
              {t.type === 'color' ? (
                <span className="inline-flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded border border-slate-200 dark:border-slate-700 shrink-0"
                    style={{ backgroundColor: String(t.value) }}
                  />
                  <code>{String(t.value)}</code>
                </span>
              ) : (
                <code>{String(t.value)}</code>
              )}
            </td>
            <td className="px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400">
              {t.description || '—'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
