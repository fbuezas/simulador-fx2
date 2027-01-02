// Qué se guarda de cada modo para que la calculadora se abra donde quedó. Es la única lista: para sumar un modo va un renglón acá.
// Lo que el modo saca de la memoria (D) no hace falta. El último argumento rehace lo que no se puede guardar.
import { estado } from './sesion';
import { D } from './datos';
import { RUN } from './run';
import { PRGM } from './prgm';
import { MENU } from './menu';
import { SYS } from './sistema';
import { SETUP, setup } from './setup';
import { ponModo } from './interfaz';
import { MATS } from './matrices';
import { ALG, ALGB, ALGT, MANU, TUTOR, cuadro } from './algebra';
import { GRAF, GRPH, TABLA } from './graficos';
import { STAT, STGR, stGraficar } from './stat';
import { DYAN, DYBIN, DYNA, DYRAN, DYVAR, DYVEL } from './dyna';
import { RCGRAF, RCTAB, RECUR } from './recur';
import { COGRAF, CONICS } from './conics';
import { DEEC, DEGRAF, DEOUT, DIFEQ } from './difeq';
import { EQUA } from './equa';
import { LINK, enlManda, enlSerie } from './enlace';
import { MEMORY, memArch, memBack, memMain, memOpt, memStrg, memUso } from './memory';

estado(MENU, 'MENU', ['i', 'f']);
estado(RUN, 'RUN·MAT', ['it', 'ed', 'nav', 'parcial', 'sy', 'sx', 'frac']);
RUN.alPrender();
estado(MATS, 'MATRIZ', ['i', 'vuelve']);
// Un programa que corría no se puede retomar: vuelve a la lista
estado(PRGM, 'PROGRAM', ['v', 'i', 'n', 'ed', 'top', 'pg'], () => {
  if (PRGM.v === 'run') PRGM.v = 'lista';
});

// El resultado se vuelve a armar con las fórmulas, no con su foto: así se ve bien también en HD
for (const [m, nombre] of [
  [ALG, 'CAS'],
  [ALGB, 'ALGEBRA'],
  [MANU, 'TUTOR MANU'],
] as const)
  estado(m, nombre, ['hist', 'ed', 'res', 'hecho', 'nav', 'parcial', 'sx', 'sy', 'foco', 'pg'], () => {
    const r = m.res;
    if (r && r.e) r.b = cuadro(r.apr ? m.aprox(r.e) : r.e, r.nums, !m.crudo);
  });
estado(ALGT, 'TUTOR PASOS', ['sx', 'sy']);
estado(
  TUTOR,
  'TUTOR',
  ['v', 't', 'f', 'sg', 'ex', 'i', 'ecs', 'coef', 'sol', 'vt', 'op', 'val', 'vi', 'ed', 'met', 'P', 'n', 'M'],
  () => {
    if (TUTOR.v !== 'auto') return;
    const { sx, sy } = ALGT;
    for (const p of TUTOR.P) p.b = cuadro(p.e, p.nums);
    TUTOR.ponePaso();
    Object.assign(ALGT, { sx, sy });
  },
);

estado(GRPH, 'GRPH·TBL', ['i', 'ed', 'p', 'pg', 'origen']);
estado(TABLA, 'TABLA', ['r', 'c', 'pg', 'col', 'vuelve'], () => TABLA.arma());
estado(GRAF, 'GRAFICO', ['con', 'tr', 'pts', 'pg', 'orig', 'prev', 'vuelve'], () => {
  const { pts } = GRAF;
  if (GRAF.con === null) {
    GRAF.abrir();
    if (pts && pts.y) pts.y = GRAF.L.find(y => y.n === pts.y.n);
    return;
  }
  const { col, r, c } = TABLA;
  TABLA.arma();
  Object.assign(TABLA, { col, r, c });
  TABLA.grafica(GRAF.con);
});

estado(STAT, 'STAT', ['c', 'r', 'c0', 'r0', 'pg', 'ed', 'eng']);
estado(STGR, 'STAT GRAPH', ['de', 'st', 'pg', 'orig', 'prev', 'vuelve'], () => {
  if (!STGR.de) throw new Error('no viene de la lista de gráficos');
  const vw = { ...D.vw };
  stGraficar(STGR.de.I, STGR.de.Q);
  Object.assign(D.vw, vw);
  STGR.pinta();
});

estado(DYNA, 'DYNA', ['i', 'ed', 'pg']);
estado(DYBIN, 'DYNA B-IN', ['i', 'vuelve']);
estado(DYVAR, 'DYNA VAR', ['i', 'ed', 'vuelve'], () => DYVAR.abre());
estado(DYRAN, 'DYNA RANG', ['i', 'ed', 'vuelve']);
estado(DYVEL, 'DYNA SPEED', ['vuelve']);
estado(DYAN, 'DYNA GRAPH', ['k', 'vez', 'fin', 'vuelve']);

estado(RECUR, 'RECUR', ['i', 'ed']);
estado(RCTAB, 'RECUR TABLE', ['r', 'c', 'vuelve'], () => RCTAB.calc());
estado(RCGRAF, 'RECUR GRAPH', ['g', 'sig', 'tz', 'pg', 'orig', 'prev', 'vuelve'], () =>
  RCGRAF.abrir(RCGRAF.g, RCGRAF.sig),
);

estado(CONICS, 'CONICS', ['i', 'top']);
estado(COGRAF, 'CONICA', ['n', 'pg', 'orig', 'prev', 'vuelve'], () => COGRAF.abrir(COGRAF.n));

estado(DIFEQ, 'DIFF EQ', []);
estado(DEEC, 'DIFF EQ EQUATION', ['i', 'ed']);
estado(DEOUT, 'DIFF EQ OUTPUT', ['r', 'c']);
estado(DEGRAF, 'DIFF EQ GRAPH', ['pg', 'orig', 'prev'], () => DEGRAF.abrir());

estado(EQUA, 'EQUATION', []);
estado(LINK, 'LINK', []);
estado(enlManda, 'TRANSMIT', ['i', 'sel', 'vuelve']);
estado(enlSerie, 'CABLE', []);
estado(MEMORY, 'MEMORY', []);
estado(memArch, 'MEM PROG', ['alm', 'i', 'bus', 'sel']);
estado(memBack, 'BACKUP', []);
estado(memOpt, 'OPTIMIZATION', ['n']);
estado(memUso, 'MEMORY USAGE', ['vuelve']);
estado(memMain, 'MAIN MEMORIES', ['i']);
estado(memStrg, 'STORAGE MEMORIES', ['i']);
estado(SYS, 'SYSTEM', []);
estado(SETUP, 'SET UP', ['i', 'p', 'pg', 'vuelve'], () => {
  ponModo(SETUP.vuelve);
  setup();
});
