// Modo CONICS: cónicas incorporadas, sus coeficientes, gráfico, TRACE y G-SLV.
// Cada ecuación: coeficientes que pide, su caja en dos dimensiones y la cónica ya calculada
import { F35, LCD, chico, cls, coN, cruz7, linea, marco, nuevaLCD, ponG, px, rect, tinte, txt } from './lcd';
import { GRAF, ejes, gx, gy, lim, pxX, pxY } from './graficos';
import { ir } from './acciones';
import { W } from './resolucion';
import { CAS } from './cas';
import { barra } from './barra';
import { fr, hb, tb } from './cajas';
import { D, corto, fmt, guardar } from './datos';
import { pintaEd } from './editor';
import { abrirF, intento, menu, modo, ponAviso, ponCapa, ponModo } from './interfaz';
import { formulario } from './formularios';
import { F_ANG, F_DISP, F_EJES, ONOFF, cfg } from './setup';
import { MENU } from './menu';

const coFr = (a, b, s) => {
    const f = (v, k, q) => fr(tb('(' + v + '-' + k + ')²'), tb(q + '²'));
    const o = { w: 10, h: 7, a: 3, d: (x, y) => txt(s, x + 2, y) };
    return () =>
      hb(...(a === 'X' ? [f('X', 'H', 'A'), o, f('Y', 'K', 'B')] : [f('Y', 'K', 'A'), o, f('X', 'H', 'B')]), tb('=1'));
  },
  coTx = s => () => tb(s);
const CO_EC: any[][] = [
  ['AHK', coTx('X=A(Y-K)²+H'), (a, h, k) => coGira(coPar(a, k, h))],
  ['ABC', coTx('X=AY²+BY+C'), (a, b, c) => coGira(coPol(a, b, c))],
  ['AHK', coTx('Y=A(X-H)²+K'), (a, h, k) => coPar(a, h, k)],
  ['ABC', coTx('Y=AX²+BX+C'), (a, b, c) => coPol(a, b, c)],
  ['HKR', coTx('(X-H)²+(Y-K)²=R²'), (h, k, r) => coEli(h, k, r, r, true)],
  [
    'ABCD',
    coTx('AX²+AY²+BX+CY+D=0'),
    (a, b, c, d) => {
      const h = -b / (2 * a),
        k = -c / (2 * a),
        q = h * h + k * k,
        r2 = q - d / a;
      return coEli(h, k, r2 > 4e-15 * (q + Math.abs(d / a)) ? Math.sqrt(r2) : 0, null, true);
    },
  ],
  [
    'HKAB',
    coFr('X', 'Y', '+'),
    (h, k, a, b) => (Math.abs(b) > Math.abs(a) ? coGira(coEli(k, h, b, a)) : coEli(h, k, a, b)),
  ],
  ['HKAB', coFr('X', 'Y', '-'), (h, k, a, b) => coHip(h, k, a, b)],
  ['HKAB', coFr('Y', 'X', '-'), (h, k, a, b) => coGira(coHip(k, h, a, b))],
];
const coSt = () => {
    const s = D.conics && typeof D.conics === 'object' ? D.conics : (D.conics = {});
    if (!s.c || typeof s.c !== 'object') s.c = {};
    return s;
  },
  coVal = i =>
    [...CO_EC[i][0]].map((_, j) => {
      const v = (coSt().c[i] || [])[j];
      return Number.isFinite(v) ? v : 0;
    });
// Cónica: ys(x) y xs(y) dan los puntos de cada recta vertical u horizontal; gr es el gradiente; lo demás es para G-SLV.
// Se calcula con el eje focal sobre X (la parábola, sobre Y) y coGira intercambia X e Y para las otras.
const coBien = (...L) => {
    if (!L.every(Number.isFinite)) throw CAS.MA();
  },
  coR = v => (Math.abs(v) < 4e-15 ? 0 : Math.sqrt(v)),
  coPM = (c, d) => (Number.isNaN(d) ? [] : d ? [c - Math.abs(d), c + Math.abs(d)] : [c]),
  coLimpia = (v, e) => (Math.abs(v) < 1e-14 * e ? 0 : v);
