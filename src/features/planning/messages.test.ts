import { describe, expect, it } from 'vitest';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import { STORAGE_ERROR_MESSAGES } from '../../shared/messages';
import { describePlanningError, PLANNING_TEXT } from './messages';

const DISH = 'd1' as DishId;
const DAY = '2026-12-28' as IsoDate;

describe('describePlanningError', () => {
  it.each([
    [{ code: 'dishNotFound', dishId: DISH } as const, PLANNING_TEXT.dishNoLongerExists],
    [{ code: 'dishNotSuggested', dishId: DISH } as const, PLANNING_TEXT.dishNotSuggested],
    [{ code: 'dishAlreadyAssigned', dishId: DISH } as const, PLANNING_TEXT.dishAlreadyPlaced],
    [{ code: 'dayNotFound', date: DAY } as const, PLANNING_TEXT.dayNotFound],
    [{ code: 'dayFull', date: DAY } as const, PLANNING_TEXT.dayFull],
    [
      { code: 'leftoverNotAvailable', dishId: DISH, date: DAY } as const,
      PLANNING_TEXT.leftoverNotAvailable,
    ],
    [{ code: 'noPlan' } as const, PLANNING_TEXT.noPlan],
    [
      { code: 'leftoverBeforeDish', dishId: DISH, date: DAY } as const,
      PLANNING_TEXT.leftoverBeforeDish,
    ],
    [{ code: 'unavailable', cause: new Error('x') } as const, STORAGE_ERROR_MESSAGES.unavailable],
    [{ code: 'corrupt', reason: 'bad' } as const, STORAGE_ERROR_MESSAGES.corrupt],
    [
      { code: 'unsupportedVersion', version: 9 } as const,
      STORAGE_ERROR_MESSAGES.unsupportedVersion,
    ],
    [{ code: 'writeFailed', cause: new Error('x') } as const, STORAGE_ERROR_MESSAGES.writeFailed],
  ])('describes the error %#', (error, expected) => {
    expect(describePlanningError(error)).toBe(expected);
  });
});
