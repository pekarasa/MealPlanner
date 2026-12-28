import { describe, expect, it } from 'vitest';
import type { DishId } from '../../domain/ids';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { dishTitle } from './dishTitle';
import { PLANNING_TEXT } from './messages';

describe('dishTitle', () => {
  it('returns the title of a known dish', () => {
    expect(dishTitle(CATALOGUE_FIXTURE, 'd2' as DishId)).toBe('Gnocchi');
  });

  it('explains when the dish is no longer in the catalogue', () => {
    expect(dishTitle(CATALOGUE_FIXTURE, 'gone' as DishId)).toBe(PLANNING_TEXT.dishNoLongerExists);
  });
});
