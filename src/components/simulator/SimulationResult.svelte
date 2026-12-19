<script lang="ts">
  import { Button } from '$lib/components/ui/button';
  import type { SourceIndex } from '$lib/data/sources';
  import { formatEuro } from '$lib/format';
  import { href, PAGES } from '$lib/routes';
  import { buildStatement, STATUS_LABELS, type SimulationResult } from '$lib/simulator';
  import SourceList from '../SourceList.svelte';
  import StatusDot from '../StatusDot.svelte';
  import ConsultationOnlyNotice from './ConsultationOnlyNotice.svelte';
  import Statement from './Statement.svelte';
  import { STATUS_TONES } from './status-tones';

  interface Props {
    result: SimulationResult;
    sources: SourceIndex;
    tableHref: string;
    priceLabel: string;
    assumptions: string | undefined;
    asksAboutSituation: boolean;
    onEditAssumptions: () => void;
  }

  let {
    result,
    sources,
    tableHref,
    priceLabel,
    assumptions,
    asksAboutSituation,
    onEditAssumptions,
  }: Props = $props();

  const status = $derived(STATUS_LABELS[result.status]);
  const statement = $derived(buildStatement(result));
</script>

<p class="flex items-center gap-2.5 text-[1.0625rem] font-semibold">
  <StatusDot tone={STATUS_TONES[result.status]} />
  {status.title}
</p>
<p class="mt-1 text-[0.9375rem]">{status.description}</p>

{#if statement}
  <Statement {statement} {priceLabel} class="mt-5" />
{:else}
  <p class="mt-5 text-[0.9375rem]">La Sécu vous rembourse</p>
  <p class="mt-1 font-display text-5xl leading-none">{formatEuro(result.reimbursed)}</p>
{/if}

{#if result.inPathwayReimbursed !== undefined}
  <p class="mt-5 rounded-lg bg-paper p-3.5 text-[0.9375rem]">
    <b>Dans le parcours de soins</b>, la Sécu vous rembourserait au moins
    {formatEuro(result.inPathwayReimbursed)} au lieu de {formatEuro(result.reimbursed)}.
    <a href={href(PAGES.pathway.path)} class="underline underline-offset-2">
      Comprendre le parcours de soins
    </a>
  </p>
{/if}

{#if assumptions}
  <div class="mt-5 border-t pt-4 text-[0.9375rem]">
    <p>
      <span class="font-semibold">Hypothèses du calcul :</span>
      {assumptions[0].toLowerCase() + assumptions.slice(1)}.
    </p>
    {#if asksAboutSituation}
      <p class="mt-2 font-semibold">
        Vous avez une affection de longue durée (ALD), ou vous êtes enceinte de 6 mois ou plus ?
      </p>
    {/if}
    <button
      type="button"
      onclick={onEditAssumptions}
      class="mt-1 min-h-11 cursor-pointer font-semibold underline underline-offset-2"
    >
      Modifier les précisions
    </button>
  </div>
{/if}

{#if result.consultationOnly}
  <ConsultationOnlyNotice class="mt-4 text-sm">
    <b>Consultation seule.</b> Si le médecin fait un examen technique (échographie, électrocardiogramme,
    fond d'œil, endoscopie, biopsie…), cet examen est facturé en plus, avec son propre tarif, et n'est
    pas compté ici.
  </ConsultationOnlyNotice>
{/if}

{#if result.notes.length > 0}
  <ul class="mt-4 list-disc space-y-1.5 pl-4.5 text-sm">
    {#each result.notes as note (note)}
      <li>{note}</li>
    {/each}
  </ul>
{/if}

<Button class="mt-5 h-11 px-4 text-[0.9375rem] font-semibold" href={tableHref}>
  Voir les tarifs dans le tableau
</Button>

<SourceList prefix="Sources : " ids={result.sourceIds} {sources} class="mt-3" />
