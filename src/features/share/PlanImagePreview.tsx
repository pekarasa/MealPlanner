import { useEffect, useState } from 'react';
import type { Result } from '../../shared/result';
import { SHARE_TEXT } from './messages';
import { renderPlanPng, type RenderError } from './renderPlanPng';
import { browserShareEnvironment, sharePlanImage, type ShareOutcome } from './sharePlanImage';
import type { PlanImageDay } from './planImageDays';
import styles from './PlanImagePreview.module.css';

export type PlanImageRenderer = (
  days: readonly PlanImageDay[],
) => Promise<Result<Blob, RenderError>>;

type PreviewState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly blob: Blob; readonly url: string }
  | { readonly status: 'failed' };

interface PlanImagePreviewProps {
  readonly days: readonly PlanImageDay[];
  readonly render?: PlanImageRenderer;
}

export function PlanImagePreview({ days, render = renderInBrowser }: PlanImagePreviewProps) {
  const [preview, setPreview] = useState<PreviewState>({ status: 'loading' });
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [shareFailed, setShareFailed] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    let objectUrl: string | null = null;

    render(days).then((result) => {
      if (!isCurrent) {
        return;
      }
      if (result.ok) {
        objectUrl = URL.createObjectURL(result.value);
        setPreview({ status: 'ready', blob: result.value, url: objectUrl });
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

  async function handleShare(blob: Blob) {
    const outcome = await sharePlanImage(blob, browserShareEnvironment());
    reportShareOutcome(outcome);
  }

  function reportShareOutcome(outcome: ShareOutcome) {
    setShareFailed(outcome.code === 'failed');
    setShareMessage(outcome.code === 'downloaded' ? SHARE_TEXT.downloaded : null);
  }

  if (preview.status === 'failed') {
    return <p role="alert">{SHARE_TEXT.previewFailed}</p>;
  }
  if (preview.status === 'loading') {
    return <p>{SHARE_TEXT.previewLoading}</p>;
  }

  return (
    <div className={styles.container}>
      <img className={styles.preview} src={preview.url} alt={SHARE_TEXT.previewAlt} />
      <button type="button" className={styles.share} onClick={() => handleShare(preview.blob)}>
        {SHARE_TEXT.shareButton}
      </button>
      {shareMessage !== null && <p role="status">{shareMessage}</p>}
      {shareFailed && <p role="alert">{SHARE_TEXT.shareFailed}</p>}
    </div>
  );
}

function renderInBrowser(days: readonly PlanImageDay[]) {
  return renderPlanPng(days, {
    devicePixelRatio: window.devicePixelRatio || 1,
    createCanvas: () => document.createElement('canvas'),
  });
}
