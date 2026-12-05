import { LANGUAGES, type Lang } from '../i18n/ui';

const STORAGE_KEY = 'portfolio-lang';

function isValidLang(value: string | null | undefined): value is Lang {
  return Boolean(value && (LANGUAGES as readonly string[]).includes(value));
}

export function normalizeLang(raw: string | null | undefined): Lang | null {
  if (!raw) return null;
  const lower = raw.toLowerCase().trim();
  if (isValidLang(lower)) return lower;
  const base = lower.split('-')[0];
  return isValidLang(base) ? base : null;
}

export function detectBrowserLanguage(): Lang {
  if (typeof navigator === 'undefined') return 'en';
  const candidates = Array.isArray(navigator.languages) && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language];

  for (const candidate of candidates) {
    const match = normalizeLang(candidate);
    if (match) return match;
  }
  return 'en';
}

class LanguageStore {
  current = $state<Lang>('en');
  initialized = $state(false);

  init(): Lang {
    if (typeof window === 'undefined') return this.current;

    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }

    const initial = normalizeLang(stored) ?? detectBrowserLanguage();
    this.set(initial, false);
    this.initialized = true;
    return initial;
  }

  set(next: Lang, persist = true): void {
    this.current = next;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
    if (persist && typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('portfolio:lang-change', { detail: { lang: next } })
      );
    }
  }
}

export const languageState = new LanguageStore();
