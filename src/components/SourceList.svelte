<script lang="ts">
  import { resolveSources, type SourceIndex } from '$lib/data/sources';
  import { cn } from '$lib/utils';

  interface Props {
    ids: readonly string[];
    sources: SourceIndex;
    prefix?: string;
    stacked?: boolean;
    class?: string;
  }

  let { ids, sources, prefix, stacked = false, class: className }: Props = $props();

  const links = $derived(resolveSources(sources, ids));
</script>

<p class={cn('text-sm', className)}>
  {#if prefix}{prefix}{/if}
  {#each links as source, index (source.id)}
    {#if index > 0 && !stacked}<span aria-hidden="true"> · </span>{/if}
    <a
      href={source.url}
      target="_blank"
      rel="noopener"
      class={cn('break-words underline', stacked && 'mb-1 block')}>{source.title}</a
    >
  {/each}
</p>
