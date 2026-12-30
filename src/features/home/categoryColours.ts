import type { Catalogue, Category, Dish } from '../../domain/catalogue';

export interface CategoryColour {
  readonly background: string;
  readonly text: string;
}

const WHITE = '#ffffff';

// Accessible variants of the iOS system colours, readable with white text.
export const CATEGORY_PALETTE: readonly CategoryColour[] = [
  { background: '#248a3d', text: WHITE },
  { background: '#c93400', text: WHITE },
  { background: '#0040dd', text: WHITE },
  { background: '#8944ab', text: WHITE },
  { background: '#0071a4', text: WHITE },
  { background: '#d30f45', text: WHITE },
  { background: '#3634a3', text: WHITE },
  { background: '#7f6545', text: WHITE },
];

export const UNCATEGORISED_COLOUR: CategoryColour = { background: '#6c6c70', text: WHITE };

export function categoryColour(catalogue: Catalogue, category: Category | null): CategoryColour {
  if (category === null) {
    return UNCATEGORISED_COLOUR;
  }
  const index = catalogue.categories.findIndex((candidate) => candidate.id === category.id);
  if (index < 0) {
    return UNCATEGORISED_COLOUR;
  }
  return CATEGORY_PALETTE[index % CATEGORY_PALETTE.length];
}

export function primaryCategory(catalogue: Catalogue, dish: Dish): Category | null {
  return catalogue.categories.find((category) => dish.categoryIds.includes(category.id)) ?? null;
}

export function dishColour(catalogue: Catalogue, dish: Dish): CategoryColour {
  return categoryColour(catalogue, primaryCategory(catalogue, dish));
}
