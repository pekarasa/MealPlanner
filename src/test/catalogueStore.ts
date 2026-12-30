import type { Catalogue } from '../domain/catalogue';
import type { CategoryId } from '../domain/ids';
import { CATALOGUE_STORAGE_KEY } from '../storage/catalogueRepository';
import { toCatalogueRecord } from '../storage/catalogueRecord';
import { createMemoryStore, type MemoryStore } from './memoryStore';

export const CATALOGUE_WITHOUT_DISHES: Catalogue = {
  categories: [
    { id: 'cat-potatoes' as CategoryId, name: 'Potatoes' },
    { id: 'cat-pasta' as CategoryId, name: 'Pasta' },
    { id: 'cat-rice' as CategoryId, name: 'Rice' },
  ],
  dishes: [],
};

export function createStoreWithoutDishes(): MemoryStore {
  return createMemoryStore({
    [CATALOGUE_STORAGE_KEY]: JSON.stringify(toCatalogueRecord(CATALOGUE_WITHOUT_DISHES)),
  });
}
