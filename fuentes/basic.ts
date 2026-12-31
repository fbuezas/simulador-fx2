// basic.ts — intérprete de Casio Basic para el simulador de la Algebra FX 2.0.
// BASIC.compilar(fuente) → programa;  BASIC.ejecutar(prog, host) → generador de eventos.
// El programa se traduce a una lista plana de instrucciones con saltos ya resueltos (por eso Goto puede
// entrar y salir de los bucles) y cada expresión se traduce una sola vez a una función (E) => valor.
import type { ErrorCasio } from './tipos';
import { CAS } from './cas';

const cas = () => CAS;
const ERR = (m, l?: any) => {
  const e: ErrorCasio = new Error(m);
  e.casio = true;
  if (l !== undefined) e.linea = l;
  return e;
};
const MA = () => ERR('Ma ERROR'),
  DIM = () => ERR('Dim ERROR'),
  ARG = () => ERR('Arg ERROR');
const pideH = (o, n) => {
  if (!o || !o[n]) throw ERR('No Disponible');
  return o;
}; // lo que el host no ofrece
const MAXPROG = 10,
  MAXPAR = 60,
  MAXLISTA = 100000;

// ---------- valores: número, complejo [re,im], Lista o Matriz ----------
class Lista {
  a: any;
  constructor(a) {
    this.a = a;
  }
}
class Matriz {
  m: any;
  constructor(m) {
    this.m = m;
  }
}
const ver = r => {
  if (r < 1e100 && r > -1e100) return r;
  throw MA();
}; // también descarta NaN
const real = v => {
  if (typeof v === 'number') return v;
  throw v instanceof Lista || v instanceof Matriz ? ARG() : MA();
};
const entero = v => {
  v = real(v);
  const n = Math.round(v);
  if (Math.abs(v - n) > 1e-10) throw ARG();
  return n;
};
const aLista = v => {
  if (v instanceof Lista) return v.a;
  throw ARG();
};
const cx = v => {
  if (typeof v === 'number') return [v, 0];
  if (Array.isArray(v)) return v;
  throw ARG();
};
const limpio = z => {
  const m = 1e-14 * Math.max(Math.abs(z[0]), Math.abs(z[1])),
    re = Math.abs(z[0]) <= m ? 0 : ver(z[0]),
    im = Math.abs(z[1]) <= m ? 0 : ver(z[1]);
  return im ? [re, im] : re;
};
const cierto = v => (typeof v === 'number' ? v !== 0 : (cx(v), true));
// La calculadora trabaja en decimal con 15 cifras: comparaciones y restas con esa tolerancia.
const igual = (a, b) => a === b || Math.abs(a - b) <= 1e-14 * Math.max(Math.abs(a), Math.abs(b));
const haciaCero = x => {
  const r = Math.round(x);
  return igual(x, r) ? r : Math.trunc(x);
};
const piso = x => {
  const r = Math.round(x);
  return igual(x, r) ? r : Math.floor(x);
};

const suma = (a, b) => {
  const r = a + b;
  return Math.abs(r) < 1e-14 * Math.abs(a) ? 0 : ver(r);
};
const divi = (a, b) => {
  if (b === 0) throw MA();
  return ver(a / b);
};
function potR(b, p) {
  // potencia real; null si el resultado no es real
  if (b === 0) {
    if (p <= 0) throw MA();
    return 0;
  }
  if (b < 0 && !Number.isInteger(p)) {
    for (let q = 3; q < 100; q += 2) {
      const n = p * q,
        k = Math.round(n);
      if (Math.abs(n - k) < 1e-12 * Math.max(1, Math.abs(n))) return ver((k % 2 ? -1 : 1) * Math.pow(-b, p));
    }
    return null;
  }
  return ver(Math.pow(b, p));
}
function factorial(n) {
  if (!Number.isInteger(n) || n < 0 || n > 69) throw MA();
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}
function combi(n, k, orden) {
  if (!(Number.isInteger(n) && Number.isInteger(k) && k >= 0 && n >= k)) throw MA();
  if (!orden) k = Math.min(k, n - k);
  if (k > 1e6) throw MA();
  let r = 1;
  for (let i = 0; i < k; i++) {
    r = orden ? r * (n - i) : (r * (n - i)) / (i + 1);
    if (r > 1e100) throw MA();
  }
  return orden ? r : Math.round(r);
}

// Cada operación: r = caso real; c = caso complejo
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a, b) => {
  const d = b[0] * b[0] + b[1] * b[1];
  if (!d) throw MA();
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};
function cpot(a, b) {
  if (!a[0] && !a[1]) {
    if (b[0] <= 0) throw MA();
    return [0, 0];
  }
  if (!b[1] && Number.isInteger(b[0]) && Math.abs(b[0]) <= 200) {
    let r = [1, 0];
    for (let i = Math.abs(b[0]); i; i--) r = cmul(r, a);
    return b[0] < 0 ? cdiv([1, 0], r) : r;
  }
  const l = [Math.log(Math.hypot(a[0], a[1])), Math.atan2(a[1], a[0])],
    z = cmul(b, l),
    m = Math.exp(z[0]);
  return [m * Math.cos(z[1]), m * Math.sin(z[1])];
}
const COMP = {
  '=': igual,
  '≠': (a, b) => !igual(a, b),
  '<': (a, b) => a < b && !igual(a, b),
  '>': (a, b) => a > b && !igual(a, b),
  '≤': (a, b) => a <= b || igual(a, b),
  '≥': (a, b) => a >= b || igual(a, b),
};
const OP = {
  '+': { r: suma, c: (a, b) => [a[0] + b[0], a[1] + b[1]] },
  '-': { r: (a, b) => suma(a, -b), c: (a, b) => [a[0] - b[0], a[1] - b[1]] },
  '×': { r: (a, b) => ver(a * b), c: cmul },
  '÷': { r: divi, c: cdiv },
  '^': { r: potR, c: cpot },
  nPr: { r: (a, b) => combi(a, b, true) },
  nCr: { r: (a, b) => combi(a, b, false) },
};
for (const k in COMP) OP[k] = { r: (a, b) => (COMP[k](a, b) ? 1 : 0) };
OP['='].c = (a, b) => [igual(a[0], b[0]) && igual(a[1], b[1]) ? 1 : 0, 0];
OP['≠'].c = (a, b) => [1 - OP['='].c(a, b)[0], 0];
for (const k in OP) OP[k].k = k;

function operar(o, a, b, E?: any) {
  // camino general (el rápido, con dos reales, está en bin)
  if (typeof a === 'number' && typeof b === 'number') {
    const r = o.r(a, b);
    if (r !== null) return r;
    if (!E || !E.h.complejo) throw MA();
  }
  if (a instanceof Matriz || b instanceof Matriz) return opMat(o, a, b, E);
  if (a instanceof Lista || b instanceof Lista) {
    const A = a instanceof Lista ? a.a : null,
      B = b instanceof Lista ? b.a : null;
    if (A && B && A.length !== B.length) throw DIM();
    return new Lista((A || B).map((_, i) => operar(o, A ? A[i] : a, B ? B[i] : b, E)));
  }
  if (!o.c) throw MA();
  return limpio(o.c(cx(a), cx(b)));
}

// ---------- matrices ----------
const nueva = (f, c, g: (i: number, j: number) => any = () => 0) =>
  Array.from({ length: f }, (_, i) => Array.from({ length: c }, (_, j) => g(i, j)));
const cuadrada = m => {
  if (m.length !== m[0].length) throw DIM();
  return m.length;
};
const mmul = (a, b) => {
  if (a[0].length !== b.length) throw DIM();
  return nueva(a.length, b[0].length, (i, j) => {
    let s = 0;
    for (let k = 0; k < b.length; k++) s = suma(s, real(a[i][k]) * real(b[k][j]));
    return s;
  });
};
function elimina(m) {
  // Gauss–Jordan: determinante e inversa (null si es singular)
  const n = cuadrada(m),
    a = m.map((f, i) => [...f.map(real), ...m.map((_, j) => (i === j ? 1 : 0))]);
  let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i;
    if (Math.abs(a[p][c]) < 1e-14 * Math.max(...m[p].map(Math.abs), 1e-90)) return { det: 0, inv: null };
    if (p !== c) {
      [a[p], a[c]] = [a[c], a[p]];
      d = -d;
    }
    const v = a[c][c];
    d *= v;
    a[c] = a[c].map(x => x / v);
    for (let i = 0; i < n; i++)
      if (i !== c && a[i][c]) {
        const q = a[i][c];
        a[i] = a[i].map((x, j) => suma(x, -q * a[c][j]));
      }
  }
  const r = Math.round(d);
  return { det: ver(Math.abs(d - r) < 1e-12 * Math.abs(d) ? r : d), inv: a.map(f => f.slice(n)) };
}
const inversa = m => {
  const v = elimina(m).inv;
  if (!v) throw MA();
  return v;
};
function opMat(o, a, b, E) {
  const A = a instanceof Matriz ? a.m : null,
    B = b instanceof Matriz ? b.m : null,
    k = o.k;
  if (A && B) {
    if (k === '×') return new Matriz(mmul(A, B));
    if (k === '+' || k === '-') {
      if (A.length !== B.length || A[0].length !== B[0].length) throw DIM();
      return new Matriz(nueva(A.length, A[0].length, (i, j) => operar(o, A[i][j], B[i][j], E)));
    }
  } else if (k === '×' || (k === '÷' && A))
    return new Matriz((A || B).map(f => f.map(x => operar(o, A ? x : a, A ? b : x, E))));
  else if (k === '^' && A) {
    const n = entero(b);
    let base = n < 0 ? inversa(A) : A,
      r = nueva(cuadrada(A), A.length, (i, j) => (i === j ? 1 : 0));
    if (Math.abs(n) > 1000) throw ARG();
    for (let i = Math.abs(n); i; i--) r = mmul(r, base);
    return new Matriz(r);
  }
  throw ARG();
}

