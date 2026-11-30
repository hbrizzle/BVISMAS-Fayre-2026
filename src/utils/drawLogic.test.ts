import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCacheBustedUrl,
  buildTierSections,
  getLocalizedPrizeName,
  getLocalizedTier,
  getOrderedTierNames,
  isClaimedStatus,
  localizeStatus,
  lookupTicket,
  matchTicketCode,
  normalizeTicketCode,
  parseDrawCsv,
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

test('parseDrawCsv parses 4 columns, quoted commas, BOM, and skips empty Column A rows', () => {
  const csv = [
    '\uFEFFMã số,Hạng giải,Phần quà,Trạng thái',
    '005,Giải Đặc Biệt,"Voucher 1,000,000đ ""VIP""",Chưa nhận',
    ' ,Giải Nhất,iPhone 16,Đã trao',
    ',Giải Nhì,TV 55 inch,Chưa nhận',
    '042,Giải Nhất,iPhone 16 Pro Max,Đã trao',
  ].join('\r\n');

  const parsed = parseDrawCsv(csv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].ticketCode, '005');
  assert.equal(parsed[0].tier, 'Giải Đặc Biệt');
  assert.equal(parsed[0].prizeName, 'Voucher 1,000,000đ "VIP"');
  assert.equal(parsed[0].status, 'Chưa nhận');
  assert.equal(parsed[0].tierEn, undefined);
  assert.equal(parsed[0].prizeNameEn, undefined);
  assert.equal(parsed[1].ticketCode, '042');
  assert.equal(parsed[1].status, 'Đã trao');
});

test('parseDrawCsv supports optional Columns E and F and falls back to Columns B and C when blank', () => {
  const csv = [
    'Mã số,Hạng giải,Phần quà,Trạng thái,Tier EN,Prize EN',
    '001,Giải Đặc Biệt,Chuyến nghỉ dưỡng Phú Quốc,Chưa nhận quà,Grand Prize,Phu Quoc Resort Getaway',
    '002,Giải Nhất,Tai nghe Sony WH-1000XM5,Đã trao giải,,',
    '003,Giải Nhì,Loa Marshall,Chưa nhận,Second Prize,',
  ].join('\n');

  const parsed = parseDrawCsv(csv);
  assert.equal(parsed.length, 3);

  assert.equal(getLocalizedTier(parsed[0], 'en'), 'Grand Prize');
  assert.equal(getLocalizedPrizeName(parsed[0], 'en'), 'Phu Quoc Resort Getaway');
  assert.equal(getLocalizedTier(parsed[0], 'vi'), 'Giải Đặc Biệt');

  // Fallback to B and C when E and F are empty
  assert.equal(getLocalizedTier(parsed[1], 'en'), 'Giải Nhất');
  assert.equal(getLocalizedPrizeName(parsed[1], 'en'), 'Tai nghe Sony WH-1000XM5');

  // Mixed: E present, F empty -> uses E and falls back to C
  assert.equal(getLocalizedTier(parsed[2], 'en'), 'Second Prize');
  assert.equal(getLocalizedPrizeName(parsed[2], 'en'), 'Loa Marshall');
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

test('isClaimedStatus and localizeStatus accurately translate common Vietnamese and English statuses', () => {
  assert.equal(isClaimedStatus('Đã trao'), true);
  assert.equal(isClaimedStatus('Đã nhận quà'), true);
  assert.equal(isClaimedStatus('Đã trao giải'), true);
  assert.equal(isClaimedStatus('Chưa nhận'), false);
  assert.equal(isClaimedStatus('Chưa nhận quà'), false);
  assert.equal(isClaimedStatus('Unclaimed'), false);

  assert.equal(localizeStatus('Chưa nhận', 'en'), 'Unclaimed');
  assert.equal(localizeStatus('Chưa nhận quà', 'en'), 'Unclaimed');
  assert.equal(localizeStatus('Đã nhận', 'en'), 'Claimed');
  assert.equal(localizeStatus('Đã nhận quà', 'en'), 'Claimed');
  assert.equal(localizeStatus('Đã trao giải', 'en'), 'Claimed');
  assert.equal(localizeStatus('Đã trao', 'en'), 'Claimed');
  assert.equal(localizeStatus('Custom Status', 'en'), 'Custom Status');
  assert.equal(localizeStatus('Claimed', 'vi'), 'Đã nhận');
  assert.equal(localizeStatus('Unclaimed', 'vi'), 'Chưa nhận');
});
