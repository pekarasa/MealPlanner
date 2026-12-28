import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { STORAGE_ERROR_MESSAGES } from '../../shared/messages';
import { ThemeSelect } from './ThemeSelect';
import { THEME_TEXT } from './messages';
import type { ThemeController } from './useTheme';

function theme(overrides: Partial<ThemeController> = {}): ThemeController {
  return { preference: 'system', saveError: null, setPreference: vi.fn(), ...overrides };
}

describe('ThemeSelect', () => {
  it('offers system, light and dark and reports the chosen one', async () => {
    const user = userEvent.setup();
    const setPreference = vi.fn();
    render(<ThemeSelect theme={theme({ setPreference })} />);

    const select = screen.getByRole('combobox', { name: THEME_TEXT.label });
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      THEME_TEXT.options.system,
      THEME_TEXT.options.light,
      THEME_TEXT.options.dark,
    ]);

    await user.selectOptions(select, 'light');

    expect(setPreference).toHaveBeenCalledWith('light');
  });

  it('shows a message when the choice could not be stored', () => {
    render(
      <ThemeSelect
        theme={theme({ saveError: { code: 'writeFailed', cause: new Error('quota') } })}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(STORAGE_ERROR_MESSAGES.writeFailed);
  });
});
