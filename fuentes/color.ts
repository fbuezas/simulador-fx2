// Dibujo de la pantalla HD: letras lisas, curvas finas y color. Reemplaza las funciones de dibujo de lcd.ts, cajas.ts y los modos; la geometría es la de la 2.0.
import { BASIC } from './basic';
import {
  F35,
  F35m,
  F57,
  LCD,
  cambiaLcd,
  chico,
  cruz7,
  ctx,
  cuadroS,
  encendida,
  lienzo,
  linea,
  marco,
  ponG,
  px,
  rect,
  txt,
} from './lcd';
import { barra, cambiaBarra } from './barra';
import { ROT } from './rotulos';
import { cambiaCajas, pr, raiz } from './cajas';
import {
  cambiaGraficos,
  curva,
  dibujaFn,
  ejes,
  gx,
  gy,
  lim,
  pictPone,
  pictSto,
  pxX,
  pxY,
  sombra,
  trazaArea,
  trazaInversa,
} from './graficos';
import { cambiaConics, coDibuja } from './conics';
import { APPS, MENU, cambiaMenu } from './menu';
import { H, NH, NW, S, W } from './resolucion';
import { D } from './datos';
import { capa, menu } from './interfaz';
import { PRGM } from './prgm';
import { CONTORNOS, ICONOS3 } from './letras';

// Se cargan todas al arrancar, una encima de otra, y al final quedan puestas las clásicas. instala() cambia un juego por el otro
const JUEGOS: { cambia: (d) => any; clasico: any; moderno: any }[] = [];
const juego = cambia => {
  const j = { cambia, clasico: {}, moderno: {} };
  JUEGOS.push(j);
  return d => {
    const antes = cambia(d);
    for (const k in d) if (!(k in j.clasico)) j.clasico[k] = antes[k];
    Object.assign(j.moderno, d);
  };
};
const conLcd = juego(cambiaLcd),
  conCajas = juego(cambiaCajas),
  conGraficos = juego(cambiaGraficos),
  conConics = juego(cambiaConics),
  conBarra = juego(cambiaBarra),
  conMenu = juego(cambiaMenu),
  conMENU = juego(d => {
    const antes = { draw: MENU.draw };
    Object.assign(MENU, d);
    return antes;
  });

const PAL = [
  '#ffffff',
  '#1b2430',
  '#1f5fd0',
  '#d42a35',
  '#12904a',
  '#e8780c',
  '#8e3cc4',
  '#0a94a8',
  '#a56a10',
  '#8a97a8',
  '#c3ccd8',
  '#dfe7f1',
  '#1d5fc4',
  '#d3e2fb',
  '#fbd7d9',
  '#cdeedb',
  '#fde3c6',
  '#ead9f7',
  '#c9eef3',
  '#f1e0c2',
  '#0f2f63',
  '#eef3fa',
];
const C_INK = 1,
  C_ROJO = 3,
  C_NAR = 5,
  C_EJE = 9,
  C_GRIS = 10,
  C_LINEA = 11,
  C_ACENTO = 12,
  C_SUAVE = 13,
  C_NOCHE = 20,
  C_TECLA = 21;
const SERIE = [2, 3, 4, 5, 6, 7, 8]; // color de cada función; el relleno de una es su color + 11
let tinta = C_INK,
  sinHi = false,
  cProg = C_INK; // cProg: el color de la orden de Basic que se está ejecutando
const colorM = m => (m === 1 ? tinta : m);
const enBajo = f => {
    const a = sinHi;
    sinHi = true;
    try {
      return f();
    } finally {
      sinHi = a;
    }
  },
  conTinta = (c, f) => {
    const a = tinta;
    tinta = c;
    try {
      return f();
    } finally {
      tinta = a;
    }
  };
