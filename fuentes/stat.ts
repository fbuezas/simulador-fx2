// Modo STAT: editor de listas, gráficos estadísticos, 1 y 2 variables, regresiones, tests, intervalos y distribuciones.
import type { Modo } from './tipos';
import {
  F35,
  F57,
  LCD,
  chico,
  cls,
  coN,
  cruz7,
  cuadroS,
  linea,
  marco,
  nuevaLCD,
  ponG,
  px,
  rect,
  tinte,
  txt,
} from './lcd';
import { RUN } from './run';
import { GRAF, GRPH, VK, activas, curva, ejes, gx, lim, pxX, pxY } from './graficos';
import { ir } from './acciones';
import { W } from './resolucion';
import { CAS } from './cas';
import { BASIC } from './basic';
import { barra } from './barra';
import { tb } from './cajas';
import { D, K, corto, entorno, fmt, guardar } from './datos';
import { Ed, pintaEd } from './editor';
import {
  SUB,
  abrirF,
  conPos,
  evalNum,
  expan,
  intento,
  menu,
  modo,
  opciones,
  pedir,
  ponAlpha,
  ponAviso,
  ponCapa,
  ponModo,
} from './interfaz';
import { L_ANGL, L_CPLX, L_HYP, L_LIST, L_NUM, L_PROB, oOPTN, oVARS } from './listas';
import { MATS } from './matrices';
import { PRGM } from './prgm';
import { F_ANG, F_DISP, F_EJES, F_GRAF } from './setup';
import { MENU } from './menu';

Object.assign(F57, {
  '\uE010': [69, 41, 17, 41, 69],
  '\uE011': [13, 81, 81, 81, 61],
  '\uE012': [136, 82, 33, 82, 136],
  ŷ: [24, 162, 161, 162, 120],
  '\uE014': [124, 22, 21, 22, 8],
  '\uE015': [8, 8, 8, 0, 124],
  σ: [56, 68, 76, 52, 4],
  β: [124, 42, 42, 20, 0],
  ρ: [112, 40, 36, 36, 24],
  χ: [68, 40, 16, 40, 68],
  '▫': [0, 28, 20, 28, 0],
  '•': [0, 24, 24, 0, 0],
  Ρ: F57.P,
  Ԛ: F57.Q,
  Ʀ: F57.R,
});
Object.assign(F35, { '\uE000': [2, 0, 2, 2, 2], '\uE001': [3, 4, 2, 1, 6], '\uE002': [2, 7, 2, 2, 1] });
const stXM = '\uE010',
  stYM = '\uE011',
  stXH = '\uE012',
  stPH = '\uE014',
  stN1 = 'σn\uE015';
// ---------- estado ----------
const stDef = () => ({
  g: [0, 1, 2].map(i => ({ t: 'Scat', x: 1, y: 2, f: 0, m: 0, on: !i })),
  gi: 0,
  c: { x1: 1, f1: 0, x2: 1, y2: 2, f2: 0 },
  wind: 'Auto',
  resid: 0,
  file: 1,
  arch: {},
  reg: null,
  uno: null,
  av: {},
});
export const stD = () => {
  const d = stDef(),
    s = D.stat;
  if (!s || typeof s !== 'object' || !Array.isArray(s.g)) return (D.stat = d);
  for (const k in d) if (s[k] === undefined) s[k] = d[k];
  return s;
};
const stLista = k => D.listas[k] || (D.listas[k] = []),
  stNo = (m?: any) => {
    throw CAS.MA(m);
  };
// Valor recortado a n caracteres sin redondear, como en las pantallas de resultados
const stFmt = (v, n = 10) => {
  if (!Number.isFinite(v)) return 'ERROR';
  const s = fmt(v);
  if (s.length <= n) return s;
  const [m, e] = s.split('ᴇ');
  if (e) return m.slice(0, n - 1 - e.length).replace(/\.$/, '') + 'ᴇ' + e;
  return s.includes('.') && s.indexOf('.') <= n ? s.slice(0, n).replace(/\.?0*$/, '') : s;
};
const stTxt = v => String(+v.toPrecision(14)).replace('e+', 'ᴇ').replace('e', 'ᴇ'),
  stPeq = v => corto(Array.isArray(v) ? v[0] : (v ?? 0), 6).replace('ᴇ', 'E');
const stEnt = v => Number.isInteger(v) && v > 0;
// Datos: comprueba largos y frecuencias. X, Y y F quedan como vectores de números.
export function stDatos(x, y, f) {
  const X = stLista(x),
    Y = y ? stLista(y) : null,
    F = f ? stLista(f) : null;
  if (!X.length || (Y && !Y.length) || (F && !F.length)) stNo('No Data');
  if ((Y && Y.length !== X.length) || (F && F.length !== X.length)) stNo('Dim ERROR');
  if ([X, Y, F].some(L => L && L.some(v => typeof v !== 'number' || !Number.isFinite(v))) || (F && !F.every(stEnt)))
    stNo('Ma ERROR');
  return { X: X.slice(), Y: Y && Y.slice(), F: F ? F.slice() : X.map(() => 1) };
}
// ---------- estadísticos ----------
const stOrd = (V, F) => V.map((v, i) => [v, F[i]]).sort((a, b) => a[0] - b[0]),
  stKes = (O, k) => {
    for (const [v, f] of O) {
      if (k < f) return v;
      k -= f;
    }
    return O[O.length - 1][0];
  };
