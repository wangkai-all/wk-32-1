import type { CircularReference, DesignToken, TokenReference } from '@/types';

const REF_REGEX = /\{([^}]+)\}/g;

export function extractReferences(rawValue: string): string[] {
  const refs: string[] = [];
  let m: RegExpExecArray | null;
  const re = new RegExp(REF_REGEX.source, REF_REGEX.flags);
  while ((m = re.exec(rawValue)) !== null) {
    refs.push(m[1]);
  }
  return refs;
}

export function buildReferenceGraph(tokens: DesignToken[]): {
  references: TokenReference[];
  tokenByName: Map<string, DesignToken>;
} {
  const tokenByName = new Map<string, DesignToken>();
  for (const t of tokens) tokenByName.set(t.name, t);

  const references: TokenReference[] = [];
  for (const token of tokens) {
    const refs = extractReferences(token.rawValue);
    for (const refName of refs) {
      const target = tokenByName.get(refName);
      if (target) {
        references.push({
          fromTokenId: token.id,
          toTokenId: target.id,
          rawReference: refName,
        });
      }
    }
  }
  return { references, tokenByName };
}

export function resolveReferences(
  tokens: DesignToken[],
): { tokens: DesignToken[]; circular: CircularReference[] } {
  const { tokenByName } = buildReferenceGraph(tokens);
  const circular: CircularReference[] = [];
  const resolved = new Map<string, string>();
  const visiting = new Set<string>();

  function resolveToken(name: string, path: string[]): string {
    if (resolved.has(name)) return resolved.get(name)!;
    const token = tokenByName.get(name);
    if (!token) return `{${name}}`;

    if (visiting.has(name)) {
      circular.push({ path: [...path, name], tokens: [...path, name] });
      return token.rawValue;
    }
    visiting.add(name);

    const raw = token.rawValue;
    let result = raw;
    let m: RegExpExecArray | null;
    const re = new RegExp(REF_REGEX.source, REF_REGEX.flags);
    while ((m = re.exec(raw)) !== null) {
      const innerName = m[1];
      const innerValue = resolveToken(innerName, [...path, name]);
      result = result.replace(m[0], innerValue);
    }

    visiting.delete(name);
    resolved.set(name, result);
    return result;
  }

  const resolvedTokens: DesignToken[] = tokens.map((t) => ({
    ...t,
    value: resolveToken(t.name, []),
  }));

  return { tokens: resolvedTokens, circular };
}

export function findCircularReferences(tokens: DesignToken[]): CircularReference[] {
  return resolveReferences(tokens).circular;
}
