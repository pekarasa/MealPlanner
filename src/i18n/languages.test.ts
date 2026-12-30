import { describe, expect, it } from 'vitest';
import { isObject } from '../shared/json';
import { DEFAULT_LANGUAGE, findLanguage, LANGUAGES, matchLanguage } from './languages';

const RAW_LOCALE_FILES = import.meta.glob<unknown>('./locales/*.json', {
  eager: true,
  import: 'default',
});

const REFERENCE = RAW_LOCALE_FILES[`./locales/${DEFAULT_LANGUAGE}.json`];

interface TextEntry {
  readonly key: string;
  readonly placeholders: string;
}

function textEntries(value: unknown, prefix = ''): TextEntry[] {
  if (typeof value === 'string') {
    const placeholders = [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
    return [{ key: prefix, placeholders: placeholders.join(',') }];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => textEntries(item, `${prefix}[${index}]`));
  }
  if (isObject(value)) {
    return Object.entries(value).flatMap(([key, item]) =>
      textEntries(item, prefix === '' ? key : `${prefix}.${key}`),
    );
  }
  return [{ key: prefix, placeholders: `unexpected ${typeof value}` }];
}

describe('language files', () => {
  it('offers English and German', () => {
    expect(LANGUAGES.map((language) => [language.code, language.name])).toEqual([
      ['en', 'English'],
      ['de', 'Deutsch'],
    ]);
  });

  it.each(Object.keys(RAW_LOCALE_FILES))(
    '%s contains the same texts and placeholders as the English file',
    (path) => {
      expect(textEntries(RAW_LOCALE_FILES[path])).toEqual(textEntries(REFERENCE));
    },
  );

  it('fills texts missing in a language file from English', () => {
    expect(findLanguage('de')?.messages.screen.settings).toBe('Einstellungen');
    expect(findLanguage('en')?.messages.screen.settings).toBe('Settings');
  });
});

describe('matchLanguage', () => {
  it('picks the first preferred language that has a language file', () => {
    expect(matchLanguage(['fr', 'de', 'en'])).toBe('de');
  });

  it('matches a regional variant to its language', () => {
    expect(matchLanguage(['de-CH'])).toBe('de');
    expect(matchLanguage(['EN-us'])).toBe('en');
  });

  it('returns null when no preferred language is available', () => {
    expect(matchLanguage(['fr', 'it'])).toBeNull();
    expect(matchLanguage([])).toBeNull();
  });
});