conLcd({
  tinte: k => {
    tinta = k === undefined ? C_INK : SERIE[k % SERIE.length];
  },
});
// c < 0 pasa a negativo; si no, pinta
function bloque(x, y, w, h, c) {
  if (sinHi) return;
  let x1 = Math.min(NW, Math.round(x + w)),
    y1 = Math.min(NH, Math.round(y + h));
  x = Math.max(0, Math.round(x));
  y = Math.max(0, Math.round(y));
  if (x1 <= x) return;
  const b = LCD.hi;
  for (let j = y; j < y1; j++)
    if (c < 0) for (let i = j * NW + x, f = j * NW + x1; i < f; i++) b[i] ^= 128;
    else b.fill(c, j * NW + x, j * NW + x1);
}
const px0 = px;
conLcd({
  px: (x, y, m = 1) => {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const k = y * W + x;
    LCD[k] = m < 0 ? LCD[k] ^ 1 : m;
    bloque(x * S, y * S, S, S, colorM(m));
  },
});
conLcd({ cls: () => LCD.fill(0) });
const recta0 = rect;
conLcd({
  rect: (x, y, w, h, m) => {
    enBajo(() => recta0(x, y, w, h, m));
    const a = Math.trunc(x),
      b = Math.trunc(y);
    bloque(
      a * S,
      b * S,
      w * S,
      h * S,
      m === 1 && tinta === C_INK && w >= 4 && h >= 5 ? (w > 40 && h > 20 ? C_GRIS : C_ACENTO) : colorM(m),
    );
  },
});
const borde = (x, y, w, h, g, c) => {
  bloque(x, y, w, g, c);
  bloque(x, y + h - g, w, g, c);
  bloque(x, y, g, h, c);
  bloque(x + w - g, y, g, h, c);
};
const marco0 = marco;
conLcd({
  marco: (x, y, w, h) => {
    enBajo(() => marco0(x, y, w, h));
    bloque(x * S, y * S, w * S, h * S, 0);
    borde(x * S, y * S, w * S, h * S, 4, C_ACENTO);
  },
});
const cuadroS0 = cuadroS;
conLcd({
  cuadroS: (x, y, w, h) => {
    enBajo(() => cuadroS0(x, y, w, h));
    bloque(x * S + 6, y * S + 6, w * S, h * S, C_GRIS);
    bloque(x * S, y * S, w * S, h * S, 0);
    borde(x * S, y * S, w * S, h * S, 4, C_ACENTO);
  },
});

// ---------- letras ----------
// Un dibujo de puntos pasa a trazo redondeado: cada punto se une con sus vecinos; donde hay cuatro juntos se rellena
function suaviza(on, w, h, r) {
  const o = new Uint8Array(w * S * h * S),
    q = (i, j) => i >= 0 && j >= 0 && i < w && j < h && on(i, j),
    W2 = w * S,
    H2 = h * S;
  const trazo = (a, b, c, d) => {
    // cápsula entre los centros de dos puntos
    a = (a + 0.5) * S;
    b = (b + 0.5) * S;
    c = (c + 0.5) * S;
    d = (d + 0.5) * S;
    const u = c - a,
      v = d - b,
      n = u * u + v * v;
    for (let y = Math.max(0, Math.floor(Math.min(b, d) - r)); y < Math.min(H2, Math.max(b, d) + r); y++)
      for (let x = Math.max(0, Math.floor(Math.min(a, c) - r)); x < Math.min(W2, Math.max(a, c) + r); x++) {
        const p = x + 0.5 - a,
          s = y + 0.5 - b,
          t = n ? Math.max(0, Math.min(1, (p * u + s * v) / n)) : 0;
        if ((p - t * u) ** 2 + (s - t * v) ** 2 <= r * r) o[y * W2 + x] = 1;
      }
  };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++)
      if (q(i, j)) {
        trazo(i, j, i, j);
        const e = q(i + 1, j),
          s = q(i, j + 1);
        if (e) trazo(i, j, i + 1, j);
        if (s) trazo(i, j, i, j + 1);
        if (q(i + 1, j + 1) && !e && !s) trazo(i, j, i + 1, j + 1);
        if (q(i - 1, j + 1) && !q(i - 1, j) && !s) trazo(i, j, i - 1, j + 1);
        if (e && s && q(i + 1, j + 1))
          for (let y = 0; y < S; y++)
            for (let x = 0; x < S; x++) o[(j * S + (S >> 1) + y) * W2 + i * S + (S >> 1) + x] = 1;
      }
  return { o, w: W2, h: H2 };
}
function estampa(g, x, y, c, y1 = NH) {
  if (sinHi) return;
  if (g.m) {
    x -= g.m;
    y -= g.m;
  }
  const b = LCD.hi;
  for (let j = 0; j < g.h; j++) {
    const v = y + j;
    if (v < 0 || v >= y1) continue;
    for (let i = 0; i < g.w; i++)
      if (g.o[j * g.w + i]) {
        const u = x + i;
        if (u >= 0 && u < NW) {
          if (c < 0) b[v * NW + u] ^= 128;
          else b[v * NW + u] = c;
        }
      }
  }
}
const triangulo = (...P) => {
  const w = 5 * S,
    h = 8 * S,
    o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (
        P.every(([a, b], k) => {
          const [c, d] = P[(k + 1) % 3];
          return (c - a * 1) * ((y + 0.5) / S - b) - (d - b) * ((x + 0.5) / S - a) >= 0;
        })
      )
        o[y * w + x] = 1;
  return { o, w, h };
};
const TRIANG = {
  '▶': [
    [1, 0.8],
    [4.4, 3.5],
    [1, 6.2],
  ],
  '◀': [
    [4, 0.8],
    [4, 6.2],
    [0.6, 3.5],
  ],
  '◢': [
    [5, 2],
    [5, 7],
    [0, 7],
  ],
};
const LETRAS = new Map(),
  dibujo = (k, f) => {
    let g = LETRAS.get(k);
    if (!g)
      LETRAS.set(
        k,
        (g = CONTORNOS[k]
          ? contorno(CONTORNOS[k], k[0] === 'R' ? 160 : k[0] === '5' ? 40 : 24, k[0] === '5' ? 64 : 40)
          : f()),
      );
    return g;
  };
