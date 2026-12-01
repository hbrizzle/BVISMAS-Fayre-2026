import type {
  DrawEntry,
  Language,
  LookupParseResult,
  PrizeNameGroup,
  TierSection,
} from '../types/draw';

export const MAX_LOOKUP_TICKETS = 500;

/**
 * Gắn tham số timestamp ?_t=... hoặc &_t=... để tránh cache trình duyệt/CDN.
 */
export function buildCacheBustedUrl(baseUrl: string, timestamp: number = Date.now()): string {
  const trimmed = baseUrl.trim();
  if (!trimmed) return '';
  const separator = trimmed.includes('?') ? '&' : '?';
  return `${trimmed}${separator}_t=${timestamp}`;
}

/**
 * Chuẩn hóa mã số phiếu để so khớp thông minh:
 * - Bỏ khoảng trắng thừa (đầu/cuối và nhiều khoảng trắng liên tiếp)
 * - Không phân biệt chữ hoa / chữ thường
 * - So khớp số thông minh: "5", "05", "005" đều chuẩn hóa về "5"
 * - Hỗ trợ cả mã có tiền tố chữ: "A05", "a 005", "A-05" -> chuẩn hóa phần số bỏ số 0 đứng đầu
 */
export function normalizeTicketCode(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, '').toUpperCase();
  if (!cleaned) return '';

  // Trường hợp mã thuần số: "005" -> "5", "000" -> "0"
  if (/^\d+$/.test(cleaned)) {
    return cleaned.replace(/^0+(?=\d)/, '');
  }

  // Trường hợp mã có tiền tố + số (ví dụ: "VIP-005" hoặc "A05"): bỏ số 0 thừa ở cụm số cuối
  const prefixNumberMatch = cleaned.match(/^([A-Z-]+?)0*(\d+)$/);
  if (prefixNumberMatch) {
    const [, prefix, numPart] = prefixNumberMatch;
    return `${prefix}${numPart.replace(/^0+(?=\d)/, '')}`;
  }

  return cleaned;
}

/**
 * Kiểm tra hai mã số phiếu có khớp nhau sau khi chuẩn hóa hay không.
 */
export function matchTicketCode(inputCode: string, targetCode: string): boolean {
  const normInput = normalizeTicketCode(inputCode);
  const normTarget = normalizeTicketCode(targetCode);
  if (!normInput || !normTarget) return false;
  return normInput === normTarget;
}

/**
 * Tìm tất cả giải trúng khớp với 1 mã phiếu người dùng nhập.
 */
export function lookupTicket(entries: DrawEntry[], query: string): DrawEntry[] {
  const normQuery = normalizeTicketCode(query);
  if (!normQuery) return [];
  return entries.filter((entry) => normalizeTicketCode(entry.ticketCode) === normQuery);
}

/**
 * Tách một mã vé thành phần tiền tố chữ (nếu có) và phần số ở cuối để hỗ trợ mở rộng dải số.
 * Ví dụ: "0101" -> { prefix: "", digits: "0101", num: 101 }
 *        "VIP005" -> { prefix: "VIP", digits: "005", num: 5 }
 */
function parseRangeEndpoint(raw: string): { prefix: string; digits: string; num: number } | null {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return null;

  const match = cleaned.match(/^([A-Za-z]*)(\d+)$/);
  if (!match) return null;

  const [, rawPrefix, digits] = match;
  const num = Number.parseInt(digits, 10);
  if (!Number.isSafeInteger(num) || num < 0) return null;

  return {
    prefix: rawPrefix.toUpperCase(),
    digits,
    num,
  };
}

/**
 * Mở rộng một dải số phiếu (VD: Từ "0101" đến "0150") với giới hạn an toàn tối đa maxCount (mặc định 500).
 * Kiểm tra độ rộng dải trước khi tạo mảng để không bao giờ gây đơ trình duyệt.
 */
export function expandTicketRange(
  fromRaw: string,
  toRaw: string,
  maxCount: number = MAX_LOOKUP_TICKETS
): LookupParseResult {
  const trimmedFrom = fromRaw.trim();
  const trimmedTo = toRaw.trim();

  if (!trimmedFrom || !trimmedTo) {
    return { codes: [], error: 'range_incomplete' };
  }

  const start = parseRangeEndpoint(trimmedFrom);
  const end = parseRangeEndpoint(trimmedTo);

  if (!start || !end || start.prefix !== end.prefix || start.num > end.num) {
    return { codes: [], error: 'range_invalid' };
  }

  const count = end.num - start.num + 1;
  if (count > maxCount) {
    return { codes: [], error: 'limit_exceeded' };
  }

  const padWidth = Math.max(start.digits.length, end.digits.length);
  const codes: string[] = [];
  for (let n = start.num; n <= end.num; n++) {
    codes.push(`${start.prefix}${String(n).padStart(padWidth, '0')}`);
  }

  return { codes };
}

