import { useMemo, useState } from 'react';
import { AdapterRegistration } from '@/components/AdapterRegistration';
import { CodePreview } from '@/components/CodePreview';
import { ChangelogTimeline } from '@/components/ChangelogTimeline';
import { useTokenStore } from '@/store';
import { adapterRegistry, formatChangelogMarkdown } from '@/export';
import { PageHeader } from './ImportPage';
import { Download, FileArchive, FileText, TerminalSquare } from 'lucide-react';
import JSZip from 'jszip';
import { cn } from '@/lib/utils';

type Tab = 'export' | 'changelog';

export function ExportPage() {
  const [tab, setTab] = useState<Tab>('export');
  const { resolvedTokens, mappings, changelog } = useTokenStore();
  const [activePreview, setActivePreview] = useState<string>('css-variables');
  const [downloading, setDownloading] = useState(false);

  const adapters = useMemo(() => adapterRegistry.getAll(), []);
  const enabledAdapters = adapters.filter((a) => a.enabled);

  const toggleAdapter = (id: string, enabled: boolean) => {
    adapterRegistry.setEnabled(id, enabled);
    if (!enabled && activePreview === id) {
      const first = adapters.find((a) => a.enabled);
      if (first) setActivePreview(first.id);
    }
  };

  const results = useMemo(
    () => enabledAdapters.map((a) => a.generate(resolvedTokens, mappings)),
    [enabledAdapters, resolvedTokens, mappings],
  );

  const activeResult = results.find((_, i) => enabledAdapters[i]?.id === activePreview) ?? results[0];
  const activeAdapter = enabledAdapters.find((a) => a.id === activePreview) ?? enabledAdapters[0];

  const downloadAll = async () => {
    if (results.length === 0) return;
    setDownloading(true);
    try {
      const zip = new JSZip();
      for (let i = 0; i < results.length; i++) {
        const r = results[i];
        const platform = enabledAdapters[i]?.platform ?? 'misc';
        zip.file(`${platform}/${r.filename}`, r.content);
      }
      zip.file('changelog.md', formatChangelogMarkdown(changelog));
      const blob = await zip.generateAsync({ type: 'blob' });
      triggerDownload(blob, `design-tokens-${Date.now()}.zip`);
    } finally {
      setDownloading(false);
    }
  };

  const downloadOne = () => {
    if (!activeResult) return;
    const blob = new Blob([activeResult.content], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, activeResult.filename);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Step 4 / 导出"
        title="多平台批量导出与变更记录"
        desc="选择目标平台，通过 Adapter 插件生成 CSS Variables / iOS / Android / Compose 代码，并一键打包下载。"
      />

      <div className="flex gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 w-fit">
        <TabBtn active={tab === 'export'} onClick={() => setTab('export')} icon={FileArchive}>
          平台导出
        </TabBtn>
        <TabBtn active={tab === 'changelog'} onClick={() => setTab('changelog')} icon={FileText}>
          变更 Changelog
        </TabBtn>
      </div>

      {tab === 'export' ? (
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold">目标平台 Adapter</div>
              <button
                onClick={downloadAll}
                disabled={enabledAdapters.length === 0 || downloading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className={cn('w-4 h-4', downloading && 'animate-pulse')} />
                {downloading ? '打包中...' : `一键导出全部 (${enabledAdapters.length})`}
              </button>
            </div>
            <AdapterRegistration adapters={adapters} onToggle={toggleAdapter} onRegister={() => {}} />
          </div>

          {results.length > 0 && (
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
              <div className="xl:col-span-2 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1 mb-2">
                  选择预览文件
                </div>
                {results.map((r, i) => {
                  const adapter = enabledAdapters[i];
                  if (!adapter) return null;
                  const active = adapter.id === activePreview;
                  return (
                    <button
                      key={r.filename + i}
                      onClick={() => setActivePreview(adapter.id)}
                      className={cn(
                        'w-full text-left flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-all',
                        active
                          ? 'border-indigo-500/40 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 shadow-md shadow-indigo-500/10'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700',
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <TerminalSquare className={cn('w-5 h-5 shrink-0', active ? 'text-indigo-500' : 'text-slate-400')} />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{adapter.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                            {r.filename}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                        {r.language}
                      </span>
                    </button>
                  );
                })}

                <button
                  onClick={downloadOne}
                  disabled={!activeResult}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  下载当前文件
                </button>
              </div>

              <div className="xl:col-span-3">
                {activeResult && activeAdapter ? (
                  <CodePreview
                    filename={activeResult.filename}
                    content={activeResult.content}
                    language={activeResult.language}
                  />
                ) : (
                  <div className="text-sm text-slate-500 dark:text-slate-400 text-center py-16 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                    请先启用至少一个平台 Adapter
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <div className="mb-3 text-sm font-semibold">变更历史</div>
            <div
              className={cn(
                'rounded-xl border border-slate-200 dark:border-slate-800',
                'bg-white dark:bg-slate-900 p-5',
              )}
            >
              <ChangelogTimeline entries={changelog} />
            </div>
          </div>
          <div className="space-y-4">
            <div className="text-sm font-semibold">导出 Markdown</div>
            <CodePreview
              filename="changelog.md"
              content={formatChangelogMarkdown(changelog)}
              language="markdown"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function TabBtn({
  active,
  onClick,
  icon: Icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Download;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
        active
          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-md'
          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200',
      )}
    >
      <Icon className="w-4 h-4" />
      {children}
    </button>
  );
}
