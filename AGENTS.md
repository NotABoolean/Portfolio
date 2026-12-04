# AGENTS.md — Guía de Arquitectura, Reglas e Invariantes del Proyecto

> Este documento define las decisiones técnicas, invariantes de diseño, compatibilidad multi-navegador, seguridad, SEO/GEO y evolución futura del portfolio personal de **NotABoolean** ([https://github.com/NotABoolean](https://github.com/NotABoolean)).  
> **Regla fundamental actual:** Mantener la disciplina de arquitectura antes de implementar código; cualquier agente o desarrollador que trabaje en este repositorio debe respetar estrictamente estas directrices.

---

## 1. Contexto y Objetivos

* **Autor / GitHub:** Sebastián — [https://github.com/NotABoolean](https://github.com/NotABoolean)
* **Perfil:** Fullstack Developer.
* **Objetivos clave:**
  1. **Empleabilidad:** Captar la atención de *recruiters* y *tech leads* en los primeros 5–15 segundos (*above the fold*) demostrando capacidad real de entregar software de extremo a extremo.
  2. **Exhibición de proyectos:** Presentar de 3 a 5 proyectos de [github.com/NotABoolean](https://github.com/NotABoolean) como **casos de estudio** técnicos.
  3. **Marca personal:** Reflejar criterio de ingeniería, minimalismo práctico y dominio multilingüe (`ca`, `es`, `en`, `it`, `de`).

---

## 2. Filosofía de Diseño y Legibilidad ("Menos es más")

El diseño sigue una estética **minimalista, útil, eficiente y centrada en la lectura**:

* **Cero ruido visual:** Prohibido añadir animaciones intrusivas, fondos recargados, sombras pesadas o elementos puramente decorativos sin función comunicativa. Priorizar el **espacio en blanco** y el ritmo vertical sobre bordes o tarjetas innecesarias.
* **Tipografía y medida de lectura (*Readability*):**
  * Máximo **2 familias tipográficas**: 1 sans-serif limpia de alta legibilidad para interfaz y lectura + **JetBrains Mono (`v2.304`)** autoalojada en formato `WOFF2` (extraída del paquete local con su licencia `OFL.txt`, servida desde el propio dominio con `font-display: swap` y cero CDNs externos) como tipografía secundaria para etiquetas técnicas, metadatos, fragmentos de código y detalles monoespaciados (pudiendo actuar como principal en variantes técnicas concretas sin comprometer la legibilidad).
  * Ancho de línea en bloques de lectura limitado estrictamente entre **`60ch` y `70ch`** (`max-width: 65ch`) con interlineado generoso (`line-height: 1.6`–`1.7`).
  * Aplicar `text-wrap: balance` en titulares (`h1`–`h3`) y `text-wrap: pretty` en párrafos (`p`) para evitar líneas huérfanas, especialmente en idiomas con palabras largas como alemán (`de`) o italiano (`it`).
* **Accesibilidad Integral (WCAG 2.2 AA / AAA — Requisito obligatorio):**
  * **Contraste y Foco:** Contraste mínimo **4.5:1** (objetivo **≥ 7:1 AAA** en texto principal) en todos los temas disponibles (**claro**, **oscuro** y **morado**), evitando grises o tonos apagados. Nunca eliminar el anillo de foco (`outline: none`) sin proveer un estado `:focus-visible` nítido y de alto contraste.
  * **Navegación por teclado y *Skip Link*:** Todo el sitio (menús, selector de idioma, toggle de tema, tarjetas de proyecto y formulario) debe ser 100% operable solo con teclado (`Tab`, `Shift+Tab`, `Enter`, `Escape`) en orden lógico, incluyendo un enlace visible al foco *"Saltar al contenido principal"* (`#main-content`).
  * **Semántica y Lectores de Pantalla:** Usar landmarks HTML5 reales (`<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`), jerarquía única de encabezados (`h1` → `h2` → `h3`), atributo `lang` exacto en `<html>` para cada idioma (`ca`, `es`, `en`, `it`, `de`) y `lang` en enlaces del selector de idioma.
  * **ARIA y Formularios:** Etiquetas `<label>` explícitas en cada campo, `aria-live="polite"` para anunciar respuestas y errores del formulario o cambios de estado, texto alternativo (`alt`) descriptivo en imágenes funcionales y `aria-hidden="true"` en iconos SVG puramente decorativos.
  * **Movimiento reducido y Verificación:** Respetar `@media (prefers-reduced-motion: reduce)` en transiciones/vídeos y exigir **Lighthouse Accessibility = 100** junto con prueba manual de navegación solo por teclado.
* **Iconografía austera:** Usar SVGs inline ligeros; no instalar paquetes pesados de iconos para mostrar un puñado de símbolos.

---

## 3. Compatibilidad Multi-navegador, Mobile 100% y Soporte para Zen Browser

El portfolio debe ser **100% compatible con dispositivos móviles** y funcionar de forma impecable en los **tres motores principales**: **Blink** (Chrome, Edge, Brave, Android), **WebKit** (Safari macOS e **iOS**, donde WebKit gobierna todos los navegadores) y **Gecko** (Firefox y **Zen Browser**).

### Reglas obligatorias para Mobile (100% compatible):
1. **Diseño *Mobile-First* y cero desbordamiento:** Maquetar primero para móvil (`320px`–`430px`) garantizando **cero scroll horizontal** en cualquier ancho de pantalla y buen comportamiento con barras dinámicas de móvil (`dvh` frente a `100vh`, `env(safe-area-inset-*)` cuando aplique).
2. **Ergonomía táctil (*Tap Targets*) y Teclado:** Botones, enlaces de navegación, selector de idioma, toggle de tema y campos del formulario con área táctil mínima de **`44x44px`** (WCAG 2.2) y tipos de input semánticos (`type="email"`, `autocomplete`, etc.) para facilitar el teclado móvil.
3. **Rendimiento en red y CPU móvil:** Mantener el peso de JS cercano a 0 KB por defecto garantiza carga instantánea incluso en conexiones 4G/móviles modestos.

### Reglas obligatorias para Zen Browser y Gecko:
1. **Protección frente a temas transparentes de Zen Browser:**
   * En Zen Browser es habitual usar temas transparentes (*Zen Mods* / `allow_transparent_browser`). Si una web no declara color de fondo explícito en la raíz, el lienzo queda transparente sobre el escritorio del usuario y el texto se vuelve ilegible.
   * **Invariante CSS:** Declarar **siempre** un `background-color` y `color` sólidos y explícitos tanto en `html` como en `body` para los modos **claro**, **oscuro** y **morado**, junto con `:root { color-scheme: light dark; }` (y `color-scheme: dark;` en la variante morada oscura) para que barras de scroll y controles nativos respeten el tema en los tres motores.
2. **Pestañas verticales y *Split View* (Vista Dividida):**
   * Zen Browser utiliza barra lateral vertical y fomenta dividir la ventana en dos pestañas paralelas (viewports de escritorio estrechos entre `550px` y `900px`).
   * **Invariante de Layout:** Usar diseño fluido (`clamp()`, CSS Grid/Flexbox adaptable) sin asumir saltos rígidos solo para móvil (`390px`) y monitor ancho (`1440px`). Ningún contenedor debe provocar scroll horizontal en anchos intermedios.
3. **Compatibilidad con Modo Lectura (*Reader View*):**
   * Zen y Firefox incorporan el motor *Readability* de Mozilla (`Ctrl+Alt+R`), al igual que Safari Reader.
   * **Invariante HTML:** Mantener marcado HTML5 estrictamente semántico (`<header>`, `<main>`, `<article>`, `<section>`, `<footer>`, jerarquía única de `<h1>` seguida de `<h2>`/`<h3>`).
4. **Estabilidad de Scroll y Transiciones (Baseline CSS):**
   * Usar `scrollbar-gutter: stable` en el contenedor raíz para evitar saltos horizontales de layout al cambiar entre páginas cortas y largas.
   * Estilizar barras de desplazamiento con propiedades estándar (`scrollbar-width: thin`, `scrollbar-color`) en lugar de depender exclusivamente de pseudo-elementos `-webkit-scrollbar`.
   * Las *View Transitions* de documento único (`document.startViewTransition` / `<ClientRouter />` de Astro) ya forman parte de **Baseline** (soportadas en Firefox 144+ y Zen moderno), pero deben degradar con elegancia y desactivarse automáticamente bajo `@media (prefers-reduced-motion: reduce)`.

---

## 4. Arquitectura Cerrada y Stack Tecnológico

### Decisiones de Arquitectura (4 dimensiones)
1. **Renderizado:** **Astro (SSG + Arquitectura de Islas Svelte)** — HTML estático pregenerado por defecto (~0 KB JS) con hidratación aislada únicamente donde existe estado en cliente.
2. **Comunicación:** **REST ligero + Esquema compartido Zod** — Endpoint HTTP semántico (`POST /api/contact` con respuestas JSON y códigos de estado estándar), tipado y validado en ambos extremos mediante un único esquema **Zod** en TypeScript (sin sobreingeniería de OpenAPI/Swagger para un solo endpoint).
3. **Backend e Infraestructura:** **Serverless / Edge (Cloudflare Pages Functions)** — Sin servidor permanente ni base de datos que mantener; lógica modularizada internamente (`validation`, `turnstile`, `mailer`) ejecutándose bajo demanda en el Edge.
4. **Repositorio:** **Repo único integrado** — Frontend, funciones Edge, diccionarios i18n y esquemas Zod conviven en un mismo repositorio Git para garantizar despliegues atómicos, tipos compartidos y cero fricción CORS.

### Stack Tecnológico e Invariantes de Implementación

| Capa | Tecnología | Reglas técnicas clave |
| :--- | :--- | :--- |
| **Core** | **Astro** + **TypeScript** (`strict`) | *Static-first* y *Zero-JS* por defecto. Usar *Content Layer API* (`src/content.config.ts`) con loaders y esquemas tipados. |
| **Islas UI** | **Svelte** (`@astrojs/svelte`) | Usar únicamente donde exista estado interactivo real en cliente (formulario de contacto, futuras mini-demos). Hidratar siempre con directivas diferidas (`client:visible` o `client:idle`), nunca bloquear el renderizado inicial sin motivo. |
| **Estilos** | **Tailwind CSS v4** (`@tailwindcss/vite`) | Configuración *CSS-first* en `src/styles/global.css` mediante `@import "tailwindcss";`, `@theme` y `@font-face` local para **JetBrains Mono**. |
| **Temas (Claro / Oscuro / Morado)** | CSS Variables + Script `is:inline` | Definir `@custom-variant dark (&:where(.dark, .dark *));` y `@custom-variant purple (&:where(.purple, .purple *));` (o atributo `data-theme="light|dark|purple"`) en Tailwind v4. Inyectar script síncrono `is:inline` en `<head>` que aplique el tema guardado (o preferencia del sistema para claro/oscuro, manteniendo **morado** como modo alternativo explícito) antes del pintado (cero *FOUC*) **y** re-ejecutarlo en el evento `astro:after-swap` al usar `<ClientRouter />`. |
| **Validación** | **Zod** | Validar tanto colecciones de contenido en tiempo de compilación como entradas del formulario en servidor. |
| **Infraestructura** | **Cloudflare Pages** + **Pages Functions** | Salida estática ultrarrápida combinada con endpoint Edge (`POST /api/contact`) mediante `@astrojs/cloudflare` o `/functions`. |
| **Anti-Spam** | **Cloudflare Turnstile** | Widget no intrusivo en cliente + validación obligatoria contra `https://challenges.cloudflare.com/turnstile/v0/siteverify` en servidor. |
| **Código QR** | **SVG estático / Build-time** | Integrar un código QR limpio y minimalista (en SVG nítido, sin librerías pesadas en cliente) para compartir el portfolio o contacto rápido desde móvil/CV; garantizar *quiet zone* y contraste alto también en modo oscuro para lectura fiable en cualquier cámara. |

---

## 5. Sistema Multi-idioma (`ca`, `es`, `en`, `it`, `de`)

* **Rutas por subdirectorio** (óptimo para autoridad de dominio y SEO): `/ca/`, `/es/`, `/en/`, `/it/`, `/de/`.
* **Paridad tipada:** Todos los diccionarios de interfaz y mensajes de formulario compartirán un único tipo/interfaz en TypeScript; el proyecto no debe compilar si falta una clave en cualquiera de los 5 idiomas.
* **Resiliencia ante expansión de texto:** Los textos en alemán (`de`) e italiano (`it`) pueden ocupar hasta un **25–35% más de longitud** que en inglés (`en`). Los botones, menús de navegación y selectores nunca deben tener anchos fijos (`width` rígido) ni truncar etiquetas críticas.

---

## 6. Buenas Prácticas de SEO Multilingüe y GEO (Generative Engine Optimization)

### 6.1. SEO Técnico Multilingüe
* **`hreflang` bidireccional obligatorio:** Cada página debe incluir en `<head>` enlaces `<link rel="alternate" hreflang="..." href="https://..." />` con **URLs absolutas** apuntando a las 5 variantes lingüísticas (incluida ella misma) más `hreflang="x-default"` (apuntando a `/en/` o selector raíz).
* **URLs canónicas autorreferenciadas** por cada idioma (`<link rel="canonical" ... />`), metadatos Open Graph (`og:locale`, `og:locale:alternate`) y generación automática de XML Sitemap multilingüe con `@astrojs/sitemap`.

### 6.2. GEO (Optimización para Motores Generativos y Agentes IA)
* **Estándar `/llms.txt` (y opcional `/llms-full.txt`):**
  * Servir `/public/llms.txt` en Markdown limpio resumiendo quién es Sebastián (`@NotABoolean`), stack principal, idiomas hablados, resumen de proyectos con enlaces directos y vías de contacto.
  * Referenciarlo en `<head>`: `<link rel="alternate" type="text/plain" title="LLMs.txt" href="/llms.txt" />`.
* **Unidades de Contenido Atómicas (*Atomic Content Units*):**
  * Los motores RAG/IA priorizan respuestas directas y datos verificables en las primeras frases de cada bloque.
  * Estructurar cada caso de estudio de forma explícita y extraíble en el HTML estático inicial: **1. Problema resuelto → 2. Stack y decisiones de arquitectura → 3. Resultados / métricas técnicas**.
* **Datos Estructurados Schema.org (`JSON-LD`) localizados:**
  * Incluir `inLanguage` acorde a la ruta activa.
  * Esquema `ProfilePage` con entidad principal `Person` (`name`, `jobTitle`, `url`, `knowsLanguage: ["ca", "es", "en", "it", "de"]`, `knowsAbout`, y `sameAs` enlazando explícitamente a `https://github.com/NotABoolean` y LinkedIn).
  * Esquema `SoftwareSourceCode` / `CreativeWork` en los proyectos destacados vinculando `codeRepository` al repositorio correspondiente en `https://github.com/NotABoolean`.
* **Gestión de Crawlers en `robots.txt`:**
  * Permitir explícitamente el rastreo a bots de búsqueda generativa: `GPTBot`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot` y `Google-Extended`.

---

## 7. Seguridad y Optimización (OWASP + Cloudflare Edge)

### 7.1. Cabeceras HTTP en `/public/_headers` (Cloudflare Pages)
* `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
* `X-Content-Type-Options: nosniff`
* `Referrer-Policy: strict-origin-when-cross-origin`
* `Permissions-Policy: geolocation=(), camera=(), microphone=(), payment=()`
* `Content-Security-Policy`:
  * Restringir orígenes por defecto (`default-src 'self'`), prohibir `'unsafe-eval'`, bloquear clickjacking con `frame-ancestors 'none'` y autorizar explícitamente el dominio de Cloudflare Turnstile (`https://challenges.cloudflare.com`) únicamente donde aplique.
  * **Despliegue seguro:** Validar primero con `Content-Security-Policy-Report-Only` para confirmar que no bloquea el script inline anti-FOUC ni Turnstile (usando hashes SHA-256 o nonces cuando corresponda) antes de pasar a modo estricto.

### 7.2. Higiene de Código y Formulario
* **Cero secretos en cliente:** `TURNSTILE_SECRET_KEY` y claves de envío de correo viven únicamente en variables de entorno cifradas de Cloudflare Pages/Workers.
* Enlaces externos siempre con `rel="noopener noreferrer"`.
* Auditoría de dependencias (`npm audit`) y lockfile íntegro.

---

## 8. Evolución Futura: Vídeos y Demos Interactivas de Proyectos (`github.com/NotABoolean`)

La arquitectura debe quedar preparada desde el inicio para incorporar en fases futuras demostraciones visuales o interactivas de los repositorios de [https://github.com/NotABoolean](https://github.com/NotABoolean) sin degradar el estilo *"menos es más"* ni el rendimiento:

### 8.1. Integración de Vídeos Demostrativos
* **Límite de plataforma (Cloudflare Pages 25 MiB):** Cloudflare Pages impone un máximo estricto de **25 MiB por archivo estático**.
  * Para clips cortos de demostración (5–15 s mostrando flujos clave de un proyecto): comprimir con FFmpeg eliminando la pista de audio (`-an`), objetivo **< 3–5 MB**, sirviendo doble formato: `<source src="...webm" type="video/webm">` (VP9/AV1) primero y `<source src="...mp4" type="video/mp4">` (H.264) como fallback universal para Safari/WebKit.
  * Si en el futuro se requiere un vídeo largo o en alta resolución que supere los 25 MiB, alojarlo en **Cloudflare R2** bajo subdominio propio (cero coste de transferencia saliente).
* **Carga diferida (*Facade Pattern*) y Accesibilidad:**
  * Nunca usar `preload="auto"` en vídeos fuera del *viewport*; usar `preload="none"`, imagen `poster` optimizada con dimensiones explícitas (`width`/`height` o `aspect-ratio` fijo para `CLS = 0`), `muted`, `playsinline` y carga perezosa mediante `IntersectionObserver` o botón explícito de reproducción.
  * **Respeto a `prefers-reduced-motion`:** Si el usuario tiene activada la reducción de movimiento en su sistema/navegador, desactivar cualquier `autoplay` y mostrar únicamente el `poster` con reproducción manual bajo demanda.

### 8.2. Pequeñas Demos Interactivas de Proyectos
* **Vía 1 — Isla Nativa en Svelte (Preferida por rendimiento y coherencia visual):**
  * Si la demo de un proyecto de `NotABoolean` (p. ej. un algoritmo, visualizador, parser, utilidad o interfaz) puede ejecutarse en el navegador sin backend pesado, encapsularla como componente `.svelte` dentro de `src/components/svelte/demos/` e hidratarla con **`client:visible`** (no descarga ni ejecuta JS hasta que el usuario desplaza la vista hasta el proyecto).
* **Vía 2 — Entorno Aislado (`<iframe>` Sandboxed):**
  * Si el proyecto de `NotABoolean` está desplegado como aplicación independiente y se desea incrustar una vista viva:
    * Cargarlo tras un botón *"Iniciar demo interactiva"* (*click-to-load facade*) con `loading="lazy"` para no lastrar la carga inicial.
    * Aislarlo obligatoriamente con el atributo `sandbox` de mínimo privilegio (ej. `sandbox="allow-scripts"`, evitando `allow-top-navigation` o permisos innecesarios).
    * Añadir explícitamente el dominio de la demo a la directiva `frame-src` de la `Content-Security-Policy` en `_headers`.

---

## 9. Estructura Prevista del Repositorio

```text
portfolio/
├── public/
│   ├── _headers              # Cabeceras HTTP Edge (HSTS, CSP, Permissions-Policy, etc.)
│   ├── robots.txt            # Reglas SEO + permiso explícito a crawlers GEO/IA
│   ├── llms.txt              # Mapa estructurado Markdown para agentes LLM
│   ├── fonts/                # JetBrains Mono v2.304 autoalojada (WOFF2 + OFL.txt)
│   └── media/                # Posters y futuros clips cortos (<25 MiB, WebM + MP4)
├── src/
│   ├── components/
│   │   ├── astro/            # Componentes semánticos zero-JS (Header, Footer, HeadSEO, ProjectCard)
│   │   └── svelte/           # Islas interactivas (ContactForm.svelte, demos/ futuras)
│   ├── content/
│   │   └── projects/         # Casos de estudio de github.com/NotABoolean validados con Zod
│   ├── i18n/                 # Diccionarios tipados (ca, es, en, it, de) y utilidades hreflang
│   ├── layouts/              # BaseLayout.astro (anti-FOUC + astro:after-swap, fondo explícito Zen)
│   ├── pages/
│   │   ├── [lang]/           # Páginas localizadas (/ca, /es, /en, /it, /de)
│   │   └── api/              # Endpoint POST /api/contact (Turnstile + Zod)
│   └── styles/
│       └── global.css        # Tailwind v4, color-scheme, tokens minimalistas, tipografía 65ch
├── astro.config.mjs          # Configuración Astro + Svelte + Tailwind v4 + Sitemap + i18n + Cloudflare
├── AGENTS.md                 # Esta especificación técnica y reglas para agentes
└── README.md                 # Presentación humana y concisa del proyecto
```

---

## 10. Hoja de Ruta de Implementación

- [x] **Fase 0 — Investigación y Arquitectura:** Investigación SEO/GEO, seguridad OWASP, compatibilidad multi-navegador/Zen Browser, estrategia de vídeos/demos futuras y separación documental en `README.md` + `AGENTS.md`.
- [ ] **Fase 1 — Contenido Base y Tokens Minimalistas:** Redactar bio real (*"¿Quién soy?"*), seleccionar los primeros repositorios de `https://github.com/NotABoolean` a documentar y fijar los tokens tipográficos (`JetBrains Mono` local) y de color (claro, oscuro y morado con contraste WCAG AA/AAA).
- [ ] **Fase 2 — Scaffolding y Base Multi-navegador:** Inicializar Astro + TypeScript + Tailwind v4 + Svelte + adaptador Cloudflare; implementar layout minimalista, protección de fondo para Zen Browser y selector de temas (`claro / oscuro / morado`) sin FOUC (`astro:after-swap`).
- [ ] **Fase 3 — Internacionalización (`ca`, `es`, `en`, `it`, `de`):** Configurar rutas localizadas, diccionarios tipados, selector minimalista y etiquetas `hreflang` + `x-default`.
- [ ] **Fase 4 — Casos de Estudio:** Maquetar proyectos con estructura extraíble para recruiters y GEO (*Problema → Arquitectura → Resultado*).
- [ ] **Fase 5 — Formulario Personalizado y Código QR:** Isla Svelte localizada + endpoint Edge con Zod y Cloudflare Turnstile, e integración del componente QR minimalista compatible con modo claro/oscuro.
- [ ] **Fase 6 — SEO, GEO, Seguridad y Verificación Multi-motor/Mobile:** Configurar `/llms.txt`, JSON-LD (`ProfilePage`, `Person`, `SoftwareSourceCode`), `_headers` (CSP), y probar al 100% en móvil (Android/iOS) y en Blink, WebKit y Gecko/Zen Browser (incluyendo *Split View*, modo lectura y temas transparentes).
- [ ] **Fase 7 (Futuro) — Vídeos y Demos Interactivas:** Incorporar clips optimizados (WebM/MP4 *facade*) o islas interactivas (`client:visible` / `iframe sandbox`) para proyectos seleccionados de `NotABoolean`.