function coParab(a, h, k, f, df, xs) {
  coBien(a, h, k, 1 / a);
  return {
    tipo: 'par',
    h,
    k,
    a,
    esc: Math.abs(h) + Math.abs(k) + Math.abs(0.25 / a),
    ys: x => [f(x)],
    xs,
    gr: x => [df(x), -1],
    foc: [[h, k + 0.25 / a]],
    ver: [[h, k]],
    ecc: 1,
    lr: Math.abs(1 / a),
    sim: ['X', h],
    dir: ['Y', k - 0.25 / a],
    ord: x => x,
  };
}
const coPar = (a, h, k) =>
  coParab(
    a,
    h,
    k,
    x => a * (x - h) ** 2 + k,
    x => 2 * a * (x - h),
    y => coPM(h, coR((y - k) / a)),
  );
const coPol = (a, b, c) =>
  coParab(
    a,
    -b / (2 * a),
    c - (b * b) / (4 * a),
    x => (a * x + b) * x + c,
    x => 2 * a * x + b,
    y => {
      const e = c - y,
        p = b * b,
        q = 4 * a * e,
        d = p - q;
      if (Math.abs(d) <= 4e-15 * (p + Math.abs(q))) return [-b / (2 * a)];
      if (d < 0) return [];
      const w = -(b + (b < 0 ? -1 : 1) * Math.sqrt(d)) / 2;
      return [w / a, e / w].sort((m, n) => m - n);
    },
  );
function coEli(h, k, a, b, cir?: any) {
  a = Math.abs(a);
  b = cir ? a : Math.abs(b);
  coBien(h, k, a, b, 1 / a, 1 / b);
  const m = b / a,
    e = Math.sqrt((1 - m) * (1 + m)),
    c = a * e;
  return {
    tipo: cir ? 'cir' : 'eli',
    h,
    k,
    a,
    b,
    r: a,
    esc: Math.abs(h) + Math.abs(k) + a,
    cerrada: true,
    ys: x => coPM(k, b * coR(1 - ((x - h) / a) ** 2)),
    xs: y => coPM(h, a * coR(1 - ((y - k) / b) ** 2)),
    gr: (x, y) => [((x - h) / a) * m, (y - k) / b],
    cen: [h, k],
    foc: c
      ? [
          [h - c, k],
          [h + c, k],
        ]
      : [[h, k]],
    ver: [
      [h - a, k],
      [h + a, k],
    ],
    ecc: e,
    ord: (x, y) => -Math.atan2((y - k) / b, (x - h) / a),
  };
}
function coHip(h, k, a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  const c = Math.hypot(a, b),
    m = b / a;
  coBien(h, k, c, m, 1 / m, 1 / a, 1 / b);
  return {
    tipo: 'hip',
    h,
    k,
    a,
    b,
    esc: Math.abs(h) + Math.abs(k) + c,
    ys: x => coPM(k, b * coR(((x - h) / a) ** 2 - 1)),
    xs: y => coPM(h, a * Math.hypot(1, (y - k) / b)),
    gr: (x, y) => [((x - h) / a) * m, -(y - k) / b],
    cen: [h, k],
    foc: [
      [h - c, k],
      [h + c, k],
    ],
    ver: [
      [h - a, k],
      [h + a, k],
    ],
    ecc: c / a,
    asi: [
      [h, k, 1, m],
      [h, k, 1, -m],
    ],
    rama: x => (x < h ? 0 : 1),
    ord: (x, y) => (x < h ? -y : y),
  };
}
const coGira = c => {
  const g = p => [p[1], p[0]],
    e = r => r && [r[0] === 'X' ? 'Y' : 'X', r[1]];
  return {
    ...c,
    gira: !c.gira,
    h: c.k,
    k: c.h,
    ys: c.xs,
    xs: c.ys,
    gr: (x, y) => g(c.gr(y, x)),
    cen: c.cen && g(c.cen),
    foc: c.foc.map(g),
    ver: c.ver.map(g),
    sim: e(c.sim),
    dir: e(c.dir),
    asi: c.asi && c.asi.map(([x, y, u, v]) => [y, x, v, u]),
    rama: c.rama && ((x, y) => c.rama(y, x)),
    ord:
      c.tipo === 'par'
        ? (x, y) => (c.a > 0 ? y : -y)
        : c.tipo === 'hip'
          ? x => x
          : (x, y) => -Math.atan2((y - c.h) / c.a, (x - c.k) / c.b),
  };
};
// Puntos visibles [x, y, i, j]: donde la curva es tendida se recorre por columnas y donde es empinada por filas, así no quedan cortes en ninguna ventana
function coPuntos(c) {
  const v = D.vw,
    sx = 126 / (v.xmax - v.xmin),
    sy = 62 / (v.ymax - v.ymin),
    o = [],
    cero = (q, s) => (Math.abs(q * s) < 1e-9 ? 0 : q),
    plot = D.cfg.draw === 'Plot';
  const pon = (x, y, col) => {
    const i = Math.round(pxX(x)),
      j = Math.round(pxY(y));
    if (!(i >= 0 && i < 127 && j >= 0 && j < 63)) return;
    const [a, b] = c.gr(x, y),
      dx = Math.abs(b) * sx,
      dy = Math.abs(a) * sy;
    if (plot ? col : col ? dy <= 1.2 * dx : dx <= 1.2 * dy) o.push([x, y, i, j]);
  };
  for (let i = 0; i < 127; i++) {
    const x = cero(gx(i), sx);
    c.ys(x).forEach(y => pon(x, cero(y, sy), true));
  }
  for (let j = 0; j < 63; j++) {
    const y = cero(gy(j), sy);
    c.xs(y).forEach(x => pon(cero(x, sx), y, false));
  }
  if (c.cerrada && !o.length && 2 * c.a * Math.max(sx, sy) < 4) {
    const [x, y] = c.ver[1],
      i = Math.round(pxX(x)),
      j = Math.round(pxY(y));
    if (i >= 0 && i < 127 && j >= 0 && j < 63) o.push([x, y, i, j]);
  }
  return o;
}
export let coDibuja = c => coPuntos(c).forEach(p => px(p[2], p[3]));
// Los de una rama, en el orden en que se recorre la curva y sin repetir punto de pantalla
const coRama = (c, r) =>
  coPuntos(c)
    .filter(p => !c.rama || c.rama(p[0], p[1]) === r)
    .map(p => [c.ord(p[0], p[1]), p])
    .sort((a, b) => a[0] - b[0])
    .map(q => q[1])
    .filter((p, i, L) => !i || p[2] !== L[i - 1][2] || p[3] !== L[i - 1][3]);
