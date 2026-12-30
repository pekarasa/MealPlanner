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

export type FontStyle = 'bold' | 'regular' | 'italic';

export type TextMeasure = (text: string, fontSize: number, fontStyle: FontStyle) => number;

type SizeMeasure = (text: string, fontSize: number) => number;

export interface ImageStyle {
  readonly width: number;
  readonly padding: number;
  readonly titleSize: number;
  readonly headingSize: number;
  readonly menuTitleSize: number;
  readonly textSize: number;
  readonly lineSpacing: number;
  readonly daySpacing: number;
  readonly cardIndent: number;
  readonly cardPadding: number;
  readonly cardRadius: number;
  readonly cardSpacing: number;
  readonly bulletIndent: number;
}

export const DEFAULT_IMAGE_STYLE: ImageStyle = {
  width: 1080,
  padding: 48,
  titleSize: 64,
  headingSize: 44,
  menuTitleSize: 38,
  textSize: 32,
  lineSpacing: 1.35,
  daySpacing: 36,
  cardIndent: 32,
  cardPadding: 24,
  cardRadius: 20,
  cardSpacing: 16,
  bulletIndent: 36,
};

export const INGREDIENT_BULLET = '-';
export const VARIANT_BULLET = '>';

export interface TextBlock {
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly fontSize: number;
  readonly fontStyle: FontStyle;
}

export interface CardBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radius: number;
}

export interface ImageLayout {
  readonly width: number;
  readonly height: number;
  readonly blocks: readonly TextBlock[];
  readonly cards: readonly CardBox[];
}

interface TextArea {
  readonly x: number;
  readonly width: number;
}

export function layoutPlanImage(
  title: string,
  days: readonly PlanImageDay[],
  measure: TextMeasure,
  style: ImageStyle = DEFAULT_IMAGE_STYLE,
): ImageLayout {
  const builder = new LayoutBuilder(measure, style);
  const content: TextArea = { x: style.padding, width: style.width - 2 * style.padding };

  builder.addLines(title, content, style.titleSize, 'bold');
  for (const day of days) {
    builder.skip(style.daySpacing);
    builder.addLines(day.heading, content, style.headingSize, 'bold');
    for (const menu of day.menus) {
      builder.skip(style.cardSpacing);
      builder.addCard(menu, content);
    }
  }
  return builder.finish();
}

class LayoutBuilder {
  private readonly measure: TextMeasure;
  private readonly style: ImageStyle;
  private readonly blocks: TextBlock[] = [];
  private readonly cards: CardBox[] = [];
  private y: number;

  constructor(measure: TextMeasure, style: ImageStyle) {
    this.measure = measure;
    this.style = style;
    this.y = style.padding;
  }

  skip(distance: number): void {
    this.y += distance;
  }

  addLines(text: string, area: TextArea, fontSize: number, fontStyle: FontStyle): void {
    const measureLine = (value: string, size: number) => this.measure(value, size, fontStyle);
    for (const line of wrapText(text, area.width, measureLine, fontSize)) {
      this.blocks.push({ text: line, x: area.x, y: this.y, fontSize, fontStyle });
      this.y += fontSize * this.style.lineSpacing;
    }
  }

  addCard(menu: PlanImageMenu, content: TextArea): void {
    const { cardIndent, cardPadding, cardRadius, menuTitleSize, textSize } = this.style;
    const box = { x: content.x + cardIndent, width: content.width - cardIndent };
    const inner: TextArea = { x: box.x + cardPadding, width: box.width - 2 * cardPadding };
    const top = this.y;

    this.skip(cardPadding);
    this.addLines(menu.title, inner, menuTitleSize, 'bold');
    if (menu.source !== undefined) {
      this.addLines(`(${menu.source})`, inner, textSize, 'italic');
    }
    for (const ingredient of menu.ingredients) {
      this.addBulletLines(INGREDIENT_BULLET, ingredient, inner);
    }
    if (menu.variant !== undefined) {
      this.addBulletLines(VARIANT_BULLET, menu.variant, inner);
    }
    this.skip(cardPadding);

    this.cards.push({ ...box, y: top, height: this.y - top, radius: cardRadius });
  }

  finish(): ImageLayout {
    return {
      width: this.style.width,
      height: this.y + this.style.padding,
      blocks: this.blocks,
      cards: this.cards,
    };
  }

  private addBulletLines(bullet: string, text: string, area: TextArea): void {
    const { bulletIndent, textSize } = this.style;
    this.blocks.push({
      text: bullet,
      x: area.x,
      y: this.y,
      fontSize: textSize,
      fontStyle: 'regular',
    });
    const hanging: TextArea = { x: area.x + bulletIndent, width: area.width - bulletIndent };
    this.addLines(text, hanging, textSize, 'regular');
  }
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
