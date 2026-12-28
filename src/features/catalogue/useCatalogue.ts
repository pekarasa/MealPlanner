import { createDefaultCatalogue, type Catalogue } from '../../domain/catalogue';
import {
  createCategory,
  deleteCategory,
  renameCategory,
  type CategoryError,
} from '../../domain/categories';
import {
  addDish,
  removeDish,
  updateDish,
  type DishDraft,
  type DishError,
} from '../../domain/dishes';
import { generateId, type CategoryId, type DishId } from '../../domain/ids';
import { loadCatalogue, saveCatalogue } from '../../storage/catalogueRepository';
import {
  usePersistedState,
  type StateCodec,
  type StorageResult,
} from '../../storage/usePersistedState';
import type { StorageError } from '../../storage/storageError';
import { ok, type Result } from '../../shared/result';

export type CatalogueError = DishError | CategoryError | StorageError;

export interface CatalogueController {
  readonly catalogue: Catalogue;
  readonly loadError: StorageError | null;
  addDish(draft: DishDraft): Result<void, CatalogueError>;
  updateDish(dishId: DishId, draft: DishDraft): Result<void, CatalogueError>;
  removeDish(dishId: DishId): Result<void, CatalogueError>;
  createCategory(name: string): Result<void, CatalogueError>;
  renameCategory(categoryId: CategoryId, name: string): Result<void, CatalogueError>;
  deleteCategory(categoryId: CategoryId): Result<void, CatalogueError>;
  replaceCatalogue(catalogue: Catalogue): Result<void, CatalogueError>;
}

const catalogueCodec: StateCodec<Catalogue> = {
  load: (store) => loadCatalogue(store, generateId),
  save: saveCatalogue,
  createInitial: () => createDefaultCatalogue(generateId),
};

export function useCatalogue(storage: StorageResult): CatalogueController {
  const persisted = usePersistedState(storage, catalogueCodec);
  const { update } = persisted;

  return {
    catalogue: persisted.state,
    loadError: persisted.loadError,
    addDish: (draft) => update((catalogue) => addDish(catalogue, draft, generateId)),
    updateDish: (dishId, draft) => update((catalogue) => updateDish(catalogue, dishId, draft)),
    removeDish: (dishId) => update((catalogue) => removeDish(catalogue, dishId)),
    createCategory: (name) => update((catalogue) => createCategory(catalogue, name, generateId)),
    renameCategory: (categoryId, name) =>
      update((catalogue) => renameCategory(catalogue, categoryId, name)),
    deleteCategory: (categoryId) => update((catalogue) => deleteCategory(catalogue, categoryId)),
    replaceCatalogue: (replacement) => update(() => ok(replacement)),
  };
}
