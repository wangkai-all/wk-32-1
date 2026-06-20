import { useState } from 'react';
import type { DesignToken } from '@/types';
import { ContrastBadge } from './ContrastBadge';
import { getContrastLevel, getContrastRatio, parseColor, cn } from '@/lib/utils';
import { Copy, Check } from 'lucide-react';

interface SwatchGridProps {
  tokens: DesignToken[];
  background?: string;
}

export function SwatchGrid({ tokens, background = '#FFFFFF' }: SwatchGridProps) {
  const colorTokens = tokens.filter((t) => t.type === 'color');
  if (colorTokens.length === 0) {
    return (
      <div className="text-sm text-slate-500 dark:text-slate-400 text-center py-16">
        暂无颜色 Token，请先导入数据
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
      {colorTokens.map((token) => (
        <SwatchCard key={token.id} token={token} background={background} />
      ))}
    </div>
  );
}

interface SwatchCardProps {
  token: DesignToken;
  background: string;
}

function SwatchCard({ token, background }: SwatchCardProps) {
  const [copied, setCopied] = useState(false);
  const value = String(token.value);
  const isColor = parseColor(value) !== null;
  const ratio = getContrastRatio(value, background);
  const level = getContrastLevel(ratio);
  const ratioOnDark = getContrastRatio(value, '#0F172A');
  const levelOnDark = getContrastLevel(ratioOnDark);

  const copyValue = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* empty */
    }
  };

  return (
    <div
      className={cn(
        'group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800',
        'bg-white dark:bg-slate-900 transition-all duration-300',
        'hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5 dark:hover:shadow-black/30',
      )}
    >
      <button
        onClick={copyValue}
        className="relative w-full aspect-square flex items-center justify-center overflow-hidden"
        style={{ backgroundColor: isColor ? value : '#1e293b' }}
      >
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 text-white text-xs font-medium">
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制' : '点击复制'}
          </span>
        </div>
        {!isColor && (
          <span className="text-white text-xs font-mono opacity-80">{value}</span>
        )}
      </button>
      <div className="px-3 py-2.5">
        <div className="text-[11px] font-medium text-slate-900 dark:text-slate-100 truncate" title={token.name}>
          {token.path[token.path.length - 1] ?? token.name}
        </div>
        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate mt-0.5">
          {value}
        </div>
        <div className="flex flex-wrap gap-1 mt-2">
          <ContrastBadge ratio={ratio} level={level} compact />
          <ContrastBadge ratio={ratioOnDark} level={levelOnDark} compact />
        </div>
      </div>
    </div>
  );
}
