import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ok } from '../../shared/result';
import { createMemoryStore } from '../../test/memoryStore';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { goToStep } from '../../test/planningSteps';
import type { StorageResult } from '../../storage/usePersistedState';
import { PlanSection } from './PlanSection';
import { PLANNING_TEXT } from './messages';
import { usePlanning } from './usePlanning';

const MONDAY = 'Monday, 2026-12-28';
const TUESDAY = 'Tuesday, 2026-12-29';

function Harness({ storage = ok(createMemoryStore()) }: { readonly storage?: StorageResult }) {
  const planning = usePlanning(storage);
  return <PlanSection catalogue={CATALOGUE_FIXTURE} planning={planning} />;
}

function dayCard(label: string): HTMLElement {
  const heading = screen.getByRole('heading', { name: label });
  const card = heading.closest('li');
  if (card === null) {
    throw new Error(`no card for ${label}`);
  }
  return card;
}

async function pickSuggestion(user: ReturnType<typeof userEvent.setup>, dishTitle: string) {
  await goToStep(user, 1);
  await user.click(screen.getAllByRole('checkbox', { name: dishTitle })[0]);
}

async function startPlanningAt(user: ReturnType<typeof userEvent.setup>, date: string) {
  await goToStep(user, 2);
  fireEvent.change(screen.getByLabelText(PLANNING_TEXT.startDateLabel), {
    target: { value: date },
  });
  await user.click(screen.getByRole('button', { name: PLANNING_TEXT.startPlanning }));
}

async function startPlanWithDay(user: ReturnType<typeof userEvent.setup>, date: string) {
  await startPlanningAt(user, date);
  await user.click(screen.getByRole('button', { name: PLANNING_TEXT.addDay }));
}

async function placeOn(user: ReturnType<typeof userEvent.setup>, dishTitle: string, label: string) {
  await goToStep(user, 2);
  await user.click(screen.getByRole('button', { name: dishTitle, pressed: false }));
  await user.click(screen.getByRole('button', { name: `${PLANNING_TEXT.placeOn} ${label}` }));
}

describe('AssignmentStep start date', () => {
  it('starts a plan without days and shows that it has no days yet', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await startPlanningAt(user, '2026-12-28');

    expect(screen.getByText(PLANNING_TEXT.noDays)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('rejects an invalid date', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await startPlanningAt(user, '2026-02-30');

    expect(screen.getByRole('alert')).toHaveTextContent(PLANNING_TEXT.invalidDate);
    expect(screen.queryByRole('heading', { name: MONDAY })).not.toBeInTheDocument();
  });

  it('moves the days when the start date is changed', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await startPlanWithDay(user, '2026-12-28');
    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.addDay }));

    fireEvent.change(screen.getByLabelText(PLANNING_TEXT.startDateLabel), {
      target: { value: '2027-01-01' },
    });
    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.changeStart }));

    expect(screen.getByRole('heading', { name: 'Friday, 2027-01-01' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Saturday, 2027-01-02' })).toBeInTheDocument();
  });
});

describe('AssignmentStep days', () => {
  it('adds consecutive days with their weekday names', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await startPlanWithDay(user, '2026-12-28');

    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.addDay }));

    expect(screen.getByRole('heading', { name: MONDAY })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: TUESDAY })).toBeInTheDocument();
  });

  it('removes a day and returns its dishes to the open suggestions', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startPlanWithDay(user, '2026-12-28');
    await placeOn(user, 'Gnocchi', MONDAY);

    await user.click(screen.getByRole('button', { name: `${PLANNING_TEXT.removeDay} ${MONDAY}` }));

    expect(screen.queryByRole('heading', { name: MONDAY })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Gnocchi', pressed: false })).toBeInTheDocument();
  });
});

