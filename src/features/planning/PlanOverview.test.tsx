import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import type { Plan } from '../../domain/plan';
import { ok } from '../../shared/result';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { createMemoryStore } from '../../test/memoryStore';
import { goToStep } from '../../test/planningSteps';
import { PlanOverview } from './PlanOverview';
import { PlanSection } from './PlanSection';
import { PLANNING_TEXT } from './messages';
import { usePlanning } from './usePlanning';

const MONDAY = 'Monday, 2026-12-28' as IsoDate;
const TUESDAY = '2026-12-29' as IsoDate;

const PLAN: Plan = {
  startDate: '2026-12-28' as IsoDate,
  days: [
    {
      date: '2026-12-28' as IsoDate,
      entries: [
        { kind: 'dish', dishId: 'd1' as DishId },
        { kind: 'dish', dishId: 'd2' as DishId },
      ],
    },
    {
      date: TUESDAY,
      entries: [{ kind: 'leftover', dishId: 'd1' as DishId }],
    },
    { date: '2026-12-30' as IsoDate, entries: [] },
  ],
};

function daysList(): HTMLElement {
  return screen
    .getByRole('region', { name: PLANNING_TEXT.overviewHeading })
    .querySelector('ol') as HTMLElement;
}

describe('PlanOverview', () => {
  it('lists every day with its weekday, date and dishes', () => {
    render(<PlanOverview catalogue={CATALOGUE_FIXTURE} plan={PLAN} />);

    const days = within(daysList()).getAllByRole('listitem');
    expect(days[0]).toHaveTextContent(MONDAY);
    expect(within(days[0]).getByText('Rotkraut')).toBeInTheDocument();
    expect(within(days[0]).getByText('Gnocchi')).toBeInTheDocument();
  });

  it('marks leftovers as rest', () => {
    render(<PlanOverview catalogue={CATALOGUE_FIXTURE} plan={PLAN} />);

    expect(screen.getByText(`${PLANNING_TEXT.leftover}: Rotkraut`)).toBeInTheDocument();
  });

  it('marks days without dishes as nothing planned', () => {
    render(<PlanOverview catalogue={CATALOGUE_FIXTURE} plan={PLAN} />);

    expect(screen.getByText(PLANNING_TEXT.overviewNothing)).toBeInTheDocument();
  });

  it('tells the user that there is no plan yet', () => {
    render(<PlanOverview catalogue={CATALOGUE_FIXTURE} plan={null} />);

    expect(screen.getByText(PLANNING_TEXT.overviewEmpty)).toBeInTheDocument();
  });

  it('shows the finished plan at the last step of the wizard', async () => {
    const user = userEvent.setup();
    function Harness() {
      const planning = usePlanning(ok(createMemoryStore()));
      return <PlanSection catalogue={CATALOGUE_FIXTURE} planning={planning} />;
    }
    render(<Harness />);
    await goToStep(user, 1);
    await user.click(screen.getAllByRole('checkbox', { name: 'Gnocchi' })[0]);
    await goToStep(user, 2);
    fireEvent.change(screen.getByLabelText(PLANNING_TEXT.startDateLabel), {
      target: { value: '2026-12-28' },
    });
    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.startPlanning }));
    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.addDay }));
    await user.click(screen.getByRole('button', { name: 'Gnocchi', pressed: false }));
    await user.click(screen.getByRole('button', { name: `${PLANNING_TEXT.placeOn} ${MONDAY}` }));

    await goToStep(user, 4);

    const overview = screen.getByRole('region', { name: PLANNING_TEXT.overviewHeading });
    expect(within(overview).getByText('Gnocchi')).toBeInTheDocument();
  });
});
