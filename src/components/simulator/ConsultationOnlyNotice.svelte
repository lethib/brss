<script lang="ts">
  import type { Snippet } from 'svelte';
  import { cn } from '$lib/utils';

  let { class: className, children }: { class?: string; children: Snippet } = $props();
</script>

<div
  class={cn(
    'rounded-r-lg border-l-4 border-amber bg-amber-soft px-3.5 py-2.5 text-[0.9375rem]',
    className,
  )}
>
  {@render children()}
</div>
