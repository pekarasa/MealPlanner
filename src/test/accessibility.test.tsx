import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { planButtonLabel, SCREEN_TEXT } from '../features/app/messages';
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
  planButtonLabel(0),
  SCREEN_TEXT.settings,
  SCREEN_TEXT.addMeal,
  'Gnocchi',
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

    for (const name of SCREEN_BUTTONS) {
      await user.click(screen.getByRole('button', { name }));
      await expectNoAccessibilityViolations();
      await user.click(screen.getByRole('button', { name: SCREEN_TEXT.back }));
    }
  });

  it('has no structural violations while the error banner is shown', async () => {
    localStorage.setItem(CATALOGUE_STORAGE_KEY, '{broken');

    render(<App />);

    await expectNoAccessibilityViolations();
    expect(document.body).toHaveTextContent(STORAGE_ERROR_MESSAGES.corrupt);
  });
});