// ---------- funciones de un argumento ----------
const casi = (r, x) => (Math.abs(r) < 1e-14 * Math.max(1, Math.abs(x)) ? 0 : r); // sin(π) = 0 exacto
const UN = {
  // (x, radianes por unidad de ángulo); null = no es real
  sin: (x, K) => casi(Math.sin(x * K), x * K),
  cos: (x, K) => casi(Math.cos(x * K), x * K),
  tan: (x, K) => {
    const c = casi(Math.cos(x * K), x * K);
    if (!c) throw MA();
    return casi(Math.sin(x * K), x * K) / c;
  },
  asin: (x, K) => Math.asin(x) / K,
  acos: (x, K) => Math.acos(x) / K,
  atan: (x, K) => Math.atan(x) / K,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  asinh: Math.asinh,
  acosh: Math.acosh,
  atanh: Math.atanh,
  ln: x => {
    if (x === 0) throw MA();
    return x < 0 ? null : Math.log(x);
  },
  log: x => {
    if (x === 0) throw MA();
    return x < 0 ? null : Math.log10(x);
  },
  '√': x => (x < 0 ? null : Math.sqrt(x)),
  '³√': Math.cbrt,
  Abs: Math.abs,
  Int: haciaCero,
  Intg: piso,
  Frac: x => suma(x, -haciaCero(x)),
  Rnd: x => +x.toPrecision(10),
  '!': factorial,
  Not: x => (x === 0 ? 1 : 0),
  Arg: (x, K) => (x < 0 ? Math.PI / K : 0),
  Conjg: x => x,
  ReP: x => x,
  ImP: () => 0,
};
const UNC = {
  Abs: z => Math.hypot(z[0], z[1]),
  Arg: (z, K) => Math.atan2(z[1], z[0]) / K,
  Conjg: z => [z[0], -z[1]],
  ReP: z => z[0],
  ImP: z => z[1],
  Not: () => 0,
};
function unaria(n, x, E) {
  const K = E.h.angulo || 1;
  if (typeof x === 'number') {
    const r = UN[n](x, K);
    if (r !== null) return ver(r);
    if (!E.h.complejo) throw MA();
  }
  if (x instanceof Lista) return new Lista(x.a.map(v => unaria(n, v, E)));
  if (x instanceof Matriz) {
    if (n === 'Abs') return new Matriz(x.m.map(f => f.map(v => unaria(n, v, E))));
    throw ARG();
  }
  const z = cx(x);
  if (UNC[n]) return UNC[n](z, K);
  try {
    return limpio(cas().ev({ t: 'fn', f: n, a: [{ t: 's', s: 'Z' }] }, { Z: z }, K));
  } catch (e) {
    throw MA();
  }
}

// ---------- funciones con lista de argumentos ----------
const suma0 = a => a.reduce((s, x) => operar(OP['+'], s, x), 0);
const extremo = (a, s) => {
  const m = f => {
    if (!f.length) throw DIM();
    return f.map(real).reduce((p, x) => (s * x > s * p ? x : p));
  };
  if (a.length === 1) return m(aLista(a[0]));
  if (a.length !== 2) throw ARG();
  const [p, q] = a;
  if (p instanceof Lista && q instanceof Lista) {
    if (p.a.length !== q.a.length) throw DIM();
    return new Lista(p.a.map((x, i) => m([x, q.a[i]])));
  }
  if (p instanceof Lista) return new Lista(p.a.map(x => m([x, q])));
  if (q instanceof Lista) return new Lista(q.a.map(x => m([p, x])));
  return m([p, q]);
};
const uno = f => (a, E) => {
  if (a.length !== 1) throw ARG();
  return f(a[0], E);
};
const pesos = a => {
  const x = aLista(a[0]).map(real),
    w = a[1] === undefined ? x.map(() => 1) : aLista(a[1]).map(real);
  if (!x.length || x.length !== w.length) throw DIM();
  return [x, w];
};
const VAR = {
  Sum: uno(v => suma0(aLista(v))),
  Prod: uno(v => aLista(v).reduce((s, x) => operar(OP['×'], s, x), 1)),
  Cuml: uno(v => {
    let s = 0;
    return new Lista(aLista(v).map(x => (s = operar(OP['+'], s, x))));
  }),
  Min: a => extremo(a, -1),
  Max: a => extremo(a, 1),
  Mean: a => {
    const [x, w] = pesos(a);
    return divi(suma0(x.map((v, i) => v * w[i])), suma0(w));
  },
  Median: a => {
    const [x, w] = pesos(a),
      s = [];
    x.forEach((v, i) => {
      for (let k = 0; k < w[i]; k++) s.push(v);
    });
    if (!s.length) throw MA();
    s.sort((p, q) => p - q);
    const n = s.length;
    return (s[(n - 1) >> 1] + s[n >> 1]) / 2;
  },
  Augment: a => {
    if (a.length !== 2) throw ARG();
    if (a[0] instanceof Matriz && a[1] instanceof Matriz) {
      const [p, q] = [a[0].m, a[1].m];
      if (p.length !== q.length) throw DIM();
      return new Matriz(p.map((f, i) => [...f, ...q[i]]));
    }
    return new Lista([...aLista(a[0]), ...aLista(a[1])]);
  },
  Det: uno(v => {
    if (!(v instanceof Matriz)) throw ARG();
    return elimina(v.m).det;
  }),
  Trn: uno(v => {
    if (!(v instanceof Matriz)) throw ARG();
    return new Matriz(nueva(v.m[0].length, v.m.length, (i, j) => v.m[j][i]));
  }),
  'List→Mat': a => {
    const L = a.map(aLista);
    if (!L[0].length || L.some(l => l.length !== L[0].length)) throw DIM();
    return new Matriz(nueva(L[0].length, L.length, (i, j) => L[j][i]));
  }, // cada lista es una columna
  'Mat→List': a => {
    if (a.length !== 2 || !(a[0] instanceof Matriz)) throw ARG();
    const j = entero(a[1]);
    if (j < 1 || j > a[0].m[0].length) throw DIM();
    return new Lista(a[0].m.map(f => f[j - 1]));
  },
  Percent: uno(v => {
    const s = suma0(aLista(v));
    return new Lista(aLista(v).map(x => operar(OP['÷'], operar(OP['×'], x, 100), s)));
  }),
  Pol: (a, E) => {
    if (a.length !== 2) throw ARG();
    const [x, y] = a.map(real);
    return new Lista([Math.hypot(x, y), Math.atan2(y, x) / (E.h.angulo || 1)]);
  },
  Rec: (a, E) => {
    if (a.length !== 2) throw ARG();
    const [r, t] = a.map(real),
      K = E.h.angulo || 1;
    return new Lista([r * UN.cos(t, K), r * UN.sin(t, K)].map(ver));
  },
  PxlTest: (a, E) => {
    if (a.length !== 2) throw ARG();
    const [f, c] = a.map(entero);
    if (f < 1 || f > 63 || c < 1 || c > 127) throw ARG();
    return pideH(E.h.grafico, 'prueba').prueba(f, c);
  },
  ...Object.fromEntries(
    ['Ρ', 'Ԛ', 'Ʀ', 't'].map(n => [
      n,
      (a, E) => {
        if (a.length !== 1) throw ARG();
        return ver(pideH(E.h, 'normal').normal(n, real(a[0])));
      },
    ]),
  ), // P( Q( R( t( de estadística
  Identity: uno(v => {
    const n = entero(v);
    if (n < 1 || n > 255) throw ARG();
    return new Matriz(nueva(n, n, (i, j) => (i === j ? 1 : 0)));
  }),
};

