import { useState } from 'react';
import { EVENT_CONFIG } from '../config/eventConfig';
import type { Language } from '../types/draw';

interface EventBannerProps {
  language: Language;
}

export function EventBanner({ language }: EventBannerProps) {
  const [hasError, setHasError] = useState(false);

  if (!EVENT_CONFIG.bannerUrl) {
    return null;
  }

  return (
    <div
      data-testid="event-banner"
      className="mb-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#142014] shadow-[0_6px_22px_rgba(15,23,42,0.08)] sm:mb-7 sm:rounded-3xl"
    >
      {hasError ? (
        <div className="flex aspect-[4/1] w-full items-center justify-center bg-gradient-to-r from-[#132418] via-[#1D3220] to-[#132418] px-6 text-center">
          <p className="font-display text-lg font-extrabold tracking-wide text-amber-300 sm:text-3xl">
            {EVENT_CONFIG.title[language]}
          </p>
        </div>
      ) : (
        <img
          src={EVENT_CONFIG.bannerUrl}
          alt={EVENT_CONFIG.bannerAlt[language]}
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          onError={() => setHasError(true)}
          className="block h-auto w-full object-cover"
        />
      )}
    </div>
  );
}
