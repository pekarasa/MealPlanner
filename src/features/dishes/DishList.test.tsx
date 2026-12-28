import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Catalogue } from '../../domain/catalogue';
import type { CategoryId, DishId } from '../../domain/ids';
import { DishList } from './DishList';
import { DISH_TEXT } from './messages';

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
      title: 'Rösti und Gemüse',
      categoryIds: [],
      ingredients: [],
      source: null,
      variant: null,
    },
  ],
};

function renderList(catalogue: Catalogue, onEdit = vi.fn()) {
  render(<DishList catalogue={catalogue} onEdit={onEdit} />);
  return onEdit;
}

describe('DishList', () => {
  it('shows an empty state when there are no dishes', () => {
    renderList({ categories: CATALOGUE.categories, dishes: [] });

    expect(screen.getByText(DISH_TEXT.emptyState)).toBeInTheDocument();
  });

  it('lists each dish under each of its categories', () => {
    renderList(CATALOGUE);

    const potatoes = screen.getByRole('region', { name: 'Potatoes' });
    const pasta = screen.getByRole('region', { name: 'Pasta' });

    expect(within(potatoes).getByText('Rotkraut')).toBeInTheDocument();
    expect(within(potatoes).queryByText('Gnocchi')).not.toBeInTheDocument();
    expect(within(pasta).getByText('Rotkraut')).toBeInTheDocument();
    expect(within(pasta).getByText('Gnocchi')).toBeInTheDocument();
  });

  it('lists dishes without category under Uncategorised', () => {
    renderList(CATALOGUE);

    const uncategorised = screen.getByRole('region', { name: DISH_TEXT.uncategorisedGroup });

    expect(within(uncategorised).getByText('Rösti und Gemüse')).toBeInTheDocument();
  });

  it('does not show the empty state when dishes exist', () => {
    renderList(CATALOGUE);

    expect(screen.queryByText(DISH_TEXT.emptyState)).not.toBeInTheDocument();
  });

  it('requests the edit of a dish when its edit button is clicked', async () => {
    const user = userEvent.setup();
    const onEdit = renderList(CATALOGUE);

    const potatoes = screen.getByRole('region', { name: 'Potatoes' });
    await user.click(within(potatoes).getByRole('button', { name: 'Edit Rotkraut' }));

    expect(onEdit).toHaveBeenCalledWith('d1');
  });
});