// Recta por (x0, y0) con dirección (u, v)
function coRecta(x0?, y0?, u?, v?) {
  const w = D.vw,
    dx = (Math.abs(u) * 126) / (w.xmax - w.xmin),
    dy = (Math.abs(v) * 62) / (w.ymax - w.ymin);
  if (!(dx + dy)) return;
  for (let k = 0; k < (dy <= dx ? 127 : 63); k++) {
    const i = dy <= dx ? k : Math.round(pxX(x0 + ((gy(k) - y0) * u) / v)),
      j = dy <= dx ? Math.round(pxY(y0 + ((gx(k) - x0) * v) / u)) : k;
    if (i >= 0 && i < 127 && j >= 0 && j < 63) px(i, j);
  }
}
const coEje = ([l, v]) => (l === 'X' ? coRecta(v, 0, 0, 1) : coRecta(0, v, 1, 0));

// Figura chica de la cónica y encabezado con la ecuación
function coIcono(i, x, y) {
  marco(x, y, 25, 15);
  const X = x + 12,
    Y = y + 7,
    t = (a, b, n, f) => {
      let p = null;
      for (let k = 0; k <= n; k++) {
        const q = f(a + ((b - a) * k) / n);
        if (p) linea(X + p[0], Y + p[1], X + q[0], Y + q[1]);
        p = q;
      }
    };
  linea(x, Y, x + 24, Y);
  linea(X, y, X, y + 14);
  if (i < 2) t(-5, 5, 10, s => [s * s * 0.6 - 5, s]);
  else if (i < 4) t(-8, 8, 16, s => [s, 4 - s * s * 0.15]);
  else if (i < 7) t(0, 2 * Math.PI, 24, s => [(i < 6 ? 5 : 9) * Math.cos(s), (i < 6 ? 5 : 4) * Math.sin(s)]);
  else
    for (const s of [-1, 1])
      if (i === 7) t(-5, 5, 10, q => [s * (4 + q * q * 0.3), q]);
      else t(-10, 10, 20, q => [q, s * (2 + q * q * 0.04)]);
}
const coCab = i => {
  rect(0, 0, W, 18, 0);
  const b = CO_EC[i][1]();
  b.d(1, b.h > 9 ? 0 : 5);
  coIcono(i, 103, 1);
};
F35['\uE020'] = [0, 5, 6, 4, 4];
F35['\uE021'] = [2, 5, 7, 4, 3]; // r y e minúsculas de los resultados
const coNum = v => {
  const s = fmt(v);
  return (s.length > 14 ? corto(v, 14) : s).replace('ᴇ', 'E');
};

