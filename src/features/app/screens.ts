import type { DishId } from '../../domain/ids';

export type Screen =
  | { readonly kind: 'home' }
  | { readonly kind: 'week' }
  | { readonly kind: 'settings' }
  | { readonly kind: 'newDish' }
  | { readonly kind: 'editDish'; readonly dishId: DishId };

export const HOME_SCREEN: Screen = { kind: 'home' };
