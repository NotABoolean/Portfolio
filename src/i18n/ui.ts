
// src/i18n/ui.ts
export const LANGUAGES = ['en', 'ca', 'es', 'de', 'it'] as const;
export type Lang = (typeof LANGUAGES)[number];

export interface LanguageMeta {
  code: Lang;
  label: string;
  heroHook: string;
}

export const LANGUAGE_META: Record<Lang, LanguageMeta> = {
  en: {
    code: 'en',
    label: 'English',
    heroHook: 'Need a solution',
  },
  ca: {
    code: 'ca',
    label: 'Català',
    heroHook: 'Necessites una solució?',
  },
  es: {
    code: 'es',
    label: 'Español',
    heroHook: '¿Necesitas una solución?',
  },
  de: {
    code: 'de',
    label: 'Deutsch',
    heroHook: 'Brauchst du eine Lösung?',
  },
  it: {
    code: 'it',
    label: 'Italiano',
    heroHook: 'Hai bisogno di una soluzione?',
  },
};

export interface UIStrings {
  skipLink: string;
  navProjects: string;
  navAbout: string;
  navContact: string;
  themeLight: string;
  themeDark: string;
  themePurple: string;
  formName: string;
  formEmail: string;
  formMessage: string;
  formSubmit: string;
  // ...añade aquí el resto de claves de maqueta/index.html
}

export const ui: Record<Lang, UIStrings> = {
  ca: {
    skipLink: 'Salta al contingut principal',
    navProjects: 'Projectes',
    navAbout: 'Sobre mi',
    navContact: 'Contacte',
    themeLight: 'Clar',
    themeDark: 'Fosc',
    themePurple: 'Morat',
    formName: 'Nom',
    formEmail: 'Correu electrònic',
    formMessage: 'Missatge',
    formSubmit: 'Enviar missatge',
  },
  es: { 
    skipLink: 'Saltar al contenido principal',
    navProjects: 'Proyectos',
    navAbout: 'Sobre mi',
    navContact: 'Contacto',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    themePurple: 'Morado', //Borrar cuando añada el icono svg, si es que lo hago 
    formName: 'Nombre',
    formEmail: 'Correo electronico',
    formMessage: 'Mensaje',
    formSubmit: 'Enviar mensaje', 
},
  en: { 
    skipLink: 'Saltar al contenido principal',
    navProjects: 'Proyectos',
    navAbout: 'Sobre mi',
    navContact: 'Contacto',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    themePurple: 'Morado', //Borrar cuando añada el icono svg, si es que lo hago 
    formName: 'Nombre',
    formEmail: 'Correo electronico',
    formMessage: 'Mensaje',
    formSubmit: 'Enviar mensaje', 
   },
  it: { 
    skipLink: 'Saltar al contenido principal',
    navProjects: 'Proyectos',
    navAbout: 'Sobre mi',
    navContact: 'Contacto',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    themePurple: 'Morado', //Borrar cuando añada el icono svg, si es que lo hago 
    formName: 'Nombre',
    formEmail: 'Correo electronico',
    formMessage: 'Mensaje',
    formSubmit: 'Enviar mensaje', 
  },
  de: { 
    skipLink: 'Saltar al contenido principal',
    navProjects: 'Proyectos',
    navAbout: 'Sobre mi',
    navContact: 'Contacto',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    themePurple: 'Morado', //Borrar cuando añada el icono svg, si es que lo hago 
    formName: 'Nombre',
    formEmail: 'Correo electronico',
    formMessage: 'Mensaje',
    formSubmit: 'Enviar mensaje', 
   },
};

export function useTranslations(lang: Lang): UIStrings {
  return ui[lang];
}