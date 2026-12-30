import { describe, expect, it } from 'vitest';
import { setActiveLanguage } from '../../i18n/translator';
import { describeImportError, describeImportSummary } from './messages';

describe('describeImportError', () => {
  it('names the invalid field and the problem', () => {
    expect(
      describeImportError({
        code: 'invalidField',
        path: 'categories',
        problem: { code: 'duplicate', value: 'Rice' },
      }),
    ).toBe('Invalid data at categories: contains "Rice" more than once.');
    expect(
      describeImportError({ code: 'invalidField', path: 'dishes', problem: { code: 'notList' } }),
    ).toBe('Invalid data at dishes: must be a list.');
  });

  it('names an unsupported version', () => {
    expect(describeImportError({ code: 'unsupportedVersion', version: 7 })).toBe(
      'This file uses format version 7, which is not supported.',
    );
  });
});

describe('describeImportSummary', () => {
  it('counts added and skipped entries with singular and plural', () => {
    expect(describeImportSummary({ addedDishes: 1, addedCategories: 2, skippedDishes: 0 })).toBe(
      'Added 1 dish and 2 categories. Skipped 0 dishes that already exist.',
    );
  });

  it('uses the active language', () => {
    setActiveLanguage('de');

    expect(describeImportSummary({ addedDishes: 2, addedCategories: 1, skippedDishes: 1 })).toBe(
      '2 Menüs und 1 Kategorie hinzugefügt. 1 Menü bereits vorhanden und übersprungen.',
    );
  });
});
