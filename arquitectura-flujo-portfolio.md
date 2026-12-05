# Mapa y Flujo de Arquitectura del Portfolio

Este documento explica cómo se conectan las piezas de tu proyecto, en qué momento actúa cada una y para qué sirve cada archivo.

> [!NOTE]
> Tu portfolio combina **páginas estáticas generadas al compilar (SSG)** con **una isla interactiva puntual en Svelte** y **un endpoint serverless en Cloudflare** para el formulario de contacto.

---

## 1. Flujo en Tiempo de Compilación (`npm run build`)

Cuando compilas el proyecto, Astro lee tu configuración, valida tus datos y genera HTML estático por cada idioma (`ca`, `es`, `en`, `it`, `de`) sin enviar JavaScript innecesario al navegador.

```mermaid
flowchart TD
    CFG["astro.config.mjs (Rutas i18n, Tailwind v4, Svelte, Sitemap, Cloudflare)"]
    CSS["src/styles/global.css (Tokens, Temas y JetBrains Mono)"]
    I18N["src/i18n/ui.ts (Diccionario tipado ca/es/en/it/de)"]
    SCHEMA_PROJ["src/content.config.ts (Esquema Zod de proyectos)"]
    MD["src/content/projects/*.md (Casos de estudio en Markdown)"]
    LAYOUT["src/layouts/BaseLayout.astro (Head SEO, hreflang, script anti-FOUC, ClientRouter)"]
    PAGE_LANG["src/pages/[lang]/index.astro (Plantilla de página por idioma)"]
    PAGE_ROOT["src/pages/index.astro (Redirección inicial hacia /en/)"]
    SVELTE["src/components/svelte/demos/ContactForm.svelte (Isla interactiva)"]
    ZOD_FORM["src/lib/contactSchema.ts (Validación compartida Zod)"]
    API["src/pages/api/contact.ts (Endpoint SSR prerender = false)"]
    PUB["public/ (fonts/, robots.txt, llms.txt, _headers)"]
    DIST["dist/ (HTML estático + CSS + Worker API + Assets)"]

    CFG --> PAGE_LANG
    CSS --> LAYOUT
    I18N --> PAGE_LANG
    SCHEMA_PROJ --> MD
    MD -->|"getCollection()"| PAGE_LANG
    LAYOUT --> PAGE_LANG
    ZOD_FORM --> SVELTE
    SVELTE -->|"client:visible"| PAGE_LANG
    ZOD_FORM --> API
    PAGE_LANG -->|"Genera /ca/, /es/, /en/, /it/, /de/"| DIST
    PAGE_ROOT --> DIST
    API -->|"Worker endpoint /api/contact"| DIST
    PUB -->|"Copia directa a raíz"| DIST
```

### ¿Qué ganas con este diseño?
* **Seguridad de tipos antes de publicar:** Si falta un campo en un `.md` o una traducción en `src/i18n/ui.ts`, `astro check` o `astro build` te avisan antes de subir nada.
* **Cero peso muerto:** Las secciones informativas (Hero, Proyectos, Sobre mí, QR) se convierten en HTML y CSS puros; el navegador no descarga ningún framework JS para pintarlas.

---

## 2. Flujo en Tiempo de Ejecución (Usuario + Navegador + Cloudflare Edge)

Este diagrama muestra qué ocurre desde que alguien entra a tu web hasta que envía el formulario de contacto.

```mermaid
sequenceDiagram
    actor U as Usuario / Navegador
    participant CF as Cloudflare Assets & Headers
    participant HTML as HTML Estático (/es/ o /en/)
    participant JS as Isla Svelte (ContactForm)
    participant API as Worker (/api/contact)
    participant TS as Cloudflare Turnstile

    U->>CF: GET /
    CF-->>U: 302 Redirección a /en/ (index.astro)
    U->>CF: GET /en/
    CF-->>U: HTML + cabeceras de public/_headers + fuentes locales
    Note over U,HTML: Antes de pintar, script is:inline lee localStorage y fija .light / .dark / .purple (0 parpadeos)
    U->>HTML: Lee proyectos, cambia idioma o navega con ClientRouter
    Note over U,JS: Al hacer scroll hasta Contacto (client:visible) se hidrata Svelte
    U->>JS: Rellena nombre, email, mensaje y Turnstile
    JS->>JS: Valida en cliente con contactSchema.ts (Zod)
    JS->>API: POST /api/contact (JSON)
    API->>API: Re-valida en servidor con contactSchema.ts
    API->>TS: POST /siteverify (env.TURNSTILE_SECRET_KEY + token)
    TS-->>API: success: true / false
    API-->>JS: 200 OK o 400 / 403 con errores
    JS-->>U: Muestra estado accesible (aria-live="polite")
```

---

## 3. Cómo funciona el sistema de 3 temas y estilos

```mermaid
flowchart LR
    LS["localStorage ('portfolio-theme')"] --> SCRIPT["Script is:inline en BaseLayout.astro"]
    OS["Preferencia del SO (prefers-color-scheme)"] --> SCRIPT
    SWAP["Evento astro:after-swap (View Transitions)"] --> SCRIPT
    SCRIPT -->|"Añade clase al <html>"| ROOT["html.light / html.dark / html.purple"]
    ROOT --> VARS["Variables CSS en global.css (--bg, --fg, --accent, --border)"]
    ROOT --> TW["Variantes Tailwind v4 (@custom-variant dark / purple)"]
```

