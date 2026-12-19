<script lang="ts">
  import { Input } from '$lib/components/ui/input';
  import * as ToggleGroup from '$lib/components/ui/toggle-group';
  import type { Filter } from '$lib/data/schema';
  import { ratesTable } from '$lib/rates-table.svelte';

  let { filters }: { filters: readonly Filter[] } = $props();
</script>

<div class="sticky top-0 z-10 border-b bg-background px-4 py-3 sm:px-[5vw]">
  <div class="mx-auto flex max-w-7xl flex-col gap-2.5 md:flex-row md:items-start">
    <Input
      type="search"
      bind:value={ratesTable.query}
      placeholder="Chercher un soin : kiné, couronne, pédiatre…"
      aria-label="Chercher un soin"
      class="h-11 border-2 bg-paper text-base md:max-w-90"
    />
    <ToggleGroup.Root
      type="single"
      bind:value={
        () => String(ratesTable.filterIndex),
        (selected) => {
          if (selected) ratesTable.filterIndex = Number(selected);
        }
      }
      spacing={1.5}
      aria-label="Catégories"
      class="-mx-4 w-auto snap-x overflow-x-auto px-4 pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
    >
      {#each filters as filter, index (filter.name)}
        <ToggleGroup.Item
          value={String(index)}
          class="h-11 shrink-0 cursor-pointer snap-start rounded-full border-2 px-3.5 text-sm hover:border-ink data-[state=on]:border-ink data-[state=on]:bg-ink data-[state=on]:text-paper"
        >
          {filter.name}
        </ToggleGroup.Item>
      {/each}
    </ToggleGroup.Root>
  </div>
</div>
