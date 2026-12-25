<script lang="ts">
  import { onMount, tick } from 'svelte';
  import {
    DATOS_OBRAS,
    DEFAULT_LANG,
    LANGUAGES,
    PALETA_ORDER,
    PALETAS,
    SITE,
    TEXTOS,
    getLangFromPathname,
    getLocalePath,
    getPageTitle,
    isLang,
    type Lang,
    type PaletteId,
  } from '../data';
  import { clampH, computeDrawing } from '../lib/hilo';

  interface Props {
    initialLang: Lang;
    autoDetectOnRoot?: boolean;
    cvUrls: Partial<Record<Lang, string>>;
  }

  let { initialLang, autoDetectOnRoot = false, cvUrls }: Props = $props();

  let h = $state(0);
  let idioma = $state<Lang>(initialLang);
  let paleta = $state<PaletteId>('tinta');
  let quien = $state(0);
  let menu = $state<'idioma' | 'color' | null>(null);
  let cvOk = $state(false);
  let correoOk = $state(false);

  let menuContainer = $state<HTMLDivElement | null>(null);
  let langTrigger = $state<HTMLButtonElement | null>(null);
  let noticeTimer: ReturnType<typeof setTimeout> | undefined;

  const t = $derived(TEXTOS[idioma]);
  const c = $derived(PALETAS[paleta]);
  const drawing = $derived(computeDrawing(h));

  const caption = $derived.by(() => {
    if (drawing.fin > 0.97) return t.fin;
    if (!drawing.misionIndex) return t.inicio;
    const mission = t.m[drawing.misionIndex - 1];
    return [t.mision.replace('#', String(drawing.misionIndex)) + mission[0], mission[1]] as const;
  });

  const h1Size = $derived.by(() => {
    const largo = Math.max(...t.h1.map((line) => line.length));
    return `clamp(20px, ${Math.min(6.7, 87 / (largo * 0.555)).toFixed(2)}vw, 62px)`;
  });

  const cvHref = $derived(cvUrls[idioma]);

  function avisa(next: { cvOk?: boolean; correoOk?: boolean }) {
    cvOk = next.cvOk ?? false;
    correoOk = next.correoOk ?? false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      cvOk = false;
      correoOk = false;
    }, 2600);
  }

  function applyLangToDocument(lang: Lang) {
    idioma = lang;
    document.documentElement.lang = lang;
    document.title = getPageTitle(lang);
  }

  function detectPreferredLang(): Lang {
    try {
      const stored = localStorage.getItem('portfolio-lang');
      if (isLang(stored)) return stored;
    } catch {
      // Ignore storage failures in restricted contexts
    }
    const browserLangs =
      navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    for (const candidate of browserLangs) {
      const base = String(candidate || '').toLowerCase().split('-')[0];
      if (isLang(base)) return base;
    }
    return DEFAULT_LANG;
  }

  onMount(() => {
    if (autoDetectOnRoot) {
      const detected = detectPreferredLang();
      if (detected !== idioma) {
        applyLangToDocument(detected);
        const targetPath = getLocalePath(detected);
        if (window.location.pathname !== targetPath) {
          window.history.replaceState({ lang: detected }, '', targetPath + window.location.hash);
        }
      }
    }

    const onPopState = () => {
      const next = getLangFromPathname(window.location.pathname);
      if (next !== idioma) {
        applyLangToDocument(next);
      }
    };
    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
      clearTimeout(noticeTimer);
    };
  });

  function pinta(id: PaletteId) {
    if (id === paleta) return;
    const aplica = () => {
      paleta = id;
      document.body.style.background = PALETAS[id].fondo;
    };
    const doc = document as Document & {
      startViewTransition?: (cb: () => Promise<void> | void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };
    if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      aplica();
      return;
    }
    const v = doc.startViewTransition(async () => {
      aplica();
      await tick();
      await new Promise<void>((resolve) => setTimeout(resolve, 40));
    });
    v.ready.catch(() => {});
    v.finished.catch(() => {});
  }

  function habla(lang: Lang) {
    langTrigger?.focus();
    menu = null;
    try {
      localStorage.setItem('portfolio-lang', lang);
    } catch {
      // Ignore storage failures
    }
    applyLangToDocument(lang);
    const targetPath = getLocalePath(lang);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ lang }, '', targetPath + window.location.hash);
    }
  }

  function handleMenuFocusOut(e: FocusEvent) {
    const related = e.relatedTarget as Node | null;
    if (menuContainer && !menuContainer.contains(related)) {
      menu = null;
    }
  }

  function handleMenuKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape' && menu) {
      menuContainer?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
      menu = null;
    }
  }

  function handleRangeInput(e: Event) {
    const target = e.currentTarget as HTMLInputElement;
    h = clampH(Number(target.value));
  }

  function handleRangeKeyDown(e: KeyboardEvent) {
    const deltas: Record<string, number> = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
    };
    const d = deltas[e.key];
    if (d) {
      e.preventDefault();
      h = clampH(Math.round(((Math.round((h / 1000) * 24) + d) / 24) * 1000));
    }
  }

  function copiaCorreo() {
    try {
      navigator.clipboard.writeText(SITE.email).catch(() => {});
    } catch {
      // Ignore clipboard failures
    }
    avisa({ correoOk: true });
  }
