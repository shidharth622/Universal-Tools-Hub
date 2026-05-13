import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface AdBannerProps {
  slot?: string;
  format?: 'auto' | 'rectangle' | 'horizontal' | 'vertical';
  className?: string;
  label?: string;
}

export default function AdBanner({ slot = '1234567890', format = 'auto', className = '', label = 'Advertisement' }: AdBannerProps) {
  const { adSenseId, darkMode } = useApp();
  const adRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current && adSenseId && adSenseId !== 'ca-pub-XXXXXXXXXXXXXXXX') {
      initialized.current = true;
      try {
        // @ts-ignore
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {}
    }
  }, [adSenseId]);

  const isConfigured = adSenseId && adSenseId !== 'ca-pub-XXXXXXXXXXXXXXXX';

  if (!isConfigured) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <div className={`w-full py-3 text-center text-xs border-2 border-dashed rounded-xl ${darkMode ? 'border-gray-700 text-gray-600 bg-gray-800/30' : 'border-gray-200 text-gray-400 bg-gray-50/50'}`}>
          <span className="opacity-60">{label} · Add your AdSense Publisher ID to enable ads</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`} ref={adRef}>
      <p className={`text-xs text-center mb-1 ${darkMode ? 'text-gray-600' : 'text-gray-400'}`}>{label}</p>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={adSenseId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
