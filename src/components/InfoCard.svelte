<script lang="ts">
  import type { Snippet } from 'svelte';
  import * as Card from '$lib/components/ui/card';
  import type { SourceIndex } from '$lib/data/sources';
  import SourceList from './SourceList.svelte';

  interface Props {
    title: string;
    figure?: string;
    sourceIds: readonly string[];
    sources: SourceIndex;
    children: Snippet;
  }

  let { title, figure, sourceIds, sources, children }: Props = $props();
</script>

<Card.Root class="gap-2 border-0 shadow-none ring-0" size="sm">
  <Card.Header>
    <Card.Title class="font-display text-xl">{title}</Card.Title>
  </Card.Header>
  <Card.Content class="gap-1.5 text-[0.9375rem]">
    {#if figure}
      <p class="my-1 font-display text-4xl leading-none">{figure}</p>
    {/if}
    {@render children()}
    <SourceList ids={sourceIds} {sources} />
  </Card.Content>
</Card.Root>
