import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { STORAGE_ERROR_MESSAGES } from './shared/messages';
import { DISH_TEXT } from './features/dishes/messages';
import { THEME_TEXT } from './features/app/messages';
import { CATALOGUE_STORAGE_KEY } from './storage/catalogueRepository';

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

  it('switches the theme from the header and applies it to the page', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.selectOptions(screen.getByRole('combobox', { name: THEME_TEXT.label }), 'dark');

    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
