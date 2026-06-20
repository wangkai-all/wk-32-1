import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { NamingStyle, TokenType } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function parseColor(input: string): { r: number; g: number; b: number } | null {
  if (input.startsWith('#')) return hexToRgb(input);
  const rgbMatch = input.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (rgbMatch) {
    return { r: +rgbMatch[1], g: +rgbMatch[2], b: +rgbMatch[3] };
  }
  return null;
}

function relativeLuminance(r: number, g: number, b: number): number {
  const srgb = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function getContrastRatio(colorA: string, colorB: string): number {
  const rgbA = parseColor(colorA);
  const rgbB = parseColor(colorB);
  if (!rgbA || !rgbB) return 1;
  const l1 = relativeLuminance(rgbA.r, rgbA.g, rgbA.b);
  const l2 = relativeLuminance(rgbB.r, rgbB.g, rgbB.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export type ContrastLevel = 'fail' | 'AA-large' | 'AA' | 'AAA';

export function getContrastLevel(ratio: number): ContrastLevel {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA-large';
  return 'fail';
}

export function toKebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .replace(/\.+/g, '-')
    .toLowerCase();
}

export function toCamelCase(str: string): string {
  const kebab = toKebabCase(str);
  return kebab.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

export function toPascalCase(str: string): string {
  const camel = toCamelCase(str);
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}

export function toSnakeCase(str: string): string {
  return toKebabCase(str).replace(/-/g, '_');
}

export function toMacroCase(str: string): string {
  return toSnakeCase(str).toUpperCase();
}

export function transformName(name: string, style: NamingStyle): string {
  switch (style) {
    case 'kebab-case':
      return toKebabCase(name);
    case 'camelCase':
      return toCamelCase(name);
    case 'PascalCase':
      return toPascalCase(name);
    case 'snake_case':
      return toSnakeCase(name);
    case 'MACRO_CASE':
      return toMacroCase(name);
  }
}

const TYPE_HINTS: Record<string, TokenType> = {
  color: 'color',
  colour: 'color',
  spacing: 'spacing',
  space: 'spacing',
  gap: 'spacing',
  padding: 'spacing',
  margin: 'spacing',
  typography: 'typography',
  font: 'typography',
  type: 'typography',
  shadow: 'shadow',
  radius: 'radius',
  border: 'border',
  opacity: 'opacity',
  'font-size': 'fontSize',
  fontSize: 'fontSize',
  'font-weight': 'fontWeight',
  fontWeight: 'fontWeight',
  'line-height': 'lineHeight',
  lineHeight: 'lineHeight',
  'letter-spacing': 'letterSpacing',
  letterSpacing: 'letterSpacing',
  dimension: 'dimension',
  size: 'dimension',
  width: 'dimension',
  height: 'dimension',
};

export function inferTokenType(name: string, path: string[]): TokenType {
  const combined = [...path, name].join('.').toLowerCase();
  for (const key of Object.keys(TYPE_HINTS)) {
    if (combined.includes(key)) return TYPE_HINTS[key];
  }
  return 'other';
}

export function formatTimestamp(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
