import { useState } from 'react';
import { EVENT_CONFIG } from '../config/eventConfig';
import type { DataSourceMode } from '../types/draw';

interface EventHeaderProps {
  announcedCount: number;
  sourceMode: DataSourceMode;
  lastUpdatedText: string;
}

export function EventHeader({
  announcedCount,
  sourceMode,
  lastUpdatedText,
}: EventHeaderProps) {
  const [logoError, setLogoError] = useState(false);
  const showCustomLogo = Boolean(EVENT_CONFIG.logoUrl) && !logoError;

  return (
    <header className="flex flex-col gap-4">
      <div className="flex items-center gap-3.5">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#C81E3A] text-white shadow-sm"
          aria-hidden={!showCustomLogo}
        >
          {showCustomLogo ? (
            <img
              src={EVENT_CONFIG.logoUrl}
              alt={EVENT_CONFIG.logoAlt}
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
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-[#C81E3A]">
            Sự kiện 200 phần quà
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[2rem] lg:leading-tight [text-wrap:balance]">
            {EVENT_CONFIG.title}
          </h1>
        </div>
      </div>

      <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
        {EVENT_CONFIG.subtitle}
      </p>

      <div className="space-y-1 text-xs font-medium text-slate-500 tabular-nums">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>
            Đã công bố{' '}
            <strong className="font-semibold text-slate-800">
              {announcedCount}/{EVENT_CONFIG.totalEventPrizes}
            </strong>{' '}
            giải
          </span>
          {lastUpdatedText && (
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true">·</span>
              <span>Cập nhật lúc {lastUpdatedText}</span>
            </span>
          )}
        </div>
        {sourceMode === 'sample' && (
          <p className="text-amber-700">Đang hiển thị dữ liệu mẫu để xem trước</p>
        )}
      </div>
    </header>
  );
}
