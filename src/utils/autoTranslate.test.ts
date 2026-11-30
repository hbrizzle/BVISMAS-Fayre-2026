import test from 'node:test';
import assert from 'node:assert/strict';
import type { DrawEntry } from '../types/draw';
import {
  chunkTextsForTranslation,
  collectUntranslatedTexts,
  parseGoogleTranslateResponse,
  translateBatch,
  translateTextsInBatches,
  type FetchLike,
} from './autoTranslate';

test('collectUntranslatedTexts deduplicates phrases and skips sheet EN columns, dictionary tiers, and cached entries', () => {
  const entries: DrawEntry[] = [
    {
      id: '1',
      ticketCode: '001',
      tier: 'giải đặc biệt', // covered by tier dictionary
      prizeName: '1 con gấu bông',
    },
    {
      id: '2',
      ticketCode: '002',
      tier: 'giải nhất', // covered by tier dictionary
      prizeName: '1 con gấu bông', // duplicate prize name
    },
    {
      id: '3',
      ticketCode: '003',
      tier: 'Giải Bất Ngờ', // unknown tier -> needs translation
      prizeName: 'Hộp bánh quy Giáng Sinh', // already in cache below
    },
    {
      id: '4',
      ticketCode: '004',
      tier: 'Giải Tri Ân',
      tierEn: 'Appreciation Prize', // Column D provided -> skip
      prizeName: 'Bình giữ nhiệt',
      prizeNameEn: 'Insulated Tumbler', // Column E provided -> skip
    },
  ];

  const cache = {
    'Hộp bánh quy Giáng Sinh': 'Christmas Cookie Box',
  };

  const missing = collectUntranslatedTexts(entries, cache);
  assert.deepEqual(missing, ['1 con gấu bông', 'Giải Bất Ngờ']);
});

test('chunkTextsForTranslation splits lists into batches of at most 25 items', () => {
  const items = Array.from({ length: 60 }, (_, idx) => `Quà số ${idx + 1}`);
  const batches = chunkTextsForTranslation(items, 25, 5000);
  assert.equal(batches.length, 3);
  assert.equal(batches[0].length, 25);
  assert.equal(batches[1].length, 25);
  assert.equal(batches[2].length, 10);
});

test('parseGoogleTranslateResponse concatenates multi-segment arrays cleanly', () => {
  const payload = [
    [
      ['1 teddy bear\n', '1 con gấu bông\n', null, null, 1],
      ['Christmas gift basket', 'Giỏ quà Giáng Sinh', null, null, 1],
    ],
    null,
    'vi',
  ];

  assert.equal(
    parseGoogleTranslateResponse(payload),
    '1 teddy bear\nChristmas gift basket'
  );
  assert.equal(parseGoogleTranslateResponse(null), null);
  assert.equal(parseGoogleTranslateResponse({}), null);
});

test('translateBatch maps batched responses 1-to-1 and falls back cleanly on line count mismatch', async () => {
  let calls = 0;
  const happyFetch: FetchLike = async () => {
    calls++;
    return {
      ok: true,
      json: async () => [[['1 teddy bear\n', '1 con gấu bông\n'], ['Cookie box', 'Hộp bánh']]],
    };
  };

  const result = await translateBatch(['1 con gấu bông', 'Hộp bánh'], { fetchFn: happyFetch });
  assert.equal(calls, 1);
  assert.deepEqual(result, {
    '1 con gấu bông': '1 teddy bear',
    'Hộp bánh': 'Cookie box',
  });

  // Mismatch fallback: batch returns 1 line for 2 items -> falls back to individual calls
  let mismatchCalls = 0;
  const mismatchFetch: FetchLike = async (url) => {
    mismatchCalls++;
    if (mismatchCalls === 1) {
      return { ok: true, json: async () => [[['Merged line', 'a\nb']]] };
    }
    const decoded = decodeURIComponent(url.split('q=')[1] ?? '');
    return {
      ok: true,
      json: async () => [[[`EN:${decoded}`, decoded]]],
    };
  };

  const fallbackRes = await translateBatch(['Quà A', 'Quà B'], { fetchFn: mismatchFetch });
  assert.equal(mismatchCalls, 3);
  assert.deepEqual(fallbackRes, {
    'Quà A': 'EN:Quà A',
    'Quà B': 'EN:Quà B',
  });
});

test('translateTextsInBatches fails silently without throwing when network is blocked', async () => {
  const failingFetch: FetchLike = async () => {
    throw new Error('Network blocked');
  };

  const result = await translateTextsInBatches(['1 con gấu bông', 'Voucher ăn tối'], {
    fetchFn: failingFetch,
  });

  assert.deepEqual(result, {});
});
