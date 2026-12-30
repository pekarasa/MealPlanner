import { err, ok, type Result } from '../shared/result';
import type { Catalogue } from './catalogue';
import type { DishId } from './ids';

export type PickError = { readonly code: 'dishNotFound'; readonly dishId: DishId };

export function pickDish(
  catalogue: Catalogue,
  pickedDishIds: readonly DishId[],
  dishId: DishId,
): Result<DishId[], PickError> {
  if (!catalogue.dishes.some((dish) => dish.id === dishId)) {
    return err({ code: 'dishNotFound', dishId });
  }
  if (pickedDishIds.includes(dishId)) {
    return ok([...pickedDishIds]);
  }
  return ok([...pickedDishIds, dishId]);
}

export function unpickDish(pickedDishIds: readonly DishId[], dishId: DishId): DishId[] {
  return pickedDishIds.filter((id) => id !== dishId);
}
