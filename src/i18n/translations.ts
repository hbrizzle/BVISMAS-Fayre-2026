import type { Language } from '../types/draw';

export const LANGUAGE_STORAGE_KEY = 'bvismas_raffle_language';

export interface AppTranslations {
  pageTitle: string;
  eventKicker: (totalPrizes: number) => string;
  announcedSummaryPrefix: string;
  announcedSummarySuffix: (totalPrizes: number) => string;
  updatedAt: (time: string) => string;
  sampleDataNotice: string;
  languageSwitchLabel: string;
  lookupHeading: string;
  lookupExampleHint: string;
  lookupPlaceholder: string;
  clearTicketAria: string;
  lookupButton: string;
  emptyValidation: string;
  quickTryLabel: string;
  winnerKicker: string;
  winnerHeading: string;
  closeResultAria: string;
  ticketNumberLabel: string;
  prizeTierLabel: string;
  prizeNameLabel: string;
  claimStatusLabel: string;
  claimInstructions: string;
  notFoundHeadingBefore: string;
  notFoundHeadingAfter: string;
  notFoundDescriptionBefore: string;
  notFoundDescriptionHighlight: string;
  notFoundDescriptionAfter: string;
  closeNotFoundAria: string;
  refreshButton: string;
  refreshingButton: string;
  announcedListHeading: string;
  announcedListHint: string;
  filterGroupAria: string;
  allTiersLabel: string;
  emptyListTitle: string;
  emptyListDescription: string;
  tierCountLabel: (count: number) => string;
  groupWinnerCountLabel: (count: number) => string;
  claimedLegend: string;
  tapForDetailsLegend: string;
  ticketTileAria: (code: string, tier: string, prize: string, status: string) => string;
  loadingAria: string;
  fetchErrorTitle: string;
  fetchHttpError: (status: number) => string;
  fetchGenericError: string;
  retryButton: string;
  footerDisclaimer: string;
}