// ---------- análisis léxico ----------
const ALIAS = {
  'sin⁻¹': 'asin',
  'cos⁻¹': 'acos',
  'tan⁻¹': 'atan',
  'sinh⁻¹': 'asinh',
  'cosh⁻¹': 'acosh',
  'tanh⁻¹': 'atanh',
  sqrt: '√',
  abs: 'Abs',
  Aug: 'Augment',
  pi: 'π',
  theta: 'θ',
  ClrGraph: 'Cls',
  'View Window': 'ViewWindow',
  'V-Window': 'ViewWindow',
  x̄: '\uE010',
  ȳ: '\uE011',
  x̂: '\uE012',
  'xσn₋₁': 'xσn\uE015',
  'yσn₋₁': 'yσn\uE015',
  Tmin: 'Tθmin',
  Tmax: 'Tθmax',
  Tptch: 'Tθptch',
};
const OPCIONES = [
  'AxesOn',
  'AxesOff',
  'CoordOn',
  'CoordOff',
  'GridOn',
  'GridOff',
  'LabelOn',
  'LabelOff',
  'FuncOn',
  'FuncOff',
  'DerivOn',
  'DerivOff',
  'SimulOn',
  'SimulOff',
  'ΣdispOn',
  'ΣdispOff',
  'G-Connect',
  'G-Plot',
  'S-WindAuto',
  'S-WindMan',
  'BG-None',
  'VarRange',
  'Y=Type',
  'r=Type',
  'ParamType',
  'X=cType',
  'Y>Type',
  'Y<Type',
  'Y≥Type',
  'Y≤Type',
  'aₙType',
  'aₙ₊₁Type',
  'aₙ₊₂Type',
  'DynaCon',
  'DynaStop',
  'Stop&Go',
  'SlowSpeed',
  'NrmSpeed',
  'FastSpeed',
];
// Órdenes que resuelve el host (gráficos, tablas, estadística…): nombre → mínimo y máximo de argumentos. Ver host.orden
const REGS = [
  'LinearReg',
  'Med-MedLine',
  'QuadReg',
  'CubicReg',
  'QuartReg',
  'LogReg',
  'ExpReg',
  'PowerReg',
  'SinReg',
  'LogisticReg',
];
const DELHOST = {
  ...Object.fromEntries(
    [
      'DrawGraph',
      'DrawStat',
      'DrawDyna',
      'DispF-Tbl',
      'DrawFTG-Con',
      'DrawFTG-Plt',
      'DispR-Tbl',
      'DrawR-Con',
      'DrawR-Plt',
      'DrawRΣ-Con',
      'DrawRΣ-Plt',
      'Scl',
    ].map(n => [n, [0, 0]]),
  ),
  ...Object.fromEntries(
    ['StoPict', 'RclPict', 'StoGMEM', 'RclGMEM', 'StoV-Win', 'RclV-Win', 'BG-Pict', 'File', 'VarList', 'D Var'].map(
      n => [n, [1, 1]],
    ),
  ),
  ...Object.fromEntries(['G', 'T', 'D', 'R'].flatMap(c => ['On', 'Off'].map(o => [c + ' Sel' + o, [0, 1]]))),
  Factor: [1, 2],
  ZoomAuto: [0, 0],
  DrawWeb: [1, 2],
  '1-Variable': [1, 2],
  '2-Variable': [2, 3],
  ...Object.fromEntries(REGS.map(n => [n, [2, 3]])),
  'S-Gph1': [1, 6],
  'S-Gph2': [1, 6],
  'S-Gph3': [1, 6],
};
// Palabras que sólo valen como argumento de esas órdenes, y símbolos de las recurrencias
const OPC = [
  'DrawOn',
  'DrawOff',
  'Scatter',
  'xyLine',
  'NPPlot',
  'Hist',
  'MedBox',
  'Modified',
  'N-Dist',
  'Broken',
  'Linear',
  'Med-Med',
  'Quad',
  'Cubic',
  'Quart',
  'Log',
  'Exp',
  'Power',
  'Sinusoid',
  'Logistic',
  'Square',
  'Cross',
  'Dot',
];
const REC = ['a', 'b', 'c'].flatMap(c => ['ₙ', 'ₙ₊₁', 'ₙ₊₂'].map(s => c + s));
// Variables que guarda el host: ventana polar, tablas, gráfico dinámico, recurrencias y resultados de estadística (ｅ y ｒ anchas: no son el número e ni el radio r)
const DATOS = [
  'Tθmin',
  'Tθmax',
  'Tθptch',
  'Xfct',
  'Yfct',
  'F Start',
  'F End',
  'F pitch',
  'F Result',
  'D Start',
  'D End',
  'D pitch',
  'R Start',
  'R End',
  'R Result',
  ...['a', 'b', 'c'].flatMap(c => [c + '₀', c + '₁', c + '₂', c + 'ₙStart']),
  '\uE010',
  'Σx',
  'Σx²',
  'xσn',
  'xσn\uE015',
  'n',
  'minX',
  'maxX',
  '\uE011',
  'Σy',
  'Σy²',
  'Σxy',
  'yσn',
  'yσn\uE015',
  'minY',
  'maxY',
  'Q₁',
  'Med',
  'Q₃',
  'Mod',
  'a',
  'b',
  'c',
  'd',
  'ｅ',
  'ｒ',
  'x₁',
  'y₁',
  'x₂',
  'y₂',
  'x₃',
  'y₃',
  'Sim Result',
  'Sim Coef',
  'Ply Result',
  'Ply Coef',
];
const VENT = { Xmin: 'xmin', Xmax: 'xmax', Xscl: 'xscl', Ymin: 'ymin', Ymax: 'ymax', Yscl: 'yscl' };
const TIPO = new Map();
const poner = (k, l) => l.forEach(w => TIPO.set(w, k));
poner('pal', [
  'If',
  'Then',
  'Else',
  'IfEnd',
  'For',
  'To',
  'Step',
  'Next',
  'While',
  'WhileEnd',
  'Do',
  'LpWhile',
  'Break',
  'Return',
  'Stop',
  'Goto',
  'Lbl',
  'Isz',
  'Dsz',
  'Prog',
  'Locate',
  'ClrText',
  'Cls',
  'ViewWindow',
  'Plot',
  'Line',
  'F-Line',
  'Circle',
  'PlotOn',
  'PlotOff',
  'PlotChg',
  'PxlOn',
  'PxlOff',
  'PxlChg',
  'Vertical',
  'Horizontal',
  'Graph',
  'Text',
  'Deg',
  'Rad',
  'Gra',
  'Fix',
  'Sci',
  'Norm',
  'ClrList',
  'ClrMat',
  'Fill',
  'SortA',
  'SortD',
  'Swap',
  '*Row',
  '*Row+',
  'Row+',
  'Tangent',
  'Normal',
  'Inverse',
  'Send',
  'Receive',
  'Eng',
  'Mcl',
  'Orange',
  'Green',
  'Blue',
  ...OPCIONES,
]);
poner('fn', [...Object.keys(UN).filter(x => x !== '!' && x !== 'Not'), ...Object.keys(VAR)]);
poner('esp', ['Seq', 'FMin', 'FMax', 'd²/dx²', 'd/dx', '∫', 'Σ', 'Solve', 'RanInt#']); // reciben expresiones sin evaluar o van siempre con paréntesis
poner('hor', Object.keys(DELHOST));
poner('opc', OPC);
poner('rec', REC);
poner('dato', DATOS);
poner('op', ['And', 'Or', 'Xor', 'Not', 'nPr', 'nCr', 'ˣ√', '⁻¹']);
poner('obj', ['List', 'Mat', 'Dim']);
poner('vent', Object.keys(VENT));
poner('cte', ['π', 'e', 'i', 'Ans', 'Ran#', 'Getkey']);
poner('var', ['θ', 'r']);
const PALABRAS = {}; // por primera letra, las más largas primero
for (const w of [...TIPO.keys(), ...Object.keys(ALIAS)]) (PALABRAS[w[0]] = PALABRAS[w[0]] || []).push(w);
for (const k in PALABRAS) PALABRAS[k].sort((a, b) => b.length - a.length);
const DOBLES = { '->': '→', '=>': '⇒', '<>': '≠', '<=': '≤', '>=': '≥' },
  SIMPLES = { '*': '×', '/': '÷', '−': '-' };
const FORM = /(Xt|Yt|[YrX])([₀-₉]+)/y,
  SUBI = '₀₁₂₃₄₅₆₇₈₉'; // Y₁ r₁ Xt₁ Yt₁ X₁: funciones guardadas
const NUM = /(?:\d+\.?\d*|\.\d+)(?:ᴇ[-−+]?\d+)?|ᴇ[-−+]?\d+/y;

function lexico(s) {
  const T = [];
  let i = 0,
    l = 1;
  const pon = (k, v) => T.push({ k, v, l });
  while (i < s.length) {
    const c = s[i];
    if (c === '\n') {
      pon('sep', '\n');
      l++;
      i++;
      continue;
    }
    if (c === ':' || c === '◢') {
      pon('sep', c);
      i++;
      continue;
    }
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === "'" || c === '’') {
      while (i < s.length && s[i] !== '\n') i++;
      continue;
    }
    if (c === '"' || c === '“' || c === '”') {
      let j = i + 1;
      while (j < s.length && !'"“”\n'.includes(s[j])) j++;
      if (j >= s.length || s[j] === '\n') throw ERR('Syn ERROR', l);
      pon('cad', s.slice(i + 1, j));
      i = j + 1;
      continue;
    }
    FORM.lastIndex = i;
    const y = FORM.exec(s);
    if (y) {
      pon('form', y[0]);
      Object.assign(T[T.length - 1], { ty: y[1], n: +[...y[2]].map(d => SUBI.indexOf(d)).join('') });
      i += y[0].length;
      continue;
    }
    const fm = /^(?:ƒ|fn)(\d{1,2})/.exec(s.substr(i, 4));
    if (fm) {
      pon('form', fm[0]);
      Object.assign(T[T.length - 1], { ty: 'ƒ', n: +fm[1] });
      i += fm[0].length;
      continue;
    } // fn1: función de la memoria FMEM
    NUM.lastIndex = i;
    const m = /^[12]-Var/.test(s.substr(i, 5)) ? null : NUM.exec(s);
    if (m) {
      const t = m[0].replace('−', '-');
      pon('num', Number((t[0] === 'ᴇ' ? '1' : '') + t.replace('ᴇ', 'e')));
      T[T.length - 1].txt = m[0];
      i += m[0].length;
      continue;
    }
    const w = (PALABRAS[c] || []).find(w => s.startsWith(w, i));
    if (w) {
      const v = ALIAS[w] || w;
      pon(TIPO.get(v) || 'op', v);
      i += w.length;
      continue;
    }
    if (/[A-Z]/.test(c)) {
      pon('var', c);
      i++;
      continue;
    }
    const d = DOBLES[s.substr(i, 2)];
    if (d) {
      pon('op', d);
      i += 2;
      continue;
    }
    if ('+-−×÷*/^²³!⌟()[]{},=≠<>≤≥→⇒?~°ʳᵍŷ\uE012'.includes(c)) {
      pon('op', SIMPLES[c] || c);
      i++;
      continue;
    }
    throw ERR('Syn ERROR', l);
  }
  pon('fin', '');
  return T;
}

// ---------- expresiones: texto → función (E) => valor ----------
// Marcas en la función: .n nombre si es una variable sola, .c valor si es constante.
const cte = v => {
  const f = () => v;
  f.c = v;
  return f;
};
const ES0 = { h: { angulo: 1 } };
const pliega = (f, ...a) => {
  if (a.every(x => x.c !== undefined))
    try {
      const v = f(ES0);
      if (typeof v === 'number') return cte(v);
    } catch (e) {
      /* el error se da al ejecutar */
    }
  return f;
};
function bin(k, a, b) {
  const o = OP[k],
    r = o.r;
  let f;
  if (typeof b.c === 'number' && k !== '^') {
    const y = b.c;
    f = E => {
      const x = a(E);
      return typeof x === 'number' ? r(x, y) : operar(o, x, y, E);
    };
  } else if (k === '^') f = E => operar(o, a(E), b(E), E);
  else
    f = E => {
      const x = a(E),
        y = b(E);
      return typeof x === 'number' && typeof y === 'number' ? r(x, y) : operar(o, x, y, E);
    };
  return pliega(f, a, b);
}
const menos = a =>
  pliega(E => {
    const x = a(E);
    return typeof x === 'number' ? -x || 0 : operar(OP['×'], x, -1, E);
  }, a);
const una = (n, a) => {
  const f = E => unaria(n, a(E), E);
  return 'sin cos tan asin acos atan √ ln log Arg'.split(' ').includes(n) ? f : pliega(f, a);
}; // las que dependen del modo no se pliegan
const UNI = { '°': Math.PI / 180, ʳ: 1, ᵍ: Math.PI / 200 },
  conUnidad = (a, u) => E => {
    const x = a(E),
      k = u / (E.h.angulo || 1);
    return typeof x === 'number' ? x * (Math.abs(k - 1) < 1e-15 ? 1 : k) : operar(OP['×'], x, k, E);
  }; // ángulo escrito en otra unidad
