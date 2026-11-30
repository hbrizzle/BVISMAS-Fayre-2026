/**
 * Cấu hình nguồn dữ liệu & thông tin sự kiện.
 *
 * Hướng dẫn gắn Google Sheets:
 * 1. Mở Google Sheets chứa kết quả (4 cột: Cột A = Mã số, Cột B = Hạng giải, Cột C = Phần quà, Cột D = Trạng thái).
 * 2. Chọn Tệp (File) -> Chia sẻ (Share) -> Xuất bản lên web (Publish to web) -> chọn định dạng CSV.
 * 3. Dán đường dẫn CSV vào hằng số GOOGLE_SHEET_CSV_URL bên dưới.
 *    Khi để trống (""), ứng dụng sẽ tự động nạp dữ liệu mẫu để xem trước giao diện.
 */
export const GOOGLE_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRZf86JiaNcnDrriCYDiEcbUXMzlh3PcoSHPBKFH1CWN_cJBnqu7C8WMiWkd2ESBE5fMrDYQtvdHmbJ/pub?gid=0&single=true&output=csv';

export const EVENT_CONFIG = {
  /** Đường dẫn ảnh logo sự kiện (để trống sẽ hiển thị biểu tượng mặc định) */
  logoUrl: '',
  logoAlt: 'Logo sự kiện Gala Tri Ân 2026',
  title: 'Bốc Thăm Trúng Thưởng',
  subtitle: 'Gala Tri Ân Khách Hàng 2026 — Tra cứu nhanh 200 phần quà may mắn được cập nhật trực tiếp từ ban tổ chức.',
  totalEventPrizes: 200,
  /** Hạng giải có từ ngưỡng này trở lên sẽ tự động gom nhóm theo tên quà và hiển thị dạng lưới ô số */
  bulkGridThreshold: 10,
} as const;
