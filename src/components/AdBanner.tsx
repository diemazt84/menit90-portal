'use client';

import { useEffect } from 'react';

interface AdBannerProps {
  slotId?: string;
  format?: 'auto' | 'rectangle' | 'horizontal';
  label?: string;
}

export default function AdBanner({
  slotId = '0000000000',
  format = 'auto',
  label = 'Advertisement',
}: AdBannerProps) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  useEffect(() => {
    if (adsenseClient) {
      try {
        // @ts-expect-error adsbygoogle global
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.error('AdSense error:', e);
      }
    }
  }, [adsenseClient]);

  if (!adsenseClient) {
    return (
      <div className="my-6 w-full rounded-xl border border-dashed border-slate-300 bg-slate-100/70 p-4 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          {label} — Slot Iklan Siap ({format})
        </span>
      </div>
    );
  }

  return (
    <div className="my-6 overflow-hidden text-center">
      <p className="mb-1 text-[10px] uppercase tracking-wider text-slate-400">{label}</p>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={adsenseClient}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}