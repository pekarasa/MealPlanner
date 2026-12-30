import type { Catalogue, Dish } from '../../domain/catalogue';
import { dishColour, type CategoryColour } from '../home/categoryColours';
import styles from './WeekChip.module.css';

interface WeekChipProps {
  readonly dish: Dish;
  readonly colour: CategoryColour;
}

export function WeekChip({ dish, colour }: WeekChipProps) {
  return (
    <li className={styles.chip} style={{ backgroundColor: colour.background, color: colour.text }}>
      {dish.title}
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
