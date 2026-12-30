import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import { createEmptyWeekPlan, createWeekPlan, WEEK_LENGTH, type WeekPlan } from '../../domain/week';
import { setActiveLanguage } from '../../i18n/translator';
import { err, ok, type Result } from '../../shared/result';
import type { WeekActionError } from './weekActions';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { DISCARD_AREA, type MoveTarget } from '../../domain/weekMoves';
import { WeekScreen } from './WeekScreen';
import { moveDialogTitle, WEEK_TEXT } from './messages';

const MONDAY = '2026-12-28' as IsoDate;

function weekWith(dayDishIds: Record<number, DishId[]>, discarded: DishId[] = []): WeekPlan {
  const days = Array.from({ length: WEEK_LENGTH }, (_, index) => dayDishIds[index] ?? []);
  const result = createWeekPlan(MONDAY, days, discarded);
  if (!result.ok) {
    throw new Error('expected week to be valid');
  }
  return result.value;
}

interface WeekHandlers {
  readonly onMove: (dishId: DishId, target: MoveTarget) => Result<void, WeekActionError>;
  readonly onBack: () => void;
  readonly onFinish: () => void;
}

function renderWeek(
  week: WeekPlan | null,
  handlers: WeekHandlers = {
    onMove: vi.fn(() => ok(undefined)),
    onBack: vi.fn(),
    onFinish: vi.fn(),
  },
) {
  render(<WeekScreen catalogue={CATALOGUE_FIXTURE} week={week} {...handlers} />);
  return handlers;
}

function dayRow(label: string): HTMLElement {
  return screen.getByText(label, { selector: 'span' }).closest('li') as HTMLElement;
}

describe('WeekScreen', () => {
  beforeEach(() => {
    setActiveLanguage('en');
  });

  it('shows seven day rows, the first one labelled today', () => {
    renderWeek(createEmptyWeekPlan(MONDAY));

    const labels = [WEEK_TEXT.today, 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
    for (const label of labels) {
      expect(screen.getByText(label, { selector: 'span' })).toBeInTheDocument();
    }
    expect(
      screen.getAllByRole('listitem').filter((item) => item.querySelector('span')),
    ).toHaveLength(WEEK_LENGTH);
  });

  it('shows the dishes of each day as chips', () => {
    renderWeek(weekWith({ 0: ['d1' as DishId], 1: ['d2' as DishId] }));

    expect(within(dayRow(WEEK_TEXT.today)).getByText('Rotkraut')).toBeInTheDocument();
    expect(within(dayRow('Tu')).getByText('Gnocchi')).toBeInTheDocument();
  });

  it('lists the discarded dishes in the discard area', () => {
    renderWeek(weekWith({}, ['d3' as DishId]));

    const discard = screen.getByRole('region', { name: WEEK_TEXT.discardArea });
    expect(within(discard).getByText('Gemüsepfanne')).toBeInTheDocument();
  });

  it('shows that a day without meals is empty', () => {
    renderWeek(weekWith({ 0: ['d1' as DishId] }));

    expect(within(dayRow('Tu')).getByText(WEEK_TEXT.dayEmpty)).toBeInTheDocument();
  });

  it('offers each chip as a draggable button', () => {
    renderWeek(weekWith({ 0: ['d1' as DishId] }));

    expect(within(dayRow(WEEK_TEXT.today)).getByRole('button', { name: 'Rotkraut' })).toBeVisible();
  });

  it('shows the discard hint when nothing is discarded', () => {
    renderWeek(createEmptyWeekPlan(MONDAY));

    expect(screen.getByText(WEEK_TEXT.discardEmpty)).toBeInTheDocument();
  });

  it('shows the empty state and disables done when there is no week', () => {
    renderWeek(null);

    expect(screen.getByText(WEEK_TEXT.empty)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: WEEK_TEXT.done })).toBeDisabled();
  });

  it('goes back to the meals with the back button', async () => {
    const user = userEvent.setup();
    const handlers = renderWeek(createEmptyWeekPlan(MONDAY));

    await user.click(screen.getByRole('button', { name: WEEK_TEXT.back }));

    expect(handlers.onBack).toHaveBeenCalledOnce();
  });

  it('asks for confirmation before finishing the planning', async () => {
    const user = userEvent.setup();
    const handlers = renderWeek(createEmptyWeekPlan(MONDAY));

    await user.click(screen.getByRole('button', { name: WEEK_TEXT.done }));
    expect(screen.getByRole('alertdialog', { name: WEEK_TEXT.doneTitle })).toBeInTheDocument();
    expect(handlers.onFinish).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: WEEK_TEXT.doneConfirm }));

    expect(handlers.onFinish).toHaveBeenCalledOnce();
  });

  it('keeps the week when finishing is cancelled', async () => {
    const user = userEvent.setup();
    const handlers = renderWeek(createEmptyWeekPlan(MONDAY));

    await user.click(screen.getByRole('button', { name: WEEK_TEXT.done }));
    await user.click(screen.getByRole('button', { name: WEEK_TEXT.cancel }));

    expect(handlers.onFinish).not.toHaveBeenCalled();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});

