import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { Catalogue, Dish } from '../../domain/catalogue';
import type { DishId } from '../../domain/ids';
import { dishColour, type CategoryColour } from '../home/categoryColours';
import { weekDishDragId, type WeekDishDragData } from './weekDragDrop';
import styles from './WeekChip.module.css';

interface WeekChipProps {
  readonly dish: Dish;
  readonly colour: CategoryColour;
  readonly onSelect: (dishId: DishId) => void;
}

export function WeekChip({ dish, colour, onSelect }: WeekChipProps) {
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
        onClick={() => onSelect(dish.id)}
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
  readonly onSelect: (dishId: DishId) => void;
}

export function ChipList({ dishes, catalogue, onSelect }: ChipListProps) {
  return (
    <ul className={styles.list}>
      {dishes.map((dish) => (
        <WeekChip
          key={dish.id}
          dish={dish}
          colour={dishColour(catalogue, dish)}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
}
