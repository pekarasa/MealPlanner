import { useId, useState, type FormEvent } from 'react';
import type { Category, Dish } from '../../domain/catalogue';
import type { DishDraft } from '../../domain/dishes';
import type { CategoryId } from '../../domain/ids';
import type { CatalogueError } from '../catalogue/useCatalogue';
import { describeCatalogueError } from '../catalogue/messages';
import { ConfirmDialog } from '../../shared/components/ConfirmDialog';
import type { Result } from '../../shared/result';
import { DISH_TEXT } from './messages';
import styles from './DishForm.module.css';

interface DishFormProps {
  readonly categories: readonly Category[];
  readonly dish?: Dish;
  readonly onSubmit: (draft: DishDraft) => Result<void, CatalogueError>;
  readonly onDelete?: () => Result<void, CatalogueError>;
  readonly onCancel: () => void;
}

export function DishForm({ categories, dish, onSubmit, onDelete, onCancel }: DishFormProps) {
  const fieldIdPrefix = useId();
  const [title, setTitle] = useState(dish?.title ?? '');
  const [categoryIds, setCategoryIds] = useState<readonly CategoryId[]>(dish?.categoryIds ?? []);
  const [ingredientsText, setIngredientsText] = useState((dish?.ingredients ?? []).join('\n'));
  const [source, setSource] = useState(dish?.source ?? '');
  const [variant, setVariant] = useState(dish?.variant ?? '');
  const [error, setError] = useState<CatalogueError | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const titleError = error?.code === 'titleRequired' ? describeCatalogueError(error) : null;
  const formError =
    error !== null && error.code !== 'titleRequired' ? describeCatalogueError(error) : null;
  const titleFieldId = `${fieldIdPrefix}-title`;
  const titleErrorId = `${fieldIdPrefix}-title-error`;

  function toggleCategory(categoryId: CategoryId) {
    setCategoryIds((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = onSubmit({
      title,
      categoryIds,
      ingredients: ingredientsText.split('\n'),
      source,
      variant,
    });
    if (!result.ok) {
      setError(result.error);
    }
  }

  function handleDelete() {
    if (onDelete === undefined) {
      return;
    }
    setIsConfirmingDelete(false);
    const result = onDelete();
    if (!result.ok) {
      setError(result.error);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor={titleFieldId}>{DISH_TEXT.titleLabel}</label>
        <input
          id={titleFieldId}
          type="text"
          value={title}
          aria-required="true"
          aria-invalid={titleError !== null}
          aria-describedby={titleError !== null ? titleErrorId : undefined}
          onChange={(event) => setTitle(event.target.value)}
        />
        {titleError !== null && (
          <p id={titleErrorId} className={styles.fieldError}>
            {titleError}
          </p>
        )}
      </div>

      <fieldset className={styles.field}>
        <legend>{DISH_TEXT.categoriesLegend}</legend>
        {categories.map((category) => (
          <label key={category.id} className={styles.option}>
            <input
              type="checkbox"
              checked={categoryIds.includes(category.id)}
              onChange={() => toggleCategory(category.id)}
            />
            {category.name}
          </label>
        ))}
      </fieldset>

      <div className={styles.field}>
        <label htmlFor={`${fieldIdPrefix}-ingredients`}>{DISH_TEXT.ingredientsLabel}</label>
        <textarea
          id={`${fieldIdPrefix}-ingredients`}
          rows={4}
          value={ingredientsText}
          onChange={(event) => setIngredientsText(event.target.value)}
        />
        <p className={styles.hint}>{DISH_TEXT.ingredientsHint}</p>
      </div>

      <div className={styles.field}>
        <label htmlFor={`${fieldIdPrefix}-source`}>{DISH_TEXT.sourceLabel}</label>
        <input
          id={`${fieldIdPrefix}-source`}
          type="text"
          value={source}
          onChange={(event) => setSource(event.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={`${fieldIdPrefix}-variant`}>{DISH_TEXT.variantLabel}</label>
        <input
          id={`${fieldIdPrefix}-variant`}
          type="text"
          value={variant}
          onChange={(event) => setVariant(event.target.value)}
        />
      </div>

      {formError !== null && (
        <div role="alert" className={styles.formError}>
          {formError}
        </div>
      )}

      <div className={styles.actions}>
        <button type="submit" className={styles.primary}>
          {DISH_TEXT.save}
        </button>
        <button type="button" onClick={onCancel}>
          {DISH_TEXT.cancel}
        </button>
      </div>

      {onDelete !== undefined && (
        <div className={styles.deleteArea}>
          <button
            type="button"
            className={styles.danger}
            onClick={() => setIsConfirmingDelete(true)}
          >
            {DISH_TEXT.delete}
          </button>
        </div>
      )}

      {isConfirmingDelete && (
        <ConfirmDialog
          title={DISH_TEXT.deleteConfirmTitle}
          message={DISH_TEXT.deleteConfirmMessage}
          confirmLabel={DISH_TEXT.deleteConfirm}
          cancelLabel={DISH_TEXT.cancel}
          onConfirm={handleDelete}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </form>
  );
}
