import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { EVENT_CONFIG, GOOGLE_SHEET_CSV_URL } from './config/eventConfig';
import { SAMPLE_DRAW_ENTRIES } from './data/sampleData';
import type { DataSourceMode, DrawEntry, LookupResult } from './types/draw';
import {
  buildCacheBustedUrl,
  buildTierSections,
  lookupTicket,
  parseDrawCsv,
} from './utils/drawLogic';
import { EventHeader } from './components/EventHeader';
import { TicketLookupBox } from './components/TicketLookupBox';
import { LookupResultCard } from './components/LookupResultCard';
import { ALL_TIERS_FILTER, PrizeBoard } from './components/PrizeBoard';

function formatVietnameseTime(date: Date): string {
  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export default function App() {
  const [entries, setEntries] = useState<DrawEntry[]>([]);
  const [sourceMode, setSourceMode] = useState<DataSourceMode>(
    GOOGLE_SHEET_CSV_URL.trim() ? 'sheet' : 'sample'
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lastUpdatedText, setLastUpdatedText] = useState<string>('');

  const [query, setQuery] = useState<string>('');
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);
  const [selectedTier, setSelectedTier] = useState<string>(ALL_TIERS_FILTER);

  const resultAnchorRef = useRef<HTMLDivElement | null>(null);

  const loadData = useCallback(
    async (options: { isManualRefresh?: boolean; recheckQuery?: string } = {}) => {
      const { isManualRefresh = false, recheckQuery } = options;

      if (isManualRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setFetchError(null);

      try {
        const csvUrl = GOOGLE_SHEET_CSV_URL.trim();
        let nextEntries: DrawEntry[];

        if (!csvUrl) {
          // Chưa gắn link Google Sheet -> tự động nạp dữ liệu mẫu
          if (isManualRefresh) {
            await new Promise((resolve) => window.setTimeout(resolve, 260));
          }
          nextEntries = SAMPLE_DRAW_ENTRIES;
          setSourceMode('sample');
        } else {
          const requestUrl = buildCacheBustedUrl(csvUrl, Date.now());
          const response = await fetch(requestUrl, {
            method: 'GET',
            cache: 'no-store',
          });
          if (!response.ok) {
            throw new Error(`Không thể tải dữ liệu (mã lỗi ${response.status}).`);
          }
          const csvText = await response.text();
          nextEntries = parseDrawCsv(csvText);
          setSourceMode('sheet');
        }

        setEntries(nextEntries);
        setLastUpdatedText(formatVietnameseTime(new Date()));

        if (recheckQuery && recheckQuery.trim()) {
          const matches = lookupTicket(nextEntries, recheckQuery);
          setLookupResult({
            query: recheckQuery.trim(),
            matched: matches.length > 0,
            entries: matches,
            searchedAt: Date.now(),
          });
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Đã xảy ra lỗi khi tải danh sách trúng thưởng.';
        setFetchError(message);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const tierSections = useMemo(
    () => buildTierSections(entries, EVENT_CONFIG.bulkGridThreshold),
    [entries]
  );

  useEffect(() => {
    if (
      selectedTier !== ALL_TIERS_FILTER &&
      !tierSections.some((section) => section.tier === selectedTier)
    ) {
      setSelectedTier(ALL_TIERS_FILTER);
    }
  }, [selectedTier, tierSections]);

  const executeLookup = useCallback(
    (rawQuery: string, shouldScrollToResult = false) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) {
        setValidationMessage('Vui lòng nhập mã số phiếu của bạn để tra cứu.');
        return;
      }

      setValidationMessage(null);
      const matches = lookupTicket(entries, trimmed);
      setLookupResult({
        query: trimmed,
        matched: matches.length > 0,
        entries: matches,
        searchedAt: Date.now(),
      });

      if (shouldScrollToResult) {
        window.requestAnimationFrame(() => {
          resultAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
    },
    [entries]
  );

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (validationMessage) {
      setValidationMessage(null);
    }
  };

  const handleClear = () => {
    setQuery('');
    setValidationMessage(null);
    setLookupResult(null);
  };

  const handleQuickLookup = (code: string) => {
    setQuery(code);
    executeLookup(code, false);
  };

  const handleSelectTicketFromBoard = (entry: DrawEntry) => {
    setQuery(entry.ticketCode);
    executeLookup(entry.ticketCode, true);
  };

  const handleRefresh = () => {
    void loadData({
      isManualRefresh: true,
      recheckQuery: lookupResult?.query,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        {/* Khu vực Header & Khung tra cứu nổi bật ngay đầu trang */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-5">
            <EventHeader
              announcedCount={entries.length}
              sourceMode={sourceMode}
              lastUpdatedText={lastUpdatedText}
            />
          </div>

          <div className="lg:col-span-7">
            <TicketLookupBox
              query={query}
              onQueryChange={handleQueryChange}
              onSubmit={() => executeLookup(query, false)}
              onClear={handleClear}
              validationMessage={validationMessage}
              sourceMode={sourceMode}
              onQuickLookup={handleQuickLookup}
            />
          </div>
        </div>

        <main className="mt-6 space-y-8 sm:mt-8">
          {/* Thông báo lỗi tải dữ liệu CSV (nếu có) */}
          {fetchError && (
            <div
              role="alert"
              className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-rose-900 sm:flex-row sm:items-center sm:p-5"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C81E3A]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">Không thể cập nhật dữ liệu từ Google Sheets</p>
                  <p className="mt-0.5 text-sm text-rose-800/90">{fetchError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-[#C81E3A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#AE1730] cursor-pointer"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Thử lại</span>
              </button>
            </div>
          )}

          {/* Khung kết quả tra cứu (Trúng thưởng / Chưa trúng) */}
          <div ref={resultAnchorRef}>
            {lookupResult && (
              <LookupResultCard
                result={lookupResult}
                isRefreshing={isRefreshing}
                onRefresh={handleRefresh}
                onDismiss={() => setLookupResult(null)}
              />
            )}
          </div>

          {/* Danh sách đã công bố */}
          {isLoading ? (
            <div
              aria-busy="true"
              aria-label="Đang tải danh sách kết quả"
              className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6"
            >
              <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
              <div className="grid grid-cols-4 gap-2.5 md:grid-cols-6">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="h-11 animate-pulse rounded-xl bg-slate-100" />
                ))}
              </div>
            </div>
          ) : (
            <PrizeBoard
              sections={tierSections}
              totalEntries={entries.length}
              selectedTier={selectedTier}
              onSelectTier={setSelectedTier}
              onRefresh={handleRefresh}
              isRefreshing={isRefreshing}
              activeQuery={lookupResult?.matched ? lookupResult.query : null}
              onSelectTicket={handleSelectTicketFromBoard}
            />
          )}
        </main>

        <footer className="mt-12 border-t border-slate-200/80 pt-6 text-center text-xs text-slate-500">
          <p>
            Kết quả được đối chiếu trực tiếp từ danh sách chính thức của Ban Tổ Chức.
          </p>
        </footer>
      </div>
    </div>
  );
}
