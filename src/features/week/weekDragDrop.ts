import type { DishId } from '../../domain/ids';
import { DISCARD_AREA, isValidDayIndex, type MoveTarget } from '../../domain/weekMoves';
import { isObject, isString } from '../../shared/json';

export interface WeekDishDragData {
  readonly kind: 'weekDish';
  readonly dishId: DishId;
}

export interface WeekTargetDropData {
  readonly kind: 'weekTarget';
  readonly target: MoveTarget;
}

export interface WeekMove {
  readonly dishId: DishId;
  readonly target: MoveTarget;
}

export const DISCARD_DROP_ID = 'week-discard';

export function weekDishDragId(dishId: DishId): string {
  return `week-dish-${dishId}`;
}

export function weekDayDropId(index: number): string {
  return `week-day-${index}`;
}

export function weekMoveFromDrop(dragData: unknown, dropData: unknown): WeekMove | null {
  const dishId = readDishId(dragData);
  const target = readTarget(dropData);
  if (dishId === null || target === null) {
    return null;
  }
  return { dishId, target };
}

function readDishId(data: unknown): DishId | null {
  if (!isObject(data) || data.kind !== 'weekDish' || !isString(data.dishId)) {
    return null;
  }
  return data.dishId as DishId;
}

function readTarget(data: unknown): MoveTarget | null {
  if (!isObject(data) || data.kind !== 'weekTarget') {
    return null;
  }
  if (data.target === DISCARD_AREA) {
    return DISCARD_AREA;
  }
  return typeof data.target === 'number' && isValidDayIndex(data.target) ? data.target : null;
}
