'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdBannerProps {
  slotId?: string;
  format?: 'auto' | 'rectangle' | 'horizontal';
  label?: string;
}

export default function AdBanner({
  slotId = '',
  format = 'auto',
  label = 'Advertisement',
}: AdBannerProps) {
  const adsenseClient = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT || '').trim();
  const hasValidSlot = Boolean(slotId && !/^0+$/.test(slotId.trim()));
  const canRender = Boolean(adsenseClient && hasValidSlot);
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!canRender || pushedRef.current || !insRef.current) return;
    if (insRef.current.getAttribute('data-adsbygoogle-status')) return;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch (e) {
      console.error('AdSense error:', e);
    }
  }, [canRender]);

  if (!canRender) {
    return null;
  }

  return (
    <div className="my-6 overflow-hidden text-center">
      <p className="mb-1 text-[10px] uppercase tracking-wider text-slate-400">{label}</p>
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={adsenseClient}
        data-ad-slot={slotId.trim()}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}