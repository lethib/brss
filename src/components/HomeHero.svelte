<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import { formatEuro, formatPercent } from '$lib/format';
  import { href, NAV_PAGES, PAGES } from '$lib/routes';
  import type { SimulationResult } from '$lib/simulator';
  import PriceBreakdown from './price/PriceBreakdown.svelte';
  import Section from './Section.svelte';

  interface Props {
    example: SimulationResult;
    outOfPathwayExample: SimulationResult;
  }

  let { example, outOfPathwayExample }: Props = $props();

  const pricing = $derived(example.pricing!);
</script>

<Section as="header" tinted>
  <div class="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
    <div>
      <h1 class="max-w-[18ch] text-4xl md:text-5xl">
        Tu ne comprends rien à la Sécu ?
        <span class="block text-pink-text">Normal. C'est pas toi, c'est elle.</span>
      </h1>
      <p class="mt-5 max-w-[62ch] text-[1.0625rem]">
        On te dit « remboursé à {formatPercent(pricing.rate)} ». Ton généraliste te facture
        {formatEuro(pricing.price)}, la Sécu t'en rend <b>{formatEuro(example.reimbursed)}</b>. Sans
        médecin traitant déclaré : <b>{formatEuro(outOfPathwayExample.reimbursed)}</b>.
      </p>
      <p class="mt-3 max-w-[62ch] text-[1.0625rem]">
        Le piège : la Sécu ne rembourse pas ce que tu paies, mais un pourcentage d'un tarif qu'elle
        fixe elle-même, la <b>base de remboursement</b>, puis elle retire ses forfaits. Ici, tu as
        enfin les vrais montants, soin par soin, avec leur source officielle.
      </p>
      <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button href={href(PAGES.simulator.path)} class="h-12 px-5 text-base font-semibold">
          Calcule ce qu'on te rembourse vraiment
        </Button>
        <a
          href={href(PAGES.rates.path)}
          class="flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          Fouiller dans les tarifs
        </a>
      </div>
    </div>

    <figure class="rounded-xl bg-paper p-5">
      <figcaption class="mb-3 font-display text-lg font-medium">
        Exemple : consultation à {formatEuro(pricing.price)} chez ton médecin traitant
      </figcaption>
      <PriceBreakdown price={pricing.price} shares={pricing.shares} amountsInBar />
      <p class="mt-3 text-sm text-muted-foreground">
        Et si le médecin facture plus que la base (dépassement d'honoraires, secteur 2) ? La Sécu ne
        rembourse pas un centime de ce supplément.
      </p>
    </figure>
  </div>
</Section>

<Section>
  <h2 class="mb-2 text-2xl md:text-3xl">Les questions que tout le monde se pose</h2>
  <ul class="grid md:grid-cols-2 md:gap-x-10">
    {#each NAV_PAGES as page (page.path)}
      <li class="border-b">
        <a href={href(page.path)} class="group block py-5">
          <span
            class="block font-display text-xl font-medium underline-offset-4 group-hover:underline"
          >
            {page.question}
          </span>
          <span class="mt-1.5 block max-w-[52ch] text-[0.9375rem] text-muted-foreground">
            {page.summary}
          </span>
        </a>
      </li>
    {/each}
  </ul>

  <p class="mt-8 max-w-[80ch] border-l-4 border-l-pink pl-4 text-[0.9375rem]">
    <b>1er janvier 2027 : la Sécu va rembourser moins.</b> Baisse prévue des taux pour le dentaire,
    l'optique, l'audition, les transports et certains médicaments.
    <a href={href(PAGES.rates.path)} class="font-semibold underline underline-offset-2">
      Voir les tarifs concernés
    </a>
  </p>
</Section>
