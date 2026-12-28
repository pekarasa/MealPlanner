import { EXCHANGE_FORMAT_VERSION, type ExchangeDocument } from './exchangeFormat';

export const EXAMPLE_DOCUMENT: ExchangeDocument = {
  version: EXCHANGE_FORMAT_VERSION,
  categories: ['Potatoes', 'Pasta', 'Rice'],
  dishes: [
    {
      title: 'Fischstäbchen',
      categories: ['Potatoes'],
      ingredients: ['Spinach', 'Fish sticks', 'Boiled potatoes', 'Tartar sauce'],
      source: null,
      variant: null,
    },
    {
      title: 'Rotkraut mit Kartoffelstock oder Spätzli',
      categories: ['Potatoes', 'Pasta'],
      ingredients: [],
      source: null,
      variant: 'Pastinakemarroni',
    },
    {
      title: 'Kartoffel-Erbsen-Curry mit Reis',
      categories: ['Rice'],
      ingredients: [],
      source: 'Könemann p. 192',
      variant: null,
    },
    {
      title: 'Gnocchi',
      categories: [],
      ingredients: [],
      source: null,
      variant: null,
    },
    {
      title: 'Rösti und Gemüse',
      categories: [],
      ingredients: [],
      source: null,
      variant: null,
    },
  ],
};
