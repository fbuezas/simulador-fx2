// Motor de álgebra simbólica del simulador. Aritmética racional exacta con BigInt.
// Nodos: n (racional), f (decimal), s (símbolo), + , * , ^ , fn, =, list
import type { ErrorCasio, Nodo } from './tipos';
const MA = (m?: any) => {
  const e: ErrorCasio = new Error(m || 'Ma ERROR');
  e.casio = true;
  return e;
};
const gcd = (a, b) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
};
const N = (n, d: any = 1n): Nodo => {
  n = BigInt(n);
  d = BigInt(d);
  if (d === 0n) throw MA();
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1n;
  return { t: 'n', n: n / g, d: d / g };
};
const F = (v): Nodo => {
  if (Number.isNaN(v)) throw MA();
  return { t: 'f', v };
};
const S = (s): Nodo => ({ t: 's', s });
const ZERO = N(0),
  ONE = N(1),
  TWO = N(2),
  M1 = N(-1),
  HALF = N(1, 2);
const E = S('e'),
  PI = S('π'),
  I = S('i'),
  INF = S('∞');
const isN = e => e.t === 'n',
  isNum = e => e.t === 'n' || e.t === 'f';
const isInt = e => e.t === 'n' && e.d === 1n;
const is0 = e => (e.t === 'n' ? e.n === 0n : e.t === 'f' && e.v === 0);
const is1 = e => e.t === 'n' && e.n === 1n && e.d === 1n;
const num = e => (e.t === 'f' ? e.v : bigDiv(e.n, e.d));
function bigDiv(n, d) {
  const a = Number(n),
    b = Number(d);
  if (Number.isFinite(a) && Number.isFinite(b)) return a / b;
  const s = BigInt(Math.max(0, Math.max(n.toString(2).length, d.toString(2).length) - 1000));
  return Number(n >> s) / Number(d >> s);
}
const neg = e => mul(M1, e),
  sub = (a, b) => add(a, neg(b)),
  div = (a, b) => mul(a, pow(b, M1));
const nadd = (a, b) => (isN(a) && isN(b) ? N(a.n * b.d + b.n * a.d, a.d * b.d) : F(num(a) + num(b)));
const nmul = (a, b) => (isN(a) && isN(b) ? N(a.n * b.n, a.d * b.d) : F(num(a) * num(b)));
const isNegNum = e => isNum(e) && num(e) < 0;
const coefOf = e => (isNum(e) ? e : e.t === '*' && isNum(e.a[0]) ? e.a[0] : ONE);
const isNeg = e => (e.t === '+' ? isNeg(e.a[0]) : isNegNum(coefOf(e)));
const terms = e => (e.t === '+' ? e.a : [e]);
const factors = e => (e.t === '*' ? e.a : [e]);
const splitPow = e => (e.t === '^' ? [e.b, e.e] : [e, ONE]);

// ---------- texto lineal (sirve también de clave) ----------
const fnum = v => {
  let s = String(+v.toPrecision(12));
  return s.replace('e+', 'ᴇ').replace('e', 'ᴇ').replace('Infinity', '∞');
};
function str(e) {
  return e._k || (e._k = str0(e));
}
const par = (e, lvl) => (prec(e) < lvl ? '(' + str(e) + ')' : str(e));
function prec(e) {
  if (e.t === 'n') return e.n < 0n ? 1 : e.d === 1n ? 9 : 2;
  if (e.t === 'f') return e.v < 0 ? 1 : 9;
  return { s: 9, chain: 0, mat: 9, '+': 1, '*': isNeg(e) ? 1 : 2, '^': 4, fn: 9, '=': 0, list: 9 }[e.t];
}
function str0(e) {
  switch (e.t) {
    case 'n':
      return e.d === 1n ? String(e.n) : e.n + '÷' + e.d;
    case 'f':
      return fnum(e.v);
    case 's':
      return e.s;
    case '+':
      return e.a
        .map((x, i) => {
          const s = str(x);
          return i && s[0] !== '-' ? '+' + s : s;
        })
        .join('');
    case '*': {
      const [n, d] = fracParts(e);
      let c = '',
        body = n;
      if (body.length && isNum(body[0])) {
        if (is1(nmul(body[0], M1))) {
          c = '-';
          body = body.slice(1);
          if (!body.length) c = '-1';
        }
      }
      let s = c + (body.length ? body.map(x => (isNegNum(x) ? str(x) : par(x, 3))).join('×') : c === '-1' ? '' : '1');
      if (d.length) s += '÷' + (d.length > 1 ? '(' + d.map(x => par(x, 3)).join('×') + ')' : par(d[0], 3));
      return s;
    }
    case '^':
      if (e.e.t === 'n' && e.e.n === 1n && e.e.d === 2n) return '√(' + str(e.b) + ')';
      if (e.e.t === 'n' && e.e.n === 1n && e.e.d === 3n) return '³√(' + str(e.b) + ')';
      return par(e.b, 5) + '^' + (e.e.t === 's' || (isInt(e.e) && e.e.n >= 0n) ? str(e.e) : '(' + str(e.e) + ')');
    case 'fn':
      return e.f + '(' + e.a.map(str).join(',') + ')';
    case '=':
      return str(e.l) + (e.o || '=') + str(e.r);
    case 'list':
      return e.or ? e.a.map(str).join(' or ') : '{' + e.a.map(str).join(',') + '}';
    case 'mat':
      return e.v
        ? '[' + e.a.map(str).join(',') + ']'
        : '[' +
            filas(e)
              .map(f => '[' + f.map(str).join(',') + ']')
              .join('') +
            ']';
    case 'chain':
      return e.a.map((x, i) => (i ? e.o[i - 1] : '') + str(x)).join('');
  }
}
// numerador y denominador para mostrar un producto
function fracParts(e) {
  const n = [],
    d = [];
  for (const x of factors(e)) {
    if (x.t === 'n') {
      if (x.n !== 1n || x.d === 1n) {
        if (!is1(x) || n.length) n.push(N(x.n));
      }
      if (x.d !== 1n) d.unshift(N(x.d));
    } else if (x.t === '^' && x.b.t !== 'f' && isNegNum(coefOf(x.e))) d.push(pow(x.b, neg(x.e)));
    else n.push(x);
  }
  return [n, d];
}

// ---------- orden canónico ----------
function deg(e) {
  if (e.t === 's') return 'πei∞@'.includes(e.s) ? 0 : 1;
  if (e.t === '^') return isNum(e.e) ? deg(e.b) * num(e.e) : 0;
  if (e.t === '*') return e.a.reduce((s, x) => s + deg(x), 0);
  if (e.t === '+') return Math.max(...e.a.map(deg));
  return 0;
}
const rank = e => {
  if (isNum(e)) return 0;
  const [b, x] = splitPow(e);
  if (isNum(b)) return isNum(x) ? 1 : 4;
  if (b.t === 's') return b.s === 'π' ? 2 : b.s === 'e' ? 5 : b.s === 'i' ? 2.5 : 3;
  return b.t === 'fn' ? 6 : 7;
};
const cmpF = (a, b) => rank(a) - rank(b) || (str(splitPow(a)[0]) < str(splitPow(b)[0]) ? -1 : 1);
const cmpT = (a, b) => {
  const na = isNum(a),
    nb = isNum(b);
  if (na || nb) return +na - +nb;
  const d = deg(b) - deg(a);
  if (d) return d;
  const ka = str(rest(a)),
    kb = str(rest(b));
  const va = expos(a),
    vb = expos(b);
  for (const s of [...new Set([...Object.keys(va), ...Object.keys(vb)])].sort()) {
    const d = (vb[s] || 0) - (va[s] || 0);
    if (d) return d;
  }
  return ka < kb ? -1 : ka > kb ? 1 : 0;
};
const expos = e => {
  const o = {};
  for (const f of factors(e)) {
    const [b, x] = splitPow(f);
    if (b.t === 's' && isNum(x) && !'πei∞@'.includes(b.s)) o[b.s] = num(x);
  }
  return o;
};
const rest = e => {
  if (e.t === '*' && isNum(e.a[0])) return e.a.length === 2 ? e.a[1] : { t: '*', a: e.a.slice(1) };
  return e;
};

// ---------- constructores que simplifican ----------
const each = (f, ...xs) => {
  // reparte la operación a los dos lados de una ecuación
  const i = xs.findIndex(x => x.t === '=');
  if (i < 0) return null;
  let o = xs[i].o;
  if (f === mul && o && isNegNum(coefOf(mul(ONE, ...xs.filter(x => x.t !== '='))))) o = GIRO[o];
  return rel(f(...xs.map(x => (x.t === '=' ? x.l : x))), f(...xs.map(x => (x.t === '=' ? x.r : x))), o);
};
const GIRO = { '>': '<', '<': '>', '≥': '≤', '≤': '≥', '≠': '≠' };
const rel = (l, r, o?: any) => (o && o !== '=' ? { t: '=', l, r, o } : { t: '=', l, r }); // ecuación o desigualdad
const LST = a => ({ t: 'list', a }),
  VEC = a => ({ t: 'mat', v: true, f: a.length, c: 1, a }),
  MAT = m => ({ t: 'mat', f: m.length, c: m[0].length, a: m.flat() });
const filas = m => (m.v ? m.a.map(x => [x]) : Array.from({ length: m.f }, (_, i) => m.a.slice(i * m.c, (i + 1) * m.c)));
const esC = x => x.t === 'list' || x.t === 'mat',
  DIMe = () => MA('Dim ERROR');
function porElem(f, xs) {
  // suma o producto elemento a elemento
  const L = xs.filter(esC),
    g = L[0];
  if (L.some(x => x.t !== g.t || x.a.length !== g.a.length || x.c !== g.c || !x.v !== !g.v)) throw DIMe();
  return { ...g, _k: undefined, a: g.a.map((_, i) => f(...xs.map(x => (esC(x) ? x.a[i] : x)))) };
}
function mulMat(a, b) {
  if (a.t !== 'mat' || b.t !== 'mat') return porElem(mul, [a, b]);
  if (a.v && b.v) throw DIMe();
  const A = filas(a),
    B = filas(b);
  if (A[0].length !== B.length) throw DIMe();
  const R = A.map(f => B[0].map((_, j) => simplify(add(...f.map((x, k) => mul(x, B[k][j]))))));
  return b.v ? VEC(R.map(f => f[0])) : MAT(R);
}
function add(...xs) {
  const eq = each(add, ...xs);
  if (eq) return eq;
  if (xs.some(esC)) {
    if (xs.some(x => x.t === 'mat') && !xs.every(esC)) throw DIMe();
    return porElem(add, xs);
  }
  let c: Nodo = ZERO;
  const m = new Map();
  const push = e => {
    if (e.t === '+') return e.a.forEach(push);
    if (isNum(e)) {
      c = nadd(c, e);
      return;
    }
    if (e.t === '*' && e.a.length === 2 && isNum(e.a[0]) && e.a[1].t === '+')
      return e.a[1].a.forEach(t => push(mul(e.a[0], t)));
    const k = coefOf(e),
      r = rest(e),
      s = str(r),
      o = m.get(s);
    if (o) o[0] = nadd(o[0], k);
    else m.set(s, [k, r]);
  };
  xs.forEach(push);
  const out = [];
  for (const [k, r] of m.values()) if (!is0(k)) out.push(is1(k) ? r : { t: '*', a: [k, ...factors(r)] });
  if (!is0(c)) out.push(c);
  if (!out.length) return c.t === 'f' ? c : ZERO;
  if (out.length === 1) return out[0];
  return { t: '+', a: out.sort(cmpT) };
}
function rootSplit(r, q) {
  // r = o^q · R
  let o = 1n,
    R = 1n;
  const Q = Number(q);
  const take = (p, k) => {
    o *= p ** BigInt(Math.floor(k / Q));
    R *= p ** BigInt(k % Q);
  };
  for (let p = 2n; p * p <= r && p < 20000n; p += p === 2n ? 1n : 2n) {
    let k = 0;
    while (r % p === 0n) {
      r /= p;
      k++;
    }
    if (k) take(p, k);
  }
  if (r > 1n) {
    const s = iroot(r, q);
    if (s ** q === r) o *= s;
    else R *= r;
  }
  return [o, R];
}
function iroot(n, k) {
  if (n < 2n) return n;
  let x = 1n << (BigInt(n.toString(2).length) / k + 1n);
  for (;;) {
    const y = ((k - 1n) * x + n / x ** (k - 1n)) / k;
    if (y >= x) return x;
    x = y;
  }
}
let ops = 0,
  fin = Infinity; // tope de tiempo por cálculo
function mul(...xs) {
  const eq = each(mul, ...xs);
  if (eq) return eq;
  if (xs.some(esC)) return xs.reduce((a, b) => (esC(a) || esC(b) ? mulMat(a, b) : mul(a, b)));
  if (!(++ops & 255) && Date.now() > fin) throw MA('Time ERROR');
  let c: Nodo = ONE;
  const m = new Map(),
    rad = new Map();
  const push = e => {
    if (e.t === '*') return e.a.forEach(push);
    if (isNum(e)) {
      c = nmul(c, e);
      return;
    }
    if (e.t === '^' && isN(e.b) && isN(e.e) && e.b.n > 0n && e.b.d === 1n && e.e.n === 1n) {
      rad.set(e.e.d, (rad.get(e.e.d) || 1n) * e.b.n);
      return;
    }
    const [b, x] = splitPow(e),
      k = str(b),
      o = m.get(k);
    if (o) o[1] = add(o[1], x);
    else m.set(k, [b, x]);
  };
  xs.forEach(push);
  if (is0(c)) return ZERO;
  const out = [];
  let again = false;
  for (const [q, r] of rad) {
    const [o, R] = rootSplit(r, q);
    c = nmul(c, N(o));
    if (R > 1n) out.push({ t: '^', b: N(R), e: N(1, q) });
  }
  for (const [b, x] of m.values()) {
    const p = pow(b, x);
    if (isNum(p)) c = nmul(c, p);
    else {
      if (p.t === '*' || str(splitPow(p)[0]) !== str(b)) again = true;
      out.push(p);
    }
  }
  if (again) return mul(c, ...out);
  if (is0(c)) return ZERO;
  if (!out.length) return c;
  out.sort(cmpF);
  if (!is1(c)) out.unshift(c);
  return out.length === 1 ? out[0] : { t: '*', a: out };
}
const GRUPO = new Set(['=', 'list', 'mat', 'chain']);
const known = e =>
  (isNum(e) && num(e) > 0) || (e.t === 's' && (e.s === 'e' || e.s === 'π')) || (e.t === '^' && known(e.b));
function pow(b, e) {
  if (b.t === '=') return rel(pow(b.l, e), pow(b.r, e), b.o);
  if (b.t === 'list') return { ...LST(b.a.map(x => pow(x, e))) };
  if (b.t === 'mat') {
    if (!isInt(e) || b.f !== b.c) throw DIMe();
    if (e.n < 0n) return pow(inversa(b), neg(e));
    let r = CMD.Ident(N(b.f));
    for (let i = 0n; i < e.n && i < 500n; i++) r = mulMat(r, b);
    return r;
  }
  if (is0(e)) {
    if (is0(b)) throw MA();
    return ONE;
  }
  if (is1(e) || is1(b)) return b;
  if (is0(b)) {
    if (isNum(e) && num(e) < 0) throw MA();
    return isNum(e) ? ZERO : { t: '^', b, e };
  }
  if (isNum(b) && isNum(e)) {
    if (isInt(e) && isN(b)) {
      const k: bigint = e.n < 0n ? -e.n : e.n;
      if (k * BigInt(Math.max(b.n.toString().length, b.d.toString().length)) > 6000n)
        return F(Math.pow(num(b), num(e)));
      return e.n > 0n ? N(b.n ** k, b.d ** k) : N(b.d ** k, b.n ** k);
    }
    if (isN(b) && isN(e)) {
      const q = e.d;
      if (b.n < 0n) {
        if (q === 2n) return mul(pow(I, N(e.n)), pow(neg(b), e));
        if (q % 2n) return mul(e.n % 2n ? M1 : ONE, pow(neg(b), e));
        return { t: '^', b, e };
      }
      const k: bigint = e.n < 0n ? -e.n : e.n;
      let n: bigint = b.n ** k,
        d = b.d ** k;
      if (e.n < 0n) [n, d] = [d, n];
      const [o, R] = rootSplit(n * d ** (q - 1n), q),
        c = N(o, d);
      if (R === 1n) return c;
      // reduce, p. ej., 4^(1/4) = √2
      let R2 = R,
        q2 = q;
      for (let p = 2n; p <= q2; p++)
        while (q2 % p === 0n) {
          const s = iroot(R2, p);
          if (s ** p === R2) {
            R2 = s;
            q2 /= p;
          } else break;
        }
      const r = { t: '^', b: N(R2), e: N(1, q2) };
      return is1(c) ? r : { t: '*', a: [c, r] };
    }
    const v = realPow(num(b), num(e));
    if (Number.isNaN(v)) {
      const z = cpow([num(b), 0], [num(e), 0]);
      return add(F(z[0]), mul(F(z[1]), I));
    }
    return F(v);
  }
  if (b.t === 's' && b.s === 'i' && isInt(e)) return [ONE, I, M1, mul(M1, I)][Number(((e.n % 4n) + 4n) % 4n)];
  if (b.t === 's' && b.s === 'e') {
    const fs = factors(e),
      k = fs.findIndex(x => x.t === 'fn' && x.f === 'ln');
    if (k >= 0) {
      const r = mul(ONE, ...fs.filter((_, i) => i !== k));
      if (isNum(r) || fs.length <= 2) return pow(fs[k].a[0], r);
    }
    if (e.t === '+' && e.a.some(t => factors(t).some(x => x.t === 'fn' && x.f === 'ln')))
      return mul(...e.a.map(t => pow(E, t)));
    if (fs.some(x => x === I || str(x) === 'i')) {
      const r = mul(e, mul(M1, I));
      const q = piCoef(r);
      if (q && [1n, 2n, 3n, 4n, 6n].includes(q.d)) return add(fn('cos', r), mul(I, fn('sin', r)));
    }
  }
  if (b.t === '^') {
    if (isInt(e) || known(b.b)) return pow(b.b, mul(b.e, e));
    if (isN(e) && isInt(b.e) && b.e.n % 2n === 0n) {
      const p = mul(b.e, e);
      return isInt(p) && p.n % 2n === 0n ? pow(b.b, p) : pow(fn('Abs', b.b), p);
    }
    if (isN(e) && isN(b.e) && b.e.d % 2n === 0n) return pow(b.b, mul(b.e, e));
  }
  if (b.t === '*') {
    if (isInt(e)) return mul(...b.a.map(x => pow(x, e)));
    const pos = b.a.filter(known),
      oth = b.a.filter(x => !known(x));
    if (pos.length && oth.length) return mul(...pos.map(x => pow(x, e)), pow(mul(...oth), e));
    if (!oth.length) return mul(...pos.map(x => pow(x, e)));
    if (isN(e) && isNegNum(b.a[0]) && !is1(neg(b.a[0])))
      return mul(pow(neg(b.a[0]), e), pow(mul(M1, ...b.a.slice(1)), e));
  }
  if (b.t === 's' && b.s === '∞' && isNum(e)) return num(e) > 0 ? b : ZERO;
  return { t: '^', b, e };
}
const sqrt = e => pow(e, HALF);
function piCoef(e) {
  if (is0(e)) return ZERO;
  if (str(e) === 'π') return ONE;
  if (e.t === '*' && e.a.length === 2 && isN(e.a[0]) && str(e.a[1]) === 'π') return e.a[0];
  return null;
}
const SINT = (() => {
  const h = HALF;
  return { 0: ZERO, 2: h, 3: [2], 4: [3], 6: ONE, 8: [3], 9: [2], 10: h, 12: ZERO };
})();
function sinPi(q) {
  // sin(qπ) exacto, q con denominador 1,2,3,4,6
  let k = (q.n * 12n) / q.d;
  k = ((k % 24n) + 24n) % 24n;
  let s = false;
  if (k > 12n) {
    k -= 12n;
    s = true;
  }
  let v = SINT[Number(k)];
  if (v === undefined) return null;
  if (Array.isArray(v)) v = mul(HALF, sqrt(N(v[0])));
  return s ? neg(v) : v;
}
const ODD = 'sin tan asin atan sinh tanh asinh atanh'.split(' '),
  EVEN = ['cos', 'cosh', 'Abs'];
