import { describe, expect, it } from 'vitest';
import { DEFAULT_IMAGE_STYLE } from './imageLayout';
import { renderPlanPng, type RenderOptions } from './renderPlanPng';
import { SHARE_TEXT } from './messages';
import type { PlanImageDay } from './imageLayout';

const DAYS: PlanImageDay[] = [
  { heading: 'Monday, 2026-12-28', menus: [{ title: 'Gnocchi', ingredients: [] }] },
];

interface DrawCall {
  readonly method: string;
  readonly args: unknown[];
}

interface FakeCanvas {
  readonly canvas: HTMLCanvasElement;
  readonly calls: DrawCall[];
  readonly fonts: string[];
}

function fakeCanvas(options: { contextAvailable?: boolean; encodes?: boolean } = {}): FakeCanvas {
  const calls: DrawCall[] = [];
  const fonts: string[] = [];
  const context = {
    font: '',
    fillStyle: '',
    textBaseline: '',
    measureText: (text: string) => ({ width: text.length * 10 }),
    setTransform: (...args: unknown[]) => calls.push({ method: 'setTransform', args }),
    fillRect: (...args: unknown[]) => calls.push({ method: 'fillRect', args }),
    fillText: (...args: unknown[]) => {
      fonts.push(context.font);
      calls.push({ method: 'fillText', args });
    },
  };
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => (options.contextAvailable === false ? null : context),
    toBlob: (callback: (blob: Blob | null) => void, type?: string) =>
      callback(options.encodes === false ? null : new Blob(['png'], { type })),
  };
  return { canvas: canvas as unknown as HTMLCanvasElement, calls, fonts };
}

function optionsFor(canvas: FakeCanvas, devicePixelRatio = 1): RenderOptions {
  return { devicePixelRatio, createCanvas: () => canvas.canvas };
}

describe('renderPlanPng', () => {
  it('returns a PNG blob', async () => {
    const result = await renderPlanPng(DAYS, optionsFor(fakeCanvas()));

    expect(result.ok && result.value.type).toBe('image/png');
  });

  it('paints the background and then the title and the day lines', async () => {
    const canvas = fakeCanvas();

    await renderPlanPng(DAYS, optionsFor(canvas));

    const texts = canvas.calls
      .filter((call) => call.method === 'fillText')
      .map((call) => call.args[0]);
    expect(canvas.calls[1]).toEqual({
      method: 'fillRect',
      args: [0, 0, DEFAULT_IMAGE_STYLE.width, expect.any(Number)],
    });
    expect(texts).toEqual([SHARE_TEXT.imageTitle, 'Monday, 2026-12-28', 'Gnocchi']);
  });

  it('uses bold for the title and regular text for the dishes', async () => {
    const canvas = fakeCanvas();

    await renderPlanPng(DAYS, optionsFor(canvas));

    expect(canvas.fonts[0]).toMatch(/^bold 64px /);
    expect(canvas.fonts[2]).toMatch(/^36px /);
  });

  it('scales the canvas for high pixel density', async () => {
    const canvas = fakeCanvas();

    await renderPlanPng(DAYS, optionsFor(canvas, 2));

    expect(canvas.canvas.width).toBe(DEFAULT_IMAGE_STYLE.width * 2);
    expect(canvas.calls[0]).toEqual({ method: 'setTransform', args: [2, 0, 0, 2, 0, 0] });
  });

  it('reports a canvas without a 2d context', async () => {
    const result = await renderPlanPng(DAYS, optionsFor(fakeCanvas({ contextAvailable: false })));

    expect(result).toEqual({ ok: false, error: { code: 'canvasUnavailable' } });
  });

  it('reports an image that could not be encoded', async () => {
    const result = await renderPlanPng(DAYS, optionsFor(fakeCanvas({ encodes: false })));

    expect(result).toEqual({ ok: false, error: { code: 'encodingFailed' } });
  });
});