export const TRANSLATIONS: Record<Language, AppTranslations> = {
  vi: {
    pageTitle: 'BVISMAS FAYRE 2026 Raffle — Tra Cứu Kết Quả Bốc Thăm',
    eventKicker: (totalPrizes) => `Sự kiện ${totalPrizes} phần quà`,
    announcedSummaryPrefix: 'Đã công bố',
    announcedSummarySuffix: () => 'giải',
    updatedAt: (time) => `Cập nhật lúc ${time}`,
    sampleDataNotice: 'Đang hiển thị dữ liệu mẫu để xem trước',
    languageSwitchLabel: 'Chuyển đổi ngôn ngữ',
    lookupHeading: 'Nhập mã số phiếu của bạn',
    lookupExampleHint: 'VD: 5, 05 hoặc 005',
    lookupPlaceholder: 'Nhập số phiếu (vd: 005)...',
    clearTicketAria: 'Xóa mã số đã nhập',
    lookupButton: 'Tra cứu',
    emptyValidation: 'Vui lòng nhập mã số phiếu của bạn để tra cứu.',
    quickTryLabel: 'Thử nhanh:',
    winnerKicker: 'Xác nhận trúng thưởng',
    winnerHeading: 'Chúc mừng bạn đã trúng thưởng!',
    closeResultAria: 'Đóng thông báo kết quả',
    ticketNumberLabel: 'Mã số phiếu',
    prizeTierLabel: 'Hạng giải',
    prizeNameLabel: 'Tên phần quà',
    claimStatusLabel: 'Trạng thái nhận quà',
    claimInstructions:
      'Quý khách vui lòng mang theo cuống phiếu gốc có mã số khớp với kết quả trên đến bàn Lễ tân / Ban tổ chức để làm thủ tục nhận quà.',
    notFoundHeadingBefore: 'Mã phiếu',
    notFoundHeadingAfter: 'chưa trúng thưởng',
    notFoundDescriptionBefore:
      'Rất tiếc, mã số này hiện chưa có tên trong danh sách đã công bố. Nếu chương trình vẫn đang tiếp tục quay số, quý khách vui lòng bấm',
    notFoundDescriptionHighlight: 'Cập nhật mới nhất',
    notFoundDescriptionAfter: 'để kiểm tra lại các giải vừa bốc thăm.',
    closeNotFoundAria: 'Đóng thông báo chưa trúng',
    refreshButton: 'Cập nhật mới nhất',
    refreshingButton: 'Đang cập nhật...',
    announcedListHeading: 'Danh sách kết quả đã công bố',
    announcedListHint:
      'Chạm vào bất kỳ mã số nào bên dưới để xem chi tiết phần quà và trạng thái nhận giải.',
    filterGroupAria: 'Lọc kết quả theo hạng giải',
    allTiersLabel: 'Tất cả',
    emptyListTitle: 'Chưa có kết quả nào được công bố',
    emptyListDescription:
      'Ban tổ chức sẽ cập nhật liên tục ngay khi bắt đầu quay số. Vui lòng bấm Cập nhật mới nhất sau ít phút.',
    tierCountLabel: (count) => `${count} giải`,
    groupWinnerCountLabel: (count) => `${count} mã trúng`,
    claimedLegend: 'Đã trao quà',
    tapForDetailsLegend: 'Bấm vào mã số để tra chi tiết',
    ticketTileAria: (code, tier, prize, status) => `Mã số ${code}, ${tier}, ${prize}, ${status}`,
    loadingAria: 'Đang tải danh sách kết quả',
    fetchErrorTitle: 'Không thể cập nhật dữ liệu từ Google Sheets',
    fetchHttpError: (status) => `Không thể tải dữ liệu (mã lỗi ${status}).`,
    fetchGenericError: 'Đã xảy ra lỗi khi tải danh sách trúng thưởng.',
    retryButton: 'Thử lại',
    footerDisclaimer: 'Kết quả được đối chiếu trực tiếp từ danh sách chính thức của Ban Tổ Chức.',
  },
  en: {
    pageTitle: 'BVISMAS FAYRE 2026 Raffle — Check Winning Numbers',
    eventKicker: (totalPrizes) => `${totalPrizes}-Prize Raffle Event`,
    announcedSummaryPrefix: 'Announced',
    announcedSummarySuffix: (totalPrizes) => (totalPrizes === 1 ? 'prize' : 'prizes'),
    updatedAt: (time) => `Updated at ${time}`,
    sampleDataNotice: 'Showing sample data preview',
    languageSwitchLabel: 'Switch language',
    lookupHeading: 'Enter your raffle ticket number',
    lookupExampleHint: 'e.g. 5, 05 or 005',
    lookupPlaceholder: 'Enter ticket number (e.g. 005)...',
    clearTicketAria: 'Clear ticket number',
    lookupButton: 'Check',
    emptyValidation: 'Please enter your ticket number to check.',
    quickTryLabel: 'Quick try:',
    winnerKicker: 'Winning ticket confirmed',
    winnerHeading: "Congratulations! You've won!",
    closeResultAria: 'Close result notice',
    ticketNumberLabel: 'Ticket Number',
    prizeTierLabel: 'Prize Tier',
    prizeNameLabel: 'Prize',
    claimStatusLabel: 'Claim Status',
    claimInstructions:
      'Please bring your original raffle ticket stub matching the winning number above to the Reception Desk / Event Organizers to claim your prize.',
    notFoundHeadingBefore: 'Ticket',
    notFoundHeadingAfter: "hasn't won yet",
    notFoundDescriptionBefore:
      'Sorry, this ticket number is not in the announced results yet. If the raffle draw is still in progress, please tap',
    notFoundDescriptionHighlight: 'Refresh',
    notFoundDescriptionAfter: 'to check the latest winning numbers.',
    closeNotFoundAria: 'Close not-found notice',
    refreshButton: 'Refresh',
    refreshingButton: 'Refreshing...',
    announcedListHeading: 'Announced Results',
    announcedListHint: 'Tap any ticket number below to view prize details and claim status.',
    filterGroupAria: 'Filter results by prize tier',
    allTiersLabel: 'All',
    emptyListTitle: 'No results announced yet',
    emptyListDescription:
      'Winning numbers will be posted live once the draw begins. Please tap Refresh again shortly.',
    tierCountLabel: (count) => (count === 1 ? '1 prize' : `${count} prizes`),
    groupWinnerCountLabel: (count) => (count === 1 ? '1 winner' : `${count} winners`),
    claimedLegend: 'Claimed',
    tapForDetailsLegend: 'Tap a number for details',
    ticketTileAria: (code, tier, prize, status) => `Ticket ${code}, ${tier}, ${prize}, ${status}`,
    loadingAria: 'Loading raffle results',
    fetchErrorTitle: 'Unable to load results from Google Sheets',
    fetchHttpError: (status) => `Unable to load data (HTTP ${status}).`,
    fetchGenericError: 'An error occurred while loading the raffle results.',
    retryButton: 'Try again',
    footerDisclaimer: 'Results are verified directly against the official Event Organizers list.',
  },
};
