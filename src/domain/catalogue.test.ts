import { describe, expect, it } from 'vitest';
import { createDefaultCatalogue } from './catalogue';

function sequentialIds(): () => string {
  let next = 0;
  return () => {
    next += 1;
    return `id-${next}`;
  };
}

describe('createDefaultCatalogue', () => {
  it('creates the default categories in order without dishes', () => {
    const catalogue = createDefaultCatalogue(sequentialIds());

    expect(catalogue.categories.map((category) => category.name)).toEqual([
      'Potatoes',
      'Pasta',
      'Rice',
    ]);
    expect(catalogue.dishes).toEqual([]);
  });

  it('gives every default category a distinct id', () => {
    const catalogue = createDefaultCatalogue(sequentialIds());
    const ids = catalogue.categories.map((category) => category.id);

    expect(new Set(ids).size).toBe(ids.length);
  });
});
