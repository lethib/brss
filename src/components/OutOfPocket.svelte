<script lang="ts">
  import type { Rules } from '$lib/data/schema';
  import type { SourceIndex } from '$lib/data/sources';
  import { formatEuro } from '$lib/format';
  import InfoCard from './InfoCard.svelte';
  import Section from './Section.svelte';

  let { rules, sources }: { rules: Rules; sources: SourceIndex } = $props();

  const annualCapTotal = $derived(
    rules.annual_cap_flat_contributions + rules.annual_cap_deductibles,
  );
</script>

<Section title="Ce qui reste toujours à votre charge" class="pt-0 md:pt-0">
  <div class="grid gap-4 md:grid-cols-3">
    <InfoCard
      title="Participation forfaitaire"
      figure={formatEuro(rules.flat_contribution)}
      sourceIds={['ameli-flat-contribution']}
      {sources}
    >
      <p>
        Par consultation ou acte de médecin, examen de radiologie ou acte de biologie. Au plus
        {formatEuro(rules.flat_contribution_daily_max)} par jour chez le même professionnel.
      </p>
      <p>Pas pour les dentistes, sages-femmes, paramédicaux ni l'hospitalisation complète.</p>
    </InfoCard>

    <InfoCard
      title="Franchise médicale"
      figure={formatEuro(rules.deductible_per_box)}
      sourceIds={['ameli-deductible']}
      {sources}
    >
      <p>
        Par boîte de médicament, {formatEuro(rules.deductible_per_paramedical_act)} par acte paramédical
        (au plus {formatEuro(rules.deductible_paramedical_daily_max)} par jour),
        {formatEuro(rules.deductible_per_transport)} par transport (au plus
        {formatEuro(rules.deductible_transport_daily_max)} par jour).
      </p>
      <p>Pas sur la biologie ni les soins à l'hôpital.</p>
    </InfoCard>

    <InfoCard
      title="Plafonds annuels"
      figure={`${formatEuro(rules.annual_cap_flat_contributions)} + ${formatEuro(rules.annual_cap_deductibles)}`}
      sourceIds={['service-public-annual-caps']}
      {sources}
    >
      <p>
        {formatEuro(rules.annual_cap_flat_contributions)} par an pour les participations forfaitaires
        et {formatEuro(rules.annual_cap_deductibles)} pour les franchises, soit
        {formatEuro(annualCapTotal)} au maximum, depuis le 1er octobre 2026 (avant :
        {formatEuro(rules.previous_annual_cap)} + {formatEuro(rules.previous_annual_cap)}).
      </p>
      <p>Exonérés : moins de 18 ans, C2S, AME, grossesse à partir du 6e mois.</p>
    </InfoCard>
  </div>
</Section>
