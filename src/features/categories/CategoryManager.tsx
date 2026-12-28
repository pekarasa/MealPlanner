import { useId, useState, type FormEvent } from 'react';
import { describeCatalogueError } from '../catalogue/messages';
import type { CatalogueController, CatalogueError } from '../catalogue/useCatalogue';
import type { Result } from '../../shared/result';
import { CategoryRow } from './CategoryRow';
import { CATEGORY_TEXT } from './messages';
import styles from './CategoryManager.module.css';

interface CategoryManagerProps {
  readonly controller: CatalogueController;
}

export function CategoryManager({ controller }: CategoryManagerProps) {
  const headingId = useId();
  const newNameId = useId();
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<CatalogueError | null>(null);

  function report(result: Result<void, CatalogueError>): Result<void, CatalogueError> {
    setError(result.ok ? null : result.error);
    return result;
  }

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (report(controller.createCategory(newName)).ok) {
      setNewName('');
    }
  }

  const { categories } = controller.catalogue;

  return (
    <section aria-labelledby={headingId} className={styles.section}>
      <h3 id={headingId}>{CATEGORY_TEXT.heading}</h3>

      {error !== null && (
        <div role="alert" className={styles.error}>
          {describeCatalogueError(error)}
        </div>
      )}

      {categories.length === 0 ? (
        <p>{CATEGORY_TEXT.emptyState}</p>
      ) : (
        <ul className={styles.list}>
          {categories.map((category) => (
            <CategoryRow
              key={category.id}
              category={category}
              onRename={(name) => report(controller.renameCategory(category.id, name))}
              onDelete={() => report(controller.deleteCategory(category.id))}
            />
          ))}
        </ul>
      )}

      <form className={styles.addForm} onSubmit={handleAdd}>
        <label htmlFor={newNameId}>{CATEGORY_TEXT.newCategoryLabel}</label>
        <div className={styles.addRow}>
          <input
            id={newNameId}
            type="text"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
          />
          <button type="submit">{CATEGORY_TEXT.addCategory}</button>
        </div>
      </form>
    </section>
  );
}
