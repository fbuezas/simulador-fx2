// Modos CAS, ALGEBRA y TUTOR.
import { recorre } from './consola';
import type { Modo } from './tipos';
import { avisar, ir } from './acciones';
import { W } from './resolucion';
import { CAS } from './cas';
import { chico, rect, txt } from './lcd';
import { barra } from './barra';
import { caja, hb, ponVReal, tb } from './cajas';
import { D, casEnv, guardar } from './datos';
import { Ed, parpadeo, pintaEd, ponParpadeo, trozos } from './editor';
import {
  abrir,
  abrirF,
  conPos,
  evalNum,
  expan,
  insertar,
  intento,
  modo,
  nY,
  opciones,
  pedir,
  ponAviso,
  ponModo,
} from './interfaz';
import { L_HYP } from './listas';
import { formulario } from './formularios';
import { GRPH } from './graficos';
import { MENU } from './menu';

const N1 = L => L.map(x => (Array.isArray(x) ? x : [x, x + '('])); // rótulo = comando
const T_TRIG = [
  'TRIG',
  [
    ['tExpnd', 'tExpand('],
    ['tCollc', 'tCollect('],
    ['trigToE', 'trigToExp('],
    ['expToT', 'expToTrig('],
  ],
];
const T_CAS = [
  ...N1(['expand', ['rFctor', 'rFactor('], 'factor', 'solve']),
  T_TRIG,
  ['smplfy', 'simplify('],
  ['combin', 'combine('],
  ['collct', 'collect('],
  ['sbstit', 'substitute('],
  ['cExpnd', 'cExpand('],
  [['approx', 'approx '], 'approx '],
];
// Menús de ALGEBRA y TUTOR, como en la calculadora real
const T_ALG = [
  ['smplfy', 'simplify('],
  ...N1(['expand', ['rFctor', 'rFactor('], 'factor', 'solve']),
  ['combin', 'combine('],
  ['collct', 'collect('],
  ['sbstit', 'substitute('],
  ['arrang', 'arrange('],
  ['replac', 'replace('],
  [['approx', 'approx '], 'approx '],
];
const T_CALCA = [
  ['den', 'denominator('],
  ['num', 'numerator('],
  ['gcd', 'gcd('],
];
const T_CALC = [
  ...N1(['diff', '∫', 'lim', 'Σ', 'Π', 'taylor', 'arcLen']),
  ['tanLin', 'tanLine('],
  [
    'EXTRCT',
    [
      ['den', 'denominator('],
      ['num', 'numerator('],
    ],
  ],
  ['gcd', 'gcd('],
  ['lcm', 'lcm('],
];
const T_EQUA = [
  ['INEQUA', ['>', '<', '≥', '≤']],
  ['rclEqn', 'rclEqn('],
  ['rclAll', 'rclAllEqn'],
  ['rewrit', 'rewrite('],
  ['exchng', 'exchange('],
  ['elim', 'eliminate('],
  ['getRgt', 'getRight('],
  ['absExp', 'absExpand('],
];
const T_LIST = [
  [
    'CALC',
    [
      'Dim ',
      'Min(',
      'Max(',
      'Mean(',
      'Median(',
      'Sum ',
      'Prod ',
      'Cuml ',
      ['%', 'Percent '],
      'ΔList ',
      'StdDev ',
      ['Vari', 'Variance '],
    ],
  ],
  ['CREATE', ['Seq(', ['Augmnt', 'Augment('], 'Fill(', 'SortA(', 'SortD(', ['SubLst', 'SubList(']]],
  [
    'LIST→',
    [
      ['L→Mat', 'List→Mat('],
      ['L→Vect', 'List→Vect '],
    ],
  ],
];
const T_MAT = [
  ['CALC', ['Dim ', 'Det ', 'Norm ', 'EigVc ', 'EigVl ', 'Rref ', 'Ref ', 'LU(']],
  ['CREATE', ['Trn ', ['Augmnt', 'Augment('], 'Ident ', 'Fill(', 'SubMat(', 'Diag ']],
  [
    'MAT→',
    [
      ['M→List', 'Mat→List('],
      ['M→Vect', 'Mat→Vect('],
    ],
  ],
  ['ROW', ['Swap ', '*Row(', '*Row+(', 'Row+(']],
];
const T_VECT = [
  ['CALC', ['Dim ', 'CrossP(', 'DotP(', 'Norm ', 'UnitV ', 'Angle(']],
  ['CREATE', [['Augmnt', 'Augment('], 'Fill(']],
  [
    'VECT→',
    [
      ['V→List', 'Vect→List '],
      ['V→Mat', 'Vect→Mat('],
    ],
  ],
];
const cOPTN = () =>
  opciones([
    [
      ['LIST', T_LIST],
      ['MAT', T_MAT],
      ['VECT', T_VECT],
      ['∞', '∞'],
      ['Abs', 'Abs '],
    ],
    [
      ['x!', '!'],
      ['sign', 'sign('],
      ['HYP', L_HYP],
      ['nPr', 'nPr'],
      ['nCr', 'nCr'],
    ],
  ]);
// VARS escribe el nombre de una función de gráficos y falta el número, como en la calculadora. Van con letras propias para no
// confundirlas con las variables X, Y y r: Ү Х ґ
// Memoria de funciones f1 a f20: Store guarda lo escrito (en blanco, borra), Recall lo trae, fn se usa dentro de una cuenta
const nF = s => {
    if (!/^([1-9]|1\d|20)$/.test(s)) throw CAS.MA('Arg ERROR');
    return s - 1;
  },
  edF = () => modo.ed;
export const FMEM = () => [
  [
    'Store',
    () => {
      const s = edF().s;
      pedir('Store In Function', n => {
        const k = nF(n);
        D.fmem = D.fmem || [];
        D.fmem[k] = s;
        guardar();
      });
    },
  ],
  [
    'Recall',
    () =>
      pedir('Recall Function', n => {
        const s = (D.fmem || [])[nF(n)];
        if (!s) throw CAS.MA('No Data');
        trozos(s).forEach(insertar);
      }),
  ],
  ['fn', 'ƒ'],
  [
    'SEE',
    () => {
      const L = (D.fmem || [])
        .map(
          (s, i) =>
            s && ['f' + (i + 1) + '=' + s.replaceAll('e^', 'e').replaceAll('ƒ', 'fn').slice(0, 14), 'ƒ' + (i + 1)],
        )
        .filter(Boolean);
      if (!L.length) throw CAS.MA('No Data');
      abrir('FUNCTION MEMORY', L);
    },
  ],
];
export const memoF = (s, n = 0) => {
  if (n > 5) throw CAS.MA('Stk ERROR');
  return s.replace(/ƒ(\d{0,2})/g, (_, k) => {
    const f = (D.fmem || [])[k - 1];
    if (!f) throw CAS.MA('No Data');
    return '(' + memoF(f, n + 1) + ')';
  });
};
// OPTN de CAS en la calculadora real: ∞ Abs x! sign HYP FMEM
const cOPTNr = () =>
  opciones([
    [
      ['∞', '∞'],
      ['Abs', 'Abs '],
      ['x!', '!'],
      ['sign', 'sign('],
      ['HYP', L_HYP],
      ['FMEM', FMEM()],
    ],
  ]);
