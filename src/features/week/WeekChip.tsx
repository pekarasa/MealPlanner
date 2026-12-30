import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { Catalogue, Dish } from '../../domain/catalogue';
import { dishColour, type CategoryColour } from '../home/categoryColours';
import { weekDishDragId, type WeekDishDragData } from './weekDragDrop';
import styles from './WeekChip.module.css';

interface WeekChipProps {
  readonly dish: Dish;
  readonly colour: CategoryColour;
}

export function WeekChip({ dish, colour }: WeekChipProps) {
  const data: WeekDishDragData = { kind: 'weekDish', dishId: dish.id };
  const { setNodeRef, attributes, listeners, transform, isDragging } = useDraggable({
    id: weekDishDragId(dish.id),
    data,
  });

  return (
    <li>
      <button
        ref={setNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        className={isDragging ? `${styles.chip} ${styles.dragging}` : styles.chip}
        style={{
          backgroundColor: colour.background,
          color: colour.text,
          transform: CSS.Translate.toString(transform),
        }}
      >
        {dish.title}
      </button>
    </li>
  );
}

interface ChipListProps {
  readonly dishes: readonly Dish[];
  readonly catalogue: Catalogue;
}

export function ChipList({ dishes, catalogue }: ChipListProps) {
  return (
    <ul className={styles.list}>
      {dishes.map((dish) => (
        <WeekChip key={dish.id} dish={dish} colour={dishColour(catalogue, dish)} />
      ))}
    </ul>
  );
}
