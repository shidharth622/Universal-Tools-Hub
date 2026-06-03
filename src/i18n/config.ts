import { globalLanguages } from '../data/languages';

export const defaultLanguage = ((import.meta as any).env?.VITE_DEFAULT_LANGUAGE as string | undefined) || 'en';
export const defaultLocale = ((import.meta as any).env?.VITE_DEFAULT_LOCALE as string | undefined) || 'en-US';
export const fallbackLanguage = 'en';
export const enabledLocales = globalLanguages.filter(language => language.enabled).map(language => language.locale);
export const rtlLanguages = globalLanguages.filter(language => language.direction === 'rtl').map(language => language.code);
