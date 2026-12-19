<script lang="ts">
  import type { SourceIndex } from '$lib/data/sources';
  import InfoCard from './InfoCard.svelte';
  import Section from './Section.svelte';

  let { sources }: { sources: SourceIndex } = $props();
</script>

<Section title="Quand la Sécu rembourse à 100 %" class="pt-0 md:pt-0">
  <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
    <InfoCard
      title="Affection de longue durée (ALD)"
      sourceIds={['ameli-ald', 'pharmacists-order-ald']}
      {sources}
    >
      <p>
        100 % de la base pour les soins liés à l'ALD et inscrits au protocole de soins.
        Participation, franchises et forfait journalier restent dus. Depuis le 1er octobre 2026, les
        médicaments à service médical rendu (SMR) faible sont de nouveau remboursés à 15 % même en
        ALD.
      </p>
    </InfoCard>

    <InfoCard title="Grossesse" sourceIds={['ameli-pregnancy']} {sources}>
      <p>
        Examens obligatoires à 100 % dès le début. Du 1er jour du 6e mois jusqu'à 12 jours après
        l'accouchement : tous les soins remboursables à 100 %, sans participation ni franchise.
      </p>
    </InfoCard>

    <InfoCard title="Complémentaire santé solidaire (C2S)" sourceIds={['ameli-c2s']} {sources}>
      <p>
        Prend en charge la part complémentaire, sans participation, franchise ni dépassement
        d'honoraires (sauf exigences particulières). Pas de forfait journalier ni de forfait 32 €.
      </p>
    </InfoCard>

    <InfoCard title="Aide médicale de l'État (AME)" sourceIds={['ameli-ame']} {sources}>
      <p>
        100 % de la base avec tiers payant. Pas de participation, franchise, forfait journalier ni
        forfait urgences.
      </p>
    </InfoCard>
  </div>
</Section>
