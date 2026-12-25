import fs from 'node:fs';
import path from 'node:path';
import { LANGUAGES, type Lang } from '../data';

export function resolveCvUrls(): Partial<Record<Lang, string>> {
  const cvDir = path.resolve(process.cwd(), 'public', 'cv');
  const fallback = fs.existsSync(path.join(cvDir, 'sebastian-tovar.pdf'))
    ? '/cv/sebastian-tovar.pdf'
    : undefined;

  const map: Partial<Record<Lang, string>> = {};
  for (const lang of LANGUAGES) {
    const localizedFile = `sebastian-tovar-${lang}.pdf`;
    if (fs.existsSync(path.join(cvDir, localizedFile))) {
      map[lang] = `/cv/${localizedFile}`;
    } else if (fallback) {
      map[lang] = fallback;
    }
  }
  return map;
}
