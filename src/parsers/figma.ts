import type { DesignToken } from '@/types';
import { generateId, inferTokenType } from '@/lib/utils';
import type { FigmaTokenNode, ParserResult, TokenParser } from './types';

function isLeaf(node: FigmaTokenNode): boolean {
  return node.value !== undefined && typeof node.value !== 'object';
}

function walk(
  node: FigmaTokenNode,
  path: string[],
  sourceId: string,
  tokens: DesignToken[],
  warnings: string[],
) {
  if (isLeaf(node)) {
    const name = path.join('.');
    const rawValue = String(node.value);
    const explicitType = (node.type as string)?.toLowerCase();
    const type = explicitType
      ? (explicitType as DesignToken['type'])
      : inferTokenType(path[path.length - 1] ?? name, path);
    tokens.push({
      id: generateId(),
      name,
      path: [...path],
      type,
      value: node.value as string | number,
      rawValue,
      description: node.description,
      sourceId,
    });
    return;
  }
  for (const key of Object.keys(node)) {
    if (['value', 'type', 'description', 'comment', '$extensions', 'extensions'].includes(key)) continue;
    const child = node[key];
    if (child && typeof child === 'object') {
      walk(child as FigmaTokenNode, [...path, key], sourceId, tokens, warnings);
    } else if (key === 'value') {
      walk(node, path, sourceId, tokens, warnings);
    } else {
      warnings.push(`Skipping non-object entry: ${[...path, key].join('.')}`);
    }
  }
}

export const figmaParser: TokenParser = {
  format: 'figma',
  name: 'Figma Tokens',
  validate(input) {
    if (!input || typeof input !== 'object') return false;
    return true;
  },
  parse(input, sourceId) {
    const tokens: DesignToken[] = [];
    const warnings: string[] = [];
    const root = input as FigmaTokenNode;

    const $metadata = (root as { $metadata?: unknown }).$metadata;
    void $metadata;

    for (const key of Object.keys(root)) {
      if (key.startsWith('$')) continue;
      const child = root[key];
      if (child && typeof child === 'object') {
        walk(child as FigmaTokenNode, [key], sourceId, tokens, warnings);
      }
    }

    return {
      tokens,
      source: { format: 'figma', name: 'Figma Tokens Import' },
      warnings,
    };
  },
};
