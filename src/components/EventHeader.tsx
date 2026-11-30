import { useState } from 'react';
import { EVENT_CONFIG } from '../config/eventConfig';
import type { AppTranslations } from '../i18n/translations';
import type { DataSourceMode, Language } from '../types/draw';

interface EventHeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: AppTranslations;
  announcedCount: number;
  sourceMode: DataSourceMode;
  lastUpdatedText: string;
}

export function EventHeader({
  language,
  onLanguageChange,
  t,
  announcedCount,
  sourceMode,
  lastUpdatedText,
}: EventHeaderProps) {
  const [logoError, setLogoError] = useState(false);
  const showCustomLogo = Boolean(EVENT_CONFIG.logoUrl) && !logoError;

  return (
    <header className="flex flex-col gap-3.5">
      {/* Hàng đầu: Logo sự kiện bên trái & nút gạt ngôn ngữ VI | EN góc trên bên phải */}
      <div className="flex items-center justify-between gap-3">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#C81E3A] text-white shadow-sm"
          aria-hidden={!showCustomLogo}
        >
          {showCustomLogo ? (
            <img
              src={EVENT_CONFIG.logoUrl}
              alt={EVENT_CONFIG.logoAlt[language]}
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-full w-full rounded-2xl object-contain p-1.5"
            />
          ) : (
            <svg
              viewBox="0 0 32 32"
              fill="none"
              className="h-7 w-7"
              aria-hidden="true"
            >
              <path
                d="M16 4L19.1 11.4L27 12.2L21 17.5L22.8 25.4L16 21.2L9.2 25.4L11 17.5L5 12.2L12.9 11.4L16 4Z"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              <circle cx="16" cy="15.5" r="2.2" fill="currentColor" />
            </svg>
          )}
        </div>

        {/* Nút gạt ngôn ngữ dạng pill VI | EN dễ bấm bằng ngón cái */}
        <div
          role="group"
          aria-label={t.languageSwitchLabel}
          data-testid="language-switcher"
          className="inline-flex shrink-0 items-center rounded-full border border-slate-200/90 bg-white p-1 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
        >
          <button
            type="button"
            aria-pressed={language === 'vi'}
            onClick={() => onLanguageChange('vi')}
            className={`min-h-[36px] min-w-[44px] rounded-full px-3 text-xs font-bold tracking-wide transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] cursor-pointer ${
              language === 'vi'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            VI
          </button>
          <span
            aria-hidden="true"
            className="mx-0.5 select-none text-xs font-medium text-slate-300"
          >
            |
          </span>
          <button
            type="button"
            aria-pressed={language === 'en'}
            onClick={() => onLanguageChange('en')}
            className={`min-h-[36px] min-w-[44px] rounded-full px-3 text-xs font-bold tracking-wide transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] cursor-pointer ${
              language === 'en'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* Nhãn màu đỏ & tiêu đề sự kiện */}
      <div>
        <p className="text-xs font-semibold tracking-wide text-[#C81E3A]">
          BVIS HCMC
        </p>
        <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[2rem] lg:leading-tight [text-wrap:balance]">
          {EVENT_CONFIG.title[language]}
        </h1>
      </div>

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
