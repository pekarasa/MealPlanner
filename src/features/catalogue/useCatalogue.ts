import { useReducer } from 'react';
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
import {
  loadCatalogue,
  saveCatalogue,
  type KeyValueStore,
} from '../../storage/catalogueRepository';
import type { StorageError } from '../../storage/storageError';
import { err, ok, type Result } from '../../shared/result';

export type CatalogueError = DishError | CategoryError | StorageError;

export interface CatalogueState {
  readonly catalogue: Catalogue;
  readonly loadError: StorageError | null;
}

type CatalogueAction = { readonly type: 'committed'; readonly catalogue: Catalogue };

export interface CatalogueController extends CatalogueState {
  addDish(draft: DishDraft): Result<void, CatalogueError>;
  updateDish(dishId: DishId, draft: DishDraft): Result<void, CatalogueError>;
  removeDish(dishId: DishId): Result<void, CatalogueError>;
  createCategory(name: string): Result<void, CatalogueError>;
  renameCategory(categoryId: CategoryId, name: string): Result<void, CatalogueError>;
  deleteCategory(categoryId: CategoryId): Result<void, CatalogueError>;
  replaceCatalogue(catalogue: Catalogue): Result<void, CatalogueError>;
}

type StorageResult = Result<KeyValueStore, StorageError>;

export function useCatalogue(storage: StorageResult): CatalogueController {
  const [state, dispatch] = useReducer(catalogueReducer, storage, initialState);

  const commit = (
    change: (catalogue: Catalogue) => Result<Catalogue, DishError | CategoryError>,
  ): Result<void, CatalogueError> => {
    if (state.loadError !== null) {
      return err(state.loadError);
    }
    if (!storage.ok) {
      return err(storage.error);
    }

    const changed = change(state.catalogue);
    if (!changed.ok) {
      return changed;
    }

    const saved = saveCatalogue(storage.value, changed.value);
    if (!saved.ok) {
      return saved;
    }

    dispatch({ type: 'committed', catalogue: changed.value });
    return ok(undefined);
  };

  return {
    ...state,
    addDish: (draft) => commit((catalogue) => addDish(catalogue, draft, generateId)),
    updateDish: (dishId, draft) => commit((catalogue) => updateDish(catalogue, dishId, draft)),
    removeDish: (dishId) => commit((catalogue) => removeDish(catalogue, dishId)),
    createCategory: (name) => commit((catalogue) => createCategory(catalogue, name, generateId)),
    renameCategory: (categoryId, name) =>
      commit((catalogue) => renameCategory(catalogue, categoryId, name)),
    deleteCategory: (categoryId) => commit((catalogue) => deleteCategory(catalogue, categoryId)),
    replaceCatalogue: (replacement) => commit(() => ok(replacement)),
  };
}

function catalogueReducer(state: CatalogueState, action: CatalogueAction): CatalogueState {
  return { ...state, catalogue: action.catalogue };
}

function initialState(storage: StorageResult): CatalogueState {
  if (!storage.ok) {
    return { catalogue: createDefaultCatalogue(generateId), loadError: storage.error };
  }

  const loaded = loadCatalogue(storage.value, generateId);
  if (!loaded.ok) {
    return { catalogue: createDefaultCatalogue(generateId), loadError: loaded.error };
  }
  return { catalogue: loaded.value, loadError: null };
}
