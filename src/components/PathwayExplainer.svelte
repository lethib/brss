<script lang="ts">
  import * as Card from '$lib/components/ui/card';
  import type { Rules } from '$lib/data/schema';
  import type { SourceIndex } from '$lib/data/sources';
  import { formatEuro, formatPercent } from '$lib/format';
  import type { SimulationResult } from '$lib/simulator';
  import { cn } from '$lib/utils';
  import SourceList from './SourceList.svelte';

  interface Props {
    inPathway: SimulationResult;
    outOfPathway: SimulationResult;
    rules: Rules;
    sources: SourceIndex;
  }

  let { inPathway, outOfPathway, rules, sources }: Props = $props();

  const price = $derived(inPathway.pricing!.price);
  const comparison = $derived([
    { label: 'Dans le parcours', amount: inPathway.reimbursed, highlighted: false },
    { label: 'Hors parcours', amount: outOfPathway.reimbursed, highlighted: true },
  ]);

  const rate = $derived(inPathway.pricing!.rate);

  const outOfPathwayCases = [
    "vous n'avez pas déclaré de médecin traitant, quel que soit le médecin consulté, même en accès direct ;",
    'vous voyez un autre généraliste que le vôtre sans raison admise ;',
    'vous voyez un spécialiste sans y avoir été envoyé par votre médecin traitant, hors accès direct.',
  ];

  const inPathwayExceptions = [
    'votre médecin traitant est absent et vous voyez son remplaçant ou un médecin du même cabinet ;',
    'vous êtes loin de chez vous (vacances, déplacement) ;',
    "c'est une urgence, reconnue par le médecin (situation imprévue et grave) ;",
    'vous avez moins de 16 ans, même sans médecin traitant déclaré ;',
    'vous avez une affection de longue durée (ALD) et voyez un spécialiste prévu par votre protocole de soins ;',
    'vous êtes suivi pour une maladie chronique, ou pour une série de soins convenue avec votre médecin traitant.',
  ];

  const caseGroups = [
    { title: 'Vous êtes hors parcours si…', items: outOfPathwayCases },
    { title: 'Vous restez dans le parcours si…', items: inPathwayExceptions },
  ];
</script>

<h2 class="mt-12 mb-4 text-2xl md:text-3xl">Dans le parcours ou hors parcours ?</h2>
<p class="max-w-[62ch] text-[1.0625rem]">
  Le médecin traitant est le point d'entrée. Vous le voyez en premier ; s'il le faut, il vous envoie
  vers un spécialiste, qui devient votre « médecin correspondant ». Si vous sortez de ce circuit,
  vous êtes <b>hors parcours de soins</b> et la Sécu rembourse beaucoup moins.
</p>

<figure class="mt-5 max-w-3xl rounded-xl bg-ice p-5">
  <figcaption class="mb-3 font-semibold">
    Consultation à {formatEuro(price)} chez le généraliste, ce que rembourse la Sécu
  </figcaption>
  <dl class="grid gap-2.5">
    {#each comparison as row (row.label)}
      <div
        class="grid grid-cols-[7.5rem_1fr] items-center gap-3 text-[0.9375rem] sm:grid-cols-[9rem_1fr]"
      >
        <dt>{row.label}</dt>
        <dd class="h-10 rounded-lg bg-paper">
          <div
            class={cn(
              'flex h-full items-center rounded-lg pl-2.5 font-semibold whitespace-nowrap',
              row.highlighted ? 'bg-pink text-white' : 'bg-ink text-paper',
            )}
            style:width={`${(row.amount / price) * 100}%`}
          >
            {formatEuro(row.amount)}
          </div>
        </dd>
      </div>
    {/each}
  </dl>
  <p class="mt-3 text-sm text-muted-foreground">
    Hors parcours : {formatPercent(rate)} de la base, moins {formatEuro(
      rules.out_of_pathway_penalty,
    )}, moins
    {formatEuro(rules.flat_contribution)}. La mutuelle ne couvre en général pas cette pénalité.
  </p>
</figure>

<div class="mt-6 grid gap-4 md:grid-cols-2">
  {#each caseGroups as group (group.title)}
    <Card.Root class="gap-2 border-0 shadow-none ring-0" size="sm">
      <Card.Header>
        <Card.Title class="font-display text-xl">{group.title}</Card.Title>
      </Card.Header>
      <Card.Content>
        <ul class="list-disc space-y-1.5 pl-5 text-[0.9375rem]">
          {#each group.items as item (item)}
            <li>{item}</li>
          {/each}
        </ul>
      </Card.Content>
    </Card.Root>
  {/each}
</div>

<SourceList
  prefix="Sources : "
  ids={['ameli-care-pathway', 'sante-fr-mon-soutien-psy', 'sante-fr-physio-direct-access']}
  {sources}
  class="mt-4 text-muted-foreground"
/>
