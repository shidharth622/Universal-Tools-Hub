import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdBannerProps {
  slot?: string;
  format?: 'auto' | 'rectangle' | 'horizontal' | 'vertical';
  className?: string;
  label?: string;
}

export default function AdBanner({ slot = '1234567890', format = 'auto', className = '', label = 'Advertisement' }: AdBannerProps) {
  const { adSenseId, darkMode, premiumActive } = useApp();
  const { siteSettings, ads } = usePublicData();
  const adRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const minHeight = format === 'rectangle' ? 280 : format === 'vertical' ? 360 : 90;
  const managedAd = ads.find(ad => ad.slot === slot || ad.position === slot);
  const resolvedAdSenseId = managedAd?.client || adSenseId;
  const resolvedSlot = managedAd?.slot || slot;
  const adsEnabled = siteSettings.enableAds !== false && managedAd?.status !== 'disabled';

  useEffect(() => {
    if (!premiumActive && adsEnabled && !initialized.current && resolvedAdSenseId && resolvedAdSenseId !== 'ca-pub-XXXXXXXXXXXXXXXX') {
      initialized.current = true;
      try {
        const scriptId = 'adsbygoogle-script';
        if (!document.getElementById(scriptId)) {
          const script = document.createElement('script');
          script.id = scriptId;
          script.async = true;
          script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(resolvedAdSenseId)}`;
          script.crossOrigin = 'anonymous';
          document.head.appendChild(script);
        }
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        initialized.current = false;
      }
    }
  }, [adsEnabled, premiumActive, resolvedAdSenseId]);

  if (premiumActive || !adsEnabled) return null;

  const isConfigured = resolvedAdSenseId && resolvedAdSenseId !== 'ca-pub-XXXXXXXXXXXXXXXX';

  if (!isConfigured) {
    return (
      <div className={`flex items-center justify-center ${className}`} style={{ minHeight }}>
        <div className={`ad-3d flex w-full items-center justify-center rounded-xl border-2 border-dashed px-4 py-3 text-center text-xs ${darkMode ? 'border-gray-700 bg-gray-800/30 text-gray-500' : 'border-gray-200 bg-gray-50/50 text-gray-400'}`}>
          <span className="opacity-80">{label} · Add your AdSense publisher ID to enable this slot safely.</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`} ref={adRef} style={{ minHeight }}>
      <p className={`mb-1 text-center text-xs ${darkMode ? 'text-gray-600' : 'text-gray-400'}`}>{label}</p>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={resolvedAdSenseId}
        data-ad-slot={resolvedSlot}
        data-ad-format={format}
        data-full-width-responsive="true"
        aria-label={label}
      />
    </div>
  );
}
