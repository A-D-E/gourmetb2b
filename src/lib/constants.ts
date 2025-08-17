// Language and Country mapping constants

export const LANGUAGE_MAP = {
  1: 'de', // German
  2: 'en', // English
  3: 'es', // Spanish
  4: 'fr', // French
} as const;

export const COUNTRY_MAP = {
  1: 'Germany',
  2: 'Other',
  3: 'France',
  4: 'Spain',
} as const;

// Reverse mappings for easy lookup
export const LANGUAGE_CODE_TO_ID = {
  'de': 1,
  'en': 2,
  'es': 3,
  'fr': 4,
} as const;

export const COUNTRY_NAME_TO_ID = {
  'Germany': 1,
  'Other': 2,
  'France': 3,
  'Spain': 4,
} as const;

// Type helpers
export type LanguageId = keyof typeof LANGUAGE_MAP;
export type CountryId = keyof typeof COUNTRY_MAP;
export type LanguageCode = typeof LANGUAGE_MAP[LanguageId];
export type CountryName = typeof COUNTRY_MAP[CountryId];