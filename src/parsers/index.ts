import type { TokenSourceFormat } from '@/types';
import type { TokenParser } from './types';
import { figmaParser } from './figma';
import { styleDictionaryParser } from './style-dictionary';
import { tailwindParser } from './tailwind';

export * from './types';
export * from './figma';
export * from './style-dictionary';
export * from './tailwind';

const PARSERS: Record<TokenSourceFormat, TokenParser> = {
  figma: figmaParser,
  'style-dictionary': styleDictionaryParser,
  tailwind: tailwindParser,
};

export function getParser(format: TokenSourceFormat): TokenParser {
  return PARSERS[format];
}

export function detectFormat(input: unknown): TokenSourceFormat | null {
  if (!input || typeof input !== 'object') return null;
  const rec = input as Record<string, unknown>;
  if (figmaParser.validate(input) && looksLikeFigma(rec)) return 'figma';
  if (tailwindParser.validate(input) && looksLikeTailwind(rec)) return 'tailwind';
  if (styleDictionaryParser.validate(input)) return 'style-dictionary';
  return null;
}

function looksLikeFigma(input: Record<string, unknown>): boolean {
  if ('$metadata' in input) return true;
  for (const key of Object.keys(input)) {
    const v = input[key];
    if (v && typeof v === 'object') {
      const node = v as Record<string, unknown>;
      if ('value' in node || 'type' in node) return true;
    }
  }
  return false;
}

function looksLikeTailwind(input: Record<string, unknown>): boolean {
  return 'theme' in input || 'content' in input || 'plugins' in input;
}
