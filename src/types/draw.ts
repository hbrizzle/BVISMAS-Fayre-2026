export type Language = 'vi' | 'en';

export interface DrawEntry {
  id: string;
  ticketCode: string;
  tier: string;
  prizeName: string;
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
  /** Tên hạng giải hiển thị theo ngôn ngữ hiện tại (ưu tiên Cột D khi chọn EN) */
  displayTier: string;
  totalCount: number;
  isBulkGrid: boolean;
  entries: DrawEntry[];
  prizeGroups: PrizeNameGroup[];
}

export type LookupMode = 'codes' | 'range';

export type LookupValidationError =
  | 'empty'
  | 'range_incomplete'
  | 'range_invalid'
  | 'limit_exceeded';

export interface LookupParseResult {
  codes: string[];
  error?: LookupValidationError;
}

export interface LookupResult {
  mode: LookupMode;
  query: string;
  checkedCodes: string[];
  totalChecked: number;
  matched: boolean;
  entries: DrawEntry[];
  searchedAt: number;
  rangeFrom?: string;
  rangeTo?: string;
}

export type DataSourceMode = 'sheet' | 'sample';
