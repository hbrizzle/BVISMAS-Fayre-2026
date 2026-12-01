import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_LOOKUP_TICKETS,
  buildCacheBustedUrl,
  buildTierSections,
  expandTicketRange,
  getLocalizedPrizeName,
  getLocalizedTier,
  getOrderedTierNames,
  lookupTicket,
  lookupTickets,
  matchTicketCode,
  normalizeTicketCode,
  parseDrawCsv,
  parseLookupInput,
  translateTierFromDictionary,
} from './drawLogic';
import { SAMPLE_DRAW_ENTRIES } from '../data/sampleData';

test('buildCacheBustedUrl handles URLs with and without existing query parameters', () => {
  assert.equal(buildCacheBustedUrl('', 12345), '');
  assert.equal(
    buildCacheBustedUrl('https://docs.google.com/spreadsheets/d/e/123/pub', 12345),
    'https://docs.google.com/spreadsheets/d/e/123/pub?_t=12345'
  );
  assert.equal(
    buildCacheBustedUrl('https://docs.google.com/spreadsheets/d/e/123/pub?output=csv', 99999),
    'https://docs.google.com/spreadsheets/d/e/123/pub?output=csv&_t=99999'
  );
});

test('normalizeTicketCode and matchTicketCode handle whitespace, case, and leading zeros', () => {
  assert.equal(normalizeTicketCode(' 005 '), '5');
  assert.equal(normalizeTicketCode('05'), '5');
  assert.equal(normalizeTicketCode('5'), '5');
  assert.equal(normalizeTicketCode('000'), '0');
  assert.equal(normalizeTicketCode('a 005'), 'A5');

  assert.equal(matchTicketCode('5', '005'), true);
  assert.equal(matchTicketCode(' 05 ', '005'), true);
  assert.equal(matchTicketCode('0005', '005'), true);
  assert.equal(matchTicketCode('vip 07', 'VIP007'), true);
  assert.equal(matchTicketCode('5', '050'), false);
  assert.equal(matchTicketCode('5', '15'), false);
  assert.equal(matchTicketCode('   ', '005'), false);
});

test('parseDrawCsv parses 3 required columns (A-C), quoted commas, BOM, and skips empty Column A rows', () => {
  const csv = [
    '\uFEFFMã số,Hạng giải,Phần quà',
    '005,Giải Đặc Biệt,"Voucher 1,000,000đ ""VIP"""',
    ' ,Giải Nhất,iPhone 16',
    ',Giải Nhì,TV 55 inch',
    '042,Giải Nhất,iPhone 16 Pro Max',
  ].join('\r\n');

  const parsed = parseDrawCsv(csv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].ticketCode, '005');
  assert.equal(parsed[0].tier, 'Giải Đặc Biệt');
  assert.equal(parsed[0].prizeName, 'Voucher 1,000,000đ "VIP"');
  assert.equal(parsed[0].tierEn, undefined);
  assert.equal(parsed[0].prizeNameEn, undefined);
  assert.equal(parsed[1].ticketCode, '042');
  assert.equal(parsed[1].prizeName, 'iPhone 16 Pro Max');
});

