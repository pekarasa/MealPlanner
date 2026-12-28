import { useId, useState } from 'react';
import type { DishDraft } from '../../domain/dishes';
import type { DishId } from '../../domain/ids';
import type { CatalogueController, CatalogueError } from '../catalogue/useCatalogue';
import { ok, type Result } from '../../shared/result';
import { CategoryManager } from '../categories/CategoryManager';
import { SearchField } from '../../shared/components/SearchField';
import { searchDishes } from '../../domain/search';
import { DishForm } from './DishForm';
import { DishList } from './DishList';
import { DISH_TEXT } from './messages';
import styles from './DishesSection.module.css';

type DishEditor = { readonly kind: 'new' } | { readonly kind: 'edit'; readonly dishId: DishId };

interface DishesSectionProps {
  readonly controller: CatalogueController;
}

export function DishesSection({ controller }: DishesSectionProps) {
  const { catalogue } = controller;
  const searchId = useId();
  const [editor, setEditor] = useState<DishEditor | null>(null);
  const [query, setQuery] = useState('');
  const matchingDishes = searchDishes(catalogue.dishes, query);
  const hasNoMatches = query.trim() !== '' && matchingDishes.length === 0;

  const editedDish =
    editor?.kind === 'edit'
      ? catalogue.dishes.find((dish) => dish.id === editor.dishId)
      : undefined;
  const isEditorVisible = editor?.kind === 'new' || editedDish !== undefined;

  function save(draft: DishDraft): Result<void, CatalogueError> {
    const result =
      editor?.kind === 'edit'
        ? controller.updateDish(editor.dishId, draft)
        : controller.addDish(draft);
    if (result.ok) {
      setEditor(null);
    }
    return result;
  }

  function remove(): Result<void, CatalogueError> {
    if (editor?.kind !== 'edit') {
      return ok(undefined);
    }
    const result = controller.removeDish(editor.dishId);
    if (result.ok) {
      setEditor(null);
    }
    return result;
  }

  return (
    <div className={styles.section}>
      {!isEditorVisible && (
        <button
          type="button"
          className={styles.addButton}
          onClick={() => setEditor({ kind: 'new' })}
        >
          {DISH_TEXT.addDish}
        </button>
      )}

      {isEditorVisible && (
        <section className={styles.editor} aria-labelledby="dish-editor-heading">
          <h3 id="dish-editor-heading">
            {editedDish === undefined ? DISH_TEXT.newDishHeading : DISH_TEXT.editDishHeading}
          </h3>
          <DishForm
            key={editedDish?.id ?? 'new'}
            categories={catalogue.categories}
            dish={editedDish}
            onSubmit={save}
            onDelete={editedDish === undefined ? undefined : remove}
            onCancel={() => setEditor(null)}
          />
        </section>
      )}

      <SearchField id={searchId} label={DISH_TEXT.searchLabel} value={query} onChange={setQuery} />

      {hasNoMatches ? (
        <p>{DISH_TEXT.noMatches}</p>
      ) : (
        <DishList
          catalogue={{ categories: catalogue.categories, dishes: matchingDishes }}
          onEdit={(dishId) => setEditor({ kind: 'edit', dishId })}
        />
      )}

      <CategoryManager controller={controller} />
    </div>
  );
}
