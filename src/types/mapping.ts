import type { DesignToken, TokenType } from './token';

export type NamingStyle = 'kebab-case' | 'camelCase' | 'PascalCase' | 'snake_case' | 'MACRO_CASE';

export interface FieldMapping {
  id: string;
  tokenType: TokenType | 'all';
  sourcePattern: string;
  targetPattern: string;
  namingStyle: NamingStyle;
  prefix?: string;
  suffix?: string;
  enabled: boolean;
}

export interface MappedToken {
  original: DesignToken;
  mappedName: string;
  mappedValue: string;
  platform: string;
}

export interface MappingResult {
  tokens: MappedToken[];
  warnings: string[];
}
