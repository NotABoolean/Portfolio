import type { APIRoute } from 'astro';
import { DATOS_OBRAS, LANGUAGES, SITE, TEXTOS, getLocalePath } from '../data';

export const GET: APIRoute = () => {
  const sections = LANGUAGES.map((code) => {
    const t = TEXTOS[code];
    const explanations = t.quien
      .map((audience, i) => `- **${t.como} ${audience}:** ${t.cuento[i]}`)
      .join('\n');
    const projects = t.o
      .map((obra, i) => {
        const url = DATOS_OBRAS[i]?.href;
        return url ? `- [${obra[0]}](${url}): ${obra[1]}` : `- ${obra[0]}: ${obra[1]}`;
      })
      .join('\n');

    return `## ${t.nombre} (${code.toUpperCase()} — ${t.nivel})

URL: ${SITE.url}${getLocalePath(code)}

### ${t.h1[0]} ${t.h1[1]}

${t.intro} ${t.pista}

### ${t.como}…

${explanations}

Workshop: [${t.abrir}](${SITE.workshopUrl})

### ${t.h2}

${projects}`;
  }).join('\n\n---\n\n');

  const body = `# ${SITE.name} — Full Reference

> ${SITE.signaturePlain}

- Name: ${SITE.name}
- Alternate names: ${SITE.alternateNames.join(', ')}
- Location: ${SITE.location}
- Email: ${SITE.email}
- GitHub: ${SITE.github}
- LinkedIn: ${SITE.linkedin}
- Workshop: ${SITE.workshopUrl}

---

${sections}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