test('parseDrawCsv supports 5-column layout (A-E) with 3-tier EN priority: Columns D/E > dictionary > auto-cache > B/C', () => {
  const csv = [
    'Mã số,Hạng giải,Phần quà,Hạng giải EN,Phần quà EN',
    '001,Giải Đặc Biệt,Chuyến nghỉ dưỡng Phú Quốc,Custom Grand Prize,Phu Quoc Resort Getaway',
    '002,  giải   NHẤT ,Tai nghe Sony WH-1000XM5,,',
    '003,Giải Nhì,Loa Marshall,Second Prize Custom,',
    '004,Giải Bất Ngờ,1 con gấu bông,,',
  ].join('\n');

  const parsed = parseDrawCsv(csv);
  assert.equal(parsed.length, 4);

  const autoCache = {
    'Tai nghe Sony WH-1000XM5': 'Sony WH-1000XM5 Headphones',
    'Giải Bất Ngờ': 'Surprise Prize',
    '1 con gấu bông': '1 Teddy Bear',
  };

  // Tier 1: Sheet Columns D & E always take highest priority
  assert.equal(getLocalizedTier(parsed[0], 'en', autoCache), 'Custom Grand Prize');
  assert.equal(getLocalizedPrizeName(parsed[0], 'en', autoCache), 'Phu Quoc Resort Getaway');
  assert.equal(getLocalizedTier(parsed[0], 'vi', autoCache), 'Giải Đặc Biệt');

  // Tier 2: Column D blank -> dictionary maps "  giải   NHẤT " -> "1st Prize"; Column E blank -> autoCache
  assert.equal(getLocalizedTier(parsed[1], 'en', autoCache), '1st Prize');
  assert.equal(getLocalizedPrizeName(parsed[1], 'en', autoCache), 'Sony WH-1000XM5 Headphones');
  // Without cache -> graceful fallback to Column C original
  assert.equal(getLocalizedPrizeName(parsed[1], 'en'), 'Tai nghe Sony WH-1000XM5');

  // Mixed: Column D present overrides dictionary, Column E blank falls back to Column C
  assert.equal(getLocalizedTier(parsed[2], 'en', autoCache), 'Second Prize Custom');
  assert.equal(getLocalizedPrizeName(parsed[2], 'en', autoCache), 'Loa Marshall');

  // Tier 3: Custom tier not in dictionary uses autoCache, else original
  assert.equal(getLocalizedTier(parsed[3], 'en', autoCache), 'Surprise Prize');
  assert.equal(getLocalizedTier(parsed[3], 'en'), 'Giải Bất Ngờ');
  assert.equal(getLocalizedPrizeName(parsed[3], 'en', autoCache), '1 Teddy Bear');
});

test('translateTierFromDictionary accurately maps all common Vietnamese tiers regardless of case or extra spaces', () => {
  assert.equal(translateTierFromDictionary('giải đặc biệt'), 'Grand Prize');
  assert.equal(translateTierFromDictionary('  GIẢI   ĐẶC BIỆT  '), 'Grand Prize');
  assert.equal(translateTierFromDictionary('giải nhất'), '1st Prize');
  assert.equal(translateTierFromDictionary('Giải 1'), '1st Prize');
  assert.equal(translateTierFromDictionary('giải nhì'), '2nd Prize');
  assert.equal(translateTierFromDictionary('giải 2'), '2nd Prize');
  assert.equal(translateTierFromDictionary('giải ba'), '3rd Prize');
  assert.equal(translateTierFromDictionary('Giải   3'), '3rd Prize');
  assert.equal(translateTierFromDictionary('giải tư'), '4th Prize');
  assert.equal(translateTierFromDictionary('giải 4'), '4th Prize');
  assert.equal(translateTierFromDictionary('giải năm'), '5th Prize');
  assert.equal(translateTierFromDictionary('giải 5'), '5th Prize');
  assert.equal(translateTierFromDictionary('giải sáu'), '6th Prize');
  assert.equal(translateTierFromDictionary('giải 6'), '6th Prize');
  assert.equal(translateTierFromDictionary('Giải Khuyến Khích'), 'Consolation Prize');
  assert.equal(translateTierFromDictionary('Giải Tri Ân'), null);
});

test('lookupTicket finds sample winner 005 using input "5" or "05"', () => {
  const matchSingleDigit = lookupTicket(SAMPLE_DRAW_ENTRIES, '5');
  assert.equal(matchSingleDigit.length, 1);
  assert.equal(matchSingleDigit[0].ticketCode, '005');
  assert.equal(matchSingleDigit[0].tier, 'Giải Đặc Biệt');

  const matchTwoDigits = lookupTicket(SAMPLE_DRAW_ENTRIES, ' 05 ');
  assert.equal(matchTwoDigits.length, 1);
  assert.equal(matchTwoDigits[0].ticketCode, '005');

  const noMatch = lookupTicket(SAMPLE_DRAW_ENTRIES, '999');
  assert.equal(noMatch.length, 0);
});

