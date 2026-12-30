export interface StarterDish {
  readonly title: string;
  readonly category: string;
  readonly ingredients: readonly string[];
  readonly source: string | null;
  readonly variant: string | null;
}

export const STARTER_CATEGORY_NAMES: readonly string[] = [
  'Pasta',
  'Kartoffeln',
  'Reis',
  'Sonstige',
  'Kuchen und Wähen',
];

const NO_INGREDIENTS: readonly string[] = [];

function dish(
  title: string,
  category: string,
  details: Partial<Omit<StarterDish, 'title' | 'category'>> = {},
): StarterDish {
  return {
    title,
    category,
    ingredients: details.ingredients ?? NO_INGREDIENTS,
    source: details.source ?? null,
    variant: details.variant ?? null,
  };
}

export const STARTER_DISHES: readonly StarterDish[] = [
  dish('Ratatouille + Teigwaren', 'Pasta'),
  dish('Lasagne + Salat', 'Pasta'),
  dish('Älplermakkronen', 'Pasta', {
    ingredients: ['Zwiebelschwitze', 'Apfelmus oder Rhabarberkompott'],
  }),
  dish('Teigwaren-otto', 'Pasta'),
  dish('Nudeln mit Pesto in Sahnesauce', 'Pasta', { source: 'Das grosse Buch, Seite 122' }),
  dish('Kürbis-Mangold-Lasagne', 'Pasta'),
  dish('Fettucine mit Champignons in Sahnesauce', 'Pasta', { source: 'Seite 118' }),
  dish('Teigwarengratin', 'Pasta'),
  dish('Tomatenspaghetti', 'Pasta'),
  dish('Frische Pasta', 'Pasta', {
    ingredients: ['400 g Weizenmehl', '4 Eier', '1/2 EL Meersalz', '1 1/2 EL Olivenöl'],
  }),
  dish('Tofuburger mit Teigwaren + Gemüse', 'Pasta'),

  dish('Fischstäbchen, Spinat, Salzkartoffeln + Tartarsauce', 'Kartoffeln'),
  dish('Bratkartoffeln + Dörrbohnen + Tofuburger', 'Kartoffeln'),
  dish('Bratkartoffeln + Béchamelgemüse', 'Kartoffeln'),
  dish('Kartoffelgratin mit Salat', 'Kartoffeln'),
  dish('Sauerkraut + Kartoffeln + Salat', 'Kartoffeln'),
  dish('Italienisches Kartoffel-Pilz-Gericht auf dem Blech', 'Kartoffeln', {
    ingredients: ['Pilze', 'Dill'],
  }),
  dish('Kartoffeln mit Quark und Gemüse', 'Kartoffeln'),
  dish('Raclette', 'Kartoffeln', {
    ingredients: [
      'Kartoffeln',
      '200 g Käse pro Person',
      'Essiggurken',
      'Weisswein',
      'Lindenblütentee',
    ],
  }),
  dish('Tofuburger mit Kartoffelstock + Gemüse', 'Kartoffeln'),
  dish('Bratkartoffeln + Curry-Lauch', 'Kartoffeln'),
  dish('Tofuburger + Kartoffelsalat', 'Kartoffeln'),
  dish('Gschwellti + Käse', 'Kartoffeln'),
  dish('Rösti + Gemüse', 'Kartoffeln'),
  dish('Gnocchi', 'Kartoffeln'),
  dish('Kartoffelstock + Rotkraut', 'Kartoffeln', {
    ingredients: ['Marroni'],
    variant: 'Pastinakenmarroni',
  }),

  dish('Kartoffel-Erbsen-Curry', 'Reis', { source: 'Könemann Seite 192' }),
  dish('Risotto', 'Reis'),
  dish('Spinatreis', 'Reis', { source: 'Seite 140' }),
  dish('Kürbisrisotto', 'Reis'),
  dish('Rotes Curry mit Kürbis + Linsen', 'Reis'),
  dish('Verlorene Eier + Tomatensauce + Reis', 'Reis'),
  dish('Curry-Eier + Reis', 'Reis'),
  dish('Milchreis + Kompott', 'Reis'),
  dish('Kohlrabi-Risotto', 'Reis'),
  dish('Getreide + Quark + Gemüse', 'Reis'),
  dish('Riz Casimir', 'Reis'),
  dish('Gemüse-Pilaw', 'Reis', {
    ingredients: ['150 g Champignons', '3 Tomaten', '2 mittelgrosse Zucchini', '150 g Brokkoli'],
    source: 'Könemann Seite 141',
  }),
  dish('Rotes Gemüsecurry', 'Reis', { source: 'Veg. Küche Seite 200' }),
  dish('Indisch: Sweet & Sour', 'Reis'),
  dish('Kürbiscurry + Gewürzreis', 'Reis', { source: 'Seite 192, Seite 135' }),
  dish('Reis mit Lauch und Rüebli + Salat', 'Reis'),
  dish('Zitronen-Risotto', 'Reis'),
  dish('Indisch: Curry-Tomaten + Spinat + Reis', 'Reis', {
    source: 'Spinat Seite 184, Vedische Küche Seite 173',
  }),

  dish('Getreiderisotto', 'Sonstige'),
  dish('Polenta mit Gemüse', 'Sonstige'),
  dish('Couscous + Kürbis mit Orangenmarinade', 'Sonstige'),
  dish('Spätzli mit Apfelmus', 'Sonstige'),
  dish('Pilz Omelette', 'Sonstige'),
  dish('Fondue', 'Sonstige'),
  dish('Griesplätzli + Aprikosenkompot', 'Sonstige'),
  dish('Kohlrabi paniert + Kräutersauce', 'Sonstige'),
  dish('Sellerie-Piccata', 'Sonstige'),
  dish('Tacos', 'Sonstige'),
  dish('Minestrone', 'Sonstige', {
    ingredients: ['Weisse Bohnen (am Vorabend einweichen)'],
    source: 'Könemann Seite 40',
  }),
  dish('Gemüsedipping', 'Sonstige'),
  dish('Pastetli', 'Sonstige'),
  dish('Frittata', 'Sonstige'),
  dish('Gemüsesuppe + Wähe', 'Sonstige'),
  dish('Chèvre chaud', 'Sonstige', {
    ingredients: ['Ziegenkäse', 'Salat', 'Baguette'],
  }),
  dish('Tomaten Omelette', 'Sonstige', {
    ingredients: ['2 Eier', '200 g Mehl', 'Pelati'],
  }),
  dish('Bürchermüesli', 'Sonstige'),
  dish('Curry-Gemüse Omelette', 'Sonstige'),
  dish('Pilzschnitte + Salat', 'Sonstige'),
  dish('Kohlrabi in Zitronensauce', 'Sonstige'),
  dish('Gebratenes Gemüse im Ofen', 'Sonstige', { source: 'Tip Topf Seite 209' }),
  dish('Käse-Toast', 'Sonstige'),

  dish('Kürbisküchlein + Salat', 'Kuchen und Wähen', { source: 'Generationenkochbuch Seite 40' }),
  dish('Gemüsewähe + Salat', 'Kuchen und Wähen'),
  dish('Lauchkuchen + Salat', 'Kuchen und Wähen'),
  dish('Spinatwähe mit Feta', 'Kuchen und Wähen', { source: 'Könemann Seite 78' }),
  dish('Broccoli im Teig', 'Kuchen und Wähen'),
  dish('Pizza', 'Kuchen und Wähen'),
  dish('Tomatenwähe', 'Kuchen und Wähen'),
  dish('Käse-/Zwiebelkuchen + Salat', 'Kuchen und Wähen'),
  dish('Flammkuchen', 'Kuchen und Wähen', { source: 'Brot und Hefegebäck Seite 71' }),
];
