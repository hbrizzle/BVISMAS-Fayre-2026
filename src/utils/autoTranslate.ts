import type { DrawEntry } from '../types/draw';
import { translateTierFromDictionary } from './drawLogic';

export const TRANSLATION_CACHE_STORAGE_KEY = 'bvismas_raffle_en_translations_v1';
export const MAX_BATCH_ITEMS = 25;
const MAX_ENCODED_QUERY_LENGTH = 1400;
const GOOGLE_TRANSLATE_ENDPOINT =
  'https://translate.googleapis.com/translate_a/single?client=gtx&sl=vi&tl=en&dt=t&q=';

export type TranslationCache = Record<string, string>;

export type FetchLike = (
  input: string,
  init?: RequestInit
) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;

/**
 * Đọc bộ nhớ đệm bản dịch VI -> EN từ localStorage (an toàn trong chế độ ẩn danh/iframe).
 */
export function loadTranslationCache(): TranslationCache {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(TRANSLATION_CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const clean: TranslationCache = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof key === 'string' && typeof value === 'string' && value.trim()) {
        clean[key] = value.trim();
      }
    }
    return clean;
  } catch {
    return {};
  }
}

/**
 * Lưu bộ nhớ đệm bản dịch VI -> EN vào localStorage (tự động bỏ qua nếu bị chặn bộ nhớ).
 */
export function saveTranslationCache(cache: TranslationCache): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TRANSLATION_CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

/**
 * Lọc ra danh sách các cụm chữ tiếng Việt DUY NHẤT cần dịch nền:
 * - Bỏ qua các ô đã có sẵn bản dịch tiếng Anh ở Cột D (tierEn) hoặc Cột E (prizeNameEn).
 * - Bỏ qua các hạng giải đã nằm trong từ điển hạng giải chuẩn (tầng 2).
 * - Bỏ qua các cụm đã tồn tại trong bộ nhớ đệm (cache) hoặc đã thử trước đó (skipKeys).
 */
export function collectUntranslatedTexts(
  entries: DrawEntry[],
  cache: TranslationCache,
  skipKeys?: ReadonlySet<string>
): string[] {
  const unique = new Set<string>();

  for (const entry of entries) {
    // Hạng giải lạ chưa có Cột D và chưa có trong từ điển tầng 2
    if (!entry.tierEn?.trim()) {
      const tierText = entry.tier.trim();
      if (
        tierText &&
        !translateTierFromDictionary(tierText) &&
        !cache[tierText] &&
        !skipKeys?.has(tierText)
      ) {
        unique.add(tierText);
      }
    }

    // Tên phần quà chưa có Cột E
    if (!entry.prizeNameEn?.trim()) {
      const prizeText = entry.prizeName.trim();
      if (prizeText && !cache[prizeText] && !skipKeys?.has(prizeText)) {
        unique.add(prizeText);
      }
    }
  }

  return Array.from(unique);
}

/**
 * Chuẩn hóa chuỗi đơn lẻ trước khi ghép lô (loại bỏ xuống dòng nội bộ để giữ đúng thứ tự 1-1).
 */
function sanitizeForBatch(text: string): string {
  return text.replace(/[\r\n]+/g, ' ').trim();
}

/**
 * Chia danh sách cụm chữ thành từng lô nhỏ:
 * - Tối đa maxItemsPerBatch cụm (mặc định 25)
 * - Giữ độ dài URL query an toàn để không vượt giới hạn GET request
 */
export function chunkTextsForTranslation(
  texts: string[],
  maxItemsPerBatch: number = MAX_BATCH_ITEMS,
  maxEncodedLength: number = MAX_ENCODED_QUERY_LENGTH
): string[][] {
  const batches: string[][] = [];
  let currentBatch: string[] = [];
  let currentEncodedLen = 0;

  for (const raw of texts) {
    const clean = sanitizeForBatch(raw);
    if (!clean) continue;

    const itemEncodedLen = encodeURIComponent(clean).length + 3; // +3 cho '%0A'
    const exceedsCount = currentBatch.length >= maxItemsPerBatch;
    const exceedsUrlBudget =
      currentBatch.length > 0 && currentEncodedLen + itemEncodedLen > maxEncodedLength;

    if (exceedsCount || exceedsUrlBudget) {
      batches.push(currentBatch);
      currentBatch = [];
      currentEncodedLen = 0;
    }

    currentBatch.push(raw);
    currentEncodedLen += itemEncodedLen;
  }

  if (currentBatch.length > 0) {
    batches.push(currentBatch);
  }

  return batches;
}

