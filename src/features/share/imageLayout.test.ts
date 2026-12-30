import { describe, expect, it } from 'vitest';
import {
  DEFAULT_IMAGE_STYLE,
  layoutPlanImage,
  wrapText,
  type ImageLayout,
  type ImageStyle,
  type PlanImageMenu,
  type TextMeasure,
} from './imageLayout';

const CHARACTER_WIDTH: TextMeasure = (text) => text.length * 10;
const SIZED_CHARACTER_WIDTH = (text: string) => text.length * 10;

function menu(title: string): PlanImageMenu {
  return { title, ingredients: [] };
}

describe('wrapText', () => {
  it('keeps a text that fits on one line', () => {
    expect(wrapText('Gnocchi', 100, SIZED_CHARACTER_WIDTH, 16)).toEqual(['Gnocchi']);
  });

  it('wraps at word boundaries', () => {
    expect(wrapText('Rotkraut mit Kartoffelstock', 150, SIZED_CHARACTER_WIDTH, 16)).toEqual([
      'Rotkraut mit',
      'Kartoffelstock',
    ]);
  });

  it('breaks a single word that is wider than the line', () => {
    expect(wrapText('Kartoffelstock', 50, SIZED_CHARACTER_WIDTH, 16)).toEqual([
      'Karto',
      'ffels',
      'tock',
    ]);
  });

  it('collapses repeated spaces and returns one empty line for empty text', () => {
    expect(wrapText('  Gnocchi   Reis ', 200, SIZED_CHARACTER_WIDTH, 16)).toEqual(['Gnocchi Reis']);
    expect(wrapText('', 100, SIZED_CHARACTER_WIDTH, 16)).toEqual(['']);
  });

  it('passes the font size to the measure function', () => {
    const sizes: number[] = [];
    wrapText(
      'a b',
      100,
      (_text, size) => {
        sizes.push(size);
        return 0;
      },
      36,
    );

    expect(new Set(sizes)).toEqual(new Set([36]));
  });
});