// OPTN de ALGEBRA en la calculadora real: Abs x! FMEM
const cOPTNa = () =>
  opciones([
    [
      ['Abs', 'Abs '],
      ['x!', '!'],
      ['FMEM', FMEM()],
    ],
  ]);
const cVARS = () =>
    opciones([
      [
        ['Yn', 'Ү'],
        ['rn', 'ґ'],
        ['Xtn', 'Хt'],
        ['Ytn', 'Үt'],
        ['Xn', 'Х'],
      ],
    ]),
  MEMG = '([ҮХ]t|[ҮХґ])(\\d{1,2})';
const tipoG = q => (q[1] ? 'P' : { Ү: 'Y=', ґ: 'r=', Х: 'X=' }[q]),
  campoG = q => (q === 'Үt' ? 's2' : 's');
const memoG = s =>
  s.replace(RegExp(MEMG, 'g'), (_, q, n) => {
    const y = D.Y[n - 1],
      ty = y && (y.ty || 'Y='),
      v = y && (q === 'Ү' ? ty[0] === 'Y' : ty === tipoG(q)) && y[campoG(q)];
    if (!v) throw CAS.MA('Var ERROR');
    return '(' + v + ')';
  });

// Arma el resultado: cada ecuación o desigualdad lleva su número de fórmula, recuadrado a la derecha
const esEc = e => e.t === '=' || e.t === 'chain';
const ecsDe = e => (esEc(e) ? [e] : e.t === 'list' && e.a.length && e.a.every(esEc) ? e.a : []);
export function cuadro(e, nums, real?: any) {
  ponVReal(!!real);
  try {
    return cuadro0(e, nums);
  } finally {
    ponVReal(false);
  }
}
function cuadro0(e, nums) {
  const E = ecsDe(e);
  if (!E.length) {
    const b = caja(e);
    return { w: b.w, h: b.h, d: (x, y) => b.d(x, y), nums: [] };
  }
  const B = E.map((q, i) => (e.or && i ? hb(tb('or '), caja(q)) : caja(q))),
    marcas = [];
  let h = 0;
  B.forEach((b, i) => {
    marcas.push([nums[i], h + b.a]);
    h += b.h + 4;
  });
  return {
    w: Math.max(...B.map(b => b.w)),
    h: h - 4,
    nums: marcas,
    d: (x, y) => {
      for (const b of B) {
        b.d(x, y);
        y += b.h + 4;
      }
    },
  };
}
// Pasa un resultado a funciones del modo gráfico: [{ s, ty }]
function aGrafico(e, vuelta?: any) {
  const X = CAS.S('X'),
    Y = CAS.S('Y'),
    es = (q, v) => CAS.str(q) === v,
    no = () => {
      throw CAS.MA('No graficable');
    };
  if (e.t === 'list') {
    let mal;
    const L = e.a.flatMap(q => {
      try {
        return aGrafico(q, vuelta);
      } catch (z) {
        if (!z.casio) throw z;
        mal = z;
        return [];
      }
    });
    if (!L.length) throw mal || CAS.MA('No Data');
    return L;
  }
  if (e.t === 'chain') no();
  if (e.t !== '=') {
    if (/^[[{]/.test(CAS.str(e)) || CAS.has(e, Y)) no();
    return [{ s: CAS.str(e), ty: CAS.has(e, 'θ') && !CAS.has(e, X) ? 'r=' : 'Y=' }];
  }
  const o = e.o || '=';
  if (o === '≠') no();
  if (es(e.l, 'Y') && !CAS.has(e.r, Y)) return [{ s: CAS.str(e.r), ty: 'Y' + o }];
  if (es(e.r, 'Y') && !CAS.has(e.l, Y)) return [{ s: CAS.str(e.l), ty: 'Y' + (CAS.GIRO[o] || o) }];
  if (CAS.has(e, Y)) return vuelta ? no() : aGrafico(CAS.solve(CAS.canon(e), Y), true); // relación en X e Y: despeja Y
  if (es(e.l, 'X') && !CAS.has(e.r, X)) {
    const s = CAS.str(e.r);
    let v;
    try {
      v = evalNum(s);
    } catch (z) {}
    if (!Number.isFinite(v)) no();
    return [{ s, ty: 'X=' }];
  } // solución: recta vertical
  return CAS.has(e, X)
    ? [
        { s: CAS.str(e.l), ty: 'Y=' },
        { s: CAS.str(e.r), ty: 'Y=' },
      ]
    : no(); // los dos lados: se cortan en la solución
}
export class Algebra {
  foco: any;
  sy: any;
  sx: any;
  nav: any;
  parcial: string;
  hecho: any;
  res: any;
  ed: any;
  pg: any;
  hist: any;
  crudo: any;
  clave: any;
  nom: any;
  constructor(nom, clave, crudo) {
    this.nom = nom;
    this.clave = clave;
    this.crudo = crudo;
    this.hist = [];
    this.limpiar();
    this.pg = 0;
  }
  limpiar() {
    this.hist = [];
    this.ed = new Ed();
    this.res = null;
    this.hecho = false;
    this.nav = 0;
    this.parcial = '';
    this.sx = this.sy = 0;
    this.foco = true;
  }
  ins(s) {
    if (this.hecho) {
      const op = /^[+×÷^²³!→=<>≥≤]|^⁻¹|^n[CP]r/.test(s) && this.res;
      this.ed.set('');
      if (op) this.ed.ins('Ans');
      this.hecho = false;
    }
    this.ed.ins(s);
  }
  guardaEc(e) {
    const E = ecsDe(e);
    if (D.eqn.length + E.length > 99) throw CAS.MA('Memory ERROR');
    return E.map(q => D.eqn.push(CAS.str(q)));
  }
  // ejecuta una orden y devuelve {e, nums}; lo usa también el TUTOR
  ejecuta(s) {
    let m = /^clear\(\{?([A-Zrθ,]+)\}?\)?$/.exec(s);
    if (m) {
      m[1].split(',').forEach(v => delete D.cas[v]);
      return { e: CAS.S('{ }'), nums: [], s: '' };
    }
    if (/^clearVarAll$/.test(s)) {
      D.cas = {};
      return { e: CAS.S('{ }'), nums: [], s: '' };
    }
    m = /^(.+)→Y([₀-₉]+|\d+)$/.exec(s);
    if (m) return this.aY(m[1], 'Ү', /\d/.test(m[2]) ? +m[2] : nY(m[2]));
    m = RegExp('^(.+)→' + MEMG + '$').exec(s);
    if (m) return this.aY(m[1], m[2], +m[3]);
    s = memoG(s);
    CAS.OPC.real = D.cfg.resp === 'Real';
    CAS.OPC.grados = !this.crudo && D.ang === 'Deg';
    try {
      return this.ejecuta0(this.previo(memoF(s)));
    } finally {
      CAS.OPC.grados = false;
    }
  }
  // approx va sólo al principio, vale para todo lo que sigue y usa los valores de las variables: 5A+3 con A=1.3 da 9.5
  previo(s) {
    const m = /^approx ?([^]*?)(→[^→]*)?$/.exec(s);
    if (!m) {
      if (s.includes('approx')) throw CAS.MA('Syn ERROR');
      return s;
    }
    if (!m[1].trim() || m[1].includes('approx')) throw CAS.MA('Syn ERROR');
    const t = m[1].includes('=')
      ? m[1]
      : m[1].replace(/(?<![a-z,])[A-Zθ](?![a-z₀-₉])/g, c =>
          typeof D.vars[c] === 'number' && !(c in D.cas) && !RegExp(',' + c).test(m[1])
            ? '(' + String(D.vars[c]).replace('e+', 'ᴇ').replace('e', 'ᴇ') + ')'
            : c,
        );
    return 'approx(' + t + ')' + (m[2] || '');
  }
  ejecuta0(s) {
    let m;
    const x = expan(s),
      { e: e0, to, idx } = CAS.parse(x, this.crudo ? 'alg' : false, casEnv()),
      e = CAS.sal(e0),
      t = CAS.str(e);
    let nums;
    m = /^rclEqn\(?([\d,]+)\)?$/.exec(s);
    if (m) nums = m[1].split(',').map(Number);
    else if (s === 'rclAllEqn') nums = D.eqn.map((_, i) => i + 1);
    else nums = this.guardaEc(e);
    if (to) {
      if (idx) D.cas[to] = CAS.str(CAS.sal(CAS.setIdx(casEnv()[to], idx, e0)));
      else D.cas[to] = t;
    }
    if (e0.asig) for (const k in e0.asig) D.cas[k] = CAS.str(CAS.sal(e0.asig[k]));
    D.casAns = t;
    return { e, nums, s: t };
  }
  aprox(e) {
    CAS.OPC.grados = !this.crudo && D.ang === 'Deg';
    try {
      return CAS.sal(CAS.CMD.approx(CAS.canon(CAS.entra(e))));
    } finally {
      CAS.OPC.grados = false;
    }
  }
  // …→Y1: calcula y anota el resultado en esa función del modo gráfico
  aY(s, q, n) {
    if (n < 1 || n > D.Y.length) throw CAS.MA('Syn ERROR');
    const r = this.ejecuta(s),
      ty = tipoG(q);
    let f = { s: CAS.str(r.e), ty };
    if (q === 'Ү') {
      const F = aGrafico(r.e);
      if (F.length !== 1) throw CAS.MA('No graficable');
      f = F[0];
    } else if (/^(=|chain|list|mat)$/.test(r.e.t)) throw CAS.MA('No graficable');
    if (ty === 'P') {
      const y = D.Y[n - 1];
      f = { s: '', s2: '', ...(y.ty === 'P' ? { s: y.s, s2: y.s2 } : {}), ty, [campoG(q)]: f.s };
    }
    D.Y[n - 1] = { ...f, on: true };
    return r;
  }
  calc(s) {
    conPos(this.ed, s, () => {
      this.res = this.ejecuta(s);
      this.res.b = cuadro(this.res.e, this.res.nums, !this.crudo);
      this.hist.push({ s, r: this.res.s, n: this.res.nums });
      if (this.hist.length > 30) this.hist.shift();
      this.nav = this.hist.length;
      this.sx = this.sy = 0;
      this.hecho = this.foco = true;
      this.ed.c = 0;
      guardar();
    });
  }
  get sobra() {
    const b = this.res && this.res.b;
    return b ? [Math.max(0, b.w + 3 - (b.nums.length ? 116 : W)), Math.max(0, b.h - 44)] : [0, 0];
  }
  pantalla() {
    if (this.res && this.res.b) {
      const b = this.res.b,
        [mx, my] = this.sobra;
      b.d(-this.sx, 10 - this.sy);
      if (b.nums.length) {
        rect(117, 9, 11, 47, 0);
        for (const [n, y0] of b.nums) {
          const y = 8 + y0 - this.sy;
          if (y < 9 || y > 49 || !n) continue;
          const t = String(n),
            x = 126 - t.length * 4;
          rect(x, y, t.length * 4 + 1, 7, 1);
          [...t].forEach((c, i) =>
            c === '1' ? rect(x + 2 + i * 4, y + 1, 1, 5, 0) : chico(c, x + 1 + i * 4, y + 1, 0),
          );
        }
      }
      rect(0, 56, W, 8, 0);
      rect(W - 1, 9, 1, 47, 0);
      const v = this.foco ? 1 : 0,
        fl = (c, x, y) => {
          rect(x, y, 5, 7, 0);
          if (v || parpadeo) txt(c, x, y);
        };
      const lado = (x, der) => {
        rect(der ? x - 1 : x, 29, 6, 10, 0);
        if (v || parpadeo)
          for (let i = 0; i < 7; i++) {
            const w = 5 - Math.abs(3 - i);
            rect(der ? x : x + 5 - w, 30 + i, w, 1, 1);
          }
      };
      if (this.sx > 0) lado(0, false);
      if (this.sx < mx) lado(b.nums.length ? 110 : 122, true);
      if (this.sy > 0) fl('↑', b.nums.length ? 110 : 122, 10);
      if (this.sy < my) fl('↓', b.nums.length ? 104 : 116, 48);
    }
    rect(0, 0, W, 10, 0);
    const p = parpadeo;
    if (this.hecho && this.foco) ponParpadeo(false);
    const L = this.ed.lineas(21);
    pintaEd(this.ed, 1, 0, 1, L.cu[0]);
    ponParpadeo(p);
    rect(0, 8, W, 1, 1);
  }
  get barras() {
    return [
      ['TRNS', 'CALC', 'EQUA', '!eqn', '!GRPH', '!▷'],
      ['CLR', '!SW', '!R·ANS', '', '!COPY', '!▷'],
    ];
  }
  draw() {
    this.pantalla();
    barra(this.barras[this.pg]);
  }
  // COPY: anota el resultado en los primeros lugares libres de la lista de gráficos y la abre; EXIT vuelve acá
  copiar() {
    if (!this.res) {
      ponAviso('No Data');
      return;
    }
    intento(() => {
      const Q = aGrafico(this.res.e).map(n => ({ n, i: D.Y.findIndex(y => y.s === n.s && (y.ty || 'Y=') === n.ty) })),
        L = D.Y.map((y, i) => (y.s || y.s2 ? -1 : i)).filter(i => i >= 0);
      if (Q.filter(q => q.i < 0).length > L.length) throw CAS.MA('Memory ERROR');
      const I = Q.map(({ n, i }) => {
        if (i < 0) i = L.shift();
        D.Y[i] = { ...n, on: true };
        return i;
      });
      guardar();
      ir(GRPH);
      GRPH.origen = this;
      GRPH.ed = null;
      GRPH.pg = 0;
      GRPH.i = GRPH.filas.findIndex(f => f.q === I[0]);
      avisar('COPY ' + I.map(i => D.Y[i].ty[0] + (i + 1)).join(' '));
    });
  }
  replay(d) {
    if (this.hecho) this.ed.set(''); // ya calculado: no es una cuenta a medio escribir
    recorre(this, this.hist, d);
    this.hecho = false;
  }
  mCLR() {
    abrirF(0, [
      ['clrVar', 'clear('],
      [
        'VarAll',
        () => {
          this.ed.set('clearVarAll');
          this.calc('clearVarAll');
        },
      ],
      [
        'ALLEQU',
        () => {
          D.eqn = [];
          D.casAns = '0';
          this.limpiar();
          guardar();
        },
      ],
    ]);
  }
  tecla(c) {
    const e = this.ed,
      [mx, my] = this.sobra,
      mueve = this.hecho && this.foco;
    if (mueve && (mx || my) && /^(UP|DOWN|LEFT|RIGHT)$/.test(c)) {
      if (c === 'LEFT') this.sx = Math.max(0, this.sx - 18);
      if (c === 'RIGHT') this.sx = Math.min(mx, this.sx + 18);
      if (c === 'UP') this.sy = Math.max(0, this.sy - 9);
      if (c === 'DOWN') this.sy = Math.min(my, this.sy + 9);
      return;
    }
    if (c === 'LEFT' || c === 'RIGHT') {
      if (this.hecho || (!e.t.length && this.hist.length)) {
        if (!e.t.length) e.set(this.hist[this.hist.length - 1].s);
        this.hecho = false;
        e.c = c === 'RIGHT' ? 0 : e.t.length;
      } else e.mover(c === 'LEFT' ? -1 : 1);
    } else if (c === 'UP' || c === 'DOWN')
      this.replay(c === 'UP' ? (this.hecho && this.nav === this.hist.length ? -2 : -1) : 1);
    else if (c === 'DEL') {
      this.hecho = false;
      e.del();
    } else if (c === 'INS') e.pisar = !e.pisar;
    else if (c === 'AC') {
      e.set('');
      this.hecho = false;
      this.nav = this.hist.length;
    } else if (c === 'EXE') {
      if (e.t.length) this.calc(e.s);
    } else if (c === 'FD' && this.res)
      intento(() => {
        const r = this.res;
        r.apr = !r.apr;
        r.b = cuadro(r.apr ? this.aprox(r.e) : r.e, r.nums, !this.crudo);
        this.sx = this.sy = 0;
      });
  }
  key(c) {
    if (c === 'OPTN') return !this.crudo ? cOPTNr() : this === ALGB ? cOPTNa() : cOPTN();
    if (c === 'VARS') return cVARS();
    if (c === 'EXIT') return ir(MENU);
    if (c === 'F6') {
      this.pg ^= 1;
      return;
    }
    if (this.pg) {
      if (c === 'F1') return this.mCLR();
      if (c === 'F2') {
        this.foco = !this.foco;
        return;
      }
      if (c === 'F3') {
        this.ed.set('Ans');
        return this.calc('Ans');
      }
      if (c === 'F5') return this.copiar();
    } else {
      if (c === 'F1') return abrirF(0, this.crudo ? T_ALG : T_CAS);
      if (c === 'F2') return abrirF(1, this.crudo ? T_CALCA : T_CALC.slice(0, 10));
      if (c === 'F3') return abrirF(2, this.crudo ? T_EQUA : T_EQUA.slice(0, 7));
      if (c === 'F4') return insertar('eqn(');
      if (c === 'F5') {
        ir(GRPH);
        GRPH.origen = this;
        return;
      }
    }
    this.tecla(c);
  }
}
export const ALG = new Algebra('CAS', 'cas', false),
  ALGB = new Algebra('ALGEBRA', 'alg', true);
// Memoria de soluciones: guarda el historial de cálculos
const MEMO = {
  nom: 'SOLUTION MEM',
  k: -1,
  num: true,
  get S() {
    return D.sol[this.m.clave] || [];
  },
  draw() {
    if (this.k < 0) {
      txt('Solution Memory', 18, 16);
      txt(this.S.length ? this.S.length + ' record(s)' : 'No Data', 18, 30);
      return barra(['!SAVE', '!DEL·A', '!OPT', '', '', this.S.length ? '!DISP' : '']);
    }
    const h = this.S[this.k];
    txt(h.s.slice(0, 21), 1, 0);
    rect(0, 8, W, 1, 1);
    try {
      if (h.r) cuadro(CAS.parse(h.r, 'alg').e, h.n || []).d(1, 11);
    } catch (e) {
      txt(h.r.slice(0, 21), 1, 11);
    }
    rect(0, 46, W, 18, 0);
    if (this.num) chico('RECORD ' + (this.k + 1) + '/' + this.S.length, 1, 49);
    barra(['!BACK', '!DEL', '', '!NUM', '!SEL', this.k < this.S.length - 1 ? '!NEXT' : '']);
  },
  key(c) {
    const s = this.S;
    if (c === 'EXIT') {
      if (this.k < 0) ponModo(this.vuelve);
      else this.k = -1;
      return;
    }
    const si = (t, f) =>
      abrir(t, [
        ['Yes', f],
        ['No', () => {}],
      ]);
    if (this.k < 0) {
      if (c === 'F1')
        si('SAVE?', () => {
          if (!this.m.hist.length) {
            ponAviso('No Data');
            return;
          }
          D.sol[this.m.clave] = this.m.hist.slice();
          guardar();
        });
      if (c === 'F2')
        si('DELETE ALL?', () => {
          D.sol = {};
          guardar();
        });
      if (c === 'F3') avisar('OK');
      if (c === 'F6' && s.length) this.k = 0;
      return;
    }
    if (c === 'F1') this.k--;
    if (c === 'F2')
      si('DELETE?', () => {
        s.splice(this.k, 1);
        this.k = Math.min(this.k, s.length - 1);
        guardar();
      });
    if (c === 'F4') this.num = !this.num;
    if (c === 'F5')
      pedir('Record', t => {
        const n = evalNum(t);
        if (!s[n - 1]) throw CAS.MA('Arg ERROR');
        this.k = n - 1;
      });
    if (c === 'F6' && this.k < s.length - 1) this.k++;
  },
};

// ---------- TUTOR ----------
// Letras minúsculas: coeficientes. X e Y: incógnitas. '~' es el signo de la relación.
const FORMAS = [
  ['Linear Equation', ['aX~b', 'X+a~b', 'aX+b~c', 'aX+b~cX+d', 'a(bX+c)~d(eX+f)', 'Abs(aX+b)~c']],
  ['Linear Inequality', ['aX~b', 'X+a~b', 'aX+b~c', 'aX+b~cX+d', 'a(bX+c)~d(eX+f)', 'Abs(aX+b)~c']],
  ['Quadratic Equation', ['aX²~b', '(aX+b)²~c', 'aX²+bX+c~0', 'aX²+bX+c~d', 'aX²+bX+c~dX²+eX+f']],
  [
    'Simul Equation',
    [
      'aX+bY=c|dX+eY=f',
      'Y=aX+b|Y=cX+d',
      'aX+bY+c=0|dX+eY+f=0',
      'aX+bY+c=dX+eY+f|gX+hY+i=jX+kY+l',
      'aX+bY=c|Y=dX+e',
      'aX+bY=c|dX+eY+f=0',
      'aX+bY=c|dX+eY+f=gX+hY+i',
      'aX+bY+c=0|Y=dX+e',
      'aX+bY+c=dX+eY+f|Y=gX+h',
      'aX+bY+c=0|dX+eY+f=gX+hY+i',
    ],
  ],
];
const coefs = t => [...t.replace(/Abs/g, '')].filter(c => /[a-l]/.test(c)).sort();
const vista = t => t.replace('Abs(aX+b)', '|aX+b|').replace(/[a-l]/g, c => c.toUpperCase());
class Manual extends Algebra {
  ed: any;
  res: any;
  foco: any;
  // modo manual del TUTOR: como ALGEBRA, con JUDG
  get barras() {
    return [['TRNS', 'EQUA', '!SW', '!eqn', 'JUDG', '!AUTO']];
  }
  key(c) {
    if (c === 'F1') return abrirF(0, T_ALG);
    if (c === 'F2') return abrirF(1, T_EQUA);
    if (c === 'F3') {
      this.foco = !this.foco;
      return;
    }
    if (c === 'F4') return insertar('eqn(');
    if (c === 'F6') return TUTOR.auto();
    if (c === 'F5')
      return abrirF(4, [
        ['DISP', () => intento(() => TUTOR.juzgaExp(this.res && this.res.e))],
        ['Identi', () => TUTOR.falla(TUTOR.juzga({ k: 'ident' }))],
        ['Many', () => TUTOR.falla(TUTOR.juzga({ k: 'many' }))],
        ['No sol', () => TUTOR.falla(TUTOR.juzga({ k: 'no' }))],
      ]);
    if (c === 'EXIT') {
      TUTOR.v = 'def';
      ponModo(TUTOR);
      return;
    }
    if (c === 'OPTN') return cOPTN();
    if (c === 'VARS') return cVARS();
    this.tecla(c);
  }
}
export const MANU = new Manual('TUTOR', 'tut', true);
const SIGNOS = ['>', '<', '≥', '≤'];
export const TUTOR: Modo = {
  nom: 'TUTOR',
  v: 'tipo',
  t: 0,
  f: 0,
  sg: '>',
  ex: false,
  i: 0,
  salir() {
    this.v = 'tipo';
  },
  get L() {
    return FORMAS[this.t][1];
  },
  get plan() {
    return this.L[this.f];
  },
  gira(p) {
    return p.split('|').map(q => {
      const s = this.t === 1 ? this.sg : '=';
      let [l, r] = q.includes('~') ? q.split('~') : q.split('=');
      let o = s;
      if (this.ex) {
        [l, r] = [r, l];
        o = CAS.GIRO[s] || s;
      }
      return [l, o, r];
    });
  },
  azar(sem) {
    let s = (sem * 7919 + this.t * 101 + this.f * 13 + 17) % 2147483647;
    const al = () => (s = (s * 48271) % 2147483647) / 2147483647,
      C = coefs(this.plan);
    let v;
    do
      v = C.map((c, i) => {
        let n = 1 + Math.floor(al() * 9);
        if (i && al() < 0.4) n = -n;
        return n;
      });
    while (!this.sirve(v));
    return v;
  },
  sirve(v) {
    if (/^Abs/.test(this.plan)) return v[2] > 0;
    if (this.t === 2 && this.f < 2) return v[v.length - 1] > 0;
    return true;
  },
  arma(v) {
    // reemplaza cada letra por su valor, contando las letras de toda la fórmula
    intento(() => {
      const C = coefs(this.plan),
        pon = q => q.replace(/Abs|[a-l]/g, m => (m === 'Abs' ? m : '(' + v[C.indexOf(m)] + ')'));
      this.ecs = this.gira(this.plan).map(([l, o, r]) => CAS.parse(pon(l) + o + pon(r), 'alg').e);
      this.coef = v;
      this.resuelve();
      this.v = 'def';
    });
  },
  // Solución correcta: {k:'pts',P:[..]} | {k:'par',x,y} | {k:'ident'} | {k:'many'} | {k:'no'} | {k:'des'}
  resuelve() {
    const re = CAS.OPC.real;
    CAS.OPC.real = true;
    try {
      const E = this.ecs.map(CAS.canon),
        x = CAS.S('X'),
        y = CAS.S('Y'),
        S = q => {
          const s = CAS.str(q);
          return s === 'Always True' ? 'ident' : s === 'No Solution' ? 'no' : null;
        };
      if (this.t === 3) {
        const r = CAS.solve({ t: 'list', a: E }, { t: 'list', a: [x, y] }),
          q = S(r);
        if (q) this.sol = { k: q };
        else {
          const g = v => (r.a.find(z => CAS.str(z.l) === v) || {}).r,
            a = g('X'),
            b = g('Y');
          this.sol =
            a && b && !CAS.syms(a).size && !CAS.syms(b).size
              ? { k: 'par', x: CAS.tryN(a), y: CAS.tryN(b), e: r }
              : { k: 'many' };
        }
        return;
      }
      const r = CAS.solve(E[0], x),
        q = S(r);
      if (q) this.sol = { k: q };
      else if (this.t === 1) this.sol = { k: 'des', e: r };
      else this.sol = { k: 'pts', P: (r.t === 'list' ? r.a : [r]).map(z => CAS.tryN(z.r)), e: r };
    } finally {
      CAS.OPC.real = re;
    }
  },
  cumple(e, x) {
    const V = q => CAS.tryN(q, { X: x }),
      c = (a, o, b) => {
        const d = a - b,
          z = 1e-9 * (1 + Math.abs(a) + Math.abs(b));
        return o === '>' ? d > z : o === '<' ? d < -z : o === '≥' ? d >= -z : o === '≤' ? d <= z : Math.abs(d) <= z;
      };
    if (e.t === 'list') return e.a.some(q => this.cumple(q, x));
    if (e.t === 'chain') return c(V(e.a[0]), e.o[0], V(e.a[1])) && c(V(e.a[1]), e.o[1], V(e.a[2]));
    return c(V(e.l), e.o || '=', V(e.r));
  },
  bordes(e) {
    return e.t === 'list'
      ? e.a.flatMap(q => this.bordes(q))
      : (e.t === 'chain' ? [e.a[0], e.a[2]] : [e.l, e.r]).map(q => CAS.tryN(q)).filter(v => !Number.isNaN(v));
  },
  juzga(a) {
    // devuelve el veredicto
    const s = this.sol,
      ig = (p, q) => Math.abs(p - q) < 1e-7 * (1 + Math.abs(q));
    if (['ident', 'many', 'no'].includes(a.k))
      return a.k === s.k || (this.t === 3 && a.k !== 'no' && (s.k === 'many' || s.k === 'ident')) ? 'TRUE' : 'FALSE';
    if (a.k === 'des') {
      if (s.k !== 'des') return 'FALSE';
      const B = [...this.bordes(a.e), ...this.bordes(s.e)].sort((p, q) => p - q),
        P = [B[0] - 1, B[B.length - 1] + 1, ...B, ...B.slice(1).map((b, i) => (b + B[i]) / 2)];
      return P.every(p => this.cumple(a.e, p) === this.cumple(s.e, p)) ? 'TRUE' : 'FALSE';
    }
    if (a.k === 'par') return s.k === 'par' && ig(a.x, s.x) && ig(a.y, s.y) ? 'TRUE' : 'FALSE';
    if (a.k === 'uno') return s.k === 'par' && ig(a.x, s[a.v]) ? 'TRUE' : 'FALSE';
    if (s.k !== 'pts') return 'FALSE';
    const bien = a.P.filter(p => s.P.some(q => ig(p, q))),
      dist = new Set(bien.map(p => s.P.findIndex(q => ig(p, q)))).size;
    if (dist < 1) return 'FALSE';
    if (bien.length < a.P.length) return 'NOT COMPLETE';
    return dist < s.P.length ? 'OTRA' : 'TRUE';
  },
  falla(v) {
    ponAviso(v === 'OTRA' ? 'TRUE, HAY OTRA' : v);
  },
  juzgaExp(e) {
    if (!e) return this.falla('CAN NOT JUDGE');
    e = CAS.canon(e);
    const n = q => {
        const v = CAS.syms(q).size ? NaN : CAS.tryN(q);
        return v;
      },
      sol = q => q.t === '=' && !q.o && q.l.t === 's' && 'XY'.includes(q.l.s) && !Number.isNaN(n(q.r));
    if (this.t === 1) {
      const simple = q =>
        q.t === 'list'
          ? q.a.every(simple)
          : q.t === 'chain'
            ? CAS.str(q.a[1]) === 'X' && !Number.isNaN(n(q.a[0])) && !Number.isNaN(n(q.a[2]))
            : q.t === '=' && q.o && CAS.str(q.l) === 'X' && !Number.isNaN(n(q.r));
      return this.falla(simple(e) ? this.juzga({ k: 'des', e }) : 'CAN NOT JUDGE');
    }
    const L = e.t === 'list' ? e.a : [e];
    if (!L.every(sol)) return this.falla('CAN NOT JUDGE');
    if (this.t === 3) {
      const X = L.find(q => q.l.s === 'X'),
        Y = L.find(q => q.l.s === 'Y');
      return this.falla(
        X && Y
          ? this.juzga({ k: 'par', x: n(X.r), y: n(Y.r) })
          : this.juzga({ k: 'uno', v: X ? 'x' : 'y', x: n((X || Y).r) }),
      );
    }
    this.falla(this.juzga({ k: 'pts', P: L.map(q => n(q.r)) }));
  },
  // ---- verificación ----
  tiposSol() {
    return [
      ['X=a', 'a'],
      ['X=a,b', 'ab'],
      ['X=a,Y=', 'par'],
      ['X>a', 'des'],
      ['X<a,b<', 'fuera'],
      ['a<X<b', 'dentro'],
      ['Identi', 'ident'],
      ['Many', 'many'],
      ['No sol', 'no'],
    ];
  },
  verificar() {
    this.v = 'vrfy';
    this.vt = ['a', 'des', 'ab', 'par'][this.t];
    if (this.t === 1 && this.f === 5) this.vt = this.sg === '<' || this.sg === '≤' ? 'dentro' : 'fuera';
    this.op = this.t === 1 ? this.sg : '>';
    this.val = ['', ''];
    this.vi = 0;
    this.ed = null;
  },
  get campos() {
    const m = this.op === '≥' || this.op === '≤' ? '≤' : '<';
    return {
      a: ['X='],
      ab: ['X=', 'X='],
      par: ['X=', 'Y='],
      des: ['X' + this.op],
      fuera: ['X' + m, 'X' + (m === '<' ? '>' : '≥')],
      dentro: ['X' + (m === '<' ? '>' : '≥'), 'X' + m],
      ident: [],
      many: [],
      no: [],
    }[this.vt];
  },
  respuesta() {
    const C = this.campos,
      V = C.map((_, i) => {
        if (!this.val[i]) throw CAS.MA('Syn ERROR');
        return CAS.parse(this.val[i]).e;
      }),
      N = V.map(v => CAS.tryN(v)),
      x = CAS.S('X');
    if (N.some(Number.isNaN)) throw CAS.MA();
    const R = i => CAS.rel(x, V[i], C[i][1]);
    return {
      a: () => ({ k: 'pts', P: N }),
      ab: () => ({ k: 'pts', P: N }),
      par: () => ({ k: 'par', x: N[0], y: N[1] }),
      des: () => ({ k: 'des', e: R(0) }),
      fuera: () => ({ k: 'des', e: { t: 'list', or: true, a: [R(0), R(1)] } }),
      dentro: () => ({ k: 'des', e: { t: 'chain', a: [V[0], x, V[1]], o: [C[1][1], C[1][1]] } }),
      ident: () => ({ k: 'ident' }),
      many: () => ({ k: 'many' }),
      no: () => ({ k: 'no' }),
    }[this.vt]();
  },
  // ---- solución automática: arma los pasos con las mismas órdenes del modo ALGEBRA ----
  preparar(m) {
    D.eqn = this.ecs.map(CAS.str);
    m.limpiar();
    D.casAns = D.eqn[0];
  },
  manual() {
    this.preparar(MANU);
    ponModo(MANU);
    MANU.ed.set(this.ecs.length > 1 ? 'rclAllEqn' : 'rclEqn(1)');
    MANU.calc(MANU.ed.s);
  },
  auto(met?: any) {
    if (this.t === 3 && !met) {
      ponModo(this);
      this.v = 'met';
      return;
    }
    this.met = met;
    ponModo(this);
    intento(() => {
      D.eqn = this.ecs.map(CAS.str);
      const P = [],
        X = CAS.S('X'),
        Y = CAS.S('Y'),
        real = D.cfg.resp;
      D.cfg.resp = 'Real';
      const paso = s => {
          const r = ALGT.ejecuta(s);
          P.push({ ...r, s });
          return r.nums[r.nums.length - 1];
        },
        ec = k => CAS.parse(D.eqn[k - 1], 'alg').e,
        txt1 = e => CAS.str(e),
        ult = () => P[P.length - 1].e;
      const lin = (e, v = X) => {
        const c = CAS.canon(CAS.CMD.expand(CAS.canon(e))),
          z = CAS.replace(c, v, CAS.N(0)),
          u = CAS.replace(c, v, CAS.N(1));
        return [CAS.simplify(CAS.add(u, CAS.neg(z))), CAS.simplify(z)];
      };
      const dist = k => txt1(CAS.canon(ec(k))) !== D.eqn[k - 1],
        simp = k => (dist(k) ? paso('simplify(eqn(' + k + '))') : k);
      const sumar = (k, q) => {
        const s = CAS.isNeg(q) ? '+' + txt1(CAS.neg(q)) : '-' + (q.t === '+' ? '(' + txt1(q) + ')' : txt1(q));
        return paso('simplify(eqn(' + paso('eqn(' + k + ')' + s) + '))');
      };
      const lineal = (k, v = X) => {
        // despeja v de la fórmula k
        if (ec(k).t !== '=') return k;
        if (/\(/.test(D.eqn[k - 1])) {
          if (
            txt1(CAS.canon(CAS.CMD.expand(CAS.canon(ec(k))))) !== txt1(CAS.canon(ec(k))) ||
            /\)×|×\(/.test(D.eqn[k - 1])
          )
            k = simp(paso('expand(eqn(' + k + '))'));
        }
        let e = ec(k),
          [a, b] = lin(e.l, v),
          [c, d] = lin(e.r, v);
        if (CAS.is0(a) && !CAS.is0(c)) {
          k = paso('exchange(eqn(' + k + '))');
          [a, b, c, d] = [c, d, a, b];
        }
        if (!CAS.is0(c)) {
          k = sumar(k, CAS.mul(c, v));
          a = CAS.simplify(CAS.add(a, CAS.neg(c)));
        }
        if (CAS.is0(a)) return k;
        if (!CAS.is0(b)) k = sumar(k, b);
        else if (dist(k)) k = simp(k);
        if (!CAS.is1(a)) {
          const p = paso(
            'eqn(' + k + ')÷' + (CAS.isNeg(a) || a.t !== 'n' || a.d !== 1n ? '(' + txt1(a) + ')' : txt1(a)),
          );
          k = paso('simplify(eqn(' + p + '))');
        }
        return k;
      };
      try {
        paso(this.ecs.length > 1 ? 'rclAllEqn' : 'rclEqn(1)');
        if (this.t < 2) {
          if (this.f === 5) {
            if (this.ex) {
              paso('exchange(eqn(1))');
            }
            const k0 = D.eqn.length,
              r = ALGT.ejecuta('absExpand(eqn(' + k0 + '))');
            P.push({ ...r, s: 'absExpand(eqn(' + k0 + '))' });
            if (r.e.t === 'chain') paso('solve(eqn(' + k0 + '))');
            else {
              const f = r.nums.map(k => lineal(k));
              const o = this.sol.e;
              if (this.t === 1 && o) paso('solve(eqn(' + k0 + '))');
            }
          } else lineal(1);
        } else if (this.t === 2) {
          let k = 1;
          if (this.ex) k = paso('exchange(eqn(1))');
          const a = this.coef[0];
          if (this.f === 0) {
            if (a !== 1) k = paso('simplify(eqn(' + paso('eqn(' + k + ')÷' + (a < 0 ? '(' + a + ')' : a)) + '))');
          } else if (this.f > 1) {
            const [, z] = [0, CAS.canon(ec(k)).r];
            if (!CAS.is0(z)) k = paso('simplify(eqn(' + paso('rewrite(eqn(' + k + '))') + '))');
            const q = CAS.canon(ec(k)),
              fa = CAS.CMD.factor(q);
            if (txt1(fa) !== txt1(q)) paso('factor(eqn(' + k + '))');
          }
          paso('solve(eqn(' + k + '))');
        } else if (met === 'SBSTIT') {
          const y1 = CAS.is0(lin(CAS.add(this.ecs[0].l, CAS.neg(this.ecs[0].r)), Y)[0]) ? 0 : 1;
          if (!y1) paso('solve({eqn(1),eqn(2)},{X,Y})');
          else {
            const k = lineal(1, Y),
              s = paso('substitute(eqn(2),eqn(' + k + '))');
            const x = lineal(s);
            const e = ec(x);
            if (CAS.str(e.l) === 'X' && !CAS.syms(e.r).size) paso('substitute(eqn(' + k + '),eqn(' + x + '))');
          }
        } else {
          const nor = k => {
            const e = CAS.canon(ec(k));
            if (CAS.syms(e.r).size || !CAS.is0(lin(CAS.replace(e.l, Y, CAS.N(0)))[1])) {
              k = paso('simplify(eqn(' + paso('rewrite(eqn(' + k + '))') + '))');
            }
            return k;
          };
          const p = nor(1),
            q = nor(2),
            cy = k => lin(CAS.replace(CAS.canon(ec(k)).l, X, CAS.N(0)), Y)[0],
            b1 = cy(p),
            b2 = cy(q),
            pr = z => (CAS.isNeg(z) ? '(' + txt1(z) + ')' : txt1(z));
          if (CAS.is0(b1) || CAS.is0(b2)) paso('solve({eqn(1),eqn(2)},{X,Y})');
          else {
            const mu = (k, m) => (CAS.is1(m) ? k : simp(paso('expand(eqn(' + paso('eqn(' + k + ')×' + pr(m)) + '))'))),
              m1 = mu(p, b2),
              m2 = mu(q, b1),
              r = paso('eqn(' + m1 + ')-eqn(' + m2 + ')'),
              x = lineal(paso('simplify(eqn(' + r + '))')),
              e = ec(x);
            if (CAS.str(e.l) === 'X' && !CAS.syms(e.r).size)
              lineal(paso('substitute(eqn(' + p + '),eqn(' + x + '))'), Y);
          }
        }
      } finally {
        D.cfg.resp = real;
      }
      P.forEach(p => (p.b = cuadro(p.e, p.nums)));
      this.P = P;
      this.n = 0;
      this.v = 'auto';
      ALGT.limpiar();
      this.ponePaso();
    });
  },
  ponePaso() {
    const p = this.P[this.n];
    ALGT.res = p;
    ALGT.ed.set(p.s);
    ALGT.ed.c = 0;
    ALGT.hecho = true;
    ALGT.foco = true;
    ALGT.sx = ALGT.sy = 0;
  },
  draw() {
    const cab = t => {
        rect(0, 0, W, 8, 1);
        chico(t, 3, 1, 0);
      },
      ecs = y => {
        for (const e of this.ecs) {
          const b = caja(e);
          b.d(1, y);
          y += b.h + 3;
        }
        return y;
      };
    if (this.v === 'tipo') {
      cab('TUTORIAL MODE');
      FORMAS.forEach(([n], i) => {
        const y = 14 + i * 10;
        if (i === this.t) rect(0, y - 1, W, 9, 1);
        txt(n, 4, y, i === this.t ? 0 : 1);
      });
      barra(['', '', '', '', '', '!EXE']);
    } else if (this.v === 'form') {
      cab(FORMAS[this.t][0]);
      const L = this.L,
        dos = this.t === 3,
        n = dos ? 2 : 5,
        p = Math.max(0, Math.min(this.f - (dos ? 0 : 3), L.length - n));
      for (let k = 0; k < n && k + p < L.length; k++) {
        const s = k + p === this.f,
          h = dos ? 20 : 9,
          y = 11 + k * (dos ? 22 : 9);
        if (s) rect(0, y - 1, W, dos ? 18 : 9, 1);
        this.gira(L[k + p]).forEach(([l, o, r], i) => txt(vista(l) + o + vista(r), 3, y + i * 8, s ? 0 : 1));
      }
      barra(['', '', '', this.t === 1 ? 'TYPE' : '', '', '!EXCH']);
    } else if (this.v === 'nueva') {
      cab('DEFINE');
      this.gira(this.plan).forEach(([l, o, r], i) => txt(vista(l) + o + vista(r), 3, 16 + i * 10));
      barra(['!RAND', '!INPUT', '!SMPL', '!SEED', '', '']);
    } else if (this.v === 'smpl') {
      cab('SAMPLE');
      this.M.forEach((m, i) => {
        const y = 11 + i * 9;
        if (i === this.i) rect(0, y - 1, W, 9, 1);
        txt(m.t.slice(0, 21), 2, y, i === this.i ? 0 : 1);
      });
    } else if (this.v === 'def') {
      ecs(3);
      barra([this.t === 3 ? '!1·COP' : '!L·COP', this.t === 3 ? '!2·COP' : '!R·COP', '', '!VRFY', '!MANU', '!AUTO']);
    } else if (this.v === 'met') {
      ecs(3);
      barra(['', '', '', '', '!SBSTIT', '!ADD·SU'].map((s, i) => (i === 4 ? '!SBST' : i === 5 ? '!AD·SU' : s)));
    } else if (this.v === 'vrfy') {
      let y = ecs(1) + 1;
      this.campos.forEach((c, i) => {
        const s = i === this.vi;
        if (s && !this.ed) rect(0, y - 1, W, 9, 1);
        txt(c, 1, y, s && !this.ed ? 0 : 1);
        if (s && this.ed) pintaEd(this.ed, 14, y, 1, this.ed.lineas(19).cu[0]);
        else txt(this.val[i], 13, y, s ? 0 : 1);
        y += 9;
      });
      if (!this.campos.length) txt({ ident: 'Identity', many: 'Many Solutions', no: 'No Solution' }[this.vt], 1, y);
      barra(['TYPE', '', '', '!MANU', '!AUTO', '!JUDG']);
    } else if (this.v === 'auto') {
      ALGT.pantalla();
      barra([
        this.n ? '!BACK' : '',
        '',
        '',
        '',
        this.t === 3 && this.met === 'SBSTIT' ? '!AD·SU' : '',
        this.n < this.P.length - 1 ? '!NEXT' : '',
      ]);
    }
  },
  ins(s) {
    if (this.v === 'vrfy' && this.campos.length) {
      this.ed = this.ed || new Ed();
      this.ed.ins(s);
    }
  },
  key(c) {
    const dy = { UP: -1, DOWN: 1 }[c] || 0,
      atras = {
        tipo: null,
        form: 'tipo',
        nueva: 'form',
        smpl: 'nueva',
        def: 'nueva',
        met: 'def',
        vrfy: 'def',
        auto: 'def',
      };
    if (c === 'EXIT' && !(this.v === 'vrfy' && this.ed)) {
      const a = atras[this.v];
      if (!a) return ir(MENU);
      this.v = a;
      return;
    }
    if (this.v === 'tipo') {
      this.t = (this.t + 4 + dy) % 4;
      if (c === 'EXE' || c === 'F6') {
        this.v = 'form';
        this.f = 0;
        this.ex = false;
      }
    } else if (this.v === 'form') {
      const n = this.L.length;
      this.f = (this.f + n + dy) % n;
      if (c === 'EXE') this.v = 'nueva';
      if (c === 'F4' && this.t === 1)
        abrirF(
          3,
          SIGNOS.map(s => [
            s,
            () => {
              this.sg = s;
            },
          ]),
        );
      if (c === 'F6') this.ex = !this.ex;
    } else if (this.v === 'nueva') {
      if (c === 'F1' || c === 'EXE') this.arma(this.azar(1 + Math.floor(Math.random() * 1e6)));
      if (c === 'F2') {
        const C = coefs(this.plan);
        formulario(
          'COEFFICIENTS',
          C.map(x => [x.toUpperCase(), 0]),
          (_, s) => {
            const v = s.map(q => {
              const e = CAS.parse(q).e;
              if (CAS.syms(e).size) throw CAS.MA();
              return CAS.isInt(e) ? Number(e.n) : CAS.str(e);
            });
            this.arma(v);
          },
          { exacto: true, barra: ['', '', '', '', '', '!EXE'] },
        );
      }
      if (c === 'F3') {
        this.M = [11, 12, 13, 14, 15].map(k => {
          const v = this.azar(k),
            C = coefs(this.plan),
            pon = q => q.replace(/Abs|[a-l]/g, m => (m === 'Abs' ? m : '(' + v[C.indexOf(m)] + ')'));
          return {
            v,
            t: this.gira(this.plan)
              .map(([l, o, r]) => CAS.str(CAS.parse(pon(l) + o + pon(r), 'alg').e).replace(/×/g, ''))
              .join(', '),
          };
        });
        this.i = 0;
        this.v = 'smpl';
      }
      if (c === 'F4')
        pedir('SEED (1-99)', s => {
          const n = evalNum(s);
          if (n % 1 || n < 1 || n > 99) throw CAS.MA('Arg ERROR');
          this.arma(this.azar(1000 + n));
        });
    } else if (this.v === 'smpl') {
      this.i = (this.i + 5 + dy) % 5;
      if (c === 'EXE') this.arma(this.M[this.i].v);
    } else if (this.v === 'def') {
      if (c === 'F1' || c === 'F2')
        intento(() => {
          const k = c === 'F1' ? 0 : 1;
          let e;
          if (this.t === 3) {
            e = CAS.solve(CAS.canon(this.ecs[k]), CAS.S('Y'));
            if (e.t !== '=') throw CAS.MA("Can't Solve");
            e = e.r;
          } else e = k ? this.ecs[0].r : this.ecs[0].l;
          const i = D.Y.findIndex(y => !y.s && !y.s2);
          if (i < 0) throw CAS.MA('Memory ERROR');
          const o = this.t === 1 ? (k ? CAS.GIRO[this.ecs[0].o] : this.ecs[0].o) : '=';
          D.Y[i] = { s: CAS.str(e), on: true, ty: 'Y' + (this.t === 1 && !k ? o : '=') };
          guardar();
          avisar('COPY Y' + (i + 1));
        });
      if (c === 'F4') this.verificar();
      if (c === 'F5') this.manual();
      if (c === 'F6') this.auto();
    } else if (this.v === 'met') {
      if (c === 'F5') this.auto('SBSTIT');
      if (c === 'F6') this.auto('ADD');
    } else if (this.v === 'vrfy') {
      const n = this.campos.length,
        fija = () => {
          if (this.ed && this.ed.t.length) this.val[this.vi] = this.ed.s;
          this.ed = null;
        };
      if (this.ed) {
        const e = this.ed;
        if (c === 'DEL') {
          e.del();
          return;
        }
        if (c === 'LEFT') return e.mover(-1);
        if (c === 'RIGHT') return e.mover(1);
        if (c === 'EXIT' || c === 'AC') {
          this.ed = null;
          return;
        }
      }
      if (c === 'EXE' || dy) {
        fija();
        if (n) this.vi = (this.vi + (dy || 1) + n) % n;
      }
      if (c === 'F1') {
        this.ed = null;
        abrirF(
          0,
          this.tiposSol().map(([r, k]) =>
            k === 'des'
              ? [
                  r,
                  SIGNOS.map(s => [
                    'X' + s + 'a',
                    () => {
                      this.vt = k;
                      this.op = s;
                      this.vi = 0;
                    },
                  ]),
                ]
              : [
                  r,
                  () => {
                    this.vt = k;
                    this.vi = 0;
                  },
                ],
          ),
        );
      }
      if (c === 'F4') this.manual();
      if (c === 'F5') this.auto();
      if (c === 'F6') {
        fija();
        intento(() => this.falla(this.juzga(this.respuesta())));
      }
    } else if (this.v === 'auto') {
      if ((c === 'F6' || c === 'EXE') && this.n < this.P.length - 1) {
        this.n++;
        this.ponePaso();
      } else if (c === 'F1' && this.n) {
        this.n--;
        this.ponePaso();
      } else if (c === 'F5' && this.t === 3 && this.met === 'SBSTIT') this.auto('ADD');
      else if (/^(UP|DOWN|LEFT|RIGHT)$/.test(c)) {
        const [mx, my] = ALGT.sobra;
        if (mx || my) ALGT.tecla(c);
      }
    }
  },
};
export const ALGT = new Algebra('TUTOR', 'aut', true);