</script>

<div
  lang={idioma}
  style={`min-height: 100vh; background: ${c.fondo}; color: ${c.tinta}; font-family: 'JetBrains Mono', monospace; font-size: 17px; line-height: 1.6; overflow-x: clip`}
>
  <div style="max-width: 1168px; margin: 0 auto; padding: 20px 24px 150px; box-sizing: border-box">
    <header style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 32px; align-items: center">
      <span style="font-weight: 700; padding: 10px 0; font-size: clamp(13.6px, 3.65vw, 17px)">
        {SITE.signature}
      </span>

      <div
        style="flex: 1 1 300px; display: flex; justify-content: flex-end; align-items: center; gap: clamp(16px, 2.2vw, 28px); font-size: clamp(14px, 3.8vw, 17px)"
      >
        <nav class="nv" aria-label={t.h2} style="display: flex; gap: clamp(16px, 2.2vw, 28px)">
          <a href="#cuento" style="padding: 10px 0">{t.nav[0]}</a>
          <a href="#obras" style="padding: 10px 0">{t.nav[1]}</a>
        </nav>

        <div
          bind:this={menuContainer}
          onfocusout={handleMenuFocusOut}
          onkeydown={handleMenuKeyDown}
          style="position: relative; display: flex; gap: 2px; margin-right: -8px"
        >
          <button
            bind:this={langTrigger}
            type="button"
            onclick={() => (menu = menu === 'idioma' ? null : 'idioma')}
            aria-expanded={menu === 'idioma'}
            aria-label={`${idioma.toUpperCase()}, ${t.botonIdioma}`}
            title={t.botonIdioma}
            style="display: flex; align-items: center; justify-content: center; width: 48px; height: 48px; padding: 0; background: none; border: 0; color: inherit; cursor: pointer; font: inherit; font-size: 17px; font-weight: 700"
          >
            {idioma.toUpperCase()}
          </button>

          <button
            type="button"
            onclick={() => (menu = menu === 'color' ? null : 'color')}
            aria-expanded={menu === 'color'}
            aria-label={t.botonColor}
            title={t.botonColor}
            style="display: flex; align-items: center; justify-content: center; width: 48px; height: 48px; padding: 0; background: none; border: 0; color: inherit; cursor: pointer"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              style="width: 24px; height: 24px"
            >
              <path d="m14.622 17.897-10.68-2.913"></path>
              <path
                d="M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z"
              ></path>
              <path
                d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15"
              ></path>
            </svg>
          </button>

          {#if menu === 'idioma'}
            <div
              role="group"
              aria-label={t.botonIdioma}
              style={`position: absolute; z-index: 10; right: 0; top: 54px; width: max-content; background: ${c.panel}; color: ${c.panelTinta}; border: 2px solid ${c.panelTinta}; padding: 8px 0; display: flex; flex-direction: column`}
            >
              {#each LANGUAGES as l (l)}
                <button
                  type="button"
                  class="fila"
                  lang={l}
                  onclick={() => habla(l)}
                  aria-pressed={l === idioma}
                  style="display: flex; align-items: center; justify-content: space-between; gap: 32px; font: inherit; color: inherit; background: none; border: 0; padding: 4px 20px 4px 14px; min-height: 46px; text-align: left; cursor: pointer"
                >
                  <b style={`font-weight: ${l === idioma ? 800 : 400}`}>{TEXTOS[l].nombre}</b>
                  <span>{TEXTOS[l].nivel}</span>
                </button>
              {/each}
            </div>
          {/if}

          {#if menu === 'color'}
            <div
              role="group"
              aria-label={t.botonColor}
              style={`position: absolute; z-index: 10; right: 0; top: 54px; width: max-content; background: ${c.panel}; color: ${c.panelTinta}; border: 2px solid ${c.panelTinta}; padding: 8px 0; display: flex; flex-direction: column`}
            >
              {#each PALETA_ORDER as p, i (p)}
                <button
                  type="button"
                  class="fila"
                  onclick={() => pinta(p)}
                  aria-pressed={p === paleta}
                  style={`display: flex; align-items: center; gap: 14px; font: inherit; color: inherit; background: none; border: 0; padding: 4px 20px 4px 14px; min-height: 46px; text-align: left; cursor: pointer; border-top: ${i === 4 ? '2px solid currentColor' : '0'}`}
                >
                  <svg viewBox="-3 -3 106 106" aria-hidden="true" style="flex: none; width: 34px; height: 34px">
                    <path
                      d="M20 0H80L100 20V80L80 100H20L0 80V20Z"
                      fill={PALETAS[p].fondo}
                      stroke="currentColor"
                      stroke-width="5"
                    ></path>
                    <path d="M35 28H65L72 35V65L65 72H35L28 65V35Z" fill={PALETAS[p].hilo}></path>
                  </svg>
                  <b style={`font-weight: ${p === paleta ? 800 : 400}`}>{t.paletas[i]}</b>
                </button>
              {/each}
            </div>
          {/if}
        </div>
      </div>
    </header>

    <main>
      <h1
        style={`margin: 52px 0 0; font-weight: 800; font-size: ${h1Size}; line-height: 1.12; letter-spacing: -0.05em`}
      >
        {t.h1[0]}<br />{t.h1[1]}
      </h1>

      <p style="margin: 18px 0 0; max-width: 42em; font-size: clamp(17px, 1.6vw, 20px)">
        {t.intro}<br />{t.pista}
      </p>

      <div style="margin-top: 38px; overflow: hidden">
        <div style={`position: relative; left: ${drawing.sigue}; width: max(100%, 660px)`}>
          <svg viewBox="-2 -6 1126 212" role="img" aria-label={t.dibujo} style="display: block; width: 100%">
            <path d={drawing.gato} fill={paleta === 'tinta' ? '#111111' : '#0A0412'} fill-opacity={drawing.negro}></path>
            {#each drawing.saltos as u, i (i)}
              <path
                d={u.d}
                fill="none"
                stroke={c.hilo}
                stroke-opacity={u.o}
                stroke-width={c.grosor}
                stroke-linecap="round"
              ></path>
            {/each}
            <path
              d={drawing.hilo}
              fill="none"
              stroke={c.hilo}
              stroke-width={c.grosor}
              stroke-linejoin="round"
              stroke-linecap="round"
            ></path>
            <g transform="translate(948 4) scale(1.55)">
              <g opacity={drawing.negro}>
                <path
                  d="M34 52L39 55L44 55.5L50 56.5L56 55.5L61 55L66 52L63 62L59 59.5L56 66L51 61.5L47 68L43 61L39 63.5Z M43 82L49 76L54 82L52.5 91L48 95L43.5 89Z"
                  fill="#ffffff"
                ></path>
                <ellipse cx="39.5" cy="33" rx="5" ry="4.4" fill={c.ojo}></ellipse>
                <ellipse cx="60.5" cy="33" rx="5" ry="4.4" fill={c.ojo}></ellipse>
                <g transform="translate(1.6 0)">
                  <ellipse cx="39.5" cy="33" rx="1.5" ry="3.8" fill={paleta === 'tinta' ? '#111111' : '#0A0412'}></ellipse>
                  <ellipse cx="60.5" cy="33" rx="1.5" ry="3.8" fill={paleta === 'tinta' ? '#111111' : '#0A0412'}></ellipse>
                </g>
                <path d="M48 42.500H52L50 45Z" fill={paleta === 'tinta' ? '#767676' : '#6B4A52'}></path>
                <path d="M50 100V122" stroke={paleta === 'tinta' ? '#555555' : '#4A3D57'} stroke-width="1.6" stroke-linecap="round"></path>
              </g>
              <g fill={c.ojo} stroke={c.ojoBorde} stroke-width="1.2">
                <ellipse cx="39.5" cy="33" rx="5" ry="4.4"></ellipse>
                <ellipse cx="60.5" cy="33" rx="5" ry="4.4"></ellipse>
              </g>
              <g fill={paleta === 'tinta' ? '#111111' : '#0A0412'}>
                <ellipse cx={drawing.ojoA} cy="33" rx="1.5" ry="3.8"></ellipse>
                <ellipse cx={drawing.ojoB} cy="33" rx="1.5" ry="3.8"></ellipse>
              </g>
            </g>
          </svg>
        </div>
      </div>

      <input
        type="range"
        min="0"
        max="1000"
        value={h}
        oninput={handleRangeInput}
        onkeydown={handleRangeKeyDown}
        aria-label={t.barra}
        aria-valuetext={caption[0]}
        style={`display: block; width: 100%; height: 48px; margin: 8px 0 0; accent-color: ${c.acento}; cursor: ew-resize`}
      />

      <p aria-live="polite" style="margin: 4px 0 0; min-height: 3.2em; font-size: clamp(17px, 1.7vw, 21px)">
        <b>{caption[0]}</b><br />{caption[1]}
      </p>

      <section
        id="cuento"
        style={`margin-top: 72px; background: ${c.panel}; color: ${c.panelTinta}; padding: clamp(24px, 4vw, 48px)`}
      >
        <div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 28px">
          <span>{t.como}</span>
          <div
            role="group"
            aria-label={t.como}
            style="display: flex; flex-wrap: wrap; gap: 0 clamp(12px, 2.4vw, 32px); font-size: clamp(13.5px, 3.6vw, 17px)"
          >
            {#each t.quien as nombre, i (i)}
              <button
                type="button"
                onclick={() => (quien = i)}
                aria-pressed={i === quien}
                style={`font: inherit; font-weight: ${i === quien ? 800 : 400}; color: inherit; background: none; border: 0; border-bottom: 4px solid ${i === quien ? c.raya : 'transparent'}; padding: 0; min-height: 48px; white-space: nowrap; cursor: pointer`}
              >
                {nombre}
              </button>
            {/each}
          </div>
        </div>

        <div aria-live="polite">
          {#each t.cuento as texto, i (i)}
            <p
              hidden={i !== quien}
              style="margin: 24px 0 0; font-size: clamp(20px, 2.5vw, 31px); line-height: 1.4; font-weight: 500; letter-spacing: -0.03em; min-height: 4.2em; text-wrap: pretty"
            >
              {texto}
            </p>
          {/each}
        </div>

        <p style="margin: 14px 0 0; font-weight: 700">
          <a href={SITE.workshopUrl} target="_blank" rel="noopener" style="display: inline-block; padding: 10px 0">
            {t.abrir}
          </a>
        </p>
      </section>

      <section id="obras" style="margin-top: 72px">
        <h2
          style="margin: 0 0 28px; font-size: clamp(24px, 2.6vw, 32px); line-height: 1.2; font-weight: 800; letter-spacing: -0.04em"
        >
          {t.h2}
        </h2>
        <ul
          style="list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 32px 40px"
        >
          {#each t.o as obra, i (obra[0])}
            {@const meta = DATOS_OBRAS[i]}
            <li style="display: flex; gap: 18px; align-items: flex-start">
              <svg
                viewBox="-2 -2 104 104"
                aria-hidden="true"
                style="flex: 0 0 56px; width: 56px; height: 56px; margin-top: 4px"
              >
                <path
                  d="M20 0H80L100 20V80L80 100H20L0 80V20Z"
                  fill="none"
                  stroke={c.hilo}
                  stroke-width="3"
                  stroke-dasharray={meta.lleno ? 'none' : '7 8'}
                ></path>
                <path d={meta.lleno || 'M0 0'} fill={c.hilo} fill-rule="evenodd"></path>
              </svg>
              <div>
                <h3 style="margin: 0; font-size: 18px; font-weight: 700">
                  {#if meta.href}
                    <a href={meta.href} target="_blank" rel="noopener">{obra[0]}</a>
                  {:else}
                    {obra[0]}
                  {/if}
                </h3>
                <p style="margin: 4px 0 0; font-size: 16px">{obra[1]}</p>
              </div>
            </li>
          {/each}
        </ul>
      </section>
    </main>
  </div>

  <div
    role="region"
    aria-label="CV, LinkedIn, email"
    style={`position: fixed; z-index: 5; left: 0; right: 0; bottom: 0; background: ${c.barra}; color: ${c.barraTinta}; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); font-size: clamp(13px, 1.45vw, 18px)`}
  >
    {#if cvHref}
      <a
        href={cvHref}
        target="_blank"
        rel="noopener"
        class="nd"
        style="box-sizing: border-box; display: block; width: 100%; font: inherit; font-weight: 700; color: inherit; background: none; border: 0; padding: 10px 0 14px; min-height: 64px; text-align: center; text-decoration: none; cursor: pointer"
      >
        <svg
          viewBox="0 0 400 30"
          preserveAspectRatio="none"
          aria-hidden="true"
          style="display: block; width: 100%; height: 26px; overflow: visible"
        >
          <path
            d="M0 15H176C196 15 214 13 214 5C214 -3 186 -3 186 9C186 25 214 15 232 15H400"
            fill="none"
            stroke={c.barraHilo}
            stroke-width="2.5"
            vector-effect="non-scaling-stroke"
          ></path>
        </svg>{t.cv}
      </a>
    {:else}
      <button
        type="button"
        onclick={() => avisa({ cvOk: true })}
        class="nd"
        style="box-sizing: border-box; display: block; width: 100%; font: inherit; font-weight: 700; color: inherit; background: none; border: 0; padding: 10px 0 14px; min-height: 64px; text-align: center; text-decoration: none; cursor: pointer"
      >
        <svg
          viewBox="0 0 400 30"
          preserveAspectRatio="none"
          aria-hidden="true"
          style="display: block; width: 100%; height: 26px; overflow: visible"
        >
          <path
            d="M0 15H176C196 15 214 13 214 5C214 -3 186 -3 186 9C186 25 214 15 232 15H400"
            fill="none"
            stroke={c.barraHilo}
            stroke-width="2.5"
            vector-effect="non-scaling-stroke"
          ></path>
        </svg>{cvOk ? t.cvNo : t.cv}
      </button>
    {/if}

    <a
      href={SITE.linkedin}
      target="_blank"
      rel="noopener"
      class="nd"
      style="box-sizing: border-box; display: block; width: 100%; font: inherit; font-weight: 700; color: inherit; background: none; border: 0; padding: 10px 0 14px; min-height: 64px; text-align: center; text-decoration: none; cursor: pointer"
    >
      <svg
        viewBox="0 0 400 30"
        preserveAspectRatio="none"
        aria-hidden="true"
        style="display: block; width: 100%; height: 26px; overflow: visible"
      >
        <path
          d="M0 15H176C196 15 214 13 214 5C214 -3 186 -3 186 9C186 25 214 15 232 15H400"
          fill="none"
          stroke={c.barraHilo}
          stroke-width="2.5"
          vector-effect="non-scaling-stroke"
        ></path>
      </svg>LinkedIn
    </a>

    <button
      type="button"
      onclick={copiaCorreo}
      class="nd"
      style="box-sizing: border-box; display: block; width: 100%; font: inherit; font-weight: 700; color: inherit; background: none; border: 0; padding: 10px 0 14px; min-height: 64px; text-align: center; text-decoration: none; cursor: pointer"
    >
      <svg
        viewBox="0 0 400 30"
        preserveAspectRatio="none"
        aria-hidden="true"
        style="display: block; width: 100%; height: 26px; overflow: visible"
      >
        <path
          d="M0 15H176C196 15 214 13 214 5C214 -3 186 -3 186 9C186 25 214 15 232 15H400"
          fill="none"
          stroke={c.barraHilo}
          stroke-width="2.5"
          vector-effect="non-scaling-stroke"
        ></path>
      </svg>{correoOk ? t.correoSi : t.correo}
    </button>
  </div>
</div>
