import { isObject } from '../shared/json';
import english from './locales/en.json';

export type Messages = typeof english;

export interface Language {
  readonly code: string;
  readonly name: string;
  readonly messages: Messages;
}

export const DEFAULT_LANGUAGE = 'en';

// Every JSON file in ./locales is a language; the file name is its code (e.g. fr.json -> "fr").
const LOCALE_FILES = import.meta.glob<unknown>('./locales/*.json', {
  eager: true,
  import: 'default',
});

export const LANGUAGES: readonly Language[] = Object.entries(LOCALE_FILES)
  .map(([path, content]) => createLanguage(languageCodeOf(path), content))
  .sort(compareLanguages);

export function findLanguage(code: string): Language | undefined {
  return LANGUAGES.find((language) => language.code === code);
}

export function defaultLanguage(): Language {
  const language = findLanguage(DEFAULT_LANGUAGE);
  if (language === undefined) {
    throw new Error(`The default language file ${DEFAULT_LANGUAGE}.json is missing.`);
  }
  return language;
}

export function matchLanguage(preferredTags: readonly string[]): string | null {
  for (const tag of preferredTags) {
    const normalised = tag.toLowerCase();
    const exact = LANGUAGES.find((language) => language.code.toLowerCase() === normalised);
    if (exact !== undefined) {
      return exact.code;
    }
    const primary = normalised.split('-')[0];
    const related = LANGUAGES.find(
      (language) => language.code.toLowerCase().split('-')[0] === primary,
    );
    if (related !== undefined) {
      return related.code;
    }
  }
  return null;
}

function languageCodeOf(path: string): string {
  return path.replace(/^.*\//, '').replace(/\.json$/, '');
}

function createLanguage(code: string, content: unknown): Language {
  const messages = withFallback(english, content) as Messages;
  return { code, name: messages.meta.name, messages };
}

function compareLanguages(first: Language, second: Language): number {
  if (first.code === DEFAULT_LANGUAGE) {
    return -1;
  }
  if (second.code === DEFAULT_LANGUAGE) {
    return 1;
  }
  return first.name.localeCompare(second.name);
}

// Texts missing in a language file are taken from English, so a partly translated file still works.
function withFallback(base: unknown, translated: unknown): unknown {
  if (isObject(base)) {
    const source = isObject(translated) ? translated : {};
    return Object.fromEntries(
      Object.entries(base).map(([key, value]) => [key, withFallback(value, source[key])]),
    );
  }
  if (Array.isArray(base)) {
    return Array.isArray(translated) && translated.length === base.length ? translated : base;
  }
  return typeof translated === typeof base ? translated : base;
}
