import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import type { MoveTarget } from '../../domain/weekMoves';
import { moveDialogTitle, WEEK_TEXT } from './messages';
import type { MoveOption } from './weekView';
import styles from './WeekMoveDialog.module.css';

interface WeekMoveDialogProps {
  readonly dishTitle: string;
  readonly options: readonly MoveOption[];
  readonly onChoose: (target: MoveTarget) => void;
  readonly onCancel: () => void;
}

export function WeekMoveDialog({ dishTitle, options, onChoose, onCancel }: WeekMoveDialogProps) {
  const titleId = useId();
  const hintId = useId();
  const firstOptionRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    firstOptionRef.current?.focus();
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      onCancel();
    }
  }

  return (
    <div className={styles.backdrop}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={hintId}
        className={styles.dialog}
        onKeyDown={handleKeyDown}
      >
        <h3 id={titleId} className={styles.title}>
          {moveDialogTitle(dishTitle)}
        </h3>
        <p id={hintId} className={styles.hint}>
          {WEEK_TEXT.moveHint}
        </p>
        <ul className={styles.options}>
          {options.map((option, index) => (
            <li key={String(option.target)}>
              <button
                ref={index === 0 ? firstOptionRef : undefined}
                type="button"
                className={styles.option}
                onClick={() => onChoose(option.target)}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.actions}>
          <button type="button" onClick={onCancel}>
            {WEEK_TEXT.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
