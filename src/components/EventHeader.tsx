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

const TIME_BADGE_CLASS =
  'inline-block rounded-md bg-rose-50 px-1.5 py-0.5 font-bold text-[#C81E3A] tabular-nums';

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

      <div className="max-w-xl space-y-1.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
        {language === 'vi' ? (
          <>
            <p>
              Tra cứu nhanh kết quả từ giải 6 đến giải 10 sau{' '}
              <strong className={TIME_BADGE_CLASS}>10:15</strong>.
            </p>
            <p>
              Các giải đặc biệt sẽ được công bố và trao trực tiếp trên sân khấu vào lúc{' '}
              <strong className={TIME_BADGE_CLASS}>10:15</strong>,{' '}
              <strong className={TIME_BADGE_CLASS}>10:45</strong> và{' '}
              <strong className={TIME_BADGE_CLASS}>11:15</strong>.
            </p>
          </>
        ) : (
          <>
            <p>
              Quickly check results for 6th to 10th prizes after{' '}
              <strong className={TIME_BADGE_CLASS}>10:15</strong>.
            </p>
            <p>
              Special prizes will be announced and awarded live on stage at{' '}
              <strong className={TIME_BADGE_CLASS}>10:15</strong>,{' '}
              <strong className={TIME_BADGE_CLASS}>10:45</strong>, and{' '}
              <strong className={TIME_BADGE_CLASS}>11:15</strong>.
            </p>
          </>
        )}
      </div>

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
