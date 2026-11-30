export interface DrawEntry {
  id: string;
  ticketCode: string;
  tier: string;
  prizeName: string;
  status: string;
}

export interface PrizeNameGroup {
  prizeName: string;
  entries: DrawEntry[];
}

export interface TierSection {
  tier: string;
  totalCount: number;
  isBulkGrid: boolean;
  entries: DrawEntry[];
  prizeGroups: PrizeNameGroup[];
}

export interface LookupResult {
  query: string;
  matched: boolean;
  entries: DrawEntry[];
  searchedAt: number;
}

export type DataSourceMode = 'sheet' | 'sample';
