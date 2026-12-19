<script lang="ts">
  import { href, isCurrentPage, NAV_PAGES } from '$lib/routes';
  import { cn } from '$lib/utils';

  let { pathname }: { pathname: string } = $props();
</script>

<nav aria-label="Navigation principale" class="border-b bg-background px-4 sm:px-[5vw]">
  <div class="mx-auto flex max-w-7xl flex-col py-1.5 md:flex-row md:items-center md:gap-6 md:py-2">
    <a
      href={href()}
      class="flex min-h-10 items-center font-display text-lg font-medium md:min-h-11"
      aria-current={isCurrentPage(pathname, '') ? 'page' : undefined}
    >
      Bases de remboursement Sécu
    </a>
    <ul class="-ml-2 flex flex-wrap gap-1 sm:-ml-3 md:ml-auto">
      {#each NAV_PAGES as page (page.path)}
        {@const current = isCurrentPage(pathname, page.path)}
        <li>
          <a
            href={href(page.path)}
            aria-current={current ? 'page' : undefined}
            class={cn(
              'flex min-h-11 items-center rounded-full px-2 text-sm hover:bg-ice sm:px-3 sm:text-[0.9375rem]',
              current && 'bg-ink text-paper hover:bg-ink',
            )}
          >
            {#if page.shortLabel}
              <span class="md:hidden">{page.shortLabel}</span>
              <span class="hidden md:inline">{page.label}</span>
            {:else}
              {page.label}
            {/if}
          </a>
        </li>
      {/each}
    </ul>
  </div>
</nav>
