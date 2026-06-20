import type { FieldMapping, NamingStyle, TokenType } from '@/types';
import { getNamingStyleOptions } from '@/mapping';
import { cn, generateId } from '@/lib/utils';
import { GripVertical, Trash2 } from 'lucide-react';

interface MappingRowProps {
  mapping: FieldMapping;
  onChange: (patch: Partial<FieldMapping>) => void;
  onRemove?: () => void;
  showHeader?: boolean;
}

const TOKEN_TYPE_OPTIONS: { value: TokenType | 'all'; label: string }[] = [
  { value: 'all', label: '全部类型' },
  { value: 'color', label: '颜色 Color' },
  { value: 'spacing', label: '间距 Spacing' },
  { value: 'typography', label: '字体 Typography' },
  { value: 'radius', label: '圆角 Radius' },
  { value: 'shadow', label: '阴影 Shadow' },
  { value: 'opacity', label: '透明度 Opacity' },
  { value: 'dimension', label: '尺寸 Dimension' },
  { value: 'other', label: '其他' },
];

export function MappingRow({ mapping, onChange, onRemove }: MappingRowProps) {
  const namingOptions = getNamingStyleOptions();

  return (
    <div
      className={cn(
        'group grid grid-cols-[auto_140px_1.2fr_1.2fr_180px_140px_auto] gap-3 items-center',
        'px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800',
        'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors',
      )}
    >
      <div className="text-slate-300 dark:text-slate-600 cursor-grab active:cursor-grabbing">
        <GripVertical className="w-4 h-4" />
      </div>

      <select
        value={mapping.tokenType}
        onChange={(e) => onChange({ tokenType: e.target.value as TokenType | 'all' })}
        className="text-sm px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
      >
        {TOKEN_TYPE_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      <PatternInput
        value={mapping.sourcePattern}
        placeholder="源模式，如 color.*"
        onChange={(v) => onChange({ sourcePattern: v })}
      />
      <PatternInput
        value={mapping.targetPattern}
        placeholder="目标模式，如 *"
        onChange={(v) => onChange({ targetPattern: v })}
      />

      <select
        value={mapping.namingStyle}
        onChange={(e) => onChange({ namingStyle: e.target.value as NamingStyle })}
        className="text-sm px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
      >
        {namingOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}  <span className="opacity-60">({o.example})</span>
          </option>
        ))}
      </select>

      <div className="flex items-center gap-2">
        <label className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
          <input
            type="checkbox"
            checked={mapping.enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
            className="w-4 h-4 rounded accent-indigo-500"
          />
          启用
        </label>
      </div>

      {onRemove && (
        <button
          onClick={onRemove}
          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

function PatternInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="font-mono text-sm px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 placeholder:text-slate-400"
    />
  );
}

export function newMapping(patch?: Partial<FieldMapping>): FieldMapping {
  return {
    id: generateId(),
    tokenType: 'all',
    sourcePattern: '*',
    targetPattern: '*',
    namingStyle: 'kebab-case',
    prefix: '',
    suffix: '',
    enabled: true,
    ...patch,
  };
}
