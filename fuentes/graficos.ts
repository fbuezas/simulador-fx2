// Modo GRPH·TBL: lista de funciones, ventana, gráfico y tabla.
import type { Fn, Modo } from './tipos';
import { LCD, chico, cls, coN, cruz7, enImagen, invierte, linea, nuevaLCD, ponG, px, rect, tablaC, txt } from './lcd';
import { avisar } from './acciones';
import { H, W } from './resolucion';
import { CAS } from './cas';
import { barra } from './barra';
import { D, K, corto, entorno, fmt, guardar } from './datos';
import { Ed, pintaEd, trozos } from './editor';
import {
  abrir,
  abrirF,
  conPos,
  evalNum,
  expan,
  intento,
  modo,
  opciones,
  pedir,
  ponAviso,
  ponCapa,
  ponModo,
} from './interfaz';
import { L_ANGL, L_CALC, L_HYP, L_NUM, L_PROB, oVARS } from './listas';
import { formulario } from './formularios';

export const gx = i => D.vw.xmin + (i * (D.vw.xmax - D.vw.xmin)) / 126,
  gy = j => D.vw.ymax - (j * (D.vw.ymax - D.vw.ymin)) / 62,
  pxX = x => ((x - D.vw.xmin) / (D.vw.xmax - D.vw.xmin)) * 126,
  pxY = y => ((D.vw.ymax - y) / (D.vw.ymax - D.vw.ymin)) * 62;
export const lim = v => Math.max(-500, Math.min(500, v));
export let ejes = function () {
  const v = D.vw,
    x0 = Math.round(pxX(0)),
    y0 = Math.round(pxY(0)),
    C = D.cfg,
    hx = x0 >= 0 && x0 < 127,
    hy = y0 >= 0 && y0 < 63;
  const marcas = (a, b, s, f) => {
    if (s > 0 && (b - a) / s < 64) for (let k = Math.ceil(a / s); k <= b / s; k++) f(k * s);
  };
  if (C.axes === 'On') {
    if (hy) for (let i = 0; i < 127; i++) px(i, y0);
    if (hx) for (let j = 0; j < 63; j++) px(x0, j);
    marcas(v.xmin, v.xmax, v.xscl, x => {
      const i = Math.round(pxX(x));
      if (hy) {
        px(i, y0 - 1);
        px(i, y0 + 1);
      }
    });
    marcas(v.ymin, v.ymax, v.yscl, y => {
      const j = Math.round(pxY(y));
      if (hx) {
        px(x0 - 1, j);
        px(x0 + 1, j);
      }
    });
  }
  if (C.grid === 'On')
    marcas(v.xmin, v.xmax, v.xscl, x =>
      marcas(v.ymin, v.ymax, v.yscl, y => px(Math.round(pxX(x)), Math.round(pxY(y)))),
    );
  if (C.label === 'On') {
    if (hy) chico('X', 123, Math.max(0, y0 - 7));
    if (hx) chico('Y', Math.min(122, x0 + 3), 0);
    if (hx && hy) chico('O', Math.max(0, x0 - 5), Math.min(57, y0 + 3));
  }
};
export let curva = function (f) {
  const plot = D.cfg.draw === 'Plot';
  let a = null;
  const top = 0,
    bot = 62;
  for (let i = 0; i < 127; i++) {
    const y = f(gx(i));
    let p = null;
    if (Number.isFinite(y)) {
      p = lim(pxY(y));
      if (a !== null && !plot) {
        const salto = (a < top && p > bot) || (a > bot && p < top);
        if (!salto) linea(i - 1, a, i, p);
      } else px(i, Math.round(p));
    }
    a = p;
  }
};
const enVar = (s, v) => {
  const e = CAS.parse(expan(s), true).e,
    E = entorno(),
    k = K();
  return t => {
    E[v] = t;
    try {
      return CAS.evr(e, E, k);
    } catch (z) {
      return NaN;
    }
  };
};
export const compila = s => CAS.comp(CAS.parse(expan(s), true).e, entorno(), K());
// Cada función activa: {i, ty, f} para Y; {fx, fy} para polares y paramétricas; {c} para X=c
export function activas(): Fn[] {
  return D.Y.map((y, i) => ({ ...y, ty: y.ty || 'Y=', i }))
    .filter(y => y.s && y.on)
    .map(y => {
      if (y.ty[0] === 'Y') return { ...y, n: 'Y' + (y.i + 1), f: compila(y.s) };
      if (y.ty === 'X=') return { ...y, n: 'X' + (y.i + 1), c: evalNum(y.s) };
      if (y.ty === 'r=') {
        const r = enVar(y.s, 'θ'),
          k = K();
        return { ...y, n: 'r' + (y.i + 1), fx: t => r(t) * Math.cos(t * k), fy: t => r(t) * Math.sin(t * k), r };
      }
      if (!y.s2) throw CAS.MA('Falta Yt' + (y.i + 1));
      return { ...y, n: 'Xt' + (y.i + 1), fx: enVar(y.s, 'T'), fy: enVar(y.s2, 'T') };
    });
}
export const nT = () => {
  const n = Math.floor((D.vt.max - D.vt.min) / D.vt.ptch + 1e-6);
  if (!(n >= 0 && n < 5000)) throw CAS.MA('Rng ERROR');
  return n;
};
export let dibujaFn = function (y) {
  if (y.f) return curva(y.f);
  if (y.c !== undefined) {
    const i = Math.round(pxX(y.c));
    for (let j = 0; j < 63; j++) px(i, j);
    return;
  }
  let a = null;
  for (let k = 0; k <= nT(); k++) {
    const t = D.vt.min + k * D.vt.ptch,
      x = y.fx(t),
      z = y.fy(t);
    if (!Number.isFinite(x + z)) {
      a = null;
      continue;
    }
    const p = [lim(pxX(x)), lim(pxY(z))];
    if (a && D.cfg.draw !== 'Plot') linea(a[0], a[1], p[0], p[1]);
    else px(Math.round(p[0]), Math.round(p[1]));
    a = p;
  }
};
export let sombra = function (L) {
  // zona que cumple todas las desigualdades
  const Q = L.filter(y => /^Y[<>≤≥]/.test(y.ty));
  if (!Q.length) return;
  for (let i = 0; i < 127; i++) {
    const V = Q.map(q => [q.f(gx(i)), q.ty[1]]);
    if (V.some(v => !Number.isFinite(v[0]))) continue;
    for (let j = i % 2; j < 63; j += 2)
      if (V.every(([v, o]) => (o === '>' || o === '≥' ? gy(j) > v : gy(j) < v))) px(i, j);
  }
};
// Trazos que comparten SKTCH, G-SLV y los programas: tangente o normal en x, inversa y zona bajo la curva
export let trazaRecta = function (f, x, norm) {
  const h = 1e-5 * Math.max(1, Math.abs(x)),
    m = (f(x + h) - f(x - h)) / (2 * h),
    y0 = f(x);
  if (norm && Math.abs(m) < 1e-9) {
    const i = Math.round(pxX(x));
    for (let j = 0; j < 63; j++) px(i, j);
  } else {
    const k = norm ? -1 / m : m;
    curva(t => y0 + k * (t - x));
  }
};
export let trazaInversa = function (f) {
  let a = null;
  for (let k = 0; k <= 500; k++) {
    const t = D.vw.ymin + ((D.vw.ymax - D.vw.ymin) * k) / 500,
      x = f(t);
    if (!Number.isFinite(x)) {
      a = null;
      continue;
    }
    const p = [lim(pxX(x)), pxY(t)];
    if (a && Math.abs(a[0] - p[0]) < 200) linea(a[0], a[1], p[0], p[1]);
    a = p;
  }
};
export let trazaArea = function (f, a, b) {
  const i0 = Math.ceil(Math.max(0, pxX(Math.min(a, b)))),
    i1 = Math.floor(Math.min(126, pxX(Math.max(a, b)))),
    y0 = lim(pxY(0));
  for (let i = i0; i <= i1; i++) {
    const yy = f(gx(i));
    if (Number.isFinite(yy))
      for (let j = Math.round(Math.min(y0, lim(pxY(yy)))); j <= Math.max(y0, lim(pxY(yy))); j++)
        if ((i + j) % 2) px(i, j);
  }
};
// Memorias de imagen y de gráficos (también las usan los programas)
export let pictSto = (k, buf) => {
  let h = '';
  for (let i = 0; i < W * H; i += 4) h += (buf[i] * 8 + buf[i + 1] * 4 + buf[i + 2] * 2 + buf[i + 3]).toString(16);
  D.pict[k] = h;
  guardar();
};
export let pictPone = k => {
  if (!D.pict[k]) throw CAS.MA('No Data');
  [...D.pict[k]].forEach((q, i) => {
    const b = parseInt(q, 16);
    for (let z = 0; z < 4; z++) if ((b >> (3 - z)) & 1) px((i * 4 + z) % W, (i * 4 + z) >> 7);
  });
};
export const gmemSto = i => {
    D.gmem[i] = JSON.stringify({ Y: D.Y, vw: D.vw, vt: D.vt });
    guardar();
  },
  gmemRcl = i => {
    if (!D.gmem[i]) throw CAS.MA('No Data');
    const m = JSON.parse(D.gmem[i]);
    D.Y = m.Y;
    Object.assign(D.vw, m.vw);
    D.vt = m.vt;
    guardar();
  };
