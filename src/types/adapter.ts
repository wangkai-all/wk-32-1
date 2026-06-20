import type { DesignToken } from './token';
import type { FieldMapping } from './mapping';

export type Platform = 'css' | 'ios' | 'android' | 'compose' | string;

export interface ExportResult {
  filename: string;
  content: string;
  language: string;
  platform: Platform;
}

export interface ExportAdapter {
  id: string;
  platform: Platform;
  name: string;
  description: string;
  fileExtension: string;
  enabled: boolean;
  icon?: string;
  generate(tokens: DesignToken[], mappings: FieldMapping[]): ExportResult;
}

export interface AdapterRegistration {
  adapter: ExportAdapter;
  registeredAt: number;
}
