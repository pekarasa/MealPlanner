import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Category, Dish } from '../../domain/catalogue';
import type { CategoryId, DishId } from '../../domain/ids';
import { err, ok } from '../../shared/result';
import { STORAGE_ERROR_MESSAGES } from '../catalogue/messages';
import { DishForm } from './DishForm';
import { DISH_TEXT } from './messages';

const POTATOES: Category = { id: 'cat-potatoes' as CategoryId, name: 'Potatoes' };
const PASTA: Category = { id: 'cat-pasta' as CategoryId, name: 'Pasta' };
const CATEGORIES = [POTATOES, PASTA];

const EXISTING_DISH: Dish = {
  id: 'd1' as DishId,
  title: 'Rotkraut',
  categoryIds: [PASTA.id],
  ingredients: ['Kraut', 'Kartoffeln'],
  source: 'Koenemann p. 192',
  variant: null,
};

describe('DishForm', () => {
  it('submits the entered values as a draft', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(() => ok(undefined));
    render(<DishForm categories={CATEGORIES} onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText(DISH_TEXT.titleLabel), 'Gnocchi');
    await user.click(screen.getByRole('checkbox', { name: 'Potatoes' }));
    await user.type(screen.getByLabelText(DISH_TEXT.ingredientsLabel), 'Potatoes{enter}Flour');
    await user.type(screen.getByLabelText(DISH_TEXT.sourceLabel), 'Book p. 1');
    await user.type(screen.getByLabelText(DISH_TEXT.variantLabel), 'Spinach');
    await user.click(screen.getByRole('button', { name: DISH_TEXT.save }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Gnocchi',
      categoryIds: [POTATOES.id],
      ingredients: ['Potatoes', 'Flour'],
      source: 'Book p. 1',
      variant: 'Spinach',
    });
  });

  it('unticks a category when it is clicked again', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(() => ok(undefined));
    render(<DishForm categories={CATEGORIES} onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.click(screen.getByRole('checkbox', { name: 'Potatoes' }));
    await user.click(screen.getByRole('checkbox', { name: 'Potatoes' }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.save }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ categoryIds: [] }));
  });

  it('shows the existing values of a dish in edit mode', () => {
    render(
      <DishForm
        categories={CATEGORIES}
        dish={EXISTING_DISH}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByLabelText(DISH_TEXT.titleLabel)).toHaveValue('Rotkraut');
    expect(screen.getByRole('checkbox', { name: 'Pasta' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Potatoes' })).not.toBeChecked();
    expect(screen.getByLabelText(DISH_TEXT.ingredientsLabel)).toHaveValue('Kraut\nKartoffeln');
    expect(screen.getByLabelText(DISH_TEXT.sourceLabel)).toHaveValue('Koenemann p. 192');
    expect(screen.getByLabelText(DISH_TEXT.variantLabel)).toHaveValue('');
  });

  it('marks the title and shows its validation message', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(() => err({ code: 'titleRequired' as const }));
    render(<DishForm categories={CATEGORIES} onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: DISH_TEXT.save }));

    const title = screen.getByLabelText(DISH_TEXT.titleLabel);
    expect(title).toHaveAttribute('aria-invalid', 'true');
    expect(title).toHaveAccessibleDescription('Enter a title.');
  });

  it('shows errors that are not about the title as a form alert', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(() => err({ code: 'writeFailed' as const, cause: new Error('quota') }));
    render(<DishForm categories={CATEGORIES} onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText(DISH_TEXT.titleLabel), 'Gnocchi');
    await user.click(screen.getByRole('button', { name: DISH_TEXT.save }));

    expect(screen.getByRole('alert')).toHaveTextContent(STORAGE_ERROR_MESSAGES.writeFailed);
    expect(screen.getByLabelText(DISH_TEXT.titleLabel)).toHaveAttribute('aria-invalid', 'false');
  });

  it('offers deletion only for an existing dish', () => {
    render(<DishForm categories={CATEGORIES} onSubmit={vi.fn()} onCancel={vi.fn()} />);

    expect(screen.queryByRole('button', { name: DISH_TEXT.delete })).not.toBeInTheDocument();
  });

  it('deletes the dish after confirmation', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn(() => ok(undefined));
    render(
      <DishForm
        categories={CATEGORIES}
        dish={EXISTING_DISH}
        onSubmit={vi.fn()}
        onDelete={onDelete}
        onCancel={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: DISH_TEXT.delete }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.deleteConfirm }));

    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('does not delete when the confirmation is cancelled', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn(() => ok(undefined));
    render(
      <DishForm
        categories={CATEGORIES}
        dish={EXISTING_DISH}
        onSubmit={vi.fn()}
        onDelete={onDelete}
        onCancel={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: DISH_TEXT.delete }));
    const dialog = screen.getByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: DISH_TEXT.cancel }));

    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('shows a deletion error as a form alert', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn(() => err({ code: 'dishNotFound' as const, dishId: EXISTING_DISH.id }));
    render(
      <DishForm
        categories={CATEGORIES}
        dish={EXISTING_DISH}
        onSubmit={vi.fn()}
        onDelete={onDelete}
        onCancel={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: DISH_TEXT.delete }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.deleteConfirm }));

    expect(screen.getByRole('alert')).toHaveTextContent('This dish no longer exists.');
  });

  it('calls onCancel when cancel is clicked', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<DishForm categories={CATEGORIES} onSubmit={vi.fn()} onCancel={onCancel} />);

    await user.click(screen.getByRole('button', { name: DISH_TEXT.cancel }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
