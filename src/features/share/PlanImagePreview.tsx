import { useEffect, useState } from 'react';
import type { Result } from '../../shared/result';
import { SHARE_TEXT } from './messages';
import { renderPlanPng, type RenderError } from './renderPlanPng';
import type { PlanImageDay } from './planImageDays';
import styles from './PlanImagePreview.module.css';

export type PlanImageRenderer = (
  days: readonly PlanImageDay[],
) => Promise<Result<Blob, RenderError>>;

type PreviewState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly url: string }
  | { readonly status: 'failed' };

interface PlanImagePreviewProps {
  readonly days: readonly PlanImageDay[];
  readonly render?: PlanImageRenderer;
}

export function PlanImagePreview({ days, render = renderInBrowser }: PlanImagePreviewProps) {
  const [preview, setPreview] = useState<PreviewState>({ status: 'loading' });

  useEffect(() => {
    let isCurrent = true;
    let objectUrl: string | null = null;

    render(days).then((result) => {
      if (!isCurrent) {
        return;
      }
      if (result.ok) {
        objectUrl = URL.createObjectURL(result.value);
        setPreview({ status: 'ready', url: objectUrl });
      } else {
        setPreview({ status: 'failed' });
      }
    });

    return () => {
      isCurrent = false;
      if (objectUrl !== null) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [days, render]);

  if (preview.status === 'failed') {
    return <p role="alert">{SHARE_TEXT.previewFailed}</p>;
  }
  if (preview.status === 'loading') {
    return <p>{SHARE_TEXT.previewLoading}</p>;
  }
  return <img className={styles.preview} src={preview.url} alt={SHARE_TEXT.previewAlt} />;
}

function renderInBrowser(days: readonly PlanImageDay[]) {
  return renderPlanPng(days, {
    devicePixelRatio: window.devicePixelRatio || 1,
    createCanvas: () => document.createElement('canvas'),
  });
}
