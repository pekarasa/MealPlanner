import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ok } from '../../shared/result';
import { useCatalogue } from '../catalogue/useCatalogue';
import { createStoreWithoutDishes } from '../../test/catalogueStore';
import { CategoryManager } from './CategoryManager';
import { CATEGORY_TEXT } from './messages';

function Harness() {
  const controller = useCatalogue(ok(createStoreWithoutDishes()));
  return <CategoryManager controller={controller} />;
}

function categoryNames(): string[] {
  return within(screen.getByRole('list'))
    .getAllByRole('listitem')
    .map((item) => item.querySelector('span')?.textContent ?? '');
}

describe('CategoryManager', () => {
  it('lists the default categories', () => {
    render(<Harness />);

    expect(categoryNames()).toEqual(['Potatoes', 'Pasta', 'Rice']);
  });

  it('adds a category and clears the input', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.type(screen.getByLabelText(CATEGORY_TEXT.newCategoryLabel), '  Cakes ');
    await user.click(screen.getByRole('button', { name: CATEGORY_TEXT.addCategory }));

    expect(categoryNames()).toContain('Cakes');
    expect(screen.getByLabelText(CATEGORY_TEXT.newCategoryLabel)).toHaveValue('');
  });

  it('shows an error and keeps the input when the name is already taken', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.type(screen.getByLabelText(CATEGORY_TEXT.newCategoryLabel), 'potatoes');
    await user.click(screen.getByRole('button', { name: CATEGORY_TEXT.addCategory }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'A category named "potatoes" already exists.',
    );
    expect(screen.getByLabelText(CATEGORY_TEXT.newCategoryLabel)).toHaveValue('potatoes');
  });

  it('renames a category', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: 'Rename Rice' }));
    const input = screen.getByRole('textbox', { name: 'Rename Rice' });
    await user.clear(input);
    await user.type(input, 'Grains');
    await user.click(screen.getByRole('button', { name: CATEGORY_TEXT.save }));

    expect(categoryNames()).toEqual(['Potatoes', 'Pasta', 'Grains']);
  });

  it('keeps the rename open and shows an error for an empty name', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: 'Rename Rice' }));
    await user.clear(screen.getByRole('textbox', { name: 'Rename Rice' }));
    await user.click(screen.getByRole('button', { name: CATEGORY_TEXT.save }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a category name.');
    expect(screen.getByRole('textbox', { name: 'Rename Rice' })).toBeInTheDocument();
  });

  it('cancels a rename without changing the category', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: 'Rename Rice' }));
    await user.type(screen.getByRole('textbox', { name: 'Rename Rice' }), 'X');
    await user.click(screen.getByRole('button', { name: CATEGORY_TEXT.cancel }));

    expect(categoryNames()).toEqual(['Potatoes', 'Pasta', 'Rice']);
  });

  it('explains that dishes are kept before deleting a category', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: 'Delete Pasta' }));

    const dialog = screen.getByRole('alertdialog', { name: CATEGORY_TEXT.deleteConfirmTitle });
    expect(dialog).toHaveAccessibleDescription(CATEGORY_TEXT.deleteConfirmMessage);
    expect(dialog).toHaveTextContent('The dishes themselves are kept.');
  });

  it('deletes a category after confirmation', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: 'Delete Pasta' }));
    await user.click(screen.getByRole('button', { name: CATEGORY_TEXT.deleteConfirm }));

    expect(categoryNames()).toEqual(['Potatoes', 'Rice']);
  });

  it('keeps the category when the deletion is cancelled', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: 'Delete Pasta' }));
    const dialog = screen.getByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: CATEGORY_TEXT.cancel }));

    expect(categoryNames()).toEqual(['Potatoes', 'Pasta', 'Rice']);
  });
});