export const CONICS = {
  nom: 'CONICS',
  i: 0,
  top: 0,
  draw() {
    txt('Conics Equation', 1, 0);
    const B = CO_EC.map(e => e[1]()),
      al = B.map(b => b.h + 2);
    if (this.top > this.i) this.top = this.i;
    while (al.slice(this.top, this.i + 1).reduce((a, b) => a + b, 0) > 47) this.top++;
    for (let k = this.top, y = 8; k < B.length && y + al[k] <= 57; y += al[k++]) {
      B[k].d(2, y + 1);
      if (k === this.i) for (let a = 0; a < 103; a++) for (let b = 0; b < al[k]; b++) if (y + b < 56) px(a, y + b, -1);
    }
    coIcono(this.i, 103, 10);
    barra([]);
  },
  key(c) {
    const n = CO_EC.length;
    if (c === 'UP') this.i = (this.i + n - 1) % n;
    if (c === 'DOWN') this.i = (this.i + 1) % n;
    if (c === 'EXE') this.coef();
    if (c === 'EXIT') ir(MENU);
  },
  GT() {
    intento(() => {
      this.coef();
      COGRAF.abrir(this.i);
    });
  },
  setup() {
    return [
      cfg('draw', 'Draw Type', [
        ['Con', 'Connect'],
        ['Plot', 'Plot'],
      ]),
      { ...cfg('slope', 'Slope', ONOFF), v: () => D.cfg.slope || 'Off' },
      F_ANG(['Deg', 'Rad', 'Gra']),
      ...F_EJES,
      F_DISP,
    ];
  },
  // Pantalla de coeficientes: es el formulario común con la ecuación arriba
  coef() {
    const i = this.i,
      v = coVal(i),
      C = [...CO_EC[i][0]].map((l, j) => [l, v[j]]),
      graba = () => {
        coSt().c[i] = C.map(q => q[1]);
        guardar();
      },
      dib = () => {
        graba();
        intento(() => COGRAF.abrir(i));
      };
    formulario('CONICS', C, () => {}, { alFijar: graba, F6: dib });
    const f = modo;
    f.GT = () => {
      if (f.fija()) dib();
    };
    f.draw = () => {
      coCab(i);
      C.forEach(([l, w], k) => {
        const y = 20 + k * 9,
          s = k === f.i;
        if (s && f.ed) {
          txt(l + '=', 1, y);
          pintaEd(f.ed, 14, y, 1);
          return;
        }
        if (s) rect(0, y - 1, W, 9, 1);
        txt(l + '=' + fmt(w), 1, y, s ? 0 : 1);
      });
      barra(['', '', '', '', '', '!DRAW']);
    };
  },
};

