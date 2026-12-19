<script lang="ts" module>
  export const CUT_2027_ID = 'baisse-2027';
</script>

<script lang="ts">
  import * as Alert from '$lib/components/ui/alert';
  import type { SourceIndex } from '$lib/data/sources';
  import { cn } from '$lib/utils';
  import SourceList from './SourceList.svelte';

  let { sources, class: className }: { sources: SourceIndex; class?: string } = $props();
</script>

<Alert.Root
  id={CUT_2027_ID}
  class={cn('max-w-[80ch] rounded-l-none border-0 border-l-4 border-l-pink bg-paper', className)}
>
  <Alert.Title class="font-semibold">Attention au 1er janvier 2027</Alert.Title>
  <Alert.Description class="text-[0.9375rem] text-foreground">
    <p>
      Des décrets du 21 août 2026 permettent de baisser le taux de la Sécu pour le dentaire,
      l'optique, l'audition, les transports et les médicaments à service médical rendu modéré ou
      faible. Les nouveaux taux exacts n'étaient pas encore publiés au 18 décembre 2026. Les lignes
      concernées portent la mention
      <span class="font-semibold text-pink-text">baisse prévue en 2027</span>.
    </p>
    <SourceList
      prefix="Sources : "
      ids={['caducee-2027-cuts', 'assemblee-question-18237']}
      {sources}
      class="mt-1"
    />
  </Alert.Description>
</Alert.Root>
