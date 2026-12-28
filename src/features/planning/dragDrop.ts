import { parseIsoDate, type IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import { isObject, isString } from '../../shared/json';

export interface DishDragData {
  readonly kind: 'dish';
  readonly dishId: DishId;
}

export interface DayDropData {
  readonly kind: 'day';
  readonly date: IsoDate;
}

export interface Placement {
  readonly dishId: DishId;
  readonly date: IsoDate;
}

export function dishDragId(dishId: DishId): string {
  return `dish-${dishId}`;
}

export function dayDropId(date: IsoDate): string {
  return `day-${date}`;
}

export function placementFromDrop(dragData: unknown, dropData: unknown): Placement | null {
  const dish = readDishDragData(dragData);
  const day = readDayDropData(dropData);
  if (dish === null || day === null) {
    return null;
  }
  return { dishId: dish.dishId, date: day.date };
}

function readDishDragData(data: unknown): DishDragData | null {
  if (!isObject(data) || data.kind !== 'dish' || !isString(data.dishId)) {
    return null;
  }
  return { kind: 'dish', dishId: data.dishId as DishId };
}

export function readDayDragData(data: unknown): IsoDate | null {
  return readDayDropData(data)?.date ?? null;
}

export function dayMoveFromDrop(
  dragData: unknown,
  dropData: unknown,
): { readonly fromDate: IsoDate; readonly toDate: IsoDate } | null {
  const fromDate = readDayDragData(dragData);
  const toDate = readDayDragData(dropData);
  if (fromDate === null || toDate === null || fromDate === toDate) {
    return null;
  }
  return { fromDate, toDate };
}

function readDayDropData(data: unknown): DayDropData | null {
  if (!isObject(data) || data.kind !== 'day' || !isString(data.date)) {
    return null;
  }
  const date = parseIsoDate(data.date);
  return date.ok ? { kind: 'day', date: date.value } : null;
}
