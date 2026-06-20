import type { TokenType } from './token';

export type MergeStrategy = 'use-first' | 'use-last' | 'use-newest' | 'manual';

export interface ConflictValue {
  sourceId: string;
  sourceName: string;
  value: string;
}

export interface TokenConflict {
  id: string;
  tokenName: string;
  type: TokenType;
  values: ConflictValue[];
  resolvedValue?: string;
  strategy: MergeStrategy;
  resolved: boolean;
}