const leeVar = n => {
  const f = E => {
    const v = E.v[n];
    return v === undefined || v === null ? 0 : v;
  };
  f.n = n;
  return f;
};
const conVar = (E, n, g) => {
  const v0 = E.v[n];
  try {
    return g(x => {
      E.v[n] = x;
    });
  } finally {
    if (v0 === undefined) delete E.v[n];
    else E.v[n] = v0;
  }
};
const leeDato = n => E => {
  const v = pideH(E.h, 'lee').lee(n);
  return Array.isArray(v) && Array.isArray(v[0]) ? new Matriz(v) : v;
};
// Función guardada: se compila una vez y se evalúa con el valor actual de X, θ o T
function leeForm(t) {
  let s0, f;
  return E => {
    const s = pideH(E.h, 'leeForm').leeForm(t.ty, t.n);
    if (!s) throw ERR('Var ERROR');
    if (s !== s0) {
      f = compilarExpr(s);
      s0 = s;
    }
    if ((E.hondo = (E.hondo || 0) + 1) > 8) {
      E.hondo--;
      throw ERR('Ne ERROR');
    }
    try {
      return f(E);
    } finally {
      E.hondo--;
    }
  };
}
const enX =
  (E, f, v = 'X') =>
  x =>
    conVar(E, v, pon => {
      try {
        pon(x);
        return real(f(E));
      } catch (e) {
        if (e.casio) return NaN;
        throw e;
      }
    });
const nLista = (E, f) => {
  const n = entero(f(E));
  if (n < 1 || n > 20) throw ARG();
  return n;
};
const verLista = (E, f) => {
  const a = E.h.listas[nLista(E, f)];
  if (!a || !a.length) throw DIM();
  return a;
};
const verMat = (E, n) => {
  const m = E.h.matrices[n];
  if (!m || !m.length) throw DIM();
  return m;
};

const CIERRE = new Set(['→', '⇒', ',', '?']); // delante de esto (o de un separador) se puede omitir el paréntesis final
class Analizador {
  prof: any;
  gk: any;
  p: any;
  T: any;
  constructor(T) {
    this.T = T;
    this.p = 0;
    this.gk = false;
    this.prof = 0;
  }
  get t() {
    return this.T[this.p];
  }
  syn(t = this.t) {
    return ERR('Syn ERROR', t.l);
  }
  es(v, k = 'op') {
    const t = this.T[this.p];
    return t.k === k && t.v === v;
  }
  come(v, k?: any) {
    if (this.es(v, k)) {
      this.p++;
      return true;
    }
    return false;
  }
  pide(v, k?: any) {
    if (!this.come(v, k)) throw this.syn();
  }
  cierra(v) {
    if (this.come(v)) return;
    const t = this.t;
    if (
      t.k === 'sep' ||
      t.k === 'fin' ||
      (t.k === 'pal' && 'To Step Then'.includes(t.v)) ||
      (t.k === 'op' && CIERRE.has(t.v) && t.v !== ',')
    )
      return;
    throw this.syn();
  }
  // de menor a mayor precedencia: Or/Xor, And, Not, relacionales, + -, × ÷, nPr nCr, producto implícito, ⌟, ^, posfijos
  expr() {
    if (++this.prof > MAXPAR) throw ERR('Ne ERROR', this.t.l);
    let a = this.y();
    for (;;) {
      const o = this.es('Or') ? 1 : this.es('Xor') ? 2 : 0;
      if (!o) break;
      this.p++;
      const x = a,
        y = this.y();
      a =
        o === 1
          ? E => {
              const p = cierto(x(E)),
                q = cierto(y(E));
              return p || q ? 1 : 0;
            }
          : E => (cierto(x(E)) !== cierto(y(E)) ? 1 : 0);
    }
    this.prof--;
    return a;
  }
  y() {
    let a = this.no();
    while (this.come('And')) {
      const x = a,
        y = this.no();
      a = E => {
        const p = cierto(x(E)),
          q = cierto(y(E));
        return p && q ? 1 : 0;
      };
    }
    return a;
  }
  no() {
    let n = 0;
    while (this.come('Not')) n++;
    let a = this.rel();
    while (n--) a = una('Not', a);
    return a;
  }
  rel() {
    let a = this.sum();
    while (this.t.k === 'op' && COMP[this.t.v]) {
      const k = this.T[this.p++].v;
      a = bin(k, a, this.sum());
    }
    return a;
  }
  sum() {
    let a = this.ter();
    for (;;) {
      if (this.come('+')) a = bin('+', a, this.ter());
      else if (this.come('-')) a = bin('-', a, this.ter());
      else return a;
    }
  }
  ter() {
    let a = this.com();
    for (;;) {
      if (this.come('×')) a = bin('×', a, this.com());
      else if (this.come('÷')) a = bin('÷', a, this.com());
      else return a;
    }
  }
  com() {
    let a = this.sig();
    for (;;) {
      if (this.come('nPr')) a = bin('nPr', a, this.sig());
      else if (this.come('nCr')) a = bin('nCr', a, this.sig());
      else return a;
    }
  }
  sig() {
    let n = false;
    for (;;) {
      if (this.come('-')) n = !n;
      else if (!this.come('+')) break;
    }
    const a = this.imp(false);
    return n ? menos(a) : a;
  }
  sigue(sinFn) {
    const t = this.t;
    if (t.k === 'fn' || t.k === 'esp' || (t.k === 'op' && (t.v === '(' || t.v === '{'))) return !sinFn;
    return (
      t.k === 'num' ||
      t.k === 'var' ||
      t.k === 'cte' ||
      t.k === 'obj' ||
      t.k === 'vent' ||
      t.k === 'dato' ||
      t.k === 'form'
    );
  }
  imp(sinFn) {
    let a = this.fra();
    while (this.sigue(sinFn)) a = bin('×', a, this.fra());
    return a;
  }
  fra() {
    const a = this.pot();
    if (!this.come('⌟')) return a;
    const b = this.pot();
    if (!this.come('⌟')) return bin('÷', a, b);
    return bin('+', a, bin('÷', b, this.pot()));
  }
  pot() {
    const b = this.pos();
    if (this.come('^')) {
      const n = this.come('-'),
        x = this.pot();
      return bin('^', b, n ? menos(x) : x);
    }
    if (this.come('ˣ√')) {
      const n = this.come('-'),
        x = this.pot();
      return bin('^', n ? menos(x) : x, bin('÷', cte(1), b));
    }
    return b;
  }
  pos() {
    let a = this.ato();
    for (;;) {
      if (this.come('²')) a = bin('^', a, cte(2));
      else if (this.come('³')) a = bin('^', a, cte(3));
      else if (this.come('⁻¹')) a = this.inv(a);
      else if (this.come('!')) a = una('!', a);
      else if (this.t.k === 'op' && UNI[this.t.v]) a = conUnidad(a, UNI[this.T[this.p++].v]);
      else if (this.es('ŷ') || this.es('\uE012')) {
        const x = a,
          q = this.T[this.p++].v;
        a = E => ver(pideH(E.h, 'estima').estima(q, real(x(E))));
      } else return a;
    }
  }
  inv(a) {
    return E => {
      const x = a(E);
      if (typeof x === 'number') return divi(1, x);
      return x instanceof Matriz ? new Matriz(inversa(x.m)) : operar(OP['÷'], 1, x, E);
    };
  }
  args(fin = ')') {
    const a = [this.expr()];
    while (this.come(',')) a.push(this.expr());
    this.cierra(fin);
    return a;
  }
  argFn() {
    if (this.come('(')) return this.args();
    if (++this.prof > MAXPAR) throw ERR('Ne ERROR', this.t.l);
    const n = this.come('-'),
      a = this.imp(true);
    this.prof--;
    return [n ? menos(a) : a];
  }
  numLista() {
    const t = this.t;
    if (t.k === 'num') {
      if (!(t.v >= 1 && t.v <= 20)) throw this.syn();
      this.p++;
      return cte(t.v);
    }
    if (t.k === 'var') {
      this.p++;
      return leeVar(t.v);
    }
    throw this.syn();
  }
  letra() {
    const t = this.t;
    if (t.k !== 'var') throw this.syn();
    this.p++;
    return t.v;
  }
  ato() {
    const t = this.t;
    this.p++;
    switch (t.k) {
      case 'num':
        if (!(t.v < 1e100)) throw this.syn(t);
        return cte(t.v);
      case 'var':
        return leeVar(t.v);
      case 'vent': {
        const c = VENT[t.v];
        return E => E.h.ventana[c];
      }
      case 'dato':
        return leeDato(t.v);
      case 'form':
        return leeForm(t);
      case 'cte':
        if (t.v === 'π') return cte(Math.PI);
        if (t.v === 'e') return cte(Math.E);
        if (t.v === 'i') return () => [0, 1];
        if (t.v === 'Ans')
          return E => {
            const v = E.h.ans;
            return v === undefined || v === null ? 0 : v;
          };
        if (t.v === 'Ran#') return () => Math.floor(Math.random() * 1e10) / 1e10;
        this.gk = true;
        return E => E.h.getkey() || 0;
      case 'fn': {
        const a = this.argFn(),
          n = t.v;
        if (VAR[n]) {
          const g = VAR[n];
          return E =>
            g(
              a.map(f => f(E)),
              E,
            );
        }
        if (a.length !== 1) throw this.syn(t);
        return una(n, a[0]);
      }
      case 'esp':
        return this.especial(t);
      case 'obj':
        return this.objeto(t);
      case 'op':
        if (t.v === '(') {
          const a = this.expr();
          this.cierra(')');
          const f = E => a(E);
          if (a.c !== undefined) f.c = a.c;
          return f;
        }
        if (t.v === '{') {
          const a = this.args('}');
          return E =>
            new Lista(
              a.map(f => {
                const v = f(E);
                cx(v);
                return v;
              }),
            );
        }
        if (t.v === '[') {
          // [[1,2][3,4]]
          const F = [];
          while (this.come('[')) {
            F.push(this.args(']'));
            this.come(',');
          }
          this.cierra(']');
          if (!F.length) throw this.syn(t);
          return E => {
            if (F.some(f => f.length !== F[0].length)) throw DIM();
            return new Matriz(
              F.map(f =>
                f.map(g => {
                  const v = g(E);
                  cx(v);
                  return v;
                }),
              ),
            );
          };
        }
    }
    throw this.syn(t);
  }
  objeto(t) {
    if (t.v === 'Dim') {
      if (this.come('List', 'obj')) {
        const n = this.numLista();
        return E => (E.h.listas[nLista(E, n)] || []).length;
      }
      this.pide('Mat', 'obj');
      const m = this.letra();
      return E => {
        const x = verMat(E, m);
        return new Lista([x.length, x[0].length]);
      };
    }
    if (t.v === 'List') {
      const n = this.numLista();
      if (!this.come('[')) return E => new Lista(verLista(E, n).slice());
      const i = this.expr();
      this.cierra(']');
      return E => {
        const a = verLista(E, n),
          k = entero(i(E));
        if (k < 1 || k > a.length) throw DIM();
        return a[k - 1];
      };
    }
    const m = this.letra();
    if (!this.come('[')) return E => new Matriz(verMat(E, m).map(f => f.slice()));
    const i = this.expr();
    this.pide(',');
    const j = this.expr();
    this.cierra(']');
    return E => {
      const x = verMat(E, m),
        a = entero(i(E)),
        b = entero(j(E));
      if (a < 1 || a > x.length || b < 1 || b > x[0].length) throw DIM();
      return x[a - 1][b - 1];
    };
  }
  especial(t) {
    this.pide('(');
    let a,
      n = t.v,
      der = null;
    if (n === 'Solve') {
      const f = this.sum();
      if (this.come('=')) {
        const g = this.sum();
        a = [bin('-', f, g)];
      } else a = [f];
      while (this.come(',')) a.push(this.expr());
      this.cierra(')');
    } else a = this.args();
    const faltan = (lo, hi) => {
      if (a.length < lo || a.length > hi) throw this.syn(t);
    };
    if (n === 'RanInt#') {
      faltan(2, 2);
      return E => {
        const lo = entero(a[0](E)),
          hi = entero(a[1](E));
        if (hi < lo) throw ARG();
        return lo + Math.floor(Math.random() * (hi - lo + 1));
      };
    }
    if (n === 'Seq') {
      faltan(4, 5);
      const v = a[1].n;
      if (!v) throw this.syn(t);
      return E => {
        const lo = real(a[2](E)),
          hi = real(a[3](E)),
          h = a[4] ? real(a[4](E)) : 1;
        if (!h) throw MA();
        const N = piso((hi - lo) / h) + 1;
        if (N < 1) throw ARG();
        if (N > MAXLISTA) throw ERR('Mem ERROR');
        return conVar(E, v, pon => {
          const o = [];
          for (let k = 0; k < N; k++) {
            pon(lo + k * h);
            const y = a[0](E);
            cx(y);
            o.push(y);
          }
          return new Lista(o);
        });
      };
    }
    if (n === 'Σ') {
      faltan(4, 4);
      const v = a[1].n;
      if (!v) throw this.syn(t);
      return E => {
        const lo = entero(a[2](E)),
          hi = entero(a[3](E));
        if (hi - lo > 1e6) throw MA();
        return conVar(E, v, pon => {
          let s = 0;
          for (let k = lo; k <= hi; k++) {
            pon(k);
            s = operar(OP['+'], s, a[0](E));
          }
          return s;
        });
      };
    }
    if (n === 'd²/dx²') {
      faltan(2, 3);
      return E => {
        const x = real(a[1](E)),
          h = 5e-3 * Math.max(1, Math.abs(x));
        return conVar(E, 'X', pon => {
          const f = x => {
            pon(x);
            return real(a[0](E));
          };
          return +ver(
            (-f(x + 2 * h) + 16 * f(x + h) - 30 * f(x) + 16 * f(x - h) - f(x - 2 * h)) / (12 * h * h),
          ).toPrecision(9);
        });
      };
    }
    if (n === 'FMin' || n === 'FMax') {
      faltan(3, 4);
      const g = n === 'FMin' ? -1 : 1;
      return E => {
        // {x, f(x)}: barrido y sección áurea
        const lo = real(a[1](E)),
          hi = real(a[2](E)),
          m = 400;
        if (!(hi > lo)) throw ARG();
        return conVar(E, 'X', pon => {
          const f = x => {
            pon(x);
            return g * real(a[0](E));
          };
          let q = lo,
            z = f(lo);
          for (let i = 1; i <= m; i++) {
            const x = lo + ((hi - lo) * i) / m,
              y = f(x);
            if (y > z) {
              q = x;
              z = y;
            }
          }
          let l = Math.max(lo, q - (hi - lo) / m),
            r = Math.min(hi, q + (hi - lo) / m);
          for (let i = 0; i < 90; i++) {
            const u = l + (r - l) * 0.382,
              w = l + (r - l) * 0.618;
            if (f(u) < f(w)) l = u;
            else r = w;
          }
          let x = (l + r) / 2;
          const c = Math.round(x * 1e6) / 1e6;
          if (Math.abs(f(c) - f(x)) < 1e-11 * (1 + Math.abs(f(x)))) x = c;
          return new Lista([x, g * f(x) || 0]);
        });
      };
    }
    let v = 'X';
    if (n === '∫' && a.length === 4) {
      if (!a[1].n) throw this.syn(t);
      v = a[1].n;
      a.splice(1, 1);
    }
    if (n === 'd/dx' && a.length === 3 && a[1].n) {
      v = a[1].n;
      a.splice(1, 1);
    }
    if (n === '∫') {
      faltan(3, 3);
      return E => {
        const lo = real(a[1](E)),
          hi = real(a[2](E));
        return conVar(E, v, pon => {
          const f = x => {
            pon(x);
            return real(a[0](E));
          };
          f((lo + hi) / 2 + (hi - lo) * 0.0123);
          return +ver(cas().quad(f, lo, hi)).toPrecision(13);
        });
      };
    }
    if (n === 'd/dx') {
      faltan(2, 2);
      return E => {
        const x = real(a[1](E)),
          h = 1e-3 * Math.max(1, Math.abs(x));
        return conVar(E, v, pon => {
          const f = x => {
            pon(x);
            return real(a[0](E));
          };
          return +ver((f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h)).toPrecision(11);
        });
      };
    }
    faltan(1, 4); // Solve(f[=g], valor inicial, mín, máx): Newton
    return E => {
      let x = a[1] ? real(a[1](E)) : 1;
      const lo = a[2] ? real(a[2](E)) : -Infinity,
        hi = a[3] ? real(a[3](E)) : Infinity;
      return conVar(E, 'X', pon => {
        const f = x => {
          pon(x);
          return real(a[0](E));
        };
        for (let i = 0; i < 100; i++) {
          const y = f(x);
          if (y === 0) return x;
          const h = 1e-6 * Math.max(1, Math.abs(x)),
            d = (f(x + h) - f(x - h)) / (2 * h);
          if (!d) break;
          const z = Math.min(hi, Math.max(lo, x - y / d));
          if (igual(z, x) || Math.abs(z - x) < 1e-15) {
            x = z;
            break;
          }
          x = z;
        }
        if (Math.abs(f(x)) > 1e-8) throw ERR("Can't Solve");
        return +x.toPrecision(13);
      });
    };
  }
}

