import { describe, expect, it } from 'vitest';
import {
  DEFAULT_IMAGE_STYLE,
  layoutPlanImage,
  wrapText,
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
  const style = { ...DEFAULT_IMAGE_STYLE, width: 400, padding: 10, daySpacing: 0 };
  const days = [
    { heading: 'Monday', menus: [menu('Gnocchi'), menu('Rotkraut')] },
    { heading: 'Tuesday', menus: [menu('Risotto')] },
  ];

  it('places the title first at the top left corner of the content area', () => {
    const layout = layoutPlanImage('Meal plan', days, CHARACTER_WIDTH, style);

    expect(layout.blocks[0]).toEqual({
      text: 'Meal plan',
      x: 10,
      y: 10,
      fontSize: style.titleSize,
      weight: 'bold',
    });
  });

  it('indents the items below their day heading', () => {
    const layout = layoutPlanImage('Meal plan', days, CHARACTER_WIDTH, style);
    const monday = layout.blocks.find((block) => block.text === 'Monday');
    const gnocchi = layout.blocks.find((block) => block.text === 'Gnocchi');

    expect(monday?.x).toBe(10);
    expect(gnocchi?.x).toBe(10 + style.itemIndent);
    expect(gnocchi?.weight).toBe('regular');
    expect(gnocchi?.y).toBeGreaterThan(monday?.y ?? Infinity);
  });

  it('keeps every block inside the width of the image', () => {
    const layout = layoutPlanImage('Meal plan', days, CHARACTER_WIDTH, style);

    for (const block of layout.blocks) {
      const right = block.x + CHARACTER_WIDTH(block.text, block.fontSize, block.weight);
      expect(right).toBeLessThanOrEqual(style.width - style.padding);
    }
  });

  it('grows the height with every wrapped line and adds the bottom padding', () => {
    const short = layoutPlanImage(
      'Plan',
      [{ heading: 'Mon', menus: [menu('A')] }],
      CHARACTER_WIDTH,
      style,
    );
    const long = layoutPlanImage(
      'Plan',
      [{ heading: 'Mon', menus: [menu('A very long dish name that must wrap')] }],
      CHARACTER_WIDTH,
      style,
    );

    expect(long.height).toBeGreaterThan(short.height);
    const lastBlock = long.blocks[long.blocks.length - 1];
    expect(long.height).toBe(lastBlock.y + lastBlock.fontSize * style.lineSpacing + style.padding);
  });

  it('reports the configured width', () => {
    expect(layoutPlanImage('Plan', [], CHARACTER_WIDTH, style)).toMatchObject({ width: 400 });
  });
});
