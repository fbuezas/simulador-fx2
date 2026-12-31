// Modo DIFF EQ: ecuaciones diferenciales de primer orden, lineales de segundo, de orden N y sistemas, por Runge–Kutta de cuarto orden.
// Las incógnitas Y1…Y9 de las teclas y(n) e yn se escriben ʏ1…ʏ9 (así no se confunden con Y×1); acá se agregan sus dibujos.
import { F35, F57, LCD, chico, cls, linea, nuevaLCD, px, rect, tinte, txt } from './lcd';
import { GRAF, ejes, gx, gy, lim, pxX, pxY } from './graficos';
import { ir, redibujar } from './acciones';
import { W } from './resolucion';
import { CAS } from './cas';
import { BASIC } from './basic';
import { barra } from './barra';
import { D, K, entorno, fmt, guardar } from './datos';
import { Ed, pintaEd, trozos } from './editor';
import {
  SUB,
  abrir,
  abrirF,
  conPos,
  evalNum,
  expan,
  intento,
  menu,
  modo,
  opciones,
  pedir,
  ponAviso,
  ponCapa,
  ponModo,
} from './interfaz';
import { L_ANGL, L_CALC, L_HYP, L_LIST, L_NUM, L_PROB, oVARS } from './listas';
import { formulario } from './formularios';
import { PRGM } from './prgm';
import { F_ANG, F_DISP, F_EJES, F_GRAF } from './setup';
import { MENU } from './menu';

F57['ʏ'] = [7, 15, 120, 120, 7];
F35['\uE010'] = [0, 5, 5, 3, 6];
// Tipos: título, funciones que pide y variables que admite cada una (X es -1; las demás, el índice de la incógnita)
const DEX = { X: -1 },
  DEXY = { X: -1, Y: 0 },
  DE_T = [
    {
      r: 'Separ',
      t: 'dy/dx=f(x)g(y)',
      F: [
        ['f(x)', DEX],
        ['g(y)', { Y: 0 }],
      ],
    },
    {
      r: 'Linear',
      t: 'dy/dx+f(x)y=g(x)',
      F: [
        ['f(x)', DEX],
        ['g(x)', DEX],
      ],
    },
    {
      r: 'Bern',
      t: 'dy/dx+f(x)y=g(x)yⁿ',
      F: [
        ['f(x)', DEX],
        ['g(x)', DEX],
        ['n', {}],
      ],
    },
    { r: 'Others', t: 'dy/dx=f(x,y)', F: [['f(x,y)', DEXY]] },
    {
      r: '2nd',
      t: 'y″+f(x)y′+g(x)y=h(x)',
      F: [
        ['f(x)', DEX],
        ['g(x)', DEX],
        ['h(x)', DEX],
      ],
    },
    { r: 'N-th', t: 'Nth Order Equation' },
    { r: 'SYS', t: '1st Order System' },
  ],
  DE_N = 5,
  DE_S = 6;
const deSub = k => SUB[k],
  deDer = k => (k ? (k < 3 ? ['y′', 'y″'][k - 1] : 'y⁽' + '⁰¹²³⁴⁵⁶⁷⁸⁹'[k] + '⁾') : 'y'),
  deOrd = k => k + 1 + (['st', 'nd', 'rd'][k] || 'th');
const deF = q =>
  q.t === DE_N
    ? [
        [
          deDer(q.n),
          Object.fromEntries([
            ['X', -1],
            ['Y', 0],
            ...Array.from({ length: q.n - 1 }, (_, k) => ['ʏ' + (k + 1), k + 1]),
          ]),
        ],
      ]
    : q.t === DE_S
      ? Array.from({ length: q.n }, (_, k) => [
          'y' + deSub(k + 1) + '′',
          Object.fromEntries([['X', -1], ...Array.from({ length: q.n }, (_, j) => ['ʏ' + (j + 1), j])]),
        ])
      : DE_T[q.t].F;
const deI = q => ['x₀', ...Array.from({ length: q.n }, (_, k) => (q.t === DE_S ? 'y' + deSub(k + 1) : deDer(k)) + '₀')],
  deVar = (q, k) => (q.t === DE_S ? 'y' + deSub(k + 1) : k ? 'y(' + k + ')' : 'y');
const dePar = () => ({ min: -5, max: 5, h: 0.1, step: 1, sf: 12 }),
  deOut = () => ({ sel: { 1: true }, L: {} }),
  deLleno = q => q && [...q.F, ...q.I].some(Boolean),
  deCopia = o => JSON.parse(JSON.stringify(o));
