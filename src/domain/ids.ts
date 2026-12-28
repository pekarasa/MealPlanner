export type DishId = string & { readonly __brand: 'DishId' };
export type CategoryId = string & { readonly __brand: 'CategoryId' };

export type IdGenerator = () => string;

export const generateId: IdGenerator = () => crypto.randomUUID();

export function createDishId(generate: IdGenerator): DishId {
  return generate() as DishId;
}

export function createCategoryId(generate: IdGenerator): CategoryId {
  return generate() as CategoryId;
}
