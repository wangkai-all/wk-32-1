import { NavLink, Outlet } from 'react-router-dom';
import {
  ArrowDownToLine,
  Download,
  Eye,
  GitMerge,
  Upload,
  Sun,
  Moon,
  Palette,
} from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', label: '导入', icon: Upload },
  { path: '/mapping', label: '映射', icon: GitMerge },
  { path: '/preview', label: '预览', icon: Eye },
  { path: '/export', label: '导出', icon: Download },
];

export function Layout() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <div className="flex min-h-screen">
        <aside className="w-60 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl">
          <div className="flex flex-col h-full">
            <div className="flex items-center gap-2 px-5 py-5 border-b border-slate-200/60 dark:border-slate-800/60">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Palette className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-[15px] font-semibold tracking-tight leading-tight">
                  TokenForge
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  跨平台迁移工具
                </div>
              </div>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200',
                        isActive
                          ? 'bg-gradient-to-r from-indigo-500/10 to-purple-500/10 text-indigo-600 dark:text-indigo-300 shadow-sm ring-1 ring-indigo-500/20'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200',
                      )
                    }
                  >
                    <Icon
                      className={cn(
                        'w-[18px] h-[18px] transition-transform duration-200 group-hover:scale-110',
                      )}
                    />
                    <span className="font-medium">{item.label}</span>
                    <ArrowDownToLine className="w-3 h-3 opacity-0 -ml-3 transition-opacity group-hover:opacity-50" />
                  </NavLink>
                );
              })}
            </nav>

            <div className="px-3 py-3 border-t border-slate-200/60 dark:border-slate-800/60">
              <button
                onClick={toggleTheme}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
                <span className="font-medium">{isDark ? '浅色模式' : '深色模式'}</span>
              </button>
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0">
          <header className="sticky top-0 z-10 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl">
            <div className="h-full flex items-center justify-between px-8">
              <div>
                <h1 className="text-lg font-semibold tracking-tight">Design Token Studio</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  从设计到多端代码，一气呵成
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium ring-1 ring-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Pipeline Ready
                </div>
              </div>
            </div>
          </header>
          <div className="p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
