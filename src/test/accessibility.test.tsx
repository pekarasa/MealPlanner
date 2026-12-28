import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { APP_TABS } from '../features/app/tabs';
import { TAB_LABELS } from '../features/app/messages';
import { STORAGE_ERROR_MESSAGES } from '../shared/messages';
import { CATALOGUE_STORAGE_KEY } from '../storage/catalogueRepository';

async function expectNoAccessibilityViolations() {
  const results = await axe.run(document.body, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
}

describe('accessibility', () => {
  it('has no structural violations in any section of the app', async () => {
    const user = userEvent.setup();
    const { getByRole } = render(<App />);

    for (const tab of APP_TABS) {
      await user.click(getByRole('tab', { name: TAB_LABELS[tab] }));
      await expectNoAccessibilityViolations();
    }
  });

  it('has no structural violations while the error banner is shown', async () => {
    localStorage.setItem(CATALOGUE_STORAGE_KEY, '{broken');

    render(<App />);

    await expectNoAccessibilityViolations();
    expect(document.body).toHaveTextContent(STORAGE_ERROR_MESSAGES.corrupt);
  });
});
