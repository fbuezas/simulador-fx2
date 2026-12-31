// Órdenes de Basic que usan los otros modos: gráficos, tablas, estadística, gráfico dinámico y recurrencias.
// hostModos agrega al host de PRGM lo que pide basic.ts. P.graf puede ser una imagen (true, en P.gb) o una pantalla con
// draw() y key(): así las tablas y los resultados se recorren con las flechas mientras el programa está en pausa.
import {
  STGR,
  stArch,
  stArma,
  stCalc1,
  stCalc2,
  stCalcReg,
  stD,
  stDatos,
  stDer,
  stEstima,
  stFP,
  stInterv,
  stL1,
  stPant,
  stREG,
  stTG,
  stUna,
} from './stat';
import { RC, RCGRAF, RCTAB, rcCalc, rcLee, rcSt, rcSuf } from './recur';
import { W } from './resolucion';
import { CAS } from './cas';
import { LCD, cls, enImagen, nuevaLCD } from './lcd';
import { D, guardar } from './datos';
import { SUB, aviso, expan } from './interfaz';
import {
  TABLA,
  VK,
  activas,
  curva,
  dibujaFn,
  ejes,
  gmemRcl,
  gmemSto,
  gx,
  nT,
  pictPone,
  pictSto,
  sombra,
  trazaArea,
  trazaInversa,
  trazaRecta,
} from './graficos';
import { DYAN, DY_MS, dyCoef, dyRango, dyRotulo, dySel, dySt } from './dyna';

const orNum = (n, a, b) => {
  if (!Number.isInteger(n) || n < a || n > b) throw CAS.MA('Arg ERROR');
  return n;
};
const orPos = v => {
  if (!(v > 0)) throw CAS.MA('Rng ERROR');
  return v;
};
// Dibuja sobre la imagen del programa y la muestra
const orDib = (P, f) => {
  enImagen(P.gb, f);
  P.graf = true;
};
const orFondo = () => {
  cls();
  if (D.dyna && D.dyna.bg && D.pict[D.dyna.bg]) pictPone(D.dyna.bg);
  ejes();
};
const orTabla = () => Object.assign(Object.create(TABLA), { r: 0, c: 0, pg: 0 }),
  orRecur = () => Object.assign(Object.create(RCTAB), { r: 0, c: 0 });
const orCols = C =>
  C[0].v.map((_, i) =>
    C.map(c => {
      const v = c.v[i];
      if (!Number.isFinite(v)) throw CAS.MA();
      return v;
    }),
  );
const orLista = (a, k = 1) => (a === undefined || a === 1 ? 0 : a && a.lista ? a.lista : orNum(NaN, k, k)),
  orStat = (a, y?: any) => {
    if (!a[0] || !a[0].lista || (y && (!a[1] || !a[1].lista))) throw CAS.MA('Arg ERROR');
    return stDatos(a[0].lista, y ? a[1].lista : 0, orLista(a[y ? 2 : 1]));
  };
