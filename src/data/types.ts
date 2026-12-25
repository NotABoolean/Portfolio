export type Lang = 'es' | 'ca' | 'en' | 'it' | 'de';

export type PaletteId =
  | 'blanco'
  | 'tinta'
  | 'oscuro'
  | 'contraste'
  | 'morado'
  | 'lila'
  | 'panot'
  | 'taxi'
  | 'buganvilla';

export interface Palette {
  fondo: string;
  tinta: string;
  hilo: string;
  acento: string;
  panel: string;
  panelTinta: string;
  raya: string;
  barra: string;
  barraTinta: string;
  barraHilo: string;
  ojo: string;
  ojoBorde: string;
  grosor: number;
}

export interface LocaleContent {
  nombre: string;
  nivel: string;
  nav: readonly [string, string];
  h1: readonly [string, string];
  intro: string;
  pista: string;
  mision: string;
  inicio: readonly [string, string];
  fin: readonly [string, string];
  m: ReadonlyArray<readonly [string, string]>;
  como: string;
  quien: readonly [string, string, string];
  cuento: readonly [string, string, string];
  abrir: string;
  h2: string;
  o: ReadonlyArray<readonly [string, string]>;
  cv: string;
  cvNo: string;
  correo: string;
  correoSi: string;
  botonColor: string;
  botonIdioma: string;
  barra: string;
  dibujo: string;
  paletas: readonly [string, string, string, string, string, string, string, string, string];
}

export interface ProjectMeta {
  lleno: string;
  href?: string;
}
