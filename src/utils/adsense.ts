import { ADSENSE_CLIENT_ID, isAdsenseConfigured, isAdsenseRuntimeAllowed } from '../config/adsenseConfig';

export const ADSENSE_SCRIPT_ID = 'adsbygoogle-script';
export const ADSENSE_CONSENT_KEY = 'uthub_cookie_consent';
export const ADSENSE_CONSENT_EVENT = 'uthub-cookie-consent-changed';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function hasAdsenseConsent() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(ADSENSE_CONSENT_KEY) === 'accepted';
  } catch {
    return false;
  }
}

export function ensureAdsenseScript(clientId = ADSENSE_CLIENT_ID) {
  if (typeof document === 'undefined') return false;
  if (!hasAdsenseConsent() || !isAdsenseRuntimeAllowed() || !isAdsenseConfigured(clientId)) return false;
  if (document.getElementById(ADSENSE_SCRIPT_ID)) return true;

  const script = document.createElement('script');
  script.id = ADSENSE_SCRIPT_ID;
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  document.head.appendChild(script);
  return true;
}

export function pushAdsenseAd() {
  if (typeof window === 'undefined') return false;
  try {
    (window.adsbygoogle = window.adsbygoogle || []).push({});
    return true;
  } catch (error) {
    if ((import.meta as any).env?.DEV) {
      console.warn('AdSense push skipped.', error);
    }
    return false;
  }
}
