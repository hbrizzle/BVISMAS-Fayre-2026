import type { ClipboardEvent, FormEvent } from 'react';
import { Search, X } from 'lucide-react';
import type { AppTranslations } from '../i18n/translations';
import type { DataSourceMode, LookupMode } from '../types/draw';
import { expandTicketRange } from '../utils/drawLogic';

interface TicketLookupBoxProps {
  t: AppTranslations;
  mode: LookupMode;
  onModeChange: (mode: LookupMode) => void;
  query: string;
  onQueryChange: (value: string) => void;
  rangeFrom: string;
  onRangeFromChange: (value: string) => void;
  rangeTo: string;
  onRangeToChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  validationMessage: string | null;
  sourceMode: DataSourceMode;
  onQuickLookup?: (code: string) => void;
}

export function TicketLookupBox({
  t,
  mode,
  onModeChange,
  query,
  onQueryChange,
  rangeFrom,
  onRangeFromChange,
  rangeTo,
  onRangeToChange,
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

  // Hỗ trợ dán danh sách mã số có xuống dòng (từ Zalo, Notes, Excel...) mượt mà ngay trong ô nhập
  const handleCodesPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (!/[\r\n]/.test(pasted)) return;

    e.preventDefault();
    const flattened = pasted
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .join(', ');

    const target = e.currentTarget;
    const start = target.selectionStart ?? query.length;
    const end = target.selectionEnd ?? query.length;
    const nextValue = `${query.slice(0, start)}${flattened}${query.slice(end)}`;
    onQueryChange(nextValue);
  };

  const rangePreviewCount =
    mode === 'range' && rangeFrom.trim() && rangeTo.trim()
      ? (() => {
          const parsed = expandTicketRange(rangeFrom, rangeTo);
          return !parsed.error && parsed.codes.length > 0 ? parsed.codes.length : null;
        })()
      : null;

  const hasRangeInput = rangeFrom.length > 0 || rangeTo.length > 0;

  return (
    <section
      aria-labelledby="lookup-heading"
      className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)] sm:p-6"
    >
      {/* Hai tab chuyển đổi chế độ tra cứu gọn nhẹ */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label={t.lookupModeAria}
          className="inline-flex rounded-xl bg-slate-100/90 p-1"
        >
          <button
            type="button"
            role="tab"
            id="lookup-tab-codes"
            aria-selected={mode === 'codes'}
            aria-controls="lookup-panel-codes"
            onClick={() => onModeChange('codes')}
            className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] ${
              mode === 'codes'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.lookupTabCodes}
          </button>
          <button
            type="button"
            role="tab"
            id="lookup-tab-range"
            aria-selected={mode === 'range'}
            aria-controls="lookup-panel-range"
            onClick={() => onModeChange('range')}
            className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] ${
              mode === 'range'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.lookupTabRange}
          </button>
        </div>

        <span className="text-xs font-medium text-slate-500 tabular-nums">
          {mode === 'codes'
            ? t.lookupExampleHint
            : rangePreviewCount !== null
            ? t.lookupRangeCountPreview(rangePreviewCount)
            : t.lookupRangeHint}
        </span>
      </div>

      <h2 id="lookup-heading" className="sr-only">
        {t.lookupHeading}
      </h2>

      <form onSubmit={handleFormSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        {mode === 'codes' ? (
          <div id="lookup-panel-codes" role="tabpanel" aria-labelledby="lookup-tab-codes" className="relative flex-1">
            <label htmlFor="ticket-code-input" className="sr-only">
              {t.lookupHeading}
            </label>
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
              onPaste={handleCodesPaste}
              placeholder={t.lookupPlaceholder}
              aria-invalid={Boolean(validationMessage)}
              aria-describedby={validationMessage ? 'ticket-validation-error' : undefined}
              className="h-[52px] w-full rounded-xl border border-slate-300 bg-[#F9FAFB] pl-4 pr-11 font-mono text-[18px] font-semibold tracking-wide text-slate-900 placeholder:font-sans placeholder:text-[15px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 transition-colors focus:border-[#C81E3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C81E3A]/20 sm:text-[19px]"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                aria-label={t.clearTicketAria}
                className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : (
          <div
            id="lookup-panel-range"
            role="tabpanel"
            aria-labelledby="lookup-tab-range"
            className="grid flex-1 grid-cols-2 gap-2.5"
          >
            <div>
              <label
                htmlFor="ticket-range-from"
                className="mb-1 block text-xs font-semibold text-slate-600"
              >
                {t.rangeFromLabel}
              </label>
              <input
                id="ticket-range-from"
                name="rangeFrom"
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={rangeFrom}
                onChange={(e) => onRangeFromChange(e.target.value)}
                placeholder={t.rangeFromPlaceholder}
                aria-invalid={Boolean(validationMessage)}
                aria-describedby={validationMessage ? 'ticket-validation-error' : undefined}
                className="h-[52px] w-full rounded-xl border border-slate-300 bg-[#F9FAFB] px-3.5 font-mono text-[18px] font-semibold tracking-wider text-slate-900 placeholder:font-sans placeholder:text-[15px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 transition-colors focus:border-[#C81E3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C81E3A]/20 sm:text-[19px]"
              />
            </div>

            <div>
              <label
                htmlFor="ticket-range-to"
                className="mb-1 block text-xs font-semibold text-slate-600"
              >
                {t.rangeToLabel}
              </label>
              <div className="relative">
                <input
                  id="ticket-range-to"
                  name="rangeTo"
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  value={rangeTo}
                  onChange={(e) => onRangeToChange(e.target.value)}
                  placeholder={t.rangeToPlaceholder}
                  aria-invalid={Boolean(validationMessage)}
                  aria-describedby={validationMessage ? 'ticket-validation-error' : undefined}
                  className="h-[52px] w-full rounded-xl border border-slate-300 bg-[#F9FAFB] pl-3.5 pr-10 font-mono text-[18px] font-semibold tracking-wider text-slate-900 placeholder:font-sans placeholder:text-[15px] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 transition-colors focus:border-[#C81E3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C81E3A]/20 sm:text-[19px]"
                />
                {hasRangeInput && (
                  <button
                    type="button"
                    onClick={onClear}
                    aria-label={t.clearRangeAria}
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E3A] cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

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

      {sourceMode === 'sample' && onQuickLookup && mode === 'codes' && (
        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
          <span>{t.quickTryLabel}</span>
          {['5', '042', '005, 042, 101-120', '999'].map((sampleCode) => (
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
