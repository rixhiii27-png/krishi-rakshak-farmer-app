import {
  LOCALES,
  LANGUAGE_OPTIONS,
  type AppLanguage,
  type LanguageOption,
  type TranslationDictionary,
} from './locales';

export type { AppLanguage, LanguageOption, TranslationDictionary };
export type TranslationKey = string;

export const languageOptions: LanguageOption[] = LANGUAGE_OPTIONS;

export const translations: Record<AppLanguage, TranslationDictionary> = LOCALES;

export function interpolate(value?: string, variables?: Record<string, string | number>): string {
  if (!value) return value ?? '';
  if (!variables) return value;
  return value.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(variables[key] ?? `{${key}}`),
  );
}

export function isRtlLanguage(lang: AppLanguage): boolean {
  const opt = LANGUAGE_OPTIONS.find((l) => l.code === lang);
  return opt?.dir === 'rtl';
}

export function getLanguageBcp47(lang: AppLanguage): string {
  const opt = LANGUAGE_OPTIONS.find((l) => l.code === lang);
  return opt?.bcp47 || 'en-IN';
}