const TIPOS = [
  ['Y=', 'Y='],
  ['r=', 'r='],
  ['Param', 'P'],
  ['X=c', 'X='],
  [
    'INEQUA',
    [
      ['Y>', 'Y>'],
      ['Y<', 'Y<'],
      ['Y≥', 'Y≥'],
      ['Y≤', 'Y≤'],
    ],
  ],
];
const menuTipos = f => TIPOS.map(([r, t]) => [r, Array.isArray(t) ? t.map(([a, b]) => [a, () => f(b)]) : () => f(t)]);
export const GRPH: Modo = {
  nom: 'GRPH·TBL',
  tit: 'Graph Func  ',
  i: 0,
  ed: null,
  pg: 0,
  get filas() {
    return D.Y.flatMap((y, q) =>
      (y.s || y.s2 ? y.ty : D.tipo) === 'P'
        ? [
            { q, k: 's', r: 'Xt' },
            { q, k: 's2', r: 'Yt' },
          ]
        : [{ q, k: 's', r: (y.s ? y.ty || 'Y=' : D.tipo)[0] }],
    );
  },
  ty(q) {
    const y = D.Y[q];
    return y.s || y.s2 ? y.ty || 'Y=' : D.tipo;
  },
  ins(s) {
    this.ed = this.ed || new Ed();
    if (s === 'X') {
      const t = this.ty(this.filas[this.i].q);
      s = t === 'r=' ? 'θ' : t === 'P' ? 'T' : 'X';
    }
    this.ed.ins(s);
  },
  draw() {
    const F = this.filas;
    this.i = Math.min(this.i, F.length - 1);
    txt(this.tit + ':' + ({ P: 'Param', 'X=': 'X=c' }[D.tipo] || D.tipo), 1, 0);
    const p = (this.p = Math.max(this.i - 5, Math.min(this.p || 0, this.i, F.length - 6)));
    for (let k = 0; k < 6; k++) {
      const { q, k: c, r } = F[k + p],
        y = 8 + k * 8,
        Y = D.Y[q],
        s = k + p === this.i,
        op = this.ty(q),
        n = r + (q + 1),
        t = Y[c] || '',
        x = 1 + n.length * 6,
        g = t ? (r.length > 1 || op === 'P' ? '=' : op[1]) : ':',
        m = Math.floor((W - x - 6) / 6);
      txt(n + g, 1, y);
      if (s && this.ed) {
        pintaEd(this.ed, x + 6, y, 1, this.ed.lineas(m).cu[0]);
        continue;
      }
      if (t && Y.s && Y.on) {
        rect(x, y, 5, 7, 1);
        txt(g, x, y, 0);
      }
      txt(t.replaceAll('e^', 'e').slice(0, m), x + 6, y);
      if (s) invierte(y);
    }
    barra(this.pg ? ['', '!RANG', '', '!G·PLT', '!TABL', '!▷'] : ['!SEL', '!DEL', 'TYPE', 'GMEM', '!DRAW', '!▷']);
  },
  fija() {
    if (!this.ed) return true;
    const f = this.filas[this.i];
    return conPos(this.ed, this.ed.s, () => {
      const s = this.ed.s.trim(),
        y = D.Y[f.q],
        ty = this.ty(f.q);
      if (s) CAS.parse(expan(s), true);
      y.ty = ty;
      y[f.k] = s;
      y.on = true;
      if (!y.s && !y.s2) D.Y[f.q] = { s: '', on: true };
      this.ed = null;
      guardar();
      return true;
    });
  },
  rango() {
    const t = D.tab;
    formulario(
      'Table Range',
      [
        [' Start', t.ini],
        [' End', t.fin],
        [' pitch', t.paso],
      ],
      ([a, b, p]) => {
        if (!p || (b - a) / p < 0 || (b - a) / p > 500) throw CAS.MA('Rng ERROR');
        D.tab = { ini: a, fin: b, paso: p };
      },
      { sale: true, cab: ['Table Range', 'X', ''], barra: ['', '', '', '', '', ''] },
    );
  },
  key(c) {
    if (this.ed) {
      const e = this.ed;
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
    if (c === 'OPTN')
      return opciones([
        [
          ['CALC', L_CALC.slice(0, 4)],
          ['NUM', L_NUM],
          ['HYP', L_HYP],
          ['PROB', L_PROB],
          ['ANGL', L_ANGL.slice(0, 3)],
        ],
      ]);
    if (c === 'VARS') return oVARS();
    const editando = !!this.ed;
    if (!this.fija()) return;
    const F = this.filas,
      n = F.length,
      { q, k } = F[this.i],
      Y = D.Y[q];
    if (c === 'UP') this.i = (this.i + n - 1) % n;
    if (c === 'DOWN' || (c === 'EXE' && editando)) this.i = (this.i + 1) % n;
    else if (c === 'EXE') return void intento(() => GRAF.abrir());
    if (c === 'RIGHT') this.ed = Object.assign(new Ed(Y[k] || ''), { c: 0 });
    if (c === 'LEFT') this.ed = new Ed(Y[k] || '');
    if (c === 'DEL') {
      D.Y[q] = { s: '', on: true };
      guardar();
    }
    if (c === 'EXIT' && this.origen) {
      const o = this.origen;
      this.origen = null;
      ponModo(o);
    }
    if (c === 'F6') this.pg ^= 1;
    if (!/^F\d/.test(c) || c === 'F6') return;
    if (this.pg) {
      if (c === 'F2') this.rango();
      if (c === 'F4')
        intento(() => {
          TABLA.abrir();
          TABLA.grafica(false);
        });
      if (c === 'F5') intento(() => TABLA.abrir());
      return;
    }
    if (c === 'F1') {
      Y.on = !Y.on;
      guardar();
    }
    if (c === 'F2' && (Y.s || Y.s2))
      abrir('DELETE Y' + (q + 1) + '?', [
        [
          'Si',
          () => {
            D.Y[q] = { s: '', on: true };
            guardar();
          },
        ],
        ['No', () => {}],
      ]);
    if (c === 'F3')
      abrirF(2, [
        ...menuTipos(t => {
          D.tipo = t;
          if (Y.s && Y.ty && Y.ty !== t && !(Y.ty[0] === 'Y' && t[0] === 'Y')) {
            const v = this.filas.findIndex(f => !D.Y[f.q].s);
            if (v >= 0) this.i = v;
          }
          guardar();
        }),
        [
          'CONV',
          menuTipos(t => {
            const v = { 'r=': 'θ', P: 'T' },
              a = v[Y.ty] || 'X',
              b = v[t] || 'X';
            if (!Y.s) return;
            for (const z of ['s', 's2'])
              if (Y[z])
                Y[z] = trozos(Y[z])
                  .map(w => (w === a ? b : w))
                  .join('');
            Y.ty = t;
            guardar();
          }),
        ],
      ]);
    if (c === 'F4') {
      const g = f =>
        Array.from({ length: 20 }, (_, i) => ['G·M' + (i + 1) + (D.gmem[i + 1] ? ' *' : ''), () => f(i + 1)]);
      abrirF(3, [
        [
          'Store',
          g(i => {
            gmemSto(i);
            avisar('G·M' + i);
          }),
        ],
        ['Recall', g(i => intento(() => gmemRcl(i)))],
      ]);
    }
    if (c === 'F5') intento(() => GRAF.abrir());
  },
};
const vwBase = () => {
  const w = D.ang === 'Rad' ? Math.PI : D.ang === 'Deg' ? 180 : 200;
  return {
    INIT: [-6.3, 6.3, 1, -3.1, 3.1, 1],
    TRIG: [-3 * w, 3 * w, w / 2, -1.6, 1.6, 0.5],
    STD: [-10, 10, 1, -10, 10, 1],
    ang: [0, 2 * w, w / 50],
  };
};
export const VK = ['xmin', 'xmax', 'xscl', 'ymin', 'ymax', 'yscl'];
export function vwin() {
  const v = D.vw,
    B = vwBase(),
    pos = [0, 1, 2, 4, 5, 6],
    red = x => +x.toPrecision(10),
    dot = C => {
      C[3][1] = red((C[1][1] - C[0][1]) / 126);
    },
    pon = L => C => {
      L.forEach((x, i) => (C[pos[i]][1] = red(x)));
      dot(C);
      B.ang.forEach((x, i) => (C[7 + i][1] = red(x)));
    };
  const leer = C => ({ vw: pos.map(p => C[p][1]), vt: [C[7][1], C[8][1], C[9][1]] });
  const campos = [
    ['Xmin  ', v.xmin],
    [' max', v.xmax],
    [' scale', v.xscl],
    [' dot', 0],
    ['Ymin', v.ymin],
    [' max', v.ymax],
    [' scale', v.yscl],
    ['Tθmin', D.vt.min],
    ['  max', D.vt.max],
    ['  ptch', D.vt.ptch],
  ];
  dot(campos);
  formulario(
    'View Window',
    campos,
    () => {
      const { vw: L, vt } = leer(campos);
      if (L[0] >= L[1] || L[3] >= L[4] || !vt[2]) throw CAS.MA('Rng ERROR');
      VK.forEach((n, i) => (v[n] = L[i]));
      D.vt = { min: vt[0], max: vt[1], ptch: vt[2] };
      if (modo === GRAF) GRAF.pinta();
    },
    {
      sale: true,
      barra: ['!INIT', '!TRIG', '!STD', 'STO', 'RCL', ''],
      F1: pon(B.INIT),
      F2: pon(B.TRIG),
      F3: pon(B.STD),
      alFijar: (C, i) => {
        if (i === 3) C[1][1] = red(C[0][1] + 126 * C[3][1]);
        else if (i < 2) dot(C);
      },
      F4: C =>
        abrirF(
          3,
          [1, 2, 3, 4, 5, 6].map(n => [
            'V·W' + n,
            () => {
              D.vwm[n] = leer(C);
              guardar();
              avisar('V·W' + n);
            },
          ]),
        ),
      F5: C =>
        abrirF(
          4,
          [1, 2, 3, 4, 5, 6].map(n => [
            'V·W' + n,
            () => {
              const m = D.vwm[n];
              if (!m) {
                ponAviso('No Data');
                return;
              }
              m.vw.forEach((x, i) => (C[pos[i]][1] = x));
              m.vt.forEach((x, i) => (C[7 + i][1] = x));
              dot(C);
            },
          ]),
        ),
    },
  );
}

export const GRAF: Modo = {
  nom: 'GRAFICO',
  buf: nuevaLCD(),
  limpio() {
    this.tr = this.pts = this.msg = this.mar = this.pun = null;
  },
  abrir(plano?: any) {
    this.plano = plano || null;
    this.con = null; // si viene de TABLA: unidos (true) o sueltos (false)
    this.L = plano ? [] : activas();
    if (!plano && !this.L.length) throw CAS.MA('No Function');
    this.vuelve = GRPH;
    ponModo(this);
    ponCapa(null);
    this.limpio();
    this.pg = 0;
    this.orig = { ...D.vw };
    this.prev = null;
    this.pinta();
  },
  pinta() {
    const s = LCD.slice();
    cls();
    try {
      ejes();
      if (this.plano) this.plano();
      else {
        this.L = activas();
        this.L.forEach(dibujaFn);
        sombra(this.L);
      }
    } finally {
      this.buf.set(LCD);
      LCD.set(s);
    }
  },
  sobre(f) {
    enImagen(this.buf, f);
  }, // dibuja encima (SKTCH)
  ins(s) {
    if (this.pun && this.pun.texto) {
      this.sobre(() => {
        this.pun.i = chico(s, this.pun.i, this.pun.j);
      });
      return;
    }
    if (this.mar && /^[\d.\-πe(√]/.test(s)) {
      const m = this.mar;
      pedir(
        m.t,
        v => {
          m.x = evalNum(v);
          m.fin(m.x);
        },
        s,
      );
      return;
    }
    if (this.tr && /^[\d.\-π(√]/.test(s) && this.L[this.tr.k].f)
      pedir(
        'X',
        v => {
          const x = evalNum(v),
            y = this.L[this.tr.k];
          this.puntos('', [[x, y.f(x)]], y);
        },
        s,
      );
  },
  draw() {
    ponG(this.buf);
    const co = D.cfg.coord === 'On',
      der = (f, x) => {
        const h = 1e-4 * Math.max(1, Math.abs(x));
        return (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h);
      };
    const cruz = (x, y) => cruz7(lim(pxX(x)), lim(pxY(y))),
      abajo = (a, b) => {
        rect(0, 57, W, 7, 0);
        chico(a, 0, 58);
        chico(b, 64, 58);
      };
    const pie = (x, y, y0, t?: any, P?: any) => {
      if (co) {
        const o = y0 && 'YX'.includes(y0.ty[0]) && /^[YX][<>≤≥]$/.test(y0.ty) ? y0.ty[1] : '=';
        if (P && P.r !== undefined) abajo('R=' + coN(P.r, 11), 'θ=' + coN(P.t, 11));
        else {
          if (P) {
            rect(0, 49, W, 7, 0);
            chico('T=' + coN(P.t, 11), 0, 50);
          }
          abajo('X=' + coN(x, P ? 11 : 10), 'Y' + o + coN(y, P ? 11 : 10));
        }
        if (D.cfg.deriv === 'On' && y0 && y0.f) {
          rect(64, 49, 64, 7, 0);
          chico('\uE030Y/\uE030X=' + coN(der(y0.f, x), 4), 64, 50);
        }
      }
      if (y0) {
        const s = (y0.n + (y0.ty === 'P' ? '=' : y0.ty[1]) + y0.s).slice(0, 21);
        rect(0, 0, s.length * 6 + 1, 8, 0);
        txt(s, 1, 0);
      }
      if (t) {
        rect(W - t.length * 4 - 2, 49, t.length * 4 + 2, 7, 0);
        chico(t, W - t.length * 4, 50);
      }
    };
    if (this.tr) {
      const y = this.L[this.tr.k];
      if (y.f) {
        const x = gx(this.tr.i),
          v = y.f(x);
        if (Number.isFinite(v)) cruz(x, v);
        pie(x, v, y);
      } else {
        const t = D.vt.min + this.tr.p * D.vt.ptch,
          x = y.fx(t),
          v = y.fy(t);
        if (Number.isFinite(x + v)) cruz(x, v);
        pie(x, v, y, '', y.r ? { t, r: y.r(t) } : { t });
      }
    } else if (this.mar) {
      const m = this.mar,
        v = m.y.f(m.x);
      if (Number.isFinite(v)) cruz(m.x, v);
      if (m.a !== undefined) {
        const i = Math.round(pxX(m.a));
        for (let j = 0; j < 63; j += 2) px(i + 1, j + 1);
      }
      pie(m.x, v, m.y, m.t);
    } else if (this.pts) {
      const p = this.pts.L[this.pts.i];
      cruz(p[0], p[1]);
      pie(p[0], p[1], this.pts.y, this.pts.t);
    } else if (this.pun) {
      const p = this.pun;
      if (p.ver) p.ver(p.i, p.j);
      cruz7(p.i, p.j);
      if (co && !p.texto) abajo('X=' + coN(gx(p.i)), 'Y=' + coN(gy(p.j)));
    } else if (this.msg) {
      rect(0, 49, W, 15, 0);
      this.msg.forEach(([s, x, y]) => chico(s, x, y));
    } else
      barra(
        this.plano
          ? ['', 'ZOOM', 'SKTCH', '', '!TABL', '']
          : this.pg
            ? ['PICT', '', '', '', '', '!▷']
            : ['!TRACE', 'ZOOM', 'SKTCH', 'G-SLV', '!TABL', '!▷'],
      );
  },
  ventana(o) {
    this.prev = { ...D.vw };
    Object.assign(D.vw, o);
    this.limpio();
    this.pinta();
    guardar();
  },
  zoom(fx, fy, cx, cy) {
    const v = D.vw,
      a = ((v.xmax - v.xmin) / 2) * fx,
      b = ((v.ymax - v.ymin) / 2) * fy;
    this.ventana({ xmin: cx - a, xmax: cx + a, ymin: cy - b, ymax: cy + b });
  },
  // puntero libre: flechas para moverlo y EXE para marcar
  puntero(cb, ver, i = 63, j = 31, mas) {
    this.limpio();
    this.pun = { i, j, cb, ver, ...mas };
  },
  dos(ver, cb) {
    this.puntero((i, j) =>
      this.puntero(
        (a, b) => cb(i, j, a, b),
        (a, b) => ver(i, j, a, b),
        i,
        j,
      ),
    );
  },
  puntos(t, L, y) {
    if (!L.length) {
      ponAviso('Not Found');
      return;
    }
    this.limpio();
    this.pts = { t, L, i: 0, y };
  },
  ceros(f) {
    const o = [],
      n = 1260,
      h = (D.vw.xmax - D.vw.xmin) / n;
    let p = f(D.vw.xmin);
    for (let i = 1; i <= n; i++) {
      let a = D.vw.xmin + (i - 1) * h,
        b = a + h;
      const q = f(b);
      if (p === 0) o.push(a);
      else if (p * q < 0) {
        let s = p;
        const A = Math.abs(p) + Math.abs(q);
        for (let k = 0; k < 70; k++) {
          const m = (a + b) / 2,
            v = f(m);
          if (v === 0) {
            a = b = m;
            break;
          }
          if (v * s <= 0) b = m;
          else {
            a = m;
            s = v;
          }
        }
        if (Math.abs(f(a)) < 1e-3 * A + 1e-9) {
          const z = Math.round(a * 1e9) / 1e9;
          o.push(Math.abs(f(z)) <= Math.abs(f(a)) + 1e-13 ? z : a);
        }
      }
      p = q;
    }
    return o;
  },
  cual(cb) {
    const Q = this.L.filter(y => y.f);
    if (!Q.length) {
      ponAviso('Solo para Y=');
      return;
    }
    if (Q.length === 1) return cb(Q[0]);
    abrir(
      'FUNCION',
      Q.map(y => [(y.n + y.ty[1] + y.s).slice(0, 16), () => cb(y)]),
    );
  },
  ext(y, s) {
    const o = [],
      n = 630,
      h = (D.vw.xmax - D.vw.xmin) / n;
    for (let i = 1; i < n; i++) {
      const x = D.vw.xmin + i * h,
        a = s * y.f(x - h),
        b = s * y.f(x),
        c = s * y.f(x + h);
      if (b >= a && b > c) {
        let l = x - h,
          r = x + h;
        for (let k = 0; k < 90; k++) {
          const m = l + (r - l) * 0.382,
            q = l + (r - l) * 0.618;
          if (s * y.f(m) < s * y.f(q)) l = m;
          else r = q;
        }
        const m = (l + r) / 2,
          z = Math.round(m * 1e7) / 1e7,
          xx = Math.abs(y.f(z) - y.f(m)) < 1e-12 ? z : m;
        o.push([xx, y.f(xx)]);
      }
    }
    return o;
  },
  marcar(y, t, fin, a) {
    this.limpio();
    this.mar = { y, t, a, x: a === undefined ? gx(63) : a, fin };
  },
  integral(y) {
    this.marcar(y, 'LOWER', a =>
      this.marcar(
        y,
        'UPPER',
        b =>
          intento(() => {
            const q = CAS.quad(y.f, a, b);
            if (!Number.isFinite(q)) throw CAS.MA();
            this.sobre(() => trazaArea(y.f, a, b));
            this.limpio();
            this.msg = [
              ['LOWER=' + coN(a), 0, 50],
              ['UPPER=' + coN(b), 64, 50],
              ['\uE031\uE030\uE032=' + coN(q), 0, 58],
            ];
            D.ans = q;
            guardar();
          }),
        a,
      ),
    );
  },
  mZoom() {
    const v = D.vw,
      F = D.fact,
      med = f => this.puntero((i, j) => f(gx(i), gy(j)));
    abrirF(1, [
      [
        'Box',
        () =>
          this.dos(
            (i, j, a, b) => {
              linea(i, j, a, j);
              linea(i, b, a, b);
              linea(i, j, i, b);
              linea(a, j, a, b);
            },
            (i, j, a, b) => {
              if (i === a || j === b) return this.limpio();
              const X = [gx(i), gx(a)].sort((p, q) => p - q),
                Y = [gy(j), gy(b)].sort((p, q) => p - q);
              this.ventana({ xmin: X[0], xmax: X[1], ymin: Y[0], ymax: Y[1] });
            },
          ),
      ],
      [
        'Factor',
        () =>
          formulario(
            'Factor',
            [
              ['Xfact', F[0]],
              ['Yfact', F[1]],
            ],
            L => {
              if (L.some(x => !(x > 0))) throw CAS.MA('Rng ERROR');
              D.fact = L;
            },
            { sale: true, barra: ['', '', '', '', '', ''] },
          ),
      ],
      ['In', () => med((x, y) => this.zoom(1 / F[0], 1 / F[1], x, y))],
      ['Out', () => med((x, y) => this.zoom(F[0], F[1], x, y))],
      [
        'Auto',
        () => {
          const y = this.L.flatMap(l =>
            l.f
              ? Array.from({ length: 127 }, (_, i) => l.f(gx(i)))
              : l.fy
                ? Array.from({ length: nT() + 1 }, (_, k) => l.fy(D.vt.min + k * D.vt.ptch))
                : [],
          ).filter(Number.isFinite);
          if (!y.length) return;
          let a = Math.min(...y),
            b = Math.max(...y);
          if (a === b) {
            a--;
            b++;
          }
          this.ventana({ ymin: a - (b - a) * 0.05, ymax: b + (b - a) * 0.05 });
        },
      ],
      ['Orig', () => this.ventana(this.orig)],
      [
        'Square',
        () => {
          const m = (v.xmin + v.xmax) / 2,
            h = ((v.ymax - v.ymin) / 62) * 63;
          this.ventana({ xmin: m - h, xmax: m + h });
        },
      ],
      [
        'Rnd',
        () =>
          med((x, y) => {
            const q = (v.xmax - v.xmin) / 126,
              e = 10 ** Math.floor(Math.log10(q)),
              p = Math.round(q / e) * e,
              cx = Math.round(x / p) * p,
              cy = Math.round(y / p) * p;
            this.ventana({
              xmin: +(cx - 63 * p).toPrecision(8),
              xmax: +(cx + 63 * p).toPrecision(8),
              ymin: +(cy - 31 * p).toPrecision(8),
              ymax: +(cy + 31 * p).toPrecision(8),
            });
          }),
      ],
      [
        'Intg',
        () =>
          med((x, y) => {
            x = Math.round(x);
            y = Math.round(y);
            this.ventana({ xmin: x - 63, xmax: x + 63, xscl: 10, ymin: y - 31, ymax: y + 31, yscl: 10 });
          }),
      ],
      [
        'Pre',
        () => {
          if (this.prev) this.ventana(this.prev);
        },
      ],
      [
        'QUICK',
        [1, 2, 3, 4, 5, 6].map(n => [
          'V·W' + n,
          () => {
            const m = D.vwm[n];
            if (!m) {
              ponAviso('No Data');
              return;
            }
            this.ventana(Object.fromEntries(VK.map((k, i) => [k, m.vw[i]])));
          },
        ]),
      ],
    ]);
  },
  mSketch() {
    const recta = (y, norm?: any) =>
        this.marcar(y, norm ? 'NORMAL' : 'TANGENT', x => {
          this.sobre(() => trazaRecta(y.f, x, norm));
          this.limpio();
        }),
      pto = m => () => {
        const f = (i, j) => {
          this.sobre(() => px(i, j, m));
          this.puntero(f, null, i, j);
        };
        this.puntero(f);
      };
    const seg = () =>
      this.dos(
        (i, j, a, b) => linea(i, j, a, b),
        (i, j, a, b) => {
          this.sobre(() => linea(i, j, a, b));
          this.limpio();
        },
      );
    abrirF(2, [
      [
        'Cls',
        () => {
          this.limpio();
          this.pinta();
        },
      ],
      [
        'PLOT',
        [
          ['On', pto(1)],
          ['Off', pto(0)],
          ['Change', pto(-1)],
          ['Plot', pto(1)],
        ],
      ],
      [
        'LINE',
        [
          ['F-Line', seg],
          ['Line', seg],
        ],
      ],
      ['Text', () => this.puntero(() => this.limpio(), null, 40, 20, { texto: true })],
      [
        'Pen',
        () => {
          const tr = (i, j, a, b) => {
            if (this.pun.baja) this.sobre(() => linea(a, b, i, j));
          };
          this.puntero(
            () => {
              this.pun.baja = !this.pun.baja;
            },
            null,
            63,
            31,
            { mueve: tr },
          );
        },
      ],
      ['Tangnt', () => this.cual(y => recta(y))],
      ['Normal', () => this.cual(y => recta(y, true))],
      ['Invrse', () => this.cual(y => this.sobre(() => trazaInversa(y.f)))],
      [
        'Circle',
        () => {
          const c = (i, j, a, b) => {
            const r = Math.hypot(a - i, b - j);
            for (let k = 0; k < 360; k++)
              px(Math.round(i + r * Math.cos((k * Math.PI) / 180)), Math.round(j + r * Math.sin((k * Math.PI) / 180)));
          };
          this.dos(c, (...q: [any, any, any, any]) => {
            this.sobre(() => c(...q));
            this.limpio();
          });
        },
      ],
      [
        'Vert',
        () => {
          const f = i => {
            for (let j = 0; j < 63; j++) px(i, j);
          };
          this.puntero(
            i => {
              this.sobre(() => f(i));
              this.limpio();
            },
            i => f(i),
          );
        },
      ],
      [
        'Horz',
        () => {
          const f = j => {
            for (let i = 0; i < 127; i++) px(i, j);
          };
          this.puntero(
            (i, j) => {
              this.sobre(() => f(j));
              this.limpio();
            },
            (i, j) => f(j),
          );
        },
      ],
    ]);
  },
  mSolv() {
    const Q = this.L.filter(y => y.f);
    abrirF(3, [
      [
        'Root',
        () =>
          this.cual(y =>
            this.puntos(
              'ROOT',
              this.ceros(y.f).map(x => [x, 0]),
              y,
            ),
          ),
      ],
      ['Max', () => this.cual(y => this.puntos('MAX', this.ext(y, 1), y))],
      ['Min', () => this.cual(y => this.puntos('MIN', this.ext(y, -1), y))],
      ['Y-Icpt', () => this.cual(y => this.puntos('Y-ICPT', Number.isFinite(y.f(0)) ? [[0, y.f(0)]] : [], y))],
      [
        'Isect',
        () => {
          if (Q.length < 2) {
            ponAviso('Faltan funciones');
            return;
          }
          const o = [];
          for (let i = 0; i < Q.length; i++)
            for (let j = i + 1; j < Q.length; j++)
              this.ceros(x => Q[i].f(x) - Q[j].f(x)).forEach(x => o.push([x, Q[i].f(x)]));
          this.puntos(
            'ISECT',
            o.sort((a, b) => a[0] - b[0]),
            Q[0],
          );
        },
      ],
      [
        'Y-Cal',
        () =>
          this.cual(y =>
            pedir('X', s => {
              const x = evalNum(s),
                v = y.f(x);
              this.puntos('Y-CAL', Number.isFinite(v) ? [[x, v]] : [], y);
            }),
          ),
      ],
      [
        'X-Cal',
        () =>
          this.cual(y =>
            pedir('Y', s => {
              const v = evalNum(s);
              this.puntos(
                'X-CAL',
                this.ceros(x => y.f(x) - v).map(x => [x, v]),
                y,
              );
            }),
          ),
      ],
      ['∫dx', () => this.cual(y => this.integral(y))],
    ]);
  },
  key(c) {
    const v = D.vw,
      n = this.L.length,
      dx = { LEFT: -1, RIGHT: 1 }[c] || 0,
      dy = { UP: -1, DOWN: 1 }[c] || 0,
      pan = (a, b) => {
        const X = (v.xmax - v.xmin) * a,
          Y = (v.ymax - v.ymin) * b;
        v.xmin += X;
        v.xmax += X;
        v.ymin += Y;
        v.ymax += Y;
        this.pinta();
      };
    const activo = this.tr || this.pts || this.msg || this.mar || this.pun;
    if (c === 'EXIT' || c === 'AC') {
      if (activo) this.limpio();
      else ponModo(this.vuelve);
      return;
    }
    if (this.pun && !/^F\d/.test(c)) {
      const p = this.pun;
      if (c === 'EXE') p.cb(p.i, p.j);
      else {
        const a = p.i,
          b = p.j;
        p.i = Math.max(0, Math.min(126, p.i + dx));
        p.j = Math.max(0, Math.min(62, p.j + dy));
        if (p.mueve) p.mueve(p.i, p.j, a, b);
      }
      return;
    }
    if (this.mar && !/^F\d/.test(c)) {
      const m = this.mar;
      if (c === 'EXE') m.fin(m.x);
      else if (dx) {
        const i = Math.round(pxX(m.x)) + dx;
        if (i >= 0 && i <= 126) m.x = gx(i);
      }
      return;
    }
    if (c === 'F6' && !this.plano) {
      this.limpio();
      this.pg ^= 1;
      return;
    }
    if (this.pg && !this.plano) {
      if (c === 'F1')
        abrirF(0, [
          [
            'Store',
            Array.from({ length: 20 }, (_, i) => i + 1).map(k => [
              'Pict' + k,
              () => {
                pictSto(k, this.buf);
                avisar('PICT' + k);
              },
            ]),
          ],
          [
            'Recall',
            Array.from({ length: 20 }, (_, i) => i + 1).map(k => [
              'Pict' + k,
              () =>
                intento(() => {
                  if (!D.pict[k]) throw CAS.MA('No Data');
                  this.sobre(() => pictPone(k));
                }),
            ]),
          ],
        ]);
      if (/^F/.test(c)) return;
    }
    if (c === 'F2') return this.mZoom();
    if (c === 'F3') return this.mSketch();
    if (c === 'F5') {
      if (this.plano) {
        ponModo(TABLA);
        return;
      }
      return void intento(() => TABLA.abrir());
    }
    if (this.plano) return;
    if (c === 'F1') {
      const k = this.L.findIndex(y => y.c === undefined),
        era = this.tr;
      this.limpio();
      if (!era && k >= 0) this.tr = { k, i: 63, p: 0 };
      return;
    }
    if (c === 'F4') return this.mSolv();
    if (this.tr) {
      const t = this.tr;
      if (dx) {
        if (this.L[t.k].f) {
          t.i += dx;
          if (t.i < 0) {
            pan(-0.25, 0);
            t.i = 31;
          }
          if (t.i > 126) {
            pan(0.25, 0);
            t.i = 95;
          }
        } else t.p = Math.max(0, Math.min(nT(), t.p + dx));
      }
      if (dy)
        do t.k = (t.k + n + dy) % n;
        while (this.L[t.k].c !== undefined);
      return;
    }
    if (this.pts) {
      const q = this.pts,
        m = q.L.length;
      if (dx) q.i = (q.i + m + dx) % m;
      return;
    }
    if (this.msg) return;
    if (dx) pan(dx * 0.25, 0);
    if (dy) pan(0, -dy * 0.25);
  },
};

export const TABLA: Modo = {
  nom: 'TABLA',
  pg: 0,
  abrir() {
    this.arma();
    this.r = this.c = 0;
    this.pg = 0;
    this.vuelve = GRPH;
    ponModo(this);
  },
  // valores de X: el rango, o una lista (VarList en un programa)
  arma() {
    const L = activas().filter(y => y.c === undefined);
    if (!L.length) throw CAS.MA('No Function');
    const { ini, fin, paso, lista } = D.tab;
    this.L = L;
    if (lista) {
      const X = D.listas[lista];
      if (!X || !X.length) throw CAS.MA('No Data');
      return this.calc(X.slice());
    }
    this.calc(
      Array.from({ length: Math.floor((fin - ini) / paso + 1e-9) + 1 }, (_, i) => +(ini + i * paso).toPrecision(12)),
    );
  },
  calc(X) {
    const L = this.L,
      der = D.cfg.deriv === 'On',
      h = x => 1e-4 * Math.max(1, Math.abs(x));
    this.col = [{ n: L.every(y => y.ty === 'r=') ? 'θ' : L.every(y => y.ty === 'P') ? 'T' : 'X', v: X }];
    for (const y of L) {
      if (y.f) {
        this.col.push({ n: y.n, v: X.map(y.f) });
        if (der)
          this.col.push({
            n: y.n[0] + "'" + y.n.slice(1),
            v: X.map(x => (y.f(x + h(x)) - y.f(x - h(x))) / (2 * h(x))),
          });
      } else if (y.r) this.col.push({ n: y.n, v: X.map(y.r) });
      else this.col.push({ n: 'Xt' + (y.i + 1), v: X.map(y.fx) }, { n: 'Yt' + (y.i + 1), v: X.map(y.fy) });
    }
  },
  draw() {
    const N = this.col[0].v.length,
      v = this.col[this.c].v[this.r],
      s = v === undefined ? '' : Number.isFinite(v) ? fmt(v) : 'ERROR';
    if (/'/.test(this.col[this.c].n)) txt('dy/dx', 1, 0);
    tablaC({
      nf: N,
      nc: this.col.length,
      f: this.r,
      c: this.c,
      x0: 12,
      cab: k => this.col[k].n,
      val: (f, k) => {
        const u = this.col[k].v[f];
        return u === undefined ? undefined : corto(u, 6).replace('ᴇ', 'E');
      },
    });
    txt(s, W - 1 - s.length * 6, 48);
    barra(
      this.pg ? ['!R·DEL', '!R·INS', '!R·ADD', '', '', '!▷'] : ['!EDIT', '!DEL·A', '!Re-T', '!G·CON', '!G·PLT', '!▷'],
    );
  },
  // dibuja los valores de la tabla, unidos o sueltos
  grafica(con) {
    GRAF.abrir(() => this.traza(con));
    GRAF.con = con;
  },
  traza(con) {
    const C = this.col,
      L = this.L;
    const pone = (X, Y) => {
      let a = null;
      X.forEach((x, i) => {
        if (!Number.isFinite(x + Y[i])) {
          a = null;
          return;
        }
        const p = [lim(pxX(x)), lim(pxY(Y[i]))];
        if (con) {
          if (a) linea(a[0], a[1], p[0], p[1]);
          a = p;
        } else rect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2, 1);
      });
    };
    const X = C[0].v;
    L.forEach(y => (y.f ? pone(X, X.map(y.f)) : pone(X.map(y.fx), X.map(y.fy))));
  },
  pide(i) {
    pedir(this.col[0].n, s => {
      const x = evalNum(s),
        X = this.col[0].v.slice();
      if (i < X.length) X[i] = x;
      else X.push(x);
      this.calc(X);
    });
  },
  key(c) {
    const X = this.col[0].v,
      n = X.length,
      m = this.col.length;
    if (c === 'UP') this.r = (this.r + n - 1) % n;
    if (c === 'DOWN' || c === 'EXE') this.r = (this.r + 1) % n;
    if (c === 'LEFT') this.c = (this.c + m - 1) % m;
    if (c === 'RIGHT') this.c = (this.c + 1) % m;
    if (c === 'F6') this.pg ^= 1;
    if (c === 'EXIT' || c === 'AC') ponModo(this.vuelve);
    if (this.pg) {
      if (c === 'F1' && n > 1) {
        this.calc(X.filter((_, i) => i !== this.r));
        this.r = Math.min(this.r, n - 2);
      }
      if (c === 'F2') this.calc([...X.slice(0, this.r), X[this.r], ...X.slice(this.r)]);
      if (c === 'F3') {
        this.calc([...X.slice(0, this.r + 1), X[this.r], ...X.slice(this.r + 1)]);
        this.r++;
      }
      return;
    }
    if (c === 'F1') this.pide(this.r);
    if (c === 'F2')
      abrir('DELETE TABLE?', [
        [
          'Si',
          () => {
            ponModo(this.vuelve);
          },
        ],
        ['No', () => {}],
      ]);
    if (c === 'F3') intento(() => this.abrir());
    if (c === 'F4' || c === 'F5') intento(() => this.grafica(c === 'F4'));
  },
};

// El dibujo moderno (color.ts) reemplaza estas funciones por las suyas. Devuelve las que había
export const cambiaGraficos = d => {
  const antes = { curva, ejes, dibujaFn, sombra, trazaRecta, trazaInversa, trazaArea, pictSto, pictPone };
  ({
    curva = curva,
    ejes = ejes,
    dibujaFn = dibujaFn,
    sombra = sombra,
    trazaRecta = trazaRecta,
    trazaInversa = trazaInversa,
    trazaArea = trazaArea,
    pictSto = pictSto,
    pictPone = pictPone,
  } = d);
  return antes;
};