// ---------- destinos de → y de ? ----------
function destino(P) {
  // → {nombre(E), set(E, valor)}
  const t = P.t;
  P.p++;
  if (t.k === 'var') {
    if (P.come('~')) {
      const b = P.letra(),
        L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZrθ',
        i = L.indexOf(t.v),
        j = L.indexOf(b);
      if (j < i) throw P.syn(t);
      const vs = [...L.slice(i, j + 1)];
      return {
        nombre: () => t.v + '~' + b,
        set: (E, v) => {
          cx(v);
          vs.forEach(n => {
            E.v[n] = v;
          });
        },
      };
    }
    const n = t.v;
    return {
      v: n,
      nombre: () => n,
      set: (E, v) => {
        if (typeof v !== 'number') cx(v);
        E.v[n] = v;
      },
    };
  }
  if (t.k === 'vent')
    return {
      nombre: () => t.v,
      set: (E, v) => {
        E.h.ventana[VENT[t.v]] = real(v);
      },
    };
  if (t.k === 'dato') return { nombre: () => t.v, set: (E, v) => pideH(E.h, 'pone').pone(t.v, real(v)) };
  if (t.k !== 'obj') throw P.syn(t);
  if (t.v === 'Dim') {
    if (P.come('List', 'obj')) {
      const n = P.numLista();
      return {
        nombre: E => 'Dim List ' + nLista(E, n),
        set: (E, v) => {
          const k = entero(v);
          if (k < 0 || k > MAXLISTA) throw ARG();
          E.h.listas[nLista(E, n)] = new Array(k).fill(0);
        },
      };
    }
    P.pide('Mat', 'obj');
    const m = P.letra();
    return {
      nombre: () => 'Dim Mat ' + m,
      set: (E, v) => {
        const d = aLista(v).map(entero);
        if (d.length !== 2 || d.some(x => x < 1 || x > 999)) throw DIM();
        E.h.matrices[m] = nueva(d[0], d[1]);
      },
    };
  }
  if (t.v === 'List') {
    const n = P.numLista();
    if (!P.come('['))
      return {
        nombre: E => 'List ' + nLista(E, n),
        set: (E, v) => {
          E.h.listas[nLista(E, n)] = aLista(v).slice();
        },
      };
    const i = P.expr();
    P.cierra(']');
    return {
      nombre: E => `List ${nLista(E, n)}[${entero(i(E))}]`,
      set: (E, v) => {
        cx(v);
        const k = nLista(E, n),
          a = E.h.listas[k] || (E.h.listas[k] = []),
          j = entero(i(E));
        if (j < 1 || j > a.length + 1) throw DIM();
        a[j - 1] = v;
      },
    }; // admite agregar un elemento al final
  }
  const m = P.letra();
  if (!P.come('['))
    return {
      nombre: () => 'Mat ' + m,
      set: (E, v) => {
        if (!(v instanceof Matriz)) throw ARG();
        E.h.matrices[m] = v.m.map(f => f.slice());
      },
    };
  const i = P.expr();
  P.pide(',');
  const j = P.expr();
  P.cierra(']');
  return {
    nombre: E => `Mat ${m}[${entero(i(E))},${entero(j(E))}]`,
    set: (E, v) => {
      cx(v);
      const x = verMat(E, m),
        a = entero(i(E)),
        b = entero(j(E));
      if (a < 1 || a > x.length || b < 1 || b > x[0].length) throw DIM();
      x[a - 1][b - 1] = v;
    },
  };
}

