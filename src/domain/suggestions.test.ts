import { describe, expect, it } from 'vitest';
import type { Catalogue } from './catalogue';
import type { CategoryId, DishId } from './ids';
import type { PlanningSession } from './plan';
import { deselectSuggestion, groupSuggestionOptions, selectSuggestion } from './suggestions';

const POTATOES = 'cat-potatoes' as CategoryId;
const PASTA = 'cat-pasta' as CategoryId;

const CATALOGUE: Catalogue = {
  categories: [
    { id: POTATOES, name: 'Potatoes' },
    { id: PASTA, name: 'Pasta' },
  ],
  dishes: [
    {
      id: 'd1' as DishId,
      title: 'Rotkraut',
      categoryIds: [POTATOES, PASTA],
      ingredients: [],
      source: null,
      variant: null,
    },
    {
      id: 'd2' as DishId,
      title: 'Gnocchi',
      categoryIds: [PASTA],
      ingredients: [],
      source: null,
      variant: null,
    },
    {
      id: 'd3' as DishId,
      title: 'Bratkartoffeln',
      categoryIds: [POTATOES],
      ingredients: [],
      source: null,
      variant: null,
    },
    {
      id: 'd4' as DishId,
      title: 'Gemuesepfanne',
      categoryIds: [],
      ingredients: [],
      source: null,
      variant: null,
    },
  ],
};

const EMPTY_SESSION: PlanningSession = { phase: 1, suggestedDishIds: [] };

function selected(session: PlanningSession, dishId: string): PlanningSession {
  const result = selectSuggestion(CATALOGUE, session, dishId as DishId);
  if (!result.ok) {
    throw new Error(`expected selection to succeed: ${JSON.stringify(result.error)}`);
  }
  return result.value;
}

describe('selectSuggestion', () => {
  it('adds a dish to the suggestions', () => {
    expect(selectSuggestion(CATALOGUE, EMPTY_SESSION, 'd2' as DishId)).toEqual({
      ok: true,
      value: { phase: 1, suggestedDishIds: ['d2'] },
    });
  });

  it('keeps the order in which dishes were picked', () => {
    const session = selected(selected(EMPTY_SESSION, 'd2'), 'd1');

    expect(session.suggestedDishIds).toEqual(['d2', 'd1']);
  });

  it('does not add a dish twice', () => {
    const session = selected(EMPTY_SESSION, 'd2');

    expect(selected(session, 'd2')).toEqual(session);
  });

  it('rejects a dish that is not in the catalogue', () => {
    expect(selectSuggestion(CATALOGUE, EMPTY_SESSION, 'missing' as DishId)).toEqual({
      ok: false,
      error: { code: 'dishNotFound', dishId: 'missing' },
    });
  });

  it('keeps the phase when selecting', () => {
    const session: PlanningSession = { phase: 3, suggestedDishIds: [] };

    expect(selected(session, 'd1').phase).toBe(3);
  });
});

describe('deselectSuggestion', () => {
  it('removes only the given dish from the suggestions', () => {
    const session = selected(selected(EMPTY_SESSION, 'd1'), 'd2');

    expect(deselectSuggestion(session, 'd1' as DishId).suggestedDishIds).toEqual(['d2']);
  });

  it('does nothing for a dish that is not suggested', () => {
    const session = selected(EMPTY_SESSION, 'd1');

    expect(deselectSuggestion(session, 'd4' as DishId)).toEqual(session);
  });
});

describe('groupSuggestionOptions', () => {
  it('groups the dishes per category sorted by title', () => {
    const groups = groupSuggestionOptions(CATALOGUE, EMPTY_SESSION);

    expect(
      groups.map((group) => [group.category?.name ?? null, group.options.map((o) => o.dish.title)]),
    ).toEqual([
      ['Potatoes', ['Bratkartoffeln', 'Rotkraut']],
      ['Pasta', ['Gnocchi', 'Rotkraut']],
      [null, ['Gemuesepfanne']],
    ]);
  });

  it('marks the dishes that are suggested in every group they appear in', () => {
    const session = selected(EMPTY_SESSION, 'd1');

    const potatoes = groupSuggestionOptions(CATALOGUE, session)[0];
    const pasta = groupSuggestionOptions(CATALOGUE, session)[1];

    expect(potatoes.options.map((option) => option.isSuggested)).toEqual([false, true]);
    expect(pasta.options.map((option) => option.isSuggested)).toEqual([false, true]);
  });

  it('omits categories without dishes', () => {
    const catalogue: Catalogue = {
      categories: [...CATALOGUE.categories, { id: 'cat-rice' as CategoryId, name: 'Rice' }],
      dishes: CATALOGUE.dishes,
    };

    const names = groupSuggestionOptions(catalogue, EMPTY_SESSION).map(
      (group) => group.category?.name,
    );

    expect(names).not.toContain('Rice');
  });

  it('returns no groups for an empty catalogue', () => {
    expect(groupSuggestionOptions({ categories: [], dishes: [] }, EMPTY_SESSION)).toEqual([]);
  });
});