// Letra de contorno: se pinta una vez y queda en puntos finos; m es el margen para lo que sobresale del casillero
const contorno = (d, w, h, t?: any) => {
  const l = document.createElement('canvas');
  l.width = w += 16;
  l.height = h += 16;
  const c = l.getContext('2d');
  c.translate(8, 8);
  if (d) c.fill(new Path2D(d));
  if (t) {
    c.lineWidth = 6;
    c.lineCap = c.lineJoin = 'round';
    c.stroke(new Path2D(t));
  }
  const p = c.getImageData(0, 0, w, h).data,
    o = new Uint8Array(w * h);
  for (let i = 0; i < o.length; i++) o[i] = p[i * 4 + 3] > 127 ? 1 : 0;
  return { o, w, h, m: 8 };
};
const txt0 = txt;
conLcd({
  txt: (s, x, y, m = 1, clip = H) => {
    const fin = enBajo(() => txt0(s, x, y, m, clip));
    if (!sinHi)
      for (const c of s) {
        if (x > -6 && x < W && c !== ' ') {
          const g = F57[c] || F57['?'];
          estampa(
            dibujo(
              '5' +
                (c > '\uFF00' && c < '\uFF5F' ? String.fromCharCode(c.charCodeAt(0) - 0xfee0) : c === 'ᴱ' ? 'E' : c),
              () => (TRIANG[c] ? triangulo(...TRIANG[c]) : suaviza((i, j) => (g[i] >> j) & 1, 5, 8, 3.2)),
            ),
            Math.round(x * S),
            Math.round(y * S),
            colorM(m),
            Math.min(NH, clip * S),
          );
        }
        x += 6;
      }
    return fin;
  },
});
const chico0 = chico;
conLcd({
  chico: (s, x, y, m = 1) => {
    const fin = enBajo(() => chico0(s, x, y, m)),
      min = /^([XY]t?|r)n$/.test(s);
    if (!sinHi)
      for (const c of min ? s : s.toUpperCase()) {
        const n = min && F35m[c],
          g = n || F35[c];
        if (g)
          estampa(
            dibujo((n ? 'm' : '3') + c, () => suaviza((i, j) => (g[j] >> (2 - i)) & 1, 3, 5, 2.6)),
            Math.round(x * S),
            Math.round(y * S),
            colorM(m),
          );
        x += 4;
      }
    return fin;
  },
});
conMenu({
  mapa: (s, w, x, y, t = C_INK) => {
    const c = Math.ceil(w / 4),
      d = c * 4 - w,
      h = Math.floor(s.length / c);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++)
        if ((parseInt(s[j * c + ((i + d) >> 2)], 16) >> (3 - ((i + d) & 3))) & 1) enBajo(() => px(x + i, y + j));
    estampa(
      dibujo('M' + s, () =>
        suaviza((i, j) => (parseInt(s[j * c + ((i + d) >> 2)], 16) >> (3 - ((i + d) & 3))) & 1, w, h, 3),
      ),
      x * S,
      y * S,
      t,
    );
  },
});
// Un resultado de la sesión anterior se guardó como puntos: se vuelve a alisar
conLcd({
  puntosEn: (f, x, y) => {
    enBajo(() => {
      for (let k = 0; k < f.P.length; k += 3) px(x + f.P[k], y + f.P[k + 1], f.P[k + 2]);
    });
    if (!f.g) {
      const w = Math.ceil(f.w) + 4,
        h = Math.ceil(f.h) + 4,
        P = new Set();
      for (let k = 0; k < f.P.length; k += 3) P.add((f.P[k + 1] + 2) * w + f.P[k] + 2);
      f.g = suaviza((i, j) => P.has(j * w + i), w, h, 3);
    }
    estampa(f.g, Math.round((x - 2) * S), Math.round((y - 2) * S), tinta);
  },
});

