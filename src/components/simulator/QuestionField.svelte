<script lang="ts">
  import * as ToggleGroup from '$lib/components/ui/toggle-group';
  import type { Question } from '$lib/simulator';

  interface Props {
    question: Question;
    value: string | undefined;
    onSelect: (value: string) => void;
  }

  let { question, value, onSelect }: Props = $props();

  const labelId = $derived(`question-${question.id}`);
</script>

<div class="mb-5">
  <p id={labelId} class="mb-2 font-semibold">{question.label}</p>
  {#if question.help}
    <p class="-mt-1 mb-2 text-sm text-muted-foreground">{question.help}</p>
  {/if}
  <ToggleGroup.Root
    type="single"
    bind:value={() => value ?? '', (selected) => selected && onSelect(selected)}
    variant="outline"
    spacing={2}
    aria-labelledby={labelId}
    class="w-full flex-wrap"
  >
    {#each question.options as option (option.value)}
      {#if option.group}
        <span aria-hidden="true" class="mt-1 basis-full text-sm text-muted-foreground first:mt-0">
          {option.group}
        </span>
      {/if}
      <ToggleGroup.Item
        value={option.value}
        class="h-auto min-h-11 max-w-full shrink cursor-pointer rounded-lg border-2 bg-paper px-3.5 py-2 text-left text-[0.9375rem] font-normal whitespace-normal hover:border-ink data-[state=on]:border-ink data-[state=on]:bg-ink data-[state=on]:text-paper"
      >
        {option.label}
      </ToggleGroup.Item>
    {/each}
  </ToggleGroup.Root>
</div>
