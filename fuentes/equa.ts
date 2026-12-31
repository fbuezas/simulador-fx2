// ---------- ecuaciones ----------
import type { Modo } from './tipos';
import { ir, stCuadro } from './acciones';
import { CAS } from './cas';
import { txt } from './lcd';
import { barra } from './barra';
import { D, K, entorno, fmt, guardar } from './datos';
import { evalNum, expan, intento, modo, opciones, pedir, ponModo } from './interfaz';
import { eqGuarda } from './run';
import { formulario, tablaEd, tablaSol } from './formularios';
import { MENU } from './menu';

const eqNum = e => {
  const v = CAS.ev(e, entorno(), K());
  return Math.abs(v[1]) > 1e-13 * Math.max(1, Math.abs(v[0])) ? [Math.abs(v[0]) < 1e-14 ? 0 : v[0], v[1]] : v[0];
};
export const EQUA: Modo = {
  nom: 'EQUATION',
  draw() {
    ['Equation', '', '', 'Select Type', 'F1:Simultaneous', 'F2:Polynomial', 'F3:Solver'].forEach((s, i) =>
      txt(s, 1, i * 8),
    );
    barra(['!SIML', '!POLY', '!SOLV']);
  },
  key(c) {
    const otro = (t, m, f) =>
      pedir(t, s => {
        const n = evalNum(s);
        if (n % 1 || n < 2 || n > m) throw CAS.MA('Arg ERROR');
        f(n);
      });
    if (c === 'F1') {
      const sis = n =>
        this.tabla(
          'Sim',
          n,
          n,
          n + 1,
          (n < 4
            ? ['aₙX+bₙY=Cₙ', 'aₙX+bₙY+CₙZ=dₙ'][n - 2]
            : 'aₙX₁+bₙX₂+···=' + (n < 26 ? 'abcdefghijklmnopqrstuvwxyz'[n] : 'k') + 'ₙ'
          ).replaceAll('ₙ', '\uE038'),
          (M, tit) => {
            const r = CAS.gauss(M.map(f => f.slice()));
            if (!r) throw CAS.MA();
            eqGuarda('Sim', M, r);
            tablaSol(tit, r.map(eqNum), i => (n > 5 ? 'X' + (i + 1) : 'XYZTU'[i]));
          },
        );
      opciones(
        [[...[2, 3, 4, 5, 6].map(n => [String(n), () => sis(n)]), ['n', () => otro('Unknowns(2-30)?', 30, sis)]]].map(
          p => p.slice(0, 6),
        ),
      );
    }
    if (c === 'F2') {
      const pol = n =>
        this.tabla(
          'Ply',
          n,
          1,
          n + 1,
          n === 2 ? 'aX²+bX+c=0' : n === 3 ? 'aX³+bX²+cX+d=0' : 'aX^' + n + '+bX^' + (n - 1) + '+···=0',
          (M, tit) => {
            const X = CAS.S('X'),
              L = M[0];
            if (CAS.is0(L[0])) throw CAS.MA();
            const R = CAS.solve(
                CAS.add(...L.map((k, i) => CAS.mul(k, i === n ? CAS.N(1) : CAS.pow(X, CAS.N(n - i))))),
                X,
              ),
              S = (R.t === 'list' ? R.a : [R])
                .map(r => (r.t === '=' ? r.r : r))
                .map(e => [e, eqNum(e)])
                .sort(([, a], [, b]) => {
                  const [p, q] = [a, b].map(v => (Array.isArray(v) ? v : [v, 0]));
                  return +!!p[1] - +!!q[1] || q[0] - p[0] || q[1] - p[1];
                })
                .map(v => v[0]);
            eqGuarda('Ply', [L], S);
            const N = S.map(eqNum),
              U = [],
              V = [];
            N.forEach(v => {
              const k = U.findIndex(u => String(u) === String(v));
              if (k < 0) {
                U.push(v);
                V.push(1);
              } else V[k]++;
            });
            if (U.length === 1 && n > 1) V[0] = n;
            tablaSol(tit, U, i => String(i + 1), 'X', V);
          },
        );
      opciones([
        [
          ['2', () => pol(2)],
          ['3', () => pol(3)],
          ['n', () => otro('Degree(2-30)?', 30, pol)],
        ],
      ]);
    }
    if (c === 'F3') pedir('Eq:', s => this.resolver(s), this.eq || '');
    if (c === 'EXIT') ir(MENU);
  },
  // Tabla de coeficientes; se guardan los textos para operar exacto
  tabla(tipo, n, nf, nc, tit, f) {
    const k = tipo + n,
      C = (D.eqcoef = D.eqcoef || {}),
      T = (C[k] = C[k] || Array.from({ length: nf }, () => Array(nc).fill('0'))),
      M = T.map(q =>
        q.map(s => {
          try {
            return evalNum(s);
          } catch (e) {
            return 0;
          }
        }),
      ),
      cero = () =>
        T.forEach((q, i) =>
          q.forEach((_, j) => {
            q[j] = '0';
            M[i][j] = 0;
          }),
        );
    tablaEd({
      nom: 'COEF',
      dx: 1,
      tit,
      cab: j => (j < 4 ? '\uE033\uE034\uE035\uE036'[j] : j < 26 ? 'abcdefghijklmnopqrstuvwxyz'[j] : String(j + 1)),
      M,
      T,
      bar: ['!EDIT', '!DEL·A', '!CLR', '', '', '!SOLV'],
      F: {
        F1() {
          this.edita();
        },
        F2() {
          const g = this;
          stCuadro(['Delete All?', '', '  Yes:[EXE]', '  No :[ESC]'], false, () => {
            cero();
            guardar();
            ponModo(g);
          });
        },
        F3() {
          cero();
          guardar();
        },
        F6: () =>
          f(
            T.map(q => q.map(s => this.ex(s))),
            tit,
          ),
      },
    });
  },
  resolver(s) {
    // Solver: tabla de variables, F6 despeja la que está marcada
    this.eq = s;
    let { e } = CAS.parse(expan(s), true);
    if (e.t !== '=') e = { t: '=', l: e, r: CAS.F(0) };
    const V = [...CAS.syms(e)].filter(v => /^[A-Zrθ]$/.test(v));
    if (!V.length) throw CAS.MA('Var ERROR');
    formulario(
      'Eq:' + s,
      [...V.map(v => ['  ' + v, typeof D.vars[v] === 'number' ? D.vars[v] : 0]), ['Upper', 9e99], ['Lower', -9e99]],
      () => {},
      {
        sep: '=',
        barra: ['', '', '', '', '', '!SOLV'],
        F6: (C, i) => {
          if (i >= V.length) return;
          intento(() => {
            const E = entorno();
            C.slice(0, V.length).forEach((x, k) => {
              E[V[k]] = D.vars[V[k]] = x[1];
            });
            const u = V[i],
              hi = C[V.length][1],
              lo = C[V.length + 1][1],
              f = (q, x) => CAS.evr(q, { ...E, [u]: x }, K()),
              F = x => f(e.l, x) - f(e.r, x);
            let x = NaN;
            for (const x0 of [C[i][1], 1, -1, 10, -10, 0.1, 100, 1000]) {
              let a = Math.max(lo, Math.min(hi, x0));
              for (let k = 0; k < 80; k++) {
                const h = 1e-6 * Math.max(1, Math.abs(a)),
                  y = F(a),
                  d = (F(a + h) - F(a - h)) / (2 * h);
                if (y === 0 || !d || !Number.isFinite(y)) break;
                const n = a - y / d;
                if (Math.abs(n - a) <= 1e-14 * Math.max(1, Math.abs(n))) {
                  a = n;
                  break;
                }
                a = n;
              }
              if (Math.abs(F(a)) < 1e-8 * (1 + Math.abs(f(e.l, a)))) {
                x = a;
                break;
              }
            }
            if (Number.isNaN(x)) throw CAS.MA("Can't Solve");
            if (x < lo || x > hi) throw CAS.MA('Out of Range');
            x = +x.toPrecision(14);
            D.vars[u] = D.ans = x;
            C[i][1] = x;
            C[i][2] = undefined;
            guardar();
            const q = ['Eq:' + s, '   ' + u + '=' + fmt(x), 'Lft=' + fmt(f(e.l, x)), 'Rgt=' + fmt(f(e.r, x))];
            ponModo({
              nom: 'SOLUCION',
              vuelve: modo,
              draw() {
                q.forEach((t, k) => txt(t.slice(0, 21), 1, k * 8));
                barra(['!REPT']);
              },
              key(c) {
                if (['F1', 'EXIT', 'EXE', 'AC'].includes(c)) ponModo(this.vuelve);
              },
            });
          });
        },
      },
    );
  },
  ex(s) {
    try {
      const e = CAS.parse(s).e;
      if (!CAS.syms(e).size) return e;
    } catch (x) {}
    return CAS.F(evalNum(s));
  },
};
