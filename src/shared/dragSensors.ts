import { PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';

export function useDragSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
  );
}
