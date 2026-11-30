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
  winnerHeading: (code: string) => string;
  winnerSubtitle: (code: string) => string;
  closeResultAria: string;
  ticketNumberLabel: string;
  prizeTierLabel: string;
  prizeNameLabel: string;
  claimInstructions: string;
  notFoundHeadingBefore: string;
  notFoundHeadingAfter: string;
  notFoundDescriptionBefore: string;
  notFoundDescriptionAfter: string;
  retryLuckButton: string;
  retryingLuckButton: string;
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
  tapForDetailsLegend: string;
  ticketTileAria: (code: string, tier: string, prize: string) => string;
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
    winnerHeading: (code) => `🎅🎉 Ho ho ho! Mã số ${code} trúng thưởng rồi!`,
    winnerSubtitle: (code) => `Một món quà Giáng sinh đang chờ chủ nhân ${code}! 🎁`,
    closeResultAria: 'Đóng thông báo kết quả',
    ticketNumberLabel: 'Mã số phiếu',
    prizeTierLabel: 'Hạng giải',
    prizeNameLabel: 'Tên phần quà',
    claimInstructions:
      'Vui lòng mang theo cuống phiếu gốc có mã số khớp với kết quả đến khu vực nhận thưởng ngay trước sân khấu để nhận quà nhé!',
    notFoundHeadingBefore: '🎄🍀 Mã số ',
    notFoundHeadingAfter: ' ơi, lần này mình chưa trúng thưởng rồi!',
    notFoundDescriptionBefore:
      'Vận may mùa Giáng sinh vẫn còn ở phía trước! Các lượt quay vẫn đang tiếp tục, biết đâu ',
    notFoundDescriptionAfter: ' sẽ là mã số được gọi tên tiếp theo. 🎁',
    retryLuckButton: 'Tiếp tục thử vận may!',
    retryingLuckButton: 'Đang kiểm tra...',
    closeNotFoundAria: 'Đóng thông báo chưa trúng',
    refreshButton: 'Cập nhật mới nhất',
    refreshingButton: 'Đang cập nhật...',
    announcedListHeading: 'Danh sách kết quả đã công bố',
    announcedListHint: 'Chạm vào bất kỳ mã số nào bên dưới để xem chi tiết phần quà.',
    filterGroupAria: 'Lọc kết quả theo hạng giải',
    allTiersLabel: 'Tất cả',
    emptyListTitle: 'Chưa có kết quả nào được công bố',
    emptyListDescription:
      'Ban tổ chức sẽ cập nhật liên tục ngay khi bắt đầu quay số. Vui lòng bấm Cập nhật mới nhất sau ít phút.',
    tierCountLabel: (count) => `${count} giải`,
    groupWinnerCountLabel: (count) => `${count} mã trúng`,
    tapForDetailsLegend: 'Bấm vào mã số để tra chi tiết',
    ticketTileAria: (code, tier, prize) => `Mã số ${code}, ${tier}, ${prize}`,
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
    winnerHeading: (code) => `🎅🎉 Ho ho ho! Ticket ${code} is a winner!`,
    winnerSubtitle: (code) => `A Christmas gift is waiting for ticket ${code}! 🎁`,
    closeResultAria: 'Close result notice',
    ticketNumberLabel: 'Ticket Number',
    prizeTierLabel: 'Prize Tier',
    prizeNameLabel: 'Prize',
    claimInstructions:
      'Please bring your original ticket stub with the matching number to the prize collection area right in front of the stage to claim your gift!',
    notFoundHeadingBefore: '🎄🍀 Ticket ',
    notFoundHeadingAfter: ', no luck this time!',
    notFoundDescriptionBefore:
      'Christmas luck is still ahead! The draws are still going — who knows, ',
    notFoundDescriptionAfter: ' might be the next number called! 🎁',
    retryLuckButton: 'Keep trying your luck!',
    retryingLuckButton: 'Checking...',
    closeNotFoundAria: 'Close not-found notice',
    refreshButton: 'Refresh',
    refreshingButton: 'Refreshing...',
    announcedListHeading: 'Announced Results',
    announcedListHint: 'Tap any ticket number below to view prize details.',
    filterGroupAria: 'Filter results by prize tier',
    allTiersLabel: 'All',
    emptyListTitle: 'No results announced yet',
    emptyListDescription:
      'Winning numbers will be posted live once the draw begins. Please tap Refresh again shortly.',
    tierCountLabel: (count) => (count === 1 ? '1 prize' : `${count} prizes`),
    groupWinnerCountLabel: (count) => (count === 1 ? '1 winner' : `${count} winners`),
    tapForDetailsLegend: 'Tap a number for details',
    ticketTileAria: (code, tier, prize) => `Ticket ${code}, ${tier}, ${prize}`,
    loadingAria: 'Loading raffle results',
    fetchErrorTitle: 'Unable to load results from Google Sheets',
    fetchHttpError: (status) => `Unable to load data (HTTP ${status}).`,
    fetchGenericError: 'An error occurred while loading the raffle results.',
    retryButton: 'Try again',
    footerDisclaimer: 'Results are verified directly against the official Event Organizers list.',
  },
};
