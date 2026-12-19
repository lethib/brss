<script lang="ts">
  import type { Question } from '$lib/simulator';

  interface Props {
    question: Question;
    value: string;
    onEdit: () => void;
  }

  let { question, value, onEdit }: Props = $props();

  const answerLabel = $derived(
    question.options.find((option) => option.value === value)?.label ?? value,
  );
</script>

<div class="mb-4 flex items-start justify-between gap-4 border-b pb-3">
  <div>
    <p class="text-sm text-muted-foreground">{question.label}</p>
    <p class="mt-0.5 font-semibold">{answerLabel}</p>
  </div>
  <button
    type="button"
    id="edit-{question.id}"
    onclick={onEdit}
    aria-label="Modifier la réponse à « {question.label} »"
    class="min-h-11 shrink-0 cursor-pointer px-1 text-sm font-semibold underline underline-offset-2"
  >
    Modifier
  </button>
</div>