// Gráfico de una recurrencia, sin salir del programa
const orSerie = (P, g, sig, q) => {
  const o = Object.assign(Object.create(RCGRAF), { buf: nuevaLCD(), k: null, g, sig });
  o.L = o.series(q, g, sig);
  o.pinta();
  P.gb.set(o.buf);
  P.graf = true;
  return o;
};
// Animación de DrawDyna: cada valor es la espera hasta el cuadro siguiente; null (Stop & Go) espera EXE
function* orDyna(P) {
  const y = dySel(),
    S = dySt(),
    L = dyCoef(y);
  if (!L.length) throw CAS.MA('No Variable');
  if (!L.includes(S.v)) throw CAS.MA('Var ERROR');
  const X = dyRango(),
    C = [];
  nT();
  for (const x of X) {
    C.push(DYAN.cuadro(x));
    yield 0;
  }
  for (let v = 0; S.tipo !== 'Stop' || v < 10; v++)
    for (let k = 0; k < X.length; k++) {
      orDib(P, () => {
        LCD.set(C[k]);
        dyRotulo(y, X[k]);
      });
      yield S.vel ? DY_MS[S.vel] : null;
      if (!S.vel && S.tipo === 'Stop' && k === X.length - 1) return;
    }
}
const orReg = Object.fromEntries(stREG.map(([k, , n]) => [k === 'MedMed' ? 'Med-MedLine' : n, k]));
const ORDENES = {
  DrawGraph(P) {
    const L = activas();
    if (!L.length) throw CAS.MA('No Function');
    orDib(P, () => {
      orFondo();
      L.forEach(dibujaFn);
      sombra(L);
    });
  },
  'DispF-Tbl'(P) {
    const t = orTabla();
    t.arma();
    P.graf = t;
  },
  'DrawFTG-Con'(P) {
    const t = orTabla();
    t.arma();
    orDib(P, () => {
      orFondo();
      t.traza(true);
    });
  },
  'DrawFTG-Plt'(P) {
    const t = orTabla();
    t.arma();
    orDib(P, () => {
      orFondo();
      t.traza(false);
    });
  },
  Factor(P, x, y = x) {
    D.fact = [orPos(x), orPos(y)];
  },
  ZoomAuto() {
    const L = activas();
    if (!L.length) throw CAS.MA('No Function');
    const y = L.flatMap(l => (l.f ? Array.from({ length: 127 }, (_, i) => l.f(gx(i))) : [])).filter(Number.isFinite);
    if (!y.length) return;
    let a = Math.min(...y),
      b = Math.max(...y);
    if (a === b) {
      a--;
      b++;
    }
    Object.assign(D.vw, { ymin: a - (b - a) * 0.05, ymax: b + (b - a) * 0.05 });
  },
  DrawDyna: P => orDyna(P),
  'D Var'(P, v) {
    dySt().v = v;
  },
  StoPict(P, k) {
    pictSto(orNum(k, 1, 20), P.gb);
  },
  RclPict(P, k) {
    orDib(P, () => pictPone(k));
  },
  StoGMEM(P, k) {
    gmemSto(orNum(k, 1, 20));
  },
  RclGMEM(P, k) {
    gmemRcl(k);
  },
  'StoV-Win'(P, k) {
    D.vwm[orNum(k, 1, 6)] = { vw: VK.map(n => D.vw[n]), vt: [D.vt.min, D.vt.max, D.vt.ptch] };
    guardar();
  },
  'RclV-Win'(P, k) {
    const m = D.vwm[k];
    if (!m) throw CAS.MA('No Data');
    VK.forEach((n, i) => {
      D.vw[n] = m.vw[i];
    });
    D.vt = { min: m.vt[0], max: m.vt[1], ptch: m.vt[2] };
    orDib(P, orFondo);
  },
  'BG-Pict'(P, k) {
    if (!D.pict[k]) throw CAS.MA('No Data');
    dySt().bg = k;
  },
  VarList(P, k) {
    D.tab.lista = orNum(k, 1, 20);
  },
  File(P, k) {
    stArch(orNum(k, 1, 6));
  },
  // estadística
  '1-Variable'(P, ...a) {
    P.graf = stPant('1-Variable', stL1(stCalc1(orStat(a))));
  },
  '2-Variable'(P, ...a) {
    P.graf = stPant('2-Variable', stCalc2(orStat(a, true)));
  },
  Scl() {
    Object.assign(stD(), { uno: null, reg: null, res: undefined });
  },
  DrawStat(P) {
    const I = [0, 1, 2].filter(k => stD().g[k].on),
      { G, H, Q } = stArma(I);
    if (H.length) stInterv(H, Q);
    const o = Object.assign(Object.create(STGR), { buf: nuevaLCD(), G, extra: [], defs: [], conDef: false });
    if (stD().wind === 'Auto') o.auto();
    o.pinta();
    P.gb.set(o.buf);
    P.graf = true;
  },
  // recurrencias
  'DispR-Tbl'(P) {
    const t = orRecur();
    t.calc();
    P.graf = t;
  },
  DrawWeb(P, s, n = 30) {
    const q = rcCalc(),
      k = RC.indexOf(s[0]);
    if (q.t !== 1) throw CAS.MA('Type ERROR');
    if (!q.act.includes(k)) throw CAS.MA('No Function');
    const o = orSerie(P, 'web', false, { ...q, act: [k] });
    orNum(n, 1, 500);
    o.tz = { k: 0, i: 0 };
    o.teje();
    for (let i = 0; i < n && !aviso; i++) o.teje();
    P.gb.set(o.buf);
  },
};
for (const [n, k] of Object.entries(orReg))
  ORDENES[n] = (P, ...a) => {
    const R = stCalcReg(k, orStat(a, true));
    P.graf = stPant(R.tit, stDer(R.lin));
  };
