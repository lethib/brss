<script lang="ts">
  import { ratesHref } from '$lib/routes';
  import StatusDot from './StatusDot.svelte';
  import type { Tone } from './tone';

  interface GuideItem {
    label: string;
    detail?: string;
    tableQuery?: string;
  }

  interface GuideColumn {
    title: string;
    subtitle: string;
    tone: Tone;
    items: GuideItem[];
  }

  const columns: GuideColumn[] = [
    {
      title: "D'abord le médecin traitant",
      subtitle: 'Sinon : hors parcours, très mal remboursé.',
      tone: 'pink',
      items: [
        { label: 'Un autre généraliste que le vôtre', tableQuery: 'généraliste' },
        {
          label: 'Spécialistes : cardiologue, dermatologue, ORL, rhumatologue…',
          tableQuery: 'spécialiste',
        },
        { label: 'Psychiatre, à partir de 26 ans', tableQuery: 'psychiatre' },
        {
          label: "Ophtalmologue ou gynécologue, pour un autre motif que ceux de l'accès direct",
          tableQuery: 'ophtalmo',
        },
      ],
    },
    {
      title: 'Directement, pour certains motifs',
      subtitle: "Seulement pour ces motifs, et à condition d'avoir déclaré un médecin traitant.",
      tone: 'amber',
      items: [
        {
          label: 'Gynécologue',
          detail: 'contrôle et dépistage, contraception, suivi de grossesse, IVG médicamenteuse',
          tableQuery: 'gynéco',
        },
        {
          label: 'Ophtalmologue',
          detail: 'lunettes et lentilles, dépistage et suivi du glaucome',
          tableQuery: 'ophtalmo',
        },
        { label: 'Psychiatre', detail: 'de 16 à 25 ans', tableQuery: 'psychiatre' },
        { label: 'Stomatologue', detail: 'soins de la bouche et des dents' },
      ],
    },
    {
      title: 'Directement, sans condition',
      subtitle: 'Pas besoin du médecin traitant, et pas de pénalité.',
      tone: 'ink',
      items: [
        { label: 'Votre médecin traitant', tableQuery: 'avec médecin traitant' },
        { label: 'Dentiste', tableQuery: 'dentiste' },
        { label: 'Sage-femme', tableQuery: 'sage-femme' },
        {
          label: 'Psychologue Mon soutien psy',
          detail: 'sans ordonnance depuis juin 2024',
          tableQuery: 'psychologue',
        },
        { label: 'Tout médecin, pour un enfant de moins de 16 ans', tableQuery: 'enfant' },
        { label: 'Urgence, ou médecin vu loin de chez soi' },
      ],
    },
    {
      title: 'Sur ordonnance',
      subtitle: 'Pas de parcours, mais une prescription pour être remboursé.',
      tone: 'ocean',
      items: [
        { label: 'Infirmier', tableQuery: 'infirmier' },
        {
          label: 'Kiné',
          detail:
            'accès direct possible dans certains hôpitaux et réseaux de soins, 8 séances au plus',
          tableQuery: 'kiné',
        },
        { label: 'Orthophoniste, orthoptiste, podologue', tableQuery: 'paramédicaux' },
        { label: 'Lunettes et lentilles', tableQuery: 'optique' },
        { label: 'Aides auditives', tableQuery: 'audition' },
        { label: 'Médicaments et analyses', tableQuery: 'médicaments' },
        { label: 'Transport sanitaire', tableQuery: 'transport' },
      ],
    },
  ];

  const itemClass = 'mb-1.5 min-h-11 w-full px-3 py-2.5 text-left text-[0.9375rem] font-medium';
</script>

<h1 class="mb-4 max-w-[30ch] text-3xl md:text-4xl">
  Avant de prendre rendez-vous : faut-il passer par son médecin traitant ?
</h1>
<p class="mb-5 max-w-[70ch]">
  Être dans le <b>parcours de soins</b>, c'est consulter d'abord votre médecin traitant, qui vous
  oriente si besoin. Selon le professionnel, ce passage est obligatoire ou non pour être bien
  remboursé. Les cases avec une flèche mènent aux tarifs.
</p>

<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
  {#each columns as column (column.title)}
    <div class="rounded-xl bg-ice p-4">
      <h2 class="flex items-center gap-2.5 text-lg">
        <StatusDot tone={column.tone} />
        {column.title}
      </h2>
      <p class="mt-1.5 mb-3 text-sm text-muted-foreground">{column.subtitle}</p>

      {#each column.items as item (item.label)}
        {#snippet content()}
          <span>
            {item.label}
            {#if item.detail}
              <span class="block text-sm font-normal text-muted-foreground">
                {item.detail}
              </span>
            {/if}
          </span>
        {/snippet}

        {#if item.tableQuery}
          <a
            href={ratesHref(item.tableQuery)}
            class="{itemClass} group flex items-start justify-between gap-3 rounded-lg bg-paper hover:outline-2 hover:outline-ink"
          >
            {@render content()}
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              class="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-foreground"
            >
              <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="2" />
            </svg>
          </a>
        {:else}
          <p class="{itemClass} block">{@render content()}</p>
        {/if}
      {/each}
    </div>
  {/each}
</div>
