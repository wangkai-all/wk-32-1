import { useState } from 'react';
import { cn } from '@/lib/utils';
import { AlertTriangle, Check, FileJson, UploadCloud } from 'lucide-react';

interface JsonEditorProps {
  value: string;
  onChange: (v: string) => void;
  format: 'figma' | 'style-dictionary' | 'tailwind';
}

export function JsonEditor({ value, onChange, format }: JsonEditorProps) {
  const [focused, setFocused] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = (v: string) => {
    if (!v.trim()) {
      setError(null);
      return;
    }
    try {
      JSON.parse(v);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result ?? '');
      onChange(text);
      validate(text);
    };
    reader.readAsText(file);
  };

  return (
    <div
      className={cn(
        'relative rounded-xl border transition-all duration-300 overflow-hidden',
        dragOver
          ? 'border-indigo-500 bg-indigo-500/5 ring-2 ring-indigo-500/30'
          : focused
            ? 'border-indigo-500/60 ring-2 ring-indigo-500/10'
            : 'border-slate-200 dark:border-slate-800',
        'bg-slate-950 text-slate-100',
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-slate-900">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <FileJson className="w-3.5 h-3.5" />
          <span className="uppercase tracking-wider font-semibold">{format}.json</span>
        </div>
        {!error && value.trim() ? (
          <div className="flex items-center gap-1 text-xs text-emerald-400">
            <Check className="w-3 h-3" />
            Valid JSON
          </div>
        ) : null}
        {error ? (
          <div className="flex items-center gap-1 text-xs text-rose-400">
            <AlertTriangle className="w-3 h-3" />
            语法错误
          </div>
        ) : null}
      </div>

      {!value && (
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center py-24 text-slate-500">
          <UploadCloud className="w-10 h-10 mb-2 opacity-50" />
          <div className="text-sm">粘贴 JSON 或拖拽文件到此处</div>
          <div className="text-xs text-slate-600 mt-1">支持 Figma Tokens / Style Dictionary / Tailwind Config</div>
        </div>
      )}

      <textarea
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          validate(e.target.value);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        spellCheck={false}
        className={cn(
          'relative w-full min-h-[360px] p-4 font-mono text-[12.5px] leading-relaxed',
          'bg-transparent outline-none resize-y placeholder:text-slate-600',
        )}
        placeholder='{ "color": { "primary": { "500": "#4F46E5" } } }'
      />

      {error && (
        <div className="px-4 py-2.5 bg-rose-500/10 border-t border-rose-500/20 text-xs text-rose-400 font-mono truncate">
          {error}
        </div>
      )}
    </div>
  );
}