const stMed = (O, a = 0, b = O.reduce((s, o) => s + o[1], 0)) => {
  const m = a + b - 1;
  return (stKes(O, Math.floor(m / 2)) + stKes(O, Math.ceil(m / 2))) / 2;
}; // mediana de los lugares a..b−1
const stSum = (V, F) => {
  let n = 0,
    s = 0,
    q = 0;
  V.forEach((v, i) => {
    n += F[i];
    s += F[i] * v;
    q += F[i] * v * v;
  });
  const m = s / n;
  let c = 0;
  V.forEach((v, i) => {
    c += F[i] * (v - m) ** 2;
  });
  return { n, m, s, q, c, sn: Math.sqrt(c / n), sn1: n > 1 ? Math.sqrt(c / (n - 1)) : NaN };
};
function stUno(X, F) {
  const u = stSum(X, F),
    O = stOrd(X, F),
    h = Math.floor(u.n / 2),
    c = new Map();
  O.forEach(([v, f]) => c.set(v, (c.get(v) || 0) + f));
  const mf = Math.max(...c.values());
  return Object.assign(u, {
    min: O[0][0],
    max: O[O.length - 1][0],
    q1: u.n > 1 ? stMed(O, 0, h) : O[0][0],
    med: stMed(O, 0, u.n),
    q3: u.n > 1 ? stMed(O, u.n - h, u.n) : O[0][0],
    mod: [...c].filter(e => e[1] === mf).map(e => e[0]),
    mf,
    O,
  });
}
export const stL1 = u => [
  [stXM, u.m],
  ['Σx', u.s],
  ['Σx²', u.q],
  ['xσn', u.sn],
  ['x' + stN1, u.sn1],
  ['n', u.n],
  ['minX', u.min],
  ['Q1', u.q1],
  ['Med', u.med],
  ['Q3', u.q3],
  ['maxX', u.max],
  ...u.mod.map(m => ['Mod', m]),
  ['Mod:n', u.mod.length],
  ['Mod:F', u.mf],
];
const stL2 = d => {
  const x = stSum(d.X, d.F),
    y = stSum(d.Y, d.F),
    R = V => [Math.min(...V), Math.max(...V)],
    [a, b] = R(d.X),
    [e, f] = R(d.Y);
  return [
    [stXM, x.m],
    ['Σx', x.s],
    ['Σx²', x.q],
    ['xσn', x.sn],
    ['x' + stN1, x.sn1],
    ['n', x.n],
    [stYM, y.m],
    ['Σy', y.s],
    ['Σy²', y.q],
    ['yσn', y.sn],
    ['y' + stN1, y.sn1],
    ['Σxy', d.X.reduce((s, v, i) => s + v * d.Y[i] * d.F[i], 0)],
    ['minX', a],
    ['maxX', b],
    ['minY', e],
    ['maxY', f],
  ];
};
// ---------- regresiones ----------
export const stREG = [
  ['Linear', 'X', 'LinearReg', 'y=ax+b', 'Linear'],
  ['MedMed', 'Med', 'Med-Med', 'y=ax+b', 'Med-Med'],
  ['Quad', 'X^2', 'QuadReg', 'y=ax²+bx+c', 'Quad'],
  ['Cubic', 'X^3', 'CubicReg', 'y=ax³+bx²+cx+d', 'Cubic'],
  ['Quart', 'X^4', 'QuartReg', 'y=ax^4+bx³+cx²+dx+e', 'Quart'],
  ['Log', 'Log', 'LogReg', 'y=a+b·lnx', 'Log'],
  ['Exp', 'Exp', 'ExpReg', 'y=a·e^bx', 'Exp'],
  ['Power', 'Pwr', 'PowerReg', 'y=a·x^b', 'Power'],
  ['Sin', 'Sin', 'SinReg', 'y=a·sin(bx+c)+d', 'Sinusoid'],
  ['Lgstic', 'Lgst', 'LogisticReg', 'y=c/(1+ae^(-bx))', 'Logistic'],
];
const stRecta = (X, Y, F) => {
  const x = stSum(X, F),
    y = stSum(Y, F);
  let xy = 0;
  X.forEach((v, i) => {
    xy += F[i] * (v - x.m) * (Y[i] - y.m);
  });
  if (!(x.c > 1e-28 * x.q)) stNo();
  const b = xy / x.c,
    a = y.m - b * x.m,
    r = y.c > 1e-28 * y.q ? Math.max(-1, Math.min(1, xy / Math.sqrt(x.c * y.c))) : NaN;
  let e = 0;
  X.forEach((v, i) => {
    e += F[i] * (Y[i] - y.m - b * (v - x.m)) ** 2;
  });
  return { a, b, r, e, n: x.n, xm: x.m, cx: x.c };
};
// Mínimos cuadrados con columnas G (matriz n×m) por Householder; devuelve los coeficientes o null
function stMC(G, Y, W) {
  const n = G.length,
    m = G[0].length,
    A = G.map((g, i) => [...g, Y[i]].map(v => v * Math.sqrt(W[i])));
  for (let k = 0; k < m; k++) {
    let s = 0;
    for (let i = k; i < n; i++) s = Math.hypot(s, A[i][k]);
    if (!(s > 1e-11 * Math.sqrt(n))) return null;
    if (A[k][k] > 0) s = -s;
    const v = [];
    for (let i = k; i < n; i++) v[i] = A[i][k];
    v[k] -= s;
    let vv = 0;
    for (let i = k; i < n; i++) vv += v[i] * v[i];
    for (let j = k; j <= m; j++) {
      let p = 0;
      for (let i = k; i < n; i++) p += v[i] * A[i][j];
      p = (2 * p) / vv;
      for (let i = k; i < n; i++) A[i][j] -= p * v[i];
    }
  }
  const c = [];
  for (let k = m - 1; k >= 0; k--) {
    let s = A[k][m];
    for (let j = k + 1; j < m; j++) s -= A[k][j] * c[j];
    c[k] = s / A[k][k];
  }
  return c.every(Number.isFinite) ? c : null;
}
const stEsc = X => {
  const a = Math.min(...X),
    b = Math.max(...X);
  return { o: (a + b) / 2, h: (b - a) / 2 || 1, r: b - a };
};
function stPoli(X, Y, F, g) {
  if (new Set(X).size <= g) stNo();
  const { o, h } = stEsc(X),
    T = X.map(x => (x - o) / h),
    q = stMC(
      T.map(t => Array.from({ length: g + 1 }, (_, k) => t ** k)),
      Y,
      F,
    );
  if (!q) stNo();
  let P = [0]; // Horner sobre polinomios en x: P ← P·(x−o)/h + q[k]
  for (let k = g; k >= 0; k--) {
    const N = Array(P.length + 1).fill(0);
    P.forEach((p, i) => {
      N[i + 1] += p / h;
      N[i] -= (p * o) / h;
    });
    N[0] += q[k];
    P = N;
  }
  return {
    c: P.slice(0, g + 1).reverse(),
    f: x => {
      const t = (x - o) / h;
      return q.reduceRight((s, v) => s * t + v, 0);
    },
  };
}
function stSeno(X, Y, F) {
  if (new Set(X).size < 4) stNo();
  const { o, h, r } = stEsc(X),
    T = X.map(x => (x - o) / h),
    y = stSum(Y, F),
    n = new Set(X).size;
  if (!(y.c > 1e-28 * (y.q || 1))) stNo();
  const aj = w => {
      const q = stMC(
        T.map(t => [1, Math.sin(w * t), Math.cos(w * t)]),
        Y,
        F,
      );
      return (
        q && {
          q,
          e: T.reduce((s, t, i) => s + F[i] * (Y[i] - q[0] - q[1] * Math.sin(w * t) - q[2] * Math.cos(w * t)) ** 2, 0),
        }
      );
    },
    e = w => (aj(w) || { e: Infinity }).e;
  const e0 = w => {
    let ss = 0,
      cc = 0,
      sc = 0,
      S = 0,
      C = 0,
      ys = 0,
      yc = 0;
    for (let i = 0; i < T.length; i++) {
      const f = F[i],
        u = Math.sin(w * T[i]),
        v = Math.cos(w * T[i]),
        q = (Y[i] - y.m) * f;
      S += f * u;
      C += f * v;
      ss += f * u * u;
      cc += f * v * v;
      sc += f * u * v;
      ys += q * u;
      yc += q * v;
    }
    ss -= (S * S) / y.n;
    cc -= (C * C) / y.n;
    sc -= (S * C) / y.n;
    const d = ss * cc - sc * sc;
    return d > 1e-10 * ss * cc
      ? y.c - (ys * ys * cc - 2 * ys * yc * sc + yc * yc * ss) / d
      : ss > cc
        ? y.c - (ys * ys) / ss
        : cc > 0
          ? y.c - (yc * yc) / cc
          : y.c;
  };
  let m: any = { e: Infinity };
  const w1 = (Math.PI * (n - 1)) / 2,
    p = 0.1,
    V = [];
  for (let w = 0.4; w <= w1 + p; w += p) V.push([w, e0(w)]); // barrido rápido; después se afinan los ocho mejores mínimos, de menor a mayor frecuencia
  V.filter(([, v], i) => !((i && V[i - 1][1] < v) || (V[i + 1] && V[i + 1][1] < v)))
    .sort((a, b) => a[1] - b[1])
    .slice(0, 8)
    .sort((a, b) => a[0] - b[0])
    .forEach(([w]) => {
      let a = Math.max(0.05, w - p),
        b = w + p;
      for (let k = 0; k < 45; k++) {
        const s = a + (b - a) * 0.381966,
          t = b - (b - a) * 0.381966;
        if (e(s) <= e(t)) b = t;
        else a = s;
      }
      const z = (a + b) / 2,
        u = e(z);
      if (u < m.e - 1e-9 * y.c) m = { e: u, w: z };
    });
  if (!m.w) stNo();
  let w = m.w;
  for (let k = 0; k < 12; k++) {
    const q = aj(w).q,
      G = T.map(t => [1, Math.sin(w * t), Math.cos(w * t), t * (q[1] * Math.cos(w * t) - q[2] * Math.sin(w * t))]),
      d = stMC(
        G,
        T.map((t, i) => Y[i] - q[0] - q[1] * Math.sin(w * t) - q[2] * Math.cos(w * t)),
        F,
      );
    if (!d || !(e(w + d[3]) <= e(w))) break;
    w += d[3];
  }
  const q = aj(w).q,
    a = Math.hypot(q[1], q[2]),
    b = w / h;
  let c = Math.atan2(q[2], q[1]) - b * o;
  c -= 2 * Math.PI * Math.round(c / (2 * Math.PI));
  return { c: [a, b, c, q[0]], f: x => a * Math.sin(b * x + c) + q[0] };
}
function stLogis(X, Y, F) {
  // Levenberg–Marquardt en (A, B, C): y = C/(1+e^(A−B·t))
  const { o, h } = stEsc(X),
    T = X.map(x => (x - o) / h),
    M = Math.max(...Y),
    W = F;
  if (new Set(X).size < 3 || !(M > 0) || new Set(Y).size < 2) stNo();
  let m = null;
  const f = (p, t) => p[2] / (1 + Math.exp(p[0] - p[1] * t)),
    E = p => T.reduce((s, t, i) => s + W[i] * (Y[i] - f(p, t)) ** 2, 0);
  for (const k of [1.001, 1.02, 1.1, 1.5, 3, 10]) {
    const I = Y.map((y, i) => i).filter(i => Y[i] > 0),
      q =
        I.length > 1 &&
        new Set(I.map(i => X[i])).size > 1 &&
        stMC(
          I.map(i => [1, -T[i]]),
          I.map(i => Math.log((M * k) / Y[i] - 1)),
          I.map(i => W[i]),
        );
    let p = q ? [q[0], q[1], M * k] : [0, 2, M * k],
      e = E(p),
      l = 1e-3;
    for (let it = 0; it < 400 && l < 1e14; it++) {
      const R = T.map((t, i) => Y[i] - f(p, t)),
        J = T.map(t => {
          const u = f(p, t),
            v = u * (1 - u / p[2]);
          return [-v, v * t, u / p[2]];
        }),
        N = [0, 1, 2].map(a => [0, 1, 2].map(b => J.reduce((s, j, i) => s + W[i] * j[a] * j[b], 0))),
        g = [0, 1, 2].map(a => J.reduce((s, j, i) => s + W[i] * j[a] * R[i], 0));
      const A = N.map((r, a) => r.map((v, b) => (a === b ? v * (1 + l) + 1e-300 : v))),
        d = st3(A, g),
        z = d && p.map((v, i) => v + d[i]),
        ez = z ? E(z) : NaN;
      if (ez <= e && z[2] !== 0) {
        const fin = e - ez < 1e-15 * e && l < 1e-6;
        p = z;
        e = ez;
        l = Math.max(l / 10, 1e-15);
        if (fin) break;
      } else l *= 10;
    }
    if (!m || e < m.e * (1 - 1e-9)) m = { p, e };
  }
  const [A, B, C] = m.p,
    b = B / h,
    a = Math.exp(A + b * o);
  if (!(a > 0 && a < 1e100) || !Number.isFinite(b + C)) stNo();
  return { c: [a, b, C], f: x => C / (1 + Math.exp(A - (B * (x - o)) / h)) };
}
const st3 = (A, g) => {
  const M = A.map((r, i) => [...r, g[i]]);
  for (let k = 0; k < 3; k++) {
    let p = k;
    for (let i = k + 1; i < 3; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
    [M[k], M[p]] = [M[p], M[k]];
    if (!M[k][k]) return null;
    for (let i = 0; i < 3; i++)
      if (i !== k) {
        const q = M[i][k] / M[k][k];
        for (let j = k; j < 4; j++) M[i][j] -= q * M[k][j];
      }
  }
  const x = M.map((r, i) => r[3] / r[i]);
  return x.every(Number.isFinite) ? x : null;
};
function stMedMed({ X, Y, F }) {
  // tres grupos de puntos resumen
  const P = X.map((x, i) => [x, Y[i], F[i]]).sort((a, b) => a[0] - b[0]),
    n = F.reduce((a, b) => a + b, 0),
    k = Math.floor(n / 3),
    t = [k + +(n % 3 === 2), k + +(n % 3 === 1), k + +(n % 3 === 2)];
  if (n < 3) stNo();
  const G = [[], [], []];
  let g = 0,
    q = t[0];
  for (let [x, y, f] of P)
    while (f) {
      if (!q) q = t[++g];
      const u = Math.min(f, q);
      G[g].push([x, y, u]);
      f -= u;
      q -= u;
    }
  const S = G.map(L => [
    stMed(
      stOrd(
        L.map(p => p[0]),
        L.map(p => p[2]),
      ),
    ),
    stMed(
      stOrd(
        L.map(p => p[1]),
        L.map(p => p[2]),
      ),
    ),
  ]);
  if (S[0][0] === S[2][0]) stNo();
  const a = (S[2][1] - S[0][1]) / (S[2][0] - S[0][0]);
  return Object.assign([a, (S[0][1] + S[1][1] + S[2][1] - a * (S[0][0] + S[1][0] + S[2][0])) / 3], { S });
}
// k = nombre de la regresión. Devuelve {k, c: coeficientes, f, s: fórmula para Y=, lin: líneas del resultado, inv}
function stReg(k, d) {
  const { X, Y, F } = d,
    R = stREG.find(r => r[0] === k),
    n = F.reduce((a, b) => a + b, 0),
    g = { Linear: 1, Quad: 2, Cubic: 3, Quart: 4 }[k],
    tr = { Log: [Math.log, v => v], Exp: [v => v, Math.log], Power: [Math.log, Math.log] }[k];
  let c,
    f,
    inv,
    r = null,
    r2 = null,
    ms = null,
    s;
  const sig = v => (v < 0 ? '' : '+') + stTxt(v),
    sse = () => X.reduce((q, x, i) => q + F[i] * (Y[i] - f(x)) ** 2, 0),
    div = (e, m) => (m > 0 ? e / m : NaN);
  if (k === 'Linear') {
    const q = stRecta(X, Y, F);
    c = [q.b, q.a];
    f = x => c[0] * x + c[1];
    inv = y => (y - c[1]) / c[0];
    r = q.r;
    r2 = r * r;
    ms = div(q.e, n - 2);
  } else if (tr) {
    if ((tr[0] === Math.log && X.some(x => !(x > 0))) || (tr[1] === Math.log && Y.some(y => !(y > 0)))) stNo();
    const q = stRecta(X.map(tr[0]), Y.map(tr[1]), F);
    r = q.r;
    r2 = r * r;
    ms = div(q.e, n - 2);
    c = [tr[1] === Math.log ? Math.exp(q.a) : q.a, q.b];
    const [a, b] = c;
    [f, inv, s] = {
      Log: [x => a + b * Math.log(x), y => Math.exp((y - a) / b), () => stTxt(a) + sig(b) + 'ln(X)'],
      Exp: [x => a * Math.exp(b * x), y => Math.log(y / a) / b, () => stTxt(a) + 'e^(' + stTxt(b) + 'X)'],
      Power: [x => a * x ** b, y => (y / a) ** (1 / b), () => stTxt(a) + '×X^(' + stTxt(b) + ')'],
    }[k];
    s = s();
  } else if (k === 'MedMed') {
    c = stMedMed(d);
    f = x => c[0] * x + c[1];
  } else if (g) {
    ({ c, f } = stPoli(X, Y, F, g));
    const y = stSum(Y, F),
      e = sse();
    r2 = y.c > 1e-28 * y.q ? Math.max(0, 1 - e / y.c) : NaN;
    ms = div(e, n - g - 1);
  } else {
    ({ c, f } = k === 'Sin' ? stSeno(X, Y, F) : stLogis(X, Y, F));
    ms = div(sse(), n - 2);
    s =
      k === 'Sin'
        ? stTxt(c[0]) + 'sin(' + stTxt(c[1]) + 'X' + sig(c[2]) + ')' + sig(c[3])
        : stTxt(c[2]) + '÷(1+' + stTxt(c[0]) + 'e^(' + stTxt(-c[1]) + 'X))';
  }
  if (!c.every(Number.isFinite)) stNo();
  s =
    s ||
    c
      .map((v, i) => {
        const e = c.length - 1 - i;
        return (i ? sig(v) : stTxt(v)) + (e > 1 ? 'X^' + e : e ? 'X' : '');
      })
      .join('');
  return {
    k,
    c,
    f,
    inv,
    s,
    tit: R[2],
    ms,
    r,
    r2,
    lin: [
      ...c.map((v, i) => ['abcde'[i], v]),
      ...(r !== null ? [['r', r]] : []),
      ...(r !== null ? [['r²', r2]] : []),
      R[3],
    ],
  };
}
// Cálculo pedido por el usuario: guarda lo necesario para x̂, ŷ y t( y la lista de residuos
// Todos los resultados del último cálculo quedan en S.res, para leerlos desde un programa (ｅ y ｒ anchas: el coeficiente e y la correlación)
const stGuarda = (...L) => {
  stD().res = Object.fromEntries(
    L.flat()
      .reverse()
      .filter(l => Array.isArray(l) && Number.isFinite(l[1]))
      .map(([n, v]) => [{ Q1: 'Q₁', Q3: 'Q₃', e: 'ｅ', r: 'ｒ' }[n] || n, v]),
  );
};
export function stCalcReg(k, d) {
  const R = stReg(k, d),
    S = stD();
  S.uno = null;
  S.reg = { k, c: R.c };
  stGuarda(
    stL2(d),
    R.lin,
    (R.c.S || []).flatMap(([x, y], i) => [
      ['x' + SUB[i + 1], x],
      ['y' + SUB[i + 1], y],
    ]),
  );
  if (S.resid) D.listas[S.resid] = d.X.map((x, i) => d.Y[i] - R.f(x));
  guardar();
  return R;
}
export const stCalc1 = d => {
    const u = stUno(d.X, d.F),
      S = stD();
    S.uno = { m: u.m, s: u.sn };
    S.reg = null;
    stGuarda(stL1(u));
    guardar();
    return u;
  },
  stCalc2 = d => {
    const L = stL2(d),
      S = stD();
    S.uno = S.reg = null;
    stGuarda(L);
    guardar();
    return L;
  };
// ---------- pantallas comunes ----------
// Resultado: líneas [rótulo, valor] o texto. teclas: {F5: ['COPY', fn]}
export const stDer = L => L.map(l => (typeof l === 'string' ? l : ['    ' + l[0].padEnd(2), l[1]]));
function stRes(...a: Parameters<typeof stPant>) {
  ponModo(stPant(...a));
}
export function stPant(tit, lin, teclas = {}, vuelve = modo) {
  return {
    nom: tit,
    p: 0,
    vuelve,
    lin,
    draw() {
      txt(tit, 1, 0);
      const n = 6;
      lin
        .slice(this.p, this.p + n)
        .forEach((l, i) =>
          txt(
            typeof l === 'string' ? l : l[0].padEnd(5) + '=' + (typeof l[1] === 'string' ? l[1] : stFmt(l[1])),
            1,
            8 + i * 8,
          ),
        );
      if (this.p + n < lin.length) txt('↓', 121, 48);
      if (this.p) txt('↑', 121, 8);
      barra([1, 2, 3, 4, 5, 6].map(i => (teclas['F' + i] ? '!' + teclas['F' + i][0] : '')));
      if (!Object.keys(teclas).length) rect(0, 56, W, 8, 0);
    },
    key(c) {
      if (c === 'DOWN') this.p = Math.min(Math.max(0, lin.length - 6), this.p + 1);
      if (c === 'UP') this.p = Math.max(0, this.p - 1);
      if (c === 'EXIT' || c === 'AC' || c === 'EXE') ponModo(this.vuelve);
      if (teclas[c]) intento(() => teclas[c][1]());
    },
  };
}
// Formulario con renglones elegibles. Campo: {n, v(), ops?: [páginas de [rótulo, fn]], num?: fn(valor)}
function stForm(tit, campos, an, extra = {}) {
  const f: Modo = {
    nom: tit || 'STAT SET',
    i: 0,
    pg: 0,
    ed: null,
    vuelve: modo,
    ...extra,
    get F() {
      return campos();
    },
    ins(s) {
      const q = this.F[this.i];
      if (q.num) (this.ed = this.ed || new Ed()).ins(s);
    },
    draw() {
      const F = this.F,
        n = tit ? 6 : 7,
        y0 = tit ? 8 : 0;
      this.i = Math.min(this.i, F.length - 1);
      const p = Math.max(0, Math.min(this.i - n + 2, F.length - n));
      if (tit) txt(tit, 1, 0);
      for (let k = 0; k < n && k + p < F.length; k++) {
        const q = F[k + p],
          y = y0 + k * 8,
          s = k + p === this.i,
          x = q.n.length > an ? 0 : an * 6 + 6;
        if (s && this.ed) {
          txt(q.n.padEnd(an) + ':', 1, y);
          pintaEd(this.ed, x, y, 1);
          continue;
        }
        if (s) rect(0, y, W - 6, 8, 1);
        txt(q.v ? q.n.padEnd(an) + ':' + q.v() : q.n, 1, y, s ? 0 : 1);
      }
      if (p + n < F.length) txt('↓', 121, y0 + n * 8 - 8);
      const O = F[this.i].ops || [[]];
      this.pg %= O.length;
      barra(
        [...O[this.pg].map(o => (o ? (o[2] ? '' : '!') + o[0] : '')), '', '', '', '', '', '']
          .slice(0, O.length > 1 ? 5 : 6)
          .concat(O.length > 1 ? '!▷' : []),
      );
    },
    key(c) {
      const F = this.F,
        q = F[this.i],
        n = F.length,
        mv = d => {
          this.i = (this.i + n + d) % n;
          this.pg = 0;
        };
      if (this.ed) {
        const e = this.ed;
        if (c === 'DEL') {
          e.del();
          if (!e.t.length) this.ed = null;
          return;
        }
        if (c === 'LEFT') return e.mover(-1);
        if (c === 'RIGHT') return e.mover(1);
        if (c === 'INS') {
          e.pisar = !e.pisar;
          return;
        }
        if (c === 'EXIT' || c === 'AC') {
          this.ed = null;
          return;
        }
        if (c === 'OPTN') return oOPTN();
        if (c === 'VARS') return oVARS();
        if (
          !intento(() => {
            q.num(stEval(e.s));
            return true;
          })
        )
          return;
        this.ed = null;
        this.g = null;
        guardar();
        return mv(c === 'UP' ? -1 : 1);
      }
      if (c === 'UP') return mv(-1);
      if (c === 'DOWN') return mv(1);
      if (c === 'EXIT') {
        ponModo(this.vuelve);
        return;
      }
      if (/^F\d$/.test(c)) {
        const O = q.ops || [[]],
          k = +c[1] - 1;
        if (O.length > 1 && k === 5) {
          this.pg = (this.pg + 1) % O.length;
          return;
        }
        const o = O[this.pg % O.length][k];
        if (o) {
          if (q.v) this.g = null;
          intento(() => o[1]());
          guardar();
        }
        return;
      }
      if (c === 'EXE') {
        if (q.exe) intento(() => q.exe());
        else mv(1);
      }
      if (c === 'OPTN' && q.num) oOPTN();
      if (c === 'VARS' && q.num) oVARS();
    },
  };
  ponModo(f);
  return f;
}
const stPideL = cb =>
  pedir('List No.[1-20]', s => {
    const k = evalNum(s);
    if (!(stEnt(k) && k <= 20)) stNo('Arg ERROR');
    cb(k);
    guardar();
  });
const stCL = (o, k, n, cero?: any) => ({
  n,
  v: () => (o[k] ? 'List' + o[k] : cero || '1'),
  ops: [
    [
      ...(cero
        ? [
            [
              cero,
              () => {
                o[k] = 0;
              },
            ],
          ]
        : []),
      [
        'LIST',
        () =>
          stPideL(v => {
            o[k] = v;
          }),
      ],
    ],
  ],
});
// Cuadro sobre el editor de listas. L = renglones; ed = con entrada de datos; si = al apretar EXE
export const stCuadro = (L, pide, si, vuelve = modo) => {
  if (vuelve.nom === 'CUADRO') vuelve = STAT;
  ponModo({
    nom: 'CUADRO',
    vuelve,
    ed: pide ? new Ed() : null,
    ins(s) {
      if (this.ed) this.ed.ins(s);
    },
    draw() {
      vuelve.draw(true);
      const h = L.length * 8 + 9;
      cuadroS(9, 3, 109, h);
      L.forEach((t, i) => txt(t, 13, 8 + i * 8));
      if (pide) pintaEd(this.ed, 13 + L[L.length - 1].length * 6, 8 + (L.length - 1) * 8, 1);
    },
    key(c) {
      const e = this.ed;
      if (c === 'EXIT') {
        ponModo(vuelve);
        return;
      }
      if (c === 'EXE') {
        if (!e || e.t.length) intento(() => si(e && stEval(e.s)));
      } else if (e) {
        if (c === 'DEL') e.del();
        if (c === 'AC') e.set('');
        if (c === 'LEFT') e.mover(-1);
        if (c === 'RIGHT') e.mover(1);
      }
    },
  });
};
// ---------- evaluación ----------
// Con listas o matrices resuelve el intérprete de Basic, sobre copias; dest = 'Z' o 'List n'
const stLst =
  /List |Mat |[{}]|Dim |Seq\(|Sum |Prod |Cuml |Percent |Det |Trn |Identity |(?<!F)M(in|ax|ean|edian)\(|Augment\(/;
function stBasic(s, dest) {
  if (/[→\n:]/.test(s)) stNo('Syn ERROR');
  const h = {
      ...PRGM.host(),
      vars: { ...D.vars },
      listas: { ...D.listas },
      ans: D.ans,
      angulo: K(),
      print() {},
      printDer() {},
      locate() {},
      cls() {},
      getkey: () => 0,
      programa: () => null,
      formatoModo() {},
    },
    g = BASIC.ejecutar(BASIC.compilar(expan(stExpan(s)) + '→' + dest), h),
    t = Date.now();
  while (!g.next().done) if (Date.now() - t > 8000) stNo('Time ERROR');
  return dest === 'Z' ? h.vars.Z : h.listas[dest.slice(5)];
}
function stEval(s) {
  if (stLst.test(s)) {
    const v = stBasic(s, 'Z');
    if (typeof v !== 'number' || !Number.isFinite(v)) stNo();
    return v;
  }
  return evalNum(stExpan(s));
}
const stCelda = s => {
  if (stLst.test(s)) return stEval(s);
  const v = CAS.ev(CAS.parse(expan(stExpan(s)), true).e, entorno(), K());
  if (v.some(q => !Number.isFinite(q))) stNo();
  return Math.abs(v[1]) > 1e-13 * Math.abs(v[0]) ? v : v[0];
};
// P( Q( R( t( y los estimados x̂ ŷ se reemplazan por su valor antes de evaluar (letras parecidas para no confundirlas con las variables P, Q y R)
const st5 = v => +v.toPrecision(5),
  stNum = v => {
    if (!Number.isFinite(v)) stNo();
    return '(' + String(v).replace('e+', 'ᴇ').replace('e', 'ᴇ') + ')';
  };
export const stFP = {
  Ρ: t => st5(stFi(t)),
  Ԛ: t => st5(stFi(t) - 0.5),
  Ʀ: t => st5(stFi(-t)),
  t: x => {
    const u = stD().uno;
    if (!u || !(u.s > 0)) stNo();
    return (x - u.m) / u.s;
  },
};
export const stEstima = (q, v) => {
  const g = stD().reg;
  if (!g || !['Linear', 'Log', 'Exp', 'Power'].includes(g.k)) stNo();
  const [a, b] = g.c,
    y = q === 'ŷ';
  return {
    Linear: y ? a * v + b : (v - b) / a,
    Log: y ? a + b * Math.log(v) : Math.exp((v - a) / b),
    Exp: y ? a * Math.exp(b * v) : Math.log(v / a) / b,
    Power: y ? a * v ** b : (v / a) ** (1 / b),
  }[g.k];
};
function stExpan(s) {
  for (let i; (i = s.search(new RegExp('[ΡԚƦ]\\(|(?<![a-z])t\\(|[' + stXH + 'ŷ]'))) >= 0;) {
    if (s[i] === stXH || s[i] === 'ŷ') {
      let j = i;
      if (s[i - 1] === ')') {
        let n = 0;
        do {
          j--;
          if (s[j] === ')') n++;
          if (s[j] === '(') n--;
        } while (n && j > 0);
        while (j > 0 && /[a-z⁻¹√³]/i.test(s[j - 1])) j--;
      } else {
        const m = /(\d*\.?\d*(ᴇ-?\d+)?|Ans|π|[A-Zrθ])$/.exec(s.slice(0, i));
        j = i - m[0].length;
      }
      if (j === i) stNo('Syn ERROR');
      s = s.slice(0, j) + stNum(stEstima(s[i], evalNum(s.slice(j, i)))) + s.slice(i + 1);
      continue;
    }
    let j = i + 2,
      n = 1;
    for (; j < s.length; j++) {
      if (s[j] === '(') n++;
      if (s[j] === ')' && !--n) break;
    }
    const a = s.slice(i + 2, j);
    if (!a) stNo('Syn ERROR');
    s = s.slice(0, i) + stNum(stFP[s[i]](stEval(a))) + s.slice(j + 1);
  }
  return s;
}
// ---------- editor de listas ----------
export const stArch = n => {
  const S = stD(),
    L = D.listas;
  if (n === S.file) return;
  S.arch[S.file] = { ...L };
  for (const k in L) delete L[k];
  Object.assign(L, S.arch[n] || {});
  delete S.arch[n];
  S.file = n;
  STAT.r = STAT.r0 = 0;
  guardar();
};
export const STAT = {
  npg: 2,
  nom: 'STAT',
  c: 0,
  r: 0,
  c0: 0,
  r0: 0,
  pg: 0,
  ed: null,
  get L() {
    return stLista(this.c + 1);
  },
  ins(s) {
    if (!this.ed && this.r >= 255) {
      ponAviso('Mem ERROR');
      return;
    }
    (this.ed = this.ed || new Ed()).ins(s);
  },
  draw(fondo) {
    stD();
    if (!this.eng) {
      this.eng = true;
      const e = MENU.entra;
      MENU.entra = function (i) {
        STAT.pg = 0;
        STAT.ed = null;
        return e.call(this, i);
      };
    } // al volver a entrar, primera página
    this.r = Math.max(-1, Math.min(this.r, this.L.length, 254));
    this.c0 = Math.max(this.c - 3, Math.min(this.c0, this.c));
    if (this.r >= 0) this.r0 = Math.max(this.r - 4, Math.min(this.r0, this.r));
    else this.r0 = 0;
    for (let k = 0; k < 5; k++) for (let j = 0; j < 48; j++) px(12 + k * 28, j);
    for (let i = 12; i < 125; i++) px(i, 8);
    for (let k = 0; k < 4; k++) {
      const n = k + this.c0 + 1,
        x = 13 + k * 28,
        A = D.listas[n] || [],
        h = 'L\uE000\uE001\uE002' + (n > 9 ? '' : ' ') + n,
        s = n === this.c + 1;
      if (s && this.r < 0) rect(x + 1, 1, 25, 7, 1);
      chico(h, x + 3, 2, s && this.r < 0 ? 0 : 1);
      for (let i = 0; i < 5; i++) {
        const q = i + this.r0,
          y = 10 + i * 8,
          z = s && q === this.r;
        if (z) rect(x + 3, y - 1, 25, 7, 1);
        if (q < A.length) {
          const t = stPeq(A[q]);
          chico(t, x + 26 - t.length * 4, y, z ? 0 : 1);
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const t = String(i + this.r0 + 1);
      chico(t, 12 - t.length * 4, 10 + i * 8);
    }
    if (this.ed) pintaEd(this.ed, 1, 48, 1);
    else if (this.r >= 0 && this.r < this.L.length) {
      const s = fmt(this.L[this.r] ?? 0);
      txt(s, W - 1 - s.length * 6, 48);
    }
    barra(
      [
        ['GRPH', 'CALC', '!DEL', '!DEL·A', '!INS', '!▷'],
        ['SORT', '!EDIT', 'JUMP', '', '', '!▷'],
        ['TEST', 'INTR', 'DIST', '', '', '!▷'],
      ][this.pg],
    ); // TEST, INTR y DIST son de la PLUS: la estándar tiene sólo dos páginas (npg)
  },
  // Guarda lo escrito: en una celda, un valor; en el nombre, una lista entera
  fija() {
    const e = this.ed;
    if (!e) return true;
    if (!e.t.length) {
      this.ed = null;
      return true;
    }
    return conPos(e, e.s, () => {
      if (this.r < 0) {
        const n = this.c + 1,
          v = stBasic(e.s, 'List ' + n);
        if (v.length > 255) stNo('Mem ERROR');
        D.listas[n] = v.slice();
        this.r = 0;
      } else {
        this.L[this.r] = stCelda(e.s);
        if (this.r < 254) this.r++;
      }
      this.ed = null;
      guardar();
      return true;
    });
  },
  setup: () => {
    const S = stD();
    return [
      {
        n: 'Stat Wind',
        v: () => S.wind,
        ops: [
          [
            '!Auto',
            () => {
              S.wind = 'Auto';
            },
          ],
          [
            '!Man',
            () => {
              S.wind = 'Manual';
            },
          ],
        ],
      },
      {
        n: 'Resid List',
        v: () => (S.resid ? 'List' + S.resid : 'None'),
        ops: [
          [
            '!None',
            () => {
              S.resid = 0;
            },
          ],
          [
            '!LIST',
            () =>
              stPideL(k => {
                S.resid = k;
              }),
          ],
        ],
      },
      {
        n: 'List File',
        v: () => 'File' + S.file,
        ops: [
          [
            '!FILE',
            () =>
              pedir('File No.[1-6]', s => {
                const k = evalNum(s);
                if (!(stEnt(k) && k <= 6)) stNo('Arg ERROR');
                stArch(k);
              }),
          ],
        ],
      },
      ...F_GRAF,
      F_ANG(['Deg', 'Rad', 'Gra']),
      ...F_EJES,
      F_DISP,
    ];
  },
  salir() {
    this.ed = null;
  },
  key(c) {
    if (this.ed) {
      const e = this.ed;
      if (c === 'DEL') {
        e.del();
        return;
      }
      if (c === 'LEFT') return e.mover(-1);
      if (c === 'RIGHT') return e.mover(1);
      if (c === 'INS') {
        e.pisar = !e.pisar;
        return;
      }
      if (c === 'AC') return void e.set('');
      if (c === 'EXIT') {
        this.ed = null;
        return;
      }
      if (c === 'EXE' || c === 'DOWN') return void this.fija();
      if (c === 'UP') {
        const r = this.r;
        if (this.fija()) this.r = Math.max(-1, r - 1);
        return;
      }
    }
    if (c === 'OPTN')
      return opciones([
        [
          ['LIST', L_LIST],
          ['CPLX', L_CPLX],
          ['NUM', L_NUM],
          ['PROB', L_PROB],
          ['HYP', L_HYP],
        ],
        [['ANGL', L_ANGL.slice(0, 7)]],
      ]);
    if (c === 'VARS') return oVARS();
    if (c === 'EXIT') return ir(MENU);
    if (!this.fija()) return;
    const S = stD(),
      A = this.L,
      r = this.r;
    if (c === 'UP') this.r = Math.max(-1, r - 1);
    if (c === 'DOWN' || c === 'EXE') this.r = Math.min(A.length, 254, r + 1);
    if (c === 'LEFT') this.c = (this.c + 19) % 20;
    if (c === 'RIGHT') this.c = (this.c + 1) % 20;
    if (c === 'F6') {
      this.pg = (this.pg + 1) % this.npg;
      return;
    }
    if (!/^F\d$/.test(c)) return;
    if (!this.pg) {
      if (c === 'F1')
        abrirF(0, [
          ...[0, 1, 2].map(i => ['S-Gph' + (i + 1), () => intento(() => stGraficar([i]))]),
          ['Select', stElige],
          ['Set', stAjuste],
        ]);
      if (c === 'F2')
        abrirF(1, [
          ['1VAR', () => intento(() => stRes('1-Variable', stL1(stCalc1(stDatos(S.c.x1, 0, S.c.f1)))))],
          ['2VAR', () => intento(() => stRes('2-Variable', stCalc2(stDatos(S.c.x2, S.c.y2, S.c.f2))))],
          [
            'REG',
            stREG.map(([k]) => [
              k,
              () =>
                intento(() => {
                  const R = stCalcReg(k, stDatos(S.c.x2, S.c.y2, S.c.f2));
                  stRes(R.tit, stDer(R.lin), { F6: ['COPY', () => stCopiar(R.s)] });
                }),
            ]),
          ],
          [
            'Set',
            () =>
              stForm(
                '',
                () => [
                  stCL(S.c, 'x1', '1Var XList'),
                  stCL(S.c, 'f1', '1Var Freq', '1'),
                  stCL(S.c, 'x2', '2Var XList'),
                  stCL(S.c, 'y2', '2Var YList'),
                  stCL(S.c, 'f2', '2Var Freq', '1'),
                ],
                12,
              ),
          ],
        ]);
      if (c === 'F3' && r >= 0 && r < A.length) {
        A.splice(r, 1);
        guardar();
      }
      if (c === 'F5') {
        if (A.length >= 255) stNo2('Mem ERROR');
        else if (r >= 0) {
          A.splice(r, 0, 0);
          guardar();
        }
      }
      if (c === 'F4')
        stCuadro(['Delete List ' + (this.c + 1) + '?', '', '  Yes:[EXE]', '  No :[ESC]'], false, () => {
          D.listas[this.c + 1] = [];
          this.r = 0;
          guardar();
          ponModo(STAT);
        });
      return;
    }
    if (this.pg === 1) {
      if (c === 'F1')
        abrirF(0, [
          ['SortA', () => stOrdenar(1)],
          ['SortD', () => stOrdenar(-1)],
        ]);
      if (c === 'F2' && r >= 0 && r < A.length) {
        const v = A[r];
        this.ed = new Ed(Array.isArray(v) ? fmt(v) : stTxt(v));
        this.ed.c = 0;
      }
      if (c === 'F3')
        abrirF(2, [
          [
            'TOP',
            () => {
              this.r = 0;
            },
          ],
          [
            'BOTTOM',
            () => {
              this.r = Math.max(0, this.L.length - 1);
            },
          ],
        ]);
      return;
    }
    if (c === 'F1')
      abrirF(0, [
        ['Z', stAbre(['1-Smpl', 'z1'], ['2-Smpl', 'z2'], ['1-Prop', 'zp1'], ['2-Prop', 'zp2'])],
        ['T', stAbre(['1-Smpl', 't1'], ['2-Smpl', 't2'], ['LinReg', 'tr'])],
        ...stAbre(['χ²', 'chi'], ['F', 'f2'], ['ANOVA', 'an']),
      ]);
    if (c === 'F2')
      abrirF(1, [
        ['Z', stAbre(['1-Smpl', 'iz1'], ['2-Smpl', 'iz2'], ['1-Prop', 'ip1'], ['2-Prop', 'ip2'])],
        ['T', stAbre(['1-Smpl', 'it1'], ['2-Smpl', 'it2'])],
      ]);
    if (c === 'F3')
      abrirF(2, [
        ['Norm', stAbre(['P.D', 'dnp'], ['C.D', 'dnc'], ['Invrse', 'dni'])],
        ...[
          ['T', 't'],
          ['χ²', 'c'],
          ['F', 'f'],
          ['Binmal', 'b'],
          ['Poissn', 'p'],
          ['Geo', 'g'],
        ].map(([r, k]) => [r, stAbre(['P.D', 'd' + k + 'p'], ['C.D', 'd' + k + 'c'])]),
      ]);
  },
};
const stNo2 = m => {
  ponAviso(m);
};
// Orden de varias listas atadas a una lista base (0 = todas las del archivo)
function stOrdenar(sg) {
  const T = [
      sg > 0 ? 'Sort Lists Into' : 'Sort Lists Into',
      sg > 0 ? '  Ascending Order' : '  Descending Order',
      '',
      'How Many',
      '    Lists?: ',
    ],
    S = [];
  const fin = () => {
    const b = S[0],
      R = S.map(k => stLista(k));
    if (!R[0].length) stNo('No Data');
    if (R.some(L => L.length !== R[0].length)) stNo('Dim ERROR');
    if (R[0].some(v => typeof v !== 'number')) stNo();
    const I = R[0].map((_, i) => i).sort((i, j) => sg * (R[0][i] - R[0][j]) || i - j);
    S.forEach((k, q) => {
      D.listas[k] = I.map(i => R[q][i]);
    });
    guardar();
    ponModo(STAT);
    STAT.r = 0;
    return b;
  };
  stCuadro(
    T,
    true,
    n => {
      if (!(Number.isInteger(n) && n >= 0 && n <= 6)) stNo('Arg ERROR');
      const pide = () =>
        stCuadro(
          [
            ...(n === 1
              ? ['Select List']
              : ['Select', ' ' + ['Base', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'][S.length] + ' List']),
            '',
            '   List No: ',
          ],
          true,
          k => {
            if (!(stEnt(k) && k <= 20)) stNo('Arg ERROR');
            if (S.includes(k)) stNo('Arg ERROR');
            S.push(k);
            if (!n) for (let j = 1; j <= 20; j++) if (j !== k && stLista(j).length) S.push(j);
            if (n && S.length < n) return pide();
            try {
              fin();
            } catch (e) {
              S.length = 0;
              ponModo(STAT);
              throw e;
            }
          },
          STAT,
        );
      pide();
    },
    STAT,
  );
}
// ---------- gráficos estadísticos ----------
export const stTG = {
    Scat: 'Scatter',
    xy: 'xyLine',
    NPP: 'NPPlot',
    Hist: 'Hist',
    Box: 'MedBox',
    ModB: 'Modified',
    N·Dis: 'N-Dist',
    Brkn: 'Broken',
    ...Object.fromEntries(stREG.map(r => [r[1], r[4]])),
  },
  stUna = t => ['NPP', 'Hist', 'Box', 'ModB', 'N·Dis', 'Brkn'].includes(t),
  stKR = t => (stREG.find(r => r[1] === t) || [])[0],
  stMARCA = ['▫', '×', '•'];
function stElige() {
  const S = stD();
  stForm(
    '',
    () =>
      S.g.map((g, i) => ({
        n: 'StatGraph' + (i + 1),
        v: () => (g.on ? 'DrawOn' : 'DrawOff'),
        ops: [
          [
            [
              'On',
              () => {
                g.on = true;
              },
            ],
            [
              'Off',
              () => {
                g.on = false;
              },
            ],
            0,
            0,
            0,
            ['DRAW', () => stGraficar([0, 1, 2].filter(k => S.g[k].on))],
          ],
        ],
      })),
    12,
  );
}
function stAjuste() {
  const S = stD();
  stForm(
    '',
    () => {
      const g = S.g[S.gi],
        T = g.t,
        una = stUna(T);
      return [
        {
          n: 'StatGraph' + (S.gi + 1),
          ops: [
            [0, 1, 2].map(i => [
              'GPH' + (i + 1),
              () => {
                S.gi = i;
              },
            ]),
          ],
        },
        {
          n: 'Graph Type',
          v: () => stTG[T],
          ops: [
            ['Scat', 'xy', 'NPP'],
            ['Hist', 'Box', 'ModB', 'N·Dis', 'Brkn'],
            ['X', 'Med', 'X^2', 'X^3', 'X^4'],
            ['Log', 'Exp', 'Pwr', 'Sin', 'Lgst'],
          ].map(P =>
            P.map(t => [
              t,
              () => {
                g.t = t;
              },
            ]),
          ),
        },
        stCL(g, 'x', 'XList'),
        ...(una ? [] : [stCL(g, 'y', 'YList')]),
        ...(T === 'NPP' ? [] : [stCL(g, 'f', 'Frequency', '1')]),
        ...(['Scat', 'xy', 'NPP'].includes(T)
          ? [
              {
                n: 'Mark Type',
                v: () => stMARCA[g.m],
                ops: [
                  stMARCA.map((m, i) => [
                    ['□', '×', '·'][i],
                    () => {
                      g.m = i;
                    },
                  ]),
                ],
              },
            ]
          : []),
      ];
    },
    12,
  );
}
F35['□'] = [0, 7, 5, 7, 0];
const stMarca = (x, y, m) => {
  const i = Math.round(lim(x)),
    j = Math.round(lim(y));
  if (m === 1) {
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [0, 0],
      [-1, 1],
      [1, 1],
    ])
      px(i + a, j + b);
  } else if (m === 2) rect(i, j, 2, 2, 1);
  else for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) px(i + a, j + b);
};
// Ventana automática: los datos caen entre las columnas 17 y 111 y las filas 13 y 51, como en las pantallas del manual
const stEscala = r => {
  let s = 1;
  while (r / s > 45) s *= 10;
  while (r / s < 1.5) s /= 10;
  return s;
};
const stVent = (x0, x1, y0, y1) => {
  if (!(x1 > x0)) {
    x0 -= 1;
    x1 += 1;
  }
  if (!(y1 > y0)) {
    y0 -= 1;
    y1 += 1;
  }
  const a = (x1 - x0) / 94,
    b = (y1 - y0) / 38,
    q = v => +v.toPrecision(10);
  Object.assign(D.vw, {
    xmin: q(x0 - 17 * a),
    xmax: q(x1 + 15 * a),
    xscl: stEscala(126 * a),
    ymin: q(y0 - 11 * b),
    ymax: q(y1 + 13 * b),
    yscl: stEscala(62 * b),
  });
};
// Si un eje queda fuera de la pantalla, las marcas van en el borde
const stBorde = () => {
  if (D.cfg.axes !== 'On') return;
  const v = D.vw,
    m = (a, b, s, f) => {
      if (s > 0 && (b - a) / s < 64) for (let k = Math.ceil(a / s); k <= b / s; k++) f(k * s);
    };
  if (v.xmin > 0 || v.xmax < 0) m(v.ymin, v.ymax, v.yscl, y => px(0, Math.round(pxY(y))));
  if (v.ymin > 0 || v.ymax < 0) m(v.xmin, v.xmax, v.xscl, x => px(Math.round(pxX(x)), 54));
};
const stCruz = (i, j) => {
    cruz7(i, j);
  },
  stMas = cruz7;
const stPie = (a, b) => {
  rect(0, 57, W, 7, 0);
  chico(a, 0, 58);
  chico(b, 64, 58);
};
const stBarras = (d, st, p) => {
  const N = [];
  d.X.forEach((x, i) => {
    if (x < st) return;
    const k = Math.floor((x - st) / p + 1e-9);
    if (k < 2000) N[k] = (N[k] || 0) + d.F[i];
  });
  return Array.from(N, v => v || 0);
};
// Datos de cada gráfico y, si hay histogramas, el intervalo sugerido
export function stArma(I) {
  const S = stD();
  if (!I.length) stNo('No Graph');
  const G = I.map(i => {
      const g = S.g[i],
        una = stUna(g.t),
        d = stDatos(g.x, una ? 0 : g.y, g.t === 'NPP' ? 0 : g.f),
        q: any = { i, g, d, una, t: g.t, k: stKR(g.t) };
      if (q.k) {
        q.R = stReg(q.k, d);
        if (q.k === 'Sin') D.ang = 'Rad';
      }
      if (una) q.u = stUno(d.X, d.F);
      if (g.t === 'N·Dis' && !(q.u.sn > 0)) stNo();
      return q;
    }),
    H = G.filter(q => q.t === 'Hist' || q.t === 'Brkn');
  if (!H.length) return { G, H };
  const a = Math.min(...H.map(q => q.u.min)),
    b = Math.max(...H.map(q => q.u.max)),
    r = (b - a) / 9 || 1,
    e = 10 ** (Math.floor(Math.log10(r)) - 2),
    Q = { st: a, p: +(Math.ceil(r / e - 1e-9) * e).toPrecision(3) };
  return { G, H, Q };
}
export const stInterv = (H, Q) => {
  if (!(Q.p > 0)) stNo();
  H.forEach(q => {
    q.B = stBarras(q.d, Q.st, Q.p);
    q.Q = { ...Q };
    if (!q.B.length || q.B.length > 1000) stNo();
  });
};
export function stGraficar(I, Q0?: any) {
  const { G, H, Q } = stArma(I);
  const listo = () => {
    if (H.length) stInterv(H, Q0 || Q);
    STGR.abrir(G);
    STGR.de = { I, Q: Q0 || Q }; // para rehacerlo al abrir
  };
  if (!H.length || Q0) return listo();
  const f = stForm(
    'Set Interval',
    () => [
      {
        n: 'Start',
        v: () => stFmt(Q.st),
        num: v => {
          Q.st = v;
        },
      },
      {
        n: 'pitch',
        v: () => stFmt(Q.p),
        num: v => {
          if (!(v > 0)) stNo();
          Q.p = v;
        },
      },
      { n: 'Draw:[EXE]', exe: listo },
    ],
    5,
  );
  const k0 = f.key;
  f.vuelve = STAT;
  f.draw = function () {
    STAT.draw(true);
    marco(9, 3, 110, 47);
    marco(10, 4, 108, 45);
    txt('Set Interval', 14, 8);
    this.F.forEach((q, i) => {
      const y = 24 + i * 8,
        s = i === this.i && i < 2;
      if (i === 2) return txt('Draw:[EXE]', 32, y);
      if (s && this.ed) {
        txt(q.n + ':', 14, y);
        return pintaEd(this.ed, 50, y, 1);
      }
      if (s) rect(12, y - 1, 104, 8, 1);
      txt(q.n + ':' + q.v(), 14, y, s ? 0 : 1);
    });
  };
  f.key = function (c) {
    const h = !!this.ed;
    if (c === 'EXE' && !h) return void intento(listo);
    k0.call(this, c);
    if (this.i > 1) this.i = c === 'UP' ? 1 : 0;
  };
}
export const STGR = Object.assign(Object.create(GRAF), {
  nom: 'STAT GRAPH',
  buf: nuevaLCD(),
  plano: null,
  L: [],
  G: [],
  extra: [],
  defs: [],
  limpio() {
    GRAF.limpio.call(this);
    this.st = this.sel = this.yc = null;
  },
  abrir(G) {
    this.G = G;
    this.de = null;
    this.conDef = false;
    this.extra = [];
    this.defs = [];
    this.pg = 0;
    this.vuelve = STAT;
    ponCapa(null);
    this.limpio();
    if (stD().wind === 'Auto') this.auto();
    this.orig = { ...D.vw };
    this.prev = null;
    this.pinta();
    ponModo(this);
    guardar();
  },
  auto() {
    const X = [],
      Y = [];
    this.G.forEach(q => {
      const t = q.t;
      if (q.B) {
        X.push(q.Q.st, q.Q.st + q.B.length * q.Q.p);
        Y.push(0, Math.max(...q.B));
        return;
      }
      X.push(Math.min(...q.d.X), Math.max(...q.d.X));
      if (t === 'N·Dis') Y.push(0, 1 / (q.u.sn * Math.sqrt(2 * Math.PI)));
      else if (t === 'NPP') {
        const z = stZnpp(q.d.X.length);
        Y.push(z[0], z[z.length - 1]);
      } else if (!q.una) Y.push(Math.min(...q.d.Y), Math.max(...q.d.Y));
    });
    if (!Y.length) Y.push(0, 1);
    stVent(Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y));
  },
  firma: () => JSON.stringify([D.vw, D.cfg.axes, D.cfg.grid, D.cfg.label, D.cfg.draw]),
  pinta() {
    const s = LCD.slice();
    cls();
    this.L = [];
    this.ras = [];
    let caja = 0;
    try {
      ejes();
      stBorde();
      this.G.forEach(q => {
        tinte(q.i);
        const { d, u, g, t } = q,
          tit = 'StatGraph' + (q.i + 1),
          seg = P => P.forEach((p, i) => i && linea(P[i - 1][0], P[i - 1][1], p[0], p[1])),
          P = L => L.map(([x, y]) => [lim(pxX(x)), lim(pxY(y))]);
        let pts, ley;
        if (t === 'Scat' || t === 'xy') {
          pts = d.X.map((x, i) => [x, d.Y[i]]);
          const Z = P(pts);
          if (t === 'xy') seg(Z);
          Z.forEach(([x, y]) => stMarca(x, y, g.m));
        } else if (t === 'NPP') {
          const z = stZnpp(d.X.length);
          pts = d.X.slice()
            .sort((a, b) => a - b)
            .map((x, i) => [x, z[i]]);
          P(pts).forEach(([x, y]) => stMarca(x, y, g.m));
        } else if (t === 'Hist') {
          const y0 = lim(pxY(0));
          q.B.forEach((n, k) => {
            if (!n) return;
            const [[a, y], [b]] = P([
              [q.Q.st + k * q.Q.p, n],
              [q.Q.st + (k + 1) * q.Q.p, n],
            ]);
            seg([
              [a, y0],
              [a, y],
              [b, y],
              [b, y0],
            ]);
          });
          pts = q.B.map((n, k) => [q.Q.st + k * q.Q.p, n, q.Q.st + (k + 0.5) * q.Q.p]);
        } else if (t === 'Brkn') {
          pts = q.B.map((n, k) => [q.Q.st + (k + 0.5) * q.Q.p, n]);
          seg(P(pts));
        } else if (t === 'Box' || t === 'ModB') {
          const y = 14 + 16 * caja++,
            i = u.q3 - u.q1,
            dn = d.X.filter(x => t === 'Box' || (x >= u.q1 - 1.5 * i && x <= u.q3 + 1.5 * i)),
            a = Math.min(...dn),
            b = Math.max(...dn),
            f = v => Math.round(lim(pxX(v))),
            [A, Q1, M, Q3, B] = [a, u.q1, u.med, u.q3, b].map(f);
          linea(A, y, Q1, y);
          linea(Q3, y, B, y);
          for (const [v, h] of [
            [A, 3],
            [B, 3],
            [Q1, 6],
            [M, 6],
            [Q3, 6],
          ])
            linea(v, y - h, v, y + h);
          linea(Q1, y - 6, Q3, y - 6);
          linea(Q1, y + 6, Q3, y + 6);
          const fu = t === 'Box' ? [] : [...new Set<number>(d.X.filter(x => x < a || x > b))].sort((p, q) => p - q);
          fu.forEach(x => stMarca(f(x), y, 0));
          pts = [
            ...fu.filter(x => x < a).map(x => [x, 'minX']),
            [a, 'minX'],
            [u.q1, 'Q1'],
            [u.med, 'Med'],
            [u.q3, 'Q3'],
            [b, 'maxX'],
            ...fu.filter(x => x > b).map(x => [x, 'maxX']),
          ];
          if (t === 'ModB') {
            pts.forEach((p, k) => {
              if ((p[1] === 'minX' || p[1] === 'maxX') && k && k < pts.length - 1) p[1] = 'X';
            });
          }
          ley = y;
        } else {
          const f =
            t === 'N·Dis'
              ? x => Math.exp(-((x - u.m) ** 2) / (2 * u.sn ** 2)) / (u.sn * Math.sqrt(2 * Math.PI))
              : q.R.f;
          curva(f);
          this.L.push({ n: 'Y', ty: 'Y=', s: t === 'N·Dis' ? 'N-Dist' : q.R.s, f, tit, reg: t !== 'N·Dis' });
          this.ras.push({ tit, f });
          return;
        }
        this.ras.push({ tit, pts, ley });
      });
      tinte(1);
      this.extra.forEach(R => {
        curva(R.f);
        this.L.push({ n: 'Y', ty: 'Y=', s: R.s, f: R.f, tit: 'Regression', reg: true });
        this.ras.push({ tit: 'Regression', f: R.f });
      });
      this.defs = this.conDef ? activas().filter(y => y.ty === 'Y=') : [];
      this.defs.forEach(y => {
        tinte(y.i + 2);
        curva(y.f);
        this.L.push({ ...y, tit: y.n + '=' + y.s });
        this.ras.push({ tit: y.n + '=' + y.s, f: y.f });
      });
    } finally {
      tinte();
      this.buf.set(LCD);
      LCD.set(s);
    }
    this.fir = this.firma();
  },
  ins(s) {
    if (this.yc) return this.pideX(this.yc.y, s === 'X' ? '' : s);
    GRAF.ins.call(this, s);
  },
  draw() {
    if (this.fir !== this.firma()) intento(() => this.pinta());
    ponG(this.buf);
    const tit = s => {
        s = s.slice(0, 21);
        rect(0, 0, s.length * 6 + 1, 8, 0);
        txt(s, 1, 0);
      },
      co = D.cfg.coord === 'On';
    if (this.sel) {
      tit(this.sel.L[this.sel.i]);
      stMas(63, 31);
      rect(0, 56, W, 8, 0);
      return;
    }
    if (this.yc) {
      const { x, v, y } = this.yc;
      tit(y.tit);
      const i = pxX(x),
        j = pxY(v);
      if (i >= 0 && i <= 126 && j >= 0 && j <= 55) stMas(Math.round(i), Math.round(j));
      rect(0, 56, W, 8, 0);
      if (co) stPie('X=' + coN(x), 'Y=' + coN(v));
      return;
    }
    if (this.st) {
      const R = this.ras[this.st.k];
      tit(R.tit);
      if (R.f) {
        const x = gx(this.st.i),
          y = R.f(x);
        if (Number.isFinite(y)) stCruz(this.st.i, Math.round(lim(pxY(y))));
        stPie(co ? 'X=' + coN(x) : '', co ? 'Y=' + coN(y) : '');
      } else {
        const p = R.pts[this.st.i],
          bx = R.ley !== undefined;
        stCruz(Math.round(lim(pxX(p[2] ?? p[0]))), bx ? R.ley : Math.round(lim(pxY(p[1]))));
        stPie(co ? (bx ? p[1] : 'X') + '=' + coN(p[0]) : '', co && !bx ? 'Y=' + coN(p[1]) : '');
      }
      return;
    }
    GRAF.draw.call(this);
    if (!(this.pts || this.mar || this.pun || this.msg || this.tr))
      barra(
        this.pg
          ? ['PICT', '!Y-CAL', '', '', '', '!▷']
          : ['!TRACE', 'ZOOM', 'SKTCH', 'CALC', this.G.some(q => !q.una) ? '!DefG' : '', '!▷'],
      );
  },
  elige(L, cb) {
    this.limpio();
    this.sel = { L, i: 0, cb };
  },
  dibujaReg(R) {
    if (R.k === 'Sin') D.ang = 'Rad';
    this.extra = [R];
    ponModo(this);
    this.limpio();
    this.pinta();
    guardar();
  },
  pideX(y, v = '') {
    pedir(
      'Enter X-Value  X:',
      s => {
        const x = stEval(s),
          z = y.f(x);
        if (!Number.isFinite(z)) stNo();
        this.limpio();
        this.yc = { x, v: z, y };
        D.vars.X = x;
        D.vars.Y = z;
      },
      v,
    );
  },
  mCalc() {
    const U = this.G.filter(q => q.una),
      P = this.G.filter(q => !q.una),
      con = (Q, f) =>
        Q.length > 1
          ? this.elige(
              Q.map(q => 'StatGraph' + (q.i + 1)),
              k => {
                this.limpio();
                f(Q[k].d);
              },
            )
          : intento(() => f(Q[0].d)),
      dib = {
        F6: [
          'DRAW',
          () => {
            ponModo(this);
          },
        ],
      };
    const u1 = ['1VAR', () => con(U, d => stRes('1-Variable', stL1(stCalc1(d)), dib))];
    if (!P.length) return abrirF(3, [u1]);
    abrirF(3, [
      ['2VAR', () => con(P, d => stRes('2-Variable', stCalc2(d), dib))],
      ...stREG.map(([k]) => [
        k,
        () =>
          con(P, d => {
            const R = stCalcReg(k, d);
            stRes(R.tit, stDer(R.lin), { F5: ['COPY', () => stCopiar(R.s)], F6: ['DRAW', () => this.dibujaReg(R)] });
          }),
      ]),
      ...(U.length ? [u1] : []),
    ]);
  },
  key(c) {
    const dx = { LEFT: -1, RIGHT: 1 }[c] || 0,
      dy = { UP: -1, DOWN: 1 }[c] || 0,
      sale = c === 'EXIT' || c === 'AC';
    if (this.sel) {
      const s = this.sel,
        n = s.L.length;
      if (sale) this.limpio();
      else if (dx || dy) s.i = (s.i + n + dx + dy) % n;
      else if (c === 'EXE') intento(() => s.cb(s.i));
      return;
    }
    if (this.yc && !/^F/.test(c)) {
      if (sale) this.limpio();
      return;
    }
    if (this.st && (!/^F/.test(c) || c === 'F1')) {
      const s = this.st,
        R = this.ras[s.k];
      if (sale || c === 'F1') return this.limpio();
      if (dx) s.i = R.f ? Math.max(0, Math.min(126, s.i + dx)) : (s.i + R.pts.length + dx) % R.pts.length;
      if (dy) {
        const n = this.ras.length;
        s.k = (s.k + n + dy) % n;
        const Q = this.ras[s.k];
        if (Q !== R) s.i = Q.f ? 63 : 0;
      }
      return;
    }
    if (!/^F/.test(c)) return GRAF.key.call(this, c);
    this.st = this.yc = null;
    if (c === 'F6') {
      this.limpio();
      this.pg ^= 1;
      return;
    }
    if (this.pg) {
      if (c === 'F1') GRAF.key.call(this, c);
      if (c === 'F2') {
        if (!this.L.length) {
          ponAviso('No Data');
          return;
        }
        this.elige(
          this.L.map(y => y.tit),
          k => {
            const y = this.L[k];
            this.pideX(y);
          },
        );
      }
      return;
    }
    if (c === 'F1') {
      this.limpio();
      this.st = { k: 0, i: this.ras[0].f ? 63 : 0 };
    }
    if (c === 'F2' || c === 'F3') GRAF.key.call(this, c);
    if (c === 'F4') this.mCalc();
    if (c === 'F5' && this.G.some(q => !q.una)) stDefG();
  },
});
const stZnpp = n => Array.from({ length: n }, (_, i) => stInv((i + 0.5) / n));
// Lista de funciones para superponer una al gráfico (DefG)
function stDefG() {
  D.tipo = 'Y=';
  const m = Object.assign(Object.create(GRPH), {
    nom: 'STAT DefG',
    i: 0,
    ed: null,
    pg: 0,
    vuelve: STGR,
    origen: null,
    draw() {
      GRPH.draw.call(this);
      barra(['!SEL', '!DEL', '', '', '', '!DRAW']);
    },
    key(c) {
      if (/^F[345]$/.test(c)) return;
      if ((c === 'EXIT' || c === 'EXE') && !this.ed) {
        if (c === 'EXIT') ponModo(STGR);
        return;
      }
      if (c === 'F6') {
        if (this.fija())
          intento(() => {
            if (!activas().some(y => y.ty === 'Y=')) stNo('No Function');
            STGR.conDef = true;
            STGR.limpio();
            STGR.pinta();
            ponModo(STGR);
          });
        return;
      }
      GRPH.key.call(this, c);
    },
  });
  ponModo(m);
}
// Elige en qué función Y guardar la fórmula de la regresión
function stCopiar(s) {
  const v = modo,
    i = D.Y.findIndex(y => !y.s && !y.s2);
  ponModo({
    nom: 'STAT COPY',
    i: Math.max(0, i),
    vuelve: v,
    draw() {
      txt('Graph Func', 1, 0);
      const p = Math.max(0, Math.min(this.i - 3, D.Y.length - 6));
      for (let k = 0; k < 6; k++) {
        const q = k + p,
          y = D.Y[q],
          z = q === this.i;
        if (z) rect(0, 8 + k * 8, W, 8, 1);
        txt(((y.ty || 'Y')[0] + (q + 1) + (y.s ? '=' : ':') + y.s).slice(0, 21), 1, 8 + k * 8, z ? 0 : 1);
      }
    },
    key(c) {
      const n = D.Y.length;
      if (c === 'UP') this.i = (this.i + n - 1) % n;
      if (c === 'DOWN') this.i = (this.i + 1) % n;
      if (c === 'EXIT' || c === 'AC') ponModo(v);
      if (c === 'EXE') {
        D.Y[this.i] = { s, on: true, ty: 'Y=' };
        guardar();
        ponModo(v);
      }
    },
  });
}
// ---------- funciones especiales ----------
const stLan = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
];
const stLG = x => {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - stLG(1 - x);
  x--;
  let a = stLan[0];
  const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += stLan[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
};
// Resto de Stirling y desvío de Loader: evitan restar números grandes
const stRS = n => {
  if (n <= 15) return stLG(n + 1) - (n + 0.5) * Math.log(n) + n - 0.5 * Math.log(2 * Math.PI);
  const q = 1 / (n * n);
  return (1 / 12 - (1 / 360 - (1 / 1260 - (1 / 1680 - q / 1188) * q) * q) * q) / n;
};
const stBD = (x, m) => {
  if (Math.abs(x - m) < 0.1 * (x + m)) {
    const v = (x - m) / (x + m);
    let s = (x - m) * v,
      e = 2 * x * v;
    for (let j = 1; j < 1000; j++) {
      e *= v * v;
      const t = s + e / (2 * j + 1);
      if (t === s) break;
      s = t;
    }
    return s;
  }
  return x * Math.log(x / m) + m - x;
};
const stPoi = (x, m) =>
  m === 0
    ? +(x === 0)
    : x === 0
      ? Math.exp(-m)
      : !Number.isFinite(m)
        ? 0
        : Math.exp(-stRS(x) - stBD(x, m)) / Math.sqrt(2 * Math.PI * x); // e^−m·m^x/Γ(x+1)
const stBin = (x, n, p, q = 1 - p) => {
  if (p === 0) return +(x === 0);
  if (q === 0) return +(x === n);
  if (x === 0) return Math.exp(p < 0.1 ? n * Math.log1p(-p) : n * Math.log(q));
  if (x === n) return Math.exp(q < 0.1 ? n * Math.log1p(-q) : n * Math.log(p));
  return (
    Math.exp(stRS(n) - stRS(x) - stRS(n - x) - stBD(x, n * p) - stBD(n - x, n * q)) *
    Math.sqrt(n / (2 * Math.PI * x * (n - x)))
  );
};
// Gamma incompleta regularizada: [P(a,x), Q(a,x)]
function stGam(a, x) {
  if (x <= 0) return [0, 1];
  if (!Number.isFinite(x) || x > 1e30) return [1, 0];
  const d = stPoi(a, x);
  if (x < a + 1) {
    let s = 1,
      t = 1;
    for (let k = 1; k < 1e6; k++) {
      t *= x / (a + k);
      s += t;
      if (t < s * 1e-17) break;
    }
    const p = Math.min(1, s * d);
    return [p, 1 - p];
  }
  let b = x + 1 - a,
    c = 1e300,
    e = 1 / b,
    h = e;
  for (let i = 1; i < 1e6; i++) {
    const n = -i * (i - a);
    b += 2;
    e = 1 / (n * e + b || 1e-300);
    c = b + n / c || 1e-300;
    const z = c * e;
    h *= z;
    if (Math.abs(z - 1) < 4e-16) break;
  }
  const q = Math.min(1, d * a * h);
  return [1 - q, q];
}
// Beta incompleta regularizada I_x(a,b), con y = 1−x dado aparte
function stBeta(a, b, x, y = 1 - x) {
  if (x <= 0) return 0;
  if (y <= 0) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - stBeta(b, a, y, x);
  const q = a + b,
    f = z => z || 1e-300;
  let c = 1,
    d = 1 / f(1 - (q * x) / (a + 1)),
    h = d;
  for (let m = 1; m < 1e6; m++) {
    const k = 2 * m;
    let n = (m * (b - m) * x) / ((a + k - 1) * (a + k));
    d = 1 / f(1 + n * d);
    c = f(1 + n / c);
    h *= d * c;
    n = (-(a + m) * (q + m) * x) / ((a + k) * (a + k + 1));
    d = 1 / f(1 + n * d);
    c = f(1 + n / c);
    const z = d * c;
    h *= z;
    if (Math.abs(z - 1) < 4e-16) break;
  }
  return Math.min(1, ((stBin(a, q, x, y) * b) / q) * h);
}
const stFi = t => {
    const [p, q] = stGam(0.5, (t * t) / 2);
    return t < 0 ? q / 2 : 0.5 + p / 2;
  },
  stFiD = t => Math.exp((-t * t) / 2) / Math.sqrt(2 * Math.PI);
const stInv = p => {
  if (p === 0.5) return 0;
  if (p > 0.5) return -stInv(1 - p);
  const t = Math.sqrt(-2 * Math.log(p));
  let x = -(
    t -
    (2.515517 + 0.802853 * t + 0.010328 * t * t) / (1 + 1.432788 * t + 0.189269 * t * t + 0.001308 * t ** 3)
  );
  for (let k = 0; k < 4; k++) {
    const e = (stFi(x) - p) / stFiD(x);
    x -= e / (1 + (x * e) / 2);
  }
  return x;
};
const stTD0 = v =>
  v > 30
    ? Math.exp(-1 / (4 * v) + 1 / (24 * v ** 3) - 1 / (20 * v ** 5)) / Math.sqrt(2 * Math.PI)
    : Math.exp(stLG((v + 1) / 2) - stLG(v / 2)) / Math.sqrt(Math.PI * v); // constante de la t
const stTQ = (t, v) => {
    const c = v / (v + t * t),
      q = 0.5 * stBeta(v / 2, 0.5, c, (t * t) / (v + t * t));
    return t < 0 ? 1 - q : q;
  },
  stTD = (t, v) => stTD0(v) * Math.exp((-(v + 1) / 2) * Math.log1p((t * t) / v));
const stTC = (a, v) => {
  let l = 0,
    h = 1;
  while (stTQ(h, v) > a && h < 1e300) h *= 2;
  for (let k = 0; k < 200; k++) {
    const m = (l + h) / 2;
    if (m === l || m === h) break;
    if (stTQ(m, v) > a) l = m;
    else h = m;
  }
  return (l + h) / 2;
}; // valor crítico de cola derecha
const stFQ = (x, n, d) => (x <= 0 ? 1 : x > 1e90 ? 0 : stBeta(d / 2, n / 2, d / (d + n * x), (n * x) / (d + n * x))),
  stFP2 = (x, n, d) => (x <= 0 ? 0 : x > 1e90 ? 1 : stBeta(n / 2, d / 2, (n * x) / (d + n * x), d / (d + n * x)));
const stFD = (x, n, d) =>
  x < 0
    ? 0
    : x === 0
      ? n === 2
        ? 1
        : n < 2
          ? Infinity
          : 0
      : ((n / 2 / x) * stBin(n / 2, (n + d) / 2, (n * x) / (d + n * x), d / (d + n * x)) * d) / (n + d);
const stCD = (x, v) =>
  x < 0 ? 0 : x === 0 ? (v === 2 ? 0.5 : v < 2 ? Infinity : 0) : (v / 2 / x) * stPoi(v / 2, x / 2);
const stTramo = (a, b, P, Q) => (a > b ? -stTramo(b, a, P, Q) : P(a) > 0.5 ? Q(a) - Q(b) : P(b) - P(a));
// ---------- tests, intervalos y distribuciones ----------
const stOP = ['≠', '<', '>'],
  stX1 = stXM + '1',
  stX2 = stXM + '2',
  stS1 = 'x1' + stN1,
  stS2 = 'x2' + stN1,
  stP1 = stPH + '1',
  stP2 = stPH + '2';
const stNUM = {
    mu0: 'µ0',
    s: 'σ',
    s1: 'σ1',
    s2: 'σ2',
    m: stXM,
    n: 'n',
    m1: stX1,
    n1: 'n1',
    m2: stX2,
    n2: 'n2',
    sx: 'x' + stN1,
    sx1: stS1,
    sx2: stS2,
    p0: 'p0',
    x: 'x',
    x1: 'x1',
    x2: 'x2',
    cl: 'C-Level',
    lo: 'Lower',
    up: 'Upper',
    df: 'df',
    nd: 'n:df',
    dd: 'd:df',
    ar: 'Area',
    mu: 'µ',
    nt: 'Numtrial',
    p: 'p',
  },
  stLIS = {
    l: 'List',
    l1: 'List(1)',
    l2: 'List(2)',
    xl: 'XList',
    yl: 'YList',
    fa: 'Factor A',
    fb: 'Factor B',
    dep: 'Dependnt',
  },
  stFRE = { f: 'Freq', f1: 'Freq(1)', f2: 'Freq(2)' };
const stNat = (...L) => {
    if (!L.every(stEnt)) stNo();
  },
  stPos = (...L) => {
    if (!L.every(v => v > 0)) stNo();
  },
  stProb = p => {
    if (!(p >= 0 && p <= 1)) stNo();
  };
const stM1 = (p, l = 'l', f = 'f', m = 'm', n = 'n', sx = 'sx') => {
    if (p.data) {
      stNat(p[n]);
      return { m: p[m], n: p[n], sn1: p[sx] };
    }
    const d = stDatos(p[l], 0, p[f]);
    return stSum(d.X, d.F);
  },
  stM2 = p => [stM1(p, 'l1', 'f1', 'm1', 'n1', 'sx1'), stM1(p, 'l2', 'f2', 'm2', 'n2', 'sx2')];
const stCola = (z, c, Q) => (c === 0 ? Math.min(1, 2 * Q(Math.abs(z))) : c === 1 ? Q(-z) : Q(z)),
  stZona = (z, c) => (c === 0 ? x => Math.abs(x) >= Math.abs(z) : c === 1 ? x => x <= z : x => x >= z);
const stVZ = [-3.2, 3.2, 1, -0.1, 0.45, 0.1],
  stVC = [0, 11.5, 2, -0.1, 0.5, 0.1];
const stGZ = (z, c, p) => ({
    r: 'Z',
    n: 'z',
    v: z,
    p,
    f: stFiD,
    sh: stZona(z, c),
    pts: c ? [z] : [-Math.abs(z), Math.abs(z)],
    w: stVZ,
  }),
  stGT = (t, c, p, v) => ({ ...stGZ(t, c, p), r: 'T', n: 't', f: x => stTD(x, v) });
const stSx = (p, L) => (p.data ? [] : L),
  stZt = z => stFi(-z),
  stNiv = p => {
    let c = p.cl;
    if (c >= 1) c /= 100;
    if (!(c > 0 && c < 1)) stNo();
    return (1 - c) / 2;
  },
  stIz = (d, e, z) => [
    ['Left', d - z * e],
    ['Right', d + z * e],
  ];
const stWel = (a, b): { e: number; df: number; sp?: number } => {
    const u = a.sn1 ** 2 / a.n,
      v = b.sn1 ** 2 / b.n,
      C = u / (u + v);
    return { e: Math.sqrt(u + v), df: 1 / ((C * C) / (a.n - 1) + (1 - C) ** 2 / (b.n - 1)) };
  },
  stPool = (a, b) => {
    const df = a.n + b.n - 2,
      sp = Math.sqrt(((a.n - 1) * a.sn1 ** 2 + (b.n - 1) * b.sn1 ** 2) / df);
    return { df, sp, e: sp * Math.sqrt(1 / a.n + 1 / b.n) };
  };
const stT2 = p => {
  const [a, b] = stM2(p);
  if (a.n < 2 || b.n < 2) stNo();
  if (p.data) stPos(a.sn1, b.sn1);
  const q = p.pool ? stPool(a, b) : stWel(a, b);
  if (!(q.e > 0)) stNo();
  return {
    a,
    b,
    q,
    lin: [
      [stX1, a.m],
      [stX2, b.m],
      [stS1, a.sn1],
      [stS2, b.sn1],
      ...(p.pool ? [['xp' + stN1, q.sp]] : []),
      ['n1', a.n],
      ['n2', b.n],
    ],
  };
};
const stDisc = (p, f, mal?: any) => {
  const g = x => {
    if (!Number.isInteger(x) || x < 0 || (mal && mal(x))) stNo();
    return f(x);
  };
  return p.data ? { solo: g(p.x) } : { col: stDatos(p.l, 0, 0).X.map(g) };
};
const stAcum = (f, x) => {
  let s = 0;
  for (let k = 0; k <= x; k++) s += f(k);
  return Math.min(1, s);
};
// id: título, campos con lista, campos con variable (o null), cálculo → {lin, g?}. 'c:A:B' es la condición sobre A comparada con B
const stAV = {
  z1: [
    '1-Sample ZTest',
    'data c:µ:µ0 mu0 s l f',
    'data c:µ:µ0 mu0 s m n',
    p => {
      stPos(p.s);
      const a = stM1(p),
        z = (a.m - p.mu0) / (p.s / Math.sqrt(a.n)),
        q = stCola(z, p.c, stZt);
      return {
        con: 'µ'.padEnd(5) + stOP[p.c] + stFmt(p.mu0),
        lin: [['z', z], ['p', q], [stXM, a.m], ...stSx(p, [['x' + stN1, a.sn1]]), ['n', a.n]],
        g: stGZ(z, p.c, q),
      };
    },
  ],
  z2: [
    '2-Sample ZTest',
    'data c:µ1:µ2 s1 s2 l1 l2 f1 f2',
    'data c:µ1:µ2 s1 s2 m1 n1 m2 n2',
    p => {
      stPos(p.s1, p.s2);
      const [a, b] = stM2(p),
        z = (a.m - b.m) / Math.sqrt(p.s1 ** 2 / a.n + p.s2 ** 2 / b.n),
        q = stCola(z, p.c, stZt);
      return {
        con: 'µ1'.padEnd(5) + stOP[p.c] + 'µ2',
        lin: [
          ['z', z],
          ['p', q],
          [stX1, a.m],
          [stX2, b.m],
          ...stSx(p, [
            [stS1, a.sn1],
            [stS2, b.sn1],
          ]),
          ['n1', a.n],
          ['n2', b.n],
        ],
        g: stGZ(z, p.c, q),
      };
    },
  ],
  zp1: [
    '1-Prop ZTest',
    'c:Prop:p0 p0 x n',
    null,
    p => {
      stNat(p.n);
      if (!(p.p0 > 0 && p.p0 < 1) || !Number.isInteger(p.x) || p.x < 0 || p.x > p.n) stNo();
      const h = p.x / p.n,
        z = (h - p.p0) / Math.sqrt((p.p0 * (1 - p.p0)) / p.n),
        q = stCola(z, p.c, stZt);
      return {
        con: 'Prop'.padEnd(5) + stOP[p.c] + stFmt(p.p0),
        lin: [
          ['z', z],
          ['p', q],
          [stPH, h],
          ['n', p.n],
        ],
        g: stGZ(z, p.c, q),
      };
    },
  ],
  zp2: [
    '2-Prop ZTest',
    'c:p1:p2 x1 n1 x2 n2',
    null,
    p => {
      stNat(p.n1, p.n2);
      if (![p.x1, p.x2].every(v => Number.isInteger(v) && v >= 0) || p.x1 > p.n1 || p.x2 > p.n2) stNo();
      const a = p.x1 / p.n1,
        b = p.x2 / p.n2,
        h = (p.x1 + p.x2) / (p.n1 + p.n2),
        e = Math.sqrt(h * (1 - h) * (1 / p.n1 + 1 / p.n2));
      stPos(e);
      const z = (a - b) / e,
        q = stCola(z, p.c, stZt);
      return {
        con: 'p1'.padEnd(5) + stOP[p.c] + 'p2',
        lin: [
          ['z', z],
          ['p', q],
          [stP1, a],
          [stP2, b],
          [stPH, h],
          ['n1', p.n1],
          ['n2', p.n2],
        ],
        g: stGZ(z, p.c, q),
      };
    },
  ],
  t1: [
    '1-Sample tTest',
    'data c:µ:µ0 mu0 l f',
    'data c:µ:µ0 mu0 m sx n',
    p => {
      const a = stM1(p);
      if (a.n < 2) stNo();
      stPos(a.sn1);
      const t = (a.m - p.mu0) / (a.sn1 / Math.sqrt(a.n)),
        v = a.n - 1,
        q = stCola(t, p.c, x => stTQ(x, v));
      return {
        con: 'µ'.padEnd(5) + stOP[p.c] + stFmt(p.mu0),
        lin: [
          ['t', t],
          ['p', q],
          [stXM, a.m],
          ['x' + stN1, a.sn1],
          ['n', a.n],
        ],
        g: stGT(t, p.c, q, v),
      };
    },
  ],
  t2: [
    '2-Sample tTest',
    'data c:µ1:µ2 l1 l2 f1 f2 pool',
    'data c:µ1:µ2 m1 sx1 n1 m2 sx2 n2 pool',
    p => {
      const { a, b, q, lin } = stT2(p),
        t = (a.m - b.m) / q.e,
        v = stCola(t, p.c, x => stTQ(x, q.df));
      return {
        con: 'µ1'.padEnd(5) + stOP[p.c] + 'µ2',
        lin: [['t', t], ['p', v], ['df', q.df], ...lin],
        g: stGT(t, p.c, v, q.df),
      };
    },
  ],
  tr: [
    'LinearReg tTest',
    'c:β_&_ρ:0 xl yl f',
    null,
    p => {
      const d = stDatos(p.xl, p.yl, p.f),
        R = stRecta(d.X, d.Y, d.F),
        v = R.n - 2;
      if (v < 1) stNo();
      const t = R.r * Math.sqrt(v / (1 - R.r * R.r)),
        o = stOP[p.c],
        S = stD(),
        q = stCola(t, p.c, x => stTQ(x, v));
      if (Number.isNaN(t)) stNo();
      if (S.resid) {
        D.listas[S.resid] = d.X.map((x, i) => d.Y[i] - R.a - R.b * x);
        if (p.sr === S.resid) p = { ...p, sr: 0 };
      }
      return {
        sr: p.sr,
        con: ' β' + o + '0 & ρ' + o + '0',
        lin: [
          ['t', t],
          ['p', q],
          ['df', v],
          ['a', R.a],
          ['b', R.b],
          ['s', Math.sqrt(R.e / v)],
          ['r', R.r],
          ['r²', R.r * R.r],
        ],
        cp: stTxt(R.a) + (R.b < 0 ? '' : '+') + stTxt(R.b) + 'X',
      };
    },
  ],
  chi: [
    'χ² Test',
    'obs exp',
    null,
    p => {
      const M = D.matrices[p.obs];
      if (!M || !M.length) stNo('No Data');
      if (M.length < 2 || M[0].length < 2) stNo('Dim ERROR');
      if (M.some(f => f.some(v => !Number.isInteger(v) || v < 0))) stNo();
      const f = M.map(r => r.reduce((a, b) => a + b, 0)),
        c = M[0].map((_, j) => M.reduce((a, r) => a + r[j], 0)),
        T = f.reduce((a, b) => a + b, 0);
      stPos(...f, ...c);
      const E = f.map(a => c.map(b => (a * b) / T));
      let x = 0;
      M.forEach((r, i) =>
        r.forEach((v, j) => {
          x += (v - E[i][j]) ** 2 / E[i][j];
        }),
      );
      const df = (f.length - 1) * (c.length - 1),
        q = stGam(df / 2, x / 2)[1];
      D.matrices[p.exp] = E;
      return {
        lin: [
          ['χ²', x],
          ['p', q],
          ['df', df],
        ],
        mat: true,
        g: { r: 'CHI', n: 'χ²', va: 'C', v: x, p: q, f: t => stCD(t, df), sh: t => t >= x, pts: [x], w: stVC },
      };
    },
  ],
  f2: [
    '2-Sample FTest',
    'data c:σ1:σ2 l1 l2 f1 f2',
    'data c:σ1:σ2 sx1 n1 sx2 n2',
    p => {
      const [a, b] = stM2(p);
      if (a.n < 2 || b.n < 2) stNo();
      stPos(a.sn1, b.sn1);
      const F = (a.sn1 / b.sn1) ** 2,
        u = a.n - 1,
        v = b.n - 1,
        P = stFP2(F, u, v),
        Q = stFQ(F, u, v),
        q = p.c === 0 ? Math.min(1, 2 * Math.min(P, Q)) : p.c === 1 ? P : Q;
      let o = F;
      if (!p.c) {
        const [obj, G, baja] = P < Q ? [P, stFQ, false] : [Q, stFP2, true];
        let l = 0,
          h = 1;
        if (!baja) {
          while (G(h, u, v) > obj && h < 1e60) h *= 2;
        }
        for (let k = 0; k < 200; k++) {
          const m = (l + h) / 2;
          if (baja ? G(m, u, v) < obj : G(m, u, v) > obj) l = m;
          else h = m;
        }
        o = (l + h) / 2;
      }
      const [i, s] = [Math.min(F, o), Math.max(F, o)];
      return {
        con: 'σ1'.padEnd(5) + stOP[p.c] + 'σ2',
        lin: [
          ['F', F],
          ['p', q],
          ...stSx(p, [
            [stX1, a.m],
            [stX2, b.m],
          ]),
          [stS1, a.sn1],
          [stS2, b.sn1],
          ['n1', a.n],
          ['n2', b.n],
        ],
        g: {
          r: 'F',
          n: 'F',
          v: F,
          p: q,
          f: t => stFD(t, u, v),
          sh: p.c === 0 ? t => t <= i || t >= s : p.c === 1 ? t => t <= F : t => t >= F,
          pts: p.c ? [F] : [i, s],
          x1: Math.max(5, Math.min(1e6, s * 1.3)),
        },
      };
    },
  ],
  an: ['ANOVA', 'many fa fb dep', null, p => stAnova(p)],
  iz1: [
    '1-Sample ZInterval',
    'data cl s l f',
    'data cl s m n',
    p => {
      stPos(p.s);
      const a = stM1(p);
      return {
        lin: [
          ...stIz(a.m, p.s / Math.sqrt(a.n), -stInv(stNiv(p))),
          [stXM, a.m],
          ...stSx(p, [['x' + stN1, a.sn1]]),
          ['n', a.n],
        ],
      };
    },
  ],
  iz2: [
    '2-Sample ZInterval',
    'data cl s1 s2 l1 l2 f1 f2',
    'data cl s1 s2 m1 n1 m2 n2',
    p => {
      stPos(p.s1, p.s2);
      const [a, b] = stM2(p);
      return {
        lin: [
          ...stIz(a.m - b.m, Math.sqrt(p.s1 ** 2 / a.n + p.s2 ** 2 / b.n), -stInv(stNiv(p))),
          [stX1, a.m],
          [stX2, b.m],
          ...stSx(p, [
            [stS1, a.sn1],
            [stS2, b.sn1],
          ]),
          ['n1', a.n],
          ['n2', b.n],
        ],
      };
    },
  ],
  ip1: [
    '1-Prop ZInterval',
    'cl x n',
    null,
    p => {
      stNat(p.n);
      if (!Number.isInteger(p.x) || p.x < 0 || p.x > p.n) stNo();
      const h = p.x / p.n;
      return { lin: [...stIz(h, Math.sqrt((h * (1 - h)) / p.n), -stInv(stNiv(p))), [stPH, h], ['n', p.n]] };
    },
  ],
  ip2: [
    '2-Prop ZInterval',
    'cl x1 n1 x2 n2',
    null,
    p => {
      stNat(p.n1, p.n2);
      if (![p.x1, p.x2].every(v => Number.isInteger(v) && v >= 0) || p.x1 > p.n1 || p.x2 > p.n2) stNo();
      const a = p.x1 / p.n1,
        b = p.x2 / p.n2;
      return {
        lin: [
          ...stIz(a - b, Math.sqrt((a * (1 - a)) / p.n1 + (b * (1 - b)) / p.n2), -stInv(stNiv(p))),
          [stP1, a],
          [stP2, b],
          ['n1', p.n1],
          ['n2', p.n2],
        ],
      };
    },
  ],
  it1: [
    '1-Sample tInterval',
    'data cl l f',
    'data cl m sx n',
    p => {
      const a = stM1(p);
      if (a.n < 2) stNo();
      stPos(a.sn1);
      return {
        lin: [
          ...stIz(a.m, a.sn1 / Math.sqrt(a.n), stTC(stNiv(p), a.n - 1)),
          [stXM, a.m],
          ['x' + stN1, a.sn1],
          ['n', a.n],
        ],
      };
    },
  ],
  it2: [
    '2-Sample tInterval',
    'data cl l1 l2 f1 f2 pool',
    'data cl m1 sx1 n1 m2 sx2 n2 pool',
    p => {
      const { a, b, q, lin } = stT2(p);
      return { lin: [...stIz(a.m - b.m, q.e, stTC(stNiv(p), q.df)), ['df', q.df], ...lin] };
    },
  ],
  dnp: [
    'Normal P.D',
    'x s mu',
    null,
    p => {
      stPos(p.s);
      const f = x => stFiD((x - p.mu) / p.s) / p.s;
      return { solo: f(p.x), g: { cal: 1, f, x0: p.mu - 3.5 * p.s, x1: p.mu + 3.5 * p.s } };
    },
  ],
  dnc: [
    'Normal C.D',
    'lo up s mu',
    null,
    p => {
      stPos(p.s);
      const a = (p.lo - p.mu) / p.s,
        b = (p.up - p.mu) / p.s;
      return {
        lin: [
          ['p', stTramo(a, b, stFi, stZt)],
          ['z:Low', a],
          ['z:Up', b],
        ],
      };
    },
  ],
  dni: [
    'Inverse Normal',
    'tail ar s mu',
    null,
    p => {
      stPos(p.s);
      if (!(p.ar > 0 && p.ar < 1)) stNo();
      if (p.tail < 2) return { solo: p.mu + p.s * (p.tail ? -1 : 1) * stInv(p.ar), solo_: 'x' };
      const z = -stInv((1 - p.ar) / 2);
      return {
        lin: [
          ['x:Low', p.mu - p.s * z],
          ['x:Up', p.mu + p.s * z],
        ],
      };
    },
  ],
  dtp: [
    'Student-t P.D',
    'x df',
    null,
    p => {
      stPos(p.df);
      const f = x => stTD(x, p.df);
      return { solo: f(p.x), g: { cal: 1, f, w: stVZ } };
    },
  ],
  dtc: [
    'Student-t C.D',
    'lo up df',
    null,
    p => {
      stPos(p.df);
      return {
        lin: [
          [
            'p',
            stTramo(
              p.lo,
              p.up,
              t => stTQ(-t, p.df),
              t => stTQ(t, p.df),
            ),
          ],
          ['t:Low', p.lo],
          ['t:Up', p.up],
        ],
      };
    },
  ],
  dcp: [
    'χ² P.D',
    'x df',
    null,
    p => {
      stNat(p.df);
      if (p.x < 0) stNo();
      const f = x => stCD(x, p.df),
        v = f(p.x);
      if (!Number.isFinite(v)) stNo();
      return { solo: v, g: { cal: 1, f, w: stVC } };
    },
  ],
  dcc: [
    'χ² C.D',
    'lo up df',
    null,
    p => {
      stNat(p.df);
      return {
        solo: stTramo(
          p.lo,
          p.up,
          x => stGam(p.df / 2, x / 2)[0],
          x => stGam(p.df / 2, x / 2)[1],
        ),
      };
    },
  ],
  dfp: [
    'F P.D',
    'x nd dd',
    null,
    p => {
      stNat(p.nd, p.dd);
      if (p.x < 0) stNo();
      const f = x => stFD(x, p.nd, p.dd),
        v = f(p.x);
      if (!Number.isFinite(v)) stNo();
      return { solo: v, g: { cal: 1, f, x1: Math.max(5, Math.min(1e6, p.x * 1.3)) } };
    },
  ],
  dfc: [
    'F C.D',
    'lo up nd dd',
    null,
    p => {
      stNat(p.nd, p.dd);
      return {
        solo: stTramo(
          p.lo,
          p.up,
          x => stFP2(x, p.nd, p.dd),
          x => stFQ(x, p.nd, p.dd),
        ),
      };
    },
  ],
  dbp: [
    'Binomial P.D',
    'data l nt p',
    'data x nt p',
    p => {
      stNat(p.nt);
      stProb(p.p);
      return stDisc(
        p,
        x => stBin(x, p.nt, p.p),
        x => x > p.nt,
      );
    },
  ],
  dbc: [
    'Binomial C.D',
    'data l nt p',
    'data x nt p',
    p => {
      stNat(p.nt);
      stProb(p.p);
      return stDisc(
        p,
        x => (x === p.nt || p.p === 0 ? 1 : p.p === 1 ? 0 : stBeta(p.nt - x, x + 1, 1 - p.p, p.p)),
        x => x > p.nt,
      );
    },
  ],
  dpp: [
    'Poisson P.D',
    'data l mu',
    'data x mu',
    p => {
      stPos(p.mu);
      return stDisc(p, x => stPoi(x, p.mu));
    },
  ],
  dpc: [
    'Poisson C.D',
    'data l mu',
    'data x mu',
    p => {
      stPos(p.mu);
      return stDisc(p, x => stGam(x + 1, p.mu)[1]);
    },
  ],
  dgp: [
    'Geometric P.D',
    'data l p',
    'data x p',
    p => {
      stProb(p.p);
      return stDisc(p, x => (x ? p.p * (1 - p.p) ** (x - 1) : 0));
    },
  ],
  dgc: [
    'Geometric C.D',
    'data l p',
    'data x p',
    p => {
      stProb(p.p);
      return stDisc(p, x => -Math.expm1(x * Math.log1p(-p.p)) || 0);
    },
  ],
};
const stPAR = () => ({
  data: 0,
  c: 0,
  tail: 0,
  pool: false,
  sr: 0,
  l: 1,
  l1: 1,
  l2: 2,
  f: 0,
  f1: 0,
  f2: 0,
  xl: 1,
  yl: 2,
  fa: 1,
  fb: 2,
  dep: 2,
  many: 1,
  obs: 'A',
  exp: 'B',
  ...Object.fromEntries(Object.keys(stNUM).map(k => [k, { s: 1, s1: 1, s2: 1, cl: 0.95 }[k] ?? 0])),
});
const stAbre = (...L) => L.map(([r, id]) => [r, () => stParam(id)]);
function stParam(id) {
  const S = stD(),
    [tit, FL, FV, calc] = stAV[id],
    p = (S.av[id] = { ...stPAR(), ...S.av[id] }),
    conG = /^(z|t[12]|chi|f2|d[ntcf]p)/.test(id);
  const corre = () => {
    const R = calc(p),
      sr = R.sr ?? p.sr;
    if (sr) {
      if (R.tab) {
        if (sr > 16) stNo('Arg ERROR');
        R.tab[0]
          .map((_, j) => R.tab.map(r => r[j]).filter(x => x !== undefined))
          .forEach((c, j) => {
            D.listas[sr + j] = c;
          });
      } else D.listas[sr] = R.col || (R.lin ? R.lin.map(l => l[1]) : [R.solo]);
    }
    guardar();
    return R;
  };
  const ver = () => {
    const R = corre();
    if (R.tab) return stTabla(tit, ['df', 'SS', 'MS', 'F', 'p'], R.fil, R.tab);
    if (R.col)
      return stTabla(
        tit,
        null,
        null,
        R.col.map(v => [v]),
      );
    stRes(
      tit,
      R.lin
        ? [...(R.con ? [R.con] : []), ...(id === 'tr' || id === 'chi' ? stDer(R.lin) : R.lin)]
        : [[(R.solo_ || 'p').padStart(5), R.solo]],
      R.cp ? { F6: ['COPY', () => stCopiar(R.cp)] } : R.mat ? { F6: ['▶MAT', aMat] } : {},
    );
  };
  const dib = () => {
      const R = corre();
      f.g = STDI.abrir(R, tit, f);
    },
    aMat = () => {
      MATS.vuelve = modo;
      ponModo(MATS);
    };
  const campo = k => {
    if (k === 'data')
      return {
        n: 'Data',
        v: () => (p.data ? 'Variable' : 'List'),
        ops: [
          [
            [
              'LIST',
              () => {
                p.data = 0;
              },
            ],
            [
              'VAR',
              () => {
                p.data = 1;
              },
            ],
          ],
        ],
      };
    if (k[1] === ':') {
      const [, a, b] = k.split(':');
      return {
        n: a.replace(/_/g, ' '),
        v: () => stOP[p.c] + b,
        ops: [
          stOP.map((o, i) => [
            o,
            () => {
              p.c = i;
            },
          ]),
        ],
      };
    }
    if (stLIS[k]) return stCL(p, k, stLIS[k]);
    if (stFRE[k]) return stCL(p, k, stFRE[k], '1');
    if (k === 'pool')
      return {
        n: 'Pooled',
        v: () => (p.pool ? 'On' : 'Off'),
        ops: [
          [
            [
              'On',
              () => {
                p.pool = true;
              },
            ],
            [
              'Off',
              () => {
                p.pool = false;
              },
            ],
          ],
        ],
      };
    if (k === 'tail')
      return {
        n: 'Tail',
        v: () => ['Left', 'Right', 'Central'][p.tail],
        ops: [
          ['LEFT', 'RIGHT', 'CENTR'].map((r, i) => [
            r,
            () => {
              p.tail = i;
            },
          ]),
        ],
      };
    if (k === 'many')
      return {
        n: 'How Many',
        v: () => String(p.many),
        ops: [
          [1, 2].map(i => [
            String(i),
            () => {
              p.many = i;
              if (i === 2 && p.dep === p.fb) p.dep = 3;
              if (i === 1 && p.dep === 3) p.dep = 2;
            },
          ]),
        ],
      };
    if (k === 'obs' || k === 'exp')
      return {
        n: k === 'obs' ? 'Observed' : 'Expected',
        v: () => 'Mat ' + p[k],
        ops: [
          [
            [
              'MAT',
              () => {
                pedir('Mat[A-Z]', s => {
                  s = s.replace('Mat ', '').toUpperCase();
                  if (!/^[A-Z]$/.test(s)) stNo('Arg ERROR');
                  p[k] = s;
                  f.g = null;
                  guardar();
                });
                ponAlpha(true);
              },
            ],
            ['▶MAT', aMat],
          ],
        ],
      };
    return {
      n: stNUM[k],
      v: () => stFmt(p[k], 11),
      num: v => {
        p[k] = v;
      },
    };
  };
  const f = stForm(
    tit,
    () => [
      ...(p.data && FV ? FV : FL)
        .split(' ')
        .filter(k => k !== 'fb' || p.many === 2)
        .map(campo),
      stCL(p, 'sr', 'Save Res', 'None'),
      {
        n: 'Execute',
        ops: [[['CALC', ver], 0, 0, 0, 0, conG || (id === 'an' && p.many === 2) ? ['DRAW', dib] : 0]],
        exe: ver,
      },
    ],
    8,
    {
      GT() {
        const w = this.g;
        if (!w || w.fir !== STDI.firma()) return void (this.g = null);
        STDI.R = w.R;
        STDI.vuelve = this;
        STDI.pinta();
        ponModo(STDI);
      },
    },
  );
}
// ANOVA de uno o dos factores (con igual cantidad de datos por casilla en el de dos)
function stAnova(p) {
  const y = stDatos(p.dep, 0, 0).X,
    A = stDatos(p.fa, 0, 0).X,
    B = p.many === 2 ? stDatos(p.fb, 0, 0).X : null,
    N = y.length;
  if (A.length !== N || (B && B.length !== N)) stNo('Dim ERROR');
  const U = L => [...new Set<number>(L)].sort((a, b) => a - b),
    a = U(A),
    b = B ? U(B) : [],
    m = y.reduce((s, v) => s + v, 0) / N;
  const gr = k => {
      const G = new Map();
      y.forEach((v, i) => {
        const q = k(i),
          g = G.get(q) || G.set(q, { n: 0, s: 0 }).get(q);
        g.n++;
        g.s += v;
      });
      return G;
    },
    ss = G => [...G.values()].reduce((s, g) => s + g.n * (g.s / g.n - m) ** 2, 0),
    sr = (G, k) =>
      y.reduce((s, v, i) => {
        const g = G.get(k(i));
        return s + (v - g.s / g.n) ** 2;
      }, 0);
  const fila = (df, S, de, Se) => {
      const F = S / df / (Se / de);
      if (!Number.isFinite(F)) stNo();
      return [df, S, S / df, F, stFQ(F, df, de)];
    },
    ka = i => String(A[i]),
    kb = i => String(B && B[i]);
  const GA = gr(ka),
    sa = ss(GA);
  if (a.length < 2) stNo();
  if (!B) {
    const de = N - a.length,
      se = sr(GA, ka);
    if (de < 1) stNo();
    return { tab: [fila(a.length - 1, sa, de, se), [de, se, se / de]], fil: ['A', 'ERR'] };
  }
  const kc = i => ka(i) + '|' + kb(i),
    GC = gr(kc),
    r = N / (a.length * b.length),
    sb = ss(gr(kb)),
    da = a.length - 1,
    db = b.length - 1;
  if (db < 1 || GC.size !== a.length * b.length || [...GC.values()].some(g => g.n !== r)) stNo();
  const sab = Math.max(0, ss(GC) - sa - sb),
    se = sr(GC, kc),
    con = r > 1,
    de = con ? N - GC.size : da * db,
    Se = con ? se : sab,
    g = {
      inter: b.map(v =>
        a.map(u => {
          const c = GC.get(u + '|' + v);
          return c.s / c.n;
        }),
      ),
    };
  return {
    tab: [fila(da, sa, de, Se), fila(db, sb, de, Se), ...(con ? [fila(da * db, sab, de, Se)] : []), [de, Se, Se / de]],
    fil: ['A', 'B', ...(con ? ['AB'] : []), 'ERR'],
    g,
  };
}
// Tabla de resultados: con encabezado (ANOVA) o una sola columna (distribuciones con lista)
function stTabla(tit, cab, fil, M) {
  ponModo({
    nom: tit,
    vuelve: modo,
    f: 0,
    c: 0,
    M,
    draw() {
      txt(tit, 1, 0);
      const nf = cab ? 4 : 5,
        y0 = cab ? 19 : 9,
        x0 = cab ? 13 : 20,
        f0 = Math.max(0, this.f - nf + 1),
        c0 = Math.max(0, this.c - 3),
        nc = cab ? 4 : 1;
      for (let k = 0; k <= nc; k++)
        for (let j = y0 - 2; j < y0 + 8 * Math.min(nf, M.length - f0) - 1; j++) px(x0 + k * 28, j);
      if (cab) for (let i = 0; i < 126; i++) px(i, 17);
      else
        for (const i of [1, 2, 26, 27]) {
          if (!f0) px(x0 + i, 7);
          if (f0 + nf >= M.length) px(x0 + i, 6 + 8 * Math.min(nf, M.length) + 1);
        }
      if (cab)
        for (let k = 0; k < 4; k++)
          chico((k === 0 && c0 ? '←' : '') + cab[k + c0] + (k === 3 && c0 + 4 < 5 ? ' →' : ''), x0 + 8 + k * 28, 10);
      for (let i = 0; i < nf && i + f0 < M.length; i++) {
        const r = M[i + f0],
          y = y0 + i * 8,
          n = cab ? fil[i + f0] : String(i + f0 + 1);
        chico(n, cab ? 0 : 18 - n.length * 4, y);
        for (let k = 0; k < nc; k++) {
          const s = i + f0 === this.f && k + c0 === this.c,
            v = r[k + c0];
          if (s) rect(x0 + 1 + k * 28, y - 1, 27, 7, 1);
          if (v !== undefined) {
            const t = stPeq(v);
            chico(t, x0 + 27 + k * 28 - t.length * 4, y, s ? 0 : 1);
          }
        }
      }
      const v = M[this.f][this.c],
        s = v === undefined ? '' : fmt(v);
      txt(s, W - 1 - s.length * 6, 53);
    },
    key(c) {
      const n = M.length,
        m = cab ? 5 : 1;
      if (c === 'UP') this.f = (this.f + n - 1) % n;
      if (c === 'DOWN') this.f = (this.f + 1) % n;
      if (c === 'LEFT') this.c = (this.c + m - 1) % m;
      if (c === 'RIGHT') this.c = (this.c + 1) % m;
      if (c === 'EXIT' || c === 'EXE' || c === 'AC') ponModo(this.vuelve);
    },
  });
}
F35['←'] = [2, 4, 7, 4, 2];
F35['→'] = [2, 1, 7, 1, 2];
F35['^'] = [2, 5, 0, 0, 0];
// Gráfico de un test, una densidad o la interacción de ANOVA
const STDI: Modo = {
  nom: 'STAT DIST',
  buf: nuevaLCD(),
  firma: () => JSON.stringify([D.vw, D.cfg, stD().wind]),
  sobre: GRAF.sobre,
  abrir(R, tit, vuelve) {
    const g = R.g,
      w = g.w;
    this.R = R;
    this.vuelve = vuelve;
    if (!g.cal || stD().wind === 'Auto') {
      if (w)
        VK.forEach((k, i) => {
          D.vw[k] = w[i];
        });
      else if (g.inter) {
        const V = g.inter.flat();
        stVent(1, g.inter[0].length, Math.min(...V), Math.max(...V));
      } else {
        const a = g.x0 || 0,
          b = g.x1;
        let m = 0;
        for (let i = 1; i < 95; i++) {
          const v = g.f(a + ((b - a) * i) / 94);
          if (Number.isFinite(v)) m = Math.max(m, v);
        }
        stVent(g.x0 === undefined ? 0 : a, b, 0, Math.min(m, 2) || 1);
      }
    }
    this.pinta();
    ponCapa(null);
    ponModo(this);
    guardar();
    return { R, fir: this.firma() };
  },
  pinta() {
    const s = LCD.slice(),
      g = this.R.g;
    cls();
    try {
      ejes();
      stBorde();
      if (g.inter)
        g.inter.forEach((L, b) =>
          L.forEach((v, i) => {
            tinte(b);
            const x = pxX(i + 1),
              y = lim(pxY(v));
            if (i) linea(pxX(i), lim(pxY(L[i - 1])), x, y);
            stMarca(x, y, 2);
          }),
        );
      else {
        tinte(0);
        curva(g.f);
        if (g.sh) {
          const y0 = Math.round(lim(pxY(0)));
          for (let i = 0; i < 127; i++) {
            const x = gx(i),
              v = g.f(x);
            if (g.sh(x) && v > 0)
              for (let j = Math.max(0, Math.round(lim(pxY(v)))); j <= Math.min(62, y0); j++) px(i, j);
          }
        }
      }
    } finally {
      tinte();
      this.buf.set(LCD);
      LCD.set(s);
    }
    this.pt = null;
    this.fir = this.firma();
  },
  ins(s) {
    const q = this.pt;
    if (q && q.cal) this.pcal(s === 'X' ? '' : s);
  },
  pcal(v = '') {
    pedir(
      'Enter X-Value  X:',
      s => {
        const x = stEval(s),
          p = this.R.g.f(x);
        if (!Number.isFinite(p)) stNo();
        this.pt = { cal: 1, x, y: p, a: 'x=' + coN(x), b: 'p=' + corto(p, 8) };
        D.vars.X = x;
        D.vars.P = p;
        guardar();
      },
      v,
    );
  },
  draw() {
    if (this.fir !== this.firma()) this.pinta();
    ponG(this.buf);
    const g = this.R.g,
      q = this.pt;
    if (!q) return barra(g.inter ? ['!TRACE', '', 'PICT'] : g.cal ? ['!P-CAL', '', 'PICT'] : ['!' + g.r, '!P', 'PICT']);
    if (q.x !== undefined) {
      const i = pxX(q.x),
        j = pxY(q.y);
      if (i >= 0 && i <= 126 && j >= 0 && j <= 62) stMas(Math.round(i), Math.round(j));
    }
    if (q.b && D.cfg.coord === 'On') stPie(q.a, q.b);
    else {
      rect(0, 56, W, 8, 0);
      if (!q.b) txt(q.a, 1, 57);
    }
  },
  marca(k) {
    const g = this.R.g,
      x = g.pts[k];
    this.pt = { k, x, y: g.f(x), a: g.n + '=' + stFmt(g.pts.length > 1 && g.n !== 'F' ? x : g.v) };
    D.vars[g.va || g.r] = g.v;
    D.vars.P = g.p;
    guardar();
  },
  traza(b, i) {
    const v = this.R.g.inter[b][i];
    this.pt = { t: 1, bb: b, i, x: i + 1, y: v, a: 'A=' + (i + 1), b: 'M=' + coN(v) };
    D.vars.A = i + 1;
    D.vars.M = v;
  },
  GT() {
    ponModo(this.vuelve);
  },
  key(c) {
    const g = this.R.g,
      q = this.pt;
    if (c === 'EXIT' || c === 'AC') {
      if (q) this.pt = null;
      else ponModo(this.vuelve);
      return;
    }
    if (c === 'EXE' && !q) {
      ponModo(this.vuelve);
      return;
    }
    if (c === 'F1') {
      if (g.inter) return this.traza(0, 0);
      return g.cal ? this.pcal() : this.marca(0);
    }
    if (c === 'F2' && !g.inter && !g.cal) {
      this.pt = { a: 'p=' + stFmt(g.p) };
      D.vars[g.va || g.r] = g.v;
      D.vars.P = g.p;
      return guardar();
    }
    if (c === 'F3') {
      this.pt = null;
      GRAF.key.call({ L: [], pg: 1, buf: this.buf, sobre: this.sobre }, 'F1');
      if (menu) menu.f = 2;
      return;
    }
    const dx = { LEFT: -1, RIGHT: 1 }[c] || 0,
      dy = { UP: -1, DOWN: 1 }[c] || 0;
    if (!q) return;
    if (q.t && (dx || dy)) {
      const n = g.inter.length,
        m = g.inter[0].length;
      return this.traza((q.bb + n + dy) % n, Math.max(0, Math.min(m - 1, q.i + dx)));
    }
    if (q.k !== undefined && dx) this.marca((q.k + dx + g.pts.length) % g.pts.length);
  },
};
// ---------- RUN·MAT: P( Q( R( t(, x̂ ŷ y Graph Y=P( ----------
const stRunCalc = RUN.calc;
RUN.calc = function (s) {
  const g = /^Graph Y=([ΡԚƦ])\((.*?)\)?$/.exec(s);
  if (s === 'Cls') return this.pone(s, tb('Done'));
  if (g)
    return void intento(() => {
      const t = stEval(g[2]),
        v = st5(stFP[g[1]](t)),
        f = { Ρ: x => x <= t, Ԛ: x => x >= Math.min(0, t) && x <= Math.max(0, t), Ʀ: x => x >= t }[g[1]];
      D.ans = v;
      this.pone(s, tb(fmt(v)));
      VK.forEach((k, i) => {
        D.vw[k] = stVZ[i];
      });
      STNO.g = { f: stFiD, sh: f, t: F57[g[1]] === F57.P ? 'P' : g[1] === 'Ԛ' ? 'Q' : 'R', v };
      STDI.R = { g: STNO.g };
      STDI.pinta();
      ponModo(STNO);
      guardar();
    });
  if (BASIC.esOrden(s)) {
    this.pone(s, null);
    return PRGM.correr('RUN', s);
  }
  if (!/[ΡԚƦŷ\uE012]|(?<![a-z])t\(/.test(s)) return stRunCalc.call(this, s);
  const e = intento(() => stExpan(s));
  if (e === undefined) return;
  const u = this.it[this.it.length - 1];
  stRunCalc.call(this, e);
  const w = this.it[this.it.length - 1];
  if (w !== u) {
    w.s = s;
    w.nl = new Ed(s).lineas().L.length;
  }
};
const STNO: Modo = {
  nom: 'NORMAL',
  get vuelve() {
    return RUN;
  },
  draw() {
    ponG(STDI.buf);
    rect(0, 56, W, 8, 0);
    txt(this.g.t + '(t)=' + fmt(this.g.v), 1, 57);
  },
  key() {
    ponModo(RUN);
  },
};

// Para pruebas/prueba_stat.ts, que controla cada función contra valores de referencia (sale por FX.interno)
export const paraPruebas = {
  STAT,
  STDI,
  stBeta,
  stBin,
  stCD,
  stFD,
  stFi,
  stFmt,
  stFP2,
  stFQ,
  stGam,
  stInv,
  stL1,
  stPAR,
  stPoi,
  stReg,
  stTC,
  stTD,
  stTQ,
};
