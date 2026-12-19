<script lang="ts">
  import type { Snippet } from 'svelte';
  import { cn } from '$lib/utils';

  interface Props {
    as?: 'section' | 'header' | 'footer' | 'main';
    id?: string;
    title?: string;
    tinted?: boolean;
    class?: string;
    children: Snippet;
  }

  let { as = 'section', id, title, tinted = false, class: className, children }: Props = $props();
</script>

<svelte:element
  this={as}
  {id}
  class={cn('px-4 py-8 sm:px-[5vw] md:py-14', tinted && 'bg-ice', className)}
>
  <div class="mx-auto max-w-7xl">
    {#if title}
      <h2 class="mb-4 text-2xl md:text-3xl">{title}</h2>
    {/if}
    {@render children()}
  </div>
</svelte:element>
