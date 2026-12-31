import type { Caja } from './tipos';
import { W } from './resolucion';
import { CAS } from './cas';
import { chico, linea, px, txt } from './lcd';
import { fmt } from './datos';

// lin: los renglones de texto, si es solo eso. Alcanza para guardarla y volver a armarla (deRenglones)
export const tb = (s: string): Caja => ({ w: s.length * 6, h: 7, a: 3, d: (x, y) => txt(s, x, y), lin: [s] });
export const hb = (...L) => {
  L = L.filter(Boolean);
  const a = Math.max(...L.map(b => b.a)),
    h = a + Math.max(...L.map(b => b.h - b.a));
  return {
    w: L.reduce((s, b) => s + b.w, 0),
    h,
    a,
    d: (x, y) => {
      for (const b of L) {
        b.d(x, y + a - b.a);
        x += b.w;
      }
    },
  };
};
export const vb = (L): Caja => {
  const w = Math.max(...L.map(b => b.w));
  return {
    w,
    lin: L.every(b => b.lin && b.lin.length === 1) ? L.map(b => b.lin[0]) : undefined,
    h: L.reduce((s, b) => s + b.h + 2, -2),
    a: 3,
    d: (x, y) => {
      for (const b of L) {
        b.d(x, y);
        y += b.h + 2;
      }
    },
  };
};
export let fr = (n, d) => {
  const w = Math.max(n.w, d.w) + 2;
  return {
    w: w + 1,
    h: n.h + d.h + 3,
    a: n.h + 1,
    d: (x, y) => {
      n.d(x + ((w - n.w + 1) >> 1), y);
      for (let i = 0; i < w; i++) px(x + i, y + n.h + 1);
      d.d(x + ((w - d.w + 1) >> 1), y + n.h + 3);
    },
  };
};
const sup = (b, e) => {
  const k = e.h - 3;
  return {
    w: b.w + e.w,
    h: b.h + k,
    a: b.a + k,
    d: (x, y) => {
      b.d(x, y + k);
      e.d(x + b.w, y);
    },
  };
};
export let raiz = (c, i) => ({
  w: c.w + 7 + (i ? 4 : 0),
  h: c.h + 2,
  a: c.a + 2,
  d: (x, y) => {
    if (i) {
      chico(i, x, y + Math.max(0, c.h - 9));
      x += 4;
    }
    const h = c.h + 1;
    px(x, y + h - 3);
    px(x + 1, y + h - 2);
    px(x + 2, y + h - 1);
    px(x + 2, y + h);
    linea(x + 3, y + h - 1, x + 5, y);
    linea(x + 5, y, x + 5 + c.w, y);
    c.d(x + 7, y + 2);
  },
});
export let pr = (c, l = '(', r = ')') => {
  if (c.h <= 8) return hb(tb(l), c, tb(r));
  return {
    w: c.w + 9,
    h: c.h,
    a: c.a,
    d: (x, y) => {
      const h = c.h,
        k = l === '{' ? 2 : 1;
      for (const [q, s] of [
        [x + 3, -1],
        [x + c.w + 5, 1],
      ]) {
        if (l !== '[') {
          px(q, y);
          px(q, y + h - 1);
        }
        if (l === '[') {
          for (let j = 0; j < h; j++) px(q + s, y + j);
          px(q, y);
          px(q, y + h - 1);
          px(q - s, y);
          px(q - s, y + h - 1);
          continue;
        }
        for (let j = 1; j < h - 1; j++) px(q + s * (j < k + 1 || j > h - k - 2 ? 1 : 2), y + j);
        if (l === '{') px(q + 3 * s, y + (h >> 1));
      }
      c.d(x + 5, y);
    },
  };
};
const num2 = v => fmt(v);
// Orden en que la calculadora muestra los términos (visto en una real): compara el primer factor de cada uno, luego el segundo, etc.
// Van antes las funciones; después la X y las demás letras, cada una de mayor a menor potencia; las funciones que están dividiendo; los números solos, al final. Sólo cambia lo que se ve.
const vClase = x => {
    const b = x.t === '^' ? x.b : x;
    return CAS.isNum(b) || (b.t === 's' && 'πi∞@'.includes(b.s))
      ? 2
      : b.t === 'fn'
        ? x.t === '^' && CAS.isNum(x.e) && CAS.isNeg(x.e)
          ? 1.5
          : 0
        : 1;
  },
  vNum = e => (CAS.isNum(e) ? (e.t === 'n' ? Number(e.n) / Number(e.d) : e.v) : 1);
