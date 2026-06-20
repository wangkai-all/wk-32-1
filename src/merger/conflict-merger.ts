import type { DesignToken, MergeStrategy, TokenConflict } from '@/types';

export function applyMergeStrategy(
  conflict: TokenConflict,
  strategy: MergeStrategy,
  manualValue?: string,
): string {
  switch (strategy) {
    case 'use-first':
      return conflict.values[0]?.value ?? '';
    case 'use-last':
      return conflict.values[conflict.values.length - 1]?.value ?? '';
    case 'use-newest':
      return conflict.values[conflict.values.length - 1]?.value ?? '';
    case 'manual':
      return manualValue ?? conflict.resolvedValue ?? conflict.values[0]?.value ?? '';
  }
}

export function resolveConflicts(
  tokens: DesignToken[],
  conflicts: TokenConflict[],
): DesignToken[] {
  const resolvedByName = new Map<string, string>();
  for (const c of conflicts) {
    if (c.resolved && c.resolvedValue) {
      resolvedByName.set(c.tokenName, c.resolvedValue);
    }
  }
  if (resolvedByName.size === 0) return tokens;

  const seen = new Set<string>();
  const result: DesignToken[] = [];
  for (const token of tokens) {
    if (seen.has(token.name)) continue;
    seen.add(token.name);
    if (resolvedByName.has(token.name)) {
      result.push({
        ...token,
        value: resolvedByName.get(token.name)!,
        rawValue: resolvedByName.get(token.name)!,
      });
    } else {
      result.push(token);
    }
  }
  return result;
}
