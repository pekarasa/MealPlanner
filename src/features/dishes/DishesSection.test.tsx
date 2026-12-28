import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ok } from '../../shared/result';
import { useCatalogue } from '../catalogue/useCatalogue';
import { createMemoryStore } from '../../test/memoryStore';
import { CATEGORY_TEXT } from '../categories/messages';
import { DishesSection } from './DishesSection';
import { DISH_TEXT } from './messages';

function Harness() {
  const controller = useCatalogue(ok(createMemoryStore()));
  return <DishesSection controller={controller} />;
}

async function addDish(user: ReturnType<typeof userEvent.setup>, title: string) {
  await user.click(screen.getByRole('button', { name: DISH_TEXT.addDish }));
  await user.type(screen.getByLabelText(DISH_TEXT.titleLabel), title);
  await user.click(screen.getByRole('button', { name: DISH_TEXT.save }));
}

describe('DishesSection', () => {
  it('adds a dish and shows it in the list', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await addDish(user, 'Gnocchi');

    const uncategorised = screen.getByRole('region', { name: DISH_TEXT.uncategorisedGroup });
    expect(within(uncategorised).getByText('Gnocchi')).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: DISH_TEXT.newDishHeading }),
    ).not.toBeInTheDocument();
  });

  it('keeps the form open and shows a message when the title is missing', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await addDish(user, '   ');

    expect(screen.getByRole('heading', { name: DISH_TEXT.newDishHeading })).toBeInTheDocument();
    expect(screen.getByLabelText(DISH_TEXT.titleLabel)).toHaveAccessibleDescription(
      'Enter a title.',
    );
  });

  it('edits an existing dish and shows the changed title', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await addDish(user, 'Gnocchi');

    await user.click(screen.getByRole('button', { name: 'Edit Gnocchi' }));
    expect(screen.getByRole('heading', { name: DISH_TEXT.editDishHeading })).toBeInTheDocument();

    const title = screen.getByLabelText(DISH_TEXT.titleLabel);
    await user.clear(title);
    await user.type(title, 'Rotkraut');
    await user.click(screen.getByRole('button', { name: DISH_TEXT.save }));

    expect(screen.queryByText('Gnocchi')).not.toBeInTheDocument();
    expect(screen.getByText('Rotkraut')).toBeInTheDocument();
  });

  it('hides the add button while a dish is being edited', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await addDish(user, 'Gnocchi');

    await user.click(screen.getByRole('button', { name: 'Edit Gnocchi' }));

    expect(screen.queryByRole('button', { name: DISH_TEXT.addDish })).not.toBeInTheDocument();
  });

  it('deletes a dish after confirmation and removes it from the list', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await addDish(user, 'Gnocchi');
    await addDish(user, 'Rotkraut');

    await user.click(screen.getByRole('button', { name: 'Edit Gnocchi' }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.delete }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.deleteConfirm }));

    expect(screen.queryByText('Gnocchi')).not.toBeInTheDocument();
    expect(screen.getByText('Rotkraut')).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: DISH_TEXT.editDishHeading }),
    ).not.toBeInTheDocument();
  });

  it('keeps dishes when their category is deleted', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: DISH_TEXT.addDish }));
    await user.type(screen.getByLabelText(DISH_TEXT.titleLabel), 'Gnocchi');
    await user.click(screen.getByRole('checkbox', { name: 'Pasta' }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.save }));

    await user.click(screen.getByRole('button', { name: 'Delete Pasta' }));
    await user.click(screen.getByRole('button', { name: CATEGORY_TEXT.deleteConfirm }));

    expect(screen.queryByRole('region', { name: 'Pasta' })).not.toBeInTheDocument();
    const uncategorised = screen.getByRole('region', { name: DISH_TEXT.uncategorisedGroup });
    expect(within(uncategorised).getByText('Gnocchi')).toBeInTheDocument();
  });

  it('filters the dishes by title or ingredient while typing in the search', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await addDish(user, 'Gnocchi');
    await addDish(user, 'Rotkraut');

    await user.type(screen.getByRole('searchbox', { name: DISH_TEXT.searchLabel }), 'gnoc');

    expect(screen.getByText('Gnocchi')).toBeInTheDocument();
    expect(screen.queryByText('Rotkraut')).not.toBeInTheDocument();
  });

  it('says so when no dish matches the search and shows all dishes again when cleared', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await addDish(user, 'Gnocchi');
    const search = screen.getByRole('searchbox', { name: DISH_TEXT.searchLabel });

    await user.type(search, 'pizza');
    expect(screen.getByText(DISH_TEXT.noMatches)).toBeInTheDocument();

    await user.clear(search);
    expect(screen.getByText('Gnocchi')).toBeInTheDocument();
    expect(screen.queryByText(DISH_TEXT.noMatches)).not.toBeInTheDocument();
  });

  it('closes the form without saving when cancel is clicked', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: DISH_TEXT.addDish }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.cancel }));

    expect(screen.getByRole('button', { name: DISH_TEXT.addDish })).toBeInTheDocument();
    expect(screen.getByText(DISH_TEXT.emptyState)).toBeInTheDocument();
  });
});
