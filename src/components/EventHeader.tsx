import { EVENT_CONFIG } from '../config/eventConfig';
import type { AppTranslations } from '../i18n/translations';
import type { DataSourceMode, Language } from '../types/draw';

interface EventHeaderProps {
  language: Language;
  t: AppTranslations;
  announcedCount: number;
  sourceMode: DataSourceMode;
  lastUpdatedText: string;
}

export function EventHeader({
  language,
  t,
  announcedCount,
  sourceMode,
  lastUpdatedText,
}: EventHeaderProps) {
  return (
    <header className="flex flex-col gap-3">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[2rem] lg:leading-tight [text-wrap:balance]">
        {EVENT_CONFIG.title[language]}
      </h1>

      <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
        {EVENT_CONFIG.subtitle[language]}
      </p>

      <div className="space-y-1 text-xs font-medium text-slate-500 tabular-nums">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>
            {t.announcedSummaryPrefix}{' '}
            <strong className="font-semibold text-slate-800">
              {announcedCount}/{EVENT_CONFIG.totalEventPrizes}
            </strong>{' '}
            {t.announcedSummarySuffix(EVENT_CONFIG.totalEventPrizes)}
          </span>
          {lastUpdatedText && (
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true">·</span>
              <span>{t.updatedAt(lastUpdatedText)}</span>
            </span>
          )}
        </div>
        {sourceMode === 'sample' && (
          <p className="text-amber-700">{t.sampleDataNotice}</p>
        )}
      </div>
    </header>
  );
}
