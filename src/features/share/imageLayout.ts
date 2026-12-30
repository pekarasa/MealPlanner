export interface PlanImageMenu {
  readonly title: string;
  readonly source?: string;
  readonly ingredients: readonly string[];
  readonly variant?: string;
}

export interface PlanImageDay {
  readonly heading: string;
  readonly menus: readonly PlanImageMenu[];
}

export type FontWeight = 'bold' | 'regular';

export type TextMeasure = (text: string, fontSize: number, weight: FontWeight) => number;

type SizeMeasure = (text: string, fontSize: number) => number;

export interface ImageStyle {
  readonly width: number;
  readonly padding: number;
  readonly titleSize: number;
  readonly headingSize: number;
  readonly itemSize: number;
  readonly itemIndent: number;
  readonly lineSpacing: number;
  readonly daySpacing: number;
}

export const DEFAULT_IMAGE_STYLE: ImageStyle = {
  width: 1080,
  padding: 48,
  titleSize: 64,
  headingSize: 44,
  itemSize: 36,
  itemIndent: 32,
  lineSpacing: 1.35,
  daySpacing: 28,
};

export interface TextBlock {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly fontSize: number;
  readonly weight: FontWeight;
}

export interface ImageLayout {
  readonly width: number;
  readonly height: number;
  readonly blocks: readonly TextBlock[];
}

export function layoutPlanImage(
  title: string,
  days: readonly PlanImageDay[],
  measure: TextMeasure,
  style: ImageStyle = DEFAULT_IMAGE_STYLE,
): ImageLayout {
  const contentWidth = style.width - 2 * style.padding;
  const blocks: TextBlock[] = [];
  let y = style.padding;

  const addLines = (
    text: string,
    x: number,
    maxWidth: number,
    fontSize: number,
    weight: FontWeight,
  ) => {
    for (const line of wrapText(
      text,
      maxWidth,
      (value, size) => measure(value, size, weight),
      fontSize,
    )) {
      blocks.push({ text: line, x, y, fontSize, weight });
      y += fontSize * style.lineSpacing;
    }
  };

  addLines(title, style.padding, contentWidth, style.titleSize, 'bold');

  for (const day of days) {
    y += style.daySpacing;
    addLines(day.heading, style.padding, contentWidth, style.headingSize, 'bold');
    for (const menu of day.menus) {
      addLines(
        menu.title,
        style.padding + style.itemIndent,
        contentWidth - style.itemIndent,
        style.itemSize,
        'regular',
      );
    }
  }

  return { width: style.width, height: y + style.padding, blocks };
}

export function wrapText(
  text: string,
  maxWidth: number,
  measure: SizeMeasure,
  fontSize: number,
): string[] {
  const fits = (value: string) => measure(value, fontSize) <= maxWidth;
  const lines: string[] = [];
  let current = '';

  for (const word of text.split(/\s+/).filter((part) => part !== '')) {
    const candidate = current === '' ? word : `${current} ${word}`;
    if (fits(candidate)) {
      current = candidate;
      continue;
    }

    if (current !== '') {
      lines.push(current);
    }
    const pieces = breakWord(word, fits);
    lines.push(...pieces.slice(0, -1));
    current = pieces[pieces.length - 1];
  }

  if (current !== '' || lines.length === 0) {
    lines.push(current);
  }
  return lines;
}

function breakWord(word: string, fits: (value: string) => boolean): string[] {
  const pieces: string[] = [];
  let piece = '';
  for (const character of word) {
    if (piece !== '' && !fits(piece + character)) {
      pieces.push(piece);
      piece = character;
    } else {
      piece += character;
    }
  }
  pieces.push(piece);
  return pieces;
}
