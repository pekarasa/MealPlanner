import { describe, expect, it } from 'vitest';
import { DEFAULT_IMAGE_STYLE } from './imageLayout';
import { renderPlanPng, type RenderOptions } from './renderPlanPng';
import { SHARE_TEXT } from './messages';
import type { PlanImageDay } from './imageLayout';

const DAYS: PlanImageDay[] = [
  {
    heading: 'Monday, 28 December',
    menus: [
      {
        title: 'Rotkraut',
        source: 'Das grosse Buch, Seite 122',
        ingredients: ['Rotkraut'],
        variant: 'Variant: Pastinaken',
      },
      { title: 'Gnocchi', ingredients: [] },
    ],
  },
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
    strokeStyle: '',
    lineWidth: 0,
    textBaseline: '',
    measureText: (text: string) => ({ width: text.length * 10 }),
    setTransform: (...args: unknown[]) => calls.push({ method: 'setTransform', args }),
    fillRect: (...args: unknown[]) => calls.push({ method: 'fillRect', args }),
    beginPath: () => calls.push({ method: 'beginPath', args: [] }),
    roundRect: (...args: unknown[]) => calls.push({ method: 'roundRect', args }),
    fill: () => calls.push({ method: 'fill', args: [] }),
    stroke: () => calls.push({ method: 'stroke', args: [] }),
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

function textsOf(canvas: FakeCanvas): unknown[] {
  return canvas.calls.filter((call) => call.method === 'fillText').map((call) => call.args[0]);
}

function optionsFor(canvas: FakeCanvas, devicePixelRatio = 1): RenderOptions {
  return { devicePixelRatio, createCanvas: () => canvas.canvas };
}

describe('renderPlanPng', () => {
  it('returns a PNG blob', async () => {
    const result = await renderPlanPng(DAYS, optionsFor(fakeCanvas()));

    expect(result.ok && result.value.type).toBe('image/png');
  });

  it('paints the background and then the title, the heading and the card texts', async () => {
    const canvas = fakeCanvas();

    await renderPlanPng(DAYS, optionsFor(canvas));

    expect(canvas.calls[1]).toEqual({
      method: 'fillRect',
      args: [0, 0, DEFAULT_IMAGE_STYLE.width, expect.any(Number)],
    });
    expect(textsOf(canvas)).toEqual([
      SHARE_TEXT.imageTitle,
      'Monday, 28 December',
      'Rotkraut',
      '(Das grosse Buch, Seite 122)',
      '-',
      'Rotkraut',
      '>',
      'Variant: Pastinaken',
      'Gnocchi',
    ]);
  });

  it('draws one rounded, filled and bordered box per card before the texts', async () => {
    const canvas = fakeCanvas();

    await renderPlanPng(DAYS, optionsFor(canvas));

    const boxes = canvas.calls.filter((call) => call.method === 'roundRect');
    expect(boxes).toHaveLength(2);
    expect(boxes[0].args).toEqual([
      DEFAULT_IMAGE_STYLE.padding + DEFAULT_IMAGE_STYLE.cardIndent,
      expect.any(Number),
      DEFAULT_IMAGE_STYLE.width - 2 * DEFAULT_IMAGE_STYLE.padding - DEFAULT_IMAGE_STYLE.cardIndent,
      expect.any(Number),
      DEFAULT_IMAGE_STYLE.cardRadius,
    ]);
    const methods = canvas.calls.map((call) => call.method);
    expect(methods.filter((method) => method === 'fill')).toHaveLength(2);
    expect(methods.filter((method) => method === 'stroke')).toHaveLength(2);
    expect(methods.lastIndexOf('stroke')).toBeLessThan(methods.indexOf('fillText'));
  });

  it('uses bold for titles, italics for the source and regular text for the rest', async () => {
    const canvas = fakeCanvas();

    await renderPlanPng(DAYS, optionsFor(canvas));

    const fontOf = (text: string) => canvas.fonts[textsOf(canvas).indexOf(text)];
    expect(fontOf(SHARE_TEXT.imageTitle)).toMatch(/^bold 64px /);
    expect(fontOf('Gnocchi')).toMatch(/^bold 38px /);
    expect(fontOf('(Das grosse Buch, Seite 122)')).toMatch(/^italic 32px /);
    expect(fontOf('Variant: Pastinaken')).toMatch(/^32px /);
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
