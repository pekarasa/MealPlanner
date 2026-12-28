import type { Catalogue } from '../../domain/catalogue';
import type { DishId } from '../../domain/ids';
import { groupDishesByCategory } from './groupDishes';
import { DISH_TEXT, editDishLabel } from './messages';
import styles from './DishList.module.css';

interface DishListProps {
  readonly catalogue: Catalogue;
  readonly onEdit: (dishId: DishId) => void;
}

export function DishList({ catalogue, onEdit }: DishListProps) {
  const groups = groupDishesByCategory(catalogue, DISH_TEXT.uncategorisedGroup);

  if (groups.length === 0) {
    return <p>{DISH_TEXT.emptyState}</p>;
  }

  return (
    <div className={styles.list}>
      {groups.map((group) => {
        const headingId = `dish-group-${group.key}`;
        return (
          <section key={group.key} aria-labelledby={headingId} className={styles.group}>
            <h3 id={headingId} className={styles.groupTitle}>
              {group.name}
            </h3>
            <ul className={styles.dishes}>
              {group.dishes.map((dish) => (
                <li key={dish.id} className={styles.dish}>
                  <span>{dish.title}</span>
                  <button
                    type="button"
                    className={styles.editButton}
                    aria-label={editDishLabel(dish.title)}
                    onClick={() => onEdit(dish.id)}
                  >
                    {DISH_TEXT.editDish}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
