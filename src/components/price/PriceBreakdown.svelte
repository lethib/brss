<script lang="ts">
  import { formatEuro } from '$lib/format';
  import { SHARE_LABELS, type PriceShare } from '$lib/simulator';
  import { cn } from '$lib/utils';
  import { SHARE_STYLES } from './share-styles';

  interface Props {
    price: number;
    shares: readonly PriceShare[];
    amountsInBar?: boolean;
  }

  let { price, shares, amountsInBar = false }: Props = $props();

  const MIN_LABELLED_SHARE = 0.12;

  const widthOf = (amount: number) => `${(amount / price) * 100}%`;
</script>

<div
  aria-hidden="true"
  class={cn(
    'flex overflow-hidden rounded-lg bg-paper font-semibold',
    amountsInBar ? 'h-14 text-sm' : 'h-10',
  )}
>
  {#each shares as share (share.kind)}
    <div
      class={cn('flex items-center justify-center px-1 text-center', SHARE_STYLES[share.kind])}
      style:width={widthOf(share.amount)}
    >
      {#if amountsInBar && share.amount / price >= MIN_LABELLED_SHARE}
        {formatEuro(share.amount)}
      {/if}
    </div>
  {/each}
</div>

<ul class="mt-3 grid gap-1.5 text-sm">
  {#each shares as share (share.kind)}
    <li class="flex items-baseline gap-2.5">
      <span
        aria-hidden="true"
        class={cn('size-3 shrink-0 translate-y-px rounded-sm', SHARE_STYLES[share.kind])}
      ></span>
      <span>
        <b class="font-semibold tabular-nums">{formatEuro(share.amount)}</b>
        {SHARE_LABELS[share.kind]}
      </span>
    </li>
  {/each}
</ul>
