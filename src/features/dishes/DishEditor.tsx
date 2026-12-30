import type { Dish } from '../../domain/catalogue';
import type { DishDraft } from '../../domain/dishes';
import type { Result } from '../../shared/result';
import type { CatalogueController, CatalogueError } from '../catalogue/useCatalogue';
import { DishForm } from './DishForm';
import styles from './DishEditor.module.css';

interface DishEditorProps {
  readonly controller: CatalogueController;
  readonly dish?: Dish;
  readonly onDone: () => void;
}

export function DishEditor({ controller, dish, onDone }: DishEditorProps) {
  function finishIfSaved(result: Result<void, CatalogueError>): Result<void, CatalogueError> {
    if (result.ok) {
      onDone();
    }
    return result;
  }

  function save(draft: DishDraft): Result<void, CatalogueError> {
    return finishIfSaved(
      dish === undefined ? controller.addDish(draft) : controller.updateDish(dish.id, draft),
    );
  }

  return (
    <div className={styles.editor}>
      <DishForm
        key={dish?.id ?? 'new'}
        categories={controller.catalogue.categories}
        dish={dish}
        onSubmit={save}
        onDelete={
          dish === undefined ? undefined : () => finishIfSaved(controller.removeDish(dish.id))
        }
        onCancel={onDone}
      />
    </div>
  );
}
