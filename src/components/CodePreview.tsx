import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface CodePreviewProps {
  filename: string;
  content: string;
  language: string;
}

const TOKEN_COLORS: Record<string, Record<string, string>> = {
  css: {
    var: 'text-pink-400',
    prop: 'text-indigo-400',
    value: 'text-emerald-400',
    comment: 'text-slate-500',
  },
  swift: {
    keyword: 'text-fuchsia-400',
    type: 'text-sky-400',
    string: 'text-emerald-400',
    number: 'text-amber-400',
  },
  xml: {
    tag: 'text-sky-400',
    attr: 'text-orange-400',
    string: 'text-emerald-400',
  },
  kotlin: {
    keyword: 'text-fuchsia-400',
    type: 'text-sky-400',
    string: 'text-emerald-400',
    number: 'text-amber-400',
  },
};

export function CodePreview({ filename, content, language }: CodePreviewProps) {
  const [copied, setCopied] = useState(false);
  const theme = TOKEN_COLORS[language] ?? TOKEN_COLORS.css;

  const lines = useMemo(() => content.split('\n'), [content]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* empty */
    }
  };

  return (
    <div
      className={cn(
        'rounded-xl border border-slate-800 overflow-hidden',
        'bg-slate-950 text-slate-100 shadow-xl',
      )}
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-xs text-slate-400 font-mono">{filename}</span>
          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/5 text-slate-400">
            {language}
          </span>
        </div>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? '已复制' : '复制'}
        </button>
      </div>
      <div className="overflow-auto max-h-[480px]">
        <pre className="p-4 font-mono text-[12.5px] leading-relaxed">
          {lines.map((line, i) => (
            <div key={i} className="flex">
              <span className="w-10 shrink-0 select-none text-right pr-4 text-slate-600">{i + 1}</span>
              <code className="flex-1 whitespace-pre">
                <HighlightedLine line={line} language={language} theme={theme} />
              </code>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}

function HighlightedLine({
  line,
  language,
  theme,
}: {
  line: string;
  language: string;
  theme: Record<string, string>;
}) {
  if (language === 'css') {
    const commentMatch = line.match(/^(\s*)(\/\*.*\*\/)?(.*)$/);
    const comment = commentMatch?.[2];
    const rest = commentMatch?.[3] ?? line;
    const propMatch = rest.match(/^(\s*)(--[\w-]+)(\s*:\s*)([^;]+)(;?)(.*)$/);
    if (propMatch) {
      return (
        <>
          <span>{propMatch[1]}</span>
          <span className={theme.var}>{propMatch[2]}</span>
          <span className="text-slate-400">{propMatch[3]}</span>
          <span className={theme.value}>{propMatch[4]}</span>
          <span className="text-slate-400">{propMatch[5]}</span>
          <span className={theme.comment}>{propMatch[6]}</span>
          {comment && <span className={theme.comment}> {comment}</span>}
        </>
      );
    }
    if (comment) {
      return (
        <>
          <span>{commentMatch?.[1]}</span>
          <span className={theme.comment}>{comment}</span>
        </>
      );
    }
    return <span className="text-slate-200">{line}</span>;
  }
  if (language === 'swift' || language === 'kotlin') {
    const parts = line.split(/("[^"]*"|\d+\.?\d*f?|\b(?:public|static|val|var|let|import|object|enum|class|package|Color|UIColor|CGFloat|dp|sp)\b)/g);
    return (
      <>
        {parts.map((p, i) => {
          if (!p) return null;
          if (p.startsWith('"')) return <span key={i} className={theme.string}>{p}</span>;
          if (/\d+\.?\d*f?/.test(p) && !/[a-zA-Z]/.test(p)) return <span key={i} className={theme.number}>{p}</span>;
          if (/\b(public|static|val|var|let|import|object|enum|class|package)\b/.test(p)) return <span key={i} className={theme.keyword}>{p}</span>;
          if (/\b(Color|UIColor|CGFloat|dp|sp)\b/.test(p)) return <span key={i} className={theme.type}>{p}</span>;
          return <span key={i}>{p}</span>;
        })}
      </>
    );
  }
  if (language === 'xml') {
    return <span className="text-slate-200">{line}</span>;
  }
  return <span className="text-slate-200">{line}</span>;
}
