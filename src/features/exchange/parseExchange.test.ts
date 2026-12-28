import { describe, expect, it } from 'vitest';
import { parseExchangeDocument } from './parseExchange';

const VALID_DOCUMENT = {
  version: 1,
  categories: ['Potatoes', 'Pasta', 'Rice'],
  dishes: [
    {
      title: 'Fischstäbchen',
      categories: ['Potatoes'],
      ingredients: ['Spinach', 'Fish sticks'],
      source: null,
      variant: null,
    },
    {
      title: 'Kartoffel-Erbsen-Curry mit Reis',
      categories: ['Rice'],
      ingredients: [],
      source: 'Könemann p. 192',
      variant: 'Pastinakemarroni',
    },
  ],
};

function parseJson(value: unknown) {
  return parseExchangeDocument(JSON.stringify(value));
}

describe('parseExchangeDocument', () => {
  it('parses a valid version 1 document', () => {
    expect(parseJson(VALID_DOCUMENT)).toEqual({ ok: true, value: VALID_DOCUMENT });
  });

  it('accepts a document without dishes and categories', () => {
    expect(parseJson({ version: 1, categories: [], dishes: [] })).toEqual({
      ok: true,
      value: { version: 1, categories: [], dishes: [] },
    });
  });

  it('treats missing source and variant as null', () => {
    const dish = { ...VALID_DOCUMENT.dishes[0], source: undefined, variant: undefined };

    const result = parseJson({ ...VALID_DOCUMENT, dishes: [dish] });

    expect(result.ok && result.value.dishes[0]).toMatchObject({ source: null, variant: null });
  });

  it('rejects text that is not valid JSON', () => {
    expect(parseExchangeDocument('{"version": 1,')).toEqual({
      ok: false,
      error: { code: 'invalidJson' },
    });
  });

  it('rejects a document with a different version', () => {
    expect(parseJson({ ...VALID_DOCUMENT, version: 2 })).toEqual({
      ok: false,
      error: { code: 'unsupportedVersion', version: 2 },
    });
  });

  it('rejects a document without version', () => {
    expect(parseJson({ ...VALID_DOCUMENT, version: undefined })).toEqual({
      ok: false,
      error: { code: 'unsupportedVersion', version: undefined },
    });
  });

  it('rejects a root value that is not an object', () => {
    expect(parseJson(['not', 'an', 'object'])).toEqual({
      ok: false,
      error: { code: 'invalidField', path: 'document', problem: 'must be a JSON object' },
    });
  });

  it('rejects a dish without title and names its position', () => {
    const dishes = [VALID_DOCUMENT.dishes[0], { ...VALID_DOCUMENT.dishes[1], title: undefined }];

    expect(parseJson({ ...VALID_DOCUMENT, dishes })).toEqual({
      ok: false,
      error: {
        code: 'invalidField',
        path: 'dishes[1].title',
        problem: 'must be a non-empty text',
      },
    });
  });

  it('rejects a title that is only whitespace', () => {
    const dishes = [{ ...VALID_DOCUMENT.dishes[0], title: '   ' }];

    expect(parseJson({ ...VALID_DOCUMENT, dishes })).toEqual({
      ok: false,
      error: {
        code: 'invalidField',
        path: 'dishes[0].title',
        problem: 'must be a non-empty text',
      },
    });
  });

  it('rejects categories that are not a list', () => {
    expect(parseJson({ ...VALID_DOCUMENT, categories: 'Potatoes' })).toEqual({
      ok: false,
      error: { code: 'invalidField', path: 'categories', problem: 'must be a list' },
    });
  });

  it('rejects a dish ingredient that is not a text', () => {
    const dishes = [{ ...VALID_DOCUMENT.dishes[0], ingredients: ['Spinach', 42] }];

    expect(parseJson({ ...VALID_DOCUMENT, dishes })).toEqual({
      ok: false,
      error: {
        code: 'invalidField',
        path: 'dishes[0].ingredients[1]',
        problem: 'must be a non-empty text',
      },
    });
  });

  it('rejects a source that is neither text nor null', () => {
    const dishes = [{ ...VALID_DOCUMENT.dishes[0], source: 12 }];

    expect(parseJson({ ...VALID_DOCUMENT, dishes })).toEqual({
      ok: false,
      error: {
        code: 'invalidField',
        path: 'dishes[0].source',
        problem: 'must be a text or null',
      },
    });
  });

  it('rejects category names that differ only in case', () => {
    expect(parseJson({ ...VALID_DOCUMENT, categories: ['Rice', 'rice '] })).toEqual({
      ok: false,
      error: {
        code: 'invalidField',
        path: 'categories',
        problem: 'contains "rice " more than once',
      },
    });
  });
});

describe('parseExchangeDocument dish details', () => {
  it('rejects a dish that is not an object', () => {
    expect(parseJson({ ...VALID_DOCUMENT, dishes: ['Gnocchi'] })).toEqual({
      ok: false,
      error: { code: 'invalidField', path: 'dishes[0]', problem: 'must be an object' },
    });
  });

  it('rejects dish categories that are not a list', () => {
    const dishes = [{ ...VALID_DOCUMENT.dishes[0], categories: 'Potatoes' }];

    expect(parseJson({ ...VALID_DOCUMENT, dishes })).toEqual({
      ok: false,
      error: { code: 'invalidField', path: 'dishes[0].categories', problem: 'must be a list' },
    });
  });

  it('rejects a variant that is neither text nor null', () => {
    const dishes = [{ ...VALID_DOCUMENT.dishes[0], variant: false }];

    expect(parseJson({ ...VALID_DOCUMENT, dishes })).toEqual({
      ok: false,
      error: {
        code: 'invalidField',
        path: 'dishes[0].variant',
        problem: 'must be a text or null',
      },
    });
  });
});
