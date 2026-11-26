export type AppLanguage =
  | 'en'
  | 'hi'
  | 'bn'
  | 'te'
  | 'mr'
  | 'ta'
  | 'ur'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'or'
  | 'pa'
  | 'as'
  | 'mai'
  | 'sa'
  | 'kok'
  | 'ne'
  | 'sd'
  | 'doi'
  | 'mni'
  | 'brx'
  | 'sat'
  | 'ks';

export type LanguageOption = {
  code: AppLanguage;
  native: string;
  english: string;
  script: string;
  dir: 'ltr' | 'rtl';
  bcp47: string;
  available: boolean;
};

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', native: 'English', english: 'English', script: 'Latin', dir: 'ltr', bcp47: 'en-IN', available: true },
  { code: 'hi', native: 'हिन्दी', english: 'Hindi', script: 'Devanagari', dir: 'ltr', bcp47: 'hi-IN', available: true },
  { code: 'bn', native: 'বাংলা', english: 'Bengali', script: 'Bengali', dir: 'ltr', bcp47: 'bn-IN', available: true },
  { code: 'te', native: 'తెలుగు', english: 'Telugu', script: 'Telugu', dir: 'ltr', bcp47: 'te-IN', available: true },
  { code: 'mr', native: 'मराठी', english: 'Marathi', script: 'Devanagari', dir: 'ltr', bcp47: 'mr-IN', available: true },
  { code: 'ta', native: 'தமிழ்', english: 'Tamil', script: 'Tamil', dir: 'ltr', bcp47: 'ta-IN', available: true },
  { code: 'ur', native: 'اردو', english: 'Urdu', script: 'Perso-Arabic', dir: 'rtl', bcp47: 'ur-IN', available: true },
  { code: 'gu', native: 'ગુજરાતી', english: 'Gujarati', script: 'Gujarati', dir: 'ltr', bcp47: 'gu-IN', available: true },
  { code: 'kn', native: 'ಕನ್ನಡ', english: 'Kannada', script: 'Kannada', dir: 'ltr', bcp47: 'kn-IN', available: true },
  { code: 'ml', native: 'മലയാളം', english: 'Malayalam', script: 'Malayalam', dir: 'ltr', bcp47: 'ml-IN', available: true },
  { code: 'or', native: 'ଓଡ଼ିଆ', english: 'Odia', script: 'Odia', dir: 'ltr', bcp47: 'or-IN', available: true },
  { code: 'pa', native: 'ਪੰਜਾਬੀ', english: 'Punjabi', script: 'Gurmukhi', dir: 'ltr', bcp47: 'pa-IN', available: true },
  { code: 'as', native: 'অসমীয়া', english: 'Assamese', script: 'Bengali-Assamese', dir: 'ltr', bcp47: 'as-IN', available: true },
  { code: 'mai', native: 'मैथिली', english: 'Maithili', script: 'Devanagari', dir: 'ltr', bcp47: 'mai-IN', available: true },
  { code: 'sa', native: 'संस्कृतम्', english: 'Sanskrit', script: 'Devanagari', dir: 'ltr', bcp47: 'sa-IN', available: true },
  { code: 'kok', native: 'कोंकणी', english: 'Konkani', script: 'Devanagari', dir: 'ltr', bcp47: 'kok-IN', available: true },
  { code: 'ne', native: 'नेपाली', english: 'Nepali', script: 'Devanagari', dir: 'ltr', bcp47: 'ne-IN', available: true },
  { code: 'sd', native: 'سنڌي', english: 'Sindhi', script: 'Arabic-Sindhi', dir: 'rtl', bcp47: 'sd-IN', available: true },
  { code: 'doi', native: 'डोगरी', english: 'Dogri', script: 'Devanagari', dir: 'ltr', bcp47: 'doi-IN', available: true },
  { code: 'mni', native: 'ꯃꯤꯇꯩꯂꯣꯟ', english: 'Manipuri (Meitei)', script: 'Meetei Mayek', dir: 'ltr', bcp47: 'mni-IN', available: true },
  { code: 'brx', native: 'बड़ो', english: 'Bodo', script: 'Devanagari', dir: 'ltr', bcp47: 'brx-IN', available: true },
  { code: 'sat', native: 'ᱥᱟᱱᱛᱟᱲᱤ', english: 'Santali', script: 'Ol Chiki', dir: 'ltr', bcp47: 'sat-IN', available: true },
  { code: 'ks', native: 'کٲشُر', english: 'Kashmiri', script: 'Nastaliq', dir: 'rtl', bcp47: 'ks-IN', available: true },
];

export type TranslationDictionary = Record<string, string>;
