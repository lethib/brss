<script lang="ts">
  import { formatEuro } from '$lib/format';
  import { fly } from 'svelte/transition';

  interface Props {
    label: string;
    amount: number;
    onOpen: () => void;
  }

  let { label, amount, onOpen }: Props = $props();
</script>

<div
  transition:fly={{ y: 80, duration: 200 }}
  class="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
>
  <button
    type="button"
    onclick={onOpen}
    class="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-lg bg-ink px-4 text-paper"
  >
    <span>{label} : <b class="font-semibold">{formatEuro(amount)}</b></span>
    <span class="text-sm underline underline-offset-2">Voir le détail</span>
  </button>
</div>
