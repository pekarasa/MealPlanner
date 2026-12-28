import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ok } from '../../shared/result';
import { createMemoryStore } from '../../test/memoryStore';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { goToStep } from '../../test/planningSteps';
import { PlanSection } from './PlanSection';
import { PLANNING_TEXT } from './messages';
import { usePlanning } from './usePlanning';

const MONDAY = 'Monday, 2026-12-28';
const TUESDAY = 'Tuesday, 2026-12-29';

type UserEvent = ReturnType<typeof userEvent.setup>;

function Harness() {
  const planning = usePlanning(ok(createMemoryStore()));
  return <PlanSection catalogue={CATALOGUE_FIXTURE} planning={planning} />;
}

function reorderSection(): HTMLElement {
  const heading = screen.getByRole('heading', { name: PLANNING_TEXT.reorderHeading });
  const section = heading.closest('section');
  if (section === null) {
    throw new Error('reorder section missing');
  }
  return section;
}

function slotOf(label: string): HTMLElement {
  const slot = within(reorderSection()).getByText(label).closest('li');
  if (slot === null) {
    throw new Error(`no slot for ${label}`);
  }
  return slot;
}

async function pickSuggestion(user: UserEvent, dishTitle: string) {
  await goToStep(user, 1);
  await user.click(screen.getAllByRole('checkbox', { name: dishTitle })[0]);
}

async function startWithDays(user: UserEvent, dayCount: number) {
  await goToStep(user, 2);
  fireEvent.change(screen.getByLabelText(PLANNING_TEXT.startDateLabel), {
    target: { value: '2026-12-28' },
  });
  await user.click(screen.getByRole('button', { name: PLANNING_TEXT.startPlanning }));
  for (let index = 0; index < dayCount; index += 1) {
    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.addDay }));
  }
}

async function placeOn(user: UserEvent, dishTitle: string, label: string) {
  await goToStep(user, 2);
  await user.click(screen.getByRole('button', { name: dishTitle, pressed: false }));
  await user.click(screen.getByRole('button', { name: `${PLANNING_TEXT.placeOn} ${label}` }));
}

async function addLeftover(user: UserEvent, dishTitle: string, label: string) {
  await goToStep(user, 2);
  await user.click(
    screen.getByRole('button', { name: `${PLANNING_TEXT.addLeftover} ${dishTitle} on ${label}` }),
  );
}

async function openReorderStep(user: UserEvent) {
  await goToStep(user, 4);
}

describe('ReorderStep', () => {
  it('asks for days first when the plan has none', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await openReorderStep(user);

    expect(within(reorderSection()).getByText(PLANNING_TEXT.reorderEmpty)).toBeInTheDocument();
  });

  it('swaps the contents of a day with the next day and keeps the dates', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startWithDays(user, 2);
    await placeOn(user, 'Gnocchi', MONDAY);
    await openReorderStep(user);

    await user.click(
      within(slotOf(MONDAY)).getByRole('button', {
        name: `${PLANNING_TEXT.swapNext} for ${MONDAY}`,
      }),
    );

    expect(within(slotOf(TUESDAY)).getByText('Gnocchi')).toBeInTheDocument();
    expect(within(slotOf(MONDAY)).queryByText('Gnocchi')).not.toBeInTheDocument();
    expect(within(reorderSection()).getByText(MONDAY)).toBeInTheDocument();
    expect(within(reorderSection()).getByText(TUESDAY)).toBeInTheDocument();
  });

  it('swaps a day with the previous day', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startWithDays(user, 2);
    await placeOn(user, 'Gnocchi', TUESDAY);
    await openReorderStep(user);

    await user.click(
      within(slotOf(TUESDAY)).getByRole('button', {
        name: `${PLANNING_TEXT.swapPrevious} for ${TUESDAY}`,
      }),
    );

    expect(within(slotOf(MONDAY)).getByText('Gnocchi')).toBeInTheDocument();
  });

  it('offers no swap to the outside of the plan', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await startWithDays(user, 2);
    await openReorderStep(user);

    expect(
      within(slotOf(MONDAY)).queryByRole('button', {
        name: `${PLANNING_TEXT.swapPrevious} for ${MONDAY}`,
      }),
    ).not.toBeInTheDocument();
    expect(
      within(slotOf(TUESDAY)).queryByRole('button', {
        name: `${PLANNING_TEXT.swapNext} for ${TUESDAY}`,
      }),
    ).not.toBeInTheDocument();
  });

  it('explains when a swap would put a leftover before its dish', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startWithDays(user, 2);
    await placeOn(user, 'Gnocchi', MONDAY);
    await addLeftover(user, 'Gnocchi', TUESDAY);
    await openReorderStep(user);

    await user.click(
      within(slotOf(MONDAY)).getByRole('button', {
        name: `${PLANNING_TEXT.swapNext} for ${MONDAY}`,
      }),
    );

    expect(within(reorderSection()).getByRole('alert')).toHaveTextContent(
      PLANNING_TEXT.leftoverBeforeDish,
    );
    expect(within(slotOf(MONDAY)).getByText('Gnocchi')).toBeInTheDocument();
  });

  it('makes the day cards sortable', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await startWithDays(user, 1);
    await openReorderStep(user);

    expect(
      within(slotOf(MONDAY)).getByRole('button', { name: `${PLANNING_TEXT.moveHandle} ${MONDAY}` }),
    ).toHaveAttribute('aria-roledescription', 'sortable');
  });
});