// ---------- salida ----------
function texto(E, v) {
  if (typeof v === 'number') return String(E.h.formato(v));
  if (v instanceof Lista) return '{' + v.a.map(x => texto(E, x)).join(',') + '}';
  if (v instanceof Matriz) return '[' + v.m.map(f => '[' + f.map(x => texto(E, x)).join(',') + ']').join('') + ']';
  const [a, b] = v,
    m = Math.abs(b);
  return (a ? texto(E, a) : '') + (b < 0 ? '-' : a ? '+' : '') + (m === 1 ? '' : texto(E, m)) + 'i';
}
// Los dibujos se muestran juntos (una sola llamada a mostrar) antes de imprimir, de ceder el control o de terminar.
const vuelca = E => {
  if (E.sucio) {
    E.sucio = false;
    E.h.grafico.mostrar();
  }
};
const Gh = (E, n, ...a) => {
  pideH(E.h.grafico, n)[n](...a);
  E.sucio = true;
};
const G = (E, f) => {
  f(E.h.grafico);
  E.sucio = true;
};
function pixel(E, f, c, modo) {
  // fila 1–63, columna 1–127
  f = entero(f);
  c = entero(c);
  if (f < 1 || f > 63 || c < 1 || c > 127) throw ARG();
  const g = E.h.grafico,
    w = E.h.ventana;
  if (g.pixel) g.pixel(f, c, modo);
  else g.punto(w.xmin + ((c - 1) * (w.xmax - w.xmin)) / 126, w.ymax - ((f - 1) * (w.ymax - w.ymin)) / 62, modo);
  E.sucio = true;
}

// ---------- órdenes simples: nombre → [mín, máx de argumentos, acción(E, valores)] ----------
const fila = (E, m, k) => {
  k = entero(k(E));
  if (k < 1 || k > m.length) throw DIM();
  return k - 1;
};
const modoNum = n => [
  n === 'Norm' ? 0 : 1,
  1,
  (E, a) => {
    if (E.h.formatoModo) E.h.formatoModo(n, a.length ? entero(a[0]) : 1);
  },
];
const plot = modo => [
  2,
  2,
  (E, a) => {
    const x = real(a[0]),
      y = real(a[1]);
    G(E, g => g.punto(x, y, modo));
  },
];
const pxl = modo => [2, 2, (E, a) => pixel(E, a[0], a[1], modo)];
const ang = K => [
  0,
  0,
  E => {
    E.h.angulo = K;
  },
];
const ORDEN = {
  Eng: [
    0,
    0,
    E => {
      if (E.h.formatoModo) E.h.formatoModo('Eng', '');
    },
  ],
  Mcl: [
    0,
    0,
    E => {
      for (const k in E.v) delete E.v[k];
    },
  ],
  ClrText: [
    0,
    0,
    E => {
      vuelca(E);
      E.h.cls();
    },
  ],
  Cls: [0, 0, E => G(E, g => g.cls())],
  Deg: ang(Math.PI / 180),
  Rad: ang(1),
  Gra: ang(Math.PI / 200),
  Fix: modoNum('Fix'),
  Sci: modoNum('Sci'),
  Norm: modoNum('Norm'),
  ViewWindow: [
    0,
    9,
    (E, a) => {
      if (!a.length) a = [-6.3, 6.3, 1, -3.1, 3.1, 1];
      if (a.length < 6) throw ARG();
      if (a.length === 7 || a.length === 8) throw ARG();
      a = a.map(real);
      if (a[0] === a[1] || a[3] === a[4]) throw MA();
      const w = E.h.ventana;
      [w.xmin, w.xmax, w.xscl, w.ymin, w.ymax, w.yscl] = a;
      if (a.length === 9) ['Tθmin', 'Tθmax', 'Tθptch'].forEach((n, i) => pideH(E.h, 'pone').pone(n, a[6 + i]));
      G(E, g => g.cls());
    },
  ],
  Plot: [
    2,
    2,
    (E, a) => {
      const p = a.map(real);
      G(E, g => g.punto(p[0], p[1], 1));
      E.plots = [...E.plots.slice(-1), p];
    },
  ],
  Line: [
    0,
    0,
    E => {
      if (E.plots.length === 2) {
        const [p, q] = E.plots;
        G(E, g => g.linea(p[0], p[1], q[0], q[1]));
      }
    },
  ],
  'F-Line': [
    4,
    4,
    (E, a) => {
      a = a.map(real);
      G(E, g => g.linea(...a));
    },
  ],
  Circle: [
    3,
    3,
    (E, a) => {
      a = a.map(real);
      if (a[2] <= 0) throw ARG();
      G(E, g => g.circulo(...a));
    },
  ],
  PlotOn: plot(1),
  PlotOff: plot(0),
  PlotChg: plot(-1),
  PxlOn: pxl(1),
  PxlOff: pxl(0),
  PxlChg: pxl(-1),
  Vertical: [
    1,
    1,
    (E, a) => {
      const x = real(a[0]);
      G(E, g => g.vertical(x));
    },
  ],
  Horizontal: [
    1,
    1,
    (E, a) => {
      const y = real(a[0]);
      G(E, g => g.horizontal(y));
    },
  ],
  Text: [
    3,
    3,
    (E, a) => {
      const f = entero(a[0]),
        c = entero(a[1]);
      if (f < 1 || f > 63 || c < 1 || c > 127) throw ARG();
      G(E, g => g.texto(f, c, a[2]));
    },
  ],
  Locate: [
    3,
    3,
    (E, a) => {
      const c = entero(a[0]),
        f = entero(a[1]);
      if (c < 1 || c > 21 || f < 1 || f > 7) throw ARG();
      vuelca(E);
      E.h.locate(c, f, a[2]);
    },
  ],
};
for (const o of OPCIONES)
  ORDEN[o] = [
    0,
    0,
    E => {
      if (E.h.opcion) E.h.opcion(o);
    },
  ];

// ---------- compilación ----------
// Instrucciones: EJ ejecuta f; IR salta a d; NO salta a d si f es 0; SI salta a d si f no es 0.
const EJ = 0,
  IR = 1,
  NO = 2,
  SI = 3,
  PAUSA = 4,
  ESPERA = 5,
  INPUT = 6,
  FOR = 7,
  NEXT = 8,
  PROG = 9,
  RETURN = 10,
  STOP = 11,
  HOST = 12,
  ENLACE = 13;
