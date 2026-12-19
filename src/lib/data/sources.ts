import type { Source } from './schema';

export type SourceIndex = Readonly<Record<string, Source>>;

export function resolveSources(index: SourceIndex, ids: readonly string[]): Source[] {
  return ids.map((id) => {
    const source = index[id];
    if (!source) throw new Error(`Source inconnue : « ${id} »`);
    return source;
  });
}
