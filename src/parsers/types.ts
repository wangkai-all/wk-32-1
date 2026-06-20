import type { DesignToken, TokenSource, TokenSourceFormat } from '@/types';

export interface ParserResult {
  tokens: DesignToken[];
  source: Omit<TokenSource, 'id' | 'importedAt' | 'tokenCount'>;
  warnings: string[];
}

export interface TokenParser {
  format: TokenSourceFormat;
  name: string;
  validate(input: unknown): boolean;
  parse(input: unknown, sourceId: string): ParserResult;
}

export interface FigmaTokenNode {
  value?: string | number | FigmaTokenNode;
  type?: string;
  description?: string;
  [key: string]: unknown;
}

export interface StyleDictionaryToken {
  value: string | number;
  type?: string;
  comment?: string;
  [key: string]: unknown;
}

export interface TailwindConfigShape {
  theme?: {
    extend?: Record<string, unknown>;
    colors?: unknown;
    spacing?: unknown;
    fontSize?: unknown;
    fontFamily?: unknown;
    borderRadius?: unknown;
    boxShadow?: unknown;
    opacity?: unknown;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}
