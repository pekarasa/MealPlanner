import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { planButtonLabel, SCREEN_TEXT } from '../features/app/messages';
import { WEEK_TEXT } from '../features/week/messages';
import { STORAGE_ERROR_MESSAGES } from '../shared/messages';
import { CATALOGUE_STORAGE_KEY } from '../storage/catalogueRepository';
import { toCatalogueRecord } from '../storage/catalogueRecord';
import { CATALOGUE_FIXTURE } from './catalogueFixture';

async function expectNoAccessibilityViolations() {
  const results = await axe.run(document.body, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
}

const SCREEN_BUTTONS = [
  { open: planButtonLabel(0), back: WEEK_TEXT.back },
  { open: SCREEN_TEXT.settings, back: SCREEN_TEXT.back },
  { open: SCREEN_TEXT.addMeal, back: SCREEN_TEXT.back },
  { open: 'Gnocchi', back: SCREEN_TEXT.back },
] as const;

describe('accessibility', () => {
  it('has no structural violations on any screen of the app', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      CATALOGUE_STORAGE_KEY,
      JSON.stringify(toCatalogueRecord(CATALOGUE_FIXTURE)),
    );
    render(<App />);
    await expectNoAccessibilityViolations();

    for (const { open, back } of SCREEN_BUTTONS) {
      await user.click(screen.getByRole('button', { name: open }));
      await expectNoAccessibilityViolations();
      await user.click(screen.getByRole('button', { name: back }));
    }
  });

  it('has no structural violations while the error banner is shown', async () => {
    localStorage.setItem(CATALOGUE_STORAGE_KEY, '{broken');

    render(<App />);

    await expectNoAccessibilityViolations();
    expect(document.body).toHaveTextContent(STORAGE_ERROR_MESSAGES.corrupt);
  });
});