// ---------- trazos ----------
// Segmento en puntos finos con lápiz redondo de ancho g; se recorta a la pantalla para no recorrer lo que no se ve
function pluma(x0, y0, x1, y1, g, c) {
  if (sinHi) return;
  const r = g / 2;
  let a = 0,
    b = 1;
  const dx = x1 - x0,
    dy = y1 - y0;
  for (const [p, q] of [
    [-dx, x0 + g],
    [dx, NW + g - x0],
    [-dy, y0 + g],
    [dy, NH + g - y0],
  ]) {
    if (!p) {
      if (q < 0) return;
    } else {
      const t = q / p;
      if (p < 0) a = Math.max(a, t);
      else b = Math.min(b, t);
    }
  }
  if (a > b || !Number.isFinite(dx + dy)) return;
  const X0 = x0 + a * dx,
    Y0 = y0 + a * dy,
    u = (b - a) * dx,
    v = (b - a) * dy,
    n = Math.max(1, Math.ceil(Math.max(Math.abs(u), Math.abs(v)))),
    B = LCD.hi,
    F = [];
  for (let j = -Math.ceil(r); j <= Math.ceil(r); j++) {
    const k = Math.floor(Math.sqrt(Math.max(-1, (r + 0.2) ** 2 - j * j)));
    if (k >= 0) F.push([j, k]);
  }
  for (let k = 0; k <= n; k++) {
    const x = Math.floor(X0 + (u * k) / n),
      y = Math.floor(Y0 + (v * k) / n);
    for (const [j, w] of F) {
      const t = y + j;
      if (t < 0 || t >= NH) continue;
      const i0 = Math.max(0, x - w),
        i1 = Math.min(NW, x + w + 1);
      if (i0 < i1) B.fill(c, t * NW + i0, t * NW + i1);
    }
  }
}
const cen = v => (v + 0.5) * S,
  GROSOR = 5;
