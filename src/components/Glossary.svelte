<script lang="ts" module>
  export const GLOSSARY_ID = 'lexique';
</script>

<script lang="ts">
  import type { Rules } from '$lib/data/schema';
  import { formatEuro } from '$lib/format';
  import { href, PAGES } from '$lib/routes';

  let { rules }: { rules: Rules } = $props();

  const terms = $derived([
    {
      term: 'Base de remboursement (BRSS)',
      definition:
        "Tarif fixé par l'Assurance Maladie pour chaque soin. La Sécu calcule son remboursement sur cette base, pas sur le prix que vous payez.",
    },
    {
      term: 'Taux',
      definition:
        'Pourcentage de la base que rembourse la Sécu : 70 % pour une consultation de médecin, 60 % chez le dentiste ou le kiné, par exemple.',
    },
    {
      term: 'Ticket modérateur',
      definition:
        'Part de la base que la Sécu ne rembourse pas. Votre mutuelle la prend souvent en charge.',
    },
    {
      term: 'Participation forfaitaire',
      definition: `${formatEuro(rules.flat_contribution)} retenus sur chaque consultation ou acte de médecin, jamais remboursés, ni par la Sécu ni par la mutuelle.`,
    },
    {
      term: 'Franchise médicale',
      definition:
        'Somme retenue sur chaque boîte de médicament, acte paramédical ou transport, jamais remboursée.',
    },
    {
      term: 'Secteur 1',
      definition: 'Médecin qui applique les tarifs de la Sécu, sans dépassement.',
    },
    {
      term: "Secteur 2 et dépassement d'honoraires",
      definition:
        "Un médecin de secteur 2 fixe ses prix. La partie au-dessus de la base, le dépassement d'honoraires, n'est jamais remboursée par la Sécu.",
    },
    {
      term: 'OPTAM',
      definition:
        "Engagement d'un médecin de secteur 2 à limiter ses dépassements. Vous êtes alors remboursé sur la même base qu'en secteur 1.",
    },
    {
      term: 'Affection de longue durée (ALD)',
      definition:
        'Maladie longue et coûteuse (diabète, cancer…) : les soins liés à cette maladie sont remboursés à 100 % de la base.',
    },
    {
      term: "Code de l'acte",
      definition:
        'Code que le professionnel inscrit sur la feuille de soins, utile pour retrouver un tarif sur ameli.',
    },
  ]);
</script>

<h2 id={GLOSSARY_ID} class="mb-4 text-2xl md:text-3xl">Lexique</h2>
<dl class="grid max-w-5xl gap-x-10 gap-y-4 md:grid-cols-2">
  {#each terms as { term, definition } (term)}
    <div>
      <dt class="font-semibold">{term}</dt>
      <dd class="mt-0.5 text-[0.9375rem]">{definition}</dd>
    </div>
  {/each}
  <div>
    <dt class="font-semibold">Parcours de soins</dt>
    <dd class="mt-0.5 text-[0.9375rem]">
      Passer d'abord par votre médecin traitant, qui vous oriente si besoin. Hors parcours, la Sécu
      rembourse beaucoup moins.
      <a href={href(PAGES.pathway.path)} class="underline">Tout savoir sur le parcours de soins</a>
    </dd>
  </div>
</dl>
