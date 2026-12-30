import { err, ok, type Result } from '../../shared/result';
import {
  DEFAULT_IMAGE_STYLE,
  layoutPlanImage,
  type CardBox,
  type FontStyle,
  type ImageLayout,
  type ImageStyle,
  type TextBlock,
  type TextMeasure,
} from './imageLayout';
import { SHARE_TEXT } from './messages';
import type { PlanImageDay } from './imageLayout';

export type RenderError =
  { readonly code: 'canvasUnavailable' } | { readonly code: 'encodingFailed' };

export type PlanImageRenderer = (
  days: readonly PlanImageDay[],
) => Promise<Result<Blob, RenderError>>;

export interface RenderOptions {
  readonly devicePixelRatio: number;
  readonly createCanvas: () => HTMLCanvasElement;
  readonly style?: ImageStyle;
}

const BACKGROUND_COLOR = '#ffffff';
const TEXT_COLOR = '#1f2a22';
const CARD_FILL_COLOR = '#f4f7f4';
const CARD_BORDER_COLOR = '#c5d0c7';
const CARD_BORDER_WIDTH = 2;
const FONT_FAMILY = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export async function renderPlanPng(
  days: readonly PlanImageDay[],
  options: RenderOptions,
): Promise<Result<Blob, RenderError>> {
  const canvas = options.createCanvas();
  const context = canvas.getContext('2d');
  if (context === null) {
    return err({ code: 'canvasUnavailable' });
  }

  const layout = layoutPlanImage(
    SHARE_TEXT.imageTitle,
    days,
    createTextMeasure(context),
    options.style ?? DEFAULT_IMAGE_STYLE,
  );
  drawLayout(canvas, context, layout, options.devicePixelRatio);

  const blob = await canvasToPng(canvas);
  return blob === null ? err({ code: 'encodingFailed' }) : ok(blob);
}

export function renderPlanPngInBrowser(
  days: readonly PlanImageDay[],
): Promise<Result<Blob, RenderError>> {
  return renderPlanPng(days, {
    devicePixelRatio: window.devicePixelRatio || 1,
    createCanvas: () => document.createElement('canvas'),
  });
}

function createTextMeasure(context: CanvasRenderingContext2D): TextMeasure {
  return (text, fontSize, fontStyle) => {
    context.font = fontFor(fontSize, fontStyle);
    return context.measureText(text).width;
  };
}

function drawLayout(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  layout: ImageLayout,
  scale: number,
): void {
  canvas.width = Math.round(layout.width * scale);
  canvas.height = Math.round(layout.height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);

  context.fillStyle = BACKGROUND_COLOR;
  context.fillRect(0, 0, layout.width, layout.height);
  drawCards(context, layout.cards);
  drawTexts(context, layout.blocks);
}

function drawCards(context: CanvasRenderingContext2D, cards: readonly CardBox[]): void {
  context.fillStyle = CARD_FILL_COLOR;
  context.strokeStyle = CARD_BORDER_COLOR;
  context.lineWidth = CARD_BORDER_WIDTH;
  for (const card of cards) {
    context.beginPath();
    context.roundRect(card.x, card.y, card.width, card.height, card.radius);
    context.fill();
    context.stroke();
  }
}

function drawTexts(context: CanvasRenderingContext2D, blocks: readonly TextBlock[]): void {
  context.fillStyle = TEXT_COLOR;
  context.textBaseline = 'top';
  for (const block of blocks) {
    context.font = fontFor(block.fontSize, block.fontStyle);
    context.fillText(block.text, block.x, block.y);
  }
}

const FONT_PREFIX: Record<FontStyle, string> = {
  bold: 'bold ',
  italic: 'italic ',
  regular: '',
};

function fontFor(fontSize: number, fontStyle: FontStyle): string {
  return `${FONT_PREFIX[fontStyle]}${fontSize}px ${FONT_FAMILY}`;
}

function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
}
