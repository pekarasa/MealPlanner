import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { Catalogue } from '../../domain/catalogue';
import { err, ok } from '../../shared/result';
import { STORAGE_ERROR_MESSAGES } from '../../shared/messages';
import { PLANNING_STORAGE_KEY } from '../../storage/planningRepository';
import type { StorageResult } from '../../storage/usePersistedState';
import { createMemoryStore } from '../../test/memoryStore';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { SuggestionStep } from './SuggestionStep';
import { PLANNING_TEXT } from './messages';
import { usePlanning } from './usePlanning';

function Harness({
  catalogue = CATALOGUE_FIXTURE,
  storage,
}: {
  readonly catalogue?: Catalogue;
  readonly storage: StorageResult;
}) {
  const planning = usePlanning(storage);
  return <SuggestionStep catalogue={catalogue} planning={planning} />;
}

function renderStep(
  storage: StorageResult = ok(createMemoryStore()),
  catalogue = CATALOGUE_FIXTURE,
) {
  render(<Harness catalogue={catalogue} storage={storage} />);
}

describe('SuggestionStep', () => {
  it('lists the dishes per category and starts with nothing picked', () => {
    renderStep();

    const potatoes = screen.getByRole('region', { name: 'Potatoes' });
    const pasta = screen.getByRole('region', { name: 'Pasta' });
    expect(within(potatoes).getByRole('checkbox', { name: 'Rotkraut' })).not.toBeChecked();
    expect(within(pasta).getByRole('checkbox', { name: 'Gnocchi' })).not.toBeChecked();
    expect(
      screen.getByRole('region', { name: PLANNING_TEXT.uncategorisedGroup }),
    ).toBeInTheDocument();
    expect(screen.getByText('0 picked')).toBeInTheDocument();
  });

  it('counts a picked dish once and shows it as picked in every category', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(
      within(screen.getByRole('region', { name: 'Potatoes' })).getByRole('checkbox', {
        name: 'Rotkraut',
      }),
    );

    expect(screen.getByText('1 picked')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Pasta' })).getByRole('checkbox', {
        name: 'Rotkraut',
      }),
    ).toBeChecked();
  });

  it('removes a dish from the picked dishes when it is unticked', async () => {
    const user = userEvent.setup();
    renderStep();
    const rotkraut = within(screen.getByRole('region', { name: 'Potatoes' })).getByRole(
      'checkbox',
      { name: 'Rotkraut' },
    );

    await user.click(rotkraut);
    await user.click(rotkraut);

    expect(screen.getByText('0 picked')).toBeInTheDocument();
    expect(rotkraut).not.toBeChecked();
  });

  it('counts two different dishes as two picks', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('checkbox', { name: 'Gnocchi' }));
    await user.click(screen.getByRole('checkbox', { name: 'Gemüsepfanne' }));

    expect(screen.getByText('2 picked')).toBeInTheDocument();
  });

  it('keeps the picks when the step is shown again', async () => {
    const user = userEvent.setup();
    const store = createMemoryStore();
    const { unmount } = render(<Harness storage={ok(store)} />);
    await user.click(screen.getByRole('checkbox', { name: 'Gnocchi' }));
    unmount();

    renderStep(ok(store));

    expect(screen.getByRole('checkbox', { name: 'Gnocchi' })).toBeChecked();
    expect(store.values.get(PLANNING_STORAGE_KEY)).toContain('"d2"');
  });

  it('filters the options by search while keeping the picks', async () => {
    const user = userEvent.setup();
    renderStep();
    await user.click(screen.getByRole('checkbox', { name: 'Gnocchi' }));

    await user.type(screen.getByRole('searchbox', { name: PLANNING_TEXT.searchLabel }), 'rot');

    expect(screen.queryByRole('checkbox', { name: 'Gnocchi' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('checkbox', { name: 'Rotkraut' })[0]).not.toBeChecked();
    expect(screen.getByText('1 picked')).toBeInTheDocument();

    await user.clear(screen.getByRole('searchbox', { name: PLANNING_TEXT.searchLabel }));

    expect(screen.getByRole('checkbox', { name: 'Gnocchi' })).toBeChecked();
  });

  it('says so when no dish matches the search', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.type(screen.getByRole('searchbox', { name: PLANNING_TEXT.searchLabel }), 'pizza');

    expect(screen.getByText(PLANNING_TEXT.noMatches)).toBeInTheDocument();
    expect(screen.queryByText(PLANNING_TEXT.noDishes)).not.toBeInTheDocument();
  });

  it('shows an empty message when the catalogue has no dishes', () => {
    renderStep(ok(createMemoryStore()), { categories: CATALOGUE_FIXTURE.categories, dishes: [] });

    expect(screen.getByText(PLANNING_TEXT.noDishes)).toBeInTheDocument();
  });

  it('reports a pick that cannot be saved and leaves the checkbox unticked', async () => {
    const user = userEvent.setup();
    renderStep(err({ code: 'unavailable', cause: new Error('SecurityError') }));

    await user.click(screen.getByRole('checkbox', { name: 'Gnocchi' }));

    expect(screen.getByRole('alert')).toHaveTextContent(STORAGE_ERROR_MESSAGES.unavailable);
    expect(screen.getByRole('checkbox', { name: 'Gnocchi' })).not.toBeChecked();
  });
});
