export type SwipeAxis = 'horizontal' | 'vertical';

const AXIS_LOCK_DISTANCE = 8;
const MIN_PICK_DISTANCE = 96;
const PICK_WIDTH_RATIO = 0.35;

export function detectSwipeAxis(deltaX: number, deltaY: number): SwipeAxis | null {
  if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < AXIS_LOCK_DISTANCE) {
    return null;
  }
  return Math.abs(deltaX) > Math.abs(deltaY) ? 'horizontal' : 'vertical';
}

export function swipeOffset(deltaX: number): number {
  return Math.max(0, deltaX);
}

export function pickThreshold(width: number): number {
  return Math.max(MIN_PICK_DISTANCE, width * PICK_WIDTH_RATIO);
}

export function isPickSwipe(deltaX: number, width: number): boolean {
  return deltaX >= pickThreshold(width);
}