const INV = { sin: 'asin', cos: 'acos', tan: 'atan', sinh: 'asinh', cosh: 'acosh', tanh: 'atanh' };
const RFN = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  asinh: Math.asinh,
  acosh: Math.acosh,
  atanh: Math.atanh,
  ln: Math.log,
  log: Math.log10,
  Abs: Math.abs,
  Int: Math.trunc,
  Frac: x => x - Math.trunc(x),
  Intg: Math.floor,
  sign: Math.sign,
};
let ANG = null;
function angTable() {
  // valores exactos de las inversas
  if (ANG) return ANG;
  ANG = { asin: {}, acos: {}, atan: {} };
  for (const q of [
    [0, 1],
    [1, 6],
    [1, 4],
    [1, 3],
    [1, 2],
    [2, 3],
    [3, 4],
    [5, 6],
    [1, 1],
  ]) {
    const r = N(q[0], q[1]),
      a = mul(r, PI),
      s = fn('sin', a),
      c = fn('cos', a);
    if (num(r) <= 0.5) ANG.asin[str(s)] = a;
    ANG.acos[str(c)] = a;
    if (num(r) < 0.5) ANG.atan[str(div(s, c))] = a;
  }
  return ANG;
}
function factorial(v) {
  if (isInt(v) && v.n >= 0n) {
    if (v.n > 1000n) throw MA();
    let r = 1n;
    for (let i = 2n; i <= v.n; i++) r *= i;
    return N(r);
  }
  if (isNum(v)) throw MA();
  return { t: 'fn', f: 'fact', a: [v] };
}
function fn(f, ...a) {
  const x = a[0];
  if (x && x.t === '=') return rel(fn(f, x.l), fn(f, x.r), x.o);
  if (x && x.t === 'list') return LST(x.a.map(y => fn(f, y)));
  if (x && x.t === 'mat') throw MA('Arg ERROR');
  if (f === '°') return mul(x, PI, N(1, 180));
  if (f === 'sign' && isN(x)) {
    if (is0(x)) throw MA('Undefined');
    return isNeg(x) ? M1 : ONE;
  }
  if (f === '√') return sqrt(x);
  if (f === '³√') return pow(x, N(1, 3));
  if (f === 'fact') return factorial(x);
  if (f === 'nPr' || f === 'nCr') {
    if (!a.every(v => isInt(v) && v.n >= 0n) || a[1].n > a[0].n) throw MA();
    let r = 1n,
      k = a[1].n;
    for (let i = 0n; i < k; i++) r *= x.n - i;
    return f === 'nPr' ? N(r) : div(N(r), factorial(a[1]));
  }
  if (x.t === 'f' && RFN[f]) {
    const v = RFN[f](x.v);
    if (!Number.isNaN(v)) return F(v);
    return toExpr(cfn(f, [x.v, 0], 1));
  }
  if (isN(x)) {
    if (f === 'Abs') return isNeg(x) ? neg(x) : x;
    if (f === 'Int') return N(x.n / x.d);
    if (f === 'Frac') return N(x.n % x.d, x.d);
    if (f === 'Intg') return N((x.n - (((x.n % x.d) + x.d) % x.d)) / x.d);
  }
  if (is0(x)) {
    if (ODD.includes(f)) return ZERO;
    if (f === 'cos' || f === 'cosh') return ONE;
    if (f === 'ln' || f === 'log') throw MA();
  }
  if (isNeg(x) && x.t !== '+') {
    if (ODD.includes(f)) return neg(fn(f, neg(x)));
    if (EVEN.includes(f)) return fn(f, neg(x));
    if (f === 'acos') return sub(PI, fn('acos', neg(x)));
  }
  if (f === 'Abs') {
    if (known(x)) return x;
    if (x.t === '*') {
      const k = x.a.filter(y => known(y) || isNum(y));
      if (k.length)
        return mul(...k.map(y => (isNum(y) ? fn('Abs', y) : y)), fn('Abs', mul(...x.a.filter(y => !k.includes(y)))));
    }
    if (x.t === 'fn' && x.f === 'Abs') return x;
    if (x.t === '^' && isInt(x.e) && x.e.n % 2n === 0n) return x;
    if (str(x) === 'i') return ONE;
    if (!syms(x).size) {
      try {
        const v = ev(x);
        if (Math.abs(v[1]) < 1e-12) return v[0] < 0 ? neg(x) : x;
        return sqrt(expand(mul(x, conj(x))));
      } catch (e) {}
    }
  }
  const q = piCoef(x);
  if (q) {
    if (f === 'sin') {
      const v = [1n, 2n, 3n, 4n, 6n].includes(q.d) && sinPi(q);
      if (v) return v;
    }
    if (f === 'cos') {
      const v = [1n, 2n, 3n, 4n, 6n].includes(q.d) && sinPi(add(q, HALF));
      if (v) return v;
    }
    if (f === 'tan' && [1n, 2n, 3n, 4n, 6n].includes(q.d)) return div(fn('sin', x), fn('cos', x));
  }
  if (x.t === 'fn' && INV[f] === x.f) return x.a[0];
  if (ANG !== null || f[0] === 'a') {
    const T = f === 'asin' || f === 'acos' || f === 'atan' ? angTable()[f] : null;
    if (T && T[str(x)]) return T[str(x)];
  }
  if ((f === 'asin' || f === 'acos') && isN(x) && num(x) > 1) return { t: 'fn', f, a };
  if (f === 'ln') {
    if (str(x) === 'e') return ONE;
    if (str(x) === '∞') return INF;
    if (str(x) === 'i') return mul(HALF, I, PI);
    if (is1(x)) return ZERO;
    if (x.t === '^' && (str(x.b) === 'e' || (known(x.b) && isN(x.e)))) return mul(x.e, fn('ln', x.b));
    if (isN(x)) {
      if (x.n < 0n) return add(fn('ln', neg(x)), mul(I, PI));
      if (x.n === 1n) return neg(fn('ln', N(x.d)));
      if (x.d === 1n)
        for (let k = BigInt(x.n.toString(2).length); k > 1n; k--) {
          const r = iroot(x.n, k);
          if (r ** k === x.n) return mul(N(k), fn('ln', N(r)));
        }
    }
  }
  if (f === 'log' && isN(x)) {
    if (x.n < 0n) return div(fn('ln', x), fn('ln', N(10)));
    const l = v => {
      let k = 0;
      while (v % 10n === 0n) {
        v /= 10n;
        k++;
      }
      return v === 1n ? k : -1;
    };
    if (x.d === 1n && l(x.n) >= 0) return N(l(x.n));
    if (x.n === 1n && l(x.d) > 0) return N(-l(x.d));
  }
  if (f === 'log' && x.t === '^' && str(x.b) === '10') return x.e;
  if (str(x) === '∞') {
    if (f === 'atan') return mul(HALF, PI);
    if (['log', 'sinh', 'cosh', 'Abs', 'asinh'].includes(f)) return INF;
    if (f === 'tanh') return ONE;
  }
  return { t: 'fn', f, a };
}
const conj = e => replace(e, I, mul(M1, I));
const toExpr = z => add(F(z[0]), z[1] ? mul(F(z[1]), I) : ZERO);

// ---------- recorridos ----------
const kids = e => e.a || (e.t === '^' ? [e.b, e.e] : e.t === '=' ? [e.l, e.r] : []);
function rebuild(e, f) {
  switch (e.t) {
    case '+':
      return add(...e.a.map(f));
    case '*':
      return mul(...e.a.map(f));
    case '^':
      return pow(f(e.b), f(e.e));
    case 'fn':
      return CMD[e.f] ? CMD[e.f](...e.a.map(f)) : fn(e.f, ...e.a.map(f));
    case '=':
      return rel(f(e.l), f(e.r), e.o);
    case 'list':
    case 'mat':
    case 'chain': {
      const o = { ...e, a: e.a.map(f) };
      delete o._k;
      return o;
    }
  }
  return e;
}
function replace(e, g, v) {
  const k = str(g);
  const r = x => (str(x) === k ? v : rebuild(x, r));
  return r(e);
}
function syms(e, out = new Set<string>()) {
  if (e.t === 's' && !'πei∞@'.includes(e.s)) out.add(e.s);
  kids(e).forEach(k => syms(k, out));
  return out;
}
const has = (e, g) => {
  const k = typeof g === 'string' ? g : str(g);
  return str(e) === k || kids(e).some(c => has(c, k));
};
const free = (e, x) => !has(e, x);

// ---------- evaluación numérica (compleja) ----------
const snap = v => (Math.abs(v) < 2e-15 ? 0 : v);
function realPow(b, p) {
  if (b < 0 && !Number.isInteger(p)) {
    const q = 1 / p;
    for (let k = 1; k < 12; k++) {
      const m = k * q;
      if (Math.abs(m - Math.round(m)) < 1e-11 * Math.abs(m)) {
        const d = Math.round(m);
        if (d % 2) return (k % 2 ? -1 : 1) * Math.pow(-b, p);
        break;
      }
    }
    return NaN;
  }
  return Math.pow(b, p);
}
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cexp = a => {
  const r = Math.exp(a[0]);
  return a[1] ? [r * Math.cos(a[1]), r * Math.sin(a[1])] : [r, 0];
};
const cln = a => [Math.log(Math.hypot(a[0], a[1])), Math.atan2(a[1], a[0])];
function cpow(a, b) {
  if (!a[1] && !b[1]) {
    const v = realPow(a[0], b[0]);
    if (!Number.isNaN(v)) return [v, 0];
    if (b[0] === 0.5) return [0, Math.sqrt(-a[0])];
  }
  if (!a[0] && !a[1]) return [0, 0];
  if (!b[1] && Number.isInteger(b[0]) && Math.abs(b[0]) < 200) {
    let r = [1, 0];
    for (let i = 0; i < Math.abs(b[0]); i++) r = cmul(r, a);
    if (b[0] < 0) {
      const m = r[0] ** 2 + r[1] ** 2;
      r = [r[0] / m, -r[1] / m];
    }
    return r;
  }
  const r = cexp(cmul(b, cln(a)));
  return [snap(r[0]), snap(r[1])];
}
function cfn(f, z, K) {
  const [x, y] = z;
  if (!y) {
    let v;
    if (f === 'sin' || f === 'cos') v = snap(RFN[f](x * K));
    else if (f === 'tan') {
      const c = snap(Math.cos(x * K));
      if (!c) throw MA();
      v = snap(Math.sin(x * K)) / c;
    } else if (f === 'asin' || f === 'acos' || f === 'atan') v = RFN[f](x) / K;
    else if (f === '√' || f === '³√') return cpow(z, [f === '√' ? 0.5 : 1 / 3, 0]);
    else if (f === 'fact') {
      if (x < 0 || x > 170 || !Number.isInteger(x)) throw MA();
      v = 1;
      for (let i = 2; i <= x; i++) v *= i;
    } else if (f === 'ln' && x < 0) return [Math.log(-x), Math.PI];
    else if (f === 'log' && x < 0) return [Math.log10(-x), Math.PI / Math.LN10];
    else v = RFN[f] ? RFN[f](x) : NaN;
    if (Number.isNaN(v)) throw MA();
    return [v, 0];
  }
  switch (f) {
    case 'Abs':
      return [Math.hypot(x, y), 0];
    case '√':
      return cpow(z, [0.5, 0]);
    case '³√':
      return cpow(z, [1 / 3, 0]);
    case 'ln':
      return cln(z);
    case 'log': {
      const l = cln(z);
      return [l[0] / Math.LN10, l[1] / Math.LN10];
    }
    case 'sin':
      return [Math.sin(x * K) * Math.cosh(y * K), Math.cos(x * K) * Math.sinh(y * K)];
    case 'cos':
      return [Math.cos(x * K) * Math.cosh(y * K), -Math.sin(x * K) * Math.sinh(y * K)];
    case 'tan': {
      const s = cfn('sin', z, K),
        c = cfn('cos', z, K),
        m = c[0] ** 2 + c[1] ** 2;
      return cmul(s, [c[0] / m, -c[1] / m]);
    }
  }
  throw MA();
}
function ev(e, env = {}, K = 1) {
  if (!e) throw MA('Arg ERROR');
  switch (e.t) {
    case 'n':
    case 'f':
      return [num(e), 0];
    case 's': {
      if (e.s === 'π') return [Math.PI, 0];
      if (e.s === 'e') return [Math.E, 0];
      if (e.s === 'i') return [0, 1];
      if (e.s === '∞') return [Infinity, 0];
      if (e.s === '@') return [0, 0];
      const v = env[e.s];
      if (v === undefined) throw MA('Var ERROR');
      return Array.isArray(v) ? v : [v, 0];
    }
    case '+': {
      let r = 0,
        i = 0;
      for (const x of e.a) {
        const v = ev(x, env, K);
        r += v[0];
        i += v[1];
      }
      return [r, i];
    }
    case '*': {
      let r = [1, 0];
      for (const x of e.a) {
        const v = ev(x, env, K);
        r = v[1] || r[1] ? cmul(r, v) : [r[0] * v[0], 0];
      }
      return r;
    }
    case '^': {
      const b = ev(e.b, env, K),
        p = ev(e.e, env, K);
      if (!b[0] && !b[1] && p[0] <= 0) throw MA();
      return cpow(b, p);
    }
    case 'fn': {
      const a = e.a,
        r = i => {
          const v = ev(a[i], env, K);
          if (v[1]) throw MA();
          return v[0];
        };
      const g = (x, vn = 'X') => {
        const v = ev(a[0], { ...env, [vn]: x }, K);
        if (v[1]) throw MA();
        return v[0];
      };
      switch (e.f) {
        case 'nPr':
        case 'nCr': {
          const n = r(0),
            k = r(1);
          if (!(k >= 0 && n >= k && Number.isInteger(n) && Number.isInteger(k))) throw MA();
          let v = 1;
          for (let i = 0; i < k; i++) v = e.f === 'nPr' ? v * (n - i) : (v * (n - i)) / (i + 1);
          return [e.f === 'nCr' ? Math.round(v) || v : v, 0];
        }
        case 'Ran#':
          return [Math.random(), 0];
        case 'Rnd':
          return [+r(0).toPrecision(10), 0];
        case 'd/dx': {
          const x = r(1),
            h = 1e-3 * Math.max(1, Math.abs(x));
          return [(-g(x + 2 * h) + 8 * g(x + h) - 8 * g(x - h) + g(x - 2 * h)) / (12 * h), 0];
        }
        case '∫': {
          const o = a.length > 3 ? 1 : 0;
          if (a.length < 3) throw MA('Arg ERROR');
          return [quad(x => g(x, o ? a[1].s : 'X'), r(1 + o), r(2 + o)), 0];
        }
        case 'Σ': {
          let s = 0;
          const lo = r(2),
            hi = r(3);
          if (hi - lo > 1e6) throw MA();
          for (let k = lo; k <= hi; k++) s += g(k, a[1].s);
          return [s, 0];
        }
        case 'Solve': {
          let x = a[1] ? r(1) : 1;
          const ex = a[0];
          const h = ex.t === '=' ? t => ev(ex.l, { ...env, X: t }, K)[0] - ev(ex.r, { ...env, X: t }, K)[0] : g;
          return [newton(h, x), 0];
        }
        case 'd²/dx²': {
          const x = r(1),
            h = 5e-3 * Math.max(1, Math.abs(x));
          return [(-g(x + 2 * h) + 16 * g(x + h) - 30 * g(x) + 16 * g(x - h) - g(x - 2 * h)) / (12 * h * h), 0];
        }
        case 'Arg': {
          const v = ev(a[0], env, K);
          return [Math.atan2(v[1], v[0]) / K, 0];
        }
        case 'Conjg': {
          const v = ev(a[0], env, K);
          return [v[0], -v[1]];
        }
        case 'ReP':
          return [ev(a[0], env, K)[0], 0];
        case 'ImP':
          return [ev(a[0], env, K)[1], 0];
        case '°':
          return [(r(0) * Math.PI) / 180 / K, 0];
        case 'ʳ':
          return [r(0) / K, 0];
        case 'ᵍ':
          return [(r(0) * Math.PI) / 200 / K, 0];
        case 'dms':
          return [r(0) + r(1) / 60 + r(2) / 3600, 0];
        case 'Pol':
          return [Math.hypot(r(0), r(1)), 0];
      }
      if (!RFN[e.f] && !['√', '³√', 'fact'].includes(e.f)) throw MA('Syn ERROR');
      return cfn(e.f, ev(a[0], env, K), K);
    }
  }
  throw MA('Syn ERROR');
}
const evr = (e, env, K?: any) => {
  const v = ev(e, env, K);
  if (Math.abs(v[1]) > 1e-9 * (1 + Math.abs(v[0])) || Number.isNaN(v[0])) return NaN;
  return v[0];
};
const tryN = (e, env?: any, K?: any) => {
  try {
    return evr(e, env, K);
  } catch (x) {
    return NaN;
  }
};
function newton(f, x) {
  for (let i = 0; i < 100; i++) {
    const h = 1e-6 * Math.max(1, Math.abs(x)),
      y = f(x),
      d = (f(x + h) - f(x - h)) / (2 * h);
    if (y === 0) return x;
    if (!d || !Number.isFinite(y)) break;
    const n = x - y / d;
    if (Math.abs(n - x) <= 1e-14 * Math.max(1, Math.abs(n))) {
      x = n;
      break;
    }
    x = n;
  }
  if (!(Math.abs(f(x)) < 1e-8)) throw MA("Can't Solve");
  return snap(+x.toPrecision(14));
}
function quad(f, a, b) {
  // tanh-sinh
  if (a === b) return 0;
  if (a > b) return -quad(f, b, a);
  if (a === -Infinity && b === Infinity) return quad(f, a, 0) + quad(f, 0, b);
  if (a === -Infinity) return quad(x => f(-x), -b, Infinity);
  if (b === Infinity) {
    const g = f,
      a0 = a;
    f = t => {
      const v = g(a0 + t / (1 - t)) / (1 - t) ** 2;
      return v;
    };
    a = 0;
    b = 1;
  }
  const c = (a + b) / 2,
    r = (b - a) / 2;
  let prev = NaN,
    best = NaN;
  for (let lv = 2; lv <= 8; lv++) {
    const h = 2 ** -lv;
    let s = 0;
    for (let k = -Math.ceil(3.6 / h); k <= 3.6 / h; k++) {
      const t = k * h,
        u = (Math.PI / 2) * Math.sinh(t),
        w = ((Math.PI / 2) * Math.cosh(t)) / Math.cosh(u) ** 2,
        x = c + r * Math.tanh(u);
      if (x <= a || x >= b || w < 1e-300) continue;
      let v;
      try {
        v = f(x);
      } catch (e) {
        continue;
      }
      if (Number.isFinite(v)) s += w * v;
    }
    best = s * h * r;
    if (Math.abs(best - prev) <= 1e-13 * Math.max(1e-3, Math.abs(best))) return best;
    prev = lv < 8 ? best : prev;
  }
  if (Math.abs(best - prev) > 1e-5 * Math.max(1, Math.abs(best))) throw MA();
  return best;
}
// versión rápida para graficar
function comp(e, env = {}, K = 1) {
  if (free(e, 'X')) {
    const v = tryN(e, env, K);
    return () => v;
  }
  switch (e.t) {
    case 's':
      return x => x;
    case '+': {
      const f = e.a.map(a => comp(a, env, K));
      return x => {
        let s = 0;
        for (const g of f) s += g(x);
        return s;
      };
    }
    case '*': {
      const f = e.a.map(a => comp(a, env, K));
      return x => {
        let s = 1;
        for (const g of f) s *= g(x);
        return s;
      };
    }
    case '^': {
      const b = comp(e.b, env, K),
        p = comp(e.e, env, K);
      return x => realPow(b(x), p(x));
    }
    case 'fn': {
      const f = e.f;
      if (e.a.length === 1) {
        const a = comp(e.a[0], env, K);
        if (f === 'sin' || f === 'cos') return x => snap(RFN[f](a(x) * K));
        if (f === 'tan') return x => Math.tan(a(x) * K);
        if (f === 'asin' || f === 'acos' || f === 'atan') return x => RFN[f](a(x)) / K;
        if (f === '√') return x => Math.sqrt(a(x));
        if (f === '³√') return x => Math.cbrt(a(x));
        if (RFN[f]) return x => RFN[f](a(x));
      }
    }
  }
  return x => tryN(e, { ...env, X: x }, K);
}