// Gráfico: el de GRPH·TBL (ZOOM, SKTCH, PICT, desplazamiento) con su propio TRACE y G-SLV
export const COGRAF = Object.assign(Object.create(GRAF), {
  nom: 'CONICA',
  buf: nuevaLCD(),
  limpio() {
    GRAF.limpio.call(this);
    this.cur = this.res = null;
  },
  abrir(i) {
    const c = CO_EC[i][2](...coVal(i));
    this.n = i;
    this.c = c;
    this.L = [0, 1].map(k => ({
      f: x => {
        const y = c.ys(x);
        return y[Math.min(k, y.length - 1)];
      },
    }));
    this.plano = null;
    this.vuelve = modo;
    ponCapa(null);
    this.limpio();
    this.pg = 0;
    this.orig = { ...D.vw };
    this.prev = null;
    ponModo(this);
    this.pinta();
  },
  firma: () => JSON.stringify([D.vw, D.cfg.draw, D.cfg.axes, D.cfg.grid, D.cfg.label]),
  pinta() {
    this.fi = this.firma();
    const s = LCD.slice();
    cls();
    try {
      ejes();
      tinte(0);
      coDibuja(this.c);
      tinte();
      this.buf.set(LCD);
    } finally {
      LCD.set(s);
    }
  },
  GT() {
    this.limpio();
    ponModo(this.vuelve);
  },
  draw() {
    if (this.fi !== this.firma()) {
      this.limpio();
      this.pinta();
    }
    if (this.pun || this.mar || this.msg) return GRAF.draw.call(this);
    ponG(this.buf);
    const cruz = (i, j) => {
        cruz7(i, j);
      },
      pie = (a, b?: any) => {
        rect(0, 56, W, 8, 0);
        chico(a, 0, 58);
        if (b) chico(b, 64, 58);
      };
    if (this.cur) {
      const [x, y, i, j] = this.cur.p,
        t = this.cur.t;
      if (j > 20) coCab(this.n);
      cruz(i, j);
      if (D.cfg.coord === 'On') pie('X=' + coN(x), 'Y=' + coN(y));
      if (D.cfg.slope === 'On') {
        const [a, b] = this.c.gr(x, y),
          m = -a / b,
          s = 'dY/dX=' + (Math.abs(m) < 1e12 ? coN(m || 0, 4) : 'ERROR');
        rect(0, 49, s.length * 4 + 1, 7, 0);
        chico(s, 0, 50);
      }
      if (t) {
        rect(W - t.length * 4 - 2, 49, t.length * 4 + 2, 7, 0);
        chico(t, W - t.length * 4 - 1, 50);
      }
    } else if (this.res) {
      const r = this.res,
        q = r.L[r.i];
      if (r.dib) r.dib();
      coCab(this.n);
      if (q && !q.s) cruz(Math.round(lim(pxX(q[0]))), Math.round(lim(pxY(q[1]))));
      if (q) {
        if (q.s) pie(q.s);
        else pie('X=' + coN(q[0]), 'Y=' + coN(q[1]));
      }
      rect(W - r.t.length * 4 - 2, 49, r.t.length * 4 + 2, 7, 0);
      chico(r.t, W - r.t.length * 4 - 1, 50);
    } else barra(this.pg ? ['PICT', '', '', '', '', '!▷'] : ['!TRACE', 'ZOOM', 'SKTCH', 'G-SLV', '!RE-G', '!▷']);
  },
  // TRACE: arranca en el punto más cercano al centro de la pantalla; con fin, EXE marca el punto (SKTCH)
  traza(t, fin) {
    const P = coPuntos(this.c).sort((a, b) => Math.abs(a[2] - 63) - Math.abs(b[2] - 63) || a[3] - b[3]);
    this.limpio();
    if (!P.length) {
      ponAviso('Not Found');
      return;
    }
    this.cur = { p: P[0], t, fin };
  },
  paso(d) {
    // un punto a lo largo de la curva; si sale de la pantalla, la ventana la sigue
    const c = this.c,
      r = c.rama && c.rama(this.cur.p[0], this.cur.p[1]),
      busca = L => {
        let k = 0,
          m = Infinity;
        L.forEach((q, i) => {
          const e = Math.hypot(pxX(q[0]) - pxX(this.cur.p[0]), pxY(q[1]) - pxY(this.cur.p[1]));
          if (e < m) {
            m = e;
            k = i;
          }
        });
        return k;
      },
      sig = L => {
        const k = busca(L) + d;
        return c.cerrada ? L[(k + L.length) % L.length] : L[k];
      };
    let L = coRama(c, r),
      q = sig(L);
    const [, , i, j] = this.cur.p,
      v = D.vw;
    if (q && Math.abs(q[2] - i) <= 3 && Math.abs(q[3] - j) <= 3) {
      this.cur.p = q;
      return;
    }
    const a = i <= 1 ? -1 : i >= 125 ? 1 : 0,
      b = j <= 1 ? 1 : j >= 61 ? -1 : 0;
    if (a || b) {
      const X = (((v.xmax - v.xmin) * 32) / 126) * a,
        Y = (((v.ymax - v.ymin) * 16) / 62) * b;
      v.xmin += X;
      v.xmax += X;
      v.ymin += Y;
      v.ymax += Y;
      this.pinta();
      L = coRama(c, r);
      if (L.length) q = sig(L) || L[busca(L)];
    }
    if (q) this.cur.p = q;
  },
  ver(t, L, dib) {
    if (!L.length) {
      ponAviso('Not Found');
      return;
    }
    this.limpio();
    this.res = { t, L, i: 0, dib };
  },
  mSolv() {
    const c = this.c,
      z = v => coLimpia(v, c.esc),
      P = L => L.map(p => p.map(z)),
      v1 = (l, v) => [{ s: l + '=' + coNum(v) }],
      pt = (n, t, L) => [n, () => this.ver(t, P(L))],
      ej = (n, t, e) => [n, () => this.ver(t, v1(e[0], z(e[1])), () => coEje(e))];
    const F = () => pt('Focus', 'FOCUS', c.foc),
      V = () => pt('Vertex', 'VERTEX', c.ver),
      C = () => pt('Center', 'CENTER', [c.cen]),
      E = ['e', () => this.ver('ECCENTRICITY', v1('\uE021', c.ecc))],
      X = [
        pt(
          'X-Icpt',
          'X-ICPT',
          c.xs(0).map(x => [x, 0]),
        ),
        pt(
          'Y-Icpt',
          'Y-ICPT',
          c.ys(0).map(y => [0, y]),
        ),
      ];
    abrirF(
      3,
      c.tipo === 'par'
        ? [
            F(),
            ej('Dirtrx', 'DIRECTRIX', c.dir),
            V(),
            ej('Sym', 'SYMMETRY', c.sim),
            ['Length', () => this.ver('LENGTH', v1('L', c.lr))],
            E,
            ...X,
          ]
        : c.tipo === 'cir'
          ? [C(), ['Radius', () => this.ver('RADIUS', v1('\uE020', c.r))], ...X]
          : c.tipo === 'eli'
            ? [F(), V(), C(), E, ...X]
            : [
                F(),
                V(),
                C(),
                ['Asympt', () => this.ver('ASYMPTOTES', [null], () => c.asi.forEach(a => coRecta(...a)))],
                E,
                ...X,
              ],
    );
  },
  mSketch() {
    // Tangnt, Normal e Invrse no son de una función de X: se marcan sobre la curva
    GRAF.mSketch.call(this);
    const c = this.c,
      recta = (t, n?: any) => () =>
        this.traza(t, ([x, y]) => {
          const [a, b] = c.gr(x, y);
          this.sobre(() => (n ? coRecta(x, y, a, b) : coRecta(x, y, -b, a)));
          this.limpio();
        }),
      M = {
        Tangnt: recta('TANGENT'),
        Normal: recta('NORMAL', true),
        Invrse: () => {
          this.limpio();
          this.sobre(() => coDibuja(coGira(c)));
        },
      };
    menu.items = menu.items.map(q => (M[q[0]] ? [q[0], M[q[0]]] : q));
  },
  key(c) {
    const u = this.cur,
      r = this.res,
      dx = { LEFT: -1, RIGHT: 1 }[c] || 0,
      base = () => GRAF.key.call(this, c);
    if ((u || r) && (c === 'EXIT' || c === 'AC')) return this.limpio();
    if (c === 'F6' || (this.pg && /^F/.test(c))) return base();
    if (c === 'F1') {
      if (u && !u.fin) return this.limpio();
      return this.traza();
    }
    if (c === 'F4') return this.mSolv();
    if (c === 'F5') {
      this.limpio();
      return this.pinta();
    }
    if (c === 'F2' || c === 'F3') return base();
    if (u) {
      if (dx) this.paso(dx);
      if ((c === 'UP' || c === 'DOWN') && this.c.rama) {
        const [x, y, i, j] = u.p,
          L = coRama(this.c, 1 - this.c.rama(x, y)),
          e = q => Math.hypot(q[2] - i, q[3] - j);
        if (L.length) u.p = L.reduce((a, b) => (e(b) < e(a) ? b : a));
      }
      if (c === 'EXE' && u.fin) u.fin(u.p);
      return;
    }
    if (r) {
      r.i = Math.max(0, Math.min(r.L.length - 1, r.i + dx));
      return;
    }
    base();
  },
});

// El dibujo moderno (color.ts) reemplaza estas funciones por las suyas. Devuelve las que había
export const cambiaConics = d => {
  const antes = { coDibuja };
  ({ coDibuja = coDibuja } = d);
  return antes;
};
