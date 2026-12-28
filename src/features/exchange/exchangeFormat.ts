export const EXCHANGE_FORMAT_VERSION = 1;

export interface ExchangeDish {
  readonly title: string;
  readonly categories: readonly string[];
  readonly ingredients: readonly string[];
  readonly source: string | null;
  readonly variant: string | null;
}

export interface ExchangeDocument {
  readonly version: typeof EXCHANGE_FORMAT_VERSION;
  readonly categories: readonly string[];
  readonly dishes: readonly ExchangeDish[];
}
