import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { STORAGE_ERROR_MESSAGES } from './shared/messages';
import { DISH_TEXT } from './features/dishes/messages';
import { HOME_TEXT, pickMealLabel } from './features/home/messages';
import { LANGUAGE_TEXT, planButtonLabel, SCREEN_TEXT, THEME_TEXT } from './features/app/messages';
import { WEEK_TEXT } from './features/week/messages';
import { CATALOGUE_STORAGE_KEY } from './storage/catalogueRepository';
import { toCatalogueRecord } from './storage/catalogueRecord';
import { WEEK_STORAGE_KEY } from './storage/weekRepository';
import { CATALOGUE_FIXTURE } from './test/catalogueFixture';
import { CATALOGUE_WITHOUT_DISHES } from './test/catalogueStore';

function storeFixture() {
  localStorage.setItem(CATALOGUE_STORAGE_KEY, JSON.stringify(toCatalogueRecord(CATALOGUE_FIXTURE)));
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

  it('filters the meals on the start screen with the search field', async () => {
    storeFixture();
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: HOME_TEXT.search }), 'gnocchi');

    expect(within(mealList()).getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Gnocchi' })).toBeInTheDocument();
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

  it('shows the picked meals on the week screen', async () => {
    const user = userEvent.setup();
    storeFixture();
    render(<App />);

    await user.click(screen.getByRole('button', { name: pickMealLabel('Gnocchi') }));
    await user.click(screen.getByRole('button', { name: planButtonLabel(1) }));

    expect(screen.getByRole('heading', { name: WEEK_TEXT.title })).toBeInTheDocument();
    expect(screen.getByText(WEEK_TEXT.today)).toBeInTheDocument();
    expect(screen.getByText('Gnocchi')).toBeInTheDocument();
  });

  it('shows the meals again on the start screen after the week is finished', async () => {
    const user = userEvent.setup();
    storeFixture();
    render(<App />);
    await user.click(screen.getByRole('button', { name: pickMealLabel('Gnocchi') }));
    await user.click(screen.getByRole('button', { name: planButtonLabel(1) }));

    await user.click(screen.getByRole('button', { name: WEEK_TEXT.done }));
    await user.click(screen.getByRole('button', { name: WEEK_TEXT.doneConfirm }));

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

  it('removes a deleted dish from the week', async () => {
    const user = userEvent.setup();
    storeFixture();
    localStorage.setItem(
      WEEK_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        week: {
          startDate: '2026-01-05',
          dayDishIds: [['d1'], [], [], [], [], [], []],
          discardedDishIds: ['d2'],
        },
      }),
    );
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Gnocchi' }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.delete }));
    await user.click(screen.getByRole('button', { name: DISH_TEXT.deleteConfirm }));
    await user.click(screen.getByRole('button', { name: planButtonLabel(0) }));

    expect(localStorage.getItem(WEEK_STORAGE_KEY)).not.toContain('"d2"');
    expect(screen.getByText('Rotkraut')).toBeInTheDocument();
    expect(screen.queryByText('Gnocchi')).not.toBeInTheDocument();
  });
});
