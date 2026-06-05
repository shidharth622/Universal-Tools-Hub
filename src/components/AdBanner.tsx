import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { usePublicData } from '../context/PublicDataContext';
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_DEFAULT_EXCLUDED_ROUTES,
  adsensePlacementSlot,
  isAdsenseConfigured,
  isAdsenseRouteExcluded,
  isAdsenseRuntimeAllowed,
  isValidAdsenseSlot,
  normalizeAdsenseClientId,
  type AdsensePlacement,
} from '../config/adsenseConfig';
import { ADSENSE_CONSENT_EVENT, ensureAdsenseScript, hasAdsenseConsent, pushAdsenseAd } from '../utils/adsense';

interface AdBannerProps {
  slot?: string;
  format?: 'auto' | 'rectangle' | 'horizontal' | 'vertical';
  responsive?: boolean;
  className?: string;
  label?: string;
  placement?: AdsensePlacement;
  debugPreview?: boolean;
}

const PLACEMENT_LABELS: Record<AdsensePlacement, string> = {
  header: 'Header Ad',
  tool: 'Tool Page Ad',
  footer: 'Footer Ad',
  sidebar: 'Sidebar Ad',
  'in-content': 'In-content Ad',
};

function boolSetting(settings: Record<string, unknown>, key: string, fallback: boolean) {
  return typeof settings[key] === 'boolean' ? Boolean(settings[key]) : fallback;
}

function routeList(value: unknown) {
  if (Array.isArray(value)) return value.map(item => String(item).trim()).filter(Boolean);
  if (typeof value === 'string') return value.split('\n').flatMap(line => line.split(',')).map(item => item.trim()).filter(Boolean);
  return ADSENSE_DEFAULT_EXCLUDED_ROUTES;
}

function minHeightFor(format: AdBannerProps['format'], placement: AdsensePlacement) {
  if (format === 'rectangle') return 280;
  if (format === 'vertical' || placement === 'sidebar') return 360;
  return 90;
}

function placementEnabled(settings: Record<string, unknown>, placement: AdsensePlacement) {
  if (placement === 'header') return boolSetting(settings, 'showHeaderAd', true);
  if (placement === 'footer') return boolSetting(settings, 'showFooterAd', true);
  return boolSetting(settings, 'showToolAd', true);
}

export default function AdBanner({
  slot = '',
  format = 'auto',
  responsive = true,
  className = '',
  label,
  placement = 'in-content',
  debugPreview = false,
}: AdBannerProps) {
  const { adSenseId, darkMode, premiumActive } = useApp();
  const { isAdmin } = useAuth();
  const { siteSettings, ads } = usePublicData();
  const [consentAccepted, setConsentAccepted] = useState(() => hasAdsenseConsent());
  const pushedKeyRef = useRef('');
  const minHeight = minHeightFor(format, placement);
  const managedAd = ads.find(ad => ad.position === placement || (!!slot && ad.slot === slot));
  const adsenseSettings = ((siteSettings.adsense || {}) as Record<string, unknown>) || {};
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  const excludedRoutes = routeList(adsenseSettings.excludedRoutes);
  const hideForPremium = boolSetting(adsenseSettings, 'hideForPremium', true);
  const hideForAdmin = boolSetting(adsenseSettings, 'hideForAdmin', true);
  const adsEnabled = siteSettings.enableAds !== false
    && boolSetting(adsenseSettings, 'enabled', true)
    && placementEnabled(adsenseSettings, placement)
    && managedAd?.status !== 'disabled';
  const routeBlocked = !debugPreview && isAdsenseRouteExcluded(pathname, excludedRoutes);
  const adminBlocked = !debugPreview && hideForAdmin && (isAdmin || pathname.startsWith('/admin'));
  const premiumBlocked = !debugPreview && hideForPremium && premiumActive;
  const envClient = normalizeAdsenseClientId(managedAd?.client || ADSENSE_CLIENT_ID || adSenseId || '');
  const resolvedSlot = adsensePlacementSlot(placement, managedAd?.slot || slot);
  const configured = isAdsenseConfigured(envClient) && isValidAdsenseSlot(resolvedSlot);
  const runtimeAllowed = isAdsenseRuntimeAllowed();
  const displayLabel = label ?? 'Advertisement';
  const previewLabel = PLACEMENT_LABELS[placement];

  useEffect(() => {
    const syncConsent = () => setConsentAccepted(hasAdsenseConsent());
    window.addEventListener(ADSENSE_CONSENT_EVENT, syncConsent);
    window.addEventListener('storage', syncConsent);
    return () => {
      window.removeEventListener(ADSENSE_CONSENT_EVENT, syncConsent);
      window.removeEventListener('storage', syncConsent);
    };
  }, []);

  useEffect(() => {
    if (!adsEnabled || routeBlocked || adminBlocked || premiumBlocked || debugPreview) return;
    if (!configured || !runtimeAllowed || !consentAccepted) return;
    const adKey = `${envClient}:${resolvedSlot}:${placement}:${format}`;
    if (pushedKeyRef.current === adKey) return;
    pushedKeyRef.current = adKey;
    if (ensureAdsenseScript(envClient)) {
      window.setTimeout(() => {
        if (!pushAdsenseAd()) pushedKeyRef.current = '';
      }, 0);
    }
  }, [adminBlocked, adsEnabled, configured, consentAccepted, debugPreview, envClient, format, placement, premiumBlocked, resolvedSlot, routeBlocked, runtimeAllowed]);

  if (!adsEnabled || routeBlocked || adminBlocked || premiumBlocked) return null;
  if (runtimeAllowed && (!configured || !consentAccepted) && !debugPreview) return null;

  const showPlaceholder = debugPreview || !runtimeAllowed || !configured;
  const wrapperClasses = `ad-wrap ${className}`.trim();

  if (showPlaceholder) {
    const message = configured
      ? `${previewLabel} placeholder on local/dev. Production loads only after cookie consent.`
      : `${previewLabel} placeholder. Configure AdSense client and slot before production ads can load.`;
    return (
      <div className={wrapperClasses} style={{ minHeight }}>
        {displayLabel && <p className={`ad-label text-center ${darkMode ? 'text-slate-600' : 'text-slate-400'}`}>{displayLabel}</p>}
        <div
          className={`ad-slot flex w-full items-center justify-center rounded-lg border border-dashed px-4 py-3 text-center text-xs ${
            darkMode ? 'border-slate-700 bg-slate-900/60 text-slate-500' : 'border-slate-200 bg-slate-50 text-slate-500'
          }`}
          style={{ minHeight }}
        >
          <span>{message}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`ad-wrap overflow-hidden ${className}`} style={{ minHeight }}>
      {displayLabel && <p className={`ad-label text-center ${darkMode ? 'text-slate-600' : 'text-slate-400'}`}>{displayLabel}</p>}
      <ins
        key={`${envClient}:${resolvedSlot}:${placement}:${format}`}
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={envClient}
        data-ad-slot={resolvedSlot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? 'true' : 'false'}
        data-ad-placement={placement}
        aria-label={displayLabel || previewLabel}
      />
    </div>
  );
}