const linea0 = linea;
conLcd({
  linea: (x0, y0, x1, y1, m = 1) => {
    if (m < 0) return linea0(x0, y0, x1, y1, m);
    enBajo(() => linea0(x0, y0, x1, y1, m));
    pluma(cen(x0), cen(y0), cen(x1), cen(y1), GROSOR, colorM(m));
  },
});
// Curva con ocho valores por punto de los de antes
const curva0 = curva;
conGraficos({
  curva: f => {
    enBajo(() => curva0(f));
    if (sinHi) return;
    const plot = D.cfg.draw === 'Plot';
    let a = null,
      i0 = 0;
    for (let k = 0; k <= 126 * S; k += plot ? S : 1) {
      const i = k / S,
        y = f(gx(i));
      let p = null;
      if (Number.isFinite(y)) {
        p = lim(pxY(y));
        if (plot) pluma(cen(i), cen(p), cen(i), cen(p), 6, tinta);
        else {
          const salto = a !== null && ((a < 0 && p > 62) || (a > 62 && p < 0));
          if (a !== null && !salto) pluma(cen(i0), cen(a), cen(i), cen(p), GROSOR, tinta);
        }
      }
      a = p;
      i0 = i;
    }
  },
});
const relleno = () => (tinta >= 2 && tinta <= 8 ? tinta + 11 : C_SUAVE);
const pintaVacio = (i, j, c) => {
  const k = j * NW + i;
  if (i >= 0 && i < NW && j >= 0 && j < NH && (!LCD.hi[k] || LCD.hi[k] === C_LINEA)) LCD.hi[k] = c;
};
const ejes0 = ejes;
conGraficos({
  ejes: () => {
    const c = tinta;
    tinta = C_EJE;
    try {
      enBajo(ejes0);
      const v = D.vw,
        x0 = cen(pxX(0)),
        y0 = cen(pxY(0)),
        C = D.cfg,
        X = NW - S,
        Y = NH - S,
        hx = x0 >= 0 && x0 < X,
        hy = y0 >= 0 && y0 < Y;
      const marcas = (a, b, s, f) => {
        if (s > 0 && (b - a) / s < 64) for (let k = Math.ceil(a / s - 1e-9); k <= b / s + 1e-9; k++) f(k * s);
      };
      if (C.grid === 'On') {
        marcas(v.xmin, v.xmax, v.xscl, x => bloque(cen(pxX(x)) - 1, 0, 2, Y, C_LINEA));
        marcas(v.ymin, v.ymax, v.yscl, y => bloque(0, cen(pxY(y)) - 1, X, 2, C_LINEA));
      }
      if (C.axes === 'On') {
        if (hy) {
          bloque(0, y0 - 1.5, X, 3, C_EJE);
          marcas(v.xmin, v.xmax, v.xscl, x => bloque(cen(pxX(x)) - 1, y0 - 8, 2, 16, C_EJE));
        }
        if (hx) {
          bloque(x0 - 1.5, 0, 3, Y, C_EJE);
          marcas(v.ymin, v.ymax, v.yscl, y => bloque(x0 - 8, cen(pxY(y)) - 1, 16, 2, C_EJE));
        }
      }
      if (C.label === 'On') {
        const a = Math.round(pxX(0)),
          b = Math.round(pxY(0));
        if (hy) chico('X', 123, Math.max(0, b - 7));
        if (hx) chico('Y', Math.min(122, a + 3), 0);
        if (hx && hy) chico('O', Math.max(0, a - 5), Math.min(57, b + 3));
      }
    } finally {
      tinta = c;
    }
  },
});
const dibujaFn0 = dibujaFn;
conGraficos({
  dibujaFn: y =>
    conTinta(SERIE[(y.i || 0) % SERIE.length], () => {
      if (y.c === undefined) return dibujaFn0(y);
      enBajo(() => dibujaFn0(y));
      const i = cen(lim(pxX(y.c)));
      pluma(i, 0, i, NH - S, GROSOR, tinta);
    }),
});
const sombra0 = sombra;
conGraficos({
  sombra: L => {
    enBajo(() => sombra0(L));
    const Q = L.filter(y => /^Y[<>≤≥]/.test(y.ty));
    if (!Q.length || sinHi) return;
    const c = SERIE[(Q[0].i || 0) % SERIE.length] + 11;
    for (let i = 0; i < NW - S; i++) {
      let a = 0,
        b = NH - S;
      for (const q of Q) {
        const v = q.f(gx(i / S - 0.5));
        if (!Number.isFinite(v)) {
          b = -1;
          break;
        }
        const j = cen(lim(pxY(v)));
        if ('>≥'.includes(q.ty[1])) b = Math.min(b, j);
        else a = Math.max(a, j);
      }
      for (let j = Math.ceil(a); j < b; j++) pintaVacio(i, j, c);
    }
  },
});
conGraficos({
  trazaRecta: (f, x, norm) =>
    conTinta(C_ROJO, () => {
      const h = 1e-5 * Math.max(1, Math.abs(x)),
        m = (f(x + h) - f(x - h)) / (2 * h),
        y0 = f(x);
      if (norm && Math.abs(m) < 1e-9) return linea(pxX(x), 0, pxX(x), 62);
      const k = norm ? -1 / m : m;
      curva(t => y0 + k * (t - x));
    }),
});
const trazaInversa0 = trazaInversa;
conGraficos({ trazaInversa: f => conTinta(SERIE[4], () => trazaInversa0(f)) });
const area = (f, x0, x1) => {
  const y0 = cen(lim(pxY(0)));
  for (let i = Math.max(0, Math.round(cen(x0))); i <= Math.min(NW - S - 1, cen(x1)); i++) {
    const v = f(gx(i / S - 0.5));
    if (!Number.isFinite(v)) continue;
    const y = cen(lim(pxY(v)));
    for (let j = Math.max(0, Math.ceil(Math.min(y, y0))); j <= Math.min(NH - S - 1, Math.max(y, y0)); j++)
      pintaVacio(i, j, C_SUAVE);
  }
};
const trazaArea0 = trazaArea;
conGraficos({
  trazaArea: (f, a, b) => {
    enBajo(() => trazaArea0(f, a, b));
    if (!sinHi) area(f, pxX(Math.min(a, b)), pxX(Math.max(a, b)));
  },
});
const cruz0 = cruz7;
conLcd({
  cruz7: (i, j) => {
    enBajo(() => cruz0(i, j));
    const x = cen(i + 1),
      y = cen(j + 1);
    for (const [g, c] of [
      [9, 0],
      [4, C_ROJO],
    ]) {
      pluma(x - 26, y, x - 9, y, g, c);
      pluma(x + 9, y, x + 26, y, g, c);
      pluma(x, y - 26, x, y - 9, g, c);
      pluma(x, y + 9, x, y + 26, g, c);
    }
    pluma(x, y, x, y, 5, C_ROJO);
  },
});
const ponG0 = ponG;
conLcd({
  ponG: b => {
    const h = LCD.hi;
    for (let y = 1; y < H; y++) Uint8Array.prototype.set.call(LCD, b.subarray((y - 1) * W, y * W - 1), y * W + 1);
    for (let i = 0; i < W; i++) LCD[i] = 0;
    for (let y = 0; y < H; y++) LCD[y * W] = 0;
    h.fill(0, 0, S * NW);
    for (let y = S; y < NH; y++) {
      h.set(b.hi.subarray((y - S) * NW, (y - S + 1) * NW - S), y * NW + S);
      h.fill(0, y * NW, y * NW + S);
    }
  },
});
// Dibujar sobre otra imagen: se cambia la parte fina de lugar en vez de copiarla
conLcd({
  enImagen: (buf, f) => {
    const s = Uint8Array.prototype.slice.call(LCD),
      h = LCD.hi,
      pon = Uint8Array.prototype.set;
    pon.call(LCD, buf);
    LCD.hi = buf.hi;
    try {
      if (buf === PRGM.gb) conTinta(cProg, f);
      else f();
      pon.call(buf, LCD);
    } finally {
      buf.hi = LCD.hi;
      pon.call(LCD, s);
      LCD.hi = h;
    }
  },
});

