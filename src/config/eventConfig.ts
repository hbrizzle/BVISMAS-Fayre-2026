import type { Language } from '../types/draw';

/**
 * Cấu hình nguồn dữ liệu & thông tin sự kiện.
 *
 * Hướng dẫn gắn Google Sheets:
 * 1. Mở Google Sheets chứa kết quả:
 *    - 4 cột bắt buộc: Cột A = Mã số, Cột B = Hạng giải, Cột C = Phần quà, Cột D = Trạng thái.
 *    - 2 cột tiếng Anh tùy chọn: Cột E = Hạng giải (EN), Cột F = Phần quà (EN). Nếu để trống sẽ tự động dùng Cột B và C.
 * 2. Chọn Tệp (File) -> Chia sẻ (Share) -> Xuất bản lên web (Publish to web) -> chọn định dạng CSV.
 * 3. Dán đường dẫn CSV vào hằng số GOOGLE_SHEET_CSV_URL bên dưới.
 *    Khi để trống (""), ứng dụng sẽ tự động nạp dữ liệu mẫu để xem trước giao diện.
 */
export const GOOGLE_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRZf86JiaNcnDrriCYDiEcbUXMzlh3PcoSHPBKFH1CWN_cJBnqu7C8WMiWkd2ESBE5fMrDYQtvdHmbJ/pub?gid=0&single=true&output=csv';

export const EVENT_CONFIG = {
  /** Ngôn ngữ mặc định khi người dùng truy cập lần đầu ('vi' hoặc 'en') */
  defaultLanguage: 'vi' as Language,
  /** Đường dẫn ảnh banner sự kiện hiển thị đầu trang (để trống để ẩn banner) */
  bannerUrl: '/assets/aistudio/Untitled-2__1__56b18ed9.jpg',
  bannerAlt: {
    vi: 'Banner sự kiện BVISMAS FAYRE 2026',
    en: 'BVISMAS FAYRE 2026 Event Banner',
  },
  /** Đường dẫn ảnh logo sự kiện (để trống sẽ hiển thị chữ BVIS HCMC mặc định) */
  logoUrl: '/assets/aistudio/Horizontal_125mm_cd6daa47.png',
  logoAlt: {
    vi: 'Trường Quốc tế Anh Việt TP. Hồ Chí Minh (BVIS TPHCM)',
    en: 'British Vietnamese International School Ho Chi Minh City (BVIS HCMC)',
  },
  title: {
    vi: 'BVISMAS FAYRE 2026 Raffle',
    en: 'BVISMAS FAYRE 2026 Raffle',
  },
  subtitle: {
    vi: 'BVISMAS FAYRE 2026 Raffle — Tra cứu nhanh phần quà được cập nhật trực tiếp từ ban tổ chức.',
    en: 'BVISMAS FAYRE 2026 Raffle — Instantly check raffle prizes updated live by the Event Organizers.',
  },
  totalEventPrizes: 160,
  /** Hạng giải có từ ngưỡng này trở lên sẽ tự động gom nhóm theo tên quà và hiển thị dạng lưới ô số */
  bulkGridThreshold: 10,
} as const;
