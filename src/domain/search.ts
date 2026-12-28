import type { Dish } from './catalogue';

export function searchDishes(dishes: readonly Dish[], query: string): Dish[] {
  const terms = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term !== '');
  if (terms.length === 0) {
    return [...dishes];
  }

  return dishes.filter((dish) => {
    const searchable = [dish.title, ...dish.ingredients].map((text) => text.toLowerCase());
    return terms.every((term) => searchable.some((text) => text.includes(term)));
  });
}