// ---------- expandir ----------
function mulx(a, b) {
  const o = [];
  for (const x of terms(a)) for (const y of terms(b)) o.push(mul(x, y));
  return add(...o);
}
function expand(e) {
  if (e.t === '+') return add(...e.a.map(expand));
  if (e.t === '*') {
    const r = e.a.map(expand).reduce(mulx);
    return r;
  }
  if (e.t === '^') {
    const b = expand(e.b),
      x = expand(e.e);
    if (b.t === '+' && isInt(x)) {
      const k = x.n < 0n ? -x.n : x.n;
      if (k > 100n) return pow(b, x);
      let r = ONE;
      for (let i = 0n; i < k; i++) r = mulx(r, b);
      return x.n > 0n ? r : pow(r, M1);
    }
    return pow(b, x);
  }
  if (e.t === 'fn') return e.f === '∫' ? e : fn(e.f, ...e.a.map(expand));
  return e.t === '=' || e.t === 'list' ? rebuild(e, expand) : e;
}
// ---------- polinomios en varios generadores ----------
function gens(e) {
  const m = new Map();
  for (const t of terms(e))
    for (const f of factors(t)) {
      if (isNum(f)) continue;
      const [b, x] = splitPow(f),
        g = isInt(x) && x.n > 0n ? b : f;
      m.set(str(g), g);
    }
  return [...m.values()];
}
function polyIn(e, g) {
  const k = str(g),
    c = [];
  for (const t of terms(e)) {
    let d = 0;
    const r = [];
    for (const f of factors(t)) {
      if (str(f) === k) d++;
      else if (f.t === '^' && isInt(f.e) && f.e.n > 0n && str(f.b) === k) d += Number(f.e.n);
      else r.push(f);
    }
    (c[d] = c[d] || []).push(mul(ONE, ...r));
  }
  for (let i = 0; i < c.length; i++) c[i] = c[i] ? add(...c[i]) : ZERO;
  while (c.length > 1 && is0(c[c.length - 1])) c.pop();
  return c;
}
const poly = (e, x) => {
  const c = polyIn(expand(e), x);
  return c.every(k => free(k, x)) ? c : null;
};
const fromPoly = (c, g) => add(ZERO, ...c.map((k, i) => mulx(k, i ? pow(g, N(i)) : ONE)));
function divm(a, b) {
  if (is0(a)) return ZERO;
  if (isNum(b)) return expand(mul(a, pow(b, M1)));
  const g = gens(b)[0],
    A = polyIn(a, g),
    B = polyIn(b, g),
    q = [];
  while (A.length >= B.length) {
    const k = A.length - B.length,
      c = divm(A[A.length - 1], B[B.length - 1]);
    if (!c) return null;
    q[k] = c;
    for (let i = 0; i < B.length; i++) A[i + k] = sub(A[i + k], mulx(c, B[i]));
    if (!is0(A[A.length - 1])) return null;
    A.pop();
    while (A.length && is0(A[A.length - 1])) A.pop();
    if (!A.length) break;
  }
  if (A.length) return null;
  for (let i = 0; i < q.length; i++) q[i] = q[i] || ZERO;
  return fromPoly(q, g);
}
function numContent(e) {
  let n = 0n,
    d = 1n;
  for (const t of terms(e)) {
    const c = coefOf(t);
    if (!isN(c)) return ONE;
    n = gcd(n, c.n);
    d = (d / gcd(d, c.d)) * c.d;
  }
  return N(isNeg(e) ? -n : n, d);
}
const prim = e => (is0(e) ? e : divm(e, numContent(e)));
let budget = 0;
function gcdm(a, b) {
  if (is0(a)) return prim(b);
  if (is0(b)) return prim(a);
  if (isNum(a) || isNum(b)) return ONE;
  if (--budget < 0) return ONE;
  const g = gens(a)[0];
  let A = polyIn(a, g),
    B = polyIn(b, g);
  const cont = P => P.reduce((x, y) => (is1(x) ? x : gcdm(x, y)), ZERO);
  const ca = cont(A);
  if (B.length < 2) return gcdm(ca, b);
  const cb = cont(B),
    c = gcdm(ca, cb);
  const pp = (P, k) => {
    const r = is1(k) ? P : P.map(x => divm(x, k));
    return polyIn(prim(fromPoly(r, g)), g);
  };
  A = pp(A, ca);
  B = pp(B, cb);
  if (A.length < B.length) [A, B] = [B, A];
  for (;;) {
    let R = A.slice();
    while (R.length >= B.length) {
      const l = R[R.length - 1],
        m = B[B.length - 1],
        k = R.length - B.length;
      R = R.map(x => mulx(x, m));
      for (let i = 0; i < B.length; i++) R[i + k] = sub(R[i + k], mulx(l, B[i]));
      do R.pop();
      while (R.length && is0(R[R.length - 1]));
    }
    if (!R.length) return prim(mulx(c, fromPoly(B, g)));
    if (R.length === 1) return c;
    A = B;
    B = pp(R, cont(R));
  }
}
const GCD = (a, b) => {
  budget = 400;
  return gcdm(a, b);
};

