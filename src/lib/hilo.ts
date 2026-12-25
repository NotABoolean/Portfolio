type Pt = readonly [number, number];

interface RoutePoint {
  p: Pt;
  x: number;
  k: number;
  salto?: boolean;
}

interface Piece {
  x: number;
  pts: Pt[];
  largo: number;
}

export interface JumpSegment {
  d: string;
  o: string;
}

export interface DrawingState {
  hilo: string;
  saltos: JumpSegment[];
  gato: string;
  ojoA: string;
  ojoB: string;
  negro: string;
  fin: number;
  misionIndex: number;
  sigue: string;
}

const rnd = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const suave = (t: number): number => t * t * (3 - 2 * t);
const lim = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

/* La Diagonal cruza la cuadrícula del Eixample a unos 26,7 grados. */
const PEND = Math.tan((26.7 * Math.PI) / 180);

const oct = (x: number, y: number, r: number, c: number): Pt[] =>
  [
    [-r + c, -r],
    [r - c, -r],
    [r, -r + c],
    [r, r - c],
    [r - c, r],
    [-r + c, r],
    [-r, r - c],
    [-r, -r + c],
  ].map((p) => [x + p[0], y + p[1]] as const);

const corta = (pts: Pt[], f: (p: Pt) => number): Pt[] => {
  const r: Pt[] = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    const u = f(a);
    const v = f(b);
    if (u >= 0) r.push(a);
    if ((u >= 0) !== (v >= 0)) {
      const k = u / (u - v);
      r.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    }
  });
  return r;
};

const area = (p: Pt[]): number =>
  Math.abs(
    p.reduce((s, a, i) => {
      const b = p[(i + 1) % p.length];
      return s + a[0] * b[1] - b[0] * a[1];
    }, 0),
  ) / 2;

/* Parte una manzana por la avenida y deja el patio en el trozo que lo contiene entero. */
const trozos = (x: number, y: number, r: number, x0: number, ancho: number) => {
  const lado = (s: number) => (p: Pt) =>
    s * (p[1] - (p[0] - x0) * PEND) * Math.cos(Math.atan(PEND)) - ancho / 2;
  const patio = oct(x, y, r * 0.46, r * 0.13);
  return [1, -1]
    .map((s) => ({
      pts: corta(oct(x, y, r, r * 0.36), lado(s)),
      patio: patio.every((p) => lado(s)(p) > r * 0.12) ? patio : null,
    }))
    .filter((q) => q.pts.length > 2 && area(q.pts) > r * r * 0.12);
};

const curva = (pts: Pt[], k: number | number[], abierta = false): string => {
  const n = pts.length;
  const f = (v: number) => v.toFixed(1);
  const K = (i: number) => (typeof k === 'number' ? k : k[i]);
  const g = (i: number) => (abierta ? pts[lim(i, 0, n - 1)] : pts[(i + n) % n]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < (abierta ? n - 1 : n); i++) {
    const a = g(i - 1);
    const b = g(i);
    const c = g(i + 1);
    const e = g(i + 2);
    const u = K(i) / 5;
    const v = K((i + 1) % n) / 5;
    d +=
      'C' +
      [
        b[0] + (c[0] - a[0]) * u,
        b[1] + (c[1] - a[1]) * u,
        c[0] - (e[0] - b[0]) * v,
        c[1] - (e[1] - b[1]) * v,
        c[0],
        c[1],
      ]
        .map(f)
        .join(' ');
  }
  return d + (abierta ? '' : 'Z');
};

const garabato = (x: number, W: number, H: number, ancho: number, s: number): Pt => {
  let mx = x + (rnd(s) - 0.5) * ancho;
  mx = mx < 10 ? 20 - mx : mx > W - 10 ? 2 * (W - 10) - mx : mx;
  return [mx, 6 + rnd(s * 1.7 + 5) * (H - 12)];
};

const GATO: Pt[] = [
  [24, 124], [17, 112], [17, 98], [22, 80], [27, 64], [28, 54], [24, 43],
  [24, 30], [25, 20], [25, 7], [25, 7], [33, 13], [41, 20], [50, 18],
  [59, 20], [67, 13], [75, 7], [75, 7], [75, 20], [76, 30], [76, 43],
  [72, 54], [73, 64], [78, 80], [82, 96], [82, 110], [76, 124], [50, 125],
].map((p) => [948 + p[0] * 1.55, 4 + p[1] * 1.55] as const);

const TGATO = [
  0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0, 0, 0.8, 0.8, 0.8,
  0.8, 0.8, 0, 0, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8,
];

/* La lista de puntos de todo el dibujo, en el orden en que los recorre el hilo. */
const RUTA: RoutePoint[] = [];
const PIEZAS: Piece[] = [];
for (let i = 0; i < 23; i++) {
  const col = Math.floor(i / 2);
  const sube = col % 2;
  const fila = i === 22 ? 0 : i % 2 ? 1 - sube : sube;
  const x = 38 + col * 78;
  const y = 64 + fila * 82;
  trozos(x, y, 35, 190, 15).forEach((q) => PIEZAS.push({ x, pts: q.pts, largo: 0 }));
}