/**
 * Phân tích chuỗi nhập liệu ở tab "Tra mã số":
 * - Hỗ trợ 1 mã đơn (VD: "005")
 * - Hoặc nhiều mã cách nhau bởi dấu phẩy, chấm phẩy, khoảng trắng, xuống dòng
 * - Hỗ trợ xen kẽ dải số bằng dấu gạch nối (VD: "005, 012, 101-150")
 * - Tự động loại bỏ mã trùng lặp theo chuẩn hóa thông minh ("5", "05", "005" tính là 1 mã)
 * - Giới hạn tối đa maxCount (mặc định 500) mã số duy nhất mỗi lần tra
 */
export function parseLookupInput(
  rawInput: string,
  maxCount: number = MAX_LOOKUP_TICKETS
): LookupParseResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { codes: [], error: 'empty' };
  }

  // Gộp khoảng trắng quanh dấu gạch nối giữa 2 đầu dải số (VD: "101 - 150" -> "101-150")
  const normalizedDashes = trimmed.replace(
    /([A-Za-z]*\d+)\s*[-–—]\s*([A-Za-z]*\d+)/g,
    '$1-$2'
  );

  const tokens = normalizedDashes.split(/[\s,;]+/).filter(Boolean);
  if (tokens.length === 0) {
    return { codes: [], error: 'empty' };
  }

  const codes: string[] = [];
  const seenNormalized = new Set<string>();

  const pushUnique = (code: string): boolean => {
    const norm = normalizeTicketCode(code);
    if (!norm || seenNormalized.has(norm)) return true;
    if (codes.length >= maxCount) return false;
    seenNormalized.add(norm);
    codes.push(code);
    return true;
  };

  for (const token of tokens) {
    const rangeMatch = token.match(/^([A-Za-z]*\d+)[-–—]([A-Za-z]*\d+)$/);
    if (rangeMatch) {
      const [, left, right] = rangeMatch;
      const expanded = expandTicketRange(left, right, maxCount);
      if (expanded.error) {
        return { codes: [], error: expanded.error };
      }
      for (const expandedCode of expanded.codes) {
        if (!pushUnique(expandedCode)) {
          return { codes: [], error: 'limit_exceeded' };
        }
      }
    } else {
      if (!pushUnique(token)) {
        return { codes: [], error: 'limit_exceeded' };
      }
    }
  }

  if (codes.length === 0) {
    return { codes: [], error: 'empty' };
  }

  return { codes };
}

/**
 * Tra cứu hàng loạt cho danh sách mã phiếu (O(N + M)), sắp xếp các mã trúng theo thứ tự hạng giải rồi mã số.
 */
export function lookupTickets(entries: DrawEntry[], codes: string[]): DrawEntry[] {
  if (codes.length === 0 || entries.length === 0) return [];

  const normalizedSet = new Set<string>();
  for (const code of codes) {
    const norm = normalizeTicketCode(code);
    if (norm) normalizedSet.add(norm);
  }
  if (normalizedSet.size === 0) return [];

  const matched = entries.filter((entry) =>
    normalizedSet.has(normalizeTicketCode(entry.ticketCode))
  );

  return matched.sort((a, b) => {
    const rankDiff = getTierRank(a.tier) - getTierRank(b.tier);
    if (rankDiff !== 0) return rankDiff;
    return compareTicketCodes(a.ticketCode, b.ticketCode);
  });
}

/**
 * Phân tách chuỗi CSV chuẩn RFC-4180 (hỗ trợ ngoặc kép, dấu phẩy trong ô, CRLF, UTF-8 BOM).
 */
export function parseCsvRows(csvText: string): string[][] {
  const cleanText = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          currentField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(currentField);
      currentField = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i++;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows;
}

/**
 * Chuyển nội dung CSV (dòng 1 là tiêu đề) thành danh sách DrawEntry theo cấu trúc 5 cột:
 * - Cột A = Mã số phiếu
 * - Cột B = Hạng giải (Tiếng Việt)
 * - Cột C = Tên phần quà (Tiếng Việt)
 * - Cột D = Hạng giải (Tiếng Anh - tùy chọn)
 * - Cột E = Tên phần quà (Tiếng Anh - tùy chọn)
 * Bỏ qua các dòng trống Cột A.
 */
