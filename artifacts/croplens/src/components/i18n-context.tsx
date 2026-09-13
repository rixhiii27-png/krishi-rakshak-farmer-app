import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from 'react';
import {
  interpolate,
  languageOptions,
  translations,
  type AppLanguage,
  type TranslationKey,
} from '@/lib/i18n';

type I18nContextValue = {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  t: (key: TranslationKey, variables?: Record<string, string | number>) => string;
  languages: typeof languageOptions;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  language,
  setLanguage,
  children,
}: {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  children: ReactNode;
}) {
  const t = useCallback(
    (key: TranslationKey, variables?: Record<string, string | number>) =>
      interpolate(translations[language][key] ?? translations.en[key], variables),
    [language],
  );
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const value = useMemo(
    () => ({ language, setLanguage, t, languages: languageOptions }),
    [language, setLanguage, t],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}
