# rsebastian.dev

Portfolio de **Sebastián Tovar** (`developer @ Barcelona`).

## Estructura

- `src/data/` — Un archivo tipado por idioma (`es.ts`, `ca.ts`, `en.ts`, `it.ts`, `de.ts`), más `site.ts` (paletas, enlaces y metadatos). Edita esos archivos para cambiar los textos definitivos; `llms.txt`, `llms-full.txt` y JSON-LD se regeneran solos al compilar.
- `src/lib/hilo.ts` — Geometría determinista del hilo único (manzanas del Eixample, Diagonal a 26,7° y gato).
- `src/components/PortfolioApp.svelte` — Interfaz interactiva fiel al diseño cerrado.
- `public/cv/` — Coloca `sebastian-tovar.pdf` (o `sebastian-tovar-es.pdf`, `-ca.pdf`, `-en.pdf`, `-it.pdf`, `-de.pdf`). Mientras no exista el PDF, el nudo muestra el aviso `Falta el PDF`.

## Comandos

```sh
npm run dev      # levanta Astro en local
npm run build    # verifica tipos (astro check) y compila en dist/
npm run preview  # prueba dist/ en local con Wrangler
npm run deploy   # compila y despliega en Cloudflare Workers Static Assets
```