export function parseDrawCsv(csvText: string): DrawEntry[] {
  const rows = parseCsvRows(csvText);
  if (rows.length <= 1) return [];

  const entries: DrawEntry[] = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const ticketCode = (row[0] ?? '').trim();
    if (!ticketCode) continue;

    const tier = (row[1] ?? '').trim() || 'Giải thưởng khác';
    const prizeName = (row[2] ?? '').trim() || 'Phần quà sự kiện';
    const tierEn = (row[3] ?? '').trim();
    const prizeNameEn = (row[4] ?? '').trim();

    entries.push({
      id: `row-${i}-${ticketCode}`,
      ticketCode,
      tier,
      prizeName,
      ...(tierEn ? { tierEn } : {}),
      ...(prizeNameEn ? { prizeNameEn } : {}),
    });
  }

  return entries;
}

/**
 * Bộ từ điển chuẩn hóa & dịch chính xác các hạng giải phổ biến (Tầng ưu tiên 2).
 * Không phân biệt chữ hoa/thường và tự động gộp khoảng trắng thừa.
 */
const TIER_DICTIONARY_VI_TO_EN: Record<string, string> = {
  'giải đặc biệt': 'Grand Prize',
  'giai dac biet': 'Grand Prize',
  'giải nhất': '1st Prize',
  'giai nhat': '1st Prize',
  'giải 1': '1st Prize',
  'giai 1': '1st Prize',
  'giải nhì': '2nd Prize',
  'giai nhi': '2nd Prize',
  'giải 2': '2nd Prize',
  'giai 2': '2nd Prize',
  'giải ba': '3rd Prize',
  'giai ba': '3rd Prize',
  'giải 3': '3rd Prize',
  'giai 3': '3rd Prize',
  'giải tư': '4th Prize',
  'giai tu': '4th Prize',
  'giải 4': '4th Prize',
  'giai 4': '4th Prize',
  'giải năm': '5th Prize',
  'giai nam': '5th Prize',
  'giải 5': '5th Prize',
  'giai 5': '5th Prize',
  'giải sáu': '6th Prize',
  'giai sau': '6th Prize',
  'giải 6': '6th Prize',
  'giai 6': '6th Prize',
  'giải khuyến khích': 'Consolation Prize',
  'giai khuyen khich': 'Consolation Prize',
};

/**
 * Tra cứu tên hạng giải tiếng Việt trong bộ từ điển chuẩn sang tiếng Anh.
 * Trả về null nếu hạng giải không nằm trong danh sách định sẵn.
 */
export function translateTierFromDictionary(rawTier: string): string | null {
  const normalized = rawTier.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!normalized) return null;
  return TIER_DICTIONARY_VI_TO_EN[normalized] ?? null;
}

/**
 * Giải quyết tên hạng giải hiển thị theo 3 tầng ưu tiên khi ở chế độ EN:
 * 1) Cột D có sẵn từ Google Sheets (tierEn)
 * 2) Từ điển hạng giải tiếng Việt chuẩn (translateTierFromDictionary)
 * 3) Bản dịch tự động đã lưu trong cache (autoTranslations)
 * Fallback cuối cùng: giữ nguyên chữ gốc (Cột B).
 */
export function resolveLocalizedTier(
  tier: string,
  tierEn: string | undefined,
  language: Language,
  autoTranslations?: Record<string, string>
): string {
  if (language !== 'en') return tier;
  if (tierEn?.trim()) return tierEn.trim();

  const dictTranslation = translateTierFromDictionary(tier);
  if (dictTranslation) return dictTranslation;

  const auto = autoTranslations?.[tier.trim()];
  if (auto?.trim()) return auto.trim();

  return tier;
}

/**
 * Lấy tên hạng giải hiển thị theo ngôn ngữ (áp dụng đủ 3 tầng ưu tiên khi chọn EN).
 */
export function getLocalizedTier(
  entry: DrawEntry,
  language: Language,
  autoTranslations?: Record<string, string>
): string {
  return resolveLocalizedTier(entry.tier, entry.tierEn, language, autoTranslations);
}

/**
 * Lấy tên phần quà hiển thị theo ngôn ngữ:
 * 1) Cột E có sẵn từ Google Sheets (prizeNameEn)
 * 2) Bản dịch tự động đã lưu trong cache (autoTranslations)
 * Fallback: giữ nguyên chữ gốc (Cột C).
 */
