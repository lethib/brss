<script lang="ts">
  import { cn } from '$lib/utils';
  import { TONE_BACKGROUNDS, type Tone } from './tone';

  let { tone }: { tone: Tone } = $props();
</script>

<span aria-hidden="true" class={cn('size-3.5 shrink-0 rounded-full', TONE_BACKGROUNDS[tone])}
></span>
