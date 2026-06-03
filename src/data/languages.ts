export type LanguageDirection = 'ltr' | 'rtl';

export interface GlobalLanguage {
  code: string;
  locale: string;
  nativeName: string;
  englishName: string;
  direction: LanguageDirection;
  enabled: boolean;
  fallback: string;
  voiceLocale?: string;
}

export const globalLanguages: GlobalLanguage[] = [
  { code: 'en', locale: 'en-US', nativeName: 'English', englishName: 'English', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'en-US' },
  { code: 'hi', locale: 'hi-IN', nativeName: 'हिन्दी', englishName: 'Hindi', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'hi-IN' },
  { code: 'hinglish', locale: 'en-IN', nativeName: 'Hinglish', englishName: 'Hinglish', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'hi-IN' },
  { code: 'gu', locale: 'gu-IN', nativeName: 'ગુજરાતી', englishName: 'Gujarati', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'gu-IN' },
  { code: 'es', locale: 'es-ES', nativeName: 'Español', englishName: 'Spanish', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'es-ES' },
  { code: 'fr', locale: 'fr-FR', nativeName: 'Français', englishName: 'French', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'fr-FR' },
  { code: 'de', locale: 'de-DE', nativeName: 'Deutsch', englishName: 'German', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'de-DE' },
  { code: 'ar', locale: 'ar-SA', nativeName: 'العربية', englishName: 'Arabic', direction: 'rtl', enabled: true, fallback: 'en', voiceLocale: 'ar-SA' },
  { code: 'pt', locale: 'pt-BR', nativeName: 'Português', englishName: 'Portuguese', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'pt-BR' },
  { code: 'bn', locale: 'bn-BD', nativeName: 'বাংলা', englishName: 'Bengali', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'bn-BD' },
  { code: 'ta', locale: 'ta-IN', nativeName: 'தமிழ்', englishName: 'Tamil', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'ta-IN' },
  { code: 'te', locale: 'te-IN', nativeName: 'తెలుగు', englishName: 'Telugu', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'te-IN' },
  { code: 'mr', locale: 'mr-IN', nativeName: 'मराठी', englishName: 'Marathi', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'mr-IN' },
  { code: 'ur', locale: 'ur-PK', nativeName: 'اردو', englishName: 'Urdu', direction: 'rtl', enabled: true, fallback: 'en', voiceLocale: 'ur-PK' },
  { code: 'zh', locale: 'zh-CN', nativeName: '中文', englishName: 'Chinese', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'zh-CN' },
  { code: 'ja', locale: 'ja-JP', nativeName: '日本語', englishName: 'Japanese', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'ja-JP' },
  { code: 'ko', locale: 'ko-KR', nativeName: '한국어', englishName: 'Korean', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'ko-KR' },
  { code: 'ru', locale: 'ru-RU', nativeName: 'Русский', englishName: 'Russian', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'ru-RU' },
  { code: 'id', locale: 'id-ID', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'id-ID' },
  { code: 'tr', locale: 'tr-TR', nativeName: 'Türkçe', englishName: 'Turkish', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'tr-TR' },
  { code: 'it', locale: 'it-IT', nativeName: 'Italiano', englishName: 'Italian', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'it-IT' },
  { code: 'nl', locale: 'nl-NL', nativeName: 'Nederlands', englishName: 'Dutch', direction: 'ltr', enabled: true, fallback: 'en', voiceLocale: 'nl-NL' },
];

export function getLanguageByCode(code?: string) {
  return globalLanguages.find(language => language.code === code) || globalLanguages[0];
}

export function getLanguageByLocale(locale?: string) {
  if (!locale) return globalLanguages[0];
  const lower = locale.toLowerCase();
  return globalLanguages.find(language => language.locale.toLowerCase() === lower || lower.startsWith(`${language.code}-`)) || globalLanguages[0];
}

