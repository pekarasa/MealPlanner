import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { STORAGE_ERROR_MESSAGES } from '../../shared/messages';
import { LanguageSelect } from './LanguageSelect';
import { LANGUAGE_TEXT } from './messages';
import type { LanguageController } from './useLanguage';

function language(overrides: Partial<LanguageController> = {}): LanguageController {
  return {
    preference: 'system',
    language: 'en',
    saveError: null,
    setPreference: vi.fn(),
    ...overrides,
  };
}

describe('LanguageSelect', () => {
  it('offers the system language and every language file and reports the chosen one', async () => {
    const user = userEvent.setup();
    const setPreference = vi.fn();
    render(<LanguageSelect language={language({ setPreference })} />);

    const select = screen.getByRole('combobox', { name: LANGUAGE_TEXT.label });
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      LANGUAGE_TEXT.system,
      'English',
      'Deutsch',
    ]);

    await user.selectOptions(select, 'de');

    expect(setPreference).toHaveBeenCalledWith('de');
  });

  it('shows a message when the choice could not be stored', () => {
    render(
      <LanguageSelect
        language={language({ saveError: { code: 'writeFailed', cause: new Error('quota') } })}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(STORAGE_ERROR_MESSAGES.writeFailed);
  });
});
