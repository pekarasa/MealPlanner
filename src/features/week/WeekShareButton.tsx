import type { PlanImageDay } from '../share/planImageDays';
import { SHARE_TEXT } from '../share/messages';
import { renderPlanPngInBrowser } from '../share/renderPlanPng';
import type { PlanImageRenderer } from '../share/PlanImagePreview';
import {
  browserShareEnvironment,
  sharePlanImage,
  type ShareOutcome,
} from '../share/sharePlanImage';
import { WEEK_TEXT } from './messages';

export interface ShareStatus {
  readonly text: string;
  readonly isError: boolean;
}

interface WeekShareButtonProps {
  readonly days: readonly PlanImageDay[];
  readonly disabled: boolean;
  readonly onStatus: (status: ShareStatus | null) => void;
  readonly render?: PlanImageRenderer;
}

export function WeekShareButton({
  days,
  disabled,
  onStatus,
  render = renderPlanPngInBrowser,
}: WeekShareButtonProps) {
  async function handleShare() {
    onStatus(null);
    const rendered = await render(days);
    if (!rendered.ok) {
      onStatus({ text: SHARE_TEXT.previewFailed, isError: true });
      return;
    }
    const outcome = await sharePlanImage(rendered.value, browserShareEnvironment());
    onStatus(statusOf(outcome));
  }

  return (
    <button type="button" disabled={disabled} onClick={handleShare}>
      {WEEK_TEXT.share}
    </button>
  );
}

function statusOf(outcome: ShareOutcome): ShareStatus | null {
  switch (outcome.code) {
    case 'downloaded':
      return { text: SHARE_TEXT.downloaded, isError: false };
    case 'failed':
      return { text: SHARE_TEXT.shareFailed, isError: true };
    case 'shared':
    case 'cancelled':
      return null;
  }
}
