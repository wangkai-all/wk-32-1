import { create } from 'zustand';
import type {
  ChangelogEntry,
  DesignToken,
  FieldMapping,
  TokenConflict,
  TokenSource,
} from '@/types';
import { createDefaultMappings } from '@/mapping';
import { detectConflicts, resolveConflicts } from '@/merger';
import { generateChangelog } from '@/export';
import { generateId } from '@/lib/utils';
import { resolveReferences } from '@/resolver/reference-resolver';

interface TokenStore {
  sources: TokenSource[];
  tokens: DesignToken[];
  resolvedTokens: DesignToken[];
  conflicts: TokenConflict[];
  mappings: FieldMapping[];
  changelog: ChangelogEntry[];
  circularPaths: string[][];

  addSource: (source: Omit<TokenSource, 'id' | 'importedAt' | 'tokenCount'>, tokens: DesignToken[]) => void;
  removeSource: (id: string) => void;

  updateMapping: (id: string, patch: Partial<FieldMapping>) => void;
  addMapping: (mapping?: Partial<FieldMapping>) => void;
  removeMapping: (id: string) => void;

  resolveConflict: (id: string, strategy: TokenConflict['strategy'], manualValue?: string) => void;

  runPipeline: () => void;

  reset: () => void;
}

const initialMappings = createDefaultMappings();

export const useTokenStore = create<TokenStore>((set, get) => ({
  sources: [],
  tokens: [],
  resolvedTokens: [],
  conflicts: [],
  mappings: initialMappings,
  changelog: [],
  circularPaths: [],

  addSource(source, tokens) {
    const id = generateId();
    const sourceRecord: TokenSource = {
      id,
      format: source.format,
      name: source.name,
      importedAt: Date.now(),
      tokenCount: tokens.length,
    };
    const tokensWithSource = tokens.map((t) => ({ ...t, sourceId: id }));
    set((state) => {
      const prevTokens = [...state.tokens];
      const nextTokens = [...prevTokens, ...tokensWithSource];
      const nextSources = [...state.sources, sourceRecord];
      const conflicts = detectConflicts({ tokens: nextTokens, sources: nextSources });
      const newEntries = generateChangelog(prevTokens, nextTokens, source.name);
      return {
        sources: nextSources,
        tokens: nextTokens,
        conflicts,
        changelog: [...newEntries, ...state.changelog].slice(0, 500),
      };
    });
    get().runPipeline();
  },

  removeSource(id) {
    set((state) => {
      const nextSources = state.sources.filter((s) => s.id !== id);
      const nextTokens = state.tokens.filter((t) => t.sourceId !== id);
      const conflicts = detectConflicts({ tokens: nextTokens, sources: nextSources });
      return { sources: nextSources, tokens: nextTokens, conflicts };
    });
    get().runPipeline();
  },

  updateMapping(id, patch) {
    set((state) => ({
      mappings: state.mappings.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  },

  addMapping(mapping) {
    set((state) => ({
      mappings: [
        ...state.mappings,
        {
          id: generateId(),
          tokenType: 'all',
          sourcePattern: '*',
          targetPattern: '*',
          namingStyle: 'kebab-case',
          enabled: true,
          ...mapping,
        } as FieldMapping,
      ],
    }));
  },

  removeMapping(id) {
    set((state) => ({ mappings: state.mappings.filter((m) => m.id !== id) }));
  },

  resolveConflict(id, strategy, manualValue) {
    set((state) => ({
      conflicts: state.conflicts.map((c) => {
        if (c.id !== id) return c;
        const values = c.values;
        let resolvedValue = '';
        switch (strategy) {
          case 'use-first':
            resolvedValue = values[0]?.value ?? '';
            break;
          case 'use-last':
          case 'use-newest':
            resolvedValue = values[values.length - 1]?.value ?? '';
            break;
          case 'manual':
            resolvedValue = manualValue ?? c.resolvedValue ?? '';
            break;
        }
        return { ...c, strategy, resolvedValue, resolved: resolvedValue.length > 0 };
      }),
    }));
    get().runPipeline();
  },

  runPipeline() {
    const { tokens, conflicts } = get();
    const merged = resolveConflicts(tokens, conflicts);
    const { tokens: resolved, circular } = resolveReferences(merged);
    set({
      resolvedTokens: resolved,
      circularPaths: circular.map((c) => c.path),
    });
  },

  reset() {
    set({
      sources: [],
      tokens: [],
      resolvedTokens: [],
      conflicts: [],
      mappings: createDefaultMappings(),
      changelog: [],
      circularPaths: [],
    });
  },
}));
