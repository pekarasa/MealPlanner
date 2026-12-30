import { describe, expect, it } from 'vitest';
import type { Catalogue } from '../../domain/catalogue';
import type { CategoryId } from '../../domain/ids';
import { CATALOGUE_FIXTURE, PASTA, POTATOES } from '../../test/catalogueFixture';
import {
  CATEGORY_PALETTE,
  categoryColour,
  dishColour,
  primaryCategory,
  UNCATEGORISED_COLOUR,
} from './categoryColours';

const [rotkraut, gnocchi, gemuesepfanne] = CATALOGUE_FIXTURE.dishes;

describe('categoryColour', () => {
  it('assigns the palette colours by category position', () => {
    const [potatoes, pasta] = CATALOGUE_FIXTURE.categories;

    expect(categoryColour(CATALOGUE_FIXTURE, potatoes)).toBe(CATEGORY_PALETTE[0]);
    expect(categoryColour(CATALOGUE_FIXTURE, pasta)).toBe(CATEGORY_PALETTE[1]);
  });

  it('starts again with the first colour when the palette is exhausted', () => {
    const categories = Array.from({ length: CATEGORY_PALETTE.length + 1 }, (_, index) => ({
      id: `cat-${index}` as CategoryId,
      name: `Category ${index}`,
    }));
    const catalogue: Catalogue = { categories, dishes: [] };

    expect(categoryColour(catalogue, categories[CATEGORY_PALETTE.length])).toBe(
      CATEGORY_PALETTE[0],
    );
  });

  it('uses the neutral colour without a known category', () => {
    expect(categoryColour(CATALOGUE_FIXTURE, null)).toBe(UNCATEGORISED_COLOUR);
    expect(
      categoryColour(CATALOGUE_FIXTURE, { id: 'unknown' as CategoryId, name: 'Unknown' }),
    ).toBe(UNCATEGORISED_COLOUR);
  });
});

describe('primaryCategory', () => {
  it('takes the first category of the dish in catalogue order', () => {
    const reordered = { ...rotkraut, categoryIds: [PASTA, POTATOES] };

    expect(primaryCategory(CATALOGUE_FIXTURE, reordered)?.id).toBe(POTATOES);
    expect(primaryCategory(CATALOGUE_FIXTURE, gnocchi)?.id).toBe(PASTA);
  });

  it('returns null for uncategorised dishes', () => {
    expect(primaryCategory(CATALOGUE_FIXTURE, gemuesepfanne)).toBeNull();
  });
});

describe('dishColour', () => {
  it('uses the colour of the primary category', () => {
    expect(dishColour(CATALOGUE_FIXTURE, rotkraut)).toBe(CATEGORY_PALETTE[0]);
    expect(dishColour(CATALOGUE_FIXTURE, gnocchi)).toBe(CATEGORY_PALETTE[1]);
    expect(dishColour(CATALOGUE_FIXTURE, gemuesepfanne)).toBe(UNCATEGORISED_COLOUR);
  });
});
