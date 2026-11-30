import type { DrawEntry, Language, PrizeNameGroup, TierSection } from '../types/draw';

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
 * Tìm tất cả giải trúng khớp với mã phiếu người dùng nhập.
 */
export function lookupTicket(entries: DrawEntry[], query: string): DrawEntry[] {
  const normQuery = normalizeTicketCode(query);
  if (!normQuery) return [];
  return entries.filter((entry) => normalizeTicketCode(entry.ticketCode) === normQuery);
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
 * Chuyển nội dung CSV (dòng 1 là tiêu đề) thành danh sách DrawEntry.
 * - Cột A = Mã số, Cột B = Hạng giải, Cột C = Phần quà, Cột D = Trạng thái.
 * - Tùy chọn: Cột E = Hạng giải (EN), Cột F = Phần quà (EN).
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
    const status = (row[3] ?? '').trim() || 'Chưa nhận';
    const tierEn = (row[4] ?? '').trim();
    const prizeNameEn = (row[5] ?? '').trim();

    entries.push({
      id: `row-${i}-${ticketCode}`,
      ticketCode,
      tier,
      prizeName,
      status,
      ...(tierEn ? { tierEn } : {}),
      ...(prizeNameEn ? { prizeNameEn } : {}),
    });
  }

  return entries;
}

/**
 * Lấy tên hạng giải hiển thị theo ngôn ngữ (ưu tiên Cột E khi chọn EN, fallback về Cột B).
 */
export function getLocalizedTier(entry: DrawEntry, language: Language): string {
  if (language === 'en' && entry.tierEn?.trim()) {
    return entry.tierEn.trim();
  }
  return entry.tier;
}

/**
 * Lấy tên phần quà hiển thị theo ngôn ngữ (ưu tiên Cột F khi chọn EN, fallback về Cột C).
 */
export function getLocalizedPrizeName(entry: DrawEntry, language: Language): string {
  if (language === 'en' && entry.prizeNameEn?.trim()) {
    return entry.prizeNameEn.trim();
  }
  return entry.prizeName;
}

/**
 * Kiểm tra trạng thái đã trao / đã nhận thưởng để hiển thị ký hiệu trực quan phù hợp.
 */
export function isClaimedStatus(status: string): boolean {
  const normalized = status.trim();
  if (/^(unclaimed|pending|not\s*claimed)/i.test(normalized)) {
    return false;
  }
  if (/chưa\s*(trao|nhận|lĩnh)|chua\s*(trao|nhan|linh)|chờ\s*nhận|cho\s*nhan/i.test(normalized)) {
    return false;
  }
  return /đã\s*(trao|nhận|lĩnh)|da\s*(trao|nhan|linh)|claimed|received|collected|done/i.test(
    normalized
  );
}

/**
 * Kiểm tra trạng thái chưa nhận thưởng phổ biến.
 */
export function isUnclaimedStatus(status: string): boolean {
  const normalized = status.trim();
  return /chưa\s*(trao|nhận|lĩnh)|chua\s*(trao|nhan|linh)|đang\s*chờ\s*nhận|chờ\s*nhận|cho\s*nhan|unclaimed|not\s*claimed|pending/i.test(
    normalized
  );
}

/**
 * Tự động dịch các trạng thái nhận quà phổ biến ở Cột D khi chuyển ngôn ngữ.
 */
export function localizeStatus(status: string, language: Language): string {
  const trimmed = status.trim();
  if (!trimmed) {
    return language === 'en' ? 'Unclaimed' : 'Chưa nhận';
  }

  if (language === 'en') {
    if (isClaimedStatus(trimmed)) return 'Claimed';
    if (isUnclaimedStatus(trimmed)) return 'Unclaimed';
    return trimmed;
  }

  // Khi đang ở tiếng Việt nhưng ô CSV ghi sẵn tiếng Anh phổ biến
  if (/^(claimed|received|collected)$/i.test(trimmed)) return 'Đã nhận';
  if (/^(unclaimed|not\s*claimed|pending)$/i.test(trimmed)) return 'Chưa nhận';
  return trimmed;
}

/**
 * Xác định thứ tự ưu tiên hiển thị cho các hạng giải phổ biến tại sự kiện Việt Nam & tiếng Anh.
 */
const TIER_PRIORITY_KEYWORDS: Array<{ pattern: RegExp; rank: number }> = [
  { pattern: /đặc\s*biệt|dac\s*biet|grand|special/i, rank: 1 },
  { pattern: /giải\s*nhất|giai\s*nhat|first|1st|\bnhất\b/i, rank: 2 },
  { pattern: /giải\s*nhì|giai\s*nhi|second|2nd|\bnhì\b/i, rank: 3 },
  { pattern: /giải\s*ba|giai\s*ba|third|3rd|\bba\b/i, rank: 4 },
  { pattern: /giải\s*tư|giai\s*tu|fourth|4th|\btư\b/i, rank: 5 },
  { pattern: /giải\s*năm|giai\s*nam|fifth|5th/i, rank: 6 },
  { pattern: /may\s*mắn|lucky/i, rank: 7 },
  { pattern: /khuyến\s*khích|khuyen\s*khich|consolation/i, rank: 8 },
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
  language: Language = 'vi'
): TierSection[] {
  const orderedTiers = getOrderedTierNames(entries);

  return orderedTiers.map((tier) => {
    const tierEntries = entries
      .filter((entry) => entry.tier === tier)
      .sort((a, b) => compareTicketCodes(a.ticketCode, b.ticketCode));

    const firstWithEnTier = tierEntries.find((entry) => Boolean(entry.tierEn?.trim()));
    const displayTier =
      language === 'en' && firstWithEnTier?.tierEn?.trim()
        ? firstWithEnTier.tierEn.trim()
        : tier;

    const isBulkGrid = tierEntries.length >= bulkThreshold;
    const prizeGroups: PrizeNameGroup[] = [];

    if (isBulkGrid) {
      const groupMap = new Map<string, DrawEntry[]>();
      for (const entry of tierEntries) {
        const localizedPrize = getLocalizedPrizeName(entry, language);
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