describe('layoutPlanImage', () => {
  const style: ImageStyle = {
    ...DEFAULT_IMAGE_STYLE,
    width: 400,
    padding: 10,
    titleSize: 20,
    headingSize: 20,
    menuTitleSize: 20,
    textSize: 10,
    lineSpacing: 1,
    daySpacing: 0,
    cardIndent: 20,
    cardPadding: 10,
    cardRadius: 8,
    cardSpacing: 5,
    bulletIndent: 20,
  };
  const fullMenu: PlanImageMenu = {
    title: 'Rotkraut',
    source: 'Buch, Seite 122',
    ingredients: ['Rotkraut', 'Kartoffeln'],
    variant: 'Variant: Pastinaken',
  };

  function layoutOf(menus: readonly PlanImageMenu[]): ImageLayout {
    return layoutPlanImage('Meal plan', [{ heading: 'Monday', menus }], CHARACTER_WIDTH, style);
  }

  function linesOf(layout: ImageLayout) {
    return layout.blocks.map(({ text, x, y, fontStyle }) => ({ text, x, y, fontStyle }));
  }

  it('places the title and then the day heading at the left edge of the content', () => {
    const layout = layoutOf([]);

    expect(layout.blocks).toEqual([
      { text: 'Meal plan', x: 10, y: 10, fontSize: 20, fontStyle: 'bold' },
      { text: 'Monday', x: 10, y: 30, fontSize: 20, fontStyle: 'bold' },
    ]);
    expect(layout.cards).toEqual([]);
  });

  it('draws a menu as an indented card with title, source, ingredients and variant', () => {
    const layout = layoutOf([fullMenu]);

    expect(linesOf(layout).slice(2)).toEqual([
      { text: 'Rotkraut', x: 40, y: 65, fontStyle: 'bold' },
      { text: '(Buch, Seite 122)', x: 40, y: 85, fontStyle: 'italic' },
      { text: '-', x: 40, y: 95, fontStyle: 'regular' },
      { text: 'Rotkraut', x: 60, y: 95, fontStyle: 'regular' },
      { text: '-', x: 40, y: 105, fontStyle: 'regular' },
      { text: 'Kartoffeln', x: 60, y: 105, fontStyle: 'regular' },
      { text: '>', x: 40, y: 115, fontStyle: 'regular' },
      { text: 'Variant: Pastinaken', x: 60, y: 115, fontStyle: 'regular' },
    ]);
    expect(layout.cards).toEqual([{ x: 30, y: 55, width: 360, height: 80, radius: 8 }]);
  });

  it('leaves out missing optional fields and keeps the card small', () => {
    const layout = layoutOf([menu('Gnocchi')]);

    expect(layout.blocks.map((block) => block.text)).toEqual(['Meal plan', 'Monday', 'Gnocchi']);
    expect(layout.cards[0].height).toBe(40);
  });

  it('stacks the cards of a day with spacing in the given order', () => {
    const layout = layoutOf([menu('Gnocchi'), menu('Risotto')]);
    const [first, second] = layout.cards;

    expect(second.y).toBe(first.y + first.height + style.cardSpacing);
    expect(layout.blocks.map((block) => block.text).slice(2)).toEqual(['Gnocchi', 'Risotto']);
  });

  it('keeps the bullet indentation for wrapped lines', () => {
    const ingredient = 'Kartoffeln Rotkraut Pastinaken Marroni Zwiebeln';
    const layout = layoutOf([{ title: 'Rotkraut', ingredients: [ingredient] }]);

    expect(linesOf(layout).slice(3)).toEqual([
      { text: '-', x: 40, y: 85, fontStyle: 'regular' },
      { text: 'Kartoffeln Rotkraut Pastinaken', x: 60, y: 85, fontStyle: 'regular' },
      { text: 'Marroni Zwiebeln', x: 60, y: 95, fontStyle: 'regular' },
    ]);
    expect(layout.cards[0].height).toBe(10 + 20 + 10 + 10 + 10);
  });

  it('keeps every text block inside its card', () => {
    const longMenu: PlanImageMenu = {
      ...fullMenu,
      title: 'A very long dish name that must wrap inside the card',
      source: 'A very long source reference that must wrap as well',
    };
    const layout = layoutOf([longMenu]);
    const [card] = layout.cards;

    for (const block of layout.blocks.slice(2)) {
      const right = block.x + CHARACTER_WIDTH(block.text, block.fontSize, block.fontStyle);
      expect(right).toBeLessThanOrEqual(card.x + card.width - style.cardPadding);
      expect(block.y).toBeGreaterThanOrEqual(card.y);
      expect(block.y + block.fontSize).toBeLessThanOrEqual(card.y + card.height);
    }
  });

  it('passes the font style to the measure function', () => {
    const styles = new Set<string>();
    layoutPlanImage(
      'Plan',
      [{ heading: 'Mon', menus: [fullMenu] }],
      (text, _size, fontStyle) => {
        styles.add(fontStyle);
        return text.length;
      },
      style,
    );

    expect(styles).toEqual(new Set(['bold', 'italic', 'regular']));
  });

  it('grows the height with the content and adds the bottom padding', () => {
    const short = layoutOf([menu('A')]);
    const long = layoutOf([fullMenu, menu('B')]);

    expect(long.height).toBeGreaterThan(short.height);
    const lastCard = long.cards[long.cards.length - 1];
    expect(long.height).toBe(lastCard.y + lastCard.height + style.padding);
  });

  it('lays out several days one after the other', () => {
    const layout = layoutPlanImage(
      'Plan',
      [
        { heading: 'Monday', menus: [menu('Gnocchi')] },
        { heading: 'Thursday', menus: [menu('Risotto')] },
      ],
      CHARACTER_WIDTH,
      style,
    );

    expect(layout.blocks.map((block) => block.text)).toEqual([
      'Plan',
      'Monday',
      'Gnocchi',
      'Thursday',
      'Risotto',
    ]);
    expect(layout.cards).toHaveLength(2);
  });

  it('reports the configured width', () => {
    expect(layoutPlanImage('Plan', [], CHARACTER_WIDTH, style)).toMatchObject({ width: 400 });
  });
});
