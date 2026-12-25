import type { APIRoute } from 'astro';
import { DATOS_OBRAS, LANGUAGES, SITE, TEXTOS, getLocalePath } from '../data';

export const GET: APIRoute = () => {
  const es = TEXTOS.es;
  const languages = LANGUAGES.map(
    (code) => `- ${TEXTOS[code].nombre} (${code.toUpperCase()}): ${TEXTOS[code].nivel} — ${SITE.url}${getLocalePath(code)}`,
  ).join('\n');

  const projects = es.o
    .map((obra, i) => {
      const url = DATOS_OBRAS[i]?.href;
      return url ? `- [${obra[0]}](${url}): ${obra[1]}` : `- ${obra[0]}: ${obra[1]}`;
    })
    .join('\n');

  const body = `# ${SITE.name}

> ${SITE.signaturePlain} — ${es.h1[0]} ${es.h1[1]}

${es.intro}

- Alternate names: ${SITE.alternateNames.join(', ')}
- Location: ${SITE.location}
- Website: ${SITE.url}/
- Email: ${SITE.email}
- GitHub: ${SITE.github}
- LinkedIn: ${SITE.linkedin}
- Workshop: [${es.abrir}](${SITE.workshopUrl})

## Languages

${languages}

## ${es.h2}

${projects}

## Full version

See ${SITE.url}/llms-full.txt for all three explanations (child, client, engineer) and localized versions.
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
