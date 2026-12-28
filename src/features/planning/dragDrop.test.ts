import { describe, expect, it } from 'vitest';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import { dayDropId, dishDragId, placementFromDrop } from './dragDrop';

const DISH = { kind: 'dish', dishId: 'd1' };
const DAY = { kind: 'day', date: '2026-12-28' };

describe('placementFromDrop', () => {
  it('returns the dish and the day when a dish is dropped on a day', () => {
    expect(placementFromDrop(DISH, DAY)).toEqual({
      dishId: 'd1' as DishId,
      date: '2026-12-28' as IsoDate,
    });
  });

  it('returns null when the dish is dropped outside any day', () => {
    expect(placementFromDrop(DISH, undefined)).toBeNull();
  });

  it('returns null when a day is dragged onto a day', () => {
    expect(placementFromDrop(DAY, DAY)).toBeNull();
  });

  it('returns null when the drag data has no dish', () => {
    expect(placementFromDrop({ kind: 'dish' }, DAY)).toBeNull();
    expect(placementFromDrop(null, DAY)).toBeNull();
  });

  it('returns null when the dropped day has an invalid date', () => {
    expect(placementFromDrop(DISH, { kind: 'day', date: '2026-02-30' })).toBeNull();
  });
});

describe('drag and drop ids', () => {
  it('builds distinct ids for dishes and days', () => {
    expect(dishDragId('d1' as DishId)).toBe('dish-d1');
    expect(dayDropId('2026-12-28' as IsoDate)).toBe('day-2026-12-28');
  });
});
