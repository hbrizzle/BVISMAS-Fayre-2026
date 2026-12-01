import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { EVENT_CONFIG, GOOGLE_SHEET_CSV_URL } from './config/eventConfig';
import { SAMPLE_DRAW_ENTRIES } from './data/sampleData';
import { LANGUAGE_STORAGE_KEY, TRANSLATIONS } from './i18n/translations';
import type {
  DataSourceMode,
  DrawEntry,
  Language,
  LookupMode,
  LookupResult,
  LookupValidationError,
} from './types/draw';
import {
  MAX_LOOKUP_TICKETS,
  buildCacheBustedUrl,
  buildTierSections,
  expandTicketRange,
  lookupTickets,
  parseDrawCsv,
  parseLookupInput,
} from './utils/drawLogic';
import {
  collectUntranslatedTexts,
  loadTranslationCache,
  saveTranslationCache,
  translateTextsInBatches,
  type TranslationCache,
} from './utils/autoTranslate';
import { EventBanner } from './components/EventBanner';
import { TopBrandBar } from './components/TopBrandBar';
import { EventHeader } from './components/EventHeader';
import { TicketLookupBox } from './components/TicketLookupBox';
import { LookupResultCard } from './components/LookupResultCard';
import { ALL_TIERS_FILTER, PrizeBoard } from './components/PrizeBoard';

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'vi' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted iframe/private modes
  }
  return EVENT_CONFIG.defaultLanguage;
}

