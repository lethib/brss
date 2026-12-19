<script lang="ts">
  import { formatIsoDate } from '$lib/format';
  import Section from './Section.svelte';

  let { surveyDate }: { surveyDate: string } = $props();
</script>

<Section as="footer" tinted class="text-sm text-muted-foreground">
  <p class="max-w-[80ch]">
    <b>Site non officiel</b>, fait pour rendre l'information lisible. Chiffres relevés le
    {formatIsoDate(surveyDate)} sur ameli.fr, la nomenclature NGAP, la liste LPP de l'Assurance Maladie
    et service-public.gouv.fr. Régime général, France métropolitaine : l'Alsace-Moselle, l'outre-mer et
    certains régimes ont d'autres taux. En cas de doute, la page ameli liée sur chaque ligne fait foi.
  </p>
</Section>