for (const [n, g] of [
  ['Con', 'con'],
  ['Plt', 'plt'],
]) {
  ORDENES['DrawR-' + n] = P => {
    orSerie(P, g, false, rcCalc());
  };
  ORDENES['DrawRΣ-' + n] = P => {
    orSerie(P, g, true, rcCalc());
  };
}
// S-Gph1 DrawOn,Scatter,List 1,List 2,1,Square · en los de una variable, la segunda lista es la frecuencia
[0, 1, 2].forEach(i => {
  ORDENES['S-Gph' + (i + 1)] = (P, ...a) => {
    const g = stD().g[i],
      er = () => {
        throw CAS.MA('Arg ERROR');
      };
    if (a[0] === 'DrawOn' || a[0] === 'DrawOff') g.on = a.shift() === 'DrawOn';
    if (!a.length) return;
    const t = Object.keys(stTG).find(k => stTG[k] === a[0]),
      m = ['Square', 'Cross', 'Dot'].indexOf(a[a.length - 1]);
    if (!t) er();
    a.shift();
    if (m >= 0) a.pop();
    const una = stUna(t),
      L = a.map(x => orLista(x));
    if (L.length > (una ? 2 : 3) || (L.length && !L[0]) || (!una && L.length > 1 && !L[1])) er();
    g.t = t;
    if (L.length) g.x = L[0];
    if (!una && L.length > 1) g.y = L[1];
    g.f = (una ? L[1] : L[2]) || 0;
    if (m >= 0) g.m = m;
  };
});
// G SelOn 1 marca la función; sin número, todas. T y D usan la misma lista. R SelOn aₙ₊₁ marca una sucesión
for (const o of ['On', 'Off']) {
  const on = o === 'On';
  for (const c of 'GTD')
    ORDENES[c + ' Sel' + o] = (P, k) => {
      if (k === undefined)
        D.Y.forEach(y => {
          y.on = on;
        });
      else D.Y[orNum(k, 1, 20) - 1].on = on;
    };
  ORDENES['R Sel' + o] = (P, s) => {
    const d = rcSt();
    d.F[d.t].forEach((f, k) => {
      if (s === undefined || RC[k] === s[0]) f.on = on;
    });
  };
}

// Variables del host: [objeto, clave, control]
const orVar = n => {
  const S = {
    Tθmin: [D.vt, 'min'],
    Tθmax: [D.vt, 'max'],
    Tθptch: [D.vt, 'ptch', orPos],
    Xfct: [D.fact, 0, orPos],
    Yfct: [D.fact, 1, orPos],
    'F Start': [D.tab, 'ini'],
    'F End': [D.tab, 'fin'],
    'F pitch': [D.tab, 'paso'],
    'D Start': [dySt(), 'ini'],
    'D End': [dySt(), 'fin'],
    'D pitch': [dySt(), 'paso'],
    'R Start': [rcSt(), 'ini', v => orNum(v, 0, 5000)],
    'R End': [rcSt(), 'fin', v => orNum(v, 0, 5000)],
  }[n];
  if (S) return S;
  let m;
  if ((m = /^([abc])([₀₁₂])$/.exec(n))) return [rcSt().v, m[1] + SUB.indexOf(m[2])];
  if ((m = /^([abc])ₙStart$/.exec(n))) return [rcSt().str, RC.indexOf(m[1])];
};
const OR_OPC = {
  'G-Connect': () => {
    D.cfg.draw = 'Connect';
  },
  'G-Plot': () => {
    D.cfg.draw = 'Plot';
  },
  'S-WindAuto': () => {
    stD().wind = 'Auto';
  },
  'S-WindMan': () => {
    stD().wind = 'Manual';
  },
  'BG-None': () => {
    dySt().bg = 0;
  },
  VarRange: () => {
    delete D.tab.lista;
  },
  SimulOn() {},
  SimulOff() {}, // acá las funciones se dibujan todas de una vez
  DynaCon: () => {
    dySt().tipo = 'Cnt';
  },
  DynaStop: () => {
    dySt().tipo = 'Stop';
  },
  ...Object.fromEntries(
    ['Stop&Go', 'SlowSpeed', 'NrmSpeed', 'FastSpeed'].map((n, k) => [
      n,
      () => {
        dySt().vel = k;
      },
    ]),
  ),
  ...Object.fromEntries(
    [
      ['Y=', 'Y='],
      ['r=', 'r='],
      ['Param', 'P'],
      ['X=c', 'X='],
      ['Y>', 'Y>'],
      ['Y<', 'Y<'],
      ['Y≥', 'Y≥'],
      ['Y≤', 'Y≤'],
    ].map(([n, t]) => [
      n + 'Type',
      () => {
        D.tipo = t;
      },
    ]),
  ),
  ...Object.fromEntries(
    rcSuf.map((s, t) => [
      'a' + s + 'Type',
      () => {
        rcSt().t = t;
      },
    ]),
  ),
};
for (const [n, o, k] of <[string, () => any, string][]>[
  ['Axes', () => D.cfg, 'axes'],
  ['Coord', () => D.cfg, 'coord'],
  ['Grid', () => D.cfg, 'grid'],
  ['Label', () => D.cfg, 'label'],
  ['Deriv', () => D.cfg, 'deriv'],
  ['Func', () => dySt(), 'gfunc'],
  ['Σdisp', () => rcSt(), 'sigma'],
])
  for (const v of ['On', 'Off'])
    OR_OPC[n + v] = () => {
      o()[k] = v;
    };

