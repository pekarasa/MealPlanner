import { screen } from '@testing-library/react';
import type userEvent from '@testing-library/user-event';
import type { PlanningPhase } from '../domain/plan';
import { stepButtonLabel } from '../features/planning/messages';

type UserEvent = ReturnType<typeof userEvent.setup>;

export async function goToStep(user: UserEvent, phase: PlanningPhase) {
  await user.click(screen.getByRole('button', { name: stepButtonLabel(phase) }));
}