describe('WeekScreen move dialog', () => {
  beforeEach(() => {
    setActiveLanguage('en');
  });

  it('opens a dialog with the targets when a chip is tapped', async () => {
    const user = userEvent.setup();
    renderWeek(weekWith({ 0: ['d1' as DishId] }));

    await user.click(within(dayRow(WEEK_TEXT.today)).getByRole('button', { name: 'Rotkraut' }));

    const dialog = screen.getByRole('dialog', { name: moveDialogTitle('Rotkraut') });
    expect(
      within(dialog).queryByRole('button', { name: WEEK_TEXT.discardArea }),
    ).toBeInTheDocument();
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(WEEK_LENGTH);
  });

  it('moves the dish to the chosen target and closes the dialog', async () => {
    const user = userEvent.setup();
    const handlers = renderWeek(weekWith({ 0: ['d1' as DishId] }));

    await user.click(within(dayRow(WEEK_TEXT.today)).getByRole('button', { name: 'Rotkraut' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: WEEK_TEXT.discardArea }),
    );

    expect(handlers.onMove).toHaveBeenCalledWith('d1', DISCARD_AREA);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the dialog without moving when it is cancelled', async () => {
    const user = userEvent.setup();
    const handlers = renderWeek(weekWith({ 0: ['d1' as DishId] }));

    await user.click(within(dayRow(WEEK_TEXT.today)).getByRole('button', { name: 'Rotkraut' }));
    await user.click(screen.getByRole('button', { name: WEEK_TEXT.cancel }));

    expect(handlers.onMove).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the dialog with the escape key', async () => {
    const user = userEvent.setup();
    renderWeek(weekWith({}, ['d1' as DishId]));

    await user.click(screen.getByRole('button', { name: 'Rotkraut' }));
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the message when the move fails', async () => {
    const user = userEvent.setup();
    renderWeek(weekWith({}, ['d1' as DishId]), {
      onMove: vi.fn((): Result<void, WeekActionError> => err({ code: 'dayNotFound', dayIndex: 9 })),
      onBack: vi.fn(),
      onFinish: vi.fn(),
    });

    await user.click(screen.getByRole('button', { name: 'Rotkraut' }));
    await user.click(within(screen.getByRole('dialog')).getAllByRole('button')[0]);

    expect(screen.getByRole('alert')).toHaveTextContent(WEEK_TEXT.errors.dayNotFound);
  });
});

describe('WeekScreen sharing', () => {
  beforeEach(() => {
    setActiveLanguage('en');
  });

  it('disables sharing when there is no week', () => {
    renderWeek(null);

    expect(screen.getByRole('button', { name: WEEK_TEXT.share })).toBeDisabled();
  });

  it('enables sharing when there is a week', () => {
    renderWeek(weekWith({ 0: ['d1' as DishId] }));

    expect(screen.getByRole('button', { name: WEEK_TEXT.share })).toBeEnabled();
  });
});
