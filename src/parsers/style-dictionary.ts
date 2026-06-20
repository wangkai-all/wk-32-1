import type { DesignToken } from '@/types';
import { generateId, inferTokenType } from '@/lib/utils';
import type { ParserResult, StyleDictionaryToken, TokenParser } from './types';

function isLeaf(node: Record<string, unknown>): boolean {
  return 'value' in node && typeof node.value !== 'object';
}

function walk(
  node: Record<string, unknown>,
  path: string[],
  sourceId: string,
  tokens: DesignToken[],
  warnings: string[],
) {
  if (isLeaf(node)) {
    const name = path.join('.');
    const rawValue = String((node as StyleDictionaryToken).value);
    const explicitType = (node.type as string)?.toLowerCase();
    const type = explicitType
      ? (explicitType as DesignToken['type'])
      : inferTokenType(path[path.length - 1] ?? name, path);
    tokens.push({
      id: generateId(),
      name,
      path: [...path],
      type,
      value: (node as StyleDictionaryToken).value as string | number,
      rawValue,
      description: (node as StyleDictionaryToken).comment,
      sourceId,
    });
    return;
  }
  for (const key of Object.keys(node)) {
    if (['value', 'type', 'comment', 'attributes'].includes(key)) continue;
    const child = node[key];
    if (child && typeof child === 'object') {
      walk(child as Record<string, unknown>, [...path, key], sourceId, tokens, warnings);
    } else if (key !== 'value') {
      warnings.push(`Skipping scalar at path: ${[...path, key].join('.')}`);
    }
  }
}

export const styleDictionaryParser: TokenParser = {
  format: 'style-dictionary',
  name: 'Style Dictionary',
  validate(input) {
    return !!input && typeof input === 'object';
  },
  parse(input, sourceId) {
    const tokens: DesignToken[] = [];
    const warnings: string[] = [];
    const root = input as Record<string, unknown>;
    for (const key of Object.keys(root)) {
      const child = root[key];
      if (child && typeof child === 'object') {
        walk(child as Record<string, unknown>, [key], sourceId, tokens, warnings);
      }
    }
    return {
      tokens,
      source: { format: 'style-dictionary', name: 'Style Dictionary Import' },
      warnings,
    };
  },
};
