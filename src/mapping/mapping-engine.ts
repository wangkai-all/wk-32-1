import type { DesignToken, FieldMapping, MappingResult, MappedToken, NamingStyle, Platform } from '@/types';
import { applyFieldMapping, mapTokenValue } from './field-mapper';
import { applyNaming } from './naming-transformer';
import { generateId } from '@/lib/utils';

export function runMappingEngine(
  tokens: DesignToken[],
  mappings: FieldMapping[],
  platform: Platform,
  defaultNaming: NamingStyle = 'kebab-case',
): MappingResult {
  const warnings: string[] = [];
  const activeMappings = mappings.filter((m) => m.enabled);

  const mappedTokens: MappedToken[] = tokens.map((token) => {
    let mappedName = token.name;
    let applied = false;
    for (const rule of activeMappings) {
      if (rule.tokenType !== 'all' && rule.tokenType !== token.type) continue;
      mappedName = applyFieldMapping(token, rule);
      applied = true;
      break;
    }
    if (!applied) {
      mappedName = applyNaming(token.name, defaultNaming);
    }
    return {
      original: token,
      mappedName,
      mappedValue: mapTokenValue(token, platform),
      platform,
    };
  });

  const seen = new Set<string>();
  for (const t of mappedTokens) {
    if (seen.has(t.mappedName)) {
      warnings.push(`Duplicate mapped name: ${t.mappedName}`);
    }
    seen.add(t.mappedName);
  }

  return { tokens: mappedTokens, warnings };
}

export function createDefaultMappings(): FieldMapping[] {
  return [
    {
      id: generateId(),
      tokenType: 'color',
      sourcePattern: '*',
      targetPattern: '*',
      namingStyle: 'kebab-case',
      prefix: '',
      suffix: '',
      enabled: true,
    },
    {
      id: generateId(),
      tokenType: 'spacing',
      sourcePattern: '*',
      targetPattern: '*',
      namingStyle: 'kebab-case',
      prefix: 'spacing-',
      suffix: '',
      enabled: true,
    },
    {
      id: generateId(),
      tokenType: 'typography',
      sourcePattern: '*',
      targetPattern: '*',
      namingStyle: 'kebab-case',
      prefix: 'font-',
      suffix: '',
      enabled: true,
    },
    {
      id: generateId(),
      tokenType: 'radius',
      sourcePattern: '*',
      targetPattern: '*',
      namingStyle: 'kebab-case',
      prefix: 'radius-',
      suffix: '',
      enabled: true,
    },
    {
      id: generateId(),
      tokenType: 'shadow',
      sourcePattern: '*',
      targetPattern: '*',
      namingStyle: 'kebab-case',
      prefix: 'shadow-',
      suffix: '',
      enabled: true,
    },
  ];
}
