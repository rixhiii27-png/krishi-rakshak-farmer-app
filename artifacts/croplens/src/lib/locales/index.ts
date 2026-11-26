import { en } from './en';
import { hi } from './hi';
import { bn } from './bn';
import { te } from './te';
import { mr } from './mr';
import { ta } from './ta';
import { ur } from './ur';
import { gu } from './gu';
import { kn } from './kn';
import { ml } from './ml';
import { or } from './or';
import { pa } from './pa';
import { as } from './as';
import { mai } from './mai';
import { sa } from './sa';
import { kok } from './kok';
import { ne } from './ne';
import { sd } from './sd';
import { doi } from './doi';
import { mni } from './mni';
import { brx } from './brx';
import { sat } from './sat';
import { ks } from './ks';
import type { AppLanguage, TranslationDictionary } from './types';

export * from './types';

export const LOCALES: Record<AppLanguage, TranslationDictionary> = {
  en,
  hi,
  bn,
  te,
  mr,
  ta,
  ur,
  gu,
  kn,
  ml,
  or,
  pa,
  as,
  mai,
  sa,
  kok,
  ne,
  sd,
  doi,
  mni,
  brx,
  sat,
  ks,
};

export function getDictionary(lang: AppLanguage): TranslationDictionary {
  return LOCALES[lang] || LOCALES.en;
}

const missingTranslationsLogged = new Set<string>();

export function translateKey(lang: AppLanguage, key: string, fallback?: string): string {
  const dict = LOCALES[lang] || LOCALES.en;
  if (dict && dict[key]) {
    return dict[key];
  }

  // Developer mode missing translation reporting
  if (import.meta.env?.DEV && lang !== 'en') {
    const reportKey = `${lang}:${key}`;
    if (!missingTranslationsLogged.has(reportKey)) {
      missingTranslationsLogged.add(reportKey);
      console.warn(`[Krishi i18n] Missing translation: "${key}" for language "${lang}". Falling back to English.`);
    }
  }

  if (LOCALES.en && LOCALES.en[key]) {
    return LOCALES.en[key];
  }
  return fallback || key;
}