// ---------- fracciones: numerador/denominador ----------
function nd(e): [Nodo, Nodo] {
  switch (e.t) {
    case 'n':
      return [N(e.n), N(e.d)];
    case '+': {
      let n = ZERO,
        d = ONE;
      for (const t of e.a) {
        const [p, q] = nd(t);
        if (str(q) === str(d)) n = add(n, p);
        else {
          const g = GCD(d, q),
            q1 = divm(q, g),
            d1 = divm(d, g);
          n = add(mulx(n, q1), mulx(p, d1));
          d = mulx(d, q1);
        }
      }
      return [n, d];
    }
    case '*': {
      let n = ONE,
        d = ONE;
      for (const f of e.a) {
        const [p, q] = nd(f);
        n = mulx(n, p);
        d = mulx(d, q);
      }
      return [n, d];
    }
    case '^': {
      if (isInt(e.e)) {
        const [p, q] = nd(e.b),
          k = e.e.n < 0n ? neg(e.e) : e.e,
          P = expand(pow(p, k)),
          Q = expand(pow(q, k));
        return e.e.n < 0n ? [Q, P] : [P, Q];
      }
      if (isNegNum(coefOf(e.e)) && e.e.t !== '+') return [ONE, pow(e.b, neg(e.e))];
    }
  }
  return [expand(e), ONE];
}
function cancel(n, d) {
  if (is0(n)) return [ZERO, ONE];
  if (is0(d)) throw MA();
  const g = GCD(n, d);
  if (!is1(g)) {
    const a = divm(n, g),
      b = divm(d, g);
    if (a && b) {
      n = a;
      d = b;
    }
  }
  for (let k = 0; k < 3 && !isNum(d) && !syms(d).size; k++) {
    // racionaliza
    const r = gens(d).find(x => (x.t === '^' && isN(x.b) && str(x.e) === '1÷2') || str(x) === 'i');
    if (!r) break;
    const c = replace(d, r, neg(r));
    n = mulx(n, c);
    d = mulx(d, c);
    if (is0(d)) throw MA();
  }
  const cn = numContent(n),
    cd = numContent(d),
    c = div(cn, cd);
  if (!isN(c)) return [n, d];
  return [mulx(divm(n, cn), N(c.n)), mulx(divm(d, cd), N(c.d))];
}
const together = e => {
  const [n, d] = cancel(...nd(e));
  return is1(d) ? n : mul(n, pow(d, M1));
};
function trigSub(e, a, b) {
  // a² -> 1-b²
  const r = x => {
    if (x.t === '^' && isInt(x.e) && x.e.n > 1n && x.b.t === 'fn' && x.b.f === a)
      return mul(pow(sub(ONE, pow(fn(b, r(x.b.a[0])), TWO)), N(x.e.n / 2n)), pow(fn(a, x.b.a[0]), N(x.e.n % 2n)));
    return rebuild(x, r);
  };
  return r(e);
}
const tanOut = e => {
  const r = x => (x.t === 'fn' && x.f === 'tan' ? div(fn('sin', x.a[0]), fn('cos', x.a[0])) : rebuild(x, r));
  return r(e);
};
const score = e => str(e).length + (e.t === 'f' ? 0 : 0);
function simplify(e) {
  if (GRUPO.has(e.t)) return rebuild(e, simplify);
  if (e.t === 'fn') return e.f === '∫' ? e : fn(e.f, ...e.a.map(simplify));
  if (!e.a && e.t !== '^') return e;
  e = rebuild(e, x => (x.t === '^' ? pow(simplify(x.b), simplify(x.e)) : x.t === 'fn' ? simplify(x) : x));
  const c = [e];
  const tr = f => {
    try {
      c.push(f());
    } catch (x) {
      if (!x.casio) throw x;
    }
  };
  tr(() => expand(e));
  tr(() => together(e));
  const s = str(e);
  if (/sin\(|cos\(|tan\(/.test(s))
    for (const b of [e, ...(s.includes('tan(') ? [tanOut(e)] : [])]) {
      tr(() => together(b));
      tr(() => together(trigSub(expand(b), 'sin', 'cos')));
      tr(() => together(trigSub(expand(b), 'cos', 'sin')));
      tr(() => {
        const [n, d] = nd(b);
        return together(div(expand(trigSub(n, 'sin', 'cos')), expand(trigSub(d, 'sin', 'cos'))));
      });
    }
  return c.reduce((a, b) => (score(b) < score(a) ? b : a));
}
const isZero = e => {
  try {
    return is0(simplify(expand(e))) || is0(together(e));
  } catch (x) {
    return false;
  }
};

// ---------- factorizar ----------
const bdivs = n => {
  n = n < 0n ? -n : n;
  const r = [];
  for (let i = 1n; i * i <= n && i < 30000n; i++)
    if (n % i === 0n) {
      r.push(i);
      if (i * i !== n) r.push(n / i);
    }
  return r;
};
const bev = (c, p, q = 1n) => {
  let r = 0n,
    k = 1n;
  for (let i = c.length - 1; i >= 0; i--) {
    r = r * p + c[i] * k;
    k *= q;
  }
  return r;
};
function bdiv(a, b) {
  a = a.slice();
  const q = [];
  for (let k = a.length - b.length; k >= 0; k--) {
    const l = a[k + b.length - 1];
    if (l % b[b.length - 1]) return null;
    q[k] = l / b[b.length - 1];
    for (let i = 0; i < b.length; i++) a[i + k] -= q[k] * b[i];
  }
  return a.some(x => x) ? null : q;
}
function factorInt(c) {
  // polinomio entero primitivo y libre de cuadrados -> factores
  const out = [];
  let go = true;
  while (c.length > 2 && go) {
    go = false;
    outer: for (const q of bdivs(c[c.length - 1]))
      for (const p0 of bdivs(c[0]))
        for (const p of [p0, -p0])
          if (bev(c, p, q) === 0n) {
            const f = [-p, q],
              r = bdiv(c, f);
            if (r) {
              out.push(f);
              c = r;
              go = true;
              break outer;
            }
          }
  }
  search: while (c.length >= 5) {
    // factores cuadráticos (Kronecker)
    const v0 = c[0],
      v1 = bev(c, 1n),
      v2 = bev(c, -1n),
      D = [v0, v1, v2].map(bdivs);
    if (D[0].length * D[1].length * D[2].length > 12000) break;
    for (const a of D[0])
      for (const b0 of D[1])
        for (const d0 of D[2])
          for (const b of [b0, -b0] as bigint[])
            for (const d of [d0, -d0] as bigint[]) {
              const s = b + d - 2n * a;
              if (s % 2n || (b - d) % 2n) continue;
              const q = s / 2n;
              if (!q) continue;
              const f = [a, (b - d) / 2n, q],
                r = bdiv(c, f);
              if (r) {
                out.push(q < 0n ? f.map(x => -x) : f);
                c = q < 0n ? r.map(x => -x) : r;
                continue search;
              }
            }
    break;
  }
  if (c.length > 1) out.push(c);
  return out;
}
function sqrtP(d) {
  if (is0(d)) return ZERO;
  if (isN(d)) {
    const s = sqrt(d);
    return isN(s) && !isNeg(d) ? s : null;
  }
  const L = flist(d),
    s = sqrt(L.c);
  if (!isN(s) || isNeg(L.c) || L.f.some(x => x[1] % 2)) return null;
  return expand(mul(s, ...L.f.map(([f, m]) => pow(f, N(m / 2)))));
}
function flist(p) {
  // {c, f:[[factor,mult]]}
  p = expand(p);
  const c = numContent(p),
    m = new Map();
  let c2: Nodo = ONE;
  const put = (f, k) => {
    const s = str(f),
      o = m.get(s);
    if (o) o[1] += k;
    else m.set(s, [f, k]);
  };
  const rec = p => {
    if (isNum(p)) {
      c2 = nmul(c2, p);
      return;
    }
    const G = gens(p),
      g = G.filter(x => x.t === 's' && deg(x)).sort((a, b) => polyIn(p, a).length - polyIn(p, b).length)[0] || G[0];
    if (p.t !== '+') {
      for (const f of factors(p)) {
        if (isNum(f)) {
          c2 = nmul(c2, f);
          continue;
        }
        const [b, x] = splitPow(f);
        isInt(x) && x.n > 0n ? put(b, Number(x.n)) : put(f, 1);
      }
      return;
    }
    for (const h of G) {
      const P = polyIn(p, h),
        k = P.findIndex(x => !is0(x));
      if (k > 0) {
        put(h, k);
        return rec(fromPoly(P.slice(k), h));
      }
    }
    const P = polyIn(p, g),
      n = P.length - 1,
      ct = P.reduce((a, b) => GCD(a, b), ZERO);
    if (!isNum(ct)) {
      rec(ct);
      return rec(divm(p, ct));
    }
    if (n === 1) return put(p, 1);
    const h = GCD(p, fromPoly(P.map((x, i) => mul(N(i), x)).slice(1), g));
    if (!isNum(h)) {
      rec(h);
      return rec(divm(p, h));
    }
    if (P.every(isInt)) {
      const L = factorInt(P.map(x => x.n));
      L.forEach(f =>
        put(
          fromPoly(
            f.map(x => N(x)),
            g,
          ),
          1,
        ),
      );
      return;
    }
    if (n === 2) {
      const [c0, b, a] = P,
        s = sqrtP(expand(sub(mul(b, b), mul(N(4), a, c0))));
      if (s) {
        const q = add(mulx(mul(TWO, a), g), b, neg(s)),
          f = prim(
            divm(
              q,
              polyIn(q, g).reduce((x, y) => GCD(x, y), ZERO),
            ) || q,
          ),
          r = divm(p, f);
        if (r) {
          put(f, 1);
          return rec(r);
        }
      }
    }
    if (G.length === 2 && G.every(x => x.t === 's')) {
      const y = G.find(x => x !== g),
        D = terms(p).map(deg);
      if (D.every(d => d === D[0]) && n === D[0]) {
        const L = factorInt(polyIn(replace(p, y, ONE), g).map(x => x.n));
        L.forEach(f => put(add(ZERO, ...f.map((k, i) => mul(N(k), pow(g, N(i)), pow(y, N(f.length - 1 - i))))), 1));
        return;
      }
    }
    put(p, 1);
  };
  rec(divm(p, c));
  return { c: nmul(c, c2), f: [...m.values()] };
}
function factor(e) {
  if (GRUPO.has(e.t)) return rebuild(e, factor);
  if (isInt(e) && e.n > 3n) {
    const o = [];
    let n = e.n;
    for (let p = 2n; p * p <= n && p < 2000000n; p++) {
      let k = 0;
      while (n % p === 0n) {
        n /= p;
        k++;
      }
      if (k) o.push(k > 1 ? { t: '^', b: N(p), e: N(k) } : N(p));
    }
    if (n > 1n) o.push(N(n));
    return o.length > 1 ? { t: '*', a: o } : o[0];
  }
  if (isNum(e)) return e;
  const [n, d] = cancel(...nd(e)),
    A = flist(n),
    B = flist(d);
  return mul(A.c, pow(B.c, M1), ...A.f.map(([f, k]) => pow(f, N(k))), ...B.f.map(([f, k]) => pow(f, N(-k))));
}
function rFactor(e) {
  // con raíces cuadradas
  const go = f => {
    const x = S([...syms(f)][0] || 'X'),
      P = poly(f, x);
    if (!P || P.length !== 3) return f;
    const D = expand(sub(mul(P[1], P[1]), mul(N(4), P[0], P[2])));
    if (!isN(D) || isNeg(D)) return f;
    const r = quadr(P);
    return mul(P[2], sub(x, r[0]), sub(x, r[1]));
  };
  return mul(
    ...factors(factor(e)).map(f => {
      const [b, x] = splitPow(f);
      return b.t === '+' ? pow(go(b), x) : f;
    }),
  );
}
const quadr = ([c, b, a]: Nodo[]) => {
  const D = simplify(expand(sub(mul(b, b), mul(N(4), a, c))));
  let s = sqrtSafe(D);
  return [neg(s), s].map(q => simplify(div(add(neg(b), q), mul(TWO, a))));
};
const sqrtSafe = D => {
  if (isNum(D)) return sqrt(D);
  try {
    const s = sqrtP(D);
    if (s) return s;
    const L = flist(D);
    let o = ONE,
      i = L.c;
    for (const [f, k] of L.f) {
      o = mul(o, pow(f, N(Math.floor(k / 2))));
      if (k % 2) i = mul(i, f);
    }
    return mul(o, sqrt(expand(i)));
  } catch (e) {
    return sqrt(D);
  }
};

// ---------- derivar ----------
const conTan = e =>
  str(e)
    .replace(/atan\(/g, '')
    .includes('tan('); // con tangentes la calculadora no simplifica la derivada
let TANQ = false; // la orden diff deja la derivada de tan como tan²+1; las integrales usan 1÷cos²
function diff(e, x) {
  if (GRUPO.has(e.t)) return rebuild(e, y => diff(y, x));
  if (free(e, x)) return ZERO;
  switch (e.t) {
    case 's':
      return ONE;
    case '+':
      return add(...e.a.map(y => diff(y, x)));
    case '*':
      return add(...e.a.map((y, i) => mul(diff(y, x), ...e.a.filter((_, j) => j !== i))));
    case '^':
      if (free(e.e, x)) return mul(e.e, pow(e.b, sub(e.e, ONE)), diff(e.b, x));
      if (free(e.b, x)) return mul(e, fn('ln', e.b), diff(e.e, x));
      return mul(e, diff(mul(e.e, fn('ln', e.b)), x));
    case 'fn': {
      const u = e.a[0],
        d = diff(u, x),
        q = v => pow(v, TWO);
      const D = {
        sin: () => fn('cos', u),
        cos: () => neg(fn('sin', u)),
        tan: () => (TANQ ? add(pow(e, TWO), ONE) : pow(fn('cos', u), N(-2))),
        asin: () => pow(sub(ONE, q(u)), N(-1, 2)),
        acos: () => neg(pow(sub(ONE, q(u)), N(-1, 2))),
        atan: () => pow(add(ONE, q(u)), M1),
        sinh: () => fn('cosh', u),
        cosh: () => fn('sinh', u),
        tanh: () => pow(fn('cosh', u), N(-2)),
        asinh: () => pow(add(q(u), ONE), N(-1, 2)),
        acosh: () => pow(sub(q(u), ONE), N(-1, 2)),
        atanh: () => pow(sub(ONE, q(u)), M1),
        log: () => pow(mul(u, fn('ln', N(10))), M1),
        Abs: () => div(u, e),
      };
      if (e.f === 'ln') {
        if (u.t === 'fn' && u.f === 'Abs') return div(diff(u.a[0], x), u.a[0]);
        return div(d, u);
      }
      if (e.f === '∫' && str(e.a[1]) === str(x) && e.a.length === 2) return u;
      if (D[e.f]) return mul(D[e.f](), d);
    }
  }
  throw MA("Can't Solve");
}

// ---------- integrar ----------
const U = S('µ');
const lin = (u, x) => {
  const p = poly(u, x);
  return p && p.length === 2 ? p : null;
};
const lnA = u => fn('ln', fn('Abs', u));
function subexprs(e, x, out = new Map()) {
  if (free(e, x)) return out;
  if (e.t !== 's') out.set(str(e), e);
  kids(e).forEach(k => subexprs(k, x, out));
  return out;
}
function table(e, x) {
  if (e.t === 's') return mul(HALF, pow(x, TWO));
  if (e.t === '^') {
    if (free(e.e, x)) {
      const l = lin(e.b, x);
      if (l) return is1(neg(e.e)) ? div(lnA(e.b), l[1]) : div(pow(e.b, add(e.e, ONE)), mul(l[1], add(e.e, ONE)));
      if (e.b.t === 'fn' && str(e.e) === '-2') {
        const m = lin(e.b.a[0], x),
          t = { cos: 'tan', cosh: 'tanh' }[e.b.f];
        if (m && t) return div(fn(t, e.b.a[0]), m[1]);
        if (m && e.b.f === 'sin') return neg(div(pow(fn('tan', e.b.a[0]), M1), m[1]));
      }
      if (e.b.t === 'fn' && str(e.e) === '-1') {
        const u = e.b.a[0],
          m = lin(u, x);
        if (m && e.b.f === 'cos')
          return div(mul(HALF, sub(lnA(add(fn('sin', u), ONE)), lnA(sub(fn('sin', u), ONE)))), m[1]);
        if (m && e.b.f === 'sin')
          return div(mul(HALF, sub(lnA(sub(fn('cos', u), ONE)), lnA(add(fn('cos', u), ONE)))), m[1]);
      }
      if (e.b.t === 'fn' && e.b.f === 'tan' && isInt(e.e) && e.e.n > 1n) {
        const u = e.b.a[0],
          m = lin(u, x),
          k = e.e;
        if (m) {
          const r = integ(pow(e.b, sub(k, TWO)), x, 0);
          return r && sub(div(pow(e.b, sub(k, ONE)), mul(m[1], sub(k, ONE))), r);
        }
      }
      const q = poly(e.b, x);
      if (q && q.length === 3 && (str(e.e) === '1÷2' || str(e.e) === '-1÷2')) {
        const [c, b, a] = q,
          D = simplify(sub(mul(N(4), a, c), mul(b, b))),
          l2 = add(mul(TWO, a, x), b);
        if (!isNum(a)) return null;
        const I0 = isNeg(a)
          ? neg(div(fn('asin', simplify(div(l2, sqrt(neg(D))))), sqrt(neg(a))))
          : div(lnA(add(mul(TWO, sqrt(a), sqrt(e.b)), l2)), sqrt(a));
        return isNeg(e.e) ? I0 : add(div(mul(l2, e), mul(N(4), a)), mul(div(D, mul(N(8), a)), I0));
      }
    } else if (free(e.b, x)) {
      const l = lin(e.e, x);
      if (l) return div(e, mul(l[1], fn('ln', e.b)));
    }
  }
  if (e.t === 'fn') {
    const u = e.a[0],
      l = lin(u, x);
    if (!l) return null;
    const q = pow(u, TWO),
      T = {
        sin: () => neg(fn('cos', u)),
        cos: () => fn('sin', u),
        tan: () => neg(lnA(fn('cos', u))),
        sinh: () => fn('cosh', u),
        cosh: () => fn('sinh', u),
        tanh: () => fn('ln', fn('cosh', u)),
        ln: () => sub(mul(u, e), u),
        log: () => sub(mul(u, e), div(u, fn('ln', N(10)))),
        asin: () => add(mul(u, e), sqrt(sub(ONE, q))),
        acos: () => sub(mul(u, e), sqrt(sub(ONE, q))),
        atan: () => sub(mul(u, e), mul(HALF, fn('ln', add(q, ONE)))),
        Abs: () => mul(HALF, u, e),
        asinh: () => sub(mul(u, e), sqrt(add(q, ONE))),
        acosh: () => sub(mul(u, e), sqrt(sub(q, ONE))),
      }[e.f];
    return T ? div(T(), l[1]) : null;
  }
  return null;
}
function ratInt(e, x) {
  // función racional de x
  let [n, d] = cancel(...nd(e));
  let A = poly(n, x),
    B = poly(d, x);
  if (!A || !B || B.length < 2) return null;
  const Q = [];
  while (A.length >= B.length) {
    const k = A.length - B.length,
      c = simplify(div(A[A.length - 1], B[B.length - 1]));
    Q[k] = c;
    for (let i = 0; i < B.length; i++) A[i + k] = simplify(sub(A[i + k], mul(c, B[i])));
    A.pop();
    if (!A.length) A = [ZERO];
    if (A.length === 1 && B.length > 1) break;
  }
  let out = add(ZERO, ...Q.map((c, i) => (c ? div(mul(c, pow(x, N(i + 1))), N(i + 1)) : ZERO)));
  if (A.every(is0)) return out;
  const L = flist(fromPoly(B, x)),
    fs = L.f.filter(f => has(f[0], x)).map(([f, m]) => [poly(f, x), m, f]),
    k0 = mul(L.c, ...L.f.filter(f => free(f[0], x)).map(([f, m]) => pow(f, N(m))));
  if (fs.some(([p]) => p.length > 3)) return null;
  const D = fromPoly(B, x),
    un = [];
  for (const [p, m, f] of fs)
    for (let j = 1; j <= m; j++)
      for (let i = 0; i < p.length - 1; i++)
        un.push({ f, p, j, i, P: poly(mulx(divm(D, expand(pow(f, N(j)))), pow(x, N(i))), x) });
  const M = [],
    sz = B.length - 1;
  for (let r = 0; r < sz; r++) M.push([...un.map(u => u.P[r] || ZERO), A[r] || ZERO]);
  const s = gauss(M);
  if (!s) return null;
  for (let q = 0; q < un.length; q++) {
    const { p, j, f } = un[q];
    if (p.length === 2) {
      if (!is0(s[q])) out = add(out, mul(s[q], table(pow(f, N(-j)), x)));
      continue;
    }
    const C = s[q],
      G = s[++q],
      [c, b, a] = p,
      dl = simplify(sub(mul(N(4), a, c), mul(b, b))); // (Gx+C)/f^j
    const h = div(G, mul(TWO, a)),
      k = simplify(sub(C, mul(h, b)));
    if (!is0(G)) out = add(out, mul(h, j === 1 ? lnA(f) : div(pow(f, N(1 - j)), N(1 - j))));
    if (is0(k)) continue;
    const l2 = add(mul(TWO, a, x), b);
    const J = n => {
      if (n === 1) {
        const neg0 = isNeg(dl);
        const r = sqrt(neg0 ? neg(dl) : dl);
        return neg0
          ? div(sub(lnA(sub(l2, r)), lnA(add(l2, r))), r)
          : mul(div(TWO, r), fn('atan', simplify(div(l2, r))));
      }
      return add(
        div(l2, mul(N(n - 1), dl, pow(f, N(n - 1)))),
        mul(div(mul(N(2 * (2 * n - 3)), a), mul(N(n - 1), dl)), J(n - 1)),
      );
    };
    out = add(out, mul(k, J(j)));
  }
  return out;
}
function gauss(M) {
  // matriz ampliada con entradas simbólicas; null si es singular
  const n = M.length,
    w = M[0].length - 1;
  if (n < w) return null;
  M = M.map(r => r.slice());
  for (let c = 0; c < w; c++) {
    let p = -1;
    for (let r = c; r < n; r++) {
      M[r][c] = simplify(M[r][c]);
      if (!is0(M[r][c]) && (p < 0 || isNum(M[r][c]))) p = r;
    }
    if (p < 0) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let j = w; j >= c; j--) M[c][j] = simplify(div(M[c][j], M[c][c]));
    for (let r = 0; r < n; r++)
      if (r !== c && !is0(M[r][c]))
        for (let j = w; j >= c; j--) M[r][j] = simplify(sub(M[r][j], mul(M[r][c], M[c][j])));
  }
  for (let r = w; r < n; r++) if (!is0(simplify(M[r][w]))) return null;
  return M.slice(0, w).map(r => r[w]);
}
let ibudget = 0;
function integ(e, x, dp = 0) {
  if (--ibudget < 0) return null;
  if (free(e, x)) return mul(e, x);
  if (e.t === '+') {
    const r = e.a.map(t => integ(t, x, dp));
    if (r.every(Boolean)) return add(...r);
  }
  const k = factors(e).filter(f => free(f, x));
  if (k.length) {
    const r = integ(mul(ONE, ...factors(e).filter(f => !free(f, x))), x, dp);
    return r && mul(...k, r);
  }
  const t = table(e, x);
  if (t) return t;
  if (dp > 5) return null;
  {
    const [n, d] = nd(e),
      a = poly(n, x),
      b = poly(d, x);
    if (a && b && b.length > 1) {
      const r = ratInt(e, x);
      if (r) return r;
    } else if (a && b && e.t !== '+') {
      const y = expand(e);
      if (y.t === '+') return integ(y, x, dp + 1);
    }
  }
  const fs = factors(e);
  // e^(ax)·sin(bx)
  if (fs.length === 2) {
    const ex = fs.find(f => f.t === '^' && free(f.b, x) && lin(f.e, x)),
      tr = fs.find(f => f.t === 'fn' && (f.f === 'sin' || f.f === 'cos') && lin(f.a[0], x));
    if (ex && tr) {
      const a = mul(lin(ex.e, x)[1], fn('ln', ex.b)),
        b = lin(tr.a[0], x)[1],
        u = tr.a[0],
        s = fn('sin', u),
        c = fn('cos', u);
      return mul(
        ex,
        tr.f === 'sin' ? sub(mul(a, s), mul(b, c)) : add(mul(a, c), mul(b, s)),
        pow(add(mul(a, a), mul(b, b)), M1),
      );
    }
  }
  // sustitución u = g(x)
  const subs = [pow(x, TWO), pow(x, N(3)), ...subexprs(e, x).values()]
    .filter(g => g !== e && !lin(g, x) && !(g.t === '*' && !isNum(g.a[0])) && has(g, x))
    .sort((a, b) => str(b).length - str(a).length)
    .slice(0, 14);
  for (const g of subs) {
    try {
      const dg = diff(g, x);
      if (is0(dg)) continue;
      let q = mul(e, pow(dg, M1));
      for (const c of [q, simplify(q), simplify(tanOut(q))]) {
        const r = replPow(c, g, U);
        if (free(r, x)) {
          const y = integ(r, U, dp + 1);
          if (y) return replace(y, U, g);
        }
      }
    } catch (z) {
      if (!z.casio) throw z;
    }
  }
  // potencias impares de sin y cos
  for (const [a, b, sg] of [
    ['sin', 'cos', M1],
    ['cos', 'sin', ONE],
  ]) {
    const i = fs.findIndex(f => {
      const [bb, xx] = splitPow(f);
      return bb.t === 'fn' && bb.f === a && isInt(xx) && xx.n > 1n && xx.n % 2n === 1n && lin(bb.a[0], x);
    });
    if (i >= 0) {
      const [bb, xx] = splitPow(fs[i]),
        u = bb.a[0],
        g = fn(b, u),
        r = replace(mul(...fs.filter((_, j) => j !== i), pow(sub(ONE, pow(g, TWO)), N((xx.n - 1n) / 2n))), g, U);
      if (free(r, x)) {
        const y = integ(expand(r), U, dp + 1);
        if (y) return div(mul(sg, replace(y, U, g)), lin(u, x)[1]);
      }
    }
  }
  // partes
  const parts = (u, dv) => {
    const v = integ(dv, x, dp + 1);
    if (!v) return null;
    const r = integ(simplify(mul(v, diff(u, x))), x, dp + 1);
    return r && sub(mul(u, v), r);
  };
  const pol = fs.filter(f => poly(f, x)),
    oth = fs.filter(f => !poly(f, x));
  if (oth.length === 1 && pol.length) {
    const o = oth[0],
      [ob, oe] = splitPow(o),
      P = mul(...pol);
    if (
      (o.t === '^' && free(o.b, x) && lin(o.e, x)) ||
      (o.t === 'fn' && ['sin', 'cos', 'sinh', 'cosh'].includes(o.f) && lin(o.a[0], x)) ||
      (o.t === '^' && str(o.e) === '-2' && ob.t === 'fn')
    )
      return parts(expand(P), o);
    if (
      ob.t === 'fn' &&
      ['ln', 'log', 'atan', 'asin', 'acos', 'asinh', 'acosh', 'atanh'].includes(ob.f) &&
      isInt(oe) &&
      oe.n > 0n
    )
      return parts(o, expand(P));
  }
  if (e.t === '^' && e.b.t === 'fn' && isInt(e.e) && e.e.n > 1n && ['ln', 'asin', 'acos'].includes(e.b.f))
    return parts(e, ONE);
  {
    const l = fs.find(f => {
      const [b, q] = splitPow(f);
      return b.t === 'fn' && b.f === 'ln' && isInt(q) && q.n > 0n;
    });
    if (l && fs.length > 1) {
      const r = parts(l, mul(...fs.filter(f => f !== l)));
      if (r) return r;
    }
  }
  // x^(1/q) y (ax+b)^(p/q)
  const rt = [...subexprs(e, x).values()].find(g => g.t === '^' && isN(g.e) && g.e.d > 1n && lin(g.b, x));
  if (rt) {
    const l = lin(rt.b, x),
      q = rt.e.d,
      X = div(sub(pow(U, N(q)), l[0]), l[1]),
      k = str(rt.b);
    const r = y =>
      y.t === '^' && str(y.b) === k && isN(y.e)
        ? pow(U, mul(y.e, N(q)))
        : str(y) === k
          ? pow(U, N(q))
          : str(y) === str(x)
            ? X
            : rebuild(y, r);
    const z = integ(simplify(mul(r(e), N(q), pow(U, N(q - 1n)), pow(l[1], M1))), U, dp + 1);
    if (z) return replace(z, U, pow(rt.b, N(1, q)));
  }
  if (/sin\(|cos\(/.test(str(e))) {
    const y = tCollect(e);
    if (str(y) !== str(e) && y.t === '+') {
      const r = integ(y, x, dp + 1);
      if (r) return r;
    }
  }
  for (const f of [expand, simplify, tanOut]) {
    const y = f(e);
    if (str(y) !== str(e)) {
      const r = integ(y, x, dp + 1);
      if (r) return r;
    }
  }
  return null;
}
// como replace, pero con g = b^k también cambia b^(k·m) por v^m
function replPow(e, g, v) {
  if (g.t !== '^' || !isInt(g.e)) return replace(e, g, v);
  const k = str(g.b);
  const r = (y: Nodo) =>
    y.t === '^' && str(y.b) === k && isInt(y.e) && (y.e.n as bigint) % g.e.n === 0n
      ? pow(v, N(y.e.n / g.e.n))
      : rebuild(y, r);
  return r(e);
}
function checkInt(r, e, x) {
  // compara numéricamente la derivada con el integrando
  let d;
  try {
    d = diff(r, x);
  } catch (z) {
    return false;
  }
  let ok = 0;
  const o = [...syms(add(e, x))].filter(s => s !== x.s);
  for (const p of [0.37, 1.29, 0.81, 2.63, -0.58, -1.71, 5.3]) {
    const env = { [x.s]: p };
    o.forEach((s, i) => (env[s] = 1.3 + 0.47 * i));
    let a, b;
    try {
      a = ev(d, env);
      b = ev(e, env);
    } catch (z) {
      continue;
    }
    if (![...a, ...b].every(Number.isFinite)) continue;
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-6 * (1 + Math.hypot(...b))) return false;
    ok++;
  }
  return ok > 0;
}
const dropC = (r, x) => (r.t === '+' ? add(ZERO, ...r.a.filter(t => !free(t, x))) : r);
function antider(e, x) {
  ibudget = 600;
  let r = null;
  try {
    r = integ(e, x);
  } catch (z) {
    if (!z.casio) throw z;
  }
  if (!r) return null;
  let s = r;
  try {
    const q = simplify(r);
    if (score(q) < score(r)) s = q;
  } catch (z) {}
  for (const c of [s, r]) if (checkInt(c, e, x)) return dropC(c, x);
  return null;
}
function integral(e, x, a, b) {
  if (e.t === '=') return { t: '=', l: integral(e.l, x, a, b), r: integral(e.r, x, a, b) };
  x = x || S('X');
  const G = antider(e, x);
  if (!a) return G || { t: 'fn', f: '∫', a: [e, x] };
  if (!b) throw MA('Arg ERROR');
  const na = tryN(a),
    nb = tryN(b),
    numeric = !syms(e).size || [...syms(e)].every(s => s === x.s);
  let q = NaN;
  if (numeric && !Number.isNaN(na) && !Number.isNaN(nb)) {
    try {
      q = quad(t => evr(e, { [x.s]: t }), na, nb);
    } catch (z) {
      q = NaN;
    }
  }
  if (G) {
    const at = (p, s) => {
      const v = str(p);
      if (v === '∞' || v === '-∞') return limit(G, x, p);
      try {
        return replace(G, x, p);
      } catch (z) {
        return limit(G, x, p, s);
      }
    };
    let r = null;
    try {
      r = simplify(sub(at(b, -1), at(a, 1)));
    } catch (z) {
      if (!z.casio) throw z;
    }
    if (r && has(r, INF)) {
      if (/^-?∞$/.test(str(r))) return r;
      throw MA();
    }
    if (r && !(numeric && !Number.isNaN(na))) return r;
    if (r) {
      const v = tryN(r);
      if (Math.abs(v - q) < 1e-6 * (1 + Math.abs(v))) return r;
    }
    if (Number.isNaN(q)) throw MA();
    // discrepancia: puede haber un polo en el intervalo
    const lo = Math.max(na, -1e3),
      hi = Math.min(nb, 1e3);
    let big = 0;
    for (let i = 1; i < 4000; i++) {
      const v = tryN(e, { [x.s]: lo + ((hi - lo) * i) / 4000 });
      if (Number.isNaN(v) || Math.abs(v) > 1e3 * (1 + Math.abs(q))) big++;
    }
    if (big) throw MA();
  }
  if (!Number.isNaN(q)) return recognize(q) || F(+q.toPrecision(11));
  return { t: 'fn', f: '∫', a: [e, x, a, b] };
}

// ---------- límites ----------
function recognize(v, tol = 1e-9) {
  if (v === Infinity) return INF;
  if (v === -Infinity) return neg(INF);
  if (Math.abs(v) < 1e-10) return ZERO;
  for (const c of [
    ONE,
    PI,
    E,
    pow(E, M1),
    sqrt(TWO),
    sqrt(N(3)),
    fn('ln', TWO),
    pow(PI, M1),
    sqrt(PI),
    pow(PI, TWO),
    pow(E, TWO),
    pow(E, N(-2)),
    sqrt(E),
    pow(E, HALF),
  ]) {
    const q = v / tryN(c),
      r = ratApprox(q, 200, tol);
    if (r) return mul(r, c);
  }
  return null;
}
function ratApprox(x, maxd = 100000, tol = 1e-12) {
  let [h0, h1, k0, k1] = [0, 1, 1, 0],
    y = x;
  for (let i = 0; i < 30; i++) {
    const a = Math.floor(y);
    [h0, h1] = [h1, a * h1 + h0];
    [k0, k1] = [k1, a * k1 + k0];
    if (k1 > maxd || Math.abs(h1) > 1e15) return null;
    if (Math.abs(x - h1 / k1) <= tol * Math.max(1e-3, Math.abs(x))) return N(h1, k1);
    y = 1 / (y - a);
  }
  return null;
}
function nlim(f) {
  // t->0+
  const raw = [];
  for (let k = 1; k <= 7; k++) raw.push(f(10 ** -k));
  const g = raw.filter(Number.isFinite);
  if (g.length < 3) {
    const l = raw.filter(v => !Number.isNaN(v));
    return l.length && Math.abs(l[l.length - 1]) === Infinity ? l[l.length - 1] : NaN;
  }
  const a = g[g.length - 1],
    b = g[g.length - 2],
    c = g[g.length - 3];
  if (raw.includes(Infinity) && a > 1e6) return Infinity;
  if (raw.includes(-Infinity) && a < -1e6) return -Infinity;
  if (
    Math.abs(a) > Math.abs(b) * 1.05 &&
    Math.abs(b) > Math.abs(c) * 1.05 &&
    (Math.abs(a) > 50 || (Math.abs(a - b) > 0.9 * Math.abs(b - c) && Math.abs(a) > 5))
  )
    return a > 0 ? Infinity : -Infinity;
  if (Math.abs(a) < 1e-5 && Math.abs(a) <= Math.abs(c)) return 0;
  const T = [];
  let best = NaN,
    err = Infinity;
  for (let k = 0; k < 11; k++) {
    const r = [f(0.2 * 2 ** -k)];
    for (let j = 1; j <= k; j++) r.push(r[j - 1] + (r[j - 1] - T[k - 1][j - 1]) / (2 ** j - 1));
    T.push(r);
    if (k) {
      const d = Math.abs(r[k] - T[k - 1][k - 1]);
      if (d < err) {
        err = d;
        best = r[k];
      }
    }
  }
  if (err < 1e-6 * (1 + Math.abs(best))) return best;
  if (Math.abs(a - b) < 1e-4 * (1 + Math.abs(a))) return a;
  return NaN;
}
function limit(e, x, a, dir?: any) {
  const inf = str(a) === '∞' ? 1 : str(a) === '-∞' ? -1 : 0,
    d = dir ? (typeof dir === 'number' ? dir : Math.sign(num(dir))) : 0;
  if (!inf && !has(e, 'Abs') && !has(e, 'Int')) {
    try {
      const r = replace(e, x, a);
      if (free(r, INF)) return simplify(r);
    } catch (z) {
      if (!z.casio) throw z;
    }
  }
  const others = [...syms(e)].some(s => s !== x.s) || (!inf && syms(a).size);
  let ex = null;
  try {
    ex = symLim(inf ? replace(e, x, mul(N(inf), pow(U, M1))) : replace(e, x, add(a, U)), 0);
  } catch (z) {
    if (!z.casio) throw z;
  }
  if (others) {
    if (ex) return ex;
    throw MA("Can't Solve");
  }
  const f = s => t => tryN(e, { [x.s]: inf ? inf / t : num0(a) + s * t });
  let L = nlim(f(d || 1));
  if (!inf && !d) {
    const M = nlim(f(-1));
    if (Number.isNaN(L)) L = M;
    else if (!Number.isNaN(M) && !(L === M || Math.abs(L - M) < 1e-4 * (1 + Math.abs(L)))) throw MA('Undefined');
  }
  if (Number.isNaN(L)) {
    if (ex) return ex;
    throw MA('Undefined');
  }
  if (Math.abs(L) === Infinity) return L > 0 ? INF : neg(INF);
  if (ex && Math.abs(tryN(ex) - L) < 1e-3 * (1 + Math.abs(L))) return ex;
  return recognize(L, 1e-7) || F(+L.toPrecision(8));
}
const num0 = a => tryN(a);
function symLim(e, k) {
  // límite para µ->0 por simplificación y L'Hôpital
  if (k > 7) return null;
  try {
    return simplify(replace(e, U, ZERO));
  } catch (z) {
    if (!z.casio) throw z;
  }
  if (e.t === '^' && has(e.e, U)) {
    const l = symLim(simplify(mul(e.e, fn('ln', e.b))), k + 1);
    return l && pow(E, l);
  }
  let [n, d] = cancel(...nd(e));
  if (isNum(d)) {
    try {
      return simplify(replace(div(n, d), U, ZERO));
    } catch (q) {
      if (!q.casio) throw q;
      return null;
    }
  }
  const z = v => {
      try {
        return replace(v, U, ZERO);
      } catch (q) {
        if (!q.casio) throw q;
        return null;
      }
    },
    n0 = z(n),
    d0 = z(d);
  if (!n0 || !d0) return null;
  if (!isZero(d0)) return simplify(div(n0, d0));
  if (!isZero(n0)) return null;
  return symLim(simplify(div(diff(n, U), diff(d, U))), k + 1);
}

// ---------- resolver ----------
function numRoots(c) {
  // Durand-Kerner; c = coeficientes complejos, de menor a mayor
  const n = c.length - 1,
    l = c[n],
    m = l[0] ** 2 + l[1] ** 2,
    a = c.map(z => cmul(z, [l[0] / m, -l[1] / m]));
  let r = [];
  const R = 1 + Math.max(...a.slice(0, n).map(z => Math.hypot(...z)));
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * i) / n + 0.4;
    r.push([R * 0.5 * Math.cos(t), R * 0.5 * Math.sin(t)]);
  }
  for (let it = 0; it < 800; it++) {
    let mv = 0;
    for (let i = 0; i < n; i++) {
      let p = [1, 0];
      for (let k = n - 1; k >= 0; k--) {
        p = cmul(p, r[i]);
        p = [p[0] + a[k][0], p[1] + a[k][1]];
      }
      let q = [1, 0];
      for (let j = 0; j < n; j++) if (j !== i) q = cmul(q, [r[i][0] - r[j][0], r[i][1] - r[j][1]]);
      const w = q[0] ** 2 + q[1] ** 2;
      if (!w) {
        r[i][0] += 1e-6;
        mv = 1;
        continue;
      }
      const s = cmul(p, [q[0] / w, -q[1] / w]);
      r[i] = [r[i][0] - s[0], r[i][1] - s[1]];
      mv = Math.max(mv, Math.hypot(...s));
    }
    if (mv < 1e-15 * R) break;
  }
  const tol = 1e-7;
  r = r.map(z => {
    const s = Math.hypot(...z) || 1;
    const y = [Math.abs(z[0]) < tol * s ? 0 : z[0], Math.abs(z[1]) < tol * s ? 0 : z[1]];
    return y;
  });
  return r.sort((p, q) => +(p[1] !== 0) - +(q[1] !== 0) || p[0] - q[0] || q[1] - p[1]);
}
const uniq = (L): Nodo[] => [...new Map<string, Nodo>(L.map(e => [str(e), e])).values()];
function rootsPoly(P) {
  // ceros de un factor irreducible
  const n = P.length - 1;
  if (n === 1) return [simplify(neg(div(P[0], P[1])))];
  if (n === 2) return quadr(P);
  if (P.slice(1, n).every(is0)) {
    const c = simplify(neg(div(P[0], P[n])));
    if (isN(c)) {
      if (n % 2) return [pow(c, N(1, n))];
      if (!isNeg(c)) {
        const r = pow(c, N(1, n));
        return [neg(r), r];
      }
    }
  }
  if (n % 2 === 0 && P.every((c, i) => i % 2 === 0 || is0(c)))
    return rootsPoly(P.filter((_, i) => i % 2 === 0)).flatMap(v => {
      const s = sqrt(v);
      return [neg(s), s];
    });
  const c = P.map(k => {
    try {
      return ev(k);
    } catch (z) {
      throw MA("Can't Solve");
    }
  });
  return numRoots(c).map(z => toExpr(z.map(v => +v.toPrecision(12))));
}
function solve1(f, x, dp = 0) {
  // f = 0
  if (dp > 6) throw MA("Can't Solve");
  let [n] = cancel(...nd(simplify(f)));
  if (is0(n)) return [x];
  if (free(n, x)) return [];
  // e^(kx): todo en función de e^x
  const exps = [...subexprs(n, x).values()].filter(g => g.t === '^' && free(g.b, x) && !free(g.e, x));
  if (exps.length) {
    const l = exps.map(g => {
        const p = lin(g.e, x);
        return p && isN(p[1]) ? [g, p] : null;
      }),
      b = str(exps[0].b);
    const bs = exps.map(g => g.b);
    if (l.every(Boolean) && bs.every(isInt) && new Set(bs.map(str)).size > 1) {
      const m = bs.reduce((a, c) => (a.n < c.n ? a : c)),
        ks = bs.map(c => {
          let k = 0,
            v = c.n;
          while ((v as bigint) % m.n === 0n) {
            v /= m.n;
            k++;
          }
          return v === 1n ? k : 0;
        });
      if (ks.every(Boolean)) {
        const r = y =>
          y.t === '^' && isInt(y.b) && !free(y.e, x)
            ? pow(m, mul(N(ks[bs.findIndex(c => str(c) === str(y.b))]), y.e))
            : rebuild(y, r);
        return solve1(r(n), x, dp + 1);
      }
    }
    if (l.every(Boolean) && exps.every(g => str(g.b) === b)) {
      let g = 0n,
        dd = 1n;
      l.forEach(([, p]) => {
        dd = (dd / gcd(dd, p[1].d)) * p[1].d;
      });
      l.forEach(([, p]) => {
        g = gcd(g, p[1].n * (dd / p[1].d));
      });
      const u = N(g, dd),
        base = exps[0].b,
        r = y => {
          if (y.t === '^' && str(y.b) === b && !free(y.e, x)) {
            const p = lin(y.e, x);
            return mul(pow(base, p[0]), pow(U, div(p[1], u)));
          }
          return rebuild(y, r);
        };
      const m = r(n);
      if (free(m, x))
        return solve1(m, U, dp + 1)
          .filter(v => {
            const w = tryN(v);
            return Number.isNaN(w) ? syms(v).size > 0 : w > 0;
          })
          .map(v => simplify(div(div(fn('ln', v), fn('ln', base)), u)));
    }
  }
  const P = poly(n, x);
  if (P)
    return uniq(
      flist(n)
        .f.filter(q => has(q[0], x))
        .sort((a, b) => poly(a[0], x).length - poly(b[0], x).length)
        .flatMap(([q]) => {
          const p = poly(q, x);
          if (
            p.length > 3 &&
            p.some(k => !isNum(k)) &&
            !p.slice(1, -1).every(is0) &&
            syms(add(...p.map((k, i) => mul(k, pow(PI, N(i)))))).size
          )
            throw MA("Can't Solve");
          return rootsPoly(p);
        }),
    );
  const L = flist(n).f.filter(q => has(q[0], x));
  if (L.length > 1) {
    const o = [];
    let any = false;
    for (const [q] of L) {
      try {
        o.push(...solve1(q, x, dp + 1));
        any = true;
      } catch (z) {
        if (!z.casio) throw z;
      }
    }
    if (any) return uniq(o);
  }
  // potencia con x en base conocida o ln: aislar núcleos
  const ker: Nodo[] = uniq(
    [...subexprs(n, x).values()].filter(g => g.t === 'fn' || (g.t === '^' && !(isInt(g.e) && g.e.n > 0n))),
  ).sort((a, b) => str(b).length - str(a).length);
  const inv = (g, v) => {
    const u = g.a ? g.a[0] : null,
      T = mul(TWO, PI, S('@')),
      w = tryN(v),
      so = r => solve1(sub(g.t === '^' ? g.b : u, r), x, dp + 1);
    if (g.t === '^') {
      if (free(g.e, x)) {
        if (isN(g.e) && g.e.d % 2n === 0n && w < 0) return [];
        return so(simplify(pow(v, pow(g.e, M1))));
      }
      if (free(g.b, x)) return solve1(sub(g.e, div(fn('ln', v), fn('ln', g.b))), x, dp + 1);
      throw MA("Can't Solve");
    }
    switch (g.f) {
      case 'ln':
        return so(pow(E, v));
      case 'log':
        return so(pow(N(10), v));
      case 'Abs':
        return w < 0 ? [] : [...so(v), ...so(neg(v))];
      case 'sin':
        return Math.abs(w) > 1 ? [] : uniq([...so(add(fn('asin', v), T)), ...so(add(sub(PI, fn('asin', v)), T))]);
      case 'cos':
        return Math.abs(w) > 1 ? [] : uniq([...so(add(fn('acos', v), T)), ...so(add(neg(fn('acos', v)), T))]);
      case 'tan':
        return so(add(fn('atan', v), mul(PI, S('@'))));
      case 'asin':
      case 'acos':
      case 'atan':
      case 'asinh':
      case 'acosh':
      case 'atanh':
        return so(fn(g.f.slice(1), v));
      case 'sinh':
      case 'tanh':
        return so(fn('a' + g.f, v));
      case 'cosh':
        return w < 1 ? [] : [...so(neg(fn('acosh', v))), ...so(fn('acosh', v))];
    }
    throw MA("Can't Solve");
  };
  for (const g of ker) {
    const m = replace(n, g, U);
    if (free(m, x) && poly(m, U)) return uniq(solve1(m, U, dp + 1).flatMap(v => inv(g, v)));
  }
  for (const g of ker)
    if (g.t === '^' && str(g.e) === '1÷2') {
      const q = poly(replace(n, g, U), U);
      if (q && q.length === 2) return solve1(sub(mul(q[1], q[1], g.b), mul(q[0], q[0])), x, dp + 1);
      if (q && q.length === 3)
        return solve1(sub(mul(g.b, pow(q[1], TWO)), pow(add(q[0], mul(q[2], g.b)), TWO)), x, dp + 1);
    }
  for (const [a, b] of [
    ['sin', 'cos'],
    ['cos', 'sin'],
  ]) {
    const m = trigSub(n, a, b);
    if (str(m) !== str(n) && !str(expand(m)).includes(a + '(')) return solve1(expand(m), x, dp + 1);
  }
  {
    const m = simplify(expand(trigSub(n, 'sin', 'cos'))),
      a = [...subexprs(m, x).values()].filter(g => g.t === 'fn' && (g.f === 'sin' || g.f === 'cos'));
    if (a.length === 2 && a[0].f !== a[1].f && str(a[0].a[0]) === str(a[1].a[0])) {
      const s = a.find(g => g.f === 'sin'),
        c = a.find(g => g.f === 'cos'),
        p = poly(replace(m, s, U), U);
      if (p && p.length === 2 && free(p[0], x) && is0(p[0])) return solve1(c, x, dp + 1);
      if (p && p.length === 2 && is0(simplify(div(diff(p[0], x), ONE)).t === 'n' ? ONE : ONE)) {
      }
      if (p && p.length === 2 && free(p[1], x) && str(div(p[0], c)).indexOf('cos') < 0)
        return solve1(add(mul(p[1], fn('tan', s.a[0])), div(p[0], c)), x, dp + 1);
    }
  }
  throw MA("Can't Solve");
}
function solveEq(eq, x) {
  if (eq.t === 'list') return solveSys(eq.a, x && x.t === 'list' ? x.a : [...syms(eq)].sort().map(S));
  if (eq.o) return solveIneq(eq, x);
  if (eq.t === 'chain') throw MA("Can't Solve");
  x = x || S(syms(eq).has('X') ? 'X' : [...syms(eq)][0] || 'X');
  if (x.t === 'list') return solveSys([eq], x.a);
  if (x.t !== 's') throw MA('Arg ERROR');
  const f = eq.t === '=' ? sub(eq.l, eq.r) : eq,
    only = [...syms(f)].every(s => s === x.s);
  let r;
  try {
    r = solve1(f, x);
  } catch (z) {
    if (!z.casio) throw z;
    if (!only) throw MA("Can't Solve");
    r = scan(f, x);
    if (!r.length) throw MA("Can't Solve");
  }
  if (only)
    r = r.filter(v => {
      if (str(v) === x.s) return true;
      try {
        const z = ev(v),
          y = ev(f, { [x.s]: z });
        return Number.isNaN(y[0]) || Math.hypot(...y) < 1e-5 * (1 + Math.hypot(...z) ** 3);
      } catch (q) {
        return false;
      }
    });
  if (OPC.real) r = r.filter(v => !has(v, 'i'));
  if (!r.length) return S('No Solution');
  if (str(r[0]) === x.s) return S('Always True');
  const o = r
    .map(v => [
      v,
      (() => {
        try {
          return ev(v, Object.fromEntries([...syms(v)].map(s => [s, 1.37])));
        } catch (z) {
          return [0, 0];
        }
      })(),
    ])
    .sort((a, b) => +(Math.abs(a[1][1]) > 1e-9) - +(Math.abs(b[1][1]) > 1e-9) || a[1][0] - b[1][0])
    .map(p => ({ t: '=', l: x, r: p[0] }));
  return o.length === 1 ? o[0] : { t: 'list', a: o };
}
const OPC = { real: false, grados: false };
// Con Angle en Deg las cuentas se hacen igual en radianes: gra() pasa cada función a radianes al leerla y sal() la devuelve a grados al mostrarla
const TRI = ['sin', 'cos', 'tan'],
  ATRI = ['asin', 'acos', 'atan'],
  gra = (f, u) =>
    !OPC.grados || u.t === '=' || esC(u)
      ? fn0(f, u)
      : TRI.includes(f)
        ? fn0(f, mul(u, PI, N(1, 180)))
        : ATRI.includes(f) || '°ʳᵍ'.includes(f)
          ? mul(fn0(f, u), N(180), pow(PI, M1))
          : fn0(f, u);
const fn0 = (f, u) => SYM.fn(f, u);
const sal = e => {
  if (!OPC.grados) return e;
  const r = x =>
    x.t === 'fn'
      ? TRI.includes(x.f)
        ? { t: 'fn', f: x.f, a: [mul(r(x.a[0]), N(180), pow(PI, M1))] }
        : ATRI.includes(x.f)
          ? mul({ t: 'fn', f: x.f, a: x.a.map(r) }, PI, N(1, 180))
          : { t: 'fn', f: x.f, a: x.a.map(r) }
      : rebuild(x, r);
  return r(e);
};
const entra = e => {
  if (!OPC.grados) return e;
  const r = x => (x.t === 'fn' && (TRI.includes(x.f) || ATRI.includes(x.f)) ? gra(x.f, r(x.a[0])) : rebuild(x, r));
  return r(e);
};
function solveIneq(q, x) {
  // desigualdades: ceros reales y signo en cada intervalo
  x = x || S(syms(q).has('X') ? 'X' : [...syms(q)][0] || 'X');
  if (x.t !== 's') throw MA('Arg ERROR');
  if (q.l.t === 'fn' && q.l.f === 'Abs' && free(q.r, x) && syms(q.r).size) return CMD.absExpand(q);
  const f = simplify(sub(q.l, q.r)),
    P = poly(f, x),
    o = q.o;
  const vale = v =>
      o === '>'
        ? v > 1e-12
        : o === '<'
          ? v < -1e-12
          : o === '≥'
            ? v >= -1e-12
            : o === '≤'
              ? v <= 1e-12
              : Math.abs(v) > 1e-12,
    cierra = o === '≥' || o === '≤';
  if (free(f, x)) {
    const v = tryN(f);
    if (Number.isNaN(v)) throw MA("Can't Solve");
    return S(vale(v) ? 'Always True' : 'No Solution');
  }
  if (P && P.length === 2 && isNum(P[1])) return rel(x, simplify(div(neg(P[0]), P[1])), isNeg(P[1]) ? GIRO[o] : o);
  if (syms(f).size > 1) throw MA("Can't Solve");
  const zer = g => {
      let r;
      try {
        r = solve1(g, x);
      } catch (z) {
        if (!z.casio) throw z;
        r = scan(g, x);
      }
      return r.filter(v => !has(v, '@'));
    },
    den = nd(f)[1];
  const c = new Map();
  for (const [L, polo] of [
    [zer(f), false],
    [free(den, x) ? [] : zer(den), true],
  ])
    for (const v of L) {
      const n = tryN(v);
      if (!Number.isNaN(n) && !has(v, 'i')) c.set(str(v), [n, v, polo]);
    }
  const R = [...c.values()].sort((a, b) => a[0] - b[0]),
    g = comp(replace(f, x, S('X'))),
    n = R.length;
  if (!n) return S(vale(g(0.317)) ? 'Always True' : 'No Solution');
  const T = [vale(g(R[0][0] - 1.1))];
  for (let i = 0; i < n; i++) T.push(vale(g(i + 1 < n ? (R[i][0] + R[i + 1][0]) / 2 : R[i][0] + 1.1)));
  const ok = R.map(z => cierra && !z[2]),
    out = [];
  let ini = T[0] ? null : undefined,
    ab = false; // ini: extremo izquierdo (null = -∞)
  const cerrar = i => {
    const h = R[i][1],
      op = ok[i] ? '≤' : '<';
    if (ini === null) out.push(rel(x, h, op));
    else out.push({ t: 'chain', a: [ini, x, h], o: [ab ? '≤' : '<', op] });
    ini = undefined;
  };
  for (let i = 0; i < n; i++) {
    const a = T[i],
      b = T[i + 1];
    if (a && b && ok[i]) continue;
    if (a) cerrar(i);
    if (b) {
      ini = R[i][1];
      ab = ok[i];
    }
    if (!a && !b && ok[i]) out.push(rel(x, R[i][1]));
  }
  if (ini === null && !out.length) return S('Always True');
  if (ini) out.push(rel(x, ini, ab ? '≥' : '>'));
  if (!out.length) return S('No Solution');
  return out.length === 1 ? out[0] : { t: 'list', or: true, a: out };
}
function scan(f, x) {
  const g = comp(replace(f, x, S('X'))),
    o = [];
  let p = g(-50);
  for (let i = 1; i <= 10000; i++) {
    const a = -50 + (i - 1) * 0.01,
      b = a + 0.01,
      q = g(b);
    if (p === 0) o.push(a);
    else if (p * q < 0) {
      let l = a,
        h = b,
        s = p;
      for (let k = 0; k < 80; k++) {
        const m = (l + h) / 2,
          v = g(m);
        if (v === 0) {
          l = h = m;
          break;
        }
        if (v * s < 0) h = m;
        else {
          l = m;
          s = v;
        }
      }
      if (Math.abs(g(l)) < 1e-6) o.push(l);
    }
    p = q;
  }
  return o.slice(0, 12).map(v => {
    const s = snap(Math.abs(v) < 1e-12 ? 0 : +v.toPrecision(12));
    return F(s);
  });
}
function solveSys(eqs, vars) {
  eqs = eqs.map(e => (e.t === '=' ? sub(e.l, e.r) : e));
  const out = [];
  const rec = (E, V, S0) => {
    E = E.map(e => cancel(...nd(simplify(e)))[0]).filter(e => !is0(e));
    if (E.some(e => V.every(v => free(e, v)))) return;
    if (!E.length) {
      out.push(S0);
      return;
    }
    const c = [];
    for (const e of E)
      for (const v of V)
        if (has(e, v)) {
          const p = poly(e, v);
          c.push([p ? (p.length - 1) * 100 + (isNum(p[p.length - 1]) ? 0 : 50) + terms(e).length : 1e4, e, v]);
        }
    c.sort((a, b) => a[0] - b[0]);
    for (const [, e, v] of c) {
      let r;
      try {
        r = solve1(e, v);
      } catch (z) {
        if (!z.casio) throw z;
        continue;
      }
      for (const s of r) {
        try {
          rec(
            E.filter(q => q !== e).map(q => replace(q, v, s)),
            V.filter(w => w !== v),
            [...S0.map(([w, q]) => [w, simplify(replace(q, v, s))]), [v, s]],
          );
        } catch (z) {
          if (!z.casio) throw z;
        }
      }
      return;
    }
    throw MA("Can't Solve");
  };
  rec(eqs, vars, []);
  if (!out.length) return S('No Solution');
  out.sort((a, b) => {
    const k = o => {
      const p = o.find(q => q[0] === vars[0]);
      return p ? tryN(p[1]) : 0;
    };
    return k(a) - k(b) || 0;
  });
  const L = out.map(s =>
    vars.filter(v => s.some(p => p[0] === v)).map(v => ({ t: '=', l: v, r: s.find(p => p[0] === v)[1] })),
  );
  return L.length === 1 ? { t: 'list', a: L[0] } : { t: 'list', a: L.map(a => ({ t: 'list', a })) };
}

// ---------- otras transformaciones ----------
function tCollect(e) {
  if (GRUPO.has(e.t)) return rebuild(e, tCollect);
  e = expand(e);
  const one = t => {
    const tr = [],
      r = [];
    for (const f of factors(t)) {
      const [b, x] = splitPow(f);
      if (b.t === 'fn' && (b.f === 'sin' || b.f === 'cos') && isInt(x) && x.n > 0n)
        for (let i = 0n; i < x.n; i++) tr.push(b);
      else r.push(f);
    }
    if (tr.length < 2) return t;
    const [a, b, ...q] = tr,
      A = a.a[0],
      B = b.a[0],
      m = expand(sub(A, B)),
      p = expand(add(A, B));
    let z;
    if (a.f === b.f) z = a.f === 'sin' ? sub(fn('cos', m), fn('cos', p)) : add(fn('cos', m), fn('cos', p));
    else z = a.f === 'sin' ? add(fn('sin', p), fn('sin', m)) : sub(fn('sin', p), fn('sin', m));
    return tCollect(mul(HALF, z, ...q, ...r));
  };
  return add(...terms(e).map(one));
}
function tExpand(e) {
  const r = x => {
    x = rebuild(x, r);
    if (x.t !== 'fn' || !['sin', 'cos', 'tan'].includes(x.f)) return x;
    const u = expand(x.a[0]);
    let a, b;
    if (u.t === '+') {
      a = u.a[0];
      b = add(...u.a.slice(1));
    } else {
      const c = coefOf(u);
      if (!isInt(c) || c.n < 2n || c.n > 30n) return x;
      a = rest(u);
      b = mul(sub(c, ONE), a);
    }
    const f = (n, v) => r(fn(n, v));
    if (x.f === 'sin') return add(mul(f('sin', a), f('cos', b)), mul(f('cos', a), f('sin', b)));
    if (x.f === 'cos') return sub(mul(f('cos', a), f('cos', b)), mul(f('sin', a), f('sin', b)));
    return div(add(f('tan', a), f('tan', b)), sub(ONE, mul(f('tan', a), f('tan', b))));
  };
  return expand(r(e));
}
function approx(e) {
  if (e.t === '=') return rel(e.l.t === 's' ? e.l : approx(e.l), approx(e.r), e.o);
  if (e.t === 'list' || e.t === 'mat' || e.t === 'chain') return rebuild(e, approx);
  if (!syms(e).size && free(e, '@')) {
    const z = ev(e).map(snap);
    if (z.some(Number.isNaN)) throw MA();
    return add(F(z[0]), z[1] ? mul(F(z[1]), I) : ZERO);
  }
  return e.t === '^' && isInt(e.e) ? pow(approx(e.b), e.e) : isNum(e) ? F(num(e)) : rebuild(e, approx);
}
function collect(e, x) {
  x = x || S(syms(e).has('X') ? 'X' : [...syms(e)][0] || 'X');
  const P = poly(e, x);
  if (!P) return simplify(e);
  return add(ZERO, ...P.map((c, i) => mul(simplify(c), pow(x, N(i)))));
}
// Con tangentes, como la calculadora: deriva sin simplificar y pasa las del punto a sin÷cos. null si crece demasiado o no se puede evaluar
function taylorTan(e, x, n, a) {
  let f = e,
    k = ONE;
  const o = [];
  TANQ = true;
  try {
    for (let i = 0; i <= n; i++) {
      if (i) {
        f = diff(f, x);
        k = mul(k, N(i));
      }
      if (str(f).length > 1500) return null;
      const c = tanOut(replace(f, x, a));
      if (!syms(c).size && !Number.isFinite(tryN(c))) return null;
      o.push(mul(div(c, k), i ? pow(sub(x, a), N(i)) : ONE));
    }
  } catch (z) {
    if (!z.casio) throw z;
    return null;
  } finally {
    TANQ = false;
  }
  return add(...o);
}
function taylor(e, x, n, a = ZERO) {
  if (!isInt(n) || n.n > 20n || n.n < 0n) throw MA('Arg ERROR');
  const T = conTan(e) && taylorTan(e, x, Number(n.n), a);
  if (T) return T;
  let f = e,
    k = ONE;
  const o = [];
  for (let i = 0n; i <= n.n; i++) {
    if (i) {
      f = simplify(diff(f, x));
      k = mul(k, N(i));
    }
    o.push(mul(div(limit(f, x, a), k), i ? pow(sub(x, a), N(i)) : ONE));
  }
  return add(...o);
}
function sum(f, k, a, b) {
  if (isInt(a) && isInt(b)) {
    if (b.n - a.n > 3000n) throw MA();
    let s = ZERO;
    for (let i = a.n; i <= b.n; i++) s = add(s, replace(f, k, N(i)));
    return s;
  }
  const P = poly(f, k);
  if (P && isInt(a)) {
    const xs = [],
      ys = [];
    let s = ZERO;
    for (let i = 0; i <= P.length; i++) {
      s = add(s, replace(f, k, N(a.n + BigInt(i))));
      xs.push(N(a.n + BigInt(i)));
      ys.push(s);
    }
    return factor(
      add(...ys.map((y, i) => mul(y, ...xs.map((q, j) => (j === i ? ONE : div(sub(b, q), sub(xs[i], q))))))),
    );
  }
  if (str(b) === '∞') {
    // serie geométrica o valor numérico
    const r = simplify(div(replace(f, k, add(k, ONE)), f));
    if (free(r, k)) {
      const v = tryN(r);
      if (Math.abs(v) >= 1) throw MA();
      if (!Number.isNaN(v)) return simplify(div(replace(f, k, a), sub(ONE, r)));
    }
    let s = 0;
    const g = i => tryN(f, { [k.s]: i }),
      a0 = Number(a.n);
    const part = [8, 16, 32, 64, 128, 256, 512].map(n => {
      let q = 0;
      for (let i = a0; i < a0 + n; i++) q += g(i);
      return q;
    });
    if (Math.abs(part[6] - part[5]) < 1e-13 * Math.abs(part[6])) s = part[6];
    else {
      let T = part;
      for (let j = 1; j < 6; j++) T = T.slice(1).map((v, i) => v + (v - T[i]) / (2 ** j - 1));
      s = T[T.length - 1];
      if (!(Math.abs(part[6] - part[5]) < 0.6 * Math.abs(part[5] - part[4]))) throw MA();
    }
    return recognize(s, 1e-9) || F(+s.toPrecision(9));
  }
  return { t: 'fn', f: 'Σ', a: [f, k, a, b] };
}
// ---------- listas, vectores y matrices ----------
const lista = x => {
    if (!x || x.t !== 'list') throw MA('Arg ERROR');
    return x.a;
  },
  mat = x => {
    if (!x || x.t !== 'mat') throw MA('Arg ERROR');
    return x;
  },
  vec = x => {
    if (!x || x.t !== 'mat' || !x.v) throw MA('Arg ERROR');
    return x.a;
  };
const nat = (x, max = 255) => {
  if (!x || !isInt(x) || x.n < 1n || x.n > BigInt(max)) throw MA('Arg ERROR');
  return Number(x.n);
};
const orden = (a, b) => {
  const p = tryN(a),
    q = tryN(b);
  if (Number.isNaN(p) || Number.isNaN(q)) throw MA('Arg ERROR');
  return p - q;
};
function escalona(M, red) {
  M = M.map(f => f.slice());
  let r = 0;
  for (let c = 0; c < M[0].length && r < M.length; c++) {
    const k = M.findIndex((f, i) => i >= r && !isZero(f[c]));
    if (k < 0) continue;
    [M[r], M[k]] = [M[k], M[r]];
    const p = M[r][c];
    M[r] = M[r].map(x => simplify(div(x, p)));
    for (let i = red ? 0 : r + 1; i < M.length; i++)
      if (i !== r) {
        const q = M[i][c];
        if (!is0(q)) M[i] = M[i].map((x, j) => simplify(sub(x, mul(q, M[r][j]))));
      }
    r++;
  }
  return M;
}
function det(m) {
  mat(m);
  if (m.f !== m.c) throw DIMe();
  const M = filas(m);
  let d = ONE;
  const n = M.length;
  for (let c = 0; c < n; c++) {
    const k = M.findIndex((f, i) => i >= c && !isZero(f[c]));
    if (k < 0) return ZERO;
    if (k !== c) {
      [M[c], M[k]] = [M[k], M[c]];
      d = neg(d);
    }
    d = mul(d, M[c][c]);
    for (let i = c + 1; i < n; i++) {
      const q = simplify(div(M[i][c], M[c][c]));
      M[i] = M[i].map((x, j) => simplify(sub(x, mul(q, M[c][j]))));
    }
  }
  return simplify(d);
}
function inversa(m) {
  const n = m.f,
    R = escalona(
      filas(m).map((f, i) => [...f, ...f.map((_, j) => (i === j ? ONE : ZERO))]),
      true,
    );
  if (R.some((f, i) => !is1(f[i]))) throw MA();
  return MAT(R.map(f => f.slice(n)));
}
const norma = L => simplify(sqrt(add(ZERO, ...L.map(x => mul(x, x)))));
function autoval(m) {
  mat(m);
  if (m.f !== m.c) throw DIMe();
  const x = S('µ'),
    M = filas(m).map((f, i) => f.map((v, j) => (i === j ? sub(v, x) : v)));
  const r = solve1(expand(det(MAT(M))), x);
  return r.sort((a, b) => tryN(b) - tryN(a) || 0);
}
function autovec(m) {
  // autovectores de norma 1 en columnas
  const L = autoval(m).map(v => tryN(v)),
    n = m.f,
    A = filas(m).map(f => f.map(x => tryN(x)));
  if (L.some(Number.isNaN) || A.flat().some(Number.isNaN)) throw MA();
  const out = [];
  for (const v of L) {
    const M = A.map((f, i) => f.map((x, j) => (i === j ? x - v : x))),
      piv = [];
    let r = 0;
    for (let c = 0; c < n && r < n; c++) {
      let k = r;
      for (let i = r; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[k][c])) k = i;
      if (Math.abs(M[k][c]) < 1e-8) continue;
      [M[r], M[k]] = [M[k], M[r]];
      const p = M[r][c];
      M[r] = M[r].map(x => x / p);
      for (let i = 0; i < n; i++)
        if (i !== r) {
          const q = M[i][c];
          M[i] = M[i].map((x, j) => x - q * M[r][j]);
        }
      piv.push(c);
      r++;
    }
    for (let c = 0; c < n; c++)
      if (!piv.includes(c)) {
        const w = Array(n).fill(0);
        w[c] = 1;
        piv.forEach((q, i) => (w[q] = -M[i][c]));
        const h = Math.hypot(...w);
        out.push(w.map(x => +(x / h).toPrecision(12)));
      }
  }
  if (out.length < n) throw MA();
  return MAT(A.map((_, i) => out.slice(0, n).map(w => F(w[i]))));
}
const conFrec = (a, b) => {
  const L = lista(a);
  if (!b) return L;
  const Q = lista(b);
  if (Q.length !== L.length) throw DIMe();
  return L.flatMap((x, i) => Array(nat(add(Q[i], ONE)) - 1).fill(x));
};
const media = L => simplify(div(add(ZERO, ...L), N(L.length))),
  varianza = L => {
    if (L.length < 2) throw MA();
    const m = media(L);
    return simplify(div(add(ZERO, ...L.map(x => pow(sub(x, m), TWO))), N(L.length - 1)));
  };
const extremo = s => (a, b) => {
  const e = (x, y) => ((orden(x, y) - 0) * s <= 0 ? x : y);
  if (!b) return a.t === 'list' ? a.a.reduce(e) : a;
  return esC(a) || esC(b) ? porElem(e, [a, b]) : e(a, b);
};
const fila = (m, i) => {
  const k = nat(i);
  if (k > m.f) throw DIMe();
  return k - 1;
};
// parte real e imaginaria con variables reales
function reim(e) {
  if (!has(e, 'i')) return [e, ZERO];
  if (e.t === 's') return [ZERO, ONE];
  if (e.t === '+') {
    const L = e.a.map(reim);
    return [add(...L.map(z => z[0])), add(...L.map(z => z[1]))];
  }
  const por = (a, b) => [expand(sub(mul(a[0], b[0]), mul(a[1], b[1]))), expand(add(mul(a[0], b[1]), mul(a[1], b[0])))];
  if (e.t === '*') return e.a.map(reim).reduce(por);
  if (e.t === '^') {
    if (isInt(e.e)) {
      const k = e.e.n < 0n ? -e.e.n : e.e.n;
      let r = [ONE, ZERO];
      const b = reim(e.b);
      for (let i = 0n; i < k; i++) r = por(r, b);
      if (e.e.n < 0n) {
        const m = add(pow(r[0], TWO), pow(r[1], TWO));
        r = [simplify(div(r[0], m)), simplify(neg(div(r[1], m)))];
      }
      return r;
    }
    if (str(e.b) === 'e') {
      const [a, b] = reim(e.e);
      return [mul(pow(E, a), fn('cos', b)), mul(pow(E, a), fn('sin', b))];
    }
    if (str(e.e) === '1÷2') {
      const [a, b] = reim(e.b),
        h = simplify(sqrt(add(pow(a, TWO), pow(b, TWO)))),
        v = tryN(b);
      return [simplify(sqrt(mul(HALF, add(h, a)))), mul(v < 0 ? M1 : ONE, simplify(sqrt(mul(HALF, sub(h, a)))))];
    }
  }
  if (e.t === 'fn') {
    const [a, b] = reim(e.a[0]);
    if (e.f === 'sin') return [mul(fn('sin', a), fn('cosh', b)), mul(fn('cos', a), fn('sinh', b))];
    if (e.f === 'cos') return [mul(fn('cos', a), fn('cosh', b)), neg(mul(fn('sin', a), fn('sinh', b)))];
    if (e.f === 'ln') return [fn('ln', simplify(sqrt(add(pow(a, TWO), pow(b, TWO))))), fn('atan', simplify(div(b, a)))];
  }
  throw MA('Arg ERROR');
}
function trigToExp(e) {
  const r = x => {
    x = rebuild(x, r);
    if (x.t !== 'fn') return x;
    const u = x.a[0],
      p = pow(E, mul(I, u)),
      m = pow(E, mul(M1, I, u)),
      P = pow(E, u),
      Q = pow(E, neg(u));
    const T = {
      sin: () => div(sub(p, m), mul(TWO, I)),
      cos: () => mul(HALF, add(p, m)),
      tan: () => div(sub(p, m), mul(I, add(p, m))),
      sinh: () => mul(HALF, sub(P, Q)),
      cosh: () => mul(HALF, add(P, Q)),
      tanh: () => div(sub(P, Q), add(P, Q)),
    }[x.f];
    return T ? T() : x;
  };
  return rebuildEq(r(e), together);
}
function expToTrig(e) {
  const r = x => {
    x = rebuild(x, r);
    if (x.t !== '^' || str(x.b) !== 'e' || !has(x.e, 'i')) return x;
    const [a, b] = reim(expand(x.e));
    return mul(pow(E, a), add(fn('cos', b), mul(I, fn('sin', b))));
  };
  return r(e);
}
const lado = f => e => {
  if (e.t === 'list') return LST(e.a.map(lado(f)));
  if (e.t !== '=') throw MA('Arg ERROR');
  return f(e);
};
const soloEc = e => {
  if (e.t !== '=') throw MA('Arg ERROR');
  return e;
};
const V = x => {
  if (x && x.t !== 's') throw MA('Arg ERROR');
  return x || S('X');
};
const need =
  (n, f) =>
  (...a) => {
    if (a.length < n) throw MA('Arg ERROR');
    return f(...a);
  };
const CMD: any = {
  simplify: need(1, simplify),
  expand: need(1, e => {
    const y = expand(e);
    return y.t === '+' || y.t !== '*' ? y : y;
  }),
  factor: need(1, factor),
  rFactor: need(1, rFactor),
  collect: need(1, collect),
  combine: need(1, e => rebuildEq(e, together)),
  tExpand: need(1, tExpand),
  tCollect: need(1, tCollect),
  approx: need(1, approx),
  diff: need(1, (e, x, n, a) => {
    x = V(x);
    const k = n && isInt(n) ? Number(n.n) : 1;
    TANQ = true;
    try {
      for (let i = 0; i < k; i++) e = diff(e, x);
    } finally {
      TANQ = false;
    }
    if (!conTan(e)) e = simplify(e);
    return a ? simplify(replace(e, x, a)) : e;
  }),
  '∫': need(1, (e, x, a, b) => {
    if (x && x.t !== 's') {
      b = a;
      a = x;
      x = S('X');
    }
    return integral(e, V(x), a, b);
  }),
  lim: need(3, (e, x, a, d) => limit(e, V(x), a, d)),
  Σ: need(4, (e, k, a, b) => sum(e, V(k), a, b)),
  taylor: need(3, (e, x, n, a) => taylor(e, V(x), n, a)),
  solve: need(1, solveEq),
  subst: need(2, (e, ...s) => {
    for (const q of s.flatMap(q => (q.t === 'list' ? q.a : [q]))) {
      if (q.t !== '=') throw MA('Arg ERROR');
      e = replace(e, q.l, q.r);
    }
    return simplify(e);
  }),
  getLeft: need(
    1,
    lado(e => e.l),
  ),
  getRight: need(
    1,
    lado(e => e.r),
  ),
  trigToExp: need(1, trigToExp),
  expToTrig: need(1, expToTrig),
  cExpand: need(1, e =>
    rebuildEq(e, x => {
      const [a, b] = reim(simplify(x));
      return add(a, mul(b, I));
    }),
  ),
  Π: need(4, (e, k, a, b) => {
    V(k);
    if (!isInt(a) || !isInt(b) || b.n - a.n > 1000n) throw MA('Arg ERROR');
    let r = ONE;
    for (let i = a.n; i <= b.n; i++) r = mul(r, replace(e, k, N(i)));
    return simplify(r);
  }),
  arcLen: need(4, (e, x, a, b) => integral(simplify(sqrt(add(ONE, expand(pow(diff(e, V(x)), TWO))))), x, a, b)),
  denominator: need(1, e => cancel(...nd(e))[1]),
  numerator: need(1, e => cancel(...nd(e))[0]),
  gcd: need(2, (a, b) => (isInt(a) && isInt(b) ? N(gcd(a.n, b.n)) : GCD(expand(a), expand(b)))),
  lcm: need(2, (a, b) => {
    if (isInt(a) && isInt(b)) {
      const g = gcd(a.n, b.n),
        v = (a.n / g) * b.n;
      return N(v < 0n ? -v : v);
    }
    a = expand(a);
    b = expand(b);
    return expand(mul(a, divm(b, GCD(a, b))));
  }),
  rewrite: need(
    1,
    lado(e => {
      let q = expand(sub(e.l, e.r)),
        o = e.o;
      if (isNeg(q.t === '+' ? q.a[0] : q)) {
        q = expand(neg(q));
        if (o) o = GIRO[o];
      }
      return rel(q, ZERO, o);
    }),
  ),
  exchange: need(
    1,
    lado(e => rel(e.r, e.l, e.o && GIRO[e.o])),
  ),
  invert: need(1, (e, x = S('X'), y = S('Y')) => {
    const t = S('µ');
    return replace(replace(replace(e, x, t), y, x), t, y);
  }),
  eliminate: need(3, (e, x, q) => {
    let s = solveEq(soloEc(q), V(x));
    if (s.t === 'list') s = s.a[0];
    if (s.t !== '=') throw MA("Can't Solve");
    return simplify(replace(e, x, s.r));
  }),
  absExpand: need(1, e => {
    let { l, r, o } = soloEc(e);
    if (!(l.t === 'fn' && l.f === 'Abs') && r.t === 'fn' && r.f === 'Abs') {
      [l, r] = [r, l];
      o = o && GIRO[o];
    }
    if (l.t !== 'fn' || l.f !== 'Abs') throw MA('Arg ERROR');
    const u = l.a[0];
    if (o === '<' || o === '≤') return { t: 'chain', a: [neg(r), u, r], o: [o, o] };
    return { t: 'list', or: true, a: o ? [rel(u, neg(r), GIRO[o]), rel(u, r, o)] : [rel(u, r), rel(u, neg(r))] };
  }),
  andConnect: need(2, (p, q) => {
    for (const e of [p, q]) if (!soloEc(e).o) throw MA('Arg ERROR');
    const n = e => (e.o === '<' || e.o === '≤' ? e : rel(e.r, e.l, GIRO[e.o]));
    p = n(p);
    q = n(q);
    if (str(p.l) === str(q.r)) [p, q] = [q, p];
    if (str(p.r) !== str(q.l)) throw MA('Arg ERROR');
    return { t: 'chain', a: [p.l, p.r, q.r], o: [p.o, q.o] };
  }),
  Min: need(1, extremo(1)),
  Max: need(1, extremo(-1)),
  Mean: need(1, (a, b) => media(conFrec(a, b))),
  Sum: need(1, a => simplify(add(ZERO, ...lista(a)))),
  Prod: need(1, a => simplify(mul(ONE, ...lista(a)))),
  Median: need(1, (a, b) => {
    const L = conFrec(a, b).sort(orden),
      n = L.length;
    return n % 2 ? L[n >> 1] : mul(HALF, add(L[n / 2 - 1], L[n / 2]));
  }),
  Cuml: need(1, a => {
    let s = ZERO;
    return LST(lista(a).map(x => (s = simplify(add(s, x)))));
  }),
  Percent: need(1, a => {
    const t = add(ZERO, ...lista(a));
    return LST(a.a.map(x => simplify(div(mul(N(100), x), t))));
  }),
  ΔList: need(1, a =>
    LST(
      lista(a)
        .slice(1)
        .map((x, i) => simplify(sub(x, a.a[i]))),
    ),
  ),
  Variance: need(1, a => varianza(lista(a))),
  StdDev: need(1, a => simplify(sqrt(varianza(lista(a))))),
  Seq: need(4, (e, x, a, b, p = ONE) => {
    V(x);
    const n = simplify(div(sub(b, a), p));
    if (!isN(n) || isNeg(n) || num(n) > 254) throw MA('Arg ERROR');
    return LST(Array.from({ length: Math.floor(num(n)) + 1 }, (_, i) => simplify(replace(e, x, add(a, mul(N(i), p))))));
  }),
  Augment: need(2, (a, b) => {
    if (a.t === 'list' && b.t === 'list') return LST([...a.a, ...b.a]);
    mat(a);
    mat(b);
    if (a.v && b.v) return VEC([...a.a, ...b.a]);
    if (a.f !== b.f) throw DIMe();
    const B = filas(b);
    return MAT(filas(a).map((f, i) => [...f, ...B[i]]));
  }),
  Fill: need(2, (e, a, b) =>
    esC(a)
      ? { ...a, _k: undefined, a: a.a.map(() => e) }
      : b
        ? MAT(Array.from({ length: nat(a) }, () => Array(nat(b)).fill(e)))
        : LST(Array(nat(a)).fill(e)),
  ),
  SortA: need(1, a => LST([...lista(a)].sort(orden))),
  SortD: need(1, a => LST([...lista(a)].sort((x, y) => orden(y, x)))),
  SubList: need(2, (a, i, j) => {
    const L = lista(a),
      p = nat(i),
      q = j ? nat(j) : L.length;
    if (p > q || q > L.length) throw DIMe();
    return LST(L.slice(p - 1, q));
  }),
  'List→Mat': need(1, (...L) => {
    const M = L.map(lista);
    if (M.some(l => l.length !== M[0].length)) throw DIMe();
    return MAT(M[0].map((_, i) => M.map(l => l[i])));
  }),
  'List→Vect': need(1, a => VEC(lista(a))),
  Dim: need(1, a => (a.t === 'list' || (a.t === 'mat' && a.v) ? N(a.a.length) : LST([N(mat(a).f), N(a.c)]))),
  Det: need(1, det),
  Norm: need(1, a => norma(mat(a).a)),
  EigVl: need(1, a => LST(autoval(a))),
  EigVc: need(1, a => autovec(mat(a))),
  Rref: need(1, a => MAT(escalona(filas(mat(a)), true))),
  Ref: need(1, a => MAT(escalona(filas(mat(a)), false))),
  LU: need(3, (m, a, b) => {
    mat(m);
    if (m.f !== m.c) throw DIMe();
    const U = filas(m),
      n = m.f,
      L = U.map((f, i) => f.map((_, j) => (i === j ? ONE : ZERO)));
    for (let c = 0; c < n; c++)
      for (let i = c + 1; i < n; i++) {
        if (isZero(U[c][c])) throw MA();
        const q = (L[i][c] = simplify(div(U[i][c], U[c][c])));
        U[i] = U[i].map((x, j) => simplify(sub(x, mul(q, U[c][j]))));
      }
    const u: Nodo = MAT(U);
    u.asig = { [a.s]: MAT(L), [b.s]: MAT(U) };
    return u;
  }),
  Trn: need(1, a => {
    const M = filas(mat(a));
    return MAT(M[0].map((_, j) => M.map(f => f[j])));
  }),
  Ident: need(1, n => {
    n = nat(n, 99);
    return MAT(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? ONE : ZERO))));
  }),
  SubMat: need(1, (m, a: any = ONE, b: any = ONE, c, d) => {
    const M = filas(mat(m));
    a = nat(a);
    b = nat(b);
    c = c ? nat(c) : m.f;
    d = d ? nat(d) : m.c;
    if (a > c || b > d || c > m.f || d > m.c) throw DIMe();
    return MAT(M.slice(a - 1, c).map(f => f.slice(b - 1, d)));
  }),
  Diag: need(1, a => {
    mat(a);
    if (a.f !== a.c) throw DIMe();
    return VEC(filas(a).map((f, i) => f[i]));
  }),
  'Mat→List': need(2, (m, k) => {
    mat(m);
    k = nat(k);
    if (k > m.c) throw DIMe();
    return LST(filas(m).map(f => f[k - 1]));
  }),
  'Mat→Vect': need(2, (m, k) => VEC(CMD['Mat→List'](m, k).a)),
  Swap: need(3, (m, i, j) => {
    const M = filas(mat(m));
    i = fila(m, i);
    j = fila(m, j);
    [M[i], M[j]] = [M[j], M[i]];
    return MAT(M);
  }),
  '*Row': need(3, (k, m, i) => {
    const M = filas(mat(m));
    i = fila(m, i);
    M[i] = M[i].map(x => simplify(mul(k, x)));
    return MAT(M);
  }),
  '*Row+': need(4, (k, m, i, j) => {
    const M = filas(mat(m));
    i = fila(m, i);
    j = fila(m, j);
    M[j] = M[j].map((x, q) => simplify(add(x, mul(k, M[i][q]))));
    return MAT(M);
  }),
  'Row+': need(3, (m, i, j) => CMD['*Row+'](ONE, m, i, j)),
  CrossP: need(2, (a, b) => {
    a = vec(a);
    b = vec(b);
    if (a.length !== 3 || b.length !== 3) throw DIMe();
    return VEC(
      [
        [1, 2],
        [2, 0],
        [0, 1],
      ].map(([i, j]) => simplify(sub(mul(a[i], b[j]), mul(a[j], b[i])))),
    );
  }),
  DotP: need(2, (a, b) => {
    a = vec(a);
    b = vec(b);
    if (a.length !== b.length) throw DIMe();
    return simplify(add(ZERO, ...a.map((x, i) => mul(x, b[i]))));
  }),
  UnitV: need(1, a => {
    const n = norma(vec(a));
    return VEC(a.a.map(x => simplify(div(x, n))));
  }),
  Angle: need(2, (a, b) => fn('acos', simplify(div(CMD.DotP(a, b), mul(norma(vec(a)), norma(vec(b))))))),
  'Vect→List': need(1, a => LST(vec(a))),
  'Vect→Mat': need(1, (...L) => CMD['List→Mat'](...L.map(v => LST(vec(v))))),
  tanLine: need(3, (e, x, a) => expand(add(replace(e, x, a), mul(replace(diff(e, x), x, a), sub(x, a))))),
  'd/dx': need(2, (e, a) => simplify(replace(diff(e, S('X')), S('X'), a))),
};
CMD.tangent = CMD.tanLine;
CMD.substitute = CMD.subst;
const rebuildEq = (e, f) => (GRUPO.has(e.t) ? rebuild(e, y => rebuildEq(y, f)) : f(e));

