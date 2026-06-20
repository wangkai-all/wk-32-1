import type { DesignToken, TokenConflict, TokenSource } from '@/types';
import { generateId } from '@/lib/utils';

interface DetectionContext {
  tokens: DesignToken[];
  sources: TokenSource[];
}

export function detectConflicts({ tokens, sources }: DetectionContext): TokenConflict[] {
  const byName = new Map<string, DesignToken[]>();
  for (const token of tokens) {
    const existing = byName.get(token.name) ?? [];
    existing.push(token);
    byName.set(token.name, existing);
  }

  const conflicts: TokenConflict[] = [];
  for (const [name, group] of byName.entries()) {
    if (group.length <= 1) continue;
    const uniqueValues = new Set(group.map((t) => String(t.value)));
    if (uniqueValues.size <= 1) continue;

    conflicts.push({
      id: generateId(),
      tokenName: name,
      type: group[0].type,
      values: group.map((t) => ({
        sourceId: t.sourceId,
        sourceName: sources.find((s) => s.id === t.sourceId)?.name ?? t.sourceId,
        value: String(t.value),
      })),
      strategy: 'use-first',
      resolved: false,
    });
  }
  return conflicts;
}
