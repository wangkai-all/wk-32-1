import type { DesignToken } from '@/types';
import { generateId, inferTokenType } from '@/lib/utils';
import type { ParserResult, TailwindConfigShape, TokenParser } from './types';

const CATEGORY_MAP: Record<string, string> = {
  colors: 'color',
  spacing: 'spacing',
  fontSize: 'fontSize',
  fontFamily: 'typography',
  fontWeight: 'fontWeight',
  lineHeight: 'lineHeight',
  letterSpacing: 'letterSpacing',
  borderRadius: 'radius',
  boxShadow: 'shadow',
  opacity: 'opacity',
  borderWidth: 'border',
  screens: 'dimension',
  width: 'dimension',
  height: 'dimension',
  minWidth: 'dimension',
  maxWidth: 'dimension',
  zIndex: 'other',
  transition: 'other',
};

function walkCategory(
  category: string,
  value: unknown,
  sourceId: string,
  tokens: DesignToken[],
  warnings: string[],
) {
  if (!value || typeof value !== 'object') return;
  const entries = value as Record<string, unknown>;
  for (const key of Object.keys(entries)) {
    if (typeof entries[key] === 'function') continue;
    const entryPath = [category, key];
    const entryValue = entries[key];

    if (entryValue && typeof entryValue === 'object' && !Array.isArray(entryValue)) {
      const nested = entryValue as Record<string, unknown>;
      for (const subKey of Object.keys(nested)) {
        const v = nested[subKey];
        if (typeof v === 'string' || typeof v === 'number') {
          const name = [category, key, subKey].join('.');
          const raw = String(v);
          const prefixType = CATEGORY_MAP[category];
          tokens.push({
            id: generateId(),
            name,
            path: [category, key, subKey],
            type: (prefixType ?? inferTokenType(name, [category, key, subKey])) as DesignToken['type'],
            value: v,
            rawValue: raw,
            sourceId,
          });
        }
      }
      continue;
    }

    if (typeof entryValue === 'string' || typeof entryValue === 'number' || Array.isArray(entryValue)) {
      const name = entryPath.join('.');
      const raw = Array.isArray(entryValue) ? JSON.stringify(entryValue) : String(entryValue);
      const prefixType = CATEGORY_MAP[category];
      tokens.push({
        id: generateId(),
        name,
        path: entryPath,
        type: (prefixType ?? inferTokenType(name, entryPath)) as DesignToken['type'],
        value: Array.isArray(entryValue) ? entryValue.join(', ') : (entryValue as string | number),
        rawValue: raw,
        sourceId,
      });
    } else {
      warnings.push(`Unsupported tailwind entry: ${name}`);
    }
  }
}

export const tailwindParser: TokenParser = {
  format: 'tailwind',
  name: 'Tailwind Config',
  validate(input) {
    if (!input || typeof input !== 'object') return false;
    const cfg = input as TailwindConfigShape;
    return !!(cfg.theme || typeof input === 'object');
  },
  parse(input, sourceId) {
    const tokens: DesignToken[] = [];
    const warnings: string[] = [];
    const cfg = input as TailwindConfigShape;
    const theme = (cfg.theme as Record<string, unknown>) ?? {};
    const extend = (theme.extend as Record<string, unknown>) ?? {};

    const merged: Record<string, unknown> = {};
    for (const key of Object.keys(theme)) {
      if (key === 'extend') continue;
      merged[key] = theme[key];
    }
    for (const key of Object.keys(extend)) {
      merged[key] = extend[key];
    }

    for (const category of Object.keys(merged)) {
      walkCategory(category, merged[category], sourceId, tokens, warnings);
    }

    return {
      tokens,
      source: { format: 'tailwind', name: 'Tailwind Config Import' },
      warnings,
    };
  },
};
