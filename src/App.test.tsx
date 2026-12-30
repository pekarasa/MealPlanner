import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { IsoDate } from './domain/dates';
import type { DishId } from './domain/ids';
import type { PlanningState } from './domain/plan';
import { App } from './App';
import { STORAGE_ERROR_MESSAGES } from './shared/messages';
import { DISH_TEXT } from './features/dishes/messages';
import { HOME_TEXT, pickMealLabel } from './features/home/messages';
import { pickedCountLabel } from './features/planning/messages';
import { LANGUAGE_TEXT, planButtonLabel, SCREEN_TEXT, THEME_TEXT } from './features/app/messages';
import { CATALOGUE_STORAGE_KEY } from './storage/catalogueRepository';
import { toCatalogueRecord } from './storage/catalogueRecord';
import { PLANNING_STORAGE_KEY } from './storage/planningRepository';
import { toPlanningRecord } from './storage/planningRecord';
import { CATALOGUE_FIXTURE } from './test/catalogueFixture';
import { CATALOGUE_WITHOUT_DISHES } from './test/catalogueStore';
import { goToStep } from './test/planningSteps';

function storeFixture(planning?: PlanningState) {
  localStorage.setItem(CATALOGUE_STORAGE_KEY, JSON.stringify(toCatalogueRecord(CATALOGUE_FIXTURE)));
  if (planning !== undefined) {
    localStorage.setItem(PLANNING_STORAGE_KEY, JSON.stringify(toPlanningRecord(planning)));
  }
}

function storeWithoutDishes() {
  localStorage.setItem(
    CATALOGUE_STORAGE_KEY,
    JSON.stringify(toCatalogueRecord(CATALOGUE_WITHOUT_DISHES)),
  );
}

function mealList() {
  return screen.getByRole('list', { name: HOME_TEXT.listLabel });
}

function backButton() {
  return screen.getByRole('button', { name: SCREEN_TEXT.back });
}

describe('App', () => {
  it('renders the application heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'MealPlanner' })).toBeInTheDocument();
  });

  it('starts with the meals screen', () => {
    storeWithoutDishes();

    render(<App />);

    expect(screen.getByRole('heading', { level: 2, name: SCREEN_TEXT.meals })).toBeInTheDocument();
    expect(screen.getByText(HOME_TEXT.emptyCatalogue)).toBeInTheDocument();
  });

  it('lists all meals by category and title', () => {
    storeFixture();

    render(<App />);

    expect(within(mealList()).getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Rotkraut' })).toBeInTheDocument();
  });

  it('adds a meal on its own screen and returns to the list', async () => {
    const user = userEvent.setup();
    storeWithoutDishes();
    render(<App />);

    await user.click(screen.getByRole('button', { name: SCREEN_TEXT.addMeal }));
    expect(screen.getByRole('heading', { name: SCREEN_TEXT.newDish })).toHaveFocus();

    await user.type(screen.getByLabelText(DISH_TEXT.titleLabel), 'Gnocchi');
    await user.click(screen.getByRole('button', { name: DISH_TEXT.save }));

    expect(screen.getByRole('heading', { name: SCREEN_TEXT.meals })).toHaveFocus();
    expect(within(mealList()).getByRole('button', { name: 'Gnocchi' })).toBeInTheDocument();
  });

  it('opens a meal for editing when it is tapped', async () => {
    const user = userEvent.setup();
    storeFixture();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Gnocchi' }));

    expect(screen.getByRole('heading', { name: SCREEN_TEXT.editDish })).toBeInTheDocument();
    expect(screen.getByLabelText(DISH_TEXT.titleLabel)).toHaveValue('Gnocchi');
  });

  it('picks a meal: it leaves the list and the calendar shows the counter', async () => {
    const user = userEvent.setup();
    storeFixture();
    render(<App />);
    expect(screen.getByRole('button', { name: planButtonLabel(0) })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: pickMealLabel('Gnocchi') }));

    expect(within(mealList()).queryByText('Gnocchi')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: planButtonLabel(1) })).toHaveTextContent('1');
  });

  it('hands picked meals over to the planning wizard', async () => {
    const user = userEvent.setup();
    storeFixture();
    render(<App />);

    await user.click(screen.getByRole('button', { name: pickMealLabel('Gnocchi') }));
    await user.click(screen.getByRole('button', { name: planButtonLabel(1) }));

    expect(screen.getByRole('heading', { name: SCREEN_TEXT.plan })).toBeInTheDocument();
    expect(screen.getByText(pickedCountLabel(1))).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Gnocchi' })).toBeChecked();
  });

  it('shows a meal again when it is unpicked in the wizard', async () => {
    const user = userEvent.setup();
    storeFixture({ session: { phase: 1, suggestedDishIds: ['d2' as DishId] }, plan: null });
    render(<App />);
    expect(screen.queryByRole('button', { name: 'Gnocchi' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: planButtonLabel(1) }));
    await user.click(screen.getByRole('checkbox', { name: 'Gnocchi' }));
    await user.click(backButton());

    expect(screen.getByRole('button', { name: 'Gnocchi' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: planButtonLabel(0) })).toBeInTheDocument();
  });

  it('opens the settings and switches the theme there', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: SCREEN_TEXT.settings }));
    await user.selectOptions(screen.getByRole('combobox', { name: THEME_TEXT.label }), 'dark');

    expect(document.documentElement.dataset.theme).toBe('dark');
    await user.click(backButton());
    expect(screen.getByRole('heading', { name: SCREEN_TEXT.meals })).toBeInTheDocument();
  });

  it('switches the language in the settings and keeps it after a restart', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: SCREEN_TEXT.settings }));
    await user.selectOptions(screen.getByRole('combobox', { name: LANGUAGE_TEXT.label }), 'de');

    expect(screen.getByRole('heading', { level: 2, name: 'Einstellungen' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Design' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('de');
    await user.click(screen.getByRole('button', { name: 'Menüs' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Menüs' })).toBeInTheDocument();

    unmount();
    render(<App />);

    expect(screen.getByRole('heading', { level: 2, name: 'Menüs' })).toBeInTheDocument();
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

  it('removes a deleted dish from the plan and the leftovers', async () => {
    const user = userEvent.setup();
    const rotkraut = 'd1' as DishId;
    const gnocchi = 'd2' as DishId;
    storeFixture({
      session: { phase: 1, suggestedDishIds: [rotkraut] },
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
    });
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Gnocchi' }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.delete }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.deleteConfirm }));
    await user.click(screen.getByRole('button', { name: planButtonLabel(1) }));

    expect(localStorage.getItem(PLANNING_STORAGE_KEY)).not.toContain('"d2"');
    await goToStep(user, 2);
    expect(screen.queryByText('Gnocchi')).not.toBeInTheDocument();
    expect(screen.getByText('Rotkraut')).toBeInTheDocument();
  });
});