// Estado: act (ecuación en pantalla), ult (la anterior), par (PARAM) y gm (memoria de gráficos)
const deSt = () => {
  const d = D.difeq && typeof D.difeq === 'object' ? D.difeq : (D.difeq = {});
  if (!d.par) d.par = dePar();
  if (!(d.gm >= 1 && d.gm <= 20)) d.gm = 20;
  return d;
};
function deNueva(t, n, F?: any, I?: any, out?: any) {
  const d = deSt(),
    q: any = { t, n };
  if (deLleno(d.act)) d.ult = d.act;
  q.F = F || deF(q).map(() => '');
  q.I = I || Array(n + 1).fill('');
  q.out = out || deOut();
  d.act = q;
  guardar();
  DEEC.abrir();
}
// Letras con subíndices, exponentes y primas angostos
function deTxt(s, x, y, m = 1) {
  for (const c of s) {
    const b = SUB.indexOf(c),
      e = '⁰¹²³⁴⁵⁶⁷⁸⁹⁽⁾ⁿ'.indexOf(c);
    if (b >= 0) x = chico(String(b), x, y + 2, m);
    else if (e >= 0) x = chico('0123456789()ₙ'[e], x, y - 1, m);
    else if (c === '′' || c === '″') {
      for (let k = 0; k < (c === '″' ? 2 : 1); k++, x += 3) {
        px(x + 1, y, m);
        px(x + 1, y + 1, m);
        px(x, y + 2, m);
      }
    } else x = txt(c, x, y, m);
  }
  return x;
}

