<script lang="ts">
  import { Input } from '$lib/components/ui/input';
  import { formatEuro } from '$lib/format';

  interface Props {
    initial?: number;
    help?: string;
    onChange: (price: number | undefined) => void;
  }

  let { initial, help, onChange }: Props = $props();

  // svelte-ignore state_referenced_locally
  const initialText = initial === undefined ? '' : formatEuro(initial).replace(/\s?€$/, '');

  function parsePrice(text: string): number | undefined {
    const value = Number.parseFloat(text.replace(',', '.').replace(/[\s€]/g, ''));
    return value > 0 ? value : undefined;
  }
</script>

<div class="mb-5">
  <label for="price" class="mb-2 block font-semibold">
    Prix demandé pour la consultation (facultatif)
  </label>
  <div class="flex max-w-56 items-center gap-2">
    <Input
      id="price"
      type="text"
      inputmode="decimal"
      autocomplete="off"
      placeholder="Tarif de base"
      value={initialText}
      class="h-11 border-2 bg-paper text-base"
      oninput={(event) => onChange(parsePrice(event.currentTarget.value))}
    />
    <span aria-hidden="true">€</span>
  </div>
  <p class="mt-2 text-sm text-muted-foreground">
    {help ??
      'Prix de la consultation seule, sans les examens techniques. Laissez vide si vous ne le connaissez pas : le calcul prend le tarif de base, sans dépassement.'}
  </p>
</div>
