import { getLanguageByCode } from '../../data/languages';

export function isRtlLanguage(languageCode?: string) {
  return getLanguageByCode(languageCode).direction === 'rtl';
}

export function applyDocumentDirection(languageCode: string, locale: string) {
  const direction = isRtlLanguage(languageCode) ? 'rtl' : 'ltr';
  document.documentElement.lang = locale;
  document.documentElement.dir = direction;
  document.body.dir = direction;
  return direction;
}
