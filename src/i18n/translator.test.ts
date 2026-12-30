import { describe, expect, it } from 'vitest';
import { activeLanguage, format, liveTexts, plural, setActiveLanguage } from './translator';

describe('format', () => {
  it('replaces placeholders by their values', () => {
    expect(format('{count} of {total}', { count: 2, total: 'five' })).toBe('2 of five');
  });

  it('keeps placeholders without a value', () => {
    expect(format('Hello {name}', {})).toBe('Hello {name}');
  });
});

describe('plural', () => {
  const forms = { one: '{count} dish', other: '{count} dishes' };

  it('chooses the form for the count', () => {
    expect(plural(forms, 1)).toBe('1 dish');
    expect(plural(forms, 0)).toBe('0 dishes');
    expect(plural(forms, 3)).toBe('3 dishes');
  });
});

describe('liveTexts', () => {
  it('reads from the language that is active at the time of access', () => {
    const screen = liveTexts((messages) => messages.screen);
    expect(screen.settings).toBe('Settings');

    setActiveLanguage('de');

    expect(screen.settings).toBe('Einstellungen');
    expect({ ...screen }).toMatchObject({ settings: 'Einstellungen' });
  });
});

describe('setActiveLanguage', () => {
  it('falls back to English for an unknown language', () => {
    setActiveLanguage('xx');

    expect(activeLanguage().code).toBe('en');
  });
});
