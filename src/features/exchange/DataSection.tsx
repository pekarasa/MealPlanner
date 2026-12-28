import { useId, useState, type ChangeEvent } from 'react';
import { describeCatalogueError } from '../catalogue/messages';
import type { CatalogueController } from '../catalogue/useCatalogue';
import { generateId } from '../../domain/ids';
import { ErrorBanner } from '../../shared/components/ErrorBanner';
import { mergeExchangeDocument, type MergeError, type MergeOutcome } from './mergeExchange';
import { parseExchangeDocument } from './parseExchange';
import { EXAMPLE_DOCUMENT } from './exampleDocument';
import { exportCatalogue } from './exportCatalogue';
import { downloadTextFile } from '../../shared/download';
import {
  describeImportError,
  describeImportSummary,
  EXCHANGE_TEXT,
  EXPORT_FILE_NAME,
} from './messages';
import type { Result } from '../../shared/result';
import styles from './DataSection.module.css';

interface DataSectionProps {
  readonly controller: CatalogueController;
}

type Feedback = { readonly kind: 'success' | 'error'; readonly message: string } | null;

export function DataSection({ controller }: DataSectionProps) {
  const fileInputId = useId();
  const [feedback, setFeedback] = useState<Feedback>(null);

  function handleExport() {
    downloadTextFile(EXPORT_FILE_NAME, exportCatalogue(controller.catalogue), 'application/json');
  }

  function applyMerge(merged: Result<MergeOutcome, MergeError>) {
    if (!merged.ok) {
      setFeedback({ kind: 'error', message: describeCatalogueError(merged.error) });
      return;
    }

    const saved = controller.replaceCatalogue(merged.value.catalogue);
    if (!saved.ok) {
      setFeedback({ kind: 'error', message: describeCatalogueError(saved.error) });
      return;
    }
    setFeedback({ kind: 'success', message: describeImportSummary(merged.value.summary) });
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file === undefined) {
      return;
    }

    let text: string;
    try {
      text = await file.text();
    } catch {
      setFeedback({ kind: 'error', message: EXCHANGE_TEXT.fileReadError });
      return;
    }

    const parsed = parseExchangeDocument(text);
    if (!parsed.ok) {
      setFeedback({ kind: 'error', message: describeImportError(parsed.error) });
      return;
    }
    applyMerge(mergeExchangeDocument(controller.catalogue, parsed.value, generateId));
  }

  function handleLoadExample() {
    applyMerge(mergeExchangeDocument(controller.catalogue, EXAMPLE_DOCUMENT, generateId));
  }

  return (
    <div className={styles.section}>
      <section className={styles.card} aria-labelledby="data-export-heading">
        <h3 id="data-export-heading">{EXCHANGE_TEXT.exportHeading}</h3>
        <p>{EXCHANGE_TEXT.exportDescription}</p>
        <button type="button" className={styles.primary} onClick={handleExport}>
          {EXCHANGE_TEXT.exportButton}
        </button>
      </section>

      <section className={styles.card} aria-labelledby="data-import-heading">
        <h3 id="data-import-heading">{EXCHANGE_TEXT.importHeading}</h3>
        <p>{EXCHANGE_TEXT.importDescription}</p>
        <label htmlFor={fileInputId}>{EXCHANGE_TEXT.importLabel}</label>
        <input
          id={fileInputId}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
        />
      </section>

      <section className={styles.card} aria-labelledby="data-example-heading">
        <h3 id="data-example-heading">{EXCHANGE_TEXT.exampleHeading}</h3>
        <p>{EXCHANGE_TEXT.exampleDescription}</p>
        <button type="button" onClick={handleLoadExample}>
          {EXCHANGE_TEXT.exampleButton}
        </button>
      </section>

      {feedback?.kind === 'error' && <ErrorBanner message={feedback.message} />}
      {feedback?.kind === 'success' && (
        <p role="status" className={styles.success}>
          {feedback.message}
        </p>
      )}
    </div>
  );
}
