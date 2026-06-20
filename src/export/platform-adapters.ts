import type { DesignToken, ExportAdapter, ExportResult, FieldMapping } from '@/types';
import { runMappingEngine } from '@/mapping';

export const cssAdapter: ExportAdapter = {
  id: 'css-variables',
  platform: 'css',
  name: 'CSS Variables',
  description: '导出为 CSS Custom Properties (.css)',
  fileExtension: '.css',
  enabled: true,
  icon: 'fileCode',
  generate(tokens: DesignToken[], mappings: FieldMapping[]): ExportResult {
    const { tokens: mapped } = runMappingEngine(tokens, mappings, 'css', 'kebab-case');
    const lines = [':root {'];
    for (const t of mapped) {
      const desc = t.original.description ? ` /* ${t.original.description} */` : '';
      lines.push(`  --${t.mappedName}: ${t.mappedValue};${desc}`);
    }
    lines.push('}');
    return {
      filename: 'tokens.css',
      content: lines.join('\n'),
      language: 'css',
      platform: 'css',
    };
  },
};

export const iosAdapter: ExportAdapter = {
  id: 'ios-swift',
  platform: 'ios',
  name: 'iOS (Swift)',
  description: '导出为 iOS Swift 静态常量 (.swift)',
  fileExtension: '.swift',
  enabled: true,
  icon: 'smartphone',
  generate(tokens: DesignToken[], mappings: FieldMapping[]): ExportResult {
    const { tokens: mapped } = runMappingEngine(tokens, mappings, 'ios', 'camelCase');
    const lines: string[] = [
      'import UIKit',
      '',
      'public enum DesignTokens {',
    ];
    for (const t of mapped) {
      const name = t.mappedName;
      if (t.original.type === 'color') {
        const v = t.mappedValue.startsWith('#') ? hexToUIColor(t.mappedValue) : `"${t.mappedValue}"`;
        lines.push(`  public static let ${name}: UIColor = ${v}`);
      } else if (t.original.type === 'spacing' || t.original.type === 'dimension' || t.original.type === 'radius') {
        lines.push(`  public static let ${name}: CGFloat = ${t.mappedValue}`);
      } else {
        lines.push(`  public static let ${name} = "${t.mappedValue}"`);
      }
    }
    lines.push('}');
    return {
      filename: 'DesignTokens.swift',
      content: lines.join('\n'),
      language: 'swift',
      platform: 'ios',
    };
  },
};

function hexToUIColor(hex: string): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return `UIColor(red: 0, green: 0, blue: 0, alpha: 1)`;
  }
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return `UIColor(red: ${r.toFixed(4)}, green: ${g.toFixed(4)}, blue: ${b.toFixed(4)}, alpha: 1)`;
}

export const androidAdapter: ExportAdapter = {
  id: 'android-xml',
  platform: 'android',
  name: 'Android (XML)',
  description: '导出为 Android 资源 XML (.xml)',
  fileExtension: '.xml',
  enabled: true,
  icon: 'smartphone',
  generate(tokens: DesignToken[], mappings: FieldMapping[]): ExportResult {
    const { tokens: mapped } = runMappingEngine(tokens, mappings, 'android', 'snake_case');
    const lines: string[] = ['<?xml version="1.0" encoding="utf-8"?>', '<resources>'];
    for (const t of mapped) {
      if (t.original.type === 'color') {
        lines.push(`    <color name="${t.mappedName}">${t.mappedValue}</color>`);
      } else if (t.original.type === 'spacing' || t.original.type === 'dimension' || t.original.type === 'radius') {
        const val = /\d$/.test(t.mappedValue) ? `${t.mappedValue}dp` : t.mappedValue;
        lines.push(`    <dimen name="${t.mappedName}">${val}</dimen>`);
      } else if (t.original.type === 'opacity') {
        lines.push(`    <item name="${t.mappedName}" format="float" type="dimen">${t.mappedValue}</item>`);
      } else {
        lines.push(`    <string name="${t.mappedName}">${t.mappedValue}</string>`);
      }
    }
    lines.push('</resources>');
    return {
      filename: 'tokens.xml',
      content: lines.join('\n'),
      language: 'xml',
      platform: 'android',
    };
  },
};

export const composeAdapter: ExportAdapter = {
  id: 'jetpack-compose',
  platform: 'compose',
  name: 'Jetpack Compose',
  description: '导出为 Jetpack Compose Kotlin 对象 (.kt)',
  fileExtension: '.kt',
  enabled: true,
  icon: 'monitor',
  generate(tokens: DesignToken[], mappings: FieldMapping[]): ExportResult {
    const { tokens: mapped } = runMappingEngine(tokens, mappings, 'compose', 'camelCase');
    const lines: string[] = [
      'package com.design.tokens',
      '',
      'import androidx.compose.ui.graphics.Color',
      'import androidx.compose.ui.unit.dp',
      'import androidx.compose.ui.unit.sp',
      '',
      'object DesignTokens {',
    ];
    for (const t of mapped) {
      if (t.original.type === 'color') {
        lines.push(`    val ${t.mappedName} = Color(0xFF${t.mappedValue.replace('#', '').toUpperCase()})`);
      } else if (t.original.type === 'spacing' || t.original.type === 'dimension' || t.original.type === 'radius') {
        lines.push(`    val ${t.mappedName} = ${t.mappedValue.replace('px', '')}.dp`);
      } else if (t.original.type === 'fontSize') {
        lines.push(`    val ${t.mappedName} = ${t.mappedValue.replace('px', '').replace('sp', '')}.sp`);
      } else if (t.original.type === 'opacity') {
        lines.push(`    val ${t.mappedName} = ${t.mappedValue}f`);
      } else {
        lines.push(`    const val ${t.mappedName} = "${t.mappedValue}"`);
      }
    }
    lines.push('}');
    return {
      filename: 'DesignTokens.kt',
      content: lines.join('\n'),
      language: 'kotlin',
      platform: 'compose',
    };
  },
};