// ---------- fórmulas ----------
// El analizador no conoce ʏk: va como (@+k) y después se cambia en el árbol
function deLee(s, V) {
  if (s.includes('@')) throw CAS.MA('Syn ERROR');
  s = expan(s).replace(/ʏ([1-9])/g, '(@+$1)');
  if (s.includes('ʏ')) throw CAS.MA('Syn ERROR');
  const { e, to } = CAS.parse(s, true),
    E = entorno();
  const r = x => {
    if (Array.isArray(x)) return x.map(r);
    if (!x || typeof x !== 'object') return x;
    if (x.t === '+' && x.a[0].t === 's' && x.a[0].s === '@') return CAS.S('ʏ' + CAS.num(x.a[1]));
    const o = { ...x };
    for (const k of ['a', 'b', 'e', 'l', 'r']) if (o[k] && typeof o[k] === 'object') o[k] = r(o[k]);
    return o;
  };
  if (to || !['n', 'f', 's', '+', '*', '^', 'fn'].includes(e.t)) throw CAS.MA('Syn ERROR');
  const a = r(e);
  for (const w of CAS.syms(a))
    if (!(w in V) && (/^[XYʏ]/.test(w) || (!(w in E) && !['π', 'e', 'i', '∞'].includes(w)))) throw CAS.MA('Var ERROR');
  return a;
}
// Función (x, y[]) a partir del árbol; lo que no tiene versión rápida se evalúa con CAS.tryN
function deComp(e, V, E, an) {
  const u = [...CAS.syms(e)].filter(w => w in V),
    X = CAS.S('X'),
    C = q => deComp(q, V, E, an),
    G = q => CAS.comp(q, E, an);
  if (!u.length) {
    const v = CAS.tryN(e, E, an);
    return () => v;
  }
  if (e.t === 's') {
    const k = V[e.s];
    return k < 0 ? x => x : (x, y) => y[k];
  }
  if (u.length === 1 && u[0] === 'X') {
    const g = G(e);
    return x => g(x);
  }
  if (e.t === '+') {
    const f = e.a.map(C);
    return (x, y) => {
      let s = 0;
      for (const g of f) s += g(x, y);
      return s;
    };
  }
  if (e.t === '*') {
    const f = e.a.map(C);
    return (x, y) => {
      let s = 1;
      for (const g of f) s *= g(x, y);
      return s;
    };
  }
  if (e.t === '^') {
    const fijo = q => ![...CAS.syms(q)].some(w => w in V);
    if (fijo(e.e)) {
      const g = G({ ...e, b: X }),
        b = C(e.b);
      return (x, y) => g(b(x, y));
    }
    const b = C(e.b),
      p = C(e.e);
    if (fijo(e.b)) {
      const g = G({ ...e, e: X });
      return (x, y) => g(p(x, y));
    }
    return (x, y) => Math.pow(b(x, y), p(x, y));
  }
  if (e.t === 'fn' && e.a.length === 1) {
    const a = C(e.a[0]),
      g = G({ ...e, a: [X] });
    return (x, y) => g(a(x, y));
  }
  const Q = { ...E };
  return (x, y) => {
    for (const w of u) Q[w] = V[w] < 0 ? x : y[V[w]];
    return CAS.tryN(e, Q, an);
  };
}
// Sistema de primer orden equivalente: f(x, y, k) deja en k las derivadas
function deSis(q) {
  const E = entorno(),
    an = K(),
    f = deF(q).map(([, V], i) => {
      if (!q.F[i]) {
        DEEC.i = i;
        throw CAS.MA('No Function');
      }
      if (q.t === 2 && i === 2) return evalNum(q.F[2]);
      return deComp(deLee(q.F[i], V), V, E, an);
    }),
    n = q.n,
    [a, b, c] = f;
  if (q.t === 2) {
    const p = CAS.comp({ t: '^', b: CAS.S('X'), e: CAS.F(c) }, E, an);
    return {
      n,
      f: (x, y, k) => {
        k[0] = b(x) * p(y[0]) - a(x) * y[0];
      },
    };
  }
  return {
    n,
    f: [
      (x, y, k) => {
        k[0] = a(x) * b(x, y);
      },
      (x, y, k) => {
        k[0] = b(x) - a(x) * y[0];
      },
      null,
      (x, y, k) => {
        k[0] = a(x, y);
      },
      (x, y, k) => {
        k[0] = y[1];
        k[1] = c(x) - a(x) * y[1] - b(x) * y[0];
      },
      (x, y, k) => {
        for (let i = 1; i < n; i++) k[i - 1] = y[i];
        k[n - 1] = a(x, y);
      },
      (x, y, k) => {
        for (let i = 0; i < n; i++) k[i] = f[i](x, y);
      },
    ][q.t],
  };
}
// Valor inicial: número, {lista}, List n o List n[k]; las listas las resuelve el intérprete de programas
function deVal(s) {
  if (!/[{}[\]]|List |Seq\(|Mat |Augment\(|Cuml |ΔList /.test(s)) return evalNum(s);
  if (/[→◢⇒?:"\n]/.test(s)) throw CAS.MA('Syn ERROR');
  const l = { ...D.listas },
    corre = t => {
      const g = BASIC.ejecutar(BASIC.compilar(t), {
          ...PRGM.host(),
          vars: { ...D.vars },
          listas: l,
          ans: D.ans,
          angulo: K(),
          print() {},
          printDer() {},
          locate() {},
          cls() {},
          getkey: () => 0,
          programa: () => null,
        }),
        t0 = Date.now();
      let r;
      do {
        r = g.next();
        if (Date.now() - t0 > 2000) throw CAS.MA('Time ERROR');
      } while (!r.done);
      return r.value && r.value.ultimo;
    };
  s = expan(s);
  let v = corre(s);
  if (typeof v !== 'number') {
    corre(s + '→List 20');
    v = Array.from(l[20] || []);
  }
  if ((!v.length && typeof v !== 'number') || ![v].flat().every(Number.isFinite)) throw CAS.MA('Arg ERROR');
  return v;
}
// {x0, Y: [vector inicial de cada curva]}. x₀ es uno solo; las listas tienen que tener el mismo largo (hasta 9)
function deIni(q) {
  const v = q.I.map(s => {
      if (!s) throw CAS.MA('Arg ERROR');
      return deVal(s);
    }),
    L = v.filter(Array.isArray),
    n = L.length ? L[0].length : 1;
  if (Array.isArray(v[0]) || n > 9 || L.some(l => l.length !== n)) throw CAS.MA('Arg ERROR');
  return { x0: v[0], Y: Array.from({ length: n }, (_, j) => v.slice(1).map(w => (Array.isArray(w) ? w[j] : w))) };
}

// ---------- Runge–Kutta clásico de cuarto orden, paso fijo ----------
function deRK({ n, f }) {
  const a = new Float64Array(n),
    b = new Float64Array(n),
    c = new Float64Array(n),
    d = new Float64Array(n),
    t = new Float64Array(n);
  return (x, y, h, o) => {
    f(x, y, a);
    for (let i = 0; i < n; i++) t[i] = y[i] + (h / 2) * a[i];
    f(x + h / 2, t, b);
    for (let i = 0; i < n; i++) t[i] = y[i] + (h / 2) * b[i];
    f(x + h / 2, t, c);
    for (let i = 0; i < n; i++) t[i] = y[i] + h * c[i];
    f(x + h, t, d);
    for (let i = 0; i < n; i++) o[i] = y[i] + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i]);
    return o;
  };
}
// Puntos x0+k·h con k de k0 a k1 (los que caen en Xrange)
const deRango = (x0, p) => ({
  k0: Math.ceil((p.min - x0) / p.h - 1e-9),
  k1: Math.floor((p.max - x0) / p.h + 1e-9),
  x: k => +(x0 + k * p.h).toPrecision(14),
});
// Integra cada curva hacia adelante y hacia atrás; entrega el control en cada paso. seg(c, x, y, x', y') avisa cada tramo.
// Corta la curva si desborda o si el paso entero y dos medios pasos no se parecen en nada: ahí hay una singularidad (o h es demasiado grande) y el valor es falso.
function* deInt(S, { x0, Y }, p, seg, R) {
  const { n, f } = S,
    rk = deRK(S),
    { k0, k1, x: xk } = deRango(x0, p),
    m = new Float64Array(n),
    w = new Float64Array(n),
    T = 1e100;
  for (const y0 of Y) {
    const c = { X: [], Y: y0.map(() => []), P: y0.map(() => []), k: 0, y0 },
      B = [];
    for (const s of [1, -1]) {
      const fin = s > 0 ? k1 : -k0;
      if (fin < 0) continue;
      let y = Float64Array.from(y0),
        a = null;
      const sc = y0.map(Math.abs);
      for (let k = 0; ; k++) {
        const x = xk(s * k),
          en = s * k >= k0 && s * k <= k1;
        if (en) {
          const d = new Float64Array(n);
          f(x, y, d);
          const u = { k: s * k, x, y, d };
          if (a) for (let i = 0; i < n; i++) seg(i, a.x, a.y[i], x, y[i]);
          a = u;
          if (s > 0) B.push(u);
          else if (k || k1 < 0) B.unshift(u);
        }
        if (k >= fin) break;
        const o = rk(x, y, s * p.h, new Float64Array(n));
        rk(x + (s * p.h) / 2, rk(x, y, (s * p.h) / 2, m), (s * p.h) / 2, w);
        let mal = false;
        for (let i = 0; i < n; i++) {
          const e = Math.abs(o[i] - w[i]);
          if (!(Math.abs(o[i]) < T && Math.abs(w[i]) < T)) {
            mal = true;
            break;
          }
          sc[i] = Math.max(sc[i], Math.abs(o[i]), Math.abs(w[i]));
          if (e > 0.5 * (Math.abs(o[i] - y[i]) + Math.abs(w[i] - y[i])) && e > 0.2 * sc[i]) mal = true;
        }
        if (mal) {
          R.corte = true;
          break;
        }
        y = o;
        yield;
      }
    }
    if (B.length) {
      c.k = B[0].k;
      for (const u of B) {
        c.X.push(u.x);
        for (let i = 0; i < n; i++) {
          c.Y[i].push(u.y[i]);
          c.P[i].push(u.d[i]);
        }
      }
    }
    R.C.push(c);
  }
}
// Entre puntos calculados: polinomio de Hermite con las derivadas de la ecuación, también de cuarto orden
const deHer = (X, Y, P, h) => {
  const n = X.length;
  return x => {
    const m = 2.5e-4 * Math.max(1, Math.abs(x));
    if (n < 2 || !(x >= X[0] - m && x <= X[n - 1] + m)) return n && x === X[0] ? Y[0] : NaN;
    const i = Math.max(0, Math.min(n - 2, Math.floor((x - X[0]) / h))),
      t = (x - X[i]) / h,
      a = Y[i],
      b = Y[i + 1] - a;
    let p = P[i] * h - b,
      q = b - P[i + 1] * h;
    if (!Number.isFinite(p + q)) p = q = 0;
    return a + t * b + t * (1 - t) * ((1 - t) * p + t * q);
  };
};

// ---------- pantallas ----------
export const DIFEQ = {
  nom: 'DIFF EQ',
  draw() {
    txt('Differential Equation', 1, 1);
    ['1st Order Equation', '2nd Order Lin Eq', 'Nth Order Equation', '1st Order System', 'Recall Last'].forEach(
      (s, i) => txt('F' + (i + 1) + ':' + s, 1, 16 + i * 8),
    );
    barra(['1ST', '!2ND', '!N-TH', '!SYS', '!RCL']);
  },
  setup: () => [
    ...F_GRAF,
    F_ANG(['Deg', 'Rad', 'Gra']),
    ...F_EJES,
    F_DISP,
    {
      n: 'G-Mem',
      v: () => 'G·M' + deSt().gm,
      ops: [
        [
          'G·MEM',
          f =>
            abrirF(
              f,
              Array.from({ length: 20 }, (_, i) => [
                'G·M' + (i + 1),
                () => {
                  deSt().gm = i + 1;
                  guardar();
                },
              ]),
            ),
        ],
      ],
    },
  ],
  salir() {
    DEEC.ed = null;
    DEGRAF.job = null;
  },
  limpiar() {
    this.salir();
    DEEC.i = 0;
    DEOUT.r = DEOUT.c = 0;
    Object.assign(DEGRAF, { L: [], C: [], ini: null, campo: null, fi: null });
    DEGRAF.limpio();
    DEGRAF.buf.fill(0);
  },
  key(c) {
    const orden = t =>
      opciones(
        [
          [
            ['1', () => deNueva(t, 1)],
            ['2', () => deNueva(t, 2)],
            [
              'ₙ',
              () =>
                pedir('n (1-9)?', s => {
                  const n = evalNum(s);
                  if (n % 1 || n < 1 || n > 9) throw CAS.MA('Arg ERROR');
                  deNueva(t, n);
                }),
            ],
          ],
        ].map(L =>
          L.map(([r, f]: any[]) => [
            r,
            () => {
              ponCapa(null);
              f();
            },
          ]),
        ),
      );
    if (c === 'F1')
      abrirF(
        0,
        DE_T.slice(0, 4).map((e, t) => [e.r, () => deNueva(t, 1)]),
      );
    if (c === 'F2') deNueva(4, 2);
    if (c === 'F3') orden(DE_N);
    if (c === 'F4') orden(DE_S);
    if (c === 'EXIT') ir(MENU);
    if (c === 'F5') {
      const d = deSt();
      if (!deLleno(d.act)) {
        if (!deLleno(d.ult)) {
          ponAviso('No Data');
          return;
        }
        d.act = d.ult;
      }
      DEEC.abrir();
    }
  },
};
// Funciones y valores iniciales de la ecuación
export const DEEC = {
  nom: 'DIFF EQ EQUATION',
  i: 0,
  ed: null,
  vuelve: DIFEQ,
  get q() {
    return deSt().act;
  },
  abrir() {
    this.i = 0;
    this.ed = null;
    ponCapa(null);
    ponModo(this);
  },
  ins(s) {
    (this.ed = this.ed || new Ed()).ins(s);
  },
  val(i, s) {
    const q = this.q,
      n = q.F.length;
    if (s === undefined) return i < n ? q.F[i] : q.I[i - n];
    if (i < n) q.F[i] = s;
    else q.I[i - n] = s;
  },
  draw() {
    const q = this.q,
      R = [...deF(q).map(f => f[0]), ...deI(q)],
      p = Math.max(0, Math.min(this.i - 3, R.length - 6));
    deTxt(DE_T[q.t].t, 1, 0);
    if (q.t >= DE_N) txt(String(q.n), 121, 0);
    for (let k = 0; k < 6 && k + p < R.length; k++) {
      const y = 9 + k * 8,
        s = k + p === this.i,
        e = s && this.ed;
      if (s && !e) rect(0, y - 1, W, 8, 1);
      const x = txt('=', deTxt(R[k + p], 1, y, s && !e ? 0 : 1), y, s && !e ? 0 : 1);
      if (e) pintaEd(this.ed, x, y, 1);
      else txt(this.val(k + p), x, y, s ? 0 : 1);
    }
    barra([
      '',
      q.t === DE_N ? '!▷SYS' : '',
      q.t === DE_N ? '\uE010(ₙ)' : q.t === DE_S ? '\uE010ₙ' : '',
      '!DEL·A',
      'SET',
      '!CALC',
    ]);
  },
  fija() {
    if (!this.ed) return true;
    const s = this.ed.s.trim(),
      q = this.q,
      i = this.i,
      n = q.F.length;
    return conPos(this.ed, s, () => {
      if (s) {
        if (i >= n) deVal(s);
        else if (q.t === 2 && i === 2) evalNum(s);
        else deLee(s, deF(q)[i][1]);
      }
      this.val(i, s);
      this.ed = null;
      guardar();
      return true;
    });
  },
  // Orden N → sistema: y pasa a ser y₁, y′ es y₂…
  aSis() {
    const q = this.q,
      n = q.n;
    if (!q.F[0]) {
      this.i = 0;
      ponAviso('No Function');
      return;
    }
    abrir('CONVERT TO SYSTEM?', [
      [
        'Yes',
        () =>
          deNueva(
            DE_S,
            n,
            [
              ...Array.from({ length: n - 1 }, (_, k) => '(ʏ' + (k + 2) + ')'),
              trozos(expan(q.F[0]).replace(/ʏ([1-9])/g, (_, k) => '(ʏ' + (+k + 1) + ')'))
                .map(t => (t === 'Y' ? '(ʏ1)' : t))
                .join(''),
            ],
            q.I.slice(),
            deCopia(q.out),
          ),
      ],
      ['No', () => {}],
    ]);
  },
  param() {
    const p = deSt().par,
      C = [
        [' min', p.min],
        [' max', p.max],
        ['h', p.h],
        ['Step', p.step],
        ['SF', p.sf],
      ];
    formulario(
      'Parameter',
      C,
      ([min, max, h, step, sf]) => {
        if (!(min < max) || !(h > 0) || step % 1 || step < 1 || sf % 1 || sf < 0 || sf > 100) throw CAS.MA('Rng ERROR');
        deSt().par = { min, max, h, step, sf };
      },
      {
        sale: true,
        F1: L =>
          Object.values(dePar()).forEach((v, i) => {
            L[i][1] = v;
          }),
      },
    );
    modo.draw = function () {
      txt('Parameter', 1, 0);
      txt('Xrange', 1, 8);
      C.forEach(([l, v], k) => {
        const y = 16 + k * 8,
          s = k === this.i,
          e = s && this.ed;
        if (s && !e) rect(0, y - 1, W, 8, 1);
        txt(l.padEnd(6) + ':', 1, y, s && !e ? 0 : 1);
        if (e) pintaEd(this.ed, 44, y, 1);
        else txt(fmt(v), 44, y, s ? 0 : 1);
      });
      barra(['!INIT']);
    };
  },
  GT() {
    this.key('F6');
  },
  key(c) {
    const e = this.ed,
      q = this.q,
      n = q.F.length + q.I.length;
    if (e) {
      if (c === 'DEL') return e.del();
      if (c === 'LEFT') return e.mover(-1);
      if (c === 'RIGHT') return e.mover(1);
      if (c === 'EXIT') {
        this.ed = null;
        return;
      }
      if (c === 'AC') return void e.set('');
      if (c === 'INS') {
        e.pisar = !e.pisar;
        return;
      }
    }
    if (c === 'F3' && q.t >= DE_N)
      return abrirF(
        2,
        Array.from({ length: 9 }, (_, k) => 'ʏ' + (k + 1)),
      );
    if (c === 'OPTN')
      return opciones([
        [
          ['LIST', L_LIST],
          ['CALC', L_CALC.slice(0, 4)],
          ['NUM', L_NUM],
          ['HYP', L_HYP],
          ['PROB', L_PROB],
        ],
        [['ANGL', L_ANGL.slice(0, 3)]],
      ]);
    if (c === 'VARS') return oVARS();
    if (!this.fija()) return;
    if (c === 'EXIT') ponModo(this.vuelve);
    if (c === 'UP') this.i = (this.i + n - 1) % n;
    if (c === 'DOWN') this.i = (this.i + 1) % n;
    if (c === 'EXE') this.i = Math.min(n - 1, this.i + 1);
    if (c === 'LEFT' || c === 'RIGHT') {
      this.ed = new Ed(this.val(this.i));
      if (c === 'RIGHT') this.ed.c = 0;
    }
    if (c === 'DEL') {
      this.val(this.i, '');
      guardar();
    }
    if (c === 'F2' && q.t === DE_N) this.aSis();
    if (c === 'F4')
      abrir('DELETE ALL?', [
        [
          'Yes',
          () => {
            q.F.fill('');
            q.I.fill('');
            this.i = 0;
            guardar();
          },
        ],
        ['No', () => {}],
      ]);
    if (c === 'F5')
      abrirF(4, [
        ['Param', () => this.param()],
        ['Output', () => DEOUT.abrir()],
      ]);
    if (c === 'F6') intento(() => DEGRAF.abrir());
  },
};
// OUTPUT: renglones x, y, y(1)…; columnas, los valores iniciales en orden. SEL marca lo que se grafica y cada casilla tiene el número de lista
export const DEOUT = {
  nom: 'DIFF EQ OUTPUT',
  r: 0,
  c: 0,
  vuelve: DEEC,
  get o() {
    return deSt().act.out;
  },
  abrir() {
    this.r = this.c = 0;
    ponModo(this);
  },
  draw() {
    const q = deSt().act,
      { sel, L } = this.o,
      r0 = Math.max(0, Math.min(this.r - 2, q.n - 4)),
      c0 = Math.max(0, Math.min(this.c - 2, 4));
    for (let k = 0; k < 6; k++) for (let j = 1; j < 56; j++) px(24 + k * 20, j);
    rect(24, 8, 101, 1, 1);
    for (let k = 0; k < 5; k++) chico(deOrd(k + c0), 29 + k * 20, 2);
    for (let i = 0; i < 5 && i + r0 <= q.n; i++) {
      const r = i + r0,
        y = 12 + i * 9,
        s = r && sel[r];
      if (s) rect(0, y - 2, 24, 9, 1);
      const x = txt(r ? 'y' : 'x', 1, y - 1, s ? 0 : 1);
      if (r && (q.t === DE_S || r > 1)) chico(q.t === DE_S ? String(r) : '(' + (r - 1) + ')', x, y + 1, s ? 0 : 1);
      for (let k = 0; k < 5; k++) {
        const c = k + c0,
          m = r === this.r && c === this.c,
          t = !r && c ? '-' : String(L[r + ',' + c] || '');
        if (m) rect(27 + k * 20, y - 2, 17, 9, 1);
        chico(t, 43 + k * 20 - t.length * 4, y, m ? 0 : 1);
      }
    }
    barra(['!SEL', '!LIST', '!PARM', '!INIT', '!RCL']);
  },
  key(c) {
    const q = deSt().act,
      o = this.o,
      k = this.r + ',' + this.c;
    if (c === 'UP') this.r = (this.r + q.n) % (q.n + 1);
    if (c === 'DOWN') this.r = (this.r + 1) % (q.n + 1);
    if (c === 'LEFT') this.c = (this.c + 8) % 9;
    if (c === 'RIGHT') this.c = (this.c + 1) % 9;
    if (c === 'EXIT') ponModo(this.vuelve);
    if (c === 'F1' && this.r) o.sel[this.r] = !o.sel[this.r];
    if (c === 'DEL') delete o.L[k];
    if (c === 'F3') DEEC.param();
    if (c === 'F4') q.out = deOut();
    if (c === 'F5') {
      if (q.outU) q.out = deCopia(q.outU);
      else ponAviso('No Data');
    }
    if (c === 'F2' && (this.r || !this.c))
      pedir('List No.(1-20)?', s => {
        const n = evalNum(s);
        if (n % 1 || n < 1 || n > 20) throw CAS.MA('Arg ERROR');
        for (const z in o.L) if (o.L[z] === n) delete o.L[z];
        o.L[k] = n;
        guardar();
      });
    if (/^F|DEL/.test(c)) guardar();
  },
};

// Pantalla de resultado: hereda de GRAF el zoom, los dibujos, G-SLV y PICT; el trazo recorre los puntos calculados
export const DEGRAF = {
  __proto__: GRAF,
  nom: 'DIFF EQ GRAPH',
  buf: nuevaLCD(),
  L: [],
  C: [],
  job: null,
  vuelve: DEEC,
  plano: null,
  pg: 0,
  limpio() {
    GRAF.limpio.call(this);
    this.tz = null;
  },
  firma: () => JSON.stringify([D.vw, D.cfg.draw, D.cfg.axes, D.cfg.grid, D.cfg.label, D.ang]),
  abrir() {
    const d = deSt(),
      q = d.act,
      p = d.par,
      S = deSis(q);
    let ini = null;
    try {
      ini = deIni(q);
    } catch (e) {
      if (q.t > 3 || !p.sf) throw e.casio ? e : CAS.MA('Arg ERROR');
    }
    if (ini) {
      const { k0, k1 } = deRango(ini.x0, p),
        m = Math.max(k1, 0) + Math.max(-k0, 0);
      if (
        !(m <= 2e5) ||
        m * ini.Y.length * (q.n + 1) > 2e6 ||
        (Object.keys(q.out.L).length && (k1 - k0) / p.step > 999)
      )
        throw CAS.MA('Memory ERROR');
    }
    q.outU = deCopia(q.out);
    D.gmem[d.gm] = JSON.stringify({ Y: D.Y, vw: D.vw, vt: D.vt });
    guardar(); // el manual documenta que las funciones quedan en esa memoria
    Object.assign(this, {
      q,
      p: { ...p },
      S,
      ini,
      L: [],
      C: [],
      sel: Array.from({ length: q.n }, (_, i) => !!q.out.sel[i + 1]),
      campo: q.t < 4 && p.sf ? p.sf : 0,
      ang: D.ang,
      orig: { ...D.vw },
      prev: null,
      pg: 0,
    });
    this.job = null;
    ponCapa(null);
    ponModo(this);
    this.limpio();
    this.pinta();
    if (!ini) return;
    const R = { C: [], corte: false },
      J = (this.job = {
        R,
        g: deInt(
          S,
          ini,
          this.p,
          (i, a, b, x, y) => {
            if (this.sel[i]) {
              tinte(i);
              this.tramo(a, b, x, y);
              tinte();
            }
          },
          R,
        ),
      });
    this.sigue(J);
  },
  // Tandas de 25 ms; si se abre otra pantalla encima (V-Window, SET UP) espera, y si se sale del modo se corta
  sigue(J) {
    if (this.job !== J) return;
    if (modo !== this) {
      let b = modo;
      while (b && b !== this) b = b.vuelve;
      if (!b) {
        this.job = null;
        return;
      }
      setTimeout(() => this.sigue(J), 200);
      return;
    }
    let r;
    const t0 = performance.now();
    try {
      this.sobre(() => {
        do r = J.g.next();
        while (!r.done && performance.now() - t0 < 25);
      });
    } catch (e) {
      this.job = null;
      ponModo(this.vuelve);
      intento(() => {
        throw e;
      });
      return redibujar();
    }
    if (r.done) {
      this.job = null;
      this.fin(J.R);
    } else
      setTimeout(() => {
        this.sigue(J);
        if (modo === this) redibujar();
      }, 0);
  },
  fin(R) {
    const { q, p } = this,
      n = R.C.length;
    this.C = R.C;
    this.L = this.sel.flatMap((s, i) =>
      s
        ? R.C.map((c, j) => ({
            n: deVar(q, i),
            ty: 'Y ',
            s: n > 1 ? deOrd(j) : '',
            i,
            X: c.X,
            Y: c.Y[i],
            k: c.k,
            f: deHer(c.X, c.Y[i], c.P[i], p.h),
          })).filter(l => l.X.length)
        : [],
    );
    this.sobre(() => this.aros());
    this.listas();
    if (R.corte) ponAviso('Ma ERROR');
  },
  // Las listas salen de los pasos múltiplos de Step; si alguna curva se cortó, van sólo los x que tienen todas las que se guardan
  listas() {
    const { q, p, C } = this,
      A: any[][] = Object.entries(q.out.L)
        .map(([k, n]) => [...k.split(',').map(Number), n])
        .filter(([r, c]) => r <= q.n && c < C.length);
    if (!A.length) return;
    const U = [...new Set(A.map(a => a[1]))].map(c => C[c]);
    if (U.some(c => !c.X.length)) return;
    const a = Math.max(...U.map(c => c.k)),
      b = Math.min(...U.map(c => c.k + c.X.length - 1)),
      I = [];
    for (let k = a; k <= b; k++) if (k % p.step === 0) I.push(k);
    if (!I.length) return;
    for (const [r, c, n] of A) D.listas[n] = I.map(k => (r ? C[c].Y[r - 1][k - C[c].k] : C[c].X[k - C[c].k]));
    guardar();
  },
  // Con campo de direcciones la curva va gruesa, como en la calculadora
  tramo(a, b, x, y) {
    const i = lim(pxX(a)),
      j = lim(pxY(b)),
      u = lim(pxX(x)),
      v = lim(pxY(y));
    if (Math.max(i, u) < 0 || Math.min(i, u) > 126 || Math.max(j, v) < 0 || Math.min(j, v) > 62) return;
    const g = this.campo ? 2 : 1,
      plot = D.cfg.draw === 'Plot';
    for (let s = 0; s < g; s++)
      for (let t = 0; t < g; t++)
        if (plot) {
          px(Math.round(i) + s, Math.round(j) + t);
          px(Math.round(u) + s, Math.round(v) + t);
        } else linea(i + s, j + t, u + s, v + t);
  },
  aros() {
    const { ini, sel } = this;
    if (ini)
      for (const y of ini.Y)
        y.forEach((v, i) => {
          const a = Math.round(lim(pxX(ini.x0))),
            b = Math.round(lim(pxY(v)));
          if (sel[i] && a >= 0 && a < 127 && b >= 0 && b < 63) {
            rect(a - 1, b - 1, 3, 3, 1);
            px(a, b, 0);
          }
        });
  },
  flechas() {
    // SF columnas; marcas a la misma distancia en las dos direcciones, con la posición y el largo medidos en las pantallas del manual
    const s = W / this.campo,
      r = 0.356 * s,
      v = D.vw,
      sx = 126 / (v.xmax - v.xmin),
      sy = 62 / (v.ymax - v.ymin),
      k = [0];
    for (let b = Math.max(0, s / 2 - 1); b < 63; b += s)
      for (let a = s / 2; a < 127; a += s) {
        const i = Math.round(a),
          j = Math.round(b);
        this.S.f(gx(i), [gy(j)], k);
        if (!Number.isFinite(k[0])) continue;
        const m = Math.hypot(sx, k[0] * sy),
          c = (r * sx) / m,
          d = Number.isFinite(m) ? (r * k[0] * sy) / m : r;
        linea(i - c, j + d, i + c, j - d);
      }
  },
  pinta() {
    // la primera vez se dibuja con todos los pasos; al volver a dibujar, cada Step
    this.fi = this.firma();
    const s = LCD.slice(),
      { step } = this.p;
    cls();
    try {
      ejes();
      if (this.campo) this.flechas();
      for (const l of this.L) {
        tinte(l.i);
        let a = null;
        l.X.forEach((x, i) => {
          if ((l.k + i) % step) return;
          const y = l.Y[i];
          if (a) this.tramo(a[0], a[1], x, y);
          a = [x, y];
        });
      }
      tinte();
      if (!this.job) this.aros();
    } finally {
      this.buf.set(LCD);
      LCD.set(s);
    }
  },
  draw() {
    if (this.fi !== this.firma()) {
      if (this.job || this.ang !== D.ang) {
        intento(() => this.abrir());
        if (this.fi !== this.firma()) {
          this.job = null;
          ponModo(this.vuelve);
          return modo.draw();
        }
      } else {
        this.limpio();
        this.pinta();
      }
    }
    GRAF.draw.call(this);
    if (this.job) barra([]);
    else if (!(this.pts || this.mar || this.pun || this.msg)) barra(['!TRACE', 'ZOOM', 'SKTCH', 'G-SLV', '', 'PICT']);
  },
  marca() {
    const l = this.L[this.tz.k];
    this.pts = { t: '', L: [[l.X[this.tz.i], l.Y[this.tz.i]]], i: 0, y: l };
  },
  cerca(l, x) {
    return Math.max(0, Math.min(l.X.length - 1, Math.round((x - l.X[0]) / this.p.h)));
  },
  GT() {
    this.job = null;
    ponModo(this.vuelve);
  },
  traza(dx, dy) {
    // un punto calculado por vez, o los que entran en un punto de pantalla si h es menor
    const t = this.tz,
      v = D.vw,
      n = this.L.length;
    if (dy) {
      const x = this.L[t.k].X[t.i];
      t.k = (t.k + n + dy) % n;
      t.i = this.cerca(this.L[t.k], x);
    }
    const l = this.L[t.k];
    t.i = Math.max(0, Math.min(l.X.length - 1, t.i + dx * Math.max(1, Math.round((v.xmax - v.xmin) / 126 / this.p.h))));
    const i = pxX(l.X[t.i]);
    if (dx && (i < -0.5 || i > 126.5)) {
      const s = (v.xmax - v.xmin) * ((i - (i < 0 ? 32 : 94)) / 126);
      v.xmin += s;
      v.xmax += s;
      this.pinta();
    }
    this.marca();
  },
  key(c) {
    const dx = { LEFT: -1, RIGHT: 1 }[c] || 0,
      dy = { UP: -1, DOWN: 1 }[c] || 0;
    if (this.job) {
      if (c === 'AC' || c === 'EXIT') {
        this.job = null;
        ponModo(this.vuelve);
        if (c === 'AC') ponAviso('Break');
      }
      return;
    }
    if (c === 'F1') {
      const era = this.tz;
      this.limpio();
      if (era) return;
      if (!this.L.length) {
        ponAviso('Not Found');
        return;
      }
      this.tz = { k: 0, i: this.cerca(this.L[0], gx(63)) };
      return this.marca();
    }
    if (c === 'F4') {
      if (this.L.length) this.mSolv();
      else ponAviso('Not Found');
      return;
    }
    if (c === 'F5') return;
    if (c === 'F6') {
      this.limpio();
      this.pg = 1;
      GRAF.key.call(this, 'F1');
      this.pg = 0;
      menu.f = 5;
      return;
    }
    if (this.tz && (dx || dy)) return this.traza(dx, dy);
    if (this.tz && c === 'EXE') return;
    GRAF.key.call(this, c);
  },
};
