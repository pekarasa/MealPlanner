import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ok } from '../../shared/result';
import { createMemoryStore } from '../../test/memoryStore';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { PlanSection } from './PlanSection';
import { PLANNING_TEXT } from './messages';
import { usePlanning } from './usePlanning';

function Harness() {
  const planning = usePlanning(ok(createMemoryStore()));
  return <PlanSection catalogue={CATALOGUE_FIXTURE} planning={planning} />;
}

function discardSection(): HTMLElement {
  const heading = screen.getByRole('heading', { name: PLANNING_TEXT.discardHeading });
  const section = heading.closest('section');
  if (section === null) {
    throw new Error('discard section missing');
  }
  return section;
}

async function pickSuggestions(user: ReturnType<typeof userEvent.setup>, titles: string[]) {
  for (const title of titles) {
    await user.click(screen.getAllByRole('checkbox', { name: title })[0]);
  }
}

describe('DiscardStep', () => {
  it('says that nothing is left to discard before any suggestion is picked', () => {
    render(<Harness />);

    expect(within(discardSection()).getByText(PLANNING_TEXT.discardEmpty)).toBeInTheDocument();
  });

  it('lists the picked dishes that are not placed', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestions(user, ['Rotkraut', 'Gnocchi']);

    const section = within(discardSection());

    expect(section.getByRole('button', { name: 'Discard Rotkraut' })).toBeInTheDocument();
    expect(section.getByRole('button', { name: 'Discard Gnocchi' })).toBeInTheDocument();
  });

  it('discards one dish and keeps the others', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestions(user, ['Rotkraut', 'Gnocchi']);

    await user.click(within(discardSection()).getByRole('button', { name: 'Discard Gnocchi' }));

    expect(
      within(discardSection()).queryByRole('button', { name: 'Discard Gnocchi' }),
    ).not.toBeInTheDocument();
    expect(
      within(discardSection()).getByRole('button', { name: 'Discard Rotkraut' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1 picked')).toBeInTheDocument();
  });

  it('discards all remaining dishes at once', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestions(user, ['Rotkraut', 'Gnocchi']);

    await user.click(
      within(discardSection()).getByRole('button', { name: PLANNING_TEXT.discardAll }),
    );

    expect(within(discardSection()).getByText(PLANNING_TEXT.discardEmpty)).toBeInTheDocument();
    expect(screen.getByText('0 picked')).toBeInTheDocument();
  });

  it('does not offer placed dishes for discarding', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await pickSuggestions(user, ['Gnocchi', 'Rotkraut']);
    fireEvent.change(screen.getByLabelText(PLANNING_TEXT.startDateLabel), {
      target: { value: '2026-12-28' },
    });
    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.startPlanning }));
    await user.click(screen.getByRole('button', { name: PLANNING_TEXT.addDay }));
    await user.click(screen.getByRole('button', { name: 'Gnocchi', pressed: false }));
    await user.click(
      screen.getByRole('button', { name: `${PLANNING_TEXT.placeOn} Monday, 2026-12-28` }),
    );

    await user.click(
      within(discardSection()).getByRole('button', { name: PLANNING_TEXT.discardAll }),
    );

    expect(screen.getByText('1 picked')).toBeInTheDocument();
    expect(screen.getByText('Gnocchi', { selector: 'span' })).toBeInTheDocument();
  });
});
