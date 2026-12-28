import { describe, expect, it, vi } from 'vitest';
import { PLAN_IMAGE_FILE_NAME, sharePlanImage, type ShareEnvironment } from './sharePlanImage';
import { SHARE_TEXT } from './messages';

const PNG = new Blob(['png'], { type: 'image/png' });

function environment(overrides: Partial<ShareEnvironment> = {}): ShareEnvironment & {
  readonly download: ReturnType<typeof vi.fn>;
} {
  return {
    share: vi.fn(async () => undefined),
    canShare: vi.fn(() => true),
    download: vi.fn(),
    ...overrides,
  } as ShareEnvironment & { readonly download: ReturnType<typeof vi.fn> };
}

describe('sharePlanImage', () => {
  it('shares the PNG as a file when the device supports sharing files', async () => {
    const share = vi.fn<(data: ShareData) => Promise<void>>(async () => undefined);
    const env = environment({ share });

    const outcome = await sharePlanImage(PNG, env);

    expect(outcome).toEqual({ code: 'shared' });
    expect(share).toHaveBeenCalledTimes(1);
    const data = share.mock.calls[0][0];
    expect(data.title).toBe(SHARE_TEXT.imageTitle);
    expect(data.files?.[0].name).toBe(PLAN_IMAGE_FILE_NAME);
    expect(data.files?.[0].type).toBe('image/png');
    expect(env.download).not.toHaveBeenCalled();
  });

  it('downloads the PNG when the device cannot share files', async () => {
    const env = environment({ canShare: () => false });

    const outcome = await sharePlanImage(PNG, env);

    expect(outcome).toEqual({ code: 'downloaded' });
    expect(env.download).toHaveBeenCalledWith(PLAN_IMAGE_FILE_NAME, PNG);
    expect(env.share).not.toHaveBeenCalled();
  });

  it('downloads the PNG when the device has no share function at all', async () => {
    const env = environment({ share: undefined, canShare: undefined });

    expect(await sharePlanImage(PNG, env)).toEqual({ code: 'downloaded' });
    expect(env.download).toHaveBeenCalledTimes(1);
  });

  it('reports a cancelled share without treating it as an error', async () => {
    const env = environment({
      share: vi.fn(async () => {
        throw new DOMException('The user aborted a request.', 'AbortError');
      }),
    });

    expect(await sharePlanImage(PNG, env)).toEqual({ code: 'cancelled' });
    expect(env.download).not.toHaveBeenCalled();
  });

  it('reports a failed share with its cause', async () => {
    const cause = new Error('NotAllowedError');
    const env = environment({
      share: vi.fn(async () => {
        throw cause;
      }),
    });

    expect(await sharePlanImage(PNG, env)).toEqual({ code: 'failed', cause });
  });
});
