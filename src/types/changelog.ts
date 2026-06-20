export type ChangelogAction = 'add' | 'update' | 'delete';

export interface ChangelogEntry {
  id: string;
  tokenId: string;
  tokenName: string;
  action: ChangelogAction;
  oldValue?: string;
  newValue?: string;
  timestamp: number;
  source?: string;
}
