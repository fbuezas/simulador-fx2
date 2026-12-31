import { RUN } from './run';
import { GRPH } from './graficos';
import { EQUA } from './equa';
import { PRGM } from './prgm';
import { SYS } from './sistema';
import { APPS } from './menu';
import { conectar } from './acciones';
import { modo, ponCapa, ponMenu, ponModo, ponPreg } from './interfaz';
import { ALG, ALGB, TUTOR } from './algebra';
import { STAT, stCuadro } from './stat';
import { DYNA } from './dyna';
import { RECUR } from './recur';
import { CONICS } from './conics';
import { MEMORY } from './memory';
import { LINK, enlOrden, enlSuelta, hayEnlace } from './enlace';
import { DIFEQ } from './difeq';
import { hostModos, trazosProg } from './ordenes';
import { avisar, orden, pegar, quit, redibujar, tecla, textoCopia } from './entrada';
import { apagar } from './salida';

APPS.push(
  ['RUN·MAT', RUN],
  ['STAT', () => STAT],
  ['GRPH·TBL', GRPH],
  ['DYNA', () => DYNA],
  ['RECUR', () => RECUR],
  ['CONICS', () => CONICS],
  ['EQUA', EQUA],
  ['PRGM', PRGM],
  ['CAS', () => ALG],
  ['ALGEBRA', () => ALGB],
  ['TUTOR', () => TUTOR],
  ['LINK', () => LINK],
  ['MEMORY', () => MEMORY],
  ['SYSTEM', SYS],
  ['DIFF EQ', () => DIFEQ],
);

export const ir = m => {
  PRGM.salvar();
  ponMenu(ponCapa(null));
  ponPreg(null);
  GRPH.origen = null;
  if (modo === PRGM && PRGM.gen) PRGM.fin('Break');
  if (m === PRGM) {
    PRGM.v = 'lista';
    PRGM.i = 0;
    PRGM.graf = false;
  }
  ponModo(m);
};

// ---------- entrada ----------

conectar({
  ir,
  redibujar,
  avisar,
  pegar,
  textoCopia,
  tecla,
  orden,
  quit,
  apagar,
  hostModos,
  trazosProg,
  enlOrden,
  enlSuelta,
  hayEnlace,
  stCuadro,
});
