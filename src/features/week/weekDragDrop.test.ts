import { describe, expect, it } from 'vitest';
import type { DishId } from '../../domain/ids';
import { DISCARD_AREA } from '../../domain/weekMoves';
import { weekDayDropId, weekDishDragId, weekMoveFromDrop } from './weekDragDrop';

const DISH = { kind: 'weekDish', dishId: 'd1' };
const DAY_3 = { kind: 'weekTarget', target: 3 };
const DISCARD = { kind: 'weekTarget', target: DISCARD_AREA };

describe('weekMoveFromDrop', () => {
  it('returns the dish and the day when a dish is dropped on a day', () => {
    expect(weekMoveFromDrop(DISH, DAY_3)).toEqual({ dishId: 'd1' as DishId, target: 3 });
  });

  it('returns the dish and the discard area when dropped there', () => {
    expect(weekMoveFromDrop(DISH, DISCARD)).toEqual({
      dishId: 'd1' as DishId,
      target: DISCARD_AREA,
    });
  });

  it('returns null when the dish is dropped outside any target', () => {
    expect(weekMoveFromDrop(DISH, undefined)).toBeNull();
  });

  it('returns null when the drop target is a day outside the week', () => {
    expect(weekMoveFromDrop(DISH, { kind: 'weekTarget', target: 7 })).toBeNull();
    expect(weekMoveFromDrop(DISH, { kind: 'weekTarget', target: -1 })).toBeNull();
    expect(weekMoveFromDrop(DISH, { kind: 'weekTarget', target: 1.5 })).toBeNull();
  });

  it('returns null for an unknown drop target', () => {
    expect(weekMoveFromDrop(DISH, { kind: 'weekTarget', target: 'trash' })).toBeNull();
  });

  it('returns null when the drag data is not a week dish', () => {
    expect(weekMoveFromDrop({ kind: 'dish', dishId: 'd1' }, DAY_3)).toBeNull();
    expect(weekMoveFromDrop({ kind: 'weekDish' }, DAY_3)).toBeNull();
    expect(weekMoveFromDrop(null, DAY_3)).toBeNull();
  });

  it('returns null when a day is dragged onto a day', () => {
    expect(weekMoveFromDrop(DAY_3, DAY_3)).toBeNull();
  });
});

describe('drop ids', () => {
  it('derives unique ids for dishes and days', () => {
    expect(weekDishDragId('d1' as DishId)).toBe('week-dish-d1');
    expect(weekDayDropId(2)).toBe('week-day-2');
  });
});
