import { describe, expect, it } from 'vitest';
import { err, ok } from './result';
import { parseArray } from './json';

const parseNumber = (item: unknown) =>
  typeof item === 'number' ? ok(item) : err('must be a number');

describe('parseArray', () => {
  it('parses every item of a list', () => {
    expect(parseArray([1, 2], parseNumber)).toEqual({ ok: true, value: [1, 2] });
  });

  it('rejects a value that is not a list', () => {
    expect(parseArray('1,2', parseNumber)).toEqual({ ok: false, error: 'must be an array' });
  });

  it('names the position of the first invalid item', () => {
    expect(parseArray([1, 'two'], parseNumber)).toEqual({
      ok: false,
      error: 'entry 1: must be a number',
    });
  });
});
