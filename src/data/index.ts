import { ca } from './ca';
import { de } from './de';
import { en } from './en';
import { es } from './es';
import { it } from './it';
import { SITE } from './site';
import type { Lang, LocaleContent } from './types';

export * from './site';
export * from './types';

export const LANGUAGES: readonly Lang[] = ['es', 'ca', 'en', 'it', 'de'];
export const DEFAULT_LANG: Lang = 'es';

export const TEXTOS: Record<Lang, LocaleContent> = {
  es,
  ca,
  en,
  it,
  de,
};

export const OG_LOCALES: Record<Lang, string> = {
  es: 'es_ES',
  ca: 'ca_ES',
  en: 'en_US',
  it: 'it_IT',
  de: 'de_DE',
};

export function isLang(value: string | null | undefined): value is Lang {
  return value != null && (LANGUAGES as readonly string[]).includes(value);
}

export function getLocalePath(lang: Lang): string {
  return lang === DEFAULT_LANG ? '/' : `/${lang}/`;
}

export function getLangFromPathname(pathname: string): Lang {
  const seg = pathname.split('/').filter(Boolean)[0];
  return isLang(seg) ? seg : DEFAULT_LANG;
}

export function getPageTitle(lang: Lang): string {
  const t = TEXTOS[lang];
  return `${SITE.signaturePlain} — ${t.h1[0]} ${t.h1[1]}`;
}

export function getPageDescription(lang: Lang): string {
  const t = TEXTOS[lang];
  return `${t.h1[0]} ${t.h1[1]} ${t.intro}`;
}
