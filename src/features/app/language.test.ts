import { describe, expect, it } from 'vitest';
import { isLanguagePreference, resolveLanguage } from './language';

describe('resolveLanguage', () => {
  it('follows the system languages when no choice was made', () => {
    expect(resolveLanguage('system', ['de-CH', 'en'])).toBe('de');
    expect(resolveLanguage('system', ['en-GB'])).toBe('en');
  });

  it('uses English when no system language is available', () => {
    expect(resolveLanguage('system', ['fr'])).toBe('en');
  });

  it('uses the chosen language regardless of the system', () => {
    expect(resolveLanguage('de', ['en'])).toBe('de');
    expect(resolveLanguage('en', ['de'])).toBe('en');
  });

  it('follows the system for a chosen language that no longer exists', () => {
    expect(resolveLanguage('xx', ['de'])).toBe('de');
  });
});

describe('isLanguagePreference', () => {
  it('accepts system and the available languages only', () => {
    expect(isLanguagePreference('system')).toBe(true);
    expect(isLanguagePreference('de')).toBe(true);
    expect(isLanguagePreference('xx')).toBe(false);
    expect(isLanguagePreference(undefined)).toBe(false);
  });
});
