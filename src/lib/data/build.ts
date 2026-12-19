import { parse } from 'yaml';
import { z } from 'zod';
import {
  categoriesFileSchema,
  rateFileSchema,
  rulesSchema,
  sourceSchema,
  type Category,
  type Filter,
  type RateEntry,
  type Rules,
  type Source,
} from './schema';

export interface SiteData {
  rates: RateEntry[];
  sources: Record<string, Source>;
  categories: Category[];
  filters: Filter[];
  rules: Rules;
}

export interface RawDataFiles {
  sources: string;
  rules: string;
  categories: string;
  rateFiles: Record<string, string>;
}

export class DataValidationError extends Error {
  constructor(problems: string[]) {
    super(`Données invalides :\n- ${problems.join('\n- ')}`);
    this.name = 'DataValidationError';
  }
}

function parseFile<T>(schema: z.ZodType<T>, content: string, fileName: string): T {
  const result = schema.safeParse(parse(content));
  if (!result.success) {
    throw new DataValidationError([`${fileName} :\n${z.prettifyError(result.error)}`]);
  }
  return result.data;
}

export function buildSiteData(files: RawDataFiles): SiteData {
  const sourceList = parseFile(z.array(sourceSchema), files.sources, 'sources.yaml');
  const rules = parseFile(rulesSchema, files.rules, 'rules.yaml');
  const { categories, filters } = parseFile(
    categoriesFileSchema,
    files.categories,
    'categories.yaml',
  );

  const sources = Object.fromEntries(sourceList.map((source) => [source.id, source]));
  const categoryIds = new Set(categories.map((category) => category.id));
  const problems: string[] = [];

  for (const filter of filters) {
    for (const categoryId of filter.categories ?? []) {
      if (!categoryIds.has(categoryId)) {
        problems.push(
          `categories.yaml : le filtre « ${filter.name} » cite la catégorie inconnue « ${categoryId} »`,
        );
      }
    }
  }

  const rates: RateEntry[] = [];
  const sortedFiles = Object.entries(files.rateFiles).sort(([a], [b]) => a.localeCompare(b));
  for (const [fileName, content] of sortedFiles) {
    const file = parseFile(rateFileSchema, content, fileName);
    if (!categoryIds.has(file.category)) {
      problems.push(`${fileName} : catégorie inconnue « ${file.category} »`);
    }
    for (const entry of file.rates) {
      for (const sourceId of entry.sources) {
        if (!(sourceId in sources)) {
          problems.push(`${fileName} : « ${entry.id} » cite la source inconnue « ${sourceId} »`);
        }
      }
      rates.push({ ...entry, category: file.category });
    }
  }

  const seenIds = new Set<string>();
  for (const { id } of rates) {
    if (seenIds.has(id)) problems.push(`id en double : « ${id} »`);
    seenIds.add(id);
  }

  if (problems.length > 0) throw new DataValidationError(problems);
  return { rates, sources, categories, filters, rules };
}
