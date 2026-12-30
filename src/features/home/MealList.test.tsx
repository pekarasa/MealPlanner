import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { DishId } from '../../domain/ids';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { CATEGORY_PALETTE, UNCATEGORISED_COLOUR } from './categoryColours';
import { MealList } from './MealList';
import { HOME_TEXT } from './messages';

const ALL_DISH_IDS = CATALOGUE_FIXTURE.dishes.map((dish) => dish.id);

function mealItems() {
  return within(screen.getByRole('list', { name: HOME_TEXT.listLabel })).getAllByRole('listitem');
}

describe('MealList', () => {
  it('shows the meals sorted by category and title', () => {
    render(<MealList catalogue={CATALOGUE_FIXTURE} pickedDishIds={[]} />);

    expect(mealItems().map((item) => item.textContent)).toEqual([
      'Rotkraut',
      'Gnocchi',
      'Gemüsepfanne',
    ]);
  });

  it('shows the variant below the title', () => {
    const catalogue = {
      ...CATALOGUE_FIXTURE,
      dishes: [{ ...CATALOGUE_FIXTURE.dishes[0], variant: 'Pastinakemarroni' }],
    };

    render(<MealList catalogue={catalogue} pickedDishIds={[]} />);

    expect(screen.getByText('Rotkraut')).toBeInTheDocument();
    expect(screen.getByText('Pastinakemarroni')).toBeInTheDocument();
  });

  it('paints each meal in the colour of its category', () => {
    render(<MealList catalogue={CATALOGUE_FIXTURE} pickedDishIds={[]} />);

    const [rotkraut, gnocchi, gemuesepfanne] = mealItems().map(
      (item) => item.firstElementChild as HTMLElement,
    );
    expect(rotkraut).toHaveStyle({ backgroundColor: CATEGORY_PALETTE[0].background });
    expect(gnocchi).toHaveStyle({ backgroundColor: CATEGORY_PALETTE[1].background });
    expect(gemuesepfanne).toHaveStyle({ backgroundColor: UNCATEGORISED_COLOUR.background });
  });

  it('hides picked meals', () => {
    render(<MealList catalogue={CATALOGUE_FIXTURE} pickedDishIds={['d2' as DishId]} />);

    expect(screen.queryByText('Gnocchi')).not.toBeInTheDocument();
    expect(mealItems()).toHaveLength(2);
  });

  it('invites to add a meal when the catalogue is empty', () => {
    render(<MealList catalogue={{ categories: [], dishes: [] }} pickedDishIds={[]} />);

    expect(screen.getByText(HOME_TEXT.emptyCatalogue)).toBeInTheDocument();
  });

  it('tells when all meals are picked', () => {
    render(<MealList catalogue={CATALOGUE_FIXTURE} pickedDishIds={ALL_DISH_IDS} />);

    expect(screen.getByText(HOME_TEXT.allPicked)).toBeInTheDocument();
  });
});
