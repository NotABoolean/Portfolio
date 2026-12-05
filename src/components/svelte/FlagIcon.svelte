<script lang="ts">
  import type { Lang } from '../../i18n/ui';

  interface Props {
    lang: Lang;
  }

  let { lang }: Props = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  width="20"
  height="14"
  viewBox="0 0 20 14"
  aria-hidden="true"
  focusable="false"
  class="block h-[14px] w-[20px] shrink-0 rounded-[2px] ring-1 ring-[#1A1714]/20"
>
  {#if lang === 'en'}
    <rect width="20" height="14" fill="#012169" />
    <path d="M0 0L20 14M20 0L0 14" stroke="#FFFFFF" stroke-width="2.6" />
    <path d="M0 0L20 14M20 0L0 14" stroke="#C8102E" stroke-width="1.3" />
    <path d="M10 0V14M0 7H20" stroke="#FFFFFF" stroke-width="4" />
    <path d="M10 0V14M0 7H20" stroke="#C8102E" stroke-width="2.4" />
  {:else if lang === 'ca'}
    <rect width="20" height="14" fill="#FCDD09" />
    <rect y="1.55" width="20" height="1.55" fill="#DA121A" />
    <rect y="4.66" width="20" height="1.55" fill="#DA121A" />
    <rect y="7.77" width="20" height="1.55" fill="#DA121A" />
    <rect y="10.88" width="20" height="1.55" fill="#DA121A" />
  {:else if lang === 'es'}
    <rect width="20" height="14" fill="#AA151B" />
    <rect y="3.5" width="20" height="7" fill="#F1BF00" />
  {:else if lang === 'de'}
    <rect width="20" height="4.67" fill="#111111" />
    <rect y="4.67" width="20" height="4.67" fill="#DD0000" />
    <rect y="9.33" width="20" height="4.67" fill="#FFCE00" />
  {:else if lang === 'it'}
    <rect width="6.67" height="14" fill="#009246" />
    <rect x="6.67" width="6.67" height="14" fill="#FFFFFF" />
    <rect x="13.33" width="6.67" height="14" fill="#CE2B37" />
  {/if}
</svg>
