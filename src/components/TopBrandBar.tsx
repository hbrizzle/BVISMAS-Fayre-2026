import { useState } from 'react';
import { EVENT_CONFIG } from '../config/eventConfig';
import type { AppTranslations } from '../i18n/translations';
import type { Language } from '../types/draw';

interface TopBrandBarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: AppTranslations;
}

export function TopBrandBar({
  language,
  onLanguageChange,
  t,
}: TopBrandBarProps) {
  const [logoError, setLogoError] = useState(false);
  const showLogo = Boolean(EVENT_CONFIG.logoUrl) && !logoError;

  return (
    <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
      {/* Logo BVIS HCMC bên trái */}
      <div className="min-w-0 flex-1">
        {showLogo ? (
          <img
            src={EVENT_CONFIG.logoUrl}
            alt={EVENT_CONFIG.logoAlt[language]}
            referrerPolicy="no-referrer"
            onError={() => setLogoError(true)}
            className="block h-auto max-h-10 w-auto max-w-[235px] object-contain object-left sm:max-h-12 sm:max-w-[340px]"
          />
        ) : (
          <span className="text-sm font-bold tracking-wide text-[#C81E3A]">
            BVIS HCMC
          </span>
        )}
      </div>

      {/* Nút chuyển ngôn ngữ VI | EN ngoài cùng bên phải */}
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
  );
}
