import { downloadBlob } from '../../shared/download';
import { SHARE_TEXT } from './messages';

export const PLAN_IMAGE_FILE_NAME = 'mealplan.png';

export type ShareOutcome =
  | { readonly code: 'shared' }
  | { readonly code: 'cancelled' }
  | { readonly code: 'downloaded' }
  | { readonly code: 'failed'; readonly cause: unknown };

export interface ShareEnvironment {
  readonly share?: (data: ShareData) => Promise<void>;
  readonly canShare?: (data: ShareData) => boolean;
  readonly download: (fileName: string, blob: Blob) => void;
}

export function browserShareEnvironment(): ShareEnvironment {
  return {
    share: navigator.share ? navigator.share.bind(navigator) : undefined,
    canShare: navigator.canShare ? navigator.canShare.bind(navigator) : undefined,
    download: downloadBlob,
  };
}

export async function sharePlanImage(
  blob: Blob,
  environment: ShareEnvironment,
): Promise<ShareOutcome> {
  const data = createShareData(blob);
  const { share, canShare } = environment;
  if (share === undefined || canShare === undefined || !canShare(data)) {
    environment.download(PLAN_IMAGE_FILE_NAME, blob);
    return { code: 'downloaded' };
  }

  try {
    await share(data);
    return { code: 'shared' };
  } catch (cause) {
    return isUserCancellation(cause) ? { code: 'cancelled' } : { code: 'failed', cause };
  }
}

function createShareData(blob: Blob): ShareData {
  const file = new File([blob], PLAN_IMAGE_FILE_NAME, { type: 'image/png' });
  return { files: [file], title: SHARE_TEXT.imageTitle };
}

function isUserCancellation(cause: unknown): boolean {
  return cause instanceof DOMException && cause.name === 'AbortError';
}
