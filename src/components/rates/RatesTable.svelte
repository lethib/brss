<script lang="ts">
  import * as Table from '$lib/components/ui/table';
  import type { Category, Filter, RateEntry } from '$lib/data/schema';
  import type { SourceIndex } from '$lib/data/sources';
  import { formatEuro } from '$lib/format';
  import { CUT_2027_ID } from '../Cut2027Notice.svelte';
  import { buildSearchIndex, groupMatchingRates, ratesTable } from '$lib/rates-table.svelte';
  import { onMount } from 'svelte';
  import { COLUMN_COUNT, COLUMNS } from './columns';
  import RateRow from './RateRow.svelte';
  import RatesToolbar from './RatesToolbar.svelte';

  interface Props {
    rates: RateEntry[];
    categories: Category[];
    filters: Filter[];
    sources: SourceIndex;
    flatContribution: number;
  }

  let { rates, categories, filters, sources, flatContribution }: Props = $props();

  const searchIndex = $derived(buildSearchIndex(rates, categories));
  const groups = $derived(
    groupMatchingRates(searchIndex, categories, filters[ratesTable.filterIndex], ratesTable.query),
  );

  let isRestored = $state(false);

  onMount(() => {
    ratesTable.readFromUrl(location.search, filters);
    isRestored = true;
  });

  $effect(() => {
    if (!isRestored) return;
    const url = new URL(location.href);
    url.search = ratesTable.toSearchParams(filters).toString();
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  });

  const spanAllColumns = 'block md:table-cell';
</script>

<div>
  <RatesToolbar {filters} />

  <div class="px-4 pt-2 pb-8 sm:px-[5vw] md:pb-14">
    <div class="mx-auto max-w-7xl">
      <Table.Root class="block text-[0.9375rem] md:table">
        <Table.Header class="hidden md:table-header-group">
          <Table.Row class="border-b-2 border-ink hover:bg-transparent">
            {#each Object.values(COLUMNS) as column (column)}
              <Table.Head
                class="h-auto px-2 py-2.5 align-bottom text-sm font-semibold whitespace-normal text-muted-foreground"
              >
                {column}
              </Table.Head>
            {/each}
          </Table.Row>
        </Table.Header>

        <Table.Body class="block md:table-row-group">
          {#each groups as group (group.category.id)}
            <Table.Row class="block border-b-2 border-ink hover:bg-transparent md:table-row">
              <Table.Head
                colspan={COLUMN_COUNT}
                scope="colgroup"
                class="{spanAllColumns} h-auto px-0 pt-8 pb-2.5 font-display text-[1.375rem] font-medium whitespace-normal md:px-2"
              >
                {group.category.name}
                {#if group.category.note}
                  <small class="mt-1 block font-sans text-sm font-normal text-muted-foreground">
                    {group.category.note}
                  </small>
                {/if}
                {#if group.rates.some((rate) => rate.cut_2027)}
                  <small class="mt-1 block font-sans text-sm font-normal text-pink-text">
                    Baisse des taux prévue au 1er janvier 2027 pour les soins marqués.
                    <a href="#{CUT_2027_ID}" class="underline">En savoir plus</a>
                  </small>
                {/if}
              </Table.Head>
            </Table.Row>
            {#each group.rates as rate (rate.id)}
              <RateRow {rate} {sources} />
            {/each}
          {:else}
            <Table.Row class="block hover:bg-transparent md:table-row">
              <Table.Cell
                colspan={COLUMN_COUNT}
                class="{spanAllColumns} px-0 py-8 whitespace-normal text-muted-foreground md:px-2"
              >
                Aucun soin ne correspond à « {ratesTable.query} ».
              </Table.Cell>
            </Table.Row>
          {/each}
        </Table.Body>
      </Table.Root>

      <p class="mt-4 text-sm text-muted-foreground">
        « Remboursé » est le montant indiqué par ameli.fr. Pour les médecins, il tient déjà compte
        de la participation forfaitaire de {formatEuro(flatContribution)} (sauf moins de 18 ans). Quand
        ameli ne l'indique pas, le montant est calculé (base × taux), ce que précise le détail de la ligne.
        La base affichée est celle du secteur 1, qui vaut aussi pour les médecins de secteur 2 adhérant
        à l'OPTAM.
      </p>
    </div>
  </div>
</div>
