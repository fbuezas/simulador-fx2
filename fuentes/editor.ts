// ---------- editor de línea ----------
// Cómo se ve cada pieza: la exponencial es una e sin ^, y la unidad imaginaria, una i gruesa
import { BASIC } from './basic';
import { FXV } from './version';
import { W } from './resolucion';
import { chico, px, rect, txt } from './lcd';
import { zonaEd } from './pantalla';
import { PRGMed, alpha, menu, shift } from './interfaz';

const visto = (t, a = '', b = '') =>
  t === 'e^'
    ? 'e'
    : t[0] === 'ƒ'
      ? 'fn' + t.slice(1)
      : t === 'i' && !/^[a-zé-ú]$/.test(a) && !/^[a-zé-ú]$/.test(b)
        ? 'ⅈ'
        : t;
export class Ed {
  c: any;
  t: any;
  pisar: any;
  constructor(s = '') {
    this.set(s);
    this.pisar = false;
  }
  set(s) {
    this.t = typeof s === 'string' ? trozos(s) : s.slice();
    this.c = this.t.length;
    return this;
  }
  get s() {
    return this.t.join('');
  }
  vista(a, b) {
    return this.t
      .map((t, i) => visto(t, this.t[i - 1], this.t[i + 1]))
      .slice(a, b)
      .join('');
  }
  ins(x) {
    if (this.pisar && this.c < this.t.length) this.t.splice(this.c, 1, x);
    else this.t.splice(this.c, 0, x);
    this.c++;
  }
  del() {
    if (this.c) this.t.splice(--this.c, 1);
    else this.t.shift();
  }
  mover(d) {
    this.c = Math.max(0, Math.min(this.t.length, this.c + d));
  }
  lineas(n = 21) {
    const L = [''];
    let cu = [0, 0];
    this.t.forEach((t, i) => {
      if (i === this.c) cu = [L.length - 1, L[L.length - 1].length];
      if (t === '\n') {
        L[L.length - 1] += '\n';
        L.push('');
        return;
      }
      for (const ch of visto(t, this.t[i - 1], this.t[i + 1])) {
        if (L[L.length - 1].length >= n) L.push('');
        L[L.length - 1] += ch;
      }
    });
    if (this.c === this.t.length) cu = [L.length - 1, L[L.length - 1].length];
    if (cu[1] >= n) {
      cu = [cu[0] + 1, 0];
      if (!L[cu[0]]) L.splice(cu[0], 0, '');
    }
    return { L, cu };
  }
  // Posición más cercana a la fila f y la columna q, con el mismo corte de renglones que lineas()
  cerca(f, q, n = 21) {
    let y = 0,
      x = 0,
      m = 0,
      mejor = Infinity;
    for (let i = 0; ; i++) {
      const c = x >= n,
        d = Math.abs(y + +c - f) * 1000 + Math.abs((c ? 0 : x) - q);
      if (d < mejor) {
        mejor = d;
        m = i;
      }
      if (i === this.t.length) return m;
      for (const ch of visto(this.t[i])) {
        if (ch === '\n') {
          y++;
          x = 0;
        } else {
          if (x >= n) {
            y++;
            x = 0;
          }
          x++;
        }
      }
    }
  }
  vert(d) {
    const p = this.lineas().cu,
      o = this.c;
    for (let k = 0; k < 400; k++) {
      const a = this.c;
      this.mover(d);
      const q = this.lineas().cu;
      if (this.c === a) break;
      if (q[0] === p[0] + d && (d > 0 ? q[1] >= p[1] : q[1] <= p[1])) return;
      if ((q[0] - p[0]) * d > 1) {
        this.mover(-d);
        return;
      }
    }
    if (this.lineas().cu[0] === p[0]) this.c = o;
  }
}
const TROZOS = [
  'asinh ',
  'acosh ',
  'atanh ',
  'asin ',
  'acos ',
  'atan ',
  'sinh ',
  'cosh ',
  'tanh ',
  'sin ',
  'cos ',
  'tan ',
  'log ',
  'ln ',
  'Abs ',
  'Intg ',
  'Int ',
  'Frac ',
  '³√',
  'clearVarAll',
  'rclAllEqn',
  'rclEqn(',
  'eqn(',
  'denominator(',
  'numerator(',
  'andConnect(',
  'absExpand(',
  'substitute(',
  'trigToExp(',
  'expToTrig(',
  'eliminate(',
  'exchange(',
  'simplify(',
  'collect(',
  'combine(',
  'rewrite(',
  'arrange(',
  'replace(',
  'tExpand(',
  'tCollect(',
  'cExpand(',
  'tanLine(',
  'tangent(',
  'getRight(',
  'getLeft(',
  'rFactor(',
  'invert(',
  'expand(',
  'factor(',
  'approx(',
  'approx ',
  'arcLen(',
  'taylor(',
  'clear(',
  'solve(',
  'subst(',
  'diff(',
  'lim(',
  'gcd(',
  'lcm(',
  'sign(',
  'Π(',
  'List→Mat(',
  'List→Vect ',
  'Mat→List(',
  'Mat→Vect(',
  'Vect→List ',
  'Vect→Mat(',
  'Variance ',
  'Augment(',
  'SubList(',
  'Percent ',
  'Identity ',
  'StdDev ',
  'Median(',
  'SubMat(',
  'CrossP(',
  'ΔList ',
  'Angle(',
  'SortA(',
  'SortD(',
  'EigVc ',
  'EigVl ',
  'UnitV ',
  'Ident ',
  'Mean(',
  'Prod ',
  'Cuml ',
  'Fill(',
  'Norm ',
  'Rref ',
  'Diag ',
  'Swap ',
  '*Row+(',
  '*Row(',
  'Row+(',
  'DotP(',
  'List ',
  'Dim ',
  'Min(',
  'Max(',
  'Sum ',
  'Seq(',
  'Det ',
  'Ref ',
  'Trn ',
  'Mat ',
  'LU(',
  'Prog "',
  'd²/dx²(',
  'FMin(',
  'FMax(',
  'Conjg(',
  'Solve(',
  'Arg(',
  'ReP(',
  'ImP(',
  'Pol(',
  'Rec(',
  'd/dx(',
  'asinh(',
  'acosh(',
  'atanh(',
  'asin(',
  'acos(',
  'atan(',
  'sinh(',
  'cosh(',
  'tanh(',
  'sin(',
  'cos(',
  'tan(',
  'log(',
  'ln(',
  '³√(',
  '√(',
  '∫(',
  'Σ(',
  'Abs(',
  'Int(',
  'Frac(',
  'Intg(',
  'Rnd(',
  '⁻¹',
  'Ans',
  'nCr',
  'nPr',
  'Ran#',
  'Xmin',
  'Xmax',
  'Xscl',
  'Ymin',
  'Ymax',
  'Yscl',
  'Y₁₀',
  'Y₁₁',
  'Y₁₂',
  'Y₁₃',
  'Y₁₄',
  'Y₁₅',
  'Y₁₆',
  'Y₁₇',
  'Y₁₈',
  'Y₁₉',
  'Y₂₀',
  'Y₁',
  'Y₂',
  'Y₃',
  'Y₄',
  'Y₅',
  'Y₆',
  'Y₇',
  'Y₈',
  'Y₉',
];
// Palabras de los programas, tal como las insertan los menús; van enteras en el editor
export const SUBS = Array.from({ length: 20 }, (_, i) => [...String(i + 1)].map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join(''));
const PROGR = BASIC.PALABRAS.filter(w => w.length > 1).flatMap(w =>
  /^(To|Step|And|Or|Xor)$/.test(w)
    ? [' ' + w + ' ']
    : /^(Orange|Green|Blue|Not|If|Then|Else|For|While|LpWhile|Lbl|Goto|Isz|Dsz|Locate|ViewWindow|Plot|F-Line|Circle|PlotO.*|PlotChg|Pxl(On|Off|Chg)|Vertical|Horizontal|Text|Fix|Sci|Norm|ClrList|ClrMat|Tangent|Normal|Inverse|Swap|\*?Row\+?|\*Row|Sto.*|Rcl.*|BG-Pict|VarList|File|D Var|. Sel(On|Off)|DrawWeb|[12]-Variable|S-Gph.|.*Reg|Med-MedLine|Percent)$/.test(
          w,
        )
      ? [w + ' ', w]
      : /^(PxlTest|Send|Receive|List→Mat|Mat→List)$/.test(w)
        ? [w + '(']
        : /^(Graph|Prog|nPr|nCr)$/.test(w)
          ? []
          : [w],
);
export const GRAPHS = [
    'Graph Y=',
    'Graph r=',
    'Graph (X,Y)=(',
    'Graph X=',
    'Graph Y>',
    'Graph Y<',
    'Graph Y≥',
    'Graph Y≤',
    'Graph ∫(',
  ],
  FORMS = ['r', 'Xt', 'Yt', 'X'].flatMap(c => SUBS.map(n => c + n));