function compilar(fuente) {
  const P = new Analizador(lexico(String(fuente).replace(/\r\n?/g, '\n'))),
    C = [],
    pila = [],
    rotulos = new Map(),
    gotos = [];
  let pend = [],
    ranuras = 0,
    l = 1;
  const emite = (k, o = {}) => {
    if (P.gk) {
      P.gk = false;
      C.push({ k: ESPERA, l });
    }
    C.push({ k, l, ...o });
    return C.length - 1;
  };
  const aca = (...ii) =>
    ii.forEach(i => {
      C[i].d = C.length;
    });
  const saltaSeps = () => {
    while (P.t.k === 'sep') P.p++;
  };
  const tope = (t, ...q) => {
    const x = pila[pila.length - 1];
    if (!x || !q.includes(x.t)) throw P.syn(t);
    return x;
  };
  const cierraPend = lim => {
    pend = pend.filter(q => {
      if (q.prof < pila.length || q.i >= lim) return true;
      aca(q.i);
      return false;
    });
  };
  const rotulo = () => {
    const t = P.t;
    if (t.k !== 'num' && t.k !== 'var') throw P.syn();
    P.p++;
    return t.k === 'num' ? t.txt : t.v;
  };
  const cola = t => {
    const s = P.t;
    if (s.k !== 'sep' && s.k !== 'fin') throw P.syn();
    if (s.v === '◢') {
      P.p++;
      l = s.l;
      C.push({ k: PAUSA, l });
    }
  };

  // Devuelve true si después se admite otra sentencia sin separador (Then, Else, Do, ⇒)
  function sentencia() {
    const t = P.t;
    l = t.l;
    if (t.k === 'cad') {
      P.p++;
      if (P.come('?')) {
        P.pide('→');
        entrada(t.v);
        return false;
      }
      if (P.come('→')) {
        const q = P.t;
        P.p++;
        if (q.k !== 'form' && q.k !== 'rec') throw P.syn(q);
        emite(EJ, {
          f: E => {
            pideH(E.h, 'formula').formula(q.k === 'rec' ? q.v : q.ty, q.n, t.v);
            E.ultimo = null;
          },
        });
        return false;
      } // "X²"→Y₁
      emite(EJ, {
        f: E => {
          vuelca(E);
          E.h.print(t.v);
          E.ultimo = null;
        },
      });
      return false;
    }
    if (P.come('?')) {
      P.pide('→');
      entrada('');
      return false;
    }
    if (t.k === 'hor') {
      P.p++;
      delHost(t);
      return false;
    }
    if (t.k !== 'pal') return expresion();
    P.p++;
    switch (t.v) {
      case 'If': {
        const f = P.expr(),
          i = emite(NO, { f });
        while (P.t.k === 'sep' && P.t.v !== '◢') P.p++;
        P.pide('Then', 'pal');
        pila.push({ t: 'If', i, l: t.l });
        return true;
      }
      case 'Else': {
        const x = tope(t, 'If');
        cierraPend(Infinity);
        const j = emite(IR);
        aca(x.i);
        x.t = 'Else';
        x.i = j;
        return true;
      }
      case 'IfEnd': {
        const x = tope(t, 'If', 'Else');
        pila.pop();
        aca(x.i);
        return false;
      }
      case 'For': {
        const a = P.expr();
        P.pide('→');
        const v = P.letra();
        P.pide('To', 'pal');
        const b = P.expr(),
          h = P.come('Step', 'pal') ? P.expr() : cte(1),
          n = ranuras++;
        const i = emite(FOR, { a, b, h, v, n });
        pila.push({ t: 'For', i, n, v, l: t.l, br: [] });
        return false;
      }
      case 'Next': {
        const x = tope(t, 'For');
        pila.pop();
        emite(NEXT, { v: x.v, n: x.n, d: x.i + 1 });
        aca(x.i, ...x.br);
        return false;
      }
      case 'While': {
        const ini = C.length,
          f = P.expr(),
          i = emite(NO, { f });
        pila.push({ t: 'While', i, ini, l: t.l, br: [] });
        return false;
      }
      case 'WhileEnd': {
        const x = tope(t, 'While');
        pila.pop();
        emite(IR, { d: x.ini });
        aca(x.i, ...x.br);
        return false;
      }
      case 'Do':
        pila.push({ t: 'Do', ini: C.length, l: t.l, br: [] });
        return true;
      case 'LpWhile': {
        const x = tope(t, 'Do'),
          f = P.expr();
        pila.pop();
        emite(SI, { f, d: x.ini });
        aca(...x.br);
        return false;
      }
      case 'Break': {
        const x = pila.filter(x => x.br).pop();
        if (!x) throw P.syn(t);
        x.br.push(emite(IR));
        return false;
      }
      case 'Orange':
      case 'Green':
      case 'Blue': {
        if (P.t.k === 'sep' || P.t.k === 'fin') return false;
        if (!BASIC.colores) return sentencia(); // colores de la CFX: la Algebra los acepta y no hacen nada; la 3.0 pinta
        const pon = (c?: any) =>
          emite(EJ, {
            f: E => {
              if (E.h.color) E.h.color(c);
            },
          });
        pon(t.v);
        const s = sentencia();
        pon();
        return s;
      }
      case 'Return':
        emite(RETURN);
        return false;
      case 'Stop':
        emite(STOP);
        return false;
      case 'Goto': {
        const r = rotulo();
        gotos.push({ r, i: emite(IR), l: t.l });
        return false;
      }
      case 'Lbl': {
        const r = rotulo();
        if (!rotulos.has(r)) rotulos.set(r, C.length);
        return false;
      }
      case 'Isz':
      case 'Dsz': {
        const v = P.letra(),
          s = t.v === 'Isz' ? 1 : -1;
        const i = emite(NO, { f: E => (E.v[v] = suma(real(E.v[v] || 0), s)) });
        pend.push({ i, prof: pila.length });
        return false;
      }
      case 'Prog': {
        const s = P.t;
        if (s.k !== 'cad') throw P.syn();
        P.p++;
        emite(PROG, { nombre: s.v });
        return false;
      }
      case 'Graph': {
        if (P.come('∫', 'esp')) {
          P.come('(');
          const f = P.expr();
          P.pide(',');
          const a = P.expr();
          P.pide(',');
          const b = P.expr();
          P.cierra(')');
          P.gk = false;
          emite(EJ, { f: E => Gh(E, 'area', enX(E, f), real(a(E)), real(b(E))) });
          return false;
        }
        if (P.come('(')) {
          for (const [v, s] of [
            ['X', ','],
            ['Y', ')'],
            [null, '='],
            [null, '('],
          ]) {
            if (v && P.letra() !== v) throw P.syn(t);
            P.pide(s);
          }
          const f = P.expr();
          P.pide(',');
          const h = P.expr();
          P.cierra(')');
          P.gk = false;
          emite(EJ, { f: E => Gh(E, 'param', enX(E, f, 'T'), enX(E, h, 'T')) });
          return false;
        }
        const v = P.letra(),
          o = P.T[P.p++].v;
        if (v === 'Y' && '<>≤≥'.includes(o)) {
          const f = P.expr();
          P.gk = false;
          emite(EJ, { f: E => Gh(E, 'desigual', enX(E, f), o) });
          return false;
        }
        if (o !== '=') throw P.syn(t);
        if (v === 'X') {
          const f = P.expr();
          emite(EJ, {
            f: E => {
              const x = real(f(E));
              G(E, g => g.vertical(x));
            },
          });
          return false;
        }
        if (v === 'r') {
          const f = P.expr();
          P.gk = false;
          emite(EJ, {
            f: E => {
              const r = enX(E, f, 'θ'),
                K = E.h.angulo || 1;
              Gh(
                E,
                'param',
                x => r(x) * Math.cos(x * K),
                x => r(x) * Math.sin(x * K),
              );
            },
          });
          return false;
        }
        if (v !== 'Y') throw P.syn(t);
        const f = P.expr();
        P.gk = false;
        emite(EJ, { f: E => G(E, g => g.funcion(enX(E, f))) });
        return false;
      }
      case 'Tangent':
      case 'Normal': {
        const f = P.expr();
        P.pide(',');
        const a = P.expr();
        P.gk = false;
        emite(EJ, { f: E => Gh(E, 'recta', enX(E, f), real(a(E)), t.v === 'Normal') });
        return false;
      }
      case 'Inverse': {
        const f = P.expr();
        P.gk = false;
        emite(EJ, { f: E => Gh(E, 'inversa', enX(E, f)) });
        return false;
      }
      case 'Swap':
      case '*Row':
      case '*Row+':
      case 'Row+': {
        // Swap A,m,n · *Row k,A,m · *Row+ k,A,m,n (fila n + k·fila m) · Row+ A,m,n
        P.come('(');
        let k = null;
        if (t.v[0] === '*') {
          k = P.expr();
          P.pide(',');
        }
        P.come('Mat', 'obj');
        const M = P.letra();
        P.pide(',');
        const m = P.expr();
        let q = null;
        if (t.v !== '*Row') {
          P.pide(',');
          q = P.expr();
        }
        P.cierra(')');
        emite(EJ, {
          f: E => {
            const A = verMat(E, M),
              i = fila(E, A, m),
              j = q ? fila(E, A, q) : 0;
            if (t.v === 'Swap') {
              [A[i], A[j]] = [A[j], A[i]];
              return;
            }
            const c = k ? k(E) : 1;
            cx(c);
            const F = A[i].map(x => operar(OP['×'], x, c, E));
            if (q) A[j] = A[j].map((x, l) => operar(OP['+'], x, F[l], E));
            else A[i] = F;
          },
        });
        return false;
      }
      case 'Send':
      case 'Receive': {
        // el host manda o recibe; sin cable, Com ERROR
        P.come('(');
        const p = P.p,
          d = destino(P);
        let f = null;
        if (t.v === 'Send') {
          P.p = p;
          f = P.ato();
        }
        P.cierra(')');
        emite(ENLACE, { d, f });
        return false;
      }
      case 'ClrList': {
        const n = P.t.k === 'sep' || P.t.k === 'fin' ? null : (P.come('List', 'obj'), P.numLista());
        emite(EJ, {
          f: E => {
            if (n) E.h.listas[nLista(E, n)] = [];
            else for (const k in E.h.listas) E.h.listas[k] = [];
          },
        });
        return false;
      }
      case 'ClrMat': {
        const n = P.t.k === 'sep' || P.t.k === 'fin' ? null : (P.come('Mat', 'obj'), P.letra());
        emite(EJ, {
          f: E => {
            if (n) delete E.h.matrices[n];
            else for (const k in E.h.matrices) delete E.h.matrices[k];
          },
        });
        return false;
      }
      case 'Fill':
      case 'SortA':
      case 'SortD': {
        // actúan sobre la lista o matriz misma
        P.pide('(');
        let f = null;
        if (t.v === 'Fill') {
          f = P.expr();
          P.pide(',');
        }
        if (f && P.come('Mat', 'obj')) {
          const m = P.letra();
          P.cierra(')');
          emite(EJ, {
            f: E => {
              const v = f(E);
              cx(v);
              verMat(E, m).forEach(r => r.fill(v));
            },
          });
          return false;
        }
        const L = [];
        do {
          P.pide('List', 'obj');
          L.push(P.numLista());
        } while (P.come(','));
        P.cierra(')');
        emite(EJ, {
          f: E => {
            const ls = L.map(n => verLista(E, n));
            if (f) {
              const v = f(E);
              cx(v);
              ls[0].fill(v);
              return;
            }
            if (ls.some(a => a.length !== ls[0].length)) throw DIM();
            const s = t.v === 'SortA' ? 1 : -1,
              k = ls[0].map(real),
              o = k.map((_, i) => i).sort((i, j) => s * (k[i] - k[j]));
            ls.forEach(a => {
              const c = a.slice();
              o.forEach((q, i) => {
                a[i] = c[q];
              });
            });
          },
        });
        return false;
      }
    }
    const O = ORDEN[t.v];
    if (!O) throw P.syn(t);
    const a = [];
    if (P.t.k !== 'sep' && P.t.k !== 'fin')
      do {
        if (P.t.k === 'cad' && a.length === 2 && (t.v === 'Text' || t.v === 'Locate')) {
          const s = P.t.v;
          P.p++;
          a.push(() => s);
        } // cadena, o valor con formato
        else {
          const f = P.expr();
          a.push(a.length === 2 && (t.v === 'Text' || t.v === 'Locate') ? E => texto(E, f(E)) : f);
        }
      } while (P.come(','));
    if (a.length < O[0] || a.length > O[1]) throw P.syn(t);
    const g = O[2];
    emite(EJ, {
      f: E =>
        g(
          E,
          a.map(f => f(E)),
        ),
    });
    return false;
  }
  // Argumentos: una palabra (Scatter, DrawOn, aₙ₊₁…), una lista por su número ({lista}) o un valor
  function delHost(t) {
    const a = [],
      [min, max] = DELHOST[t.v];
    if (P.t.k !== 'sep' && P.t.k !== 'fin')
      do {
        const q = P.t;
        if (q.k === 'opc' || q.k === 'rec') {
          P.p++;
          a.push(() => q.v);
          continue;
        }
        if (t.v === 'D Var') {
          const v = P.letra();
          a.push(() => v);
          continue;
        }
        if (q.k === 'obj' && q.v === 'List') {
          const p = P.p++,
            n = P.numLista();
          if (!P.es('[')) {
            a.push(E => ({ lista: nLista(E, n) }));
            continue;
          }
          P.p = p;
        }
        const f = P.expr();
        a.push(E => real(f(E)));
      } while (P.come(','));
    if (a.length < min || a.length > max) throw P.syn(t);
    emite(HOST, { nombre: t.v, a });
  }
  function entrada(texto) {
    const d = destino(P);
    emite(INPUT, { texto, d });
  }
  function expresion() {
    const f = P.expr();
    if (P.come('⇒')) {
      pend.push({ i: emite(NO, { f }), prof: pila.length, flecha: true });
      saltaSeps();
      return true;
    }
    const D = [];
    while (P.come('→')) D.push(destino(P));
    const ver = P.es('◢', 'sep');
    if (D.length === 1 && D[0].v && !ver) {
      const n = D[0].v;
      emite(EJ, {
        f: E => {
          const v = f(E);
          if (typeof v !== 'number') cx(v);
          E.v[n] = v;
          E.ultimo = null;
        },
      });
      return false;
    }
    if (D.length) {
      emite(EJ, {
        f: E => {
          const v = f(E);
          D.forEach(d => d.set(E, v));
          E.ultimo = null;
          if (ver) {
            vuelca(E);
            E.h.printDer(texto(E, v));
          }
        },
      });
      return false;
    }
    emite(EJ, {
      f: E => {
        const v = f(E);
        if (typeof v === 'number' || Array.isArray(v)) E.h.ans = v;
        if (ver) {
          vuelca(E);
          E.h.printDer(texto(E, v));
          E.ultimo = null;
        } else E.ultimo = v;
      },
    });
    return false;
  }

  for (;;) {
    while (P.t.k === 'sep') {
      if (P.t.v === '◢') {
        l = P.t.l;
        C.push({ k: PAUSA, l });
      }
      P.p++;
    }
    if (P.t.k === 'fin') break;
    const q = pend.length,
      ini = pend.slice(),
      t = P.t;
    if (t.k === 'pal' && t.v === 'IfEnd') cierraPend(Infinity);
    const sigue = sentencia();
    if (!sigue) cola(t);
    const nuevo = pend.find(x => !ini.includes(x)); // salto condicional creado por esta misma sentencia
    if (!(nuevo && nuevo.flecha)) cierraPend(nuevo ? nuevo.i : Infinity);
  }
  if (pila.length) throw ERR('Syn ERROR', pila[pila.length - 1].l); // estructura sin cerrar
  cierraPend(Infinity);
  for (const g of gotos) {
    if (!rotulos.has(g.r)) throw ERR('Go ERROR', g.l);
    C[g.i].d = rotulos.get(g.r);
  }
  return { codigo: C, ranuras, fuente: String(fuente) };
}
function compilarExpr(s) {
  const P = new Analizador(lexico(s)),
    f = P.expr();
  if (P.t.k !== 'fin') throw P.syn();
  return f;
}

