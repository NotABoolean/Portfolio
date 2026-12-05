<script lang="ts">
  import { onMount } from 'svelte';
  import { LANGUAGES, LANGUAGE_META, type Lang } from '../../i18n/ui';
  import { languageState } from '../../lib/languageState.svelte';
  import FlagIcon from './FlagIcon.svelte';

  interface Props {
    authorName?: string;
    authorTitle?: string;
  }

  let { authorName = 'R. Sebastian', authorTitle = 'Project Builder' }: Props = $props();

  const total = LANGUAGES.length;
  let activeIndex = $derived(Math.max(0, LANGUAGES.indexOf(languageState.current)));
  let prevIndex = $derived((activeIndex - 1 + total) % total);
  let nextIndex = $derived((activeIndex + 1) % total);

  let activeLang = $derived(LANGUAGES[activeIndex]);
  let prevLang = $derived(LANGUAGES[prevIndex]);
  let nextLang = $derived(LANGUAGES[nextIndex]);

  let wheelDeltaAcc = 0;
  let lastWheelStepAt = 0;
  let pointerStartY: number | null = null;
  let direction = $state<1 | -1>(1);

  onMount(() => {
    languageState.init();
  });

  function selectLang(lang: Lang, stepDir: 1 | -1 = 1) {
    direction = stepDir;
    languageState.set(lang, true);
  }

  function step(delta: 1 | -1) {
    const nextIdx = (activeIndex + delta + total) % total;
    selectLang(LANGUAGES[nextIdx], delta);
  }

  function handleWheel(event: WheelEvent) {
    if (Math.abs(event.deltaY) < 4) return;
    event.preventDefault();

    const now = performance.now();
    if (now - lastWheelStepAt < 220) return;

    wheelDeltaAcc += event.deltaY;
    if (Math.abs(wheelDeltaAcc) >= 28) {
      step(wheelDeltaAcc > 0 ? 1 : -1);
      wheelDeltaAcc = 0;
      lastWheelStepAt = now;
    }
  }

  function handlePointerDown(event: PointerEvent) {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    pointerStartY = event.clientY;
  }

  function handlePointerUp(event: PointerEvent) {
    if (pointerStartY === null) return;
    const diff = pointerStartY - event.clientY;
    pointerStartY = null;
    if (Math.abs(diff) >= 24) {
      step(diff > 0 ? 1 : -1);
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      selectLang(LANGUAGES[0], -1);
    } else if (event.key === 'End') {
      event.preventDefault();
      selectLang(LANGUAGES[total - 1], 1);
    }
  }
</script>

<section
  class="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center justify-center px-4 text-center select-none"
  aria-label="Hero"
