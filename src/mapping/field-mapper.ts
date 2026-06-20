import type { DesignToken, FieldMapping } from '@/types';
import { applyNaming } from './naming-transformer';

export function applyFieldMapping(token: DesignToken, mapping: FieldMapping): string {
  if (mapping.tokenType !== 'all' && mapping.tokenType !== token.type) {
    return token.name;
  }
  const mapped = token.name.replace(
    new RegExp(mapping.sourcePattern.replace(/\*/g, '.*')),
    mapping.targetPattern,
  );
  return applyNaming(mapped, mapping.namingStyle, mapping.prefix, mapping.suffix);
}

export function mapTokenValue(token: DesignToken, platform: string): string {
  const raw = String(token.value);
  switch (platform) {
    case 'css':
      return raw;
    case 'ios':
      if (token.type === 'color' && raw.startsWith('#')) {
        return raw;
      }
      if (token.type === 'spacing' || token.type === 'dimension') {
        return raw.replace(/px$/, '');
      }
      return raw;
    case 'android':
      if (token.type === 'color' && raw.startsWith('#')) {
        return raw;
      }
      if (token.type === 'spacing' || token.type === 'dimension') {
        return raw.replace(/px$/, 'dp');
      }
      return raw;
    case 'compose':
      if (token.type === 'color' && raw.startsWith('#')) {
        return raw;
      }
      return raw;
    default:
      return raw;
  }
}
