import type { Catalogue } from '../../domain/catalogue';
import { DISH_TEXT } from './messages';
import { groupDishesByCategory } from './groupDishes';
import styles from './DishList.module.css';

interface DishListProps {
  readonly catalogue: Catalogue;
}

export function DishList({ catalogue }: DishListProps) {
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
                  {dish.title}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