// ---------- ejecución ----------
function* ejecutar(prog, host) {
  const E = { h: host, v: host.vars, plots: [], ultimo: null, sucio: false },
    cache = new Map(),
    llamadas = [];
  let C = prog.codigo,
    pc = 0,
    nombre = null,
    R = new Array(prog.ranuras),
    n = 0;
  try {
    for (;;) {
      if (pc >= C.length) {
        // fin del programa o del subprograma
        if (!llamadas.length) break;
        ({ C, pc, nombre, R } = llamadas.pop());
        continue;
      }
      if (++n >= 500) {
        n = 0;
        vuelca(E);
        yield { t: 'tick' };
      }
      const I = C[pc];
      switch (I.k) {
        case EJ:
          I.f(E);
          pc++;
          break;
        case IR:
          pc = I.d;
          break;
        case NO:
          pc = cierto(I.f(E)) ? pc + 1 : I.d;
          break;
        case SI:
          pc = cierto(I.f(E)) ? I.d : pc + 1;
          break;
        case FOR: {
          const a = real(I.a(E)),
            lim = real(I.b(E)),
            h = real(I.h(E));
          if (!h) throw MA();
          E.v[I.v] = a;
          R[I.n] = { lim, h, tol: Math.abs(h) * 1e-9, ent: Number.isInteger(h) && Number.isInteger(a) };
          pc = (h > 0 ? a > lim + R[I.n].tol : a < lim - R[I.n].tol) ? I.d : pc + 1;
          break;
        }
        case NEXT: {
          const r = R[I.n];
          if (!r) throw ERR('Syn ERROR'); // se entró al bucle con Goto, sin pasar por el For
          let x = real(E.v[I.v] || 0) + r.h;
          if (!r.ent) {
            x = +x.toPrecision(14);
            if (Math.abs(x) < r.tol) x = 0;
          }
          E.v[I.v] = ver(x);
          pc = (r.h > 0 ? x <= r.lim + r.tol : x >= r.lim - r.tol) ? I.d : pc + 1;
          break;
        }
        case PAUSA:
          vuelca(E);
          n = 0;
          yield { t: 'pausa' };
          pc++;
          break;
        case ESPERA:
          vuelca(E);
          n = 0;
          yield { t: 'espera' };
          pc++;
          break;
        case INPUT: {
          vuelca(E);
          n = 0;
          const variable = I.d.nombre(E);
          let v, error;
          for (;;) {
            // si lo ingresado no se puede evaluar, se vuelve a pedir, con el campo error
            const s = yield error
              ? { t: 'input', texto: I.texto, variable, error }
              : { t: 'input', texto: I.texto, variable };
            if (s === undefined || s === null || !String(s).trim()) {
              v = undefined;
              break;
            } // vacío: conserva el valor
            try {
              v = compilarExpr(String(s).trim())(E);
              break;
            } catch (e) {
              if (!e.casio) throw e;
              error = e.message;
            }
          }
          if (v !== undefined) I.d.set(E, v);
          E.ultimo = null;
          pc++;
          break;
        }
        case PROG: {
          if (llamadas.length >= MAXPROG) throw ERR('Ne ERROR');
          let p = cache.get(I.nombre);
          if (!p) {
            const f = host.programa(I.nombre);
            if (f === null || f === undefined) throw ERR('Go ERROR');
            try {
              p = compilar(f);
            } catch (e) {
              e.programa = I.nombre;
              throw e;
            }
            cache.set(I.nombre, p);
          }
          llamadas.push({ C, pc: pc + 1, nombre, R });
          C = p.codigo;
          pc = 0;
          nombre = I.nombre;
          R = new Array(p.ranuras);
          break;
        }
        case HOST: {
          // el host puede devolver un iterador: cada valor es una espera en ms, o null para una pausa
          vuelca(E);
          n = 0;
          const r = pideH(host, 'orden').orden(
            I.nombre,
            I.a.map(f => f(E)),
          );
          E.ultimo = null;
          if (r && r.next)
            for (let x = r.next(); !x.done; x = r.next())
              yield x.value === null ? { t: 'pausa' } : { t: 'demora', ms: x.value };
          pc++;
          break;
        }
        case ENLACE: {
          vuelca(E);
          n = 0;
          if (!host.enlace) throw ERR('Com ERROR');
          const nombre = I.d.nombre(E);
          if (I.f) yield { t: 'enlace', envia: true, nombre, valor: I.f(E) };
          else {
            const v = yield { t: 'enlace', envia: false, nombre };
            if (v !== undefined) I.d.set(E, v);
          }
          pc++;
          break;
        }
        case RETURN:
          pc = C.length;
          break;
        case STOP:
          llamadas.length = 0;
          pc = C.length;
          break;
      }
    }
    vuelca(E);
    let u = E.ultimo;
    if (u instanceof Lista || u instanceof Matriz) {
      host.printDer(texto(E, u));
      u = null;
    }
    return { ultimo: u };
  } catch (e) {
    if (e instanceof RangeError && /call stack/i.test(e.message)) e = ERR('Ne ERROR');
    if (e && typeof e === 'object') {
      if (e.linea === undefined || (e.casio && !e.programa && C[pc])) e.linea = C[pc] ? C[pc].l : undefined;
      if (!e.programa) e.programa = nombre;
    }
    throw e;
  }
}

// ---------- programas de ejemplo (originales) ----------
const EJEMPLOS = {
  QUAD: `' RAICES DE AX²+BX+C=0
ClrText
"AX²+BX+C=0"
Lbl 1
"A"?→A
If A=0
Then "A NO PUEDE SER 0"
Goto 1
IfEnd
"B"?→B
"C"?→C
B²-4AC→D
-B÷(2A)→P
√Abs D÷(2Abs A)→Q
If D<0
Then "COMPLEJAS: P±Qi"
"P="
P◢
"Q="
Q◢
Else If D=0
Then "RAIZ DOBLE X="
P◢
Else "X1="
P-Q→X
X◢
"X2="
P+Q→Y
Y◢
IfEnd
IfEnd
"FIN"
`,
  ADIVINA: `' ADIVINAR UN NUMERO DEL 1 AL 100
ClrText
Int (100Ran#)+1→N
0→I
"PENSE UN NUMERO"
"DEL 1 AL 100"
Do
"TU NUMERO"?→X
I+1→I
If X<N
Then "ES MAYOR"
Else X>N⇒"ES MENOR"
IfEnd
LpWhile X≠N
ClrText
Locate 1,2,"ACERTASTE! ERA"
Locate 16,2,N
Locate 1,4,"INTENTOS:"
Locate 11,4,I
I≤7⇒Locate 1,6,"MUY BIEN!"
`,
  SIERPIN: `' TRIANGULO DE SIERPINSKI, JUEGO DEL CAOS
"PUNTOS (EJ. 2000)"?→N
N<1⇒2000→N
ViewWindow 0,1,0,0,1,0
Cls
Ran#→X
Ran#→Y
For 1→I To N
Int (3Ran#)→K
X÷2→X
Y÷2→Y
K=1⇒X+.5→X
If K=2
Then X+.25→X
Y+.5→Y
IfEnd
I>10⇒PlotOn X,Y
Next
`,
  PENDULO: `' PENDULO SIMPLE POR RUNGE-KUTTA 4
' θ''=-(G/L)SIN θ, GRAFICA θ(T)
Rad
"LARGO (M)"?→L
"ANGULO INICIAL (°)"?→A
If L≤0
Then "LARGO INVALIDO"
Stop
IfEnd
9.8÷L→G
Aπ÷180→θ
0→V
4×2π÷√G→M
M÷126→H
Abs θ×1.2+.01→W
ViewWindow 0,M,M÷4,-W,W,W÷2
Cls
Horizontal 0
Plot 0,θ
For 1→I To 126
V→A
-Gsin θ→B
V+HB÷2→C
-Gsin (θ+HA÷2)→D
V+HD÷2→E
-Gsin (θ+HC÷2)→F
V+HF→P
-Gsin (θ+HE)→Q
θ+H(A+2C+2E+P)÷6→θ
V+H(B+2D+2F+Q)÷6→V
Plot IH,θ
Line
Next
Text 1,2,"θ(T)"
`,
};
// ¿Empieza con una orden de dibujo, de tabla o de estadística? RUN las ejecuta como un programa de un renglón
const esOrden = s => {
  try {
    const t = lexico(s)[0];
    return (
      t.k === 'hor' ||
      (t.k === 'pal' &&
        /^(Graph|Plot|PlotO\w+|PlotChg|F?-?Line|Pxl(On|Off|Chg)|Circle|Vertical|Horizontal|Text|Tangent|Normal|Inverse|Swap|\*?Row\+|\*Row|S-Wind\w+|.*Type)$/.test(
          t.v,
        ))
    );
  } catch (e) {
    return false;
  }
};
export const BASIC: any = { compilar, ejecutar, esOrden, EJEMPLOS, DATOS, PALABRAS: [...TIPO.keys()] };
