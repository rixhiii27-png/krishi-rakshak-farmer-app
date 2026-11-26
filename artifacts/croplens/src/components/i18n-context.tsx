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
  isRtlLanguage,
  type AppLanguage,
  type LanguageOption,
  type TranslationKey,
} from '@/lib/i18n';

type I18nContextValue = {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  t: (key: TranslationKey, variables?: Record<string, string | number>) => string;
  languages: typeof languageOptions;
  isRtl: boolean;
  currentLanguageOption: LanguageOption;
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
  const isRtl = useMemo(() => isRtlLanguage(language), [language]);

  const currentLanguageOption = useMemo(
    () => languageOptions.find((l) => l.code === language) || languageOptions[0],
    [language],
  );

  const t = useCallback(
    (key: TranslationKey, variables?: Record<string, string | number>) => {
      const activeTranslations = translations[language] ?? translations.en;
      const raw = activeTranslations?.[key] ?? translations.en?.[key] ?? String(key);
      return interpolate(raw, variables);
    },
    [language],
  );

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    if (isRtl) {
      document.documentElement.classList.add('rtl-mode');
    } else {
      document.documentElement.classList.remove('rtl-mode');
    }
  }, [language, isRtl]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
      languages: languageOptions,
      isRtl,
      currentLanguageOption,
    }),
    [language, setLanguage, t, isRtl, currentLanguageOption],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}
