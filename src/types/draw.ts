export type Language = 'vi' | 'en';

export interface DrawEntry {
  id: string;
  ticketCode: string;
  tier: string;
  prizeName: string;
  status: string;
  tierEn?: string;
  prizeNameEn?: string;
}

export interface PrizeNameGroup {
  prizeName: string;
  entries: DrawEntry[];
}

export interface TierSection {
  /** Khóa hạng giải gốc (Cột B) để giữ bộ lọc ổn định khi đổi ngôn ngữ */
  tier: string;
  /** Tên hạng giải hiển thị theo ngôn ngữ hiện tại (ưu tiên Cột E khi chọn EN) */
  displayTier: string;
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