/**
 * Giải mã payload JSON trả về từ endpoint công khai translate.googleapis.com/translate_a/single.
 * Cấu trúc phổ biến: payload[0] = [[translatedSegment, sourceSegment, ...], ...]
 */
export function parseGoogleTranslateResponse(payload: unknown): string | null {
  if (!Array.isArray(payload) || !Array.isArray(payload[0])) {
    return null;
  }

  const segments = payload[0] as unknown[];
  const parts: string[] = [];

  for (const segment of segments) {
    if (Array.isArray(segment) && typeof segment[0] === 'string') {
      parts.push(segment[0]);
    }
  }

  if (parts.length === 0) return null;
  return parts.join('');
}

async function requestSingleTranslation(
  queryText: string,
  fetchFn: FetchLike,
  signal?: AbortSignal
): Promise<string | null> {
  const url = `${GOOGLE_TRANSLATE_ENDPOINT}${encodeURIComponent(queryText)}`;
  const response = await fetchFn(url, { method: 'GET', signal });
  if (!response.ok) return null;
  const payload = await response.json();
  return parseGoogleTranslateResponse(payload);
}

/**
 * Dịch một lô chuỗi bằng 1 request duy nhất (ngăn cách bằng ký tự xuống dòng \n).
 * Nếu số dòng trả về không khớp với số mục gửi đi (trường hợp hiếm), tự động tách dịch từng mục
 * để đảm bảo không bao giờ gán nhầm tên quà này sang tên quà khác.
 */
export async function translateBatch(
  batch: string[],
  options: { fetchFn?: FetchLike; signal?: AbortSignal } = {}
): Promise<TranslationCache> {
  if (batch.length === 0) return {};

  const fetchFn: FetchLike =
    options.fetchFn ?? ((input, init) => fetch(input, init));
  const sanitized = batch.map(sanitizeForBatch);
  const joinedPayload = sanitized.join('\n');

  try {
    const translatedJoined = await requestSingleTranslation(
      joinedPayload,
      fetchFn,
      options.signal
    );

    if (translatedJoined) {
      const translatedLines = translatedJoined
        .replace(/\r\n/g, '\n')
        .split('\n')
        .map((line) => line.trim());

      if (translatedLines.length === batch.length) {
        const result: TranslationCache = {};
        for (let i = 0; i < batch.length; i++) {
          const translated = translatedLines[i];
          if (translated) {
            result[batch[i]] = translated;
          }
        }
        return result;
      }
    }
  } catch {
    if (options.signal?.aborted) {
      return {};
    }
    // Lỗi mạng / bị chặn CORS -> giữ nguyên chữ gốc, không ném lỗi ra UI
    return {};
  }

  // Fallback an toàn khi phản hồi gộp dòng không đủ/dư dòng (chỉ chạy nếu batch > 1)
  if (batch.length === 1) return {};

  const fallbackResult: TranslationCache = {};
  for (let i = 0; i < batch.length; i++) {
    if (options.signal?.aborted) break;
    try {
      const single = await requestSingleTranslation(sanitized[i], fetchFn, options.signal);
      const trimmed = single?.replace(/[\r\n]+/g, ' ').trim();
      if (trimmed) {
        fallbackResult[batch[i]] = trimmed;
      }
    } catch {
      // Bỏ qua từng mục lỗi, giữ nguyên chữ gốc
    }
  }

  return fallbackResult;
}

/**
 * Dịch toàn bộ danh sách cụm chữ chưa có trong cache theo từng lô (tối đa 25 cụm/lô).
 * Gọi onBatchTranslated ngay sau mỗi lô để giao diện cập nhật mượt mà từng phần.
 */
export async function translateTextsInBatches(
  texts: string[],
  options: {
    fetchFn?: FetchLike;
    signal?: AbortSignal;
    onBatchTranslated?: (partial: TranslationCache) => void;
  } = {}
): Promise<TranslationCache> {
  const batches = chunkTextsForTranslation(texts);
  const merged: TranslationCache = {};

  for (const batch of batches) {
    if (options.signal?.aborted) break;
    const partial = await translateBatch(batch, {
      fetchFn: options.fetchFn,
      signal: options.signal,
    });

    if (Object.keys(partial).length > 0) {
      Object.assign(merged, partial);
      options.onBatchTranslated?.(partial);
    }
  }

  return merged;
}
