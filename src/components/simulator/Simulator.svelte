<script lang="ts">
  import { tick } from 'svelte';
  import { trackVisibility } from '$lib/attachments/visibility';
  import type { Rules } from '$lib/data/schema';
  import type { SourceIndex } from '$lib/data/sources';
  import { ratesHref } from '$lib/routes';
  import { scrollToElement } from '$lib/scroll';
  import {
    acceptsPriceEntry,
    answer,
    buildStatement,
    describeAssumptions,
    getProgress,
    priceLabel,
    RateBook,
    SECTORS_WITH_EXTRA_FEES,
    simulate,
    type Answers,
    type QuestionId,
    type SimulatorRate,
  } from '$lib/simulator';
  import { ADULT_GP_VISIT } from '$lib/simulator/examples';
  import AnsweredQuestion from './AnsweredQuestion.svelte';
  import MobileResultBar from './MobileResultBar.svelte';
  import PriceField from './PriceField.svelte';
  import QuestionField from './QuestionField.svelte';
  import Refinements, { REFINEMENTS_ID } from './Refinements.svelte';
  import SimulationResult from './SimulationResult.svelte';
  import Statement from './Statement.svelte';

  interface Props {
    rates: SimulatorRate[];
    rules: Rules;
    sources: SourceIndex;
  }

  let { rates, rules, sources }: Props = $props();

  const rateBook = $derived(new RateBook(rates));

  let answers = $state<Answers>({});
  const progress = $derived(getProgress(answers));
  const result = $derived(
    progress.isComplete ? simulate(progress.answers, rateBook, rules) : undefined,
  );

  const essentialQuestions = $derived(
    progress.visibleQuestions.filter((question) => question.defaultValue === undefined),
  );
  const refinementQuestions = $derived(
    progress.visibleQuestions.filter((question) => question.defaultValue !== undefined),
  );
  const showsPriceField = $derived(
    !!result?.pricing && acceptsPriceEntry(progress.answers.professional),
  );
  const showsPriceWithSector = $derived(
    showsPriceField &&
      !!progress.answers.sector &&
      SECTORS_WITH_EXTRA_FEES.includes(progress.answers.sector),
  );
  const showsPriceInRefinements = $derived(showsPriceField && !showsPriceWithSector);
  const showsRefinements = $derived(
    progress.isComplete && (refinementQuestions.length > 0 || showsPriceInRefinements),
  );
  const assumptions = $derived(describeAssumptions(progress.answers));
  const refinementsSummary = $derived(
    describeAssumptions(progress.answers, { includesPrice: showsPriceInRefinements }),
  );

  let editingId = $state<QuestionId>();
  let areRefinementsOpen = $state(false);

  const exampleStatement = $derived(
    buildStatement(simulate({ ...ADULT_GP_VISIT, ownGp: 'yes' }, rateBook, rules)),
  );
  const statement = $derived(result && buildStatement(result));

  let resultPanel = $state<HTMLElement>();
  let isSimulatorVisible = $state(false);
  let isResultVisible = $state(false);
  const showsMobileBar = $derived(!!result && isSimulatorVisible && !isResultVisible);

  const isAnswered = (id: QuestionId) => progress.answers[id] !== undefined;

  async function selectEssential(id: QuestionId, value: string) {
    answers = answer(progress.answers, id, value);
    editingId = undefined;
    await tick();
    document.getElementById(`edit-${id}`)?.focus({ preventScroll: true });
  }

  function selectRefinement(id: QuestionId, value: string) {
    answers = answer(progress.answers, id, value);
  }

  function setPrice(price: number | undefined) {
    answers = { ...progress.answers, price };
  }

  async function openRefinements() {
    areRefinementsOpen = true;
    await tick();
    const block = document.getElementById(REFINEMENTS_ID);
    scrollToElement(block);
    block?.querySelector<HTMLElement>('[aria-expanded]')?.focus({ preventScroll: true });
  }
</script>

<div {@attach trackVisibility((visible) => (isSimulatorVisible = visible))}>
  <h1 class="mb-4 text-3xl md:text-4xl">Combien vais-je vraiment être remboursé ?</h1>
  <p class="mb-6 max-w-[70ch]">
    Répondez à quelques questions : le simulateur indique si vous êtes dans le parcours de soins, ce
    que la Sécu vous rembourse et ce qui reste à votre charge.
  </p>

  <div class="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
    <div>
      {#each essentialQuestions as question (question.id)}
        {#if isAnswered(question.id) && editingId !== question.id}
          <AnsweredQuestion
            {question}
            value={progress.answers[question.id]!}
            onEdit={() => (editingId = question.id)}
          />
          {#if question.id === 'sector' && showsPriceWithSector}
            {#key progress.answers.professional}
              <PriceField
                initial={progress.answers.price}
                help="Un médecin de secteur 2 peut facturer plus que la base. Indiquez le prix demandé, sans les examens techniques. Laissé vide, le calcul suppose qu'il n'y a pas de dépassement."
                onChange={setPrice}
              />
            {/key}
          {/if}
        {:else}
          <QuestionField
            {question}
            value={progress.answers[question.id]}
            onSelect={(value) => selectEssential(question.id, value)}
          />
        {/if}
      {/each}

      {#if showsRefinements}
        <Refinements
          questions={refinementQuestions}
          answers={progress.answers}
          summary={refinementsSummary ? `${refinementsSummary}.` : ''}
          showsPriceField={showsPriceInRefinements}
          isOpen={areRefinementsOpen}
          onToggle={() => (areRefinementsOpen = !areRefinementsOpen)}
          onSelect={selectRefinement}
          onPriceChange={setPrice}
        />
      {/if}
    </div>

    <div
      bind:this={resultPanel}
      {@attach trackVisibility((visible) => (isResultVisible = visible), { threshold: 0.25 })}
      aria-live="polite"
      class="scroll-mt-4 rounded-xl bg-ice p-5 lg:sticky lg:top-24"
    >
      {#if result}
        <SimulationResult
          {result}
          {sources}
          tableHref={ratesHref(result.tableQuery)}
          priceLabel={priceLabel(progress.answers.professional)}
          {assumptions}
          asksAboutSituation={progress.answers.situation === 'none'}
          onEditAssumptions={openRefinements}
        />
      {:else}
        <p class="text-[0.9375rem]">
          Choisissez le professionnel, puis répondez aux questions : votre décompte s'affichera ici.
        </p>
        {#if exampleStatement}
          <div aria-hidden="true" class="mt-5 opacity-45 select-none">
            <p class="mb-3 text-sm">Exemple : consultation chez votre médecin traitant</p>
            <Statement statement={exampleStatement} priceLabel="Prix de la consultation" />
          </div>
        {/if}
      {/if}
    </div>
  </div>
</div>

{#if showsMobileBar && result}
  <MobileResultBar
    label={statement ? 'Reste à payer' : 'Remboursé'}
    amount={statement ? statement.remaining : result.reimbursed}
    onOpen={() => scrollToElement(resultPanel)}
  />
{/if}
