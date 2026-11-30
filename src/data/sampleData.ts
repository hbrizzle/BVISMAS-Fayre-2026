import type { DrawEntry } from '../types/draw';

/**
 * Dữ liệu mẫu dùng khi GOOGLE_SHEET_CSV_URL đang để trống:
 * - 1 Giải Đặc Biệt
 * - 2 Giải Nhất
 * - 3 Giải Nhì
 * - 5 Giải Ba
 * - 30 Giải Khuyến Khích (chia thành 3 nhóm tên quà để xem trước lưới gom nhóm)
 */
export const SAMPLE_DRAW_ENTRIES: DrawEntry[] = [
  // Giải Đặc Biệt (1 giải)
  {
    id: 'sample-1',
    ticketCode: '005',
    tier: 'Giải Đặc Biệt',
    tierEn: 'Grand Prize',
    prizeName: 'Xe máy Honda SH 160i Phiên bản Đặc biệt',
    prizeNameEn: 'Honda SH 160i Special Edition Motorbike',
    status: 'Chưa nhận',
  },

  // Giải Nhất (2 giải)
  {
    id: 'sample-2',
    ticketCode: '042',
    tier: 'Giải Nhất',
    tierEn: 'First Prize',
    prizeName: 'iPhone 16 Pro Max 256GB Titan Sa Mạc',
    prizeNameEn: 'iPhone 16 Pro Max 256GB Desert Titanium',
    status: 'Đã trao',
  },
  {
    id: 'sample-3',
    ticketCode: '118',
    tier: 'Giải Nhất',
    tierEn: 'First Prize',
    prizeName: 'iPhone 16 Pro Max 256GB Titan Sa Mạc',
    prizeNameEn: 'iPhone 16 Pro Max 256GB Desert Titanium',
    status: 'Chưa nhận',
  },

  // Giải Nhì (3 giải)
  {
    id: 'sample-4',
    ticketCode: '019',
    tier: 'Giải Nhì',
    tierEn: 'Second Prize',
    prizeName: 'Smart TV OLED 55 inch 4K',
    prizeNameEn: '55-inch 4K OLED Smart TV',
    status: 'Đã trao',
  },
  {
    id: 'sample-5',
    ticketCode: '087',
    tier: 'Giải Nhì',
    tierEn: 'Second Prize',
    prizeName: 'Smart TV OLED 55 inch 4K',
    prizeNameEn: '55-inch 4K OLED Smart TV',
    status: 'Chưa nhận',
  },
  {
    id: 'sample-6',
    ticketCode: '154',
    tier: 'Giải Nhì',
    tierEn: 'Second Prize',
    prizeName: 'Smart TV OLED 55 inch 4K',
    prizeNameEn: '55-inch 4K OLED Smart TV',
    status: 'Chưa nhận',
  },

  // Giải Ba (5 giải)
  {
    id: 'sample-7',
    ticketCode: '012',
    tier: 'Giải Ba',
    tierEn: 'Third Prize',
    prizeName: 'Máy lọc không khí Dyson Purifier',
    prizeNameEn: 'Dyson Air Purifier',
    status: 'Đã trao',
  },
  {
    id: 'sample-8',
    ticketCode: '063',
    tier: 'Giải Ba',
    tierEn: 'Third Prize',
    prizeName: 'Máy lọc không khí Dyson Purifier',
    prizeNameEn: 'Dyson Air Purifier',
    status: 'Đã trao',
  },
  {
    id: 'sample-9',
    ticketCode: '095',
    tier: 'Giải Ba',
    tierEn: 'Third Prize',
    prizeName: 'Nồi chiên không dầu Philips XXL',
    prizeNameEn: 'Philips XXL Airfryer',
    status: 'Chưa nhận',
  },
  {
    id: 'sample-10',
    ticketCode: '136',
    tier: 'Giải Ba',
    tierEn: 'Third Prize',
    prizeName: 'Nồi chiên không dầu Philips XXL',
    prizeNameEn: 'Philips XXL Airfryer',
    status: 'Chưa nhận',
  },
  {
    id: 'sample-11',
    ticketCode: '179',
    tier: 'Giải Ba',
    tierEn: 'Third Prize',
    prizeName: 'Nồi chiên không dầu Philips XXL',
    prizeNameEn: 'Philips XXL Airfryer',
    status: 'Đã trao',
  },

  // 30 Giải Khuyến Khích (3 nhóm quà)
  // Nhóm 1: 12 giải Bình giữ nhiệt Lock&Lock 750ml
  ...[
    '003', '008', '015', '024', '031', '039',
    '048', '056', '067', '074', '082', '091',
  ].map((code, idx) => ({
    id: `sample-kk-1-${idx + 1}`,
    ticketCode: code,
    tier: 'Giải Khuyến Khích',
    tierEn: 'Consolation Prize',
    prizeName: 'Bình giữ nhiệt Lock&Lock 750ml',
    prizeNameEn: 'Lock&Lock 750ml Insulated Tumbler',
    status: idx % 3 === 0 ? 'Đã trao' : 'Chưa nhận',
  })),

  // Nhóm 2: 10 giải Voucher mua sắm 500.000đ
  ...[
    '101', '106', '112', '120', '128',
    '133', '141', '147', '152', '160',
  ].map((code, idx) => ({
    id: `sample-kk-2-${idx + 1}`,
    ticketCode: code,
    tier: 'Giải Khuyến Khích',
    tierEn: 'Consolation Prize',
    prizeName: 'Voucher mua sắm 500.000đ',
    prizeNameEn: '500,000 VND Shopping Voucher',
    status: idx % 2 === 0 ? 'Chưa nhận' : 'Đã trao',
  })),

  // Nhóm 3: 8 giải Bộ ấm trà gốm sứ Minh Long
  ...[
    '165', '171', '176', '182',
    '188', '191', '195', '199',
  ].map((code, idx) => ({
    id: `sample-kk-3-${idx + 1}`,
    ticketCode: code,
    tier: 'Giải Khuyến Khích',
    tierEn: 'Consolation Prize',
    prizeName: 'Bộ ấm trà gốm sứ Minh Long',
    prizeNameEn: 'Minh Long Porcelain Tea Set',
    status: idx < 3 ? 'Đã trao' : 'Chưa nhận',
  })),
];
