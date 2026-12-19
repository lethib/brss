<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import { formatEuro } from '$lib/format';
  import { href, NAV_PAGES, PAGES } from '$lib/routes';
  import type { SimulationResult } from '$lib/simulator';
  import PriceBreakdown from './price/PriceBreakdown.svelte';
  import Section from './Section.svelte';

  interface Props {
    example: SimulationResult;
  }

  let { example }: Props = $props();

  const pricing = $derived(example.pricing!);
</script>

<Section as="header" tinted>
  <div class="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
    <div>
      <h1 class="max-w-[18ch] text-4xl md:text-5xl">Combien rembourse la Sécu, soin par soin</h1>
      <p class="mt-4 max-w-[62ch] text-[1.0625rem]">
        La Sécu ne rembourse pas le prix que vous payez, mais un pourcentage d'un tarif qu'elle fixe
        : la <b>base de remboursement</b>. Ce site vous donne ce montant pour les soins courants,
        avec sa source officielle.
      </p>
      <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button href={href(PAGES.simulator.path)} class="h-12 px-5 text-base font-semibold">
          Calculer mon remboursement
        </Button>
        <a
          href={href(PAGES.rates.path)}
          class="flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          Chercher un soin dans les tarifs
        </a>
      </div>
    </div>

    <figure class="rounded-xl bg-paper p-5">
      <figcaption class="mb-3 font-display text-lg font-medium">
        Exemple : consultation à {formatEuro(pricing.price)} chez votre médecin traitant
      </figcaption>
      <PriceBreakdown price={pricing.price} shares={pricing.shares} amountsInBar />
      <p class="mt-3 text-sm text-muted-foreground">
        Si le médecin facture plus que la base (dépassement d'honoraires, secteur 2), la Sécu ne
        rembourse rien sur ce supplément.
      </p>
    </figure>
  </div>
</Section>

<Section>
  <h2 class="mb-2 text-2xl md:text-3xl">Vos questions</h2>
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
    <b>1er janvier 2027 :</b> baisse prévue des taux pour le dentaire, l'optique, l'audition, les
    transports et certains médicaments.
    <a href={href(PAGES.rates.path)} class="font-semibold underline underline-offset-2">
      Voir les tarifs concernés
    </a>
  </p>
</Section>
