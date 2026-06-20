import type { ExportAdapter } from '@/types';
import { cn } from '@/lib/utils';
import { Code, FileCode, Monitor, Smartphone, Plus, Power, PowerOff } from 'lucide-react';

interface AdapterRegistrationProps {
  adapters: ExportAdapter[];
  onToggle: (id: string, enabled: boolean) => void;
  onRegister?: () => void;
}

const ICON_MAP: Record<string, typeof Code> = {
  css: FileCode,
  ios: Smartphone,
  android: Smartphone,
  compose: Monitor,
};

const COLOR_MAP: Record<string, string> = {
  css: 'from-indigo-500 to-sky-500',
  ios: 'from-orange-500 to-rose-500',
  android: 'from-emerald-500 to-teal-500',
  compose: 'from-purple-500 to-fuchsia-500',
};

export function AdapterRegistration({ adapters, onToggle, onRegister }: AdapterRegistrationProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
      {adapters.map((adapter) => {
        const Icon = ICON_MAP[adapter.platform] ?? Code;
        const gradient = COLOR_MAP[adapter.platform] ?? 'from-slate-500 to-slate-600';
        return (
          <div
            key={adapter.id}
            className={cn(
              'group relative rounded-xl p-4 border overflow-hidden transition-all duration-300',
              adapter.enabled
                ? 'border-indigo-500/40 bg-white dark:bg-slate-900 shadow-lg shadow-indigo-500/5'
                : 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 opacity-80',
              'hover:-translate-y-0.5 hover:shadow-xl',
            )}
          >
            <div className={cn('absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-70', gradient)} />
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center text-white shadow-md bg-gradient-to-br',
                    gradient,
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {adapter.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {adapter.fileExtension}
                  </div>
                </div>
              </div>
              <button
                onClick={() => onToggle(adapter.id, !adapter.enabled)}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  adapter.enabled
                    ? 'text-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20'
                    : 'text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700',
                )}
                title={adapter.enabled ? '已启用' : '已禁用'}
              >
                {adapter.enabled ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
              </button>
            </div>
            <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {adapter.description}
            </p>
          </div>
        );
      })}

      {onRegister && (
        <button
          onClick={onRegister}
          className={cn(
            'group relative rounded-xl p-4 border-2 border-dashed',
            'border-slate-200 dark:border-slate-700 hover:border-indigo-500/50',
            'bg-white/30 dark:bg-slate-900/30 hover:bg-indigo-500/5',
            'flex flex-col items-center justify-center text-center transition-all min-h-[140px]',
          )}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-500 group-hover:bg-indigo-500/10 transition-colors">
            <Plus className="w-5 h-5" />
          </div>
          <div className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">注册新平台</div>
          <div className="text-[11px] text-slate-400 mt-0.5">实现 Adapter 接口即可扩展</div>
        </button>
      )}
    </div>
  );
}
