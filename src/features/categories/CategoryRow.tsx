import { useState } from 'react';
import type { Category } from '../../domain/catalogue';
import { ConfirmDialog } from '../../shared/components/ConfirmDialog';
import type { Result } from '../../shared/result';
import type { CatalogueError } from '../catalogue/useCatalogue';
import { CATEGORY_TEXT, deleteCategoryLabel, renameCategoryLabel } from './messages';
import styles from './CategoryRow.module.css';

interface CategoryRowProps {
  readonly category: Category;
  readonly onRename: (name: string) => Result<void, CatalogueError>;
  readonly onDelete: () => Result<void, CatalogueError>;
}

export function CategoryRow({ category, onRename, onDelete }: CategoryRowProps) {
  const [renameDraft, setRenameDraft] = useState<string | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  function handleRename() {
    if (renameDraft === null) {
      return;
    }
    const result = onRename(renameDraft);
    if (result.ok) {
      setRenameDraft(null);
    }
  }

  if (renameDraft !== null) {
    return (
      <li className={styles.row}>
        <form
          className={styles.renameForm}
          onSubmit={(event) => {
            event.preventDefault();
            handleRename();
          }}
        >
          <input
            type="text"
            aria-label={renameCategoryLabel(category.name)}
            value={renameDraft}
            onChange={(event) => setRenameDraft(event.target.value)}
          />
          <button type="submit">{CATEGORY_TEXT.save}</button>
          <button type="button" onClick={() => setRenameDraft(null)}>
            {CATEGORY_TEXT.cancel}
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className={styles.row}>
      <span>{category.name}</span>
      <div className={styles.actions}>
        <button
          type="button"
          aria-label={renameCategoryLabel(category.name)}
          onClick={() => setRenameDraft(category.name)}
        >
          {CATEGORY_TEXT.rename}
        </button>
        <button
          type="button"
          className={styles.danger}
          aria-label={deleteCategoryLabel(category.name)}
          onClick={() => setIsConfirmingDelete(true)}
        >
          {CATEGORY_TEXT.delete}
        </button>
      </div>

      {isConfirmingDelete && (
        <ConfirmDialog
          title={CATEGORY_TEXT.deleteConfirmTitle}
          message={CATEGORY_TEXT.deleteConfirmMessage}
          confirmLabel={CATEGORY_TEXT.deleteConfirm}
          cancelLabel={CATEGORY_TEXT.cancel}
          onConfirm={() => {
            setIsConfirmingDelete(false);
            onDelete();
          }}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </li>
  );
}