export const hostModos = P => ({
  orden: (n, a) => ORDENES[n](P, ...a),
  opcion: o => OR_OPC[o](),
  normal: (n, x) => stFP[n](x),
  estima: stEstima,
  lee(n) {
    if (n === 'F Result') {
      const t = orTabla();
      t.arma();
      return orCols(t.col);
    }
    if (n === 'R Result') {
      const t = orRecur();
      t.calc();
      return orCols(t.col);
    }
    if (/^(Sim|Ply) /.test(n)) {
      const m = D.eqres && D.eqres[n];
      if (!m) throw CAS.MA('No Data');
      return m;
    }
    const v = orVar(n);
    if (v) return v[0][v[1]] || 0;
    const r = stD().res;
    if (!r || r[n] === undefined) throw CAS.MA('No Data');
    return r[n];
  },
  pone(n, x) {
    const v = orVar(n),
      d = rcSt();
    if (!v) throw CAS.MA('Arg ERROR');
    v[0][v[1]] = v[2] ? v[2](x) : x;
    if (/[₀₂]$/.test(n)) d.b = n[1] === '₀' ? 0 : 1;
    else if (/₁$/.test(n) && d.t === 1) d.b = 1;
  }, // a₀ o a₁: desde qué término arranca
  // "X²"→Y₁, "3aₙ+2"→aₙ₊₁
  formula(c, n, s) {
    s = s.trim();
    if (/ₙ/.test(c)) {
      const t = rcSuf.indexOf(c.slice(1));
      if (s) rcLee(s, t);
      rcSt().F[t][RC.indexOf(c[0])] = { s, on: true };
      return;
    }
    orNum(n, 1, 20);
    if (s) CAS.parse(expan(s), true);
    const ty = { r: 'r=', X: 'X=', Xt: 'P', Yt: 'P' }[c] || (D.tipo[0] === 'Y' ? D.tipo : 'Y='),
      k = c === 'Yt' ? 's2' : 's',
      y = (D.Y[n - 1] = (D.Y[n - 1].ty || 'Y=') === ty ? D.Y[n - 1] : { s: '', on: true });
    Object.assign(y, { ty, [k]: s, on: true });
    if (!y.s && !y.s2) D.Y[n - 1] = { s: '', on: true };
  },
  leeForm(c, n) {
    if (c === 'ƒ') return (D.fmem || [])[n - 1];
    const y = D.Y[orNum(n, 1, 20) - 1],
      t = (y.ty || 'Y=')[0];
    if (t !== { Y: 'Y', r: 'r', X: 'X', Xt: 'P', Yt: 'P' }[c]) return '';
    return c === 'Yt' ? y.s2 : y.s;
  },
});
// Trazos que basic.ts pide con una función ya compilada
export const trazosProg = (P, g) => ({
  param: g((fx, fy) => dibujaFn({ fx, fy })),
  desigual: g((f, o) => {
    dibujaFn({ f });
    sombra([{ f, ty: 'Y' + o }]);
  }),
  area: g((f, a, b) => {
    curva(f);
    trazaArea(f, a, b);
  }),
  recta: g((f, x, n) => {
    curva(f);
    trazaRecta(f, x, n);
  }),
  inversa: g(f => trazaInversa(f)),
  prueba: (f, c) => P.gb[(f - 1) * W + c - 1],
});
