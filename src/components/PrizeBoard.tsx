import { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import type { AppTranslations } from '../i18n/translations';
import type { DrawEntry, Language, TierSection } from '../types/draw';
import { getLocalizedPrizeName, normalizeTicketCode } from '../utils/drawLogic';

interface PrizeBoardProps {
  language: Language;
  t: AppTranslations;
  sections: TierSection[];
  autoTranslations: Record<string, string>;
  totalEntries: number;
  selectedTier: string;
  onSelectTier: (tier: string) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  highlightedCodes: string[];
  onSelectTicket: (entry: DrawEntry) => void;
}

export const ALL_TIERS_FILTER = '__ALL__';

export function PrizeBoard({
  language,
  t,
  sections,
  autoTranslations,
  totalEntries,
  selectedTier,
  onSelectTier,
  onRefresh,
  isRefreshing,
  highlightedCodes,
  onSelectTicket,
}: PrizeBoardProps) {
  const highlightedNormalizedSet = useMemo(() => {
    const set = new Set<string>();
    for (const code of highlightedCodes) {
      const norm = normalizeTicketCode(code);
      if (norm) set.add(norm);
    }
    return set;
  }, [highlightedCodes]);

  const visibleSections =
    selectedTier === ALL_TIERS_FILTER
      ? sections
      : sections.filter((section) => section.tier === selectedTier);

  return (
    <section aria-labelledby="announced-list-heading" className="space-y-5">
      {/* Tiêu đề danh sách & nút cập nhật */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="announced-list-heading"
            className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl"
          >
            {t.announcedListHeading}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{t.announcedListHint}</p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-slate-400 hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] sm:w-auto whitespace-nowrap cursor-pointer"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isRefreshing ? t.refreshingButton : t.refreshButton}</span>
        </button>
      </div>

      {/* Thanh nút lọc theo hạng giải */}
      <div
        role="group"
        aria-label={t.filterGroupAria}
        className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
      >
        <button
          type="button"
          aria-pressed={selectedTier === ALL_TIERS_FILTER}
          onClick={() => onSelectTier(ALL_TIERS_FILTER)}
          className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] cursor-pointer ${
            selectedTier === ALL_TIERS_FILTER
              ? 'bg-slate-900 text-white shadow-sm'
              : 'border border-slate-200/90 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
          }`}
        >
          <span>{t.allTiersLabel}</span>
          <span
            className={`tabular-nums text-xs ${
              selectedTier === ALL_TIERS_FILTER ? 'text-slate-300' : 'text-slate-400'
            }`}
          >
            ({totalEntries})
          </span>
        </button>

        {sections.map((section) => {
          const isActive = selectedTier === section.tier;
          return (
            <button
              key={section.tier}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectTier(section.tier)}
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] cursor-pointer ${
                isActive
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200/90 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <span>{section.displayTier}</span>
              <span
                className={`tabular-nums text-xs ${
                  isActive ? 'text-slate-300' : 'text-slate-400'
                }`}
              >
                ({section.totalCount})
              </span>
            </button>
          );
        })}
      </div>

      {/* Nội dung các hạng giải */}
      {visibleSections.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-900">{t.emptyListTitle}</p>
          <p className="mt-1.5 text-sm text-slate-500">{t.emptyListDescription}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleSections.map((section) => (
            <TierSectionBlock
              key={section.tier}
              language={language}
              t={t}
              section={section}
              autoTranslations={autoTranslations}
              highlightedNormalizedSet={highlightedNormalizedSet}
              onSelectTicket={onSelectTicket}
            />
          ))}
        </div>
      )}
    </section>
  );
}

interface TierSectionBlockProps {
  language: Language;
  t: AppTranslations;
  section: TierSection;
  autoTranslations: Record<string, string>;
  highlightedNormalizedSet: ReadonlySet<string>;
  onSelectTicket: (entry: DrawEntry) => void;
}

function TierSectionBlock({
  language,
  t,
  section,
  autoTranslations,
  highlightedNormalizedSet,
  onSelectTicket,
}: TierSectionBlockProps) {
  const isGrandPrize = /đặc\s*biệt|dac\s*biet|grand|special/i.test(
    `${section.tier} ${section.displayTier}`
  );

  return (
    <div
      data-testid={`tier-section-${section.tier}`}
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
    >
      {/* Tiêu đề hạng giải */}
      <div
        className={`flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6 ${
          isGrandPrize
            ? 'border-amber-200/80 bg-amber-50/50'
            : 'border-slate-100 bg-slate-50/60'
        }`}
      >
        <h3
          className={`text-base font-bold tracking-tight sm:text-lg ${
            isGrandPrize ? 'text-[#9A3412]' : 'text-slate-900'
          }`}
        >
          {section.displayTier}
        </h3>
        <span className="text-xs font-medium text-slate-500 tabular-nums sm:text-sm">
          {t.tierCountLabel(section.totalCount)}
        </span>
      </div>

      {/* Hạng giải lớn (< 10 giải): hiển thị dạng danh sách chi tiết */}
      {!section.isBulkGrid ? (
        <div
          className={
            section.entries.length > 1
              ? '-mb-px grid grid-cols-1 divide-y divide-slate-100 lg:grid-cols-2 lg:divide-y-0'
              : 'divide-y divide-slate-100'
          }
        >
          {section.entries.map((entry, idx) => {
            const displayPrize = getLocalizedPrizeName(entry, language, autoTranslations);
            const isHighlighted = highlightedNormalizedSet.has(
              normalizeTicketCode(entry.ticketCode)
            );
            const lgBorderClasses =
              section.entries.length > 1
                ? `lg:border-b lg:border-slate-100 ${idx % 2 === 1 ? 'lg:border-l' : ''}`
                : '';

            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelectTicket(entry)}
                className={`flex min-h-[64px] w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-slate-50/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C81E3A] sm:px-6 cursor-pointer ${lgBorderClasses} ${
                  isHighlighted ? 'bg-amber-50/80 hover:bg-amber-50' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                  <span
                    className={`flex h-11 min-w-[64px] shrink-0 items-center justify-center rounded-xl font-mono text-base font-bold tracking-wider tabular-nums ${
                      isHighlighted
                        ? 'bg-[#C81E3A] text-white'
                        : isGrandPrize
                        ? 'bg-amber-100/90 text-[#9A3412]'
                        : 'bg-slate-100 text-slate-900'
                    }`}
                  >
                    {entry.ticketCode}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 sm:text-[15px]">
                      {displayPrize}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        /* Hạng giải có >= 10 giải: tự động gom nhóm theo từng tên quà + lưới ô số 4 cột mobile / 6 cột desktop */
        <div className="divide-y divide-slate-100">
          {section.prizeGroups.map((group) => (
            <div
              key={group.prizeName}
              data-testid="bulk-prize-group"
              className="px-4 py-4 sm:px-6 sm:py-5"
            >
              <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-900 sm:text-[15px]">
                  {group.prizeName}
                </h4>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {t.groupWinnerCountLabel(group.entries.length)}
                </span>
              </div>

              <div
                data-testid="bulk-ticket-grid"
                className="grid grid-cols-4 gap-2 sm:gap-2.5 md:grid-cols-6"
              >
                {group.entries.map((entry) => {
                  const isHighlighted = highlightedNormalizedSet.has(
                    normalizeTicketCode(entry.ticketCode)
                  );

                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => onSelectTicket(entry)}
                      aria-label={t.ticketTileAria(
                        entry.ticketCode,
                        section.displayTier,
                        group.prizeName
                      )}
                      className={`relative flex min-h-[44px] items-center justify-center rounded-xl border font-mono text-sm font-semibold tracking-wide tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] sm:text-[15px] cursor-pointer ${
                        isHighlighted
                          ? 'border-[#C81E3A] bg-[#C81E3A] text-white shadow-sm'
                          : 'border-slate-200/90 bg-[#F9FAFB] text-slate-900 hover:border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      <span>{entry.ticketCode}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Chú thích nhỏ gọn cho lưới ô số */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 bg-slate-50/50 px-4 py-2.5 text-xs text-slate-500 sm:px-6">
            <span>{t.tapForDetailsLegend}</span>
          </div>
        </div>
      )}
    </div>
  );
}
