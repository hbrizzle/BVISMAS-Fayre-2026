import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RefreshCw, SearchX, Trophy, X } from 'lucide-react';
import type { AppTranslations } from '../i18n/translations';
import type { Language, LookupResult } from '../types/draw';
import { getLocalizedPrizeName, getLocalizedTier } from '../utils/drawLogic';

interface LookupResultCardProps {
  language: Language;
  t: AppTranslations;
  result: LookupResult;
  autoTranslations: Record<string, string>;
  isRetryingLookup: boolean;
  onRetryLookup: () => void;
  onDismiss: () => void;
}

export function LookupResultCard({
  language,
  t,
  result,
  autoTranslations,
  isRetryingLookup,
  onRetryLookup,
  onDismiss,
}: LookupResultCardProps) {
  useEffect(() => {
    if (!result.matched) return;
    if (typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const colors = ['#C81E3A', '#D97706', '#F59E0B', '#059669', '#FDE68A'];

    confetti({
      particleCount: 70,
      spread: 68,
      origin: { y: 0.58 },
      colors,
      disableForReducedMotion: true,
    });

    const timer = window.setTimeout(() => {
      confetti({
        particleCount: 45,
        angle: 60,
        spread: 55,
        origin: { x: 0.1, y: 0.62 },
        colors,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 45,
        angle: 120,
        spread: 55,
        origin: { x: 0.9, y: 0.62 },
        colors,
        disableForReducedMotion: true,
      });
    }, 180);

    return () => window.clearTimeout(timer);
  }, [result.matched, result.searchedAt]);

  const isMultiLookup = result.totalChecked >= 2;

  if (result.matched) {
    const matchedTicketCode = result.entries[0]?.ticketCode ?? result.query;

    return (
      <section
        key={`win-${result.searchedAt}`}
        aria-live="polite"
        data-testid="lookup-result-winner"
        className="animate-result-enter relative overflow-hidden rounded-2xl border border-amber-300/90 bg-gradient-to-br from-amber-50 via-[#FFFDF7] to-rose-50/60 p-5 shadow-[0_8px_28px_rgba(180,83,9,0.09)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C81E3A] text-white shadow-sm">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-wide text-[#B45309]">
                {t.winnerKicker}
              </p>
              {isMultiLookup ? (
                <h2 className="mt-0.5 break-words text-lg font-extrabold leading-snug text-slate-900 sm:text-xl">
                  {t.multiWinnerHeading(result.entries.length, result.totalChecked)}
                </h2>
              ) : (
                <>
                  <h2 className="mt-0.5 break-words text-lg font-extrabold leading-snug text-slate-900 sm:text-2xl">
                    {t.winnerHeading(matchedTicketCode)}
                  </h2>
                  <p className="mt-1 break-words text-sm font-medium leading-relaxed text-slate-700 sm:text-[15px]">
                    {t.winnerSubtitle(matchedTicketCode)}
                  </p>
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t.closeResultAria}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-amber-100/80 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 divide-y divide-amber-200/70">
          {result.entries.map((entry) => {
            const displayTier = getLocalizedTier(entry, language, autoTranslations);
            const displayPrize = getLocalizedPrizeName(entry, language, autoTranslations);

            return (
              <div
                key={entry.id}
                className="grid grid-cols-1 gap-4 py-4 first:pt-0 last:pb-0 sm:grid-cols-3"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">{t.ticketNumberLabel}</p>
                  <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-[#C81E3A] tabular-nums">
                    {entry.ticketCode}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">{t.prizeTierLabel}</p>
                  <p className="mt-1 text-base font-bold text-slate-900">{displayTier}</p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">{t.prizeNameLabel}</p>
                  <p className="mt-1 text-base font-semibold text-slate-900">{displayPrize}</p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 border-t border-amber-200/70 pt-3.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
          {t.claimInstructions}
        </p>
      </section>
    );
  }

  const singleDisplayCode = result.checkedCodes[0] ?? result.query;

  return (
    <section
      key={`miss-${result.searchedAt}`}
      aria-live="polite"
      data-testid="lookup-result-not-found"
      className="animate-result-enter rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3.5">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <SearchX className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            {isMultiLookup ? (
              <>
                <h2 className="break-words text-base font-bold leading-snug text-slate-900 sm:text-lg">
                  {t.multiNotFoundHeading(result.totalChecked)}
                </h2>
                <p className="mt-1.5 break-words text-sm leading-relaxed text-slate-600">
                  {t.multiNotFoundDescription}
                </p>
              </>
            ) : (
              <>
                <h2 className="break-words text-base font-bold leading-snug text-slate-900 sm:text-lg">
                  {t.notFoundHeadingBefore}
                  <span className="font-mono text-[#C81E3A] tabular-nums">
                    {singleDisplayCode}
                  </span>
                  {t.notFoundHeadingAfter}
                </h2>
                <p className="mt-1.5 break-words text-sm leading-relaxed text-slate-600">
                  {t.notFoundDescriptionBefore}
                  <strong className="font-semibold text-slate-900 tabular-nums">
                    {singleDisplayCode}
                  </strong>
                  {t.notFoundDescriptionAfter}
                </p>
              </>
            )}
            <div className="mt-4">
              <button
                type="button"
                onClick={onRetryLookup}
                disabled={isRetryingLookup}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] whitespace-nowrap cursor-pointer"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRetryingLookup ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{isRetryingLookup ? t.retryingLuckButton : t.retryLuckButton}</span>
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.closeNotFoundAria}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
