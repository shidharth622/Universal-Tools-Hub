declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID = ((import.meta as any).env?.VITE_GA_MEASUREMENT_ID as string | undefined) || '';

export function initAnalytics() {
  if (!GA_ID || document.getElementById('ga-script')) return;
  const script = document.createElement('script');
  script.id = 'ga-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { send_page_view: false });
}

export function trackPageView(path: string, title: string) {
  initAnalytics();
  if (!GA_ID || !window.gtag) return;
  window.gtag('event', 'page_view', { page_path: path, page_title: title });
}

export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  initAnalytics();
  if (!GA_ID || !window.gtag) return;
  window.gtag('event', name, params);
}
