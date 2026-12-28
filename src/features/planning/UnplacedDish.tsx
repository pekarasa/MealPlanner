import { useDraggable } from '@dnd-kit/core';
import type { DishId } from '../../domain/ids';
import { dishDragId, type DishDragData } from './dragDrop';
import styles from './AssignmentStep.module.css';

interface UnplacedDishProps {
  readonly dishId: DishId;
  readonly title: string;
  readonly isSelected: boolean;
  readonly onToggleSelection: () => void;
}

export function UnplacedDish({ dishId, title, isSelected, onToggleSelection }: UnplacedDishProps) {
  const data: DishDragData = { kind: 'dish', dishId };
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: dishDragId(dishId),
    data,
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      {...attributes}
      {...listeners}
      aria-pressed={isSelected}
      className={[isSelected ? styles.selected : '', isDragging ? styles.dragging : '']
        .filter(Boolean)
        .join(' ')}
      onClick={onToggleSelection}
    >
      {title}
    </button>
  );
}
