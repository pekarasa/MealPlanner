import { describe, expect, it } from 'vitest';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import {
  dayDropId,
  dayMoveFromDrop,
  dishDragId,
  placementFromDrop,
  readDayDragData,
} from './dragDrop';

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

describe('dayMoveFromDrop', () => {
  it('returns the day that was dragged and the day it was dropped on', () => {
    expect(
      dayMoveFromDrop({ kind: 'day', date: '2026-12-28' }, { kind: 'day', date: '2026-12-29' }),
    ).toEqual({
      fromDate: '2026-12-28',
      toDate: '2026-12-29',
    });
  });

  it('ignores a drop on the same day and a drop outside any day', () => {
    expect(dayMoveFromDrop(DAY, DAY)).toBeNull();
    expect(dayMoveFromDrop(DAY, undefined)).toBeNull();
  });
});

describe('readDayDragData', () => {
  it('reads a valid day and rejects anything else', () => {
    expect(readDayDragData(DAY)).toBe('2026-12-28');
    expect(readDayDragData(DISH)).toBeNull();
    expect(readDayDragData({ kind: 'day', date: 'tomorrow' })).toBeNull();
  });
});