* **Por qué es `is:inline` en `<head>`:** Se ejecuta de forma síncrona antes de que el navegador pinte el primer píxel, evitando el destello blanco (FOUC).
* **Por qué escucha `astro:after-swap`:** Cuando `<ClientRouter />` cambia de `/es/` a `/en/` sin recargar toda la página, vuelve a aplicar la clase del tema al nuevo `<html>`.

---

## 4. Propósito de cada archivo y carpeta de tu proyecto

### Configuración y plataforma
| Elemento | Propósito | ¿Para qué te sirve? |
| :--- | :--- | :--- |
| [astro.config.mjs](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/astro.config.mjs) | Cerebro de configuración de Astro | Activa Tailwind v4, Svelte, Sitemap multilingüe, rutas `/ca/`, `/es/`, `/en/`, `/it/`, `/de/` y el adaptador de Cloudflare. |
| [wrangler.jsonc](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/wrangler.jsonc) | Manifiesto de Cloudflare Workers / Assets | Define cómo Cloudflare sirve la carpeta `dist/` y el entrypoint servidor para `/api/contact`. |
| [package.json](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/package.json) | Dependencias y scripts | Centraliza `npm run dev`, `npm run build`, `npm run generate-types` y las librerías del proyecto. |
| [tsconfig.json](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/tsconfig.json) | Configuración TypeScript (`strict`) | Incluye los tipos generados de Astro (`.astro/types.d.ts`) y de Cloudflare (`worker-configuration.d.ts`). |
| [svelte.config.js](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/svelte.config.js) | Configuración del compilador Svelte | Permite que Astro compile componentes `.svelte` (como tu futuro formulario). |

### Núcleo de código (`src/`)
| Elemento | Propósito | ¿Para qué te sirve? |
| :--- | :--- | :--- |
| [src/styles/global.css](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/src/styles/global.css) | Capa visual global | Carga Tailwind v4, registra `JetBrains Mono` local, define las paletas `light`/`dark`/`purple` y fija `65ch` y `scrollbar-gutter: stable` (Zen Browser). |
| [src/layouts/BaseLayout.astro](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/src/layouts/BaseLayout.astro) | Esqueleto HTML compartido | Evita repetir `<head>`, metas SEO, `canonical`, `hreflang`, `<ClientRouter />` y el script anti-FOUC en cada página. |
| [src/i18n/ui.ts](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/src/i18n/ui.ts) | Diccionario de interfaz | Obliga con TypeScript (`Record<Lang, UIStrings>`) a que las 5 lenguas tengan exactamente las mismas claves. |
| `src/content.config.ts` | Contrato de datos de contenido | Valida con Zod que cada proyecto `.md` tenga idioma, orden, URL válida, problema, arquitectura y resultados. |
| `src/content/projects/` | Tus casos de estudio en Markdown | Separa tus textos y proyectos del código HTML/Astro; añadir un proyecto nuevo es solo crear un `.md`. |
| [src/pages/[lang]/index.astro](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/src/pages/%5Blang%5D/index.astro) | Página principal por idioma | `getStaticPaths()` genera las 5 URLs estáticas y filtra los proyectos del idioma activo. |
| [src/pages/index.astro](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/src/pages/index.astro) | Entrada raíz `/` | Redirige al idioma por defecto (`/en/`) para que la raíz no dé 404. |
| [src/lib/contactSchema.ts](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/src/lib/contactSchema.ts) | Esquema Zod compartido | Garantiza que cliente (Svelte) y servidor (API) validen exactamente las mismas reglas sin duplicar código. |
| [src/components/svelte/demos/ContactForm.svelte](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/src/components/svelte/demos/ContactForm.svelte) | Isla interactiva *(actualmente vacía)* | Gestionará estado del formulario, errores accesibles, widget Turnstile y petición `fetch` al endpoint. |
| [src/pages/api/contact.ts](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/src/pages/api/contact.ts) | Endpoint backend en Edge | Recibe el `POST`, valida con Zod y verifica el token con Cloudflare Turnstile usando secretos que nunca llegan al navegador. |

### Recursos estáticos (`public/` y `maqueta/`)
| Elemento | Propósito | ¿Para qué te sirve? |
| :--- | :--- | :--- |
| [public/fonts](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/public/fonts) | Fuentes autoalojadas | Sirve `JetBrains Mono` desde tu propio dominio (más rápido, privado y compatible con CSP estricta). |
| [public/_headers](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/public/_headers) | Cabeceras HTTP de seguridad | Aplica HSTS, `X-Content-Type-Options`, `Referrer-Policy` y `Content-Security-Policy-Report-Only` en Cloudflare. |
| [public/robots.txt](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/public/robots.txt) | Reglas para buscadores y bots IA | Autoriza crawlers tradicionales y de IA (`GPTBot`, `ClaudeBot`, `PerplexityBot`) y apunta al sitemap. |
| [public/llms.txt](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/public/llms.txt) | Tarjeta de presentación para IA (GEO) | Facilita a modelos de lenguaje un resumen limpio de tu perfil, stack y enlaces. |
| [maqueta/index.html](file:///C:/Users/riset/Personal/Proyectos/Portfolio/portfolio/maqueta/index.html) | Prototipo visual de referencia | Tu maqueta HTML/CSS original de donde estás extrayendo secciones y estilos hacia Astro. |
