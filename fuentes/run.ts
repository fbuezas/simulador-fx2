// ---------- RUN·MAT ----------
import { BASIC } from './basic';
import { F57 } from './lcd';
import {
  L_ESYM,
  PREFN,
  abrirF,
  aviso,
  conPos,
  expan,
  insertar,
  intento,
  modo,
  opciones,
  ponCapa,
  ponModo,
  prefijos,
} from './interfaz';
import { Consola } from './consola';
import { L_ANGL, L_CALC, L_CPLX, L_HYP, L_LIST, L_MAT, L_NUM, L_PROB, L_SYBL, oOPTN, oPRGM, oVARS } from './listas';
import { CAS } from './cas';
import { barra } from './barra';
import { tb, vb } from './cajas';
import { D, K, enEng, entorno, fmt, guardar } from './datos';
import { Ed, FORMS, SUBS, trozos } from './editor';
import { MATS } from './matrices';
import { FMEM, memoF } from './algebra';
import { PRGM } from './prgm';

export const RUN = new Consola();
const fracTxt = q => {
  const n = q.n < 0n ? -q.n : q.n,
    g = q.n < 0n ? '-' : '';
  return g + (D.mixta && n > q.d ? n / q.d + '⌟' + (n % q.d) : String(n)) + '⌟' + q.d;
};
const aFrac = v => {
  const q = CAS.ratApprox(v, 99999, 1e-13);
  return q && q.d !== 1n && String(q.n).length + String(q.d).length <= 10 ? q : null;
};
Object.assign(RUN, {
  nom: 'RUN·MAT',
  calc(s) {
    if (/Prog "|[?◢⇒]/.test(s)) {
      this.pone(s, null);
      return PRGM.correr('RUN', s);
    }
    conPos(this.ed, s, () => {
      const x = expan(prefijos(s));
      let e, to;
      if (
        /List |Mat |[{}]|Dim |Seq\(|Sum |Prod |Cuml |Det |Trn |Identity |(?<!F)M(in|ax|ean|edian)\(|Augment\(/.test(x)
      )
        return this.listas(s, x);
      ({ e, to } = CAS.parse(x, true));
      if (e.t === 'fn' && /^(FM(in|ax)|Pol|Rec)$/.test(e.f)) return this.pares(s, e);
      const v = CAS.ev(e, entorno(), K());
      if (v.some(q => !Number.isFinite(q))) throw CAS.MA();
      if (
        v[1] &&
        D.cfg.cplx === 'Real' &&
        !CAS.has(e, 'i') &&
        !Array.isArray(D.ans) &&
        !Object.values(D.vars).some(Array.isArray)
      )
        throw CAS.MA('Non-Real ERR');
      const r = v[1] ? v : v[0],
        eraF = this.frac && s.includes('Ans');
      D.ans = r;
      if (to) D.vars[to] = r;
      this.frac = false;
      let b = fmt(r);
      if ((s.includes('⌟') || eraF) && !v[1] && !s.includes('.')) {
        const q = aFrac(r);
        if (q) {
          b = fracTxt(q);
          this.frac = true;
        }
      }
      this.pone(s, tb(b));
      guardar();
    });
  },
  listas(s, x) {
    // listas y matrices: las resuelve el intérprete de programas
    const out = [],
      P = PRGM.host(),
      h = {
        vars: P.vars,
        listas: P.listas,
        matrices: P.matrices,
        ventana: P.ventana,
        grafico: P.grafico,
        formato: P.formato,
        formatoModo: P.formatoModo,
        ans: D.ans,
        angulo: K(),
        lee: P.lee,
        pone: P.pone,
        formula: P.formula,
        leeForm: P.leeForm,
        print: t => out.push(String(t)),
        printDer: t => out.push(String(t)),
        locate() {},
        cls() {},
        getkey: () => 0,
        programa: () => null,
      };
    const g = BASIC.ejecutar(BASIC.compilar(x), h);
    let r,
      t0 = Date.now();
    do {
      r = g.next();
      if (Date.now() - t0 > 8000) throw CAS.MA('Time ERROR');
    } while (!r.done);
    if (r.value && r.value.ultimo !== null && r.value.ultimo !== undefined) {
      D.ans = r.value.ultimo;
      out.push(fmt(D.ans));
    }
    if (!out.length) out.push('Done');
    const L = out.flatMap(t => t.split('\n')).map(tb),
      w = Math.max(...L.map(b => b.w));
    this.frac = false;
    this.pone(s, L.length === 1 ? L[0] : { ...vb(L), w });
    guardar();
  },
  pares(s, e) {
    const A = e.a,
      E = entorno(),
      k = K(),
      n = i => {
        if (!A[i]) throw CAS.MA('Arg ERROR');
        const v = CAS.evr(A[i], E, k);
        if (!Number.isFinite(v)) throw CAS.MA();
        return v;
      };
    let a, b, N;
    if (e.f === 'Pol') {
      a = Math.hypot(n(0), n(1));
      b = Math.atan2(n(1), n(0)) / k;
      N = ['r=', 'θ='];
    } else if (e.f === 'Rec') {
      a = n(0) * Math.cos(n(1) * k);
      b = n(0) * Math.sin(n(1) * k);
      N = ['X=', 'Y='];
    } else {
      const g = e.f === 'FMin' ? -1 : 1,
        f = CAS.comp(A[0], E, k),
        i0 = n(1),
        i1 = n(2),
        m = 400;
      if (!(i1 > i0)) throw CAS.MA('Arg ERROR');
      let q = i0;
      for (let i = 1; i <= m; i++) {
        const x = i0 + ((i1 - i0) * i) / m;
        if (g * f(x) > g * f(q)) q = x;
      }
      let l = Math.max(i0, q - (i1 - i0) / m),
        r = Math.min(i1, q + (i1 - i0) / m);
      for (let i = 0; i < 90; i++) {
        const u = l + (r - l) * 0.382,
          v = l + (r - l) * 0.618;
        if (g * f(u) < g * f(v)) l = u;
        else r = v;
      }
      a = (l + r) / 2;
      const z = Math.round(a * 1e6) / 1e6;
      if (Math.abs(f(z) - f(a)) < 1e-11 * (1 + Math.abs(f(a)))) a = z;
      b = f(a);
      N = ['X=', 'Y='];
    }
    const lim0 = v => (Math.abs(v) < 1e-14 ? 0 : v);
    D.ans = lim0(a);
    this.frac = false;
    this.pone(s, vb([tb(N[0] + fmt(lim0(a))), tb(N[1] + fmt(lim0(b)))]));
    guardar();
  },
  dms() {
    if (this.ed.t.length) this.calc(this.ed.s);
    const u = this.it[this.it.length - 1];
    if (!u || typeof D.ans !== 'number' || aviso) return;
    const c = Math.round(Math.abs(D.ans) * 360000);
    if (c > 1e14) return;
    const g = Math.floor(c / 360000),
      m = Math.floor((c % 360000) / 6000),
      q = (c % 6000) / 100;
    u.caja = tb((D.ans < 0 && c ? '-' : '') + g + '°' + m + "'" + q + '"');
  },
  verFrac(cambia) {
    const u = this.it[this.it.length - 1];
    if (!u || typeof D.ans !== 'number' || this.ed.t.length) return false;
    if (cambia) D.mixta = !D.mixta;
    const q = aFrac(D.ans);
    if (!q) return true;
    if (this.frac && !cambia) {
      u.caja = tb(fmt(D.ans));
      this.frac = false;
    } else {
      u.caja = tb(fracTxt(q));
      this.frac = true;
    }
    guardar();
    return true;
  },
  ins(s) {
    if (s === '⌟' && this.verFrac(false)) return;
    Consola.prototype.ins.call(this, s);
  },
  draw() {
    this.dibujar();
    barra(['!MAT']);
  },
  key(c) {
    if (c === 'F1') {
      MATS.vuelve = this;
      ponModo(MATS);
      return;
    }
    if (c === 'OPTN') return oOPTN();
    if (c === 'VARS') return oVARS();
    if (c === 'PRGM') return oPRGM();
    if (c === 'FD') return void this.verFrac(true);
    this.tecla(c);
  },
});

// Lo propio de RUN·MAT, según una calculadora real: menús OPTN y VARS, ENG, y las bases Dec, Hex, Bin y Oct.

// ---------- menús ----------
// E-SYM: las letras anchas son prefijos de unidades, distintas de las variables: 25ｋ vale 25×10³
for (const [k, e] of Object.entries(PREFN)) {
  const q = k === 'Ｅ\uFE00' ? 'ᴱ' : k,
    l = q === 'ᴱ' ? 'E' : q === 'µ' ? q : String.fromCharCode(q.charCodeAt(0) - 0xfee0);
  if (q !== k) {
    PREFN[q] = e;
    delete PREFN[k];
  }
  if (q !== 'µ') F57[q] = F57[l];
  L_ESYM.push([l, q]);
}
const L_NUMR = [...L_NUM, ['E-SYM', L_ESYM]];
const L_FN = () => ['Y', 'r', 'Xt', 'Yt', 'X'].map(c => [c + 'n', SUBS.map(n => c + n)]);
// Dibujo e imágenes: también en el OPTN del editor de programas
export const M_GRAF = [
  [
    'SKTCH',
    [
      'Cls',
      [
        'PLOT',
        [
          ['On', 'PlotOn '],
          ['Off', 'PlotOff '],
          ['Change', 'PlotChg '],
          ['Plot', 'Plot '],
        ],
      ],
      ['LINE', [['F-Line', 'F-Line '], 'Line']],
      [
        'GRPH',
        [
          ['Y=', 'Graph Y='],
          ['∫dx', 'Graph ∫('],
        ],
      ],
      ['Text', 'Text '],
      [
        'PIXL',
        [
          ['On', 'PxlOn '],
          ['Off', 'PxlOff '],
          ['Change', 'PxlChg '],
          ['Test', 'PxlTest('],
        ],
      ],
      ['Tangnt', 'Tangent '],
      ['Normal', 'Normal '],
      ['Invrse', 'Inverse '],
      ['Circle', 'Circle '],
      ['Vert', 'Vertical '],
      ['Horz', 'Horizontal '],
    ],
  ],
  [
    'PICT',
    [
      ['Store', 'StoPict '],
      ['Recall', 'RclPict '],
    ],
  ],
];
const oOPTNR = () =>
  opciones([
    [
      ['LIST', L_LIST],
      ['MAT', L_MAT],
      ['CPLX', L_CPLX],
      ['CALC', L_CALC],
      ['NUM', L_NUMR],
    ],
    [
      ['PROB', [...L_PROB, ['P(', 'Ρ('], ['Q(', 'Ԛ('], ['R(', 'Ʀ('], ['t(', 't(']]],
      ['HYP', L_HYP],
      ['ANGL', L_ANGL],
      [
        'STAT',
        [
          ['\uE012', '\uE012'],
          ['ŷ', 'ŷ'],
        ],
      ],
      ['FMEM', FMEM()],
    ],
    [
      [
        'ZOOM',
        [
          ['Factor', 'Factor '],
          ['Auto', 'ZoomAuto'],
        ],
      ],
      ...M_GRAF,
      ['SYBL', L_SYBL],
      ["°'''", () => RUN.gms()],
    ],
    [
      ["←°'''", () => RUN.decimal()],
      ['ENG', () => RUN.eng(-1)],
      ['←ENG', () => RUN.eng(1)],
    ],
  ]);
const oVARSR = () =>
  opciones([
    [
      [
        'V-WIN',
        [
          ['Xmin', 'Xmin'],
          ['Xmax', 'Xmax'],
          ['Xscale', 'Xscl'],
          ['Ymin', 'Ymin'],
          ['Ymax', 'Ymax'],
          ['Yscale', 'Yscl'],
          'Tθmin',
          'Tθmax',
          'Tθptch',
        ],
      ],
      [
        'FACT',
        [
          ['Xfact', 'Xfct'],
          ['Yfact', 'Yfct'],
        ],
      ],
      [
        'STAT',
        [
          'n',
          ['X', ['\uE010', 'Σx', 'Σx²', 'xσn', 'xσn\uE015', 'minX', 'maxX']],
          ['Y', ['\uE011', 'Σy', 'Σy²', 'Σxy', 'yσn', 'yσn\uE015', 'minY', 'maxY']],
          ['GRAPH', ['a', 'b', 'c', 'd', ['e', 'ｅ'], ['r', 'ｒ'], 'Q₁', 'Med', 'Q₃', 'Mod']],
          ['PTS', ['x₁', 'y₁', 'x₂', 'y₂', 'x₃', 'y₃']],
        ],
      ],
      ['GRPH', L_FN()],
      [
        'DYNA',
        [
          ['Start', 'D Start'],
          ['End', 'D End'],
          ['Pitch', 'D pitch'],
        ],
      ],
    ],
    [
      [
        'TABL',
        [
          ['Start', 'F Start'],
          ['End', 'F End'],
          ['Pitch', 'F pitch'],
          ['Result', 'F Result'],
        ],
      ],
      [
        'RECR',
        [
          ['FORM', ['a', 'b', 'c'].flatMap(c => ['ₙ', 'ₙ₊₁', 'ₙ₊₂'].map(q => c + q))],
          [
            'RANGE',
            [
              ['R-Strt', 'R Start'],
              ['R-End', 'R End'],
              ...['a', 'b', 'c'].flatMap(c => ['₀', '₁', '₂'].map(q => c + q)),
              ...['a', 'b', 'c'].map(c => [c + 'ₙStrt', c + 'ₙStart']),
            ],
          ],
          ['Result', 'R Result'],
        ],
      ],
      [
        'EQUA',
        [
          ['S-Rslt', 'Sim Result'],
          ['S-Coef', 'Sim Coef'],
          ['P-Rslt', 'Ply Result'],
          ['P-Coef', 'Ply Coef'],
        ],
      ],
    ],
  ]);
// Lo que se guarda de EQUA para VARS: matrices de coeficientes y soluciones
export const eqGuarda = (k, coef, sol) => {
  const n = e => {
    const v = CAS.ev(e, entorno(), K());
    return v[1] ? v : v[0];
  };
  try {
    D.eqres = { ...D.eqres, [k + ' Coef']: coef.map(f => f.map(n)), [k + ' Result']: sol.map(s => [n(s)]) };
    guardar();
  } catch (e) {
    if (!e.casio) throw e;
  }
};

// ---------- ENG y grados, minutos y segundos ----------
// El exponente es múltiplo de 3. Con Eng puesto en SET UP va el símbolo (900m); si no, la potencia (900ᴇ-03)
const PREF = 'fpnµm kMGTPE',
  exp3 = v => Math.floor(Math.log10(Math.abs(v)) / 3 + 1e-12);
const engTxt = (v, k) => {
  const m = String(+(v / 1000 ** k).toPrecision(10));
  if (/e/.test(m)) return null;
  const p = PREF[k + 5];
  return enEng() && p ? m + p.trim() : m + 'ᴇ' + (k < 0 ? '-' : '+') + String(Math.abs(k * 3)).padStart(2, '0');
};
Object.assign(RUN, {
  ultimo() {
    if (this.ed.t.length) this.calc(this.ed.s);
    const u = this.it[this.it.length - 1];
    return !aviso && modo === this && u && u.caja && typeof D.ans === 'number' && D.base === 'Comp' ? u : null;
  },
  eng(d) {
    const u = this.ultimo();
    if (!u || !D.ans) return;
    const n = exp3(D.ans),
      k = u.k3 === undefined ? (enEng() ? n + d : d < 0 ? n : n + 1) : u.k3 + d,
      s = engTxt(D.ans, k);
    if (s === null || s.length > 21) return;
    u.k3 = k;
    u.caja = tb(s);
    this.frac = false;
  },
  // Con algo escrito pone el signo que sigue (°, ' o "); si no, pasa el último resultado a grados, minutos y segundos
  gms() {
    const t = this.ed.t;
    if (!t.length) return this.dms();
    const q = t
      .slice(0, this.ed.c)
      .filter(c => '°\'"+-×÷(),'.includes(c))
      .pop();
    insertar(q === '°' ? "'" : q === "'" ? '"' : '°');
  },
  decimal() {
    const u = this.ultimo();
    if (u) {
      delete u.k3;
      u.caja = tb(fmt(D.ans));
      this.frac = false;
    }
  },
});

// ---------- bases ----------
// Enteros de 32 bits (16 en binario) con signo. Las cifras A a F del hexadecimal son otras que las variables: Ａ a Ｆ
const BASES = { Dec: 10, Hex: 16, Bin: 2, Oct: 8 },
  HEXA = 'ＡＢＣＤＥＦ',
  CIFRAS = '0123456789' + HEXA,
  PREB = { d: 'Dec', h: 'Hex', b: 'Bin', o: 'Oct' };
[
  '.###.##..###..########..###..###..#',
  '####.##..###..#####.##..###..#####.',
  '.###.##..###...##...##...##..#.###.',
  '###..##.#.##..###..###..###.#.###..',
  '#######...##...####.##...##...#####',
  '#######...##...####.##...##...##...',
].forEach((g, i) => {
  F57[HEXA[i]] = [0, 1, 2, 3, 4].map(x =>
    [0, 1, 2, 3, 4, 5, 6].reduce((s, y) => s | (+(g[y * 5 + x] === '#') << y), 0),
  );
});
const baVal = (s, b) => {
  const B = BASES[b],
    v = [...s].reduce((a, c) => {
      const k = CIFRAS.indexOf(c);
      if (k < 0 || k >= B) throw CAS.MA('Syn ERROR');
      return a * B + k;
    }, 0),
    n = b === 'Bin' ? 16 : 32;
  if (v >= 2 ** (b === 'Dec' ? 31 : n)) throw CAS.MA('Syn ERROR');
  return b !== 'Dec' && v >= 2 ** (n - 1) ? v - 2 ** n : v;
};
const baCabe = (v, b = D.base) => {
  const m = b === 'Bin' ? 2 ** 15 : 2 ** 31;
  if (!Number.isFinite(v) || v < -m || v >= m) throw CAS.MA();
  return Math.trunc(v) + 0;
};
const baTxt = (v, b = D.base) => {
  v = baCabe(v, b);
  if (b === 'Dec') return String(v);
  const n = b === 'Bin' ? 16 : 32;
  return [...(v < 0 ? v + 2 ** n : v).toString(BASES[b]).padStart({ Bin: 16, Oct: 11, Hex: 8 }[b], '0')]
    .map(c => (c > '9' ? HEXA['abcdef'.indexOf(c)] : c))
    .join('');
};
// Neg y Not, después × ÷, + -, and, y al final or xor xnor
function baCalc(s) {
  const no = () => {
      throw CAS.MA('Syn ERROR');
    },
    T = s.match(/xnor|xor|and|or|Neg |Not |Ans|[dhbo]?[0-9Ａ-Ｆ]+|[A-Zrθ]|[-+×÷()→]|▶(?:Dec|Hex|Bin|Oct)|\S/g) || [];
  let i = 0;
  const vari = v => {
    const x = v === 'Ans' ? D.ans : D.vars[v] || 0;
    if (typeof x !== 'number') throw CAS.MA();
    return baCabe(x);
  };
  const nivel = (sub, F) => () => {
    let a = sub();
    while (F[T[i]]) {
      const f = F[T[i++]];
      a = baCabe(f(a, sub()));
    }
    return a;
  };
  const uno = () => {
    const t = T[i++];
    if (t === undefined) no();
    if (t === '(') {
      const v = todo();
      if (i < T.length && T[i++] !== ')') no();
      return v;
    }
    if (t === 'Neg ' || t === '-') return baCabe(-imp());
    if (t === '+') return imp();
    if (t === 'Not ') return ~imp();
    if (t === 'Ans' || /^[A-Zrθ]$/.test(t)) return vari(t);
    const m = /^([dhbo]?)([0-9Ａ-Ｆ]+)$/.exec(t);
    if (!m) no();
    return baVal(m[2], m[1] ? PREB[m[1]] : D.base);
  };
  const imp = () => {
    let v = uno();
    while (T[i] === '(' || T[i] === 'Ans' || /^[A-Zrθ]$/.test(T[i] || '')) v = baCabe(v * uno());
    return v;
  }; // 1A, 2(3): producto sin signo
  const pro = nivel(imp, {
      '×': (a, b) => a * b,
      '÷': (a, b) => {
        if (!b) throw CAS.MA();
        return Math.trunc(a / b);
      },
    }),
    sum = nivel(pro, { '+': (a, b) => a + b, '-': (a, b) => a - b }),
    y = nivel(sum, { and: (a, b) => a & b }),
    todo = nivel(y, { or: (a, b) => a | b, xor: (a, b) => a ^ b, xnor: (a, b) => ~(a ^ b) });
  let v,
    b = D.base;
  if (T.length === 1 && T[0][0] === '▶') {
    v = vari('Ans');
  } else v = todo();
  if (T[i] === '→') {
    const n = T[++i];
    i++;
    if (!/^[A-Zrθ]$/.test(n || '')) no();
    D.vars[n] = v;
  }
  if (T[i] && T[i][0] === '▶') b = T[i++].slice(1);
  if (i < T.length) no();
  return { v, b };
}
const L_BASE = [
  ['d~o', ['d', 'h', 'b', 'o']],
  ['LOGIC', [['Neg', 'Neg '], ['Not', 'Not '], 'and', 'or', 'xor', 'xnor']],
  ['DISP', ['▶Dec', '▶Hex', '▶Bin', '▶Oct']],
  ['SYBL', L_SYBL],
];
const runCalc = RUN.calc,
  runKey = RUN.key,
  runDraw = RUN.draw,
  runIns = RUN.ins,
  DATOB = new Set(BASIC.DATOS);
RUN.calc = function (s) {
  if (D.base !== 'Comp')
    return void conPos(this.ed, s, () => {
      const { v, b } = baCalc(s);
      D.ans = v;
      this.frac = false;
      this.pone(s, tb(baTxt(v, b)));
      guardar();
    });
  if (s.includes('ƒ')) {
    const x = intento(() => memoF(s));
    if (x === undefined) return;
    const u = this.it[this.it.length - 1];
    runCalc.call(this, x);
    const w = this.it[this.it.length - 1];
    if (w !== u) {
      w.s = s;
      w.nl = new Ed(s).lineas().L.length;
    }
    return;
  }
  if (!/"/.test(s) && !BASIC.esOrden(s) && trozos(s).some(t => DATOB.has(t) || FORMS.includes(t)))
    return void conPos(this.ed, s, () => this.listas(s, expan(s))); // variables que guardan los otros modos
  runCalc.call(this, s);
};
RUN.ins = function (s) {
  if (D.base === 'Comp') return runIns.call(this, s);
  const k = ['X', 'log ', 'ln ', 'sin ', 'cos ', 'tan '].indexOf(s);
  if (k >= 0) s = HEXA[k];
  if (/^([0-9Ａ-Ｆ]|[A-Zrθdhbo]|[-+×÷()→]|Neg |Not |and|or|xor|xnor|Ans|▶\S+)$/.test(s) || L_SYBL.includes(s))
    Consola.prototype.ins.call(this, s);
};
RUN.draw = function () {
  if (D.base === 'Comp') return runDraw.call(this);
  this.dibujar();
  barra(L_BASE.map(x => x[0]));
};
RUN.key = function (c, id) {
  if (D.base !== 'Comp') {
    const k = /^F[1-4]$/.test(c) ? c[1] - 1 : -1;
    if (k >= 0) return abrirF(k, L_BASE[k][1]);
    if (['OPTN', 'VARS', 'FD', 'F5', 'F6'].includes(c)) return;
  }
  if (c === 'OPTN') return oOPTNR();
  if (c === 'VARS') return oVARSR();
  runKey.call(this, c, id);
  if (modo !== this) ponCapa(null); // un gráfico o un programa no usan esa barra
};
