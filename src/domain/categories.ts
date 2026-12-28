import { err, ok, type Result } from '../shared/result';
import type { Catalogue, Category } from './catalogue';
import { caseInsensitiveKey } from '../shared/text';
import { createCategoryId, type CategoryId, type IdGenerator } from './ids';

export type CategoryError =
  | { readonly code: 'nameRequired' }
  | { readonly code: 'nameTaken'; readonly name: string }
  | { readonly code: 'categoryNotFound'; readonly categoryId: CategoryId };

export function createCategory(
  catalogue: Catalogue,
  name: string,
  generate: IdGenerator,
): Result<Catalogue, CategoryError> {
  const validName = validateName(catalogue, name, null);
  if (!validName.ok) {
    return validName;
  }

  const category: Category = { id: createCategoryId(generate), name: validName.value };
  return ok({ ...catalogue, categories: [...catalogue.categories, category] });
}

export function renameCategory(
  catalogue: Catalogue,
  categoryId: CategoryId,
  name: string,
): Result<Catalogue, CategoryError> {
  if (!hasCategory(catalogue, categoryId)) {
    return err({ code: 'categoryNotFound', categoryId });
  }

  const validName = validateName(catalogue, name, categoryId);
  if (!validName.ok) {
    return validName;
  }

  const categories = catalogue.categories.map((category) =>
    category.id === categoryId ? { ...category, name: validName.value } : category,
  );
  return ok({ ...catalogue, categories });
}

export function deleteCategory(
  catalogue: Catalogue,
  categoryId: CategoryId,
): Result<Catalogue, CategoryError> {
  if (!hasCategory(catalogue, categoryId)) {
    return err({ code: 'categoryNotFound', categoryId });
  }

  const dishes = catalogue.dishes.map((dish) => ({
    ...dish,
    categoryIds: dish.categoryIds.filter((id) => id !== categoryId),
  }));
  return ok({
    categories: catalogue.categories.filter((category) => category.id !== categoryId),
    dishes,
  });
}

function hasCategory(catalogue: Catalogue, categoryId: CategoryId): boolean {
  return catalogue.categories.some((category) => category.id === categoryId);
}

function validateName(
  catalogue: Catalogue,
  name: string,
  ownCategoryId: CategoryId | null,
): Result<string, CategoryError> {
  const trimmed = name.trim();
  if (trimmed === '') {
    return err({ code: 'nameRequired' });
  }

  const key = caseInsensitiveKey(trimmed);
  const isTaken = catalogue.categories.some(
    (category) => category.id !== ownCategoryId && caseInsensitiveKey(category.name) === key,
  );
  if (isTaken) {
    return err({ code: 'nameTaken', name: trimmed });
  }

  return ok(trimmed);
}
