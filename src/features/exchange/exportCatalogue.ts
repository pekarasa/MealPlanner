import type { Catalogue, Category } from '../../domain/catalogue';
import type { CategoryId } from '../../domain/ids';
import { EXCHANGE_FORMAT_VERSION, type ExchangeDocument } from './exchangeFormat';

export function exportCatalogue(catalogue: Catalogue): string {
  return JSON.stringify(toExchangeDocument(catalogue), null, 2);
}

export function toExchangeDocument(catalogue: Catalogue): ExchangeDocument {
  return {
    version: EXCHANGE_FORMAT_VERSION,
    categories: catalogue.categories.map((category) => category.name),
    dishes: catalogue.dishes.map((dish) => ({
      title: dish.title,
      categories: dish.categoryIds.map((categoryId) => findCategoryName(catalogue, categoryId)),
      ingredients: [...dish.ingredients],
      source: dish.source,
      variant: dish.variant,
    })),
  };
}

function findCategoryName(catalogue: Catalogue, categoryId: CategoryId): string {
  const category: Category | undefined = catalogue.categories.find(
    (candidate) => candidate.id === categoryId,
  );
  if (category === undefined) {
    throw new Error(`dish references unknown category "${categoryId}"`);
  }
  return category.name;
}
