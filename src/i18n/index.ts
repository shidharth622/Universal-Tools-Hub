import en from './locales/en.json';
import hi from './locales/hi.json';
import gu from './locales/gu.json';
import ar from './locales/ar.json';
import es from './locales/es.json';
import fr from './locales/fr.json';

export const localeResources = {
  en,
  hi,
  gu,
  ar,
  es,
  fr,
} as const;

export type LocaleResourceCode = keyof typeof localeResources;