// ---------- análisis de la entrada ----------
const FNS = [
  'sin⁻¹',
  'cos⁻¹',
  'tan⁻¹',
  'sinh⁻¹',
  'cosh⁻¹',
  'tanh⁻¹',
  'sinh',
  'cosh',
  'tanh',
  'asinh',
  'acosh',
  'atanh',
  'asin',
  'acos',
  'atan',
  'sin',
  'cos',
  'tan',
  'ln',
  'log',
  'Abs',
  'abs',
  'Intg',
  'Int',
  'Frac',
  'Rnd',
  'Solve',
  'sign',
  'd²/dx²',
  'FMin',
  'FMax',
  'Arg',
  'Conjg',
  'ReP',
  'ImP',
  'Pol',
  'Rec',
  'arrange',
  'replace',
  'eqn',
  'rclEqn',
  '√',
  'sqrt',
  '³√',
  ...Object.keys(CMD),
  'integ',
  'sum',
  'limit',
];
const ALIAS = {
  'sin⁻¹': 'asin',
  'cos⁻¹': 'acos',
  'tan⁻¹': 'atan',
  'sinh⁻¹': 'asinh',
  'cosh⁻¹': 'acosh',
  'tanh⁻¹': 'atanh',
  abs: 'Abs',
  sqrt: '√',
  integ: '∫',
  sum: 'Σ',
  limit: 'lim',
};
const WORDS = [...FNS, 'nPr', 'nCr', 'Ran#', 'Ans', 'pi', 'inf', 'rclAllEqn', ' or '].sort(
  (a, b) => b.length - a.length,
);
function lex(s) {
  const L = [],
    o = {
      push(t) {
        t.i = i;
        L.push(t);
      },
    };
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ' && !s.startsWith(' or ', i)) {
      i++;
      continue;
    }
    const m = /^(\d+\.?\d*|\.\d+)(ᴇ-?\d+)?/.exec(s.slice(i));
    if (m) {
      o.push({ k: 'num', v: m[0] });
      i += m[0].length;
      continue;
    }
    const w = WORDS.find(w => s.startsWith(w, i));
    if (w === ' or ') {
      o.push({ k: 'op', v: 'or' });
      i += 4;
      continue;
    }
    if (w) {
      const f = ALIAS[w] || w;
      o.push(
        FNS.includes(w)
          ? { k: 'fn', v: f }
          : w === 'pi'
            ? { k: 'sym', v: 'π' }
            : w === 'inf'
              ? { k: 'sym', v: '∞' }
              : w[0] === 'n'
                ? { k: 'op', v: w }
                : { k: 'sym', v: w },
      );
      i += w.length;
      continue;
    }
    if (s.startsWith('⁻¹', i)) {
      o.push({ k: 'op', v: '⁻¹' });
      i += 2;
      continue;
    }
    if (/[A-Za-zθπ∞@]/.test(c)) {
      o.push({ k: 'sym', v: c === 'e' || c === 'i' || c === 'r' || !/[a-z]/.test(c) ? c : c.toUpperCase() });
      i++;
      continue;
    }
    if ('+-×÷*/^()²³!,=→{}⌟><≥≤≠[]°ʳᵍ\'"'.includes(c)) {
      o.push({ k: 'op', v: c === '*' ? '×' : c === '/' ? '÷' : c });
      i++;
      continue;
    }
    {
      const z = MA('Syn ERROR');
      z.pos = i;
      throw z;
    }
  }
  return L;
}
const RAW = {
  add: (...a) => ({ t: '+', a }),
  mul: (...a) => ({ t: '*', a }),
  pow: (b, e) => ({ t: '^', b, e }),
  fn: (f, ...a) => ({ t: 'fn', f, a }),
  num: s => ({ t: 'f', v: Number(s.replace('ᴇ', 'e')) }),
};
const SYM = {
  add,
  mul,
  pow,
  fn: (f, ...a) => (CMD[f] ? CMD[f](...a) : fn(f, ...a)),
  num: s => {
    const [m, x] = s.split('ᴇ'),
      [a, b = ''] = m.split('.'),
      k = Number(x || 0) - b.length;
    if (Math.abs(k) > 5000) throw MA();
    const n = BigInt(a + b || '0');
    return k >= 0 ? N(n * 10n ** BigInt(k)) : N(n, 10n ** BigInt(-k));
  },
};
// Modo ALGEBRA: arma la expresión tal como se escribió, sin simplificar
const negR = e =>
  isNum(e)
    ? nmul(M1, e)
    : e.t === '*' && isNum(e.a[0])
      ? (a => (is1(a[0]) && a.length > 1 ? (a.length === 2 ? a[1] : { t: '*', a: a.slice(1) }) : { t: '*', a }))([
          nmul(M1, e.a[0]),
          ...e.a.slice(1),
        ])
      : { t: '*', a: [M1, ...factors(e)] };