// Cónicas: por columnas donde la curva es tendida y por filas donde es empinada, como en la 2.0 pero con ocho pasos por punto
const coDibuja0 = coDibuja;
conConics({
  coDibuja: c => {
    enBajo(() => coDibuja0(c));
    if (sinHi) return;
    const v = D.vw,
      sx = 126 / (v.xmax - v.xmin),
      sy = 62 / (v.ymax - v.ymin),
      plot = D.cfg.draw === 'Plot',
      q = plot ? S : 1;
    const pon = (x, y, col) => {
      const [a, b] = c.gr(x, y),
        dx = Math.abs(b) * sx,
        dy = Math.abs(a) * sy,
        i = cen(pxX(x)),
        j = cen(pxY(y));
      if (i < NW - S && j < NH - S && (plot ? col : col ? dy <= 1.2 * dx : dx <= 1.2 * dy))
        pluma(i, j, i, j, plot ? 7 : GROSOR, tinta);
    };
    for (let k = 0; k <= 126 * S; k += q) {
      const x = gx(k / S);
      c.ys(x).forEach(y => pon(x, y, true));
    }
    if (!plot)
      for (let k = 0; k <= 62 * S; k++) {
        const y = gy(k / S);
        c.xs(y).forEach(x => pon(x, y, false));
      }
  },
});

// ---------- fórmulas ----------
conCajas({
  fr: (n, d) => {
    const w = Math.max(n.w, d.w) + 2;
    return {
      w: w + 1,
      h: n.h + d.h + 3,
      a: n.h + 1,
      d: (x, y) => {
        n.d(x + ((w - n.w + 1) >> 1), y);
        enBajo(() => {
          for (let i = 0; i < w; i++) px(x + i, y + n.h + 1);
        });
        pluma(x * S + 2, cen(y + n.h + 1), (x + w) * S - 2, cen(y + n.h + 1), 4, tinta);
        d.d(x + ((w - d.w + 1) >> 1), y + n.h + 3);
      },
    };
  },
});
const raiz0 = raiz;
conCajas({
  raiz: (c, i) => {
    const b = raiz0({ ...c, d() {} }, i);
    return {
      ...b,
      d: (x, y) => {
        enBajo(() => b.d(x, y));
        if (i) {
          chico(i, x, y + Math.max(0, c.h - 9));
          x += 4;
        }
        const h = c.h + 1,
          P = [
            [0, h - 3],
            [2, h],
            [5, 0],
            [5 + c.w, 0],
          ];
        for (let k = 1; k < 4; k++)
          pluma(cen(x + P[k - 1][0]), cen(y + P[k - 1][1]), cen(x + P[k][0]), cen(y + P[k][1]), 4, tinta);
        c.d(x + 7, y + 2);
      },
    };
  },
});
const pr0 = pr;
conCajas({
  pr: (c, l = '(', r = ')') => {
    const b = pr0(c, l, r);
    if (c.h <= 8) return b;
    const v = pr0({ ...c, d() {} }, l, r);
    return {
      ...b,
      d: (x, y) => {
        enBajo(() => v.d(x, y));
        const h = c.h - 1;
        for (const [q, s] of [
          [x + 3, -1],
          [x + c.w + 5, 1],
        ]) {
          const P =
            l === '['
              ? [
                  [-1, 0],
                  [1, 0],
                  [1, h],
                  [-1, h],
                ]
              : l === '{'
                ? [
                    [0, 0],
                    [1, 1],
                    [1, h / 2 - 1],
                    [2.5, h / 2],
                    [1, h / 2 + 1],
                    [1, h - 1],
                    [0, h],
                  ]
                : Array.from({ length: 13 }, (_, k) => [2.2 * Math.sin((Math.PI * k) / 12) ** 0.7, (h * k) / 12]);
          P.forEach(
            (p, k) =>
              k && pluma(cen(q + s * P[k - 1][0]), cen(y + P[k - 1][1]), cen(q + s * p[0]), cen(y + p[1]), 5, tinta),
          );
        }
        c.d(x + 5, y);
      },
    };
  },
});

