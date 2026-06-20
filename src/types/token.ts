export type TokenType =
  | 'color'
  | 'spacing'
  | 'typography'
  | 'shadow'
  | 'radius'
  | 'border'
  | 'opacity'
  | 'fontSize'
  | 'fontWeight'
  | 'lineHeight'
  | 'letterSpacing'
  | 'dimension'
  | 'other';

export interface TokenValueObject {
  [key: string]: string | number | TokenValueObject;
}

export interface DesignToken {
  id: string;
  name: string;
  path: string[];
  type: TokenType;
  value: string | number | TokenValueObject;
  rawValue: string;
  description?: string;
  extensions?: Record<string, unknown>;
  sourceId: string;
}

export interface TokenSource {
  id: string;
  format: TokenSourceFormat;
  name: string;
  importedAt: number;
  tokenCount: number;
}

export type TokenSourceFormat = 'figma' | 'style-dictionary' | 'tailwind';

export interface TokenReference {
  fromTokenId: string;
  toTokenId: string;
  rawReference: string;
}

export interface CircularReference {
  path: string[];
  tokens: string[];
}
