import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TabBar } from './TabBar';
import { TAB_LABELS } from './messages';

describe('TabBar', () => {
  it('marks only the active tab as selected and reachable with the Tab key', () => {
    render(<TabBar activeTab="plan" onSelect={vi.fn()} />);

    expect(screen.getByRole('tab', { name: TAB_LABELS.plan })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tab', { name: TAB_LABELS.plan })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: TAB_LABELS.dishes })).toHaveAttribute('tabindex', '-1');
  });

  it('moves to the next and previous tab with the arrow keys and focuses it', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<TabBar activeTab="dishes" onSelect={onSelect} />);
    screen.getByRole('tab', { name: TAB_LABELS.dishes }).focus();

    await user.keyboard('{ArrowRight}');
    expect(onSelect).toHaveBeenLastCalledWith('plan');
    expect(screen.getByRole('tab', { name: TAB_LABELS.plan })).toHaveFocus();

    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(onSelect).toHaveBeenLastCalledWith('data');
  });

  it('jumps to the first and last tab with Home and End', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<TabBar activeTab="plan" onSelect={onSelect} />);
    screen.getByRole('tab', { name: TAB_LABELS.plan }).focus();

    await user.keyboard('{End}');
    expect(onSelect).toHaveBeenLastCalledWith('data');

    await user.keyboard('{Home}');
    expect(onSelect).toHaveBeenLastCalledWith('dishes');
  });

  it('ignores keys that do not navigate between tabs', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<TabBar activeTab="dishes" onSelect={onSelect} />);
    screen.getByRole('tab', { name: TAB_LABELS.dishes }).focus();

    await user.keyboard('a');

    expect(onSelect).not.toHaveBeenCalled();
  });
});