/* El hilo entra por la esquina más cercana, rodea la pieza y sale hacia la siguiente sin cruzarla. */
const cerca = (pts: Pt[], o: Pt): number =>
  pts.reduce(
    (m, p, i) => (Math.hypot(p[0] - o[0], p[1] - o[1]) < Math.hypot(pts[m][0] - o[0], pts[m][1] - o[1]) ? i : m),
    0,
  );

let antes: Pt = [0, 0];
PIEZAS.forEach((z, i) => {
  const n = z.pts.length;
  const sig = i + 1 < PIEZAS.length ? PIEZAS[i + 1].pts : [GATO[0]];
  const fuera = sig.reduce<Pt>((s, p) => [s[0] + p[0] / sig.length, s[1] + p[1] / sig.length], [0, 0]);
  const e = cerca(z.pts, antes);
  const s = cerca(z.pts, fuera);
  const va = (s - e + n) % n;
  const vuelve = n - va;
  const pon = (j: number) => RUTA.push({ p: z.pts[((j % n) + n) % n], x: z.x, k: 0 });
  for (let j = 0; j <= n; j++) pon(e + j);
  if (va <= vuelve) {
    for (let j = 1; j <= va; j++) pon(e + j);
  } else {
    for (let j = 1; j <= vuelve; j++) pon(e - j);
  }
  z.largo = n + 1 + Math.min(va, vuelve);
  antes = z.pts[s];
});

const AVENIDA = (p: Pt): number => Math.abs(p[1] - (p[0] - 190) * PEND) * Math.cos(Math.atan(PEND));
let paso = 0;
PIEZAS.forEach((z) => {
  const a = paso ? RUTA[paso - 1].p : null;
  const b = RUTA[paso].p;
  if (a) {
    const dx = Math.abs(a[0] - b[0]);
    const dy = Math.abs(a[1] - b[1]);
    const medio: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    RUTA[paso].salto = !(dx + dy < 18 && Math.min(dx, dy) < 1.5 && AVENIDA(medio) > 14);
  }
  paso += z.largo;
});

const CORTE = RUTA.length;
GATO.concat([GATO[0]]).forEach((p, j) => RUTA.push({ p, x: 1040, k: TGATO[j % GATO.length] }));
const SUELTO: Pt[] = RUTA.map((r, j) => garabato(r.x, 1120, 200, 420, j + 3));

/* Dibuja el hilo entero y aparta los saltos, cada uno con su opacidad. */
const trazo = (pts: Pt[], k: number[], ts: number[]) => {
  const n = pts.length;
  const f = (v: number) => v.toFixed(1);
  const g = (i: number) => pts[lim(i, 0, n - 1)];
  const saltos: JumpSegment[] = [];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const a = g(i - 1);
    const b = g(i);
    const c = g(i + 1);
    const e = g(i + 2);
    const u = k[i] / 5;
    const v = k[i + 1] / 5;
    const s =
      'C' +
      [
        b[0] + (c[0] - a[0]) * u,
        b[1] + (c[1] - a[1]) * u,
        c[0] - (e[0] - b[0]) * v,
        c[1] - (e[1] - b[1]) * v,
        c[0],
        c[1],
      ]
        .map(f)
        .join(' ');
    if (!RUTA[i + 1].salto) {
      d += s;
      continue;
    }
    const o = 1 - Math.min(ts[i], ts[i + 1]);
    if (o > 0.01) saltos.push({ d: `M${f(b[0])} ${f(b[1])}${s}`, o: o.toFixed(2) });
    d += `M${f(c[0])} ${f(c[1])}`;
  }
  return { d, saltos };
};

export function clampH(v: number): number {
  return lim(v, 0, 1000);
}

export function computeDrawing(h: number): DrawingState {
  const en = (q: number) => suave(lim(((h / 1000) * 1.24 - q / 1120) / 0.24, 0, 1));
  const k: number[] = [];
  const ts: number[] = [];
  const pts: Pt[] = RUTA.map((r, j) => {
    const t = en(r.x);
    k.push(1 - t + r.k * t);
    ts.push(t);
    return [SUELTO[j][0] + (r.p[0] - SUELTO[j][0]) * t, SUELTO[j][1] + (r.p[1] - SUELTO[j][1]) * t];
  });
  let misionIndex = 0;
  for (let i = 0; i < 23; i++) {
    if (en(38 + Math.floor(i / 2) * 78) > 0.9) misionIndex++;
  }
  const fin = en(1040);
  const dibujo = trazo(pts, k, ts);
  return {
    hilo: dibujo.d,
    saltos: dibujo.saltos,
    gato: curva(pts.slice(CORTE), k.slice(CORTE), true),
    ojoA: (37.3 + 2.2 * fin).toFixed(2),
    ojoB: (58.3 + 2.2 * fin).toFixed(2),
    negro: lim((fin - 0.9) * 10, 0, 1).toFixed(2),
    fin,
    misionIndex,
    sigue: `calc((100% - max(100%, 660px)) * ${(h / 1000).toFixed(3)})`,
  };
}