export const CATAL = TROZOS.concat(
  PROGR.filter(
    w => (FXV > 2 || !/^(Orange|Green|Blue)\b/.test(w)) && !TROZOS.some(t => t.replace(/[ (]$/, '') === w.trim()),
  ),
  GRAPHS,
); // lo que muestra CATALOG
TROZOS.splice(
  0,
  TROZOS.length,
  ...[...new Set([...TROZOS, ...PROGR, ...GRAPHS, ...FORMS, 'e^'])].sort((a, b) => b.length - a.length),
);
export const trozos = s => {
  const o = [];
  for (let i = 0; i < s.length;) {
    const w = TROZOS.find(t => s.startsWith(t, i)) || s[i];
    o.push(w);
    i += w.length;
  }
  return o;
};
export let parpadeo = true;
export function pintaEd(ed, x0, y0, filas, primera = 0) {
  let { L, cu } = ed.lineas(Math.floor((W - x0) / 6)),
    corrido = null;
  if (filas === 1) {
    const n = Math.floor((W - x0) / 6),
      k = ed.vista(0, ed.c).length,
      d = Math.max(0, k - n + 1);
    L = [ed.vista().slice(d, d + n)];
    cu = [0, k - d];
    primera = 0;
    corrido = d;
  }
  zonaEd(ed, x0, y0, filas, primera, corrido);
  for (let i = 0; i < filas; i++) {
    const l = L[i + primera];
    if (l !== undefined) txt(l.replace('\n', PRGMed() ? '\n' : ''), x0, y0 + i * 8, 1, y0 + filas * 8);
  }
  if (parpadeo && !menu) {
    const y = y0 + (cu[0] - primera) * 8,
      x = x0 + cu[1] * 6;
    if (y >= y0 && y < y0 + filas * 8) {
      if (alpha) {
        rect(x, y, 5, 7, 1);
        chico('A', x + 1, y + 1, 0);
      } else if (shift) {
        rect(x, y, 5, 7, 1);
        chico('S', x + 1, y + 1, 0);
      } else if (ed.pisar) rect(x, y + 6, 5, 1, 1);
      else {
        const k = ed.c < ed.t.length ? 1 : 0,
          a = x - k,
          b = x + 4 + k,
          u = y - k,
          v = y + 6 + k;
        for (const [p, q] of [
          [a, 1],
          [b, -1],
        ])
          for (const [r, s] of [
            [u, 1],
            [v, -1],
          ]) {
            px(p, r);
            px(p + q, r);
            px(p, r + s);
          }
      }
    }
  }
  return { L, cu };
}

// Para cambiarlas desde otro módulo
export const ponParpadeo = v => (parpadeo = v);
