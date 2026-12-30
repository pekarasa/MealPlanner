import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { CATEGORY_PALETTE } from './categoryColours';
import { MealCard } from './MealCard';
import { pickMealLabel } from './messages';

const ROTKRAUT = CATALOGUE_FIXTURE.dishes[0];

function renderCard() {
  const onPick = vi.fn();
  const onOpen = vi.fn();
  render(<MealCard dish={ROTKRAUT} colour={CATEGORY_PALETTE[0]} onPick={onPick} onOpen={onOpen} />);
  const card = screen.getByRole('button', { name: ROTKRAUT.title });
  return { onPick, onOpen, card };
}

function swipe(card: HTMLElement, path: readonly { x: number; y: number }[]) {
  const [start, ...moves] = path;
  fireEvent.pointerDown(card, { pointerId: 1, clientX: start.x, clientY: start.y });
  for (const point of moves) {
    fireEvent.pointerMove(card, { pointerId: 1, clientX: point.x, clientY: point.y });
  }
  const end = path[path.length - 1];
  fireEvent.pointerUp(card, { pointerId: 1, clientX: end.x, clientY: end.y });
}

describe('MealCard', () => {
  it('picks the meal when swiped far enough to the right', () => {
    const { onPick, card } = renderCard();

    swipe(card, [
      { x: 10, y: 10 },
      { x: 40, y: 12 },
      { x: 150, y: 14 },
    ]);

    expect(onPick).toHaveBeenCalledTimes(1);
  });

  it('follows the pointer while swiping', () => {
    const { card } = renderCard();

    fireEvent.pointerDown(card, { pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(card, { pointerId: 1, clientX: 30, clientY: 10 });
    fireEvent.pointerMove(card, { pointerId: 1, clientX: 70, clientY: 10 });

    expect(card).toHaveStyle({ transform: 'translateX(60px)' });
  });

  it('snaps back without picking when released too early', () => {
    const { onPick, card } = renderCard();

    swipe(card, [
      { x: 10, y: 10 },
      { x: 40, y: 10 },
      { x: 60, y: 10 },
    ]);

    expect(onPick).not.toHaveBeenCalled();
    expect(card).toHaveStyle({ transform: 'translateX(0px)' });
  });

  it('ignores swipes to the left', () => {
    const { onPick, card } = renderCard();

    swipe(card, [
      { x: 300, y: 10 },
      { x: 250, y: 10 },
      { x: 50, y: 10 },
    ]);

    expect(onPick).not.toHaveBeenCalled();
  });

  it('leaves vertical movements to scrolling', () => {
    const { onPick, card } = renderCard();

    swipe(card, [
      { x: 10, y: 10 },
      { x: 12, y: 60 },
      { x: 200, y: 80 },
    ]);

    expect(onPick).not.toHaveBeenCalled();
    expect(card).toHaveStyle({ transform: 'translateX(0px)' });
  });

  it('snaps back when the gesture is cancelled', () => {
    const { onPick, card } = renderCard();

    fireEvent.pointerDown(card, { pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(card, { pointerId: 1, clientX: 200, clientY: 10 });
    fireEvent.pointerCancel(card, { pointerId: 1 });
    fireEvent.pointerUp(card, { pointerId: 1, clientX: 200, clientY: 10 });

    expect(onPick).not.toHaveBeenCalled();
    expect(card).toHaveStyle({ transform: 'translateX(0px)' });
  });

  it('can be picked with a button as an alternative to swiping', async () => {
    const user = userEvent.setup();
    const { onPick } = renderCard();

    await user.click(screen.getByRole('button', { name: pickMealLabel(ROTKRAUT.title) }));

    expect(onPick).toHaveBeenCalledTimes(1);
  });

  it('opens the meal when tapped', async () => {
    const user = userEvent.setup();
    const { onOpen, onPick } = renderCard();

    await user.click(screen.getByRole('button', { name: ROTKRAUT.title }));

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onPick).not.toHaveBeenCalled();
  });

  it('does not open the meal after a swipe that snapped back', () => {
    const { onOpen, card } = renderCard();

    swipe(card, [
      { x: 10, y: 10 },
      { x: 40, y: 10 },
      { x: 60, y: 10 },
    ]);
    fireEvent.click(card);

    expect(onOpen).not.toHaveBeenCalled();
  });
});
