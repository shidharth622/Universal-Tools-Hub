import { useEffect } from 'react';
import { useApp } from '../context/AppContext';

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement?: new (options: Record<string, unknown>, element: string) => void;
      };
    };
  }
}

const GOOGLE_LANG_MAP: Record<string, string> = {
  en: 'en',
  hi: 'hi',
  gu: 'gu',
  ar: 'ar',
  zh: 'zh-CN',
  ja: 'ja',
  fr: 'fr',
  de: 'de',
  ru: 'ru',
  es: 'es',
  pt: 'pt',
  ko: 'ko',
};

function setCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; SameSite=Lax`;
}

function clearGoogleTranslateCookie() {
  document.cookie = 'googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  document.cookie = `googtrans=; path=/; domain=${window.location.hostname}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

function applyGoogleTranslate(lang: string) {
  const googleLang = GOOGLE_LANG_MAP[lang] || 'en';
  if (googleLang === 'en') {
    clearGoogleTranslateCookie();
    return;
  }
  setCookie('googtrans', `/en/${googleLang}`);
  const select = document.querySelector<HTMLSelectElement>('.goog-te-combo');
  if (select && select.value !== googleLang) {
    select.value = googleLang;
    select.dispatchEvent(new Event('change'));
  }
}

export default function LanguageTranslator() {
  const { language } = useApp();

  useEffect(() => {
    window.googleTranslateElementInit = () => {
      if (window.google?.translate?.TranslateElement) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            autoDisplay: false,
            includedLanguages: Object.values(GOOGLE_LANG_MAP).join(','),
          },
          'google_translate_element',
        );
        setTimeout(() => applyGoogleTranslate(language), 500);
      }
    };

    if (!document.getElementById('google-translate-script')) {
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.async = true;
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      document.body.appendChild(script);
    } else {
      setTimeout(() => applyGoogleTranslate(language), 300);
    }
  }, []);

  useEffect(() => {
    applyGoogleTranslate(language);
  }, [language]);

  return <div id="google_translate_element" className="sr-only" aria-hidden="true" />;
}
