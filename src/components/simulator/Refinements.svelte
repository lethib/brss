<script lang="ts" module>
  export const REFINEMENTS_ID = 'precisions';
</script>

<script lang="ts">
  import type { Answers, Question, QuestionId } from '$lib/simulator';
  import PriceField from './PriceField.svelte';
  import QuestionField from './QuestionField.svelte';

  interface Props {
    questions: Question[];
    answers: Answers;
    summary: string;
    showsPriceField: boolean;
    isOpen: boolean;
    onToggle: () => void;
    onSelect: (id: QuestionId, value: string) => void;
    onPriceChange: (price: number | undefined) => void;
  }

  let {
    questions,
    answers,
    summary,
    showsPriceField,
    isOpen,
    onToggle,
    onSelect,
    onPriceChange,
  }: Props = $props();

  const contentId = `${REFINEMENTS_ID}-contenu`;
</script>

<section
  id={REFINEMENTS_ID}
  aria-labelledby="{REFINEMENTS_ID}-titre"
  class="mt-2 scroll-mt-4 rounded-xl border-2 p-4"
>
  <div class="flex items-start justify-between gap-4">
    <div>
      <h2 id="{REFINEMENTS_ID}-titre" class="font-sans text-base font-semibold">Précisions</h2>
      {#if !isOpen}
        <p class="mt-0.5 text-[0.9375rem]">{summary}</p>
      {/if}
    </div>
    <button
      type="button"
      aria-expanded={isOpen}
      aria-controls={contentId}
      onclick={onToggle}
      class="min-h-11 shrink-0 cursor-pointer px-1 text-sm font-semibold underline underline-offset-2"
    >
      {isOpen ? 'Replier' : 'Modifier'}
    </button>
  </div>

  {#if isOpen}
    <div id={contentId} class="mt-3">
      <p class="mb-4 text-sm text-muted-foreground">
        Déjà réglées sur le cas le plus courant : changez-les seulement si elles ne correspondent
        pas à votre situation.
      </p>
      {#each questions as question (question.id)}
        <QuestionField
          {question}
          value={answers[question.id]}
          onSelect={(value) => onSelect(question.id, value)}
        />
      {/each}
      {#if showsPriceField}
        {#key answers.professional}
          <PriceField initial={answers.price} onChange={onPriceChange} />
        {/key}
      {/if}
    </div>
  {/if}
</section>
