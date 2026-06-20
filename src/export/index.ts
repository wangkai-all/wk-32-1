import type { ExportAdapter } from '@/types';
import { cssAdapter, iosAdapter, androidAdapter, composeAdapter } from './platform-adapters';

export * from './platform-adapters';
export * from './changelog-generator';

class AdapterRegistry {
  private adapters = new Map<string, ExportAdapter>();

  constructor() {
    this.register(cssAdapter);
    this.register(iosAdapter);
    this.register(androidAdapter);
    this.register(composeAdapter);
  }

  register(adapter: ExportAdapter): void {
    this.adapters.set(adapter.id, adapter);
  }

  unregister(id: string): boolean {
    return this.adapters.delete(id);
  }

  get(id: string): ExportAdapter | undefined {
    return this.adapters.get(id);
  }

  getAll(): ExportAdapter[] {
    return Array.from(this.adapters.values());
  }

  getEnabled(): ExportAdapter[] {
    return this.getAll().filter((a) => a.enabled);
  }

  setEnabled(id: string, enabled: boolean): void {
    const adapter = this.adapters.get(id);
    if (adapter) {
      adapter.enabled = enabled;
    }
  }
}

export const adapterRegistry = new AdapterRegistry();
