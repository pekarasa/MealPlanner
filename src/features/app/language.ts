import { DEFAULT_LANGUAGE, findLanguage, matchLanguage } from '../../i18n/languages';

export const SYSTEM_LANGUAGE = 'system';

/** Either SYSTEM_LANGUAGE or the code of a language file. */
export type LanguagePreference = string;

export const LANGUAGE_STORAGE_KEY = 'mealplanner.language';

export function isLanguagePreference(value: unknown): value is LanguagePreference {
  return (
    value === SYSTEM_LANGUAGE || (typeof value === 'string' && findLanguage(value) !== undefined)
  );
}

export function resolveLanguage(
  preference: LanguagePreference,
  systemLanguages: readonly string[],
): string {
  if (preference !== SYSTEM_LANGUAGE && findLanguage(preference) !== undefined) {
    return preference;
  }
  return matchLanguage(systemLanguages) ?? DEFAULT_LANGUAGE;
}