>
  <!-- Centered Author Identity: inline on sm+, stacked Name-top / Title-bottom on mobile -->
  <header class="mb-7 flex flex-col items-center justify-center gap-1 sm:mb-9 sm:flex-row sm:gap-2.5">
    <span class="text-[17px] font-semibold tracking-tight text-[#1A1714] sm:text-xl">
      {authorName}
    </span>
    <span class="hidden text-xl text-[#1A1714]/45 sm:inline" aria-hidden="true">·</span>
    <span class="text-[15px] font-normal text-[#1A1714]/75 sm:text-xl">
      {authorTitle}
    </span>
  </header>

  <!-- Vertical Typographic Language Wheel -->
  <div
    role="listbox"
    tabindex="0"
    aria-label="Selector de idioma / Language selector"
    aria-activedescendant={`wheel-opt-${activeLang}`}
    onwheel={handleWheel}
    onpointerdown={handlePointerDown}
    onpointerup={handlePointerUp}
    onkeydown={handleKeyDown}
    class="wheel-container flex w-full flex-col items-center justify-center gap-3 rounded-xl py-3 outline-none focus-visible:ring-2 focus-visible:ring-[#1A1714]/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#E6D9C4] sm:gap-4"
  >
    <!-- Top adjacent language -->
    <button
      id={`wheel-opt-${prevLang}`}
      type="button"
      role="option"
      aria-selected="false"
      onclick={() => step(-1)}
      class="wheel-item wheel-item--adjacent flex h-10 w-full cursor-pointer items-center justify-center border-0 bg-transparent px-2 text-[clamp(0.95rem,2.4vw,1.5rem)] font-medium tracking-tight text-[#1A1714] opacity-40 blur-[2.5px] transition-all duration-300 hover:opacity-65 hover:blur-[1.5px] focus-visible:opacity-80 focus-visible:blur-none sm:h-11"
    >
      <span class="truncate">{LANGUAGE_META[prevLang].heroHook}</span>
    </button>

    <!-- Active centered hook phrase (strictly larger than Author Identity) -->
    {#key activeLang}
      <div
        id={`wheel-opt-${activeLang}`}
        role="option"
        aria-selected="true"
        data-dir={direction}
        class="wheel-item--active flex min-h-12 w-full items-center justify-center px-2 text-[clamp(1.25rem,3.8vw,2.6rem)] leading-tight font-semibold tracking-tight text-[#1A1714] sm:min-h-16"
      >
        <span class="text-balance">{LANGUAGE_META[activeLang].heroHook}</span>
      </div>
    {/key}

    <!-- Bottom adjacent language -->
    <button
      id={`wheel-opt-${nextLang}`}
      type="button"
      role="option"
      aria-selected="false"
      onclick={() => step(1)}
      class="wheel-item wheel-item--adjacent flex h-10 w-full cursor-pointer items-center justify-center border-0 bg-transparent px-2 text-[clamp(0.95rem,2.4vw,1.5rem)] font-medium tracking-tight text-[#1A1714] opacity-40 blur-[2.5px] transition-all duration-300 hover:opacity-65 hover:blur-[1.5px] focus-visible:opacity-80 focus-visible:blur-none sm:h-11"
    >
      <span class="truncate">{LANGUAGE_META[nextLang].heroHook}</span>
    </button>
  </div>

  <!-- Discreet circular flag guide with sliding active indicator bar -->
  <nav
    aria-label="Idiomas disponibles / Available languages"
    class="relative mt-4 inline-flex flex-col items-start pt-1"
  >
    <div class="flex items-center gap-2" role="group" aria-label="Language flags">
      {#each LANGUAGES as code, idx (code)}
        {@const isActive = code === activeLang}
        <button
          type="button"
          aria-label={LANGUAGE_META[code].label}
          title={LANGUAGE_META[code].label}
          aria-pressed={isActive}
          onclick={() => selectLang(code, idx > activeIndex ? 1 : -1)}
          class="flex h-9 w-8 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 transition-opacity duration-200 focus-visible:ring-2 focus-visible:ring-[#1A1714]/60 {isActive ? 'opacity-100' : 'opacity-40 hover:opacity-75'}"
        >
          <FlagIcon lang={code} />
        </button>
      {/each}
    </div>

    <!-- Sliding indicator bar (each slot is w-8 = 32px, gap-2 = 8px -> 40px step) -->
    <div
      class="indicator-track pointer-events-none relative mt-0.5 h-[2px] w-full"
      aria-hidden="true"
    >
      <span
        class="indicator-bar block h-[2px] w-[14px] rounded-full bg-[#1A1714]"
        style={`transform: translateX(${activeIndex * 40 + 9}px);`}
      ></span>
    </div>
  </nav>
</section>

<style>
  .wheel-container {
    touch-action: pan-x;
  }

  .wheel-item--adjacent {
    transform: scale(0.92);
  }

  .wheel-item--active {
    animation: wheel-settle 260ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .indicator-bar {
    transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes wheel-settle {
    from {
      opacity: 0.45;
      transform: translateY(8px) scale(0.96);
      filter: blur(1.5px);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
      filter: blur(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .wheel-item--adjacent,
    .wheel-item--active,
    .indicator-bar {
      animation: none !important;
      transition: none !important;
    }
  }
</style>