test('buildTierSections orders tiers, localizes displayTier/prizeGroups, and groups >= 10 prizes', () => {
  const tiers = getOrderedTierNames(SAMPLE_DRAW_ENTRIES);
  assert.deepEqual(tiers, [
    'Giải Đặc Biệt',
    'Giải Nhất',
    'Giải Nhì',
    'Giải Ba',
    'Giải Khuyến Khích',
  ]);

  const sectionsEn = buildTierSections(SAMPLE_DRAW_ENTRIES, 10, 'en');
  const special = sectionsEn.find((s) => s.tier === 'Giải Đặc Biệt');
  const consolation = sectionsEn.find((s) => s.tier === 'Giải Khuyến Khích');

  assert.ok(special);
  assert.equal(special.displayTier, 'Grand Prize');
  assert.equal(special.isBulkGrid, false);
  assert.equal(special.totalCount, 1);

  assert.ok(consolation);
  assert.equal(consolation.displayTier, 'Consolation Prize');
  assert.equal(consolation.isBulkGrid, true);
  assert.equal(consolation.totalCount, 30);
  assert.equal(consolation.prizeGroups.length, 3);
  assert.equal(consolation.prizeGroups[0].prizeName, 'Lock&Lock 750ml Insulated Tumbler');
  assert.equal(consolation.prizeGroups[0].entries.length, 12);
});

test('expandTicketRange expands numeric/prefixed ranges with padding and enforces 500-ticket safety cap', () => {
  const fifty = expandTicketRange('0101', '0150');
  assert.equal(fifty.error, undefined);
  assert.equal(fifty.codes.length, 50);
  assert.equal(fifty.codes[0], '0101');
  assert.equal(fifty.codes[49], '0150');

  const exactLimit = expandTicketRange('1', String(MAX_LOOKUP_TICKETS));
  assert.equal(exactLimit.error, undefined);
  assert.equal(exactLimit.codes.length, MAX_LOOKUP_TICKETS);

  const overLimit = expandTicketRange('1', '99999');
  assert.equal(overLimit.error, 'limit_exceeded');
  assert.deepEqual(overLimit.codes, []);

  const inverted = expandTicketRange('150', '101');
  assert.equal(inverted.error, 'range_invalid');

  const missing = expandTicketRange('0101', '');
  assert.equal(missing.error, 'range_incomplete');

  const prefixed = expandTicketRange('A001', 'A003');
  assert.deepEqual(prefixed.codes, ['A001', 'A002', 'A003']);
});

test('parseLookupInput parses commas, spaces, newlines, hyphen ranges, deduplicates, and caps at 500', () => {
  const single = parseLookupInput('005');
  assert.deepEqual(single, { codes: ['005'] });

  // Deduplicates "5", "05", "005" into a single unique ticket
  const dedupedSingle = parseLookupInput('005, 05\n5');
  assert.deepEqual(dedupedSingle, { codes: ['005'] });

  // Mixed codes + range with spaces around hyphen
  const mixed = parseLookupInput('005, 012, 101 - 103\n012 042');
  assert.equal(mixed.error, undefined);
  assert.deepEqual(mixed.codes, ['005', '012', '101', '102', '103', '042']);

  // Enforces 500 cap across combined ranges
  const tooMany = parseLookupInput('1-300, 301-505');
  assert.equal(tooMany.error, 'limit_exceeded');
});

test('lookupTickets finds all matching winners across a batch and sorts by tier rank', () => {
  const parsed = parseLookupInput('101-120, 042, 005');
  assert.equal(parsed.error, undefined);

  const matches = lookupTickets(SAMPLE_DRAW_ENTRIES, parsed.codes);
  assert.ok(matches.length >= 4);
  // Grand Prize (005) first, then First Prize (042, 118), then Consolation Prize (101, 106, 112, 120)
  assert.equal(matches[0].ticketCode, '005');
  assert.equal(matches[1].ticketCode, '042');
  assert.equal(matches[2].ticketCode, '118');
  assert.deepEqual(
    matches.slice(3).map((m) => m.ticketCode),
    ['101', '106', '112', '120']
  );
});
