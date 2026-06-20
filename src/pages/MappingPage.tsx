import { MappingRow } from '@/components/MappingRow';
import { TokenTable } from '@/components/TokenTable';
import { useTokenStore } from '@/store';
import { PageHeader } from './ImportPage';
import { Plus, GitBranch, ArrowRightLeft, Sparkles } from 'lucide-react';

export function MappingPage() {
  const { mappings, updateMapping, addMapping, removeMapping, resolvedTokens } = useTokenStore();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Step 2 / 映射"
        title="字段映射与命名规则"
        desc="为不同 Token 类型配置字段映射模式，指定导出时的命名风格与前缀后缀。"
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <GitBranch className="w-4 h-4 text-indigo-500" />
              映射规则列表
            </div>
            <button
              onClick={() => addMapping()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/40 hover:text-indigo-500 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              新增规则
            </button>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-[auto_140px_1.2fr_1.2fr_180px_140px_auto] gap-3 px-4 text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
              <span className="w-4" />
              <span>Token 类型</span>
              <span>源模式</span>
              <span>目标模式</span>
              <span>命名风格</span>
              <span>状态</span>
              <span className="w-9" />
            </div>
            {mappings.map((m) => (
              <MappingRow
                key={m.id}
                mapping={m}
                onChange={(patch) => updateMapping(m.id, patch)}
                onRemove={mappings.length > 1 ? () => removeMapping(m.id) : undefined}
              />
            ))}
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/5 to-purple-500/5 border border-indigo-500/10">
            <div className="flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                <p className="font-semibold text-slate-700 dark:text-slate-300">提示</p>
                <p>• 模式支持 <code className="px-1 py-0.5 rounded bg-white dark:bg-slate-800 font-mono">*</code> 通配符匹配任意字符</p>
                <p>• 规则按顺序匹配，命中第一条即停止，可通过拖拽调整优先级</p>
                <p>• 所有未命中规则的 Token 将使用默认命名风格转换</p>
              </div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <ArrowRightLeft className="w-4 h-4 text-indigo-500" />
            预览已解析 Token
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
              ({resolvedTokens.length})
            </span>
          </div>
          <TokenTable tokens={resolvedTokens} />
        </div>
      </div>
    </div>
  );
}
