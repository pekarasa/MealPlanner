import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { IsoDate } from './domain/dates';
import type { DishId } from './domain/ids';
import type { PlanningState } from './domain/plan';
import { App } from './App';
import { STORAGE_ERROR_MESSAGES } from './shared/messages';
import { DISH_TEXT } from './features/dishes/messages';
import { pickedCountLabel } from './features/planning/messages';
import { THEME_TEXT } from './features/app/messages';
import { CATALOGUE_STORAGE_KEY } from './storage/catalogueRepository';
import { toCatalogueRecord } from './storage/catalogueRecord';
import { PLANNING_STORAGE_KEY } from './storage/planningRepository';
import { toPlanningRecord } from './storage/planningRecord';
import { CATALOGUE_FIXTURE } from './test/catalogueFixture';
import { goToStep } from './test/planningSteps';

describe('App', () => {
  it('renders the application heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'MealPlanner' })).toBeInTheDocument();
  });

  it('shows the Dishes section by default', () => {
    render(<App />);

    expect(screen.getByRole('tab', { name: 'Dishes' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { level: 2, name: 'Dishes' })).toBeInTheDocument();
  });

  it('shows the empty dish list on first start', () => {
    render(<App />);

    expect(screen.getByText(DISH_TEXT.emptyState)).toBeInTheDocument();
  });

  it('shows the selected section when a tab is clicked', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: 'Data' }));

    expect(screen.getByRole('tab', { name: 'Data' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Dishes' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('heading', { level: 2, name: 'Data' })).toBeInTheDocument();
  });

  it('shows no error banner when storage works', () => {
    render(<App />);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows an error banner when stored data cannot be read', () => {
    localStorage.setItem(CATALOGUE_STORAGE_KEY, '{broken');

    render(<App />);

    expect(screen.getByRole('alert')).toHaveTextContent(STORAGE_ERROR_MESSAGES.corrupt);
  });

  it('removes a deleted dish from the picks, the plan and the leftovers', async () => {
    const user = userEvent.setup();
    const rotkraut = 'd1' as DishId;
    const gnocchi = 'd2' as DishId;
    const planning: PlanningState = {
      session: { phase: 1, suggestedDishIds: [rotkraut, gnocchi] },
      plan: {
        startDate: '2026-01-05' as IsoDate,
        days: [
          { date: '2026-01-05' as IsoDate, entries: [{ kind: 'dish', dishId: gnocchi }] },
          {
            date: '2026-01-06' as IsoDate,
            entries: [
              { kind: 'dish', dishId: rotkraut },
              { kind: 'leftover', dishId: gnocchi },
            ],
          },
        ],
      },
    };
    localStorage.setItem(
      CATALOGUE_STORAGE_KEY,
      JSON.stringify(toCatalogueRecord(CATALOGUE_FIXTURE)),
    );
    localStorage.setItem(PLANNING_STORAGE_KEY, JSON.stringify(toPlanningRecord(planning)));
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Edit Gnocchi' }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.delete }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.deleteConfirm }));
    await user.click(screen.getByRole('tab', { name: 'Plan' }));

    expect(screen.getByText(pickedCountLabel(1))).toBeInTheDocument();
    expect(localStorage.getItem(PLANNING_STORAGE_KEY)).not.toContain('"d2"');
    await goToStep(user, 2);
    expect(screen.queryByText('Gnocchi')).not.toBeInTheDocument();
    expect(screen.getByText('Rotkraut')).toBeInTheDocument();
  });

  it('switches the theme from the header and applies it to the page', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.selectOptions(screen.getByRole('combobox', { name: THEME_TEXT.label }), 'dark');

    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