function formatClockTime(date: Date, language: Language): string {
  return date.toLocaleTimeString(language === 'en' ? 'en-GB' : 'vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

type FetchErrorState =
  | { kind: 'http'; status: number }
  | { kind: 'custom'; message: string }
  | { kind: 'generic' }
  | null;

export default function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const t = TRANSLATIONS[language];

  const [entries, setEntries] = useState<DrawEntry[]>([]);
  const [sourceMode, setSourceMode] = useState<DataSourceMode>(
    GOOGLE_SHEET_CSV_URL.trim() ? 'sheet' : 'sample'
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isRetryingLookup, setIsRetryingLookup] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<FetchErrorState>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);

  const [lookupMode, setLookupMode] = useState<LookupMode>('codes');
  const [query, setQuery] = useState<string>('');
  const [rangeFrom, setRangeFrom] = useState<string>('');
  const [rangeTo, setRangeTo] = useState<string>('');
  const [validationError, setValidationError] = useState<LookupValidationError | null>(null);
  const [lookupResult, setLookupResult] = useState<LookupResult | null>(null);
  const [selectedTier, setSelectedTier] = useState<string>(ALL_TIERS_FILTER);
  const [autoTranslations, setAutoTranslations] = useState<TranslationCache>(() =>
    loadTranslationCache()
  );

  const resultAnchorRef = useRef<HTMLDivElement | null>(null);
  const autoTranslationsRef = useRef<TranslationCache>(autoTranslations);
  autoTranslationsRef.current = autoTranslations;
  const attemptedTranslationKeysRef = useRef<Set<string>>(new Set());

  const handleLanguageChange = useCallback((nextLang: Language) => {
    setLanguage(nextLang);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t.pageTitle;
  }, [language, t.pageTitle]);

  interface RecheckRequest {
    mode: LookupMode;
    query: string;
    checkedCodes: string[];
    rangeFrom?: string;
    rangeTo?: string;
  }

  const loadData = useCallback(
    async (
      options: {
        isManualRefresh?: boolean;
        recheck?: RecheckRequest | null;
        minDurationMs?: number;
      } = {}
    ) => {
      const { isManualRefresh = false, recheck, minDurationMs = 0 } = options;
      const startedAt = Date.now();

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
            setFetchError({ kind: 'http', status: response.status });
            return;
          }
          const csvText = await response.text();
          nextEntries = parseDrawCsv(csvText);
          setSourceMode('sheet');
        }

        if (minDurationMs > 0) {
          const elapsed = Date.now() - startedAt;
          if (elapsed < minDurationMs) {
            await new Promise((resolve) => window.setTimeout(resolve, minDurationMs - elapsed));
          }
        }

        setEntries(nextEntries);
        setLastUpdatedAt(new Date());

        if (recheck && recheck.checkedCodes.length > 0) {
          const matches = lookupTickets(nextEntries, recheck.checkedCodes);
          setLookupResult({
            mode: recheck.mode,
            query: recheck.query,
            checkedCodes: recheck.checkedCodes,
            totalChecked: recheck.checkedCodes.length,
            matched: matches.length > 0,
            entries: matches,
            searchedAt: Date.now(),
            ...(recheck.rangeFrom ? { rangeFrom: recheck.rangeFrom } : {}),
            ...(recheck.rangeTo ? { rangeTo: recheck.rangeTo } : {}),
          });
        }
      } catch (err) {
        if (err instanceof Error && err.message) {
          setFetchError({ kind: 'custom', message: err.message });
        } else {
          setFetchError({ kind: 'generic' });
        }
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

  useEffect(() => {
    if (language !== 'en' || entries.length === 0) return;

    const missingTexts = collectUntranslatedTexts(
      entries,
      autoTranslationsRef.current,
      attemptedTranslationKeysRef.current
    );
    if (missingTexts.length === 0) return;

    const controller = new AbortController();

    void translateTextsInBatches(missingTexts, {
      signal: controller.signal,
      onBatchTranslated: (partial) => {
        if (controller.signal.aborted) return;
        setAutoTranslations((prev) => {
          const next = { ...prev, ...partial };
          autoTranslationsRef.current = next;
          saveTranslationCache(next);
          return next;
        });
      },
    }).finally(() => {
      if (!controller.signal.aborted) {
        for (const text of missingTexts) {
          attemptedTranslationKeysRef.current.add(text);
        }
      }
    });

    return () => {
      controller.abort();
    };
  }, [language, entries]);

  const tierSections = useMemo(
    () => buildTierSections(entries, EVENT_CONFIG.bulkGridThreshold, language, autoTranslations),
    [entries, language, autoTranslations]
  );

  useEffect(() => {
    if (
      selectedTier !== ALL_TIERS_FILTER &&
      !tierSections.some((section) => section.tier === selectedTier)
    ) {
      setSelectedTier(ALL_TIERS_FILTER);
    }
  }, [selectedTier, tierSections]);

  const resolveCurrentLookupRequest = useCallback(
    (
      override?:
        | { mode: 'codes'; rawQuery: string }
        | { mode: 'range'; from: string; to: string }
    ): { request: RecheckRequest | null; error: LookupValidationError | null } => {
      const targetMode = override ? override.mode : lookupMode;

      if (targetMode === 'codes') {
        const raw = override && override.mode === 'codes' ? override.rawQuery : query;
        const parsed = parseLookupInput(raw, MAX_LOOKUP_TICKETS);
        if (parsed.error) {
          return { request: null, error: parsed.error };
        }
        return {
          request: {
            mode: 'codes',
            query: raw.trim(),
            checkedCodes: parsed.codes,
          },
          error: null,
        };
      }

      const fromVal = override && override.mode === 'range' ? override.from : rangeFrom;
      const toVal = override && override.mode === 'range' ? override.to : rangeTo;
      const parsed = expandTicketRange(fromVal, toVal, MAX_LOOKUP_TICKETS);
      if (parsed.error) {
        return { request: null, error: parsed.error };
      }
      return {
        request: {
          mode: 'range',
          query: `${fromVal.trim()} - ${toVal.trim()}`,
          checkedCodes: parsed.codes,
          rangeFrom: fromVal.trim(),
          rangeTo: toVal.trim(),
        },
        error: null,
      };
    },
    [lookupMode, query, rangeFrom, rangeTo]
  );

  const executeLookup = useCallback(
    (
      override?:
        | { mode: 'codes'; rawQuery: string }
        | { mode: 'range'; from: string; to: string },
      shouldScrollToResult = false
    ) => {
      const { request, error } = resolveCurrentLookupRequest(override);
      if (error || !request) {
        setValidationError(error ?? 'empty');
        return;
      }

      setValidationError(null);
      const matches = lookupTickets(entries, request.checkedCodes);
      setLookupResult({
        mode: request.mode,
        query: request.query,
        checkedCodes: request.checkedCodes,
        totalChecked: request.checkedCodes.length,
        matched: matches.length > 0,
        entries: matches,
        searchedAt: Date.now(),
        ...(request.rangeFrom ? { rangeFrom: request.rangeFrom } : {}),
        ...(request.rangeTo ? { rangeTo: request.rangeTo } : {}),
      });

      if (shouldScrollToResult) {
        window.requestAnimationFrame(() => {
          resultAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
    },
    [entries, resolveCurrentLookupRequest]
  );

  const handleModeChange = (nextMode: LookupMode) => {
    setLookupMode(nextMode);
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleRangeFromChange = (value: string) => {
    setRangeFrom(value);
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleRangeToChange = (value: string) => {
    setRangeTo(value);
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleClear = () => {
    if (lookupMode === 'codes') {
      setQuery('');
    } else {
      setRangeFrom('');
      setRangeTo('');
    }
    setValidationError(null);
    setLookupResult(null);
  };

  const handleQuickLookup = (code: string) => {
    setLookupMode('codes');
    setQuery(code);
    executeLookup({ mode: 'codes', rawQuery: code }, false);
  };

  const handleSelectTicketFromBoard = (entry: DrawEntry) => {
    setLookupMode('codes');
    setQuery(entry.ticketCode);
    executeLookup({ mode: 'codes', rawQuery: entry.ticketCode }, true);
  };

  const handleRefresh = () => {
    attemptedTranslationKeysRef.current.clear();
    void loadData({
      isManualRefresh: true,
      recheck: lookupResult
        ? {
            mode: lookupResult.mode,
            query: lookupResult.query,
            checkedCodes: lookupResult.checkedCodes,
            rangeFrom: lookupResult.rangeFrom,
            rangeTo: lookupResult.rangeTo,
          }
        : null,
    });
  };

  const handleRetryLookup = async () => {
    const hasCurrentInput =
      lookupMode === 'codes'
        ? Boolean(query.trim())
        : Boolean(rangeFrom.trim() || rangeTo.trim());

    let recheckRequest: RecheckRequest | null = null;
    if (hasCurrentInput) {
      const { request, error } = resolveCurrentLookupRequest();
      if (error || !request) {
        setValidationError(error ?? 'empty');
        return;
      }
      recheckRequest = request;
    } else if (lookupResult && lookupResult.checkedCodes.length > 0) {
      recheckRequest = {
        mode: lookupResult.mode,
        query: lookupResult.query,
        checkedCodes: lookupResult.checkedCodes,
        rangeFrom: lookupResult.rangeFrom,
        rangeTo: lookupResult.rangeTo,
      };
    } else {
      setValidationError(lookupMode === 'range' ? 'range_incomplete' : 'empty');
      return;
    }

    setValidationError(null);
    setIsRetryingLookup(true);
    attemptedTranslationKeysRef.current.clear();
    try {
      await loadData({
        isManualRefresh: true,
        recheck: recheckRequest,
        minDurationMs: 280,
      });
    } finally {
      setIsRetryingLookup(false);
    }
  };

  const lastUpdatedText = lastUpdatedAt ? formatClockTime(lastUpdatedAt, language) : '';
  const validationMessage =
    validationError === 'empty'
      ? t.emptyValidation
      : validationError === 'range_incomplete'
      ? t.rangeIncompleteValidation
      : validationError === 'range_invalid'
      ? t.rangeInvalidValidation
      : validationError === 'limit_exceeded'
      ? t.limitExceededValidation(MAX_LOOKUP_TICKETS)
      : null;
  const fetchErrorMessage =
    fetchError?.kind === 'http'
      ? t.fetchHttpError(fetchError.status)
      : fetchError?.kind === 'custom'
      ? fetchError.message
      : fetchError?.kind === 'generic'
      ? t.fetchGenericError
      : null;

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6 sm:pt-7 lg:px-8">
        {/* Banner sự kiện */}
        <EventBanner language={language} />

        {/* Thanh thương hiệu: Logo BVIS HCMC bên trái & nút ngôn ngữ VI | EN ngoài cùng bên phải */}
        <TopBrandBar
          language={language}
          onLanguageChange={handleLanguageChange}
          t={t}
        />

        {/* Khu vực Header & Khung tra cứu nổi bật ngay đầu trang */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-5">
            <EventHeader
              language={language}
              t={t}
              announcedCount={entries.length}
              sourceMode={sourceMode}
              lastUpdatedText={lastUpdatedText}
            />
          </div>

          <div className="lg:col-span-7">
            <TicketLookupBox
              t={t}
              mode={lookupMode}
              onModeChange={handleModeChange}
              query={query}
              onQueryChange={handleQueryChange}
              rangeFrom={rangeFrom}
              onRangeFromChange={handleRangeFromChange}
              rangeTo={rangeTo}
              onRangeToChange={handleRangeToChange}
              onSubmit={() => executeLookup(undefined, false)}
              onClear={handleClear}
              validationMessage={validationMessage}
              sourceMode={sourceMode}
              onQuickLookup={handleQuickLookup}
            />
          </div>
        </div>

        <main className="mt-6 space-y-8 sm:mt-8">
          {/* Thông báo lỗi tải dữ liệu CSV (nếu có) */}
          {fetchErrorMessage && (
            <div
              role="alert"
              className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-rose-900 sm:flex-row sm:items-center sm:p-5"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#C81E3A]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold">{t.fetchErrorTitle}</p>
                  <p className="mt-0.5 text-sm text-rose-800/90">{fetchErrorMessage}</p>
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
                <span>{t.retryButton}</span>
              </button>
            </div>
          )}

          {/* Khung kết quả tra cứu (Trúng thưởng / Chưa trúng) */}
          <div ref={resultAnchorRef}>
            {lookupResult && (
              <LookupResultCard
                language={language}
                t={t}
                result={lookupResult}
                autoTranslations={autoTranslations}
                isRetryingLookup={isRetryingLookup || isRefreshing}
                onRetryLookup={() => void handleRetryLookup()}
                onDismiss={() => setLookupResult(null)}
              />
            )}
          </div>

          {/* Danh sách đã công bố */}
          {isLoading ? (
            <div
              aria-busy="true"
              aria-label={t.loadingAria}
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
              language={language}
              t={t}
              sections={tierSections}
              autoTranslations={autoTranslations}
              totalEntries={entries.length}
              selectedTier={selectedTier}
              onSelectTier={setSelectedTier}
              onRefresh={handleRefresh}
              isRefreshing={isRefreshing}
              highlightedCodes={
                lookupResult?.matched ? lookupResult.entries.map((entry) => entry.ticketCode) : []
              }
              onSelectTicket={handleSelectTicketFromBoard}
            />
          )}
        </main>

        <footer className="mt-12 border-t border-slate-200/80 pt-6 text-center text-xs text-slate-500">
          <p>{t.footerDisclaimer}</p>
        </footer>
      </div>
    </div>
  );
}
