import type { FormEvent } from 'react';
import { Search, X } from 'lucide-react';
import type { AppTranslations } from '../i18n/translations';
import type { DataSourceMode } from '../types/draw';

interface TicketLookupBoxProps {
  t: AppTranslations;
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  validationMessage: string | null;
  sourceMode: DataSourceMode;
  onQuickLookup?: (code: string) => void;
}

export function TicketLookupBox({
  t,
  query,
  onQueryChange,
  onSubmit,
  onClear,
  validationMessage,
  sourceMode,
  onQuickLookup,
}: TicketLookupBoxProps) {
  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section
      aria-labelledby="lookup-heading"
      className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)] sm:p-6"
    >
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <label
          id="lookup-heading"
          htmlFor="ticket-code-input"
          className="text-sm font-semibold text-slate-900 sm:text-[15px]"
        >
          {t.lookupHeading}
        </label>
        <span className="text-xs text-slate-500">{t.lookupExampleHint}</span>
      </div>

      <form onSubmit={handleFormSubmit} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <input
            id="ticket-code-input"
            name="ticketCode"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={t.lookupPlaceholder}
            aria-invalid={Boolean(validationMessage)}
            aria-describedby={validationMessage ? 'ticket-validation-error' : undefined}
            className="h-[52px] w-full rounded-xl border border-slate-300 bg-[#F9FAFB] pl-4 pr-11 font-mono text-[19px] font-semibold tracking-wider text-slate-900 placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 transition-colors focus:border-[#C81E3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C81E3A]/20"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              aria-label={t.clearTicketAria}
              className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="inline-flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C81E3A] px-6 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#AE1730] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
        >
          <Search className="h-4.5 w-4.5" aria-hidden="true" />
          <span>{t.lookupButton}</span>
        </button>
      </form>

      {validationMessage && (
        <p
          id="ticket-validation-error"
          role="alert"
          className="mt-2.5 text-sm font-medium text-[#C81E3A]"
        >
          {validationMessage}
        </p>
      )}

      {sourceMode === 'sample' && onQuickLookup && (
        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
          <span>{t.quickTryLabel}</span>
          {['5', '042', '101', '999'].map((sampleCode) => (
            <button
              key={sampleCode}
              type="button"
              onClick={() => onQuickLookup(sampleCode)}
              className="min-h-[32px] font-mono font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-[#C81E3A] hover:decoration-[#C81E3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] rounded px-1 cursor-pointer"
            >
              {sampleCode}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
