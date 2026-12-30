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
  it('creates the default categories in order', () => {
    const catalogue = createDefaultCatalogue(sequentialIds());

    expect(catalogue.categories.map((category) => category.name)).toEqual([
      'Pasta',
      'Kartoffeln',
      'Reis',
      'Sonstige',
      'Kuchen und Wähen',
    ]);
  });

  it('pre-fills the starter dishes, each in one existing category', () => {
    const catalogue = createDefaultCatalogue(sequentialIds());
    const categoryIds = new Set(catalogue.categories.map((category) => category.id));

    expect(catalogue.dishes.length).toBeGreaterThan(0);
    for (const dish of catalogue.dishes) {
      expect(dish.categoryIds).toHaveLength(1);
      expect(categoryIds.has(dish.categoryIds[0])).toBe(true);
    }
  });

  it('gives every default category a distinct id', () => {
    const catalogue = createDefaultCatalogue(sequentialIds());
    const ids = catalogue.categories.map((category) => category.id);

    expect(new Set(ids).size).toBe(ids.length);
  });
});