// ---------- barra, menú principal e imágenes ----------
const barra0 = barra;
conBarra({
  barra: L => {
    enBajo(() => barra0(L));
    if (capa)
      L = capa.pags[capa.p]
        .map(x => (x ? (Array.isArray(x[1]) ? '' : '!') + x[0] : ''))
        .concat(Array(6).fill(''))
        .slice(0, capa.pags.length > 1 ? 5 : 6)
        .concat(capa.pags.length > 1 ? '!▷' : '');
    bloque(0, 56 * S, NW, 8 * S, 0);
    L.forEach((s, i) => {
      if (!s) return;
      const dir = s[0] === '!';
      if (dir) s = s.slice(1);
      const x = i * 21 * S,
        y = 56 * S + 3,
        w = 21 * S - 3,
        h = 8 * S - 4,
        ab = menu && menu.sube && menu.f === i,
        f = ab ? C_NAR : dir ? C_TECLA : C_NOCHE,
        m = ab || !dir ? 0 : C_NOCHE;
      bloque(x + 2, y, w - 4, h, f);
      bloque(x, y + 2, w, h - 4, f);
      if (dir) {
        borde(x + 1, y, w - 2, h, 2, C_GRIS);
      }
      if (ROT[s])
        estampa(
          dibujo('R' + s, () => suaviza((b, j) => (ROT[s][j] >> (19 - b)) & 1, 20, 5, 2.6)),
          x + 2,
          y + 2 * S,
          m,
        );
      else chico(s, i * 21 + Math.max(1, (20 - s.length * 4 + 1) >> 1) - 0.25, 58.4, m);
    });
  },
});
const C_APP = {
  RUN·MAT: 2,
  STAT: 4,
  GRPH·TBL: 3,
  DYNA: 5,
  RECUR: 6,
  CONICS: 7,
  EQUA: 2,
  PRGM: 4,
  CAS: 3,
  ALGEBRA: 5,
  TUTOR: 6,
  LINK: 7,
  MEMORY: 8,
  SYSTEM: 1,
  'DIFF EQ': 2,
};
// El número de la esquina va aparte, en un cuadrado de 7 × 7
const icono = (k, x, y, c, f) => {
  estampa(
    dibujo('I' + k, () => contorno(ICONOS3[k][1], 29 * S, 18 * S, ICONOS3[k][0])),
    x * S,
    y * S,
    c,
  );
  bloque((x + 21.6) * S, (y + 10.6) * S, 7 * S, 7 * S, c);
  chico('123456789ABCDEF'[k], x + 23.6, y + 11.6, f);
};
const menu0 = MENU.draw;
conMENU({
  draw() {
    enBajo(() => menu0.call(this));
    bloque(0, 0, NW, 7 * S, C_NOCHE);
    {
      const s = 'MAIN MENU';
      chico(s, 64 - s.length * 2, 1, 0);
    }
    APPS.forEach(([n], k) => {
      const f = (k >> 2) - this.f;
      if (f < 0 || f > 2) return;
      const x = (k % 4) * 30,
        y = 7 + f * 19,
        c = C_APP[n] || 1,
        el = k === this.i,
        a = x * S + 4,
        b = y * S + 4,
        w = 30 * S - 8,
        h = 19 * S - 6;
      bloque(a, b, w, h, el ? c : c > 1 && c < 9 ? c + 11 : C_LINEA);
      icono(k, x + 1, y + 1, el ? 0 : c, el ? c : 0);
      if (el) borde(a, b, w, h, 4, C_NOCHE);
    });
    if (this.f + 3 < Math.ceil(APPS.length / 4)) txt('↓', 121, 56);
    if (this.f) txt('↑', 121, 8);
  },
});
// Las imágenes guardan también la versión fina, comprimida por tramos iguales: color y largo en base 36
const pictSto0 = pictSto;
conGraficos({
  pictSto: (k, buf) => {
    const h = buf.hi,
      T = [];
    for (let i = 0; i < h.length;) {
      let j = i;
      while (j < h.length && h[j] === h[i]) j++;
      T.push(h[i].toString(36) + '.' + (j - i).toString(36));
      i = j;
    }
    (D.pictHi = D.pictHi || {})[k] = T.join(' ');
    pictSto0(k, buf);
  },
});
const pictPone0 = pictPone;
conGraficos({
  pictPone: k => {
    const t = D.pictHi && D.pictHi[k];
    if (!t) return pictPone0(k);
    enBajo(() => pictPone0(k));
    if (sinHi) return;
    let i = 0;
    for (const r of t.split(' ')) {
      const [c, n] = r.split('.').map(x => parseInt(x, 36));
      if (c) LCD.hi.fill(c, i, i + n);
      i += n;
    }
  },
});