export function getLocalizedPrizeName(
  entry: DrawEntry,
  language: Language,
  autoTranslations?: Record<string, string>
): string {
  if (language !== 'en') return entry.prizeName;
  if (entry.prizeNameEn?.trim()) {
    return entry.prizeNameEn.trim();
  }
  const auto = autoTranslations?.[entry.prizeName.trim()];
  if (auto?.trim()) {
    return auto.trim();
  }
  return entry.prizeName;
}

/**
 * Xác định thứ tự ưu tiên hiển thị cho các hạng giải phổ biến tại sự kiện Việt Nam & tiếng Anh.
 */
const TIER_PRIORITY_KEYWORDS: Array<{ pattern: RegExp; rank: number }> = [
  { pattern: /đặc\s*biệt|dac\s*biet|grand|special/i, rank: 1 },
  { pattern: /giải\s*(?:nhất|1\b)|giai\s*(?:nhat|1\b)|first|1st|\bnhất\b/i, rank: 2 },
  { pattern: /giải\s*(?:nhì|2\b)|giai\s*(?:nhi|2\b)|second|2nd/i, rank: 3 },
  { pattern: /giải\s*(?:ba|3\b)|giai\s*(?:ba|3\b)|third|3rd|\bba\b/i, rank: 4 },
  { pattern: /giải\s*(?:tư|4\b)|giai\s*(?:tu|4\b)|fourth|4th/i, rank: 5 },
  { pattern: /giải\s*(?:năm|5\b)|giai\s*(?:nam|5\b)|fifth|5th/i, rank: 6 },
  { pattern: /giải\s*(?:sáu|6\b)|giai\s*(?:sau|6\b)|sixth|6th/i, rank: 7 },
  { pattern: /may\s*mắn|lucky/i, rank: 8 },
  { pattern: /khuyến\s*khích|khuyen\s*khich|consolation/i, rank: 9 },
];

export function getTierRank(tierName: string): number {
  for (const item of TIER_PRIORITY_KEYWORDS) {
    if (item.pattern.test(tierName)) {
      return item.rank;
    }
  }
  return 99;
}

/**
 * Trích xuất và sắp xếp danh sách tên hạng giải duy nhất theo thứ tự từ cao đến thấp.
 */
export function getOrderedTierNames(entries: DrawEntry[]): string[] {
  const seen = new Map<string, number>();
  entries.forEach((entry, idx) => {
    if (!seen.has(entry.tier)) {
      seen.set(entry.tier, idx);
    }
  });

  return Array.from(seen.keys()).sort((a, b) => {
    const rankDiff = getTierRank(a) - getTierRank(b);
    if (rankDiff !== 0) return rankDiff;
    return (seen.get(a) ?? 0) - (seen.get(b) ?? 0);
  });
}

/**
 * So sánh tự nhiên mã phiếu để sắp xếp lưới số gọn gàng (ví dụ: 003 < 008 < 015 < 101).
 */
export function compareTicketCodes(a: string, b: string): number {
  return a.localeCompare(b, 'vi', { numeric: true, sensitivity: 'base' });
}

/**
 * Gom nhóm danh sách trúng thưởng theo từng hạng giải.
 * Với hạng giải có >= bulkThreshold (mặc định 10) phần quà: tự động gom tiếp theo tên quà.
 */
export function buildTierSections(
  entries: DrawEntry[],
  bulkThreshold: number = 10,
  language: Language = 'vi',
  autoTranslations?: Record<string, string>
): TierSection[] {
  const orderedTiers = getOrderedTierNames(entries);

  return orderedTiers.map((tier) => {
    const tierEntries = entries
      .filter((entry) => entry.tier === tier)
      .sort((a, b) => compareTicketCodes(a.ticketCode, b.ticketCode));

    const firstWithEnTier = tierEntries.find((entry) => Boolean(entry.tierEn?.trim()));
    const displayTier = resolveLocalizedTier(
      tier,
      firstWithEnTier?.tierEn,
      language,
      autoTranslations
    );

    const isBulkGrid = tierEntries.length >= bulkThreshold;
    const prizeGroups: PrizeNameGroup[] = [];

    if (isBulkGrid) {
      const groupMap = new Map<string, DrawEntry[]>();
      for (const entry of tierEntries) {
        const localizedPrize = getLocalizedPrizeName(entry, language, autoTranslations);
        const list = groupMap.get(localizedPrize) ?? [];
        list.push(entry);
        groupMap.set(localizedPrize, list);
      }

      for (const [prizeName, groupEntries] of groupMap.entries()) {
        prizeGroups.push({
          prizeName,
          entries: groupEntries,
        });
      }
    }

    return {
      tier,
      displayTier,
      totalCount: tierEntries.length,
      isBulkGrid,
      entries: tierEntries,
      prizeGroups,
    };
  });
}
