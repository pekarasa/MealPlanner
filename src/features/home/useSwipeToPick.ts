import { useRef, useState, type PointerEvent } from 'react';
import { detectSwipeAxis, isPickSwipe, swipeOffset, type SwipeAxis } from './swipe';

interface Gesture {
  readonly pointerId: number;
  readonly startX: number;
  readonly startY: number;
  axis: SwipeAxis | null;
}

export interface SwipeHandlers {
  onPointerDown(event: PointerEvent<HTMLElement>): void;
  onPointerMove(event: PointerEvent<HTMLElement>): void;
  onPointerUp(event: PointerEvent<HTMLElement>): void;
  onPointerCancel(): void;
}

export interface SwipeToPick {
  readonly offset: number;
  readonly isDragging: boolean;
  readonly handlers: SwipeHandlers;
  /** True if the last gesture was a swipe, so the following click must be ignored. */
  consumeSwipe(): boolean;
}

export function useSwipeToPick(onPick: () => void): SwipeToPick {
  const gesture = useRef<Gesture | null>(null);
  const wasSwiped = useRef(false);
  const [offset, setOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  function reset() {
    gesture.current = null;
    setIsDragging(false);
    setOffset(0);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }
    wasSwiped.current = false;
    gesture.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axis: null,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const current = gesture.current;
    if (current === null || current.pointerId !== event.pointerId) {
      return;
    }
    const deltaX = event.clientX - current.startX;
    if (current.axis === null) {
      current.axis = detectSwipeAxis(deltaX, event.clientY - current.startY);
      if (current.axis === 'vertical') {
        gesture.current = null;
        return;
      }
      if (current.axis === 'horizontal') {
        wasSwiped.current = true;
        setIsDragging(true);
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }
    }
    if (current.axis === 'horizontal') {
      setOffset(swipeOffset(deltaX));
    }
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    const current = gesture.current;
    if (current === null || current.pointerId !== event.pointerId) {
      return;
    }
    const deltaX = event.clientX - current.startX;
    const width = event.currentTarget.getBoundingClientRect().width;
    const isPick = current.axis === 'horizontal' && isPickSwipe(deltaX, width);
    reset();
    if (isPick) {
      onPick();
    }
  }

  function consumeSwipe(): boolean {
    const swiped = wasSwiped.current;
    wasSwiped.current = false;
    return swiped;
  }

  return {
    offset,
    isDragging,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: reset },
    consumeSwipe,
  };
}