const canon = e => rebuild(e, canon);
const eachR = (f, xs) => {
  const i = xs.findIndex(x => x.t === '=');
  if (i < 0) return null;
  let o = xs[i].o;
  const q = xs.filter(x => x.t !== '=');
  if (f === CRU.mul && o && q.length && isNegNum(coefOf(canon({ t: '*', a: [ONE, ...q] })))) o = GIRO[o];
  return rel(f(...xs.map(x => (x.t === '=' ? x.l : x))), f(...xs.map(x => (x.t === '=' ? x.r : x))), o);
};
const CRU = {
  add: (...a) => (a.some(esC) ? add(...a.map(canon)) : eachR(CRU.add, a) || { t: '+', a: a.flatMap(terms) }),
  mul: (...a) =>
    a.some(esC)
      ? mul(...a.map(canon))
      : eachR(CRU.mul, a) ||
        (a.length === 2 && a[0] === M1 ? negR(a[1]) : (L => ({ t: '*', a: L }))(a.flatMap(factors))),
  pow: (b, e) =>
    b.t === '='
      ? rel(CRU.pow(b.l, e), CRU.pow(b.r, e), b.o)
      : esC(b)
        ? pow(canon(b), canon(e))
        : isNum(b) && isNegNum(b) && e === M1
          ? { t: '^', b, e }
          : { t: '^', b, e },
  fn: (f, ...a) =>
    CMDR[f]
      ? CMDR[f](...a)
      : CMD[f]
        ? CMD[f](...a.map(canon))
        : a[0].t === '='
          ? rel(CRU.fn(f, a[0].l), CRU.fn(f, a[0].r), a[0].o)
          : f === '√'
            ? { t: '^', b: a[0], e: HALF }
            : f === '³√'
              ? { t: '^', b: a[0], e: N(1, 3) }
              : f === '°'
                ? fn(f, ...a.map(canon))
                : { t: 'fn', f, a },
  num: s => SYM.num(s),
};
const CMDR = {
  // expand distribuye y deja los productos armados, sin hacer las cuentas: (X-2)² = X²+2X(-2)+(-2)², (X+2)(X+3) = XX+X·3+2X+2·3
  expand: need(1, function ex(e) {
    if (GRUPO.has(e.t) || e.t === 'chain') return e.t === '=' ? rel(ex(e.l), ex(e.r), e.o) : CMD.expand(canon(e));
    const pr = L => (L.length === 1 ? L[0] : { t: '*', a: L }),
      fs = x => (x.t === '*' ? x.a : [x]),
      S = L => (L.length === 1 ? L[0] : { t: '+', a: L });
    if (e.t === '+') return S(e.a.flatMap(x => terms(ex(x))));
    if (e.t === '*') {
      let T = [[]];
      for (const x of e.a) {
        const q = terms(ex(x));
        if (T.length * q.length > 200) return CMD.expand(canon(e));
        T = T.flatMap(t => q.map(y => [...t, ...(t.length && isNeg(y) ? [y] : fs(y))]));
      }
      return S(T.map(L => pr(is1(L[0]) && L.length > 1 && !(L[1].t === '^' && isNeg(L[1].e)) ? L.slice(1) : L)));
    }
    if (e.t !== '^' || e.b.t !== '+' || !isInt(e.e) || e.e.n < 2n || e.e.n > 20n) return e;
    const n = Number(e.e.n);
    if (e.b.a.length > 2) return n > 3 ? CMD.expand(canon(e)) : ex({ t: '*', a: Array(n).fill(e.b) });
    const [a, b] = e.b.a,
      P = (x, k) => (k === 0 ? [] : k === 1 ? fs(x) : [{ t: '^', b: x, e: N(k) }]);
    let C = 1;
    const o = [];
    for (let k = 0; k <= n; k++) {
      o.push(pr([...(C === 1 ? [] : [N(C)]), ...P(a, n - k), ...P(b, k)]));
      C = (C * (n - k)) / (k + 1);
    }
    return S(o);
  }),
  rewrite: need(
    1,
    lado(e => rel(is0(e.r) ? e.l : CRU.add(e.l, ...terms(e.r).map(negR)), ZERO, e.o)),
  ),
  arrange: need(1, e => {
    if (e.t === '=') return rel(CMDR.arrange(e.l), CMDR.arrange(e.r), e.o);
    if (e.t !== '+') return e;
    const T = e.a.map(t => [canon(t), t]);
    T.sort((a, b) => {
      const x = rest(a[0]),
        y = rest(b[0]),
        nx = isNum(a[0]),
        ny = isNum(b[0]);
      if (nx || ny) return nx && ny ? num(a[0]) - num(b[0]) : +nx - +ny;
      return str(x) === str(y) ? num(coefOf(a[0])) - num(coefOf(b[0])) : cmpT(x, y);
    });
    return { t: '+', a: T.map(t => t[1]) };
  }),
  replace: need(1, e => {
    const v = AMB;
    const r = x =>
      x.t === 's' && v[x.s]
        ? v[x.s]
        : x.t === '+'
          ? CRU.add(...x.a.map(r))
          : x.t === '*'
            ? CRU.mul(ONE, ...x.a.map(r))
            : x.t === '^'
              ? { t: '^', b: r(x.b), e: r(x.e) }
              : x.t === '='
                ? rel(r(x.l), r(x.r), x.o)
                : x.a
                  ? { ...x, _k: undefined, a: x.a.map(r) }
                  : x;
    const y = r(e),
      q = x =>
        x.t === '='
          ? rel(q(x.l), q(x.r), x.o)
          : x.t === '+'
            ? { t: '+', a: x.a.map(q) }
            : x.t === '*' && x.a.length > 1 && is1(x.a[0])
              ? q(x.a.length === 2 ? x.a[1] : { t: '*', a: x.a.slice(1) })
              : x;
    return q(y);
  }),
};
let AMB = {}; // variables del CAS para replace(
const setIdx = (M, idx, v?: any) => {
  if (!M || !esC(M)) throw MA('Arg ERROR');
  const k = idx.map(x => nat(x));
  let p;
  if (M.t === 'list' || M.v) {
    if (k.length !== 1 || k[0] > M.a.length) throw DIMe();
    p = k[0] - 1;
  } else {
    if (k.length !== 2 || k[0] > M.f || k[1] > M.c) throw DIMe();
    p = (k[0] - 1) * M.c + k[1] - 1;
  }
  if (v === undefined) return M.a[p];
  const o = { ...M, a: M.a.slice() };
  delete o._k;
  o.a[p] = v;
  return o;
};
// Devuelve {e, to}: expresión y variable de destino de la flecha →
// raw: true para RUN, 'alg' para ALGEBRA
function parse(src: string, raw: boolean | 'alg' = false, env: Record<string, any> = {}) {
  fin = Date.now() + 10000;
  const alg = raw === 'alg',
    T = lex(src),
    O = alg ? CRU : raw ? RAW : SYM;
  let p = 0;
  if (alg) {
    AMB = env;
    raw = false;
    if (T.length === 1 && T[0].k === 'sym' && env[T[0].v]) return { e: env[T[0].v], to: null };
  }
  const m1 = raw ? F(-1) : M1,
    pk = v => T[p] && T[p].k === 'op' && T[p].v === v,
    eat = v => pk(v) && (p++, true),
    syn = () => {
      const z = MA('Syn ERROR');
      z.pos = T[p] ? T[p].i : src.length;
      throw z;
    };
  if (!T.length) syn();
  const prim0 = () => T[p] && (T[p].k !== 'op' || T[p].v === '(' || T[p].v === '{' || T[p].v === '[');
  const REL = ['=', '>', '<', '≥', '≤', '≠'],
    op = () => (T[p] && T[p].k === 'op' && REL.includes(T[p].v) ? T[p++].v : null);
  const eq1 = () => {
    const l = expr(),
      o = op();
    if (!o) return l;
    const r = expr(),
      q = op();
    return q ? { t: 'chain', a: [l, r, expr()], o: [o, q] } : rel(l, r, o);
  };
  const eqn = () => {
    const l = eq1();
    if (!pk('or')) return l;
    const a = [l];
    while (eat('or')) a.push(eq1());
    return { t: 'list', or: true, a };
  };
  const expr = () => {
    let l = term();
    for (;;) {
      if (eat('+')) l = O.add(l, term());
      else if (eat('-')) l = O.add(l, O.mul(m1, term()));
      else return l;
    }
  };
  const term = () => {
    let l = comb();
    for (;;) {
      if (eat('×')) l = O.mul(l, comb());
      else if (eat('÷')) l = O.mul(l, O.pow(comb(), m1));
      else return l;
    }
  };
  const comb = () => {
    let l = unary();
    for (;;) {
      if (eat('nPr')) l = O.fn('nPr', l, unary());
      else if (eat('nCr')) l = O.fn('nCr', l, unary());
      else return l;
    }
  };
  const unary = () => (eat('-') ? O.mul(m1, unary()) : eat('+') ? unary() : impl());
  const impl = (nofn?: any) => {
    let l = frac();
    while (prim0() && !(nofn && (T[p].k === 'fn' || pk('(')))) l = O.mul(l, frac());
    return l;
  };
  const frac = () => {
    const a = powr();
    if (!eat('⌟')) return a;
    const b = powr();
    if (!eat('⌟')) return O.mul(a, O.pow(b, m1));
    return O.add(a, O.mul(b, O.pow(powr(), m1)));
  };
  const powr = () => {
    const b = post();
    if (eat('^')) {
      const n = eat('-');
      let x = powr();
      return O.pow(b, n ? O.mul(m1, x) : x);
    }
    return b;
  };
  const post = () => {
    let e = atom();
    for (;;) {
      if (eat('²')) e = O.pow(e, raw ? F(2) : TWO);
      else if (eat('³')) e = O.pow(e, raw ? F(3) : N(3));
      else if (eat('⁻¹')) e = O.pow(e, m1);
      else if (eat('!')) e = O.fn('fact', e);
      else if (pk('ʳ') || pk('ᵍ')) e = raw || alg ? O.fn(T[p++].v, e) : gra(T[p++].v, e);
      else if (eat('°')) {
        if (raw && T[p] && T[p].k === 'num') {
          const m = O.num(T[p++].v);
          let s = F(0);
          if (!eat("'")) syn();
          if (T[p] && T[p].k === 'num') {
            s = O.num(T[p++].v);
            if (!eat('"')) syn();
          }
          e = O.fn('dms', e, m, s);
        } else e = raw || alg ? O.fn('°', e) : gra('°', e);
      } else if (pk('[') && esC(e)) {
        p++;
        const a = args();
        if (!eat(']') && p < T.length) syn();
        e = setIdx(e, a);
      } else return e;
    }
  };
  const args = () => {
    const a = [eqn()];
    while (eat(',')) a.push(eqn());
    return a;
  };
  const atom = () => {
    const t = T[p++];
    if (!t) syn();
    if (t.k === 'num') return O.num(t.v);
    if (t.k === 'sym') {
      if (t.v === 'rclAllEqn') {
        const n = (env.$eqn || []).length;
        if (!n) throw MA('Undefined');
        return LST(Array.from({ length: n }, (_, i) => ecu(N(i + 1))));
      }
      if (alg && t.v !== 'Ran#') return t.v === 'Ans' && env.Ans ? env.Ans : S(t.v);
      if (t.v === 'Ran#') return raw ? RAW.fn('Ran#') : F(Math.random());
      if (env[t.v]) return env[t.v];
      return S(t.v);
    }
    if (t.k === 'fn' && (t.v === 'eqn' || t.v === 'rclEqn')) {
      const par = eat('('),
        a = par ? args() : [atom()];
      if (par && !eat(')') && p < T.length) syn();
      const L = a.map(k => ecu(k));
      return L.length === 1 ? L[0] : LST(L);
    }
    if (t.k === 'fn' && t.v === 'LU') {
      if (!eat('(')) syn();
      const m = expr(),
        v = [];
      while (eat(',')) {
        const q = T[p++];
        if (!q || q.k !== 'sym') syn();
        v.push(S(q.v));
      }
      if (!eat(')') && p < T.length) syn();
      return CMD.LU(m, ...v);
    }
    if (t.k === 'fn' && t.v === 'Swap' && !pk('(')) return O.fn('Swap', ...args());
    if (t.k === 'fn') {
      if (eat('(')) {
        const a = args();
        if (!eat(')') && p < T.length) syn();
        return a.length === 1 && !raw && !alg ? gra(t.v, a[0]) : O.fn(t.v, ...a);
      }
      return (raw || alg ? O.fn : gra)(t.v, eat('-') ? O.mul(m1, impl(true)) : impl(true));
    }
    if (t.v === '(') {
      const e = eqn();
      if (!eat(')') && p < T.length) syn();
      return e;
    }
    if (t.v === '[') {
      if (pk('[')) {
        const M = [];
        while (eat('[')) {
          M.push(args());
          if (!eat(']')) syn();
          eat(',');
        }
        if (!eat(']') && p < T.length) syn();
        if (M.some(f => f.length !== M[0].length)) throw DIMe();
        return MAT(M);
      }
      const a = args();
      if (!eat(']') && p < T.length) syn();
      return VEC(a);
    }
    if (t.v === '{') {
      const a = args();
      if (!eat('}') && p < T.length) syn();
      return { t: 'list', a };
    }
    p--;
    syn();
  };
  const ecu = k => {
    const L = env.$eqn || [],
      q = canon(k),
      n = raw || !isNum(q) ? NaN : num(q);
    if (!L[n - 1]) throw MA('Undefined');
    return parse(L[n - 1], alg ? 'alg' : false).e;
  };
  const e = eqn();
  let to = null,
    idx = null;
  if (eat('→')) {
    const t = T[p++];
    if (!t || t.k !== 'sym' || !/^[A-Zrθ]$/.test(t.v)) {
      p--;
      syn();
    }
    to = t.v;
    if (!raw && eat('[')) {
      idx = args();
      if (!eat(']') && p < T.length) syn();
    }
  }
  if (p < T.length) syn();
  return { e, to, idx };
}
export const CAS = {
  parse,
  sal,
  entra,
  str,
  ev,
  evr,
  tryN,
  comp,
  simplify,
  expand,
  factor,
  diff,
  integral,
  limit,
  solve: solveEq,
  numRoots,
  gauss,
  ratApprox,
  quad,
  fracParts,
  isNum,
  isN,
  isInt,
  isNeg,
  is1,
  is0,
  num,
  coefOf,
  neg,
  mul,
  add,
  pow,
  N,
  F,
  S,
  syms,
  has,
  CMD,
  MA,
  OPC,
  GIRO,
  rel,
  filas,
  setIdx,
  negR,
  canon,
  replace,
  tokens: lex,
  prec,
  toExpr,
  terms,
};
