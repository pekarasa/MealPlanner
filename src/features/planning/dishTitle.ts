import type { Catalogue } from '../../domain/catalogue';
import type { DishId } from '../../domain/ids';
import { PLANNING_TEXT } from './messages';

export function dishTitle(catalogue: Catalogue, dishId: DishId): string {
  return (
    catalogue.dishes.find((dish) => dish.id === dishId)?.title ?? PLANNING_TEXT.dishNoLongerExists
  );
}
