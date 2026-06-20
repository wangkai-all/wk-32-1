import type { ChangelogEntry, DesignToken } from '@/types';
import { generateId } from '@/lib/utils';

export function generateChangelog(
  previousTokens: DesignToken[],
  currentTokens: DesignToken[],
  source?: string,
): ChangelogEntry[] {
  const prevMap = new Map(previousTokens.map((t) => [t.name, t]));
  const currMap = new Map(currentTokens.map((t) => [t.name, t]));
  const entries: ChangelogEntry[] = [];
  const ts = Date.now();

  for (const t of currentTokens) {
    const prev = prevMap.get(t.name);
    if (!prev) {
      entries.push({
        id: generateId(),
        tokenId: t.id,
        tokenName: t.name,
        action: 'add',
        newValue: String(t.value),
        timestamp: ts,
        source,
      });
    } else if (String(prev.value) !== String(t.value)) {
      entries.push({
        id: generateId(),
        tokenId: t.id,
        tokenName: t.name,
        action: 'update',
        oldValue: String(prev.value),
        newValue: String(t.value),
        timestamp: ts,
        source,
      });
    }
  }

  for (const t of previousTokens) {
    if (!currMap.has(t.name)) {
      entries.push({
        id: generateId(),
        tokenId: t.id,
        tokenName: t.name,
        action: 'delete',
        oldValue: String(t.value),
        timestamp: ts,
        source,
      });
    }
  }

  return entries.sort((a, b) => b.timestamp - a.timestamp);
}

export function formatChangelogMarkdown(entries: ChangelogEntry[]): string {
  if (entries.length === 0) return '# Changelog\n\nNo changes.\n';
  const groups = new Map<string, ChangelogEntry[]>();
  for (const e of entries) {
    const d = new Date(e.timestamp).toISOString().slice(0, 10);
    const arr = groups.get(d) ?? [];
    arr.push(e);
    groups.set(d, arr);
  }
  const lines: string[] = ['# Changelog', ''];
  for (const [date, list] of groups.entries()) {
    lines.push(`## ${date}`, '');
    for (const e of list) {
      const tag = `**${e.action.toUpperCase()}**`;
      const diff =
        e.action === 'add'
          ? `→ ${e.newValue}`
          : e.action === 'delete'
            ? `${e.oldValue} → (removed)`
            : `${e.oldValue} → ${e.newValue}`;
      lines.push(`- ${tag} \`${e.tokenName}\`: ${diff}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}