// ---------- a la pantalla ----------
let imagen = null,
  fina = null,
  ancho = 0;
const RGB = new Uint32Array(256);
PAL.forEach((c, i) => {
  const v = parseInt(c.slice(1), 16),
    a = x => ((255 << 24) | ((x & 255) << 16) | (((x >> 8) & 255) << 8) | (x >> 16)) >>> 0;
  RGB[i] = a(v);
  RGB[i | 128] = a(parseInt((i ? '#ffffff' : PAL[C_ACENTO]).slice(1), 16));
});
// Se arma en 1024×512 y se reduce, con buen filtro, a los puntos reales que ocupa el lienzo: así las letras no salen dentadas
const mide = () => {
  ancho = Math.max(256, Math.min(NW, Math.round((lienzo.clientWidth || 512) * (window.devicePixelRatio || 1)))) & ~1;
};
window.addEventListener('resize', () => {
  ancho = 0;
});
conLcd({
  volcar: () => {
    if (!fina) {
      fina = document.createElement('canvas');
      fina.width = NW;
      fina.height = NH;
      imagen = fina.getContext('2d').createImageData(NW, NH);
      imagen.p = new Uint32Array(imagen.data.buffer);
    }
    if (!ancho) mide();
    if (lienzo.width !== ancho) {
      lienzo.width = ancho;
      lienzo.height = ancho / 2;
    }
    lienzo.style.background = lienzo.style.borderColor = encendida ? '#ffffff' : '#20242a';
    if (!encendida) {
      ctx.fillStyle = '#20242a';
      ctx.fillRect(0, 0, lienzo.width, lienzo.height);
      return;
    }
    const p = imagen.p,
      h = LCD.hi;
    for (let i = 0; i < h.length; i++) p[i] = RGB[h[i]];
    fina.getContext('2d').putImageData(imagen, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(fina, 0, 0, lienzo.width, lienzo.height);
  },
});
conLcd({ paraCopiar: () => fina || lienzo });
// Los colores de Basic (Orange, Green y Blue), que en la 2.0 no hacen nada, acá pintan
// En la pantalla de texto cada letra recuerda su color
conLcd({ celda: c => (cProg === C_INK || c === ' ' ? c : Object.assign(new String(c), { color: cProg })) });
conLcd({
  fila: (l, y) => {
    txt(l.map(c => (c.color ? ' ' : c)).join(''), 1, y);
    l.forEach((c, i) => {
      if (c.color) conTinta(c.color, () => txt(String(c), 1 + i * 6, y));
    });
  },
});
const COL_B = { Orange: C_NAR, Green: 4, Blue: 2 };
conLcd({
  colorProg: c => {
    cProg = COL_B[c] || C_INK;
  },
});

/** Pone el dibujo moderno o el clásico. Lo que ya estaba en la pantalla lo repinta dibujo.ts. */
export function instala(v: boolean) {
  for (const j of JUEGOS) j.cambia(v ? j.moderno : j.clasico);
  sinHi = !v;
  BASIC.colores = v;
  ancho = 0;
  if (v || !lienzo) return;
  lienzo.width = 640;
  lienzo.height = 320;
  lienzo.style.background = lienzo.style.borderColor = '';
}
