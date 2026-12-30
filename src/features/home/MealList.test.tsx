import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { DishId } from '../../domain/ids';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { CATEGORY_PALETTE, UNCATEGORISED_COLOUR } from './categoryColours';
import { MealList } from './MealList';
import { HOME_TEXT } from './messages';

const ALL_DISH_IDS = CATALOGUE_FIXTURE.dishes.map((dish) => dish.id);

function mealTitles(): string[] {
  const list = screen.getByRole('list', { name: HOME_TEXT.listLabel });
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.querySelector('span')?.textContent ?? '');
}

function card(title: string): HTMLElement {
  return screen.getByText(title).parentElement as HTMLElement;
}

describe('MealList', () => {
  it('shows the meals sorted by category and title', () => {
    render(
      <MealList
        catalogue={CATALOGUE_FIXTURE}
        pickedDishIds={[]}
        query=""
        onPick={vi.fn()}
        onOpen={vi.fn()}
      />,
    );

    expect(mealTitles()).toEqual(['Rotkraut', 'Gnocchi', 'Gemüsepfanne']);
  });

  it('shows the variant below the title', () => {
    const catalogue = {
      ...CATALOGUE_FIXTURE,
      dishes: [{ ...CATALOGUE_FIXTURE.dishes[0], variant: 'Pastinakemarroni' }],
    };

    render(
      <MealList
        catalogue={catalogue}
        pickedDishIds={[]}
        query=""
        onPick={vi.fn()}
        onOpen={vi.fn()}
      />,
    );

    expect(within(card('Rotkraut')).getByText('Pastinakemarroni')).toBeInTheDocument();
  });

  it('paints each meal in the colour of its category', () => {
    render(
      <MealList
        catalogue={CATALOGUE_FIXTURE}
        pickedDishIds={[]}
        query=""
        onPick={vi.fn()}
        onOpen={vi.fn()}
      />,
    );

    expect(card('Rotkraut')).toHaveStyle({ backgroundColor: CATEGORY_PALETTE[0].background });
    expect(card('Gnocchi')).toHaveStyle({ backgroundColor: CATEGORY_PALETTE[1].background });
    expect(card('Gemüsepfanne')).toHaveStyle({
      backgroundColor: UNCATEGORISED_COLOUR.background,
    });
  });

  it('hides picked meals', () => {
    render(
      <MealList
        catalogue={CATALOGUE_FIXTURE}
        pickedDishIds={['d2' as DishId]}
        query=""
        onPick={vi.fn()}
        onOpen={vi.fn()}
      />,
    );

    expect(screen.queryByText('Gnocchi')).not.toBeInTheDocument();
    expect(mealTitles()).toEqual(['Rotkraut', 'Gemüsepfanne']);
  });

  it('explains how to pick a meal', () => {
    render(
      <MealList
        catalogue={CATALOGUE_FIXTURE}
        pickedDishIds={[]}
        query=""
        onPick={vi.fn()}
        onOpen={vi.fn()}
      />,
    );

    expect(screen.getByText(HOME_TEXT.swipeHint)).toBeInTheDocument();
  });

  it('invites to add a meal when the catalogue is empty', () => {
    render(
      <MealList
        catalogue={{ categories: [], dishes: [] }}
        pickedDishIds={[]}
        query=""
        onPick={vi.fn()}
        onOpen={vi.fn()}
      />,
    );

    expect(screen.getByText(HOME_TEXT.emptyCatalogue)).toBeInTheDocument();
    expect(screen.queryByText(HOME_TEXT.swipeHint)).not.toBeInTheDocument();
  });

  it('tells when all meals are picked', () => {
    render(
      <MealList
        catalogue={CATALOGUE_FIXTURE}
        pickedDishIds={ALL_DISH_IDS}
        query=""
        onPick={vi.fn()}
        onOpen={vi.fn()}
      />,
    );

    expect(screen.getByText(HOME_TEXT.allPicked)).toBeInTheDocument();
  });

  it('shows only the meals matching the query by title', () => {
    render(
      <MealList
        catalogue={CATALOGUE_FIXTURE}
        pickedDishIds={[]}
        query="gnocchi"
        onPick={vi.fn()}
        onOpen={vi.fn()}
      />,
    );

    expect(mealTitles()).toEqual(['Gnocchi']);
  });

  it('matches the query against the ingredients', () => {
    const catalogue = {
      ...CATALOGUE_FIXTURE,
      dishes: [
        { ...CATALOGUE_FIXTURE.dishes[0], ingredients: ['Kartoffeln'] },
        { ...CATALOGUE_FIXTURE.dishes[2], ingredients: ['Zucchini'] },
      ],
    };

    render(
      <MealList
        catalogue={catalogue}
        pickedDishIds={[]}
        query="zucchini"
        onPick={vi.fn()}
        onOpen={vi.fn()}
      />,
    );

    expect(mealTitles()).toEqual(['Gemüsepfanne']);
  });

  it('tells when no meal matches the query', () => {
    render(
      <MealList
        catalogue={CATALOGUE_FIXTURE}
        pickedDishIds={[]}
        query="Lasagne"
        onPick={vi.fn()}
        onOpen={vi.fn()}
      />,
    );

    expect(screen.getByText(HOME_TEXT.noResults)).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: HOME_TEXT.listLabel })).not.toBeInTheDocument();
  });
});
