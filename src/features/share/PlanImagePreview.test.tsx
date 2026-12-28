import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { err, ok } from '../../shared/result';
import { PlanImagePreview, type PlanImageRenderer } from './PlanImagePreview';
import { SHARE_TEXT } from './messages';
import type { PlanImageDay } from './planImageDays';

const DAYS: PlanImageDay[] = [{ heading: 'Monday, 2026-12-28', items: ['Gnocchi'] }];
const PNG = new Blob(['png'], { type: 'image/png' });

const succeeding: PlanImageRenderer = async () => ok(PNG);

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubObjectUrls() {
  const createObjectURL = vi.fn(() => 'blob:preview');
  const revokeObjectURL = vi.fn();
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }));
  return { createObjectURL, revokeObjectURL };
}

describe('PlanImagePreview', () => {
  it('shows a loading text while the image is prepared', () => {
    render(<PlanImagePreview days={DAYS} render={() => new Promise(() => undefined)} />);

    expect(screen.getByText(SHARE_TEXT.previewLoading)).toBeInTheDocument();
  });

  it('shows the rendered image once it is ready', async () => {
    stubObjectUrls();
    render(<PlanImagePreview days={DAYS} render={succeeding} />);

    const image = await screen.findByRole('img', { name: SHARE_TEXT.previewAlt });
    expect(image).toHaveAttribute('src', 'blob:preview');
  });

  it('reports when the image cannot be created', async () => {
    render(<PlanImagePreview days={DAYS} render={async () => err({ code: 'encodingFailed' })} />);

    expect(await screen.findByRole('alert')).toHaveTextContent(SHARE_TEXT.previewFailed);
  });

  it('releases the image address when the preview is removed', async () => {
    const { revokeObjectURL } = stubObjectUrls();
    const { unmount } = render(<PlanImagePreview days={DAYS} render={succeeding} />);
    await screen.findByRole('img', { name: SHARE_TEXT.previewAlt });

    unmount();

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:preview');
  });
});

describe('PlanImagePreview sharing', () => {
  function stubNavigatorShare(
    share: ((data: ShareData) => Promise<void>) | undefined,
    canShare: () => boolean,
  ) {
    Object.defineProperty(navigator, 'share', { value: share, configurable: true, writable: true });
    Object.defineProperty(navigator, 'canShare', {
      value: canShare,
      configurable: true,
      writable: true,
    });
  }

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'share');
    Reflect.deleteProperty(navigator, 'canShare');
  });

  it('offers to share the image once it is ready', async () => {
    stubObjectUrls();
    render(<PlanImagePreview days={DAYS} render={succeeding} />);

    expect(await screen.findByRole('button', { name: SHARE_TEXT.shareButton })).toBeInTheDocument();
  });

  it('shares the image through the Web Share API', async () => {
    stubObjectUrls();
    const share = vi.fn<(data: ShareData) => Promise<void>>(async () => undefined);
    stubNavigatorShare(share, () => true);
    render(<PlanImagePreview days={DAYS} render={succeeding} />);

    await userEvent.click(await screen.findByRole('button', { name: SHARE_TEXT.shareButton }));

    expect(share).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('tells the user when the image was downloaded instead', async () => {
    stubObjectUrls();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    stubNavigatorShare(undefined, () => false);
    render(<PlanImagePreview days={DAYS} render={succeeding} />);

    await userEvent.click(await screen.findByRole('button', { name: SHARE_TEXT.shareButton }));

    expect(await screen.findByRole('status')).toHaveTextContent(SHARE_TEXT.downloaded);
  });

  it('reports a share that failed', async () => {
    stubObjectUrls();
    stubNavigatorShare(
      async () => {
        throw new Error('NotAllowedError');
      },
      () => true,
    );
    render(<PlanImagePreview days={DAYS} render={succeeding} />);

    await userEvent.click(await screen.findByRole('button', { name: SHARE_TEXT.shareButton }));

    expect(await screen.findByRole('alert')).toHaveTextContent(SHARE_TEXT.shareFailed);
  });
});
