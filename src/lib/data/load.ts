import categories from '../../data/categories.yaml?raw';
import rules from '../../data/rules.yaml?raw';
import sources from '../../data/sources.yaml?raw';
import { buildSiteData } from './build';

const rateFilesByPath = import.meta.glob<string>('../../data/rates/*.yaml', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const fileName = (path: string) => path.slice(path.lastIndexOf('/') + 1);

export const siteData = buildSiteData({
  sources,
  rules,
  categories,
  rateFiles: Object.fromEntries(
    Object.entries(rateFilesByPath).map(([path, content]) => [fileName(path), content]),
  ),
});
