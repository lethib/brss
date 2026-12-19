<script lang="ts">
  import * as Table from '$lib/components/ui/table';
  import type { RateEntry } from '$lib/data/schema';
  import type { SourceIndex } from '$lib/data/sources';
  import { formatAmount, formatRate } from '$lib/format';
  import { href, PAGES } from '$lib/routes';
  import { cn } from '$lib/utils';
  import SourceList from '../SourceList.svelte';
  import { COLUMN_COUNT } from './columns';

  let { rate, sources }: { rate: RateEntry; sources: SourceIndex } = $props();

  const showsReviewNotes = import.meta.env.DEV;

  let isOpen = $state(false);
  const detailsId = $derived(`detail-${rate.id}`);

  const cellClass = 'block p-0 align-top whitespace-normal md:table-cell md:px-2 md:py-3';
  const noteClass = 'mt-1 block text-sm text-muted-foreground';
</script>

<Table.Row
  class={cn(
    'grid grid-cols-[1fr_auto] gap-x-4 border-t border-b-0 py-2 hover:bg-transparent md:table-row md:py-0 md:hover:bg-muted/50',
    isOpen && 'bg-ice/60 hover:bg-ice/60 md:hover:bg-ice/60',
  )}
>
  <Table.Cell class="{cellClass} md:w-[46%]">
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls={detailsId}
      onclick={() => (isOpen = !isOpen)}
      class="group flex min-h-11 w-full cursor-pointer items-start gap-2 py-2.5 text-left text-base font-medium md:min-h-0 md:py-0 md:text-[0.9375rem]"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        class={cn(
          'mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:text-foreground motion-reduce:transition-none',
          isOpen && 'rotate-90',
        )}
      >
        <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="2" />
      </svg>
      <span class="group-hover:underline">{rate.label}</span>
    </button>

    <div class="pl-6">
      {#if rate.note}<span class={noteClass}>{rate.note}</span>{/if}
      {#if rate.care_pathway}
        <a href={href(PAGES.pathway.path)} class="{noteClass} underline">
          Voir le parcours de soins
        </a>
      {/if}
      <span class="{noteClass} md:hidden">
        Base {formatAmount(rate.base)}, taux {formatRate(rate.rate)}
      </span>
      {#if rate.cut_2027}
        <span class="mt-1 block text-sm text-pink-text">Baisse prévue en 2027</span>
      {/if}
      {#if showsReviewNotes && rate.to_verify}
        <span class="mt-1 block text-sm font-medium text-pink-text">
          À vérifier : {rate.to_verify}
        </span>
      {/if}
    </div>
  </Table.Cell>

  <Table.Cell class="{cellClass} pt-2.5 text-right tabular-nums md:w-[20%] md:text-left">
    <strong class="block font-display text-xl leading-tight font-medium md:text-[1.375rem]">
      {rate.reimbursed === undefined ? '—' : formatAmount(rate.reimbursed)}
    </strong>
    {#if rate.reimbursed !== undefined}
      <span class="block text-sm text-muted-foreground md:hidden">remboursé</span>
    {/if}
  </Table.Cell>

  <Table.Cell class="hidden align-top tabular-nums md:table-cell md:w-[18%] md:px-2 md:py-3">
    {formatAmount(rate.base)}
  </Table.Cell>

  <Table.Cell class="hidden align-top whitespace-normal md:table-cell md:px-2 md:py-3">
    {formatRate(rate.rate)}
  </Table.Cell>
</Table.Row>

<Table.Row
  id={detailsId}
  hidden={!isOpen}
  class="block border-0 bg-ice/60 hover:bg-ice/60 md:table-row"
>
  <Table.Cell
    colspan={COLUMN_COUNT}
    class="block px-0 pt-0 pb-4 whitespace-normal md:table-cell md:px-2 md:pl-8"
  >
    <dl class="grid gap-x-8 gap-y-3 pl-6 text-sm sm:grid-cols-2 md:pl-0 lg:grid-cols-4">
      {#if rate.code}
        <div>
          <dt class="text-muted-foreground">Code de l'acte</dt>
          <dd>{rate.code}</dd>
        </div>
      {/if}
      {#if rate.base_sector2 !== undefined}
        <div>
          <dt class="text-muted-foreground">Base si le médecin est en secteur 2 sans OPTAM</dt>
          <dd class="tabular-nums">{formatAmount(rate.base_sector2)}</dd>
        </div>
      {/if}
      {#if rate.since}
        <div>
          <dt class="text-muted-foreground">En vigueur depuis</dt>
          <dd>{rate.since}</dd>
        </div>
      {/if}
      {#if rate.computed}
        <div>
          <dt class="text-muted-foreground">Montant remboursé</dt>
          <dd>Calculé (base × taux) : ameli ne l'indique pas.</dd>
        </div>
      {/if}
      <div>
        <dt class="text-muted-foreground">
          {rate.sources.length > 1 ? 'Sources officielles' : 'Source officielle'}
        </dt>
        <dd><SourceList ids={rate.sources} {sources} stacked class="text-sm" /></dd>
      </div>
    </dl>
  </Table.Cell>
</Table.Row>
