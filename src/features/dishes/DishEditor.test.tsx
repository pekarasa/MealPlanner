import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { DishId } from '../../domain/ids';
import { ok } from '../../shared/result';
import { CATALOGUE_STORAGE_KEY } from '../../storage/catalogueRepository';
import { toCatalogueRecord } from '../../storage/catalogueRecord';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { createMemoryStore } from '../../test/memoryStore';
import { useCatalogue } from '../catalogue/useCatalogue';
import { DishEditor } from './DishEditor';
import { DISH_TEXT } from './messages';

interface HarnessProps {
  readonly dishId?: DishId;
  readonly onDone: () => void;
}

function createFixtureStore() {
  return createMemoryStore({
    [CATALOGUE_STORAGE_KEY]: JSON.stringify(toCatalogueRecord(CATALOGUE_FIXTURE)),
  });
}

function Harness({ dishId, onDone }: HarnessProps) {
  const [storage] = useState(() => ok(createFixtureStore()));
  const controller = useCatalogue(storage);
  const dish = controller.catalogue.dishes.find((candidate) => candidate.id === dishId);
  return (
    <>
      <DishEditor controller={controller} dish={dish} onDone={onDone} />
      <ul aria-label="Catalogue">
        {controller.catalogue.dishes.map((entry) => (
          <li key={entry.id}>{entry.title}</li>
        ))}
      </ul>
    </>
  );
}

function renderEditor(dishId?: DishId) {
  const onDone = vi.fn();
  render(<Harness dishId={dishId} onDone={onDone} />);
  const titles = () =>
    within(screen.getByRole('list', { name: 'Catalogue' }))
      .queryAllByRole('listitem')
      .map((item) => item.textContent);
  return { onDone, titles };
}

describe('DishEditor', () => {
  it('adds a new dish and finishes', async () => {
    const user = userEvent.setup();
    const { onDone, titles } = renderEditor();

    await user.type(screen.getByLabelText(DISH_TEXT.titleLabel), 'Pizza');
    await user.click(screen.getByRole('button', { name: DISH_TEXT.save }));

    expect(titles()).toContain('Pizza');
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('stays open and shows a message when the title is missing', async () => {
    const user = userEvent.setup();
    const { onDone } = renderEditor();

    await user.click(screen.getByRole('button', { name: DISH_TEXT.save }));

    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByLabelText(DISH_TEXT.titleLabel)).toHaveAccessibleDescription(
      'Enter a title.',
    );
  });

  it('edits an existing dish', async () => {
    const user = userEvent.setup();
    const { onDone, titles } = renderEditor('d2' as DishId);
    const title = screen.getByLabelText(DISH_TEXT.titleLabel);

    expect(title).toHaveValue('Gnocchi');
    await user.clear(title);
    await user.type(title, 'Gnocchi al forno');
    await user.click(screen.getByRole('button', { name: DISH_TEXT.save }));

    expect(titles()).toContain('Gnocchi al forno');
    expect(titles()).not.toContain('Gnocchi');
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('deletes an existing dish after confirmation', async () => {
    const user = userEvent.setup();
    const { onDone, titles } = renderEditor('d2' as DishId);

    await user.click(screen.getByRole('button', { name: DISH_TEXT.delete }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.deleteConfirm }));

    expect(titles()).not.toContain('Gnocchi');
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('offers no delete button for a new dish', () => {
    renderEditor();

    expect(screen.queryByRole('button', { name: DISH_TEXT.delete })).not.toBeInTheDocument();
  });

  it('finishes without saving when cancelled', async () => {
    const user = userEvent.setup();
    const { onDone, titles } = renderEditor();

    await user.type(screen.getByLabelText(DISH_TEXT.titleLabel), 'Pizza');
    await user.click(screen.getByRole('button', { name: DISH_TEXT.cancel }));

    expect(titles()).not.toContain('Pizza');
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
