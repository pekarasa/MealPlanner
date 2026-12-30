import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { err, ok } from '../../shared/result';
import { SHARE_TEXT } from '../share/messages';
import type { PlanImageDay } from '../share/imageLayout';
import type { PlanImageRenderer } from '../share/renderPlanPng';
import { WEEK_TEXT } from './messages';
import { WeekShareButton, type ShareStatus } from './WeekShareButton';

vi.mock('../../shared/download', () => ({ downloadBlob: vi.fn() }));

const DAYS: PlanImageDay[] = [
  {
    heading: 'Monday, 28 December',
    menus: [
      { title: 'Rotkraut', source: 'Das grosse Buch', ingredients: ['Rotkraut'] },
      { title: 'Gnocchi', ingredients: [] },
    ],
  },
];
const PNG = new Blob(['png'], { type: 'image/png' });
const succeeding: PlanImageRenderer = async () => ok(PNG);

type ShareNavigator = { share?: unknown; canShare?: unknown };

function setNavigatorSharing(share: ShareNavigator) {
  Object.defineProperty(navigator, 'share', { value: share.share, configurable: true });
  Object.defineProperty(navigator, 'canShare', { value: share.canShare, configurable: true });
}

beforeEach(() => {
  setNavigatorSharing({ share: undefined, canShare: undefined });
});

afterEach(() => {
  setNavigatorSharing({ share: undefined, canShare: undefined });
  vi.restoreAllMocks();
});

function renderButton(
  overrides: {
    render?: PlanImageRenderer;
    disabled?: boolean;
    onStatus?: (s: ShareStatus | null) => void;
  } = {},
) {
  const onStatus = overrides.onStatus ?? vi.fn();
  render(
    <WeekShareButton
      days={DAYS}
      disabled={overrides.disabled ?? false}
      onStatus={onStatus}
      render={overrides.render ?? succeeding}
    />,
  );
  return { onStatus };
}

describe('WeekShareButton', () => {
  it('is disabled when there is no week to share', () => {
    renderButton({ disabled: true });

    expect(screen.getByRole('button', { name: WEEK_TEXT.share })).toBeDisabled();
  });

  it('shares the image rendered from the menus of the week', async () => {
    const share = vi.fn(async () => undefined);
    setNavigatorSharing({ share, canShare: () => true });
    const render = vi.fn<PlanImageRenderer>(async () => ok(PNG));
    const user = userEvent.setup();
    const { onStatus } = renderButton({ render });

    await user.click(screen.getByRole('button', { name: WEEK_TEXT.share }));

    expect(render).toHaveBeenCalledWith(DAYS);
    expect(share).toHaveBeenCalledOnce();
    expect(onStatus).toHaveBeenLastCalledWith(null);
  });

  it('reports that the image was downloaded when sharing is not available', async () => {
    const user = userEvent.setup();
    const { onStatus } = renderButton();

    await user.click(screen.getByRole('button', { name: WEEK_TEXT.share }));

    expect(onStatus).toHaveBeenLastCalledWith({ text: SHARE_TEXT.downloaded, isError: false });
  });

  it('reports an image that cannot be created', async () => {
    const user = userEvent.setup();
    const { onStatus } = renderButton({
      render: async () => err({ code: 'encodingFailed' }),
    });

    await user.click(screen.getByRole('button', { name: WEEK_TEXT.share }));

    expect(onStatus).toHaveBeenLastCalledWith({ text: SHARE_TEXT.previewFailed, isError: true });
  });

  it('reports a failed share and keeps the error visible', async () => {
    setNavigatorSharing({
      share: async () => {
        throw new Error('boom');
      },
      canShare: () => true,
    });
    const user = userEvent.setup();
    const { onStatus } = renderButton();

    await user.click(screen.getByRole('button', { name: WEEK_TEXT.share }));

    expect(onStatus).toHaveBeenLastCalledWith({ text: SHARE_TEXT.shareFailed, isError: true });
  });
});
