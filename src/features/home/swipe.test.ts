import { describe, expect, it } from 'vitest';
import { detectSwipeAxis, isPickSwipe, pickThreshold, swipeOffset } from './swipe';

describe('detectSwipeAxis', () => {
  it('waits until the pointer moved far enough', () => {
    expect(detectSwipeAxis(3, 4)).toBeNull();
  });

  it('locks to the dominant direction', () => {
    expect(detectSwipeAxis(20, 5)).toBe('horizontal');
    expect(detectSwipeAxis(-20, 5)).toBe('horizontal');
    expect(detectSwipeAxis(5, -20)).toBe('vertical');
  });
});

describe('swipeOffset', () => {
  it('follows the pointer to the right only', () => {
    expect(swipeOffset(42)).toBe(42);
    expect(swipeOffset(-42)).toBe(0);
  });
});

describe('pickThreshold', () => {
  it('uses a share of the card width', () => {
    expect(pickThreshold(400)).toBe(140);
  });

  it('never goes below a minimum distance', () => {
    expect(pickThreshold(0)).toBe(96);
    expect(pickThreshold(200)).toBe(96);
  });
});

describe('isPickSwipe', () => {
  it('picks once the threshold is reached', () => {
    expect(isPickSwipe(140, 400)).toBe(true);
    expect(isPickSwipe(139, 400)).toBe(false);
  });
});
