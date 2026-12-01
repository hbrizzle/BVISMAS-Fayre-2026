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
  lookupModeAria: string;
  lookupTabCodes: string;
  lookupTabRange: string;
  lookupExampleHint: string;
  lookupRangeHint: string;
  lookupRangeCountPreview: (count: number) => string;
  lookupPlaceholder: string;
  rangeFromLabel: string;
  rangeToLabel: string;
  rangeFromPlaceholder: string;
  rangeToPlaceholder: string;
  clearTicketAria: string;
  clearRangeAria: string;
  lookupButton: string;
  emptyValidation: string;
  rangeIncompleteValidation: string;
  rangeInvalidValidation: string;
  limitExceededValidation: (max: number) => string;
  quickTryLabel: string;
  winnerKicker: string;
  winnerHeading: (code: string) => string;
  winnerSubtitle: (code: string) => string;
  multiWinnerHeading: (winCount: number, totalChecked: number) => string;
  closeResultAria: string;
  ticketNumberLabel: string;
  prizeTierLabel: string;
  prizeNameLabel: string;
  claimInstructions: string;
  notFoundHeadingBefore: string;
  notFoundHeadingAfter: string;
  notFoundDescriptionBefore: string;
  notFoundDescriptionAfter: string;
  multiNotFoundHeading: (totalChecked: number) => string;
  multiNotFoundDescription: string;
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
    lookupModeAria: 'Chọn cách tra cứu mã số',
    lookupTabCodes: 'Tra mã số',
    lookupTabRange: 'Tra theo dải số',
    lookupExampleHint: '1 số hoặc nhiều số (tối đa 500)',
    lookupRangeHint: 'Tra nhanh dải vé liên tiếp (tối đa 500)',
    lookupRangeCountPreview: (count) => `${count} mã số`,
    lookupPlaceholder: 'VD: 005 hoặc 005, 012, 101-150',
    rangeFromLabel: 'Từ số',
    rangeToLabel: 'Đến số',
    rangeFromPlaceholder: 'VD: 0101',
    rangeToPlaceholder: 'VD: 0150',
    clearTicketAria: 'Xóa mã số đã nhập',
    clearRangeAria: 'Xóa dải số đã nhập',
    lookupButton: 'Tra cứu',
    emptyValidation: 'Vui lòng nhập mã số phiếu của bạn để tra cứu.',
    rangeIncompleteValidation: 'Vui lòng nhập đầy đủ cả "Từ số" và "Đến số" để tra cứu.',
    rangeInvalidValidation: 'Dải số chưa hợp lệ. Vui lòng nhập số bắt đầu nhỏ hơn hoặc bằng số kết thúc.',
    limitExceededValidation: (max) =>
      `Vui lòng tra tối đa ${max} mã số mỗi lần để tránh làm chậm thiết bị.`,
    quickTryLabel: 'Thử nhanh:',
    winnerKicker: 'Xác nhận trúng thưởng',
    winnerHeading: (code) => `🎅🎉 Ho ho ho! Mã số ${code} trúng thưởng rồi!`,
    winnerSubtitle: (code) => `Một món quà Giáng sinh đang chờ chủ nhân ${code}! 🎁`,
    multiWinnerHeading: (winCount, totalChecked) =>
      `🎅🎉 Ho ho ho! Chúc mừng! Tìm thấy ${winCount} mã trúng thưởng trong ${totalChecked} mã đã tra!`,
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
    multiNotFoundHeading: (totalChecked) =>
      `🎄🍀 Đã kiểm tra ${totalChecked} mã số, lần này mình chưa trúng thưởng rồi!`,
    multiNotFoundDescription:
      'Vận may mùa Giáng sinh vẫn còn ở phía trước! Các lượt quay vẫn đang tiếp tục, biết đâu xấp vé của bạn sẽ được gọi tên tiếp theo. 🎁',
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
    lookupModeAria: 'Select ticket lookup mode',
    lookupTabCodes: 'By Ticket',
    lookupTabRange: 'By Range',
    lookupExampleHint: 'Single or multiple (max 500)',
    lookupRangeHint: 'Check consecutive tickets (max 500)',
    lookupRangeCountPreview: (count) => (count === 1 ? '1 ticket' : `${count} tickets`),
    lookupPlaceholder: 'e.g. 005 or 005, 012, 101-150',
    rangeFromLabel: 'From',
    rangeToLabel: 'To',
    rangeFromPlaceholder: 'e.g. 0101',
    rangeToPlaceholder: 'e.g. 0150',
    clearTicketAria: 'Clear ticket number',
    clearRangeAria: 'Clear ticket range',
    lookupButton: 'Check',
    emptyValidation: 'Please enter your ticket number to check.',
    rangeIncompleteValidation: 'Please enter both "From" and "To" ticket numbers.',
    rangeInvalidValidation: 'Invalid ticket range. The start number must be less than or equal to the end number.',
    limitExceededValidation: (max) =>
      `Please check up to ${max} tickets at a time to keep your device fast.`,
    quickTryLabel: 'Quick try:',
    winnerKicker: 'Winning ticket confirmed',
    winnerHeading: (code) => `🎅🎉 Ho ho ho! Ticket ${code} is a winner!`,
    winnerSubtitle: (code) => `A Christmas gift is waiting for ticket ${code}! 🎁`,
    multiWinnerHeading: (winCount, totalChecked) =>
      `🎅🎉 Ho ho ho! Congrats! Found ${winCount} winning ticket(s) out of ${totalChecked} checked!`,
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
    multiNotFoundHeading: (totalChecked) =>
      `🎄🍀 Checked ${totalChecked} tickets, no luck this time!`,
    multiNotFoundDescription:
      'Christmas luck is still ahead! The draws are still going — your tickets might be called next! 🎁',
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
