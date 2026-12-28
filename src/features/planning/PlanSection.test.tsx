import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ok, type Result } from '../../shared/result';
import { STORAGE_ERROR_MESSAGES } from '../../shared/messages';
import type { StorageError } from '../../storage/storageError';
import type { StorageResult } from '../../storage/usePersistedState';
import { createMemoryStore, type MemoryStore } from '../../test/memoryStore';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { goToStep } from '../../test/planningSteps';
import { PlanSection } from './PlanSection';
import { PLANNING_TEXT, stepButtonLabel } from './messages';
import { usePlanning } from './usePlanning';

type UserEvent = ReturnType<typeof userEvent.setup>;

function Harness({ storage }: { readonly storage: StorageResult }) {
  const planning = usePlanning(storage);
  return <PlanSection catalogue={CATALOGUE_FIXTURE} planning={planning} />;
}

function renderPlan(store: MemoryStore = createMemoryStore()): MemoryStore {
  render(<Harness storage={ok(store)} />);
  return store;
}

function currentStep(): string | null {
  return (
    screen
      .getByRole('navigation', { name: PLANNING_TEXT.stepsLabel })
      .querySelector('[aria-current="step"]')?.textContent ?? null
  );
}

async function pickSuggestion(user: UserEvent, dishTitle: string) {
  await goToStep(user, 1);
  await user.click(screen.getAllByRole('checkbox', { name: dishTitle })[0]);
}

describe('PlanSection navigation', () => {
  it('starts with the first step and no way back', () => {
    renderPlan();

    expect(currentStep()).toBe(stepButtonLabel(1));
    expect(screen.getByRole('button', { name: PLANNING_TEXT.back })).toBeDisabled();
    expect(screen.getByRole('button', { name: PLANNING_TEXT.next })).toBeEnabled();
  });

  it('moves forward and backward one step at a time', async () => {
    const user = userEvent.setup();
    renderPlan();

    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.next }));
    expect(currentStep()).toBe(stepButtonLabel(2));
    expect(
      screen.getByRole('heading', { name: PLANNING_TEXT.assignmentHeading }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.back }));
    expect(currentStep()).toBe(stepButtonLabel(1));
    expect(
      screen.getByRole('heading', { name: PLANNING_TEXT.suggestionsHeading }),
    ).toBeInTheDocument();
  });

  it('shows only the content of the current step', async () => {
    const user = userEvent.setup();
    renderPlan();

    await goToStep(user, 3);

    expect(screen.getByRole('heading', { name: PLANNING_TEXT.discardHeading })).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: PLANNING_TEXT.suggestionsHeading }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: PLANNING_TEXT.assignmentHeading }),
    ).not.toBeInTheDocument();
  });

  it('has no next step after the last step', async () => {
    const user = userEvent.setup();
    renderPlan();

    await goToStep(user, 4);

    expect(screen.getByRole('button', { name: PLANNING_TEXT.next })).toBeDisabled();
    expect(screen.getByRole('heading', { name: PLANNING_TEXT.reorderHeading })).toBeInTheDocument();
  });

  it('remembers the current step when the app is opened again', async () => {
    const user = userEvent.setup();
    const store = createMemoryStore();
    const { unmount } = render(<Harness storage={ok(store)} />);
    await goToStep(user, 3);
    unmount();

    render(<Harness storage={ok(store)} />);

    expect(currentStep()).toBe(stepButtonLabel(3));
    expect(screen.getByRole('heading', { name: PLANNING_TEXT.discardHeading })).toBeInTheDocument();
  });

  it('reports that a step cannot be changed when the stored data is blocked', async () => {
    const user = userEvent.setup();
    const blocked: Result<never, StorageError> = {
      ok: false,
      error: { code: 'corrupt', reason: 'stored data is not valid JSON' },
    };
    render(<Harness storage={blocked} />);

    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.next }));

    expect(screen.getByRole('alert')).toHaveTextContent(STORAGE_ERROR_MESSAGES.corrupt);
  });
});

describe('PlanSection start new plan', () => {
  it('starts a new plan without asking when nothing has been picked', async () => {
    const user = userEvent.setup();
    renderPlan();

    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.startNewPlan }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('asks for confirmation when dishes have been picked', async () => {
    const user = userEvent.setup();
    renderPlan();
    await pickSuggestion(user, 'Gnocchi');

    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.startNewPlan }));

    expect(
      screen.getByRole('alertdialog', { name: PLANNING_TEXT.startNewPlanTitle }),
    ).toBeInTheDocument();
  });

  it('keeps the picks when the new plan is cancelled', async () => {
    const user = userEvent.setup();
    renderPlan();
    await pickSuggestion(user, 'Gnocchi');
    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.startNewPlan }));

    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: PLANNING_TEXT.cancel }),
    );

    expect(screen.getByText('1 picked')).toBeInTheDocument();
  });

  it('removes the picks and returns to the first step after confirmation', async () => {
    const user = userEvent.setup();
    renderPlan();
    await pickSuggestion(user, 'Gnocchi');
    await goToStep(user, 2);
    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.startNewPlan }));

    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', {
        name: PLANNING_TEXT.startNewPlanConfirm,
      }),
    );

    expect(currentStep()).toBe(stepButtonLabel(1));
    expect(screen.getByText('0 picked')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});
