import type { NamingStyle } from '@/types';
import { transformName } from '@/lib/utils';

export function applyNaming(input: string, style: NamingStyle, prefix = '', suffix = ''): string {
  const base = transformName(input, style);
  return `${prefix}${base}${suffix}`;
}

export function getNamingStyleOptions(): { value: NamingStyle; label: string; example: string }[] {
  const sample = 'color-primary-500';
  return [
    { value: 'kebab-case', label: 'kebab-case', example: transformName(sample, 'kebab-case') },
    { value: 'camelCase', label: 'camelCase', example: transformName(sample, 'camelCase') },
    { value: 'PascalCase', label: 'PascalCase', example: transformName(sample, 'PascalCase') },
    { value: 'snake_case', label: 'snake_case', example: transformName(sample, 'snake_case') },
    { value: 'MACRO_CASE', label: 'MACRO_CASE', example: transformName(sample, 'MACRO_CASE') },
  ];
}