describe('AssignmentStep leftovers', () => {
  it('adds a leftover from an earlier day to a later day', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startPlanWithDay(user, '2026-12-28');
    await placeOn(user, 'Gnocchi', MONDAY);
    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.addDay }));

    await user.click(
      screen.getByRole('button', { name: `${PLANNING_TEXT.addLeftover} Gnocchi on ${TUESDAY}` }),
    );

    expect(
      within(dayCard(TUESDAY)).getByText(`${PLANNING_TEXT.leftover}: Gnocchi`),
    ).toBeInTheDocument();
    expect(
      within(dayCard(MONDAY)).queryByText(`${PLANNING_TEXT.leftover}: Gnocchi`),
    ).not.toBeInTheDocument();
  });

  it('offers no leftovers on the day of the dish or before it', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startPlanWithDay(user, '2026-12-28');
    await placeOn(user, 'Gnocchi', MONDAY);

    expect(screen.queryByText(PLANNING_TEXT.addLeftoverFrom)).not.toBeInTheDocument();
  });

  it('removes a leftover from its day', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startPlanWithDay(user, '2026-12-28');
    await placeOn(user, 'Gnocchi', MONDAY);
    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.addDay }));
    await user.click(
      screen.getByRole('button', { name: `${PLANNING_TEXT.addLeftover} Gnocchi on ${TUESDAY}` }),
    );

    await user.click(
      screen.getByRole('button', { name: `${PLANNING_TEXT.remove} Gnocchi from ${TUESDAY}` }),
    );

    expect(
      within(dayCard(TUESDAY)).queryByText(`${PLANNING_TEXT.leftover}: Gnocchi`),
    ).not.toBeInTheDocument();
  });
});

describe('AssignmentStep placing dishes', () => {
  it('places a picked dish on a tapped day', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startPlanWithDay(user, '2026-12-28');

    await placeOn(user, 'Gnocchi', MONDAY);

    expect(within(dayCard(MONDAY)).getByText('Gnocchi')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Gnocchi', pressed: false }),
    ).not.toBeInTheDocument();
  });

  it('makes unplaced dishes draggable while keeping them tappable', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startPlanWithDay(user, '2026-12-28');

    const dish = screen.getByRole('button', { name: 'Gnocchi', pressed: false });
    expect(dish).toHaveAttribute('aria-roledescription', 'draggable');

    await user.click(dish);

    expect(screen.getByRole('button', { name: 'Gnocchi', pressed: true })).toBeInTheDocument();
  });

  it('shows the place buttons only after a dish has been chosen', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startPlanWithDay(user, '2026-12-28');

    expect(
      screen.queryByRole('button', { name: `${PLANNING_TEXT.placeOn} ${MONDAY}` }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Gnocchi', pressed: false }));

    expect(
      screen.getByRole('button', { name: `${PLANNING_TEXT.placeOn} ${MONDAY}` }),
    ).toBeInTheDocument();
  });

  it('allows two dishes on one day and reports a third one', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Rotkraut');
    await pickSuggestion(user, 'Gnocchi');
    await pickSuggestion(user, 'Gemüsepfanne');
    await startPlanWithDay(user, '2026-12-28');
    await placeOn(user, 'Rotkraut', MONDAY);
    await placeOn(user, 'Gnocchi', MONDAY);

    await placeOn(user, 'Gemüsepfanne', MONDAY);

    expect(screen.getByRole('alert')).toHaveTextContent(PLANNING_TEXT.dayFull);
    expect(within(dayCard(MONDAY)).queryByText('Gemüsepfanne')).not.toBeInTheDocument();
  });

  it('removes a dish from its day and makes it an open suggestion again', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startPlanWithDay(user, '2026-12-28');
    await placeOn(user, 'Gnocchi', MONDAY);

    await user.click(
      screen.getByRole('button', { name: `${PLANNING_TEXT.remove} Gnocchi from ${MONDAY}` }),
    );

    expect(within(dayCard(MONDAY)).queryByText('Gnocchi')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Gnocchi', pressed: false })).toBeInTheDocument();
  });

  it('removes a placed dish from the day when it is unpicked in the suggestions', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startPlanWithDay(user, '2026-12-28');
    await placeOn(user, 'Gnocchi', MONDAY);

    await pickSuggestion(user, 'Gnocchi');
    await goToStep(user, 2);

    expect(within(dayCard(MONDAY)).queryByText('Gnocchi')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Gnocchi', pressed: false }),
    ).not.toBeInTheDocument();
  });

  it('explains that dishes must be picked first when there are no suggestions', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await startPlanWithDay(user, '2026-12-28');

    expect(screen.getByText(PLANNING_TEXT.noSuggestions)).toBeInTheDocument();
  });

  it('shows that all picks are placed', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestion(user, 'Gnocchi');
    await startPlanWithDay(user, '2026-12-28');

    await placeOn(user, 'Gnocchi', MONDAY);

    expect(screen.getByText(PLANNING_TEXT.allPlaced)).toBeInTheDocument();
  });
});