const vFact = e => {
    let L = (e.t === '*' ? e.a : [e]).filter(x => !CAS.isNum(x));
    const V = L.filter(x => !CAS.str(x).includes('(') || CAS.syms(x).size);
    if (V.some(x => CAS.syms(x).size)) L = V;
    /* cos(1) y demás constantes son coeficientes */ return L.some(x => x.t === 'fn') ? vProd(L) : L;
  },
  vPot = x => (x.t === '^' ? vNum(x.e) : 1);
// Los factores que son funciones van juntos y de atrás para adelante: sin(X)·cos(X), cos(B)·sin(A); la unidad i, después de ellos
// (X-2)(X+2): entre conjugados va primero el del signo menos, como en la calculadora
const vConj = L => {
  const o = L.slice(),
    u = x => x.a[x.a.length - 1],
    s = x => x.t === '+' && x.a.length > 1;
  for (let i = 0; i + 1 < o.length; i++) {
    const [a, b] = [o[i], o[i + 1]];
    if (
      s(a) &&
      s(b) &&
      a.a.length === b.a.length &&
      !CAS.isNeg(u(a)) &&
      CAS.isNeg(u(b)) &&
      CAS.str(CAS.negR(u(b))) === CAS.str(u(a)) &&
      a.a.slice(0, -1).map(CAS.str).join() === b.a.slice(0, -1).map(CAS.str).join()
    ) {
      o[i] = b;
      o[i + 1] = a;
      i++;
    }
  }
  return o;
};
const vProd = L => {
  const f = x => x.t === 'fn',
    F = L.filter(f).sort((a, b) => {
      const p = CAS.str(a.a[0]),
        q = CAS.str(b.a[0]);
      return p === q ? (a.f < b.f ? 1 : -1) : p < q ? 1 : -1;
    });
  if (!F.length) return L;
  const i = x => x.t === 's' && x.s === 'i',
    R = L.filter(x => !f(x) && !i(x)),
    k = L.filter(x => !i(x)).findIndex(f);
  const c = x => +!!CAS.syms(x).size;
  return [...R.slice(0, k), ...F, ...R.slice(k).sort((x, y) => c(x) - c(y)), ...L.filter(i)];
};
const vBase = x => {
  const s = CAS.str(x.t === '^' ? x.b : x);
  return s[1] ? '1' + s : (s === 'X' ? '2' : '3') + s;
}; // paréntesis, X y el resto por orden alfabético
const vCmp = (a, b) => {
  const p = vFact(a),
    q = vFact(b),
    im = L => L.length === 1 && L[0].t === 's' && L[0].s === 'i';
  if (im(p) !== im(q)) return +im(p) - +im(q);
  if (!p.length || !q.length) return q.length - p.length;
  for (let i = 0; i < p.length && i < q.length; i++) {
    const x = p[i],
      y = q[i],
      c = vClase(x) - vClase(y);
    if (c) return c;
    const s = vBase(x),
      u = vBase(y);
    if (s !== u) return s < u ? -1 : 1;
    const d = vPot(y) - vPot(x) || (CAS.str(x) < CAS.str(y) ? -1 : CAS.str(x) > CAS.str(y) ? 1 : 0);
    if (d) return d;
  }
  return q.length - p.length;
};
export let vReal = false; // true mientras se arma un resultado de CAS; ALGEBRA muestra lo que se escribió, sin reordenar
export function caja(e) {
  const P = (x, n) => (CAS.prec(x) < n ? pr(caja(x)) : caja(x));
  switch (e.t) {
    case 'n':
      if (e.d === 1n) return tb(String(e.n));
      return e.n < 0n ? hb(tb('-'), fr(tb(String(-e.n)), tb(String(e.d)))) : fr(tb(String(e.n)), tb(String(e.d)));
    case 'f':
      return tb(num2(e.v));
    case 's':
      return tb(e.s === '@' ? 'n' : e.s === 'i' ? 'ⅈ' : e.s);
    case '+':
      return hb(
        ...(vReal ? e.a.slice().sort(vCmp) : e.a).flatMap((x, i) =>
          i && CAS.isNeg(x) ? [tb('-'), P(CAS.negR(x), 2)] : i ? [tb('+'), caja(x)] : [caja(x)],
        ),
      );
    case '*': {
      const neg = CAS.isNeg(e);
      if (neg) {
        const q = CAS.negR(e);
        if (!CAS.fracParts(q)[1].length) return hb(tb('-'), P(q, 2));
        e = q;
      }
      const [n, d] = CAS.fracParts(e).map(L => vConj(vReal ? vProd(L) : L));
      const pd = L => {
        if (!L.length) return tb('1');
        if (L.length === 1) return caja(L[0]);
        const o = [];
        L.forEach((x, i) => {
          const b = P(x, 3),
            s = CAS.str(x);
          if (i && CAS.prec(x) >= 3 && /^[\d.]/.test(s)) o.push(tb('·'));
          else if (i && (x.t === 'fn' || L[i - 1].t === 'fn')) o.push(tb('·'));
          o.push(b);
        });
        return hb(...o);
      };
      return d.length ? fr(neg ? hb(tb('-'), pd(n)) : pd(n), pd(d)) : pd(n);
    }
    case '^': {
      const q = e.e;
      if (q.t === 'n' && q.n === 1n && q.d <= 9n) return raiz(caja(e.b), q.d === 2n ? '' : String(q.d));
      if (CAS.isNum(q) && CAS.isNeg(q) && e.b.t !== 'f') return fr(tb('1'), caja(CAS.pow(e.b, CAS.neg(q))));
      if (e.b.t === 'fn' && e.b.f !== 'Abs') return sup(pr(caja(e.b)), caja(q));
      return sup(P(e.b, 5), caja(q));
    }
    case 'fn':
      if (e.f === 'Abs') {
        const c = caja(e.a[0]);
        return {
          w: c.w + 6,
          h: c.h + 2,
          a: c.a + 1,
          d: (x, y) => {
            for (let j = 0; j < c.h + 2; j++) {
              px(x + 1, y + j);
              px(x + c.w + 3, y + j);
            }
            c.d(x + 3, y + 1);
          },
        };
      }
      if (e.f === 'fact') return hb(P(e.a[0], 9), tb('!'));
      return hb(tb(NOM[e.f] || e.f), pr(hb(...e.a.flatMap((x, i) => (i ? [tb(','), caja(x)] : [caja(x)])))));
    case '=':
      return hb(caja(e.l), tb(e.o || '='), caja(e.r));
    case 'chain':
      return hb(...e.a.flatMap((x, i) => (i ? [tb(e.o[i - 1]), caja(x)] : [caja(x)])));
    case 'mat':
      if (e.v) return pr(hb(...e.a.flatMap((x, i) => (i ? [tb(','), caja(x)] : [caja(x)]))), '[', ']');
      return tablero(CAS.filas(e).map(f => f.map(caja)));
    case 'list': {
      const L = e.a.map(caja);
      if (e.or) return vb(L.map((x, i) => (i ? hb(tb('or '), x) : x)));
      const b = pr(hb(...L.flatMap((x, i) => (i ? [tb(','), x] : [x]))), '{', '}');
      return b.w > W - 4 || (L.length > 1 && e.a[0].t === '=') ? vb(L) : b;
    }
  }
}
// matriz: columnas alineadas entre corchetes
function tablero(M) {
  const an = M[0].map((_, j) => Math.max(...M.map(f => f[j].w))),
    ar = M.map(f => Math.max(...f.map(c => c.a))),
    ab = M.map(f => Math.max(...f.map(c => c.h - c.a))),
    h = ar.reduce((q, v, i) => q + v + ab[i] + 2, 0),
    w = an.reduce((q, v) => q + v + 6, 0);
  return {
    w: w + 5,
    h: h + 1,
    a: h >> 1,
    d: (x, y) => {
      for (const [q, s] of [
        [x, 1],
        [x + w + 3, -1],
      ]) {
        for (let j = 0; j < h; j++) px(q, y + j);
        px(q + s, y);
        px(q + 2 * s, y);
        px(q + s, y + h - 1);
        px(q + 2 * s, y + h - 1);
      }
      let yy = y + 1;
      M.forEach((f, i) => {
        let xx = x + 5;
        f.forEach((c, j) => {
          c.d(xx + ((an[j] - c.w) >> 1), yy + ar[i] - c.a);
          xx += an[j] + 6;
        });
        yy += ar[i] + ab[i] + 2;
      });
    },
  };
}
const NOM = { asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹', asinh: 'sinh⁻¹', acosh: 'cosh⁻¹', atanh: 'tanh⁻¹' };

// Para cambiarlas desde otro módulo
export const ponVReal = v => (vReal = v);

export const deRenglones = (lin: string[]) => (lin.length === 1 ? tb(lin[0]) : vb(lin.map(tb)));

// El dibujo moderno (color.ts) reemplaza estas funciones por las suyas. Devuelve las que había
export const cambiaCajas = d => {
  const antes = { fr, raiz, pr };
  ({ fr = fr, raiz = raiz, pr = pr } = d);
  return antes;
};
