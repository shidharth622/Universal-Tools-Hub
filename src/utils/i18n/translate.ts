import { getTranslation } from '../../data/translations';
import { localeResources, type LocaleResourceCode } from '../../i18n';

type TranslationValues = Record<string, string | number>;

function lookup(source: unknown, key: string): string | undefined {
  return key.split('.').reduce<unknown>((current, part) => {
    if (!current || typeof current !== 'object') return undefined;
    return (current as Record<string, unknown>)[part];
  }, source) as string | undefined;
}

function interpolate(value: string, values?: TranslationValues) {
  if (!values) return value;
  return Object.entries(values).reduce((text, [key, replacement]) => text.split(`{{${key}}}`).join(String(replacement)), value);
}

export function translateKey(language: string, key: string, values?: TranslationValues) {
  const normalized = (language in localeResources ? language : 'en') as LocaleResourceCode;
  const translated = lookup(localeResources[normalized], key) || lookup(localeResources.en, key);
  if (translated) return interpolate(translated, values);
  return interpolate(getTranslation(normalized, key), values);
}
