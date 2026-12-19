<script lang="ts">
  import { formatEuro } from '$lib/format';
  import type { Statement } from '$lib/simulator';
  import { cn } from '$lib/utils';

  interface Props {
    statement: Statement;
    priceLabel: string;
    class?: string;
  }

  let { statement, priceLabel, class: className }: Props = $props();

  const rowClass = 'flex items-baseline justify-between gap-4';
  const amountClass = 'shrink-0 tabular-nums';
</script>

<div class={cn('text-[0.9375rem]', className)}>
  <dl class="grid gap-2">
    <div class={rowClass}>
      <dt>{priceLabel}</dt>
      <dd class={amountClass}>{formatEuro(statement.price)}</dd>
    </div>
    <div class={rowClass}>
      <dt class="font-semibold">Remboursé par la Sécu</dt>
      <dd class="{amountClass} font-semibold">
        <span aria-hidden="true">− </span><span class="sr-only">moins </span>{formatEuro(
          statement.reimbursed,
        )}
      </dd>
    </div>
  </dl>

  <div class="mt-3 border-t-2 border-ink pt-3">
    <p class="{rowClass} font-display">
      <span class="text-lg font-medium">
        Reste à payer<span class="block text-sm font-normal">avant mutuelle</span>
      </span>
      <span class="{amountClass} text-4xl leading-none font-medium sm:text-5xl">
        {formatEuro(statement.remaining)}
      </span>
    </p>
    {#if statement.remainingDetails.length > 0}
      <dl class="mt-2 grid gap-1 text-sm text-muted-foreground">
        {#each statement.remainingDetails as line (line.label)}
          <div class={rowClass}>
            <dt>dont {line.label}</dt>
            <dd class={amountClass}>{formatEuro(line.amount)}</dd>
          </div>
        {/each}
      </dl>
    {/if}
  </div>
</div>
