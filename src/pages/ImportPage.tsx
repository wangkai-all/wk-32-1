import { useState } from 'react';
import { JsonEditor } from '@/components/JsonEditor';
import { SourceCard } from '@/components/SourceCard';
import { useTokenStore } from '@/store';
import { detectFormat, getParser } from '@/parsers';
import type { TokenSourceFormat } from '@/types';
import { Figma, Layers, Palette, Sparkles, UploadCloud, Wand2 } from 'lucide-react';
import { cn, generateId } from '@/lib/utils';

const FORMATS: { value: TokenSourceFormat; label: string; icon: typeof Figma; desc: string }[] = [
  { value: 'figma', label: 'Figma Tokens', icon: Figma, desc: 'Figma Tokens 插件导出 JSON' },
  { value: 'style-dictionary', label: 'Style Dictionary', icon: Layers, desc: 'Amazon Style Dictionary 格式' },
  { value: 'tailwind', label: 'Tailwind Config', icon: Palette, desc: 'Tailwind CSS 配置文件' },
];

const SAMPLE_DATA: Record<TokenSourceFormat, string> = {
  figma: JSON.stringify(
    {
      color: {
        primary: {
          '50': { value: '#eef2ff', type: 'color' },
          '500': { value: '#6366f1', type: 'color' },
          '600': { value: '#4f46e5', type: 'color' },
          '700': { value: '#4338ca', type: 'color' },
        },
        success: {
          '500': { value: '#10b981', type: 'color' },
        },
        warning: {
          '500': { value: '#f59e0b', type: 'color' },
        },
        danger: {
          '500': { value: '#ef4444', type: 'color' },
        },
        neutral: {
          '50': { value: '{color.primary.50}', type: 'color' },
          '900': { value: '#0f172a', type: 'color' },
        },
      },
      spacing: {
        xs: { value: '4px', type: 'spacing' },
        sm: { value: '8px', type: 'spacing' },
        md: { value: '16px', type: 'spacing' },
        lg: { value: '24px', type: 'spacing' },
        xl: { value: '32px', type: 'spacing' },
      },
      radius: {
        sm: { value: '4px', type: 'borderRadius' },
        md: { value: '8px', type: 'borderRadius' },
        lg: { value: '16px', type: 'borderRadius' },
        full: { value: '9999px', type: 'borderRadius' },
      },
    },
    null,
    2,
  ),
  'style-dictionary': JSON.stringify(
    {
      color: {
        base: {
          blue: { value: '#3b82f6' },
          green: { value: '#10b981' },
        },
        primary: { value: '{color.base.blue}', comment: '品牌主色' },
        success: { value: '{color.base.green}' },
      },
      size: {
        padding: { small: { value: '8px' }, large: { value: '24px' } },
      },
    },
    null,
    2,
  ),
  tailwind: JSON.stringify(
    {
      theme: {
        extend: {
          colors: {
            brand: {
              50: '#eef2ff',
              500: '#6366f1',
              700: '#4338ca',
            },
          },
          spacing: {
            128: '32rem',
          },
          borderRadius: {
            xl: '12px',
          },
        },
      },
    },
    null,
    2,
  ),
};

export function ImportPage() {
  const [format, setFormat] = useState<TokenSourceFormat>('figma');
  const [jsonText, setJsonText] = useState('');
  const [status, setStatus] = useState<{ type: 'ok' | 'error'; msg: string } | null>(null);
  const { sources, addSource, removeSource, tokens, runPipeline } = useTokenStore();

  void runPipeline;

  const handleImport = () => {
    try {
      const parsed = JSON.parse(jsonText);
      const detected = detectFormat(parsed) ?? format;
      const parser = getParser(detected);
      const sourceId = generateId();
      const result = parser.parse(parsed, sourceId);
      if (result.tokens.length === 0) {
        setStatus({ type: 'error', msg: '未解析到任何 Token，请检查格式' });
        return;
      }
      addSource(result.source, result.tokens);
      setStatus({ type: 'ok', msg: `成功导入 ${result.tokens.length} 个 Token` });
      setJsonText('');
    } catch (e) {
      setStatus({ type: 'error', msg: `解析失败: ${(e as Error).message}` });
    }
  };

  const loadSample = () => {
    setJsonText(SAMPLE_DATA[format]);
    setStatus(null);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Step 1 / 导入"
        title="多格式 Design Token 导入"
        desc="支持 Figma Tokens、Style Dictionary、Tailwind Config 三种主流格式，自动识别并合并为统一模型。"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="grid grid-cols-3 gap-3">
            {FORMATS.map((f) => {
              const Icon = f.icon;
              const active = format === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => {
                    setFormat(f.value);
                    setStatus(null);
                  }}
                  className={cn(
                    'text-left p-4 rounded-xl border transition-all duration-200',
                    active
                      ? 'border-indigo-500/60 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 shadow-md shadow-indigo-500/10 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700',
                  )}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <Icon
                      className={cn(
                        'w-4.5 h-4.5',
                        active ? 'text-indigo-500' : 'text-slate-500 dark:text-slate-400',
                      )}
                    />
                    <span className="text-sm font-semibold">{f.label}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {f.desc}
                  </p>
                </button>
              );
            })}
          </div>

          <JsonEditor value={jsonText} onChange={setJsonText} format={format} />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={loadSample}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/40 hover:text-indigo-500 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                加载示例数据
              </button>
              <button
                onClick={() => {
                  setJsonText('');
                  setStatus(null);
                }}
                className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                清空
              </button>
            </div>
            <button
              onClick={handleImport}
              disabled={!jsonText.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              <UploadCloud className="w-4 h-4" />
              解析并导入
            </button>
          </div>

          {status && (
            <div
              className={cn(
                'px-4 py-3 rounded-lg text-sm flex items-center gap-2',
                status.type === 'ok'
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20',
              )}
            >
              <Wand2 className="w-4 h-4" />
              {status.msg}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">已导入 Token 源</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                共 {sources.length} 个源 · {tokens.length} 个 Token
              </p>
            </div>
          </div>
          {sources.length === 0 ? (
            <div className="text-center py-12 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800">
              <UploadCloud className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                暂无导入源，粘贴 JSON 开始
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sources.map((s) => (
                <SourceCard key={s.id} source={s} onRemove={() => removeSource(s.id)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  desc,
}: {
  eyebrow?: string;
  title: string;
  desc?: string;
}) {
  return (
    <div>
      {eyebrow && (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold uppercase tracking-wider mb-3">
          {eyebrow}
        </div>
      )}
      <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h2>
      {desc && <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-2xl">{desc}</p>}
    </div>
  );
}
