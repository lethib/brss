import type { Category, Filter, RateEntry } from './data/schema';
import { normalizeForSearch } from './format';
import { RATES_PARAMS } from './routes';

const ALL_FILTER_INDEX = 0;

class RatesTableState {
  query = $state('');
  filterIndex = $state(ALL_FILTER_INDEX);

  readFromUrl(search: string, filters: readonly Filter[]): void {
    const params = new URLSearchParams(search);
    this.query = params.get(RATES_PARAMS.query) ?? '';
    const filterName = params.get(RATES_PARAMS.filter);
    const index = filters.findIndex((filter) => filter.name === filterName);
    this.filterIndex = index === -1 ? ALL_FILTER_INDEX : index;
  }

  toSearchParams(filters: readonly Filter[]): URLSearchParams {
    const params = new URLSearchParams();
    const query = this.query.trim();
    if (query) params.set(RATES_PARAMS.query, query);
    if (this.filterIndex !== ALL_FILTER_INDEX && filters[this.filterIndex]) {
      params.set(RATES_PARAMS.filter, filters[this.filterIndex].name);
    }
    return params;
  }
}

export const ratesTable = new RatesTableState();

export interface SearchableRate {
  rate: RateEntry;
  text: string;
}

export interface RateGroup {
  category: Category;
  rates: RateEntry[];
}

export function buildSearchIndex(
  rates: readonly RateEntry[],
  categories: readonly Category[],
): SearchableRate[] {
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  return rates.map((rate) => ({
    rate,
    text: normalizeForSearch(
      [rate.label, rate.code, rate.note, categoryNames.get(rate.category)]
        .filter(Boolean)
        .join(' '),
    ),
  }));
}

export function groupMatchingRates(
  index: readonly SearchableRate[],
  categories: readonly Category[],
  filter: Filter | undefined,
  query: string,
): RateGroup[] {
  const term = normalizeForSearch(query.trim());
  const allowedCategories = filter?.categories ? new Set(filter.categories) : undefined;
  const matches = index
    .filter(({ rate, text }) => {
      const inFilter = !allowedCategories || allowedCategories.has(rate.category);
      return inFilter && (!term || text.includes(term));
    })
    .map(({ rate }) => rate);

  return categories
    .map((category) => ({
      category,
      rates: matches.filter((rate) => rate.category === category.id),
    }))
    .filter((group) => group.rates.length > 0);
}
