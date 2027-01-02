// Cuadradito de «calculando», arriba a la derecha: parpadea mientras corre un programa y queda fijo durante una cuenta con EXE
import { CATAL, ponParpadeo, trozos } from './editor';
import { moderna } from './version';
import { apagar, ir } from './acciones';
import { H, W } from './resolucion';
import { Teclado } from './teclado';
import { chico, cls, encendida, marco, paraCopiar, ponEncendida, rect, txt, volcar } from './lcd';
import { D, escritorio, fmt } from './datos';
import { ponZonas, zona } from './pantalla';
import {
  AVISOS,
  PRGMed,
  alpha,
  aviso,
  capa,
  ctrl,
  insertar,
  intento,
  menu,
  modo,
  opciones,
  pintaMenu,
  pintaPreg,
  ponAlpha,
  ponAviso,
  ponCapa,
  ponCtrl,
  ponMenu,
  ponModo,
  ponPreg,
  ponShift,
  ponTraba,
  preg,
  shift,
  teclaCapa,
  teclaMenu,
  traba,
} from './interfaz';
import { oOPTN, oVARS } from './listas';
import { RUN } from './run';
import { Algebra } from './algebra';
import { GRAF, GRPH, TABLA, vwin } from './graficos';
import { bajaBlob } from './enlace';
import { COD, PRGM } from './prgm';
import { SETUP, setup } from './setup';
import { MENU } from './menu';

let ocupado = false,
  cola = null;
const calculando = () =>
  ocupado ||
  (modo === PRGM &&
    PRGM.v === 'run' &&
    PRGM.gen &&
    !PRGM.inp &&
    !PRGM.pausa &&
    !PRGM.quieto &&
    (performance.now() - PRGM.t0) % 600 < 400);
export function redibujar() {
  // Una tecla en medio de un dibujo no lo muestra por la mitad: sale entero enseguida, desde PRGM.sig
  if (modo === PRGM && PRGM.v === 'run' && PRGM.gen && PRGM.tn && !aviso) return;
  ponZonas([]);
  cls();
  if (encendida) {
    modo.draw();
    if (preg) {
      zona(0, 0, W, H);
      pintaPreg(preg);
    }
    if (menu) pintaMenu();
    if (aviso) {
      const s = aviso.replace(/^\w+ ERROR/, q => AVISOS[q] || q),
        w = Math.max(111, Math.min(W - 1, s.length * 6 + 5)),
        x = Math.min(8, W - 1 - w);
      zona(0, 0, W, H, () => {
        ponAviso(null);
      });
      rect(x + 1, 4, w, 41, 1);
      marco(x, 3, w, 41);
      txt(s, x + Math.max(3, (w - s.length * 6) >> 1), 16);
      txt('Presione:[ESC]', 18, 32);
    }
    if (shift && (modo.ed === undefined || !modo.ed)) {
      rect(123, 0, 5, 7, 1);
      chico('S', 124, 1, 0);
    }
    if (ctrl) {
      rect(123, 0, 5, 7, 1);
      chico('C', 124, 1, 0);
    }
    if (cartel) {
      const w = cartel.length * 4 + 5;
      rect(W - w, 0, w, 7, 1);
      chico(cartel, W - w + 3, 1, 0);
    }
    if (calculando()) {
      rect(121, 0, 7, 7, 0);
      rect(122, 0, 5, 6, 1);
    }
  }
  volcar();
}
// Funciones de CTRL y SHIFT que valen en cualquier modo
let cartel = '',
  clip = '';
export const avisar = s => {
  cartel = s;
  setTimeout(() => {
    cartel = '';
    redibujar();
  }, 900);
};
export const textoCopia = () => {
  const e = preg ? preg.ed : modo === PRGM ? (PRGM.v === 'ed' ? PRGM.ed : PRGM.v === 'run' ? PRGM.inp : null) : modo.ed;
  if (e && e.t.length) return e.s;
  if (modo.res && modo.res.s) return modo.res.s;
  if (modo === RUN && RUN.it.length) return fmt(D.ans);
  return modo === GRPH ? D.Y[GRPH.i].s : '';
};
export const pegar = s =>
  trozos(s.replace(/\r/g, '')).forEach(t => {
    if (t !== '\n' || (PRGMed() && !preg)) insertar(t);
  });
const CATALOGO = [...CATAL.filter(t => t !== '⁻¹' && t.length > 1), '!', '°', '∞', 'π', 'θ', 'i'].sort((a, b) =>
  a.localeCompare(b, 'es'),
);
const GLOBAL = {
  COPY() {
    const s = textoCopia();
    if (!s) return;
    clip = s;
    if (window.Android) Android.copiar(s);
    else
      try {
        navigator.clipboard.writeText(s).catch(() => {});
      } catch (e) {}
    avisar('COPY');
  },
  PASTE() {
    const s = (window.Android && Android.pegar()) || clip;
    if (s) pegar(s);
  },
  CATCAL() {
    // una tecla por letra; cada una abre su lista
    const G = {},
      pon = (k, x) => {
        (G[k] = G[k] || []).push(x);
      },
      cl = [];
    const vis = new Set();
    for (const t of CATALOGO) {
      if (!moderna && /^(Orange|Green|Blue)\b/.test(t)) continue; // en la 2.0 no hacen nada
      if (vis.has(t.trim()) || /[₀-₉ₙ]/.test(t)) continue;
      vis.add(t.trim());
      if (/^Clr./.test(t)) {
        cl.push([t.slice(3).trim(), t]);
        continue;
      }
      const c = t[0].toUpperCase();
      pon(!/[A-Z]/.test(c) ? 'SYBL' : c === 'C' ? (/^co/i.test(t) ? 'Co~' : 'C~') : c, t);
    }
    if (cl.length) (G['C~'] = G['C~'] || []).push(['CLR', cl]);
    const ini = x => (Array.isArray(x) ? x[0] : x).toLowerCase();
    if (G['C~']) G['C~'].sort((a, b) => ini(a).localeCompare(ini(b)));
    const K = ['A', 'B', 'C~', 'Co~', 'D', ...'EFGHIKLMNOPQRSTUVWXYZ', 'SYBL'].filter(
        k => G[k] || (k < 'Q' && k.length === 1 && k !== 'K'),
      ),
      P = [];
    while (K.length) P.push(K.splice(0, 5).map(k => [k, G[k] || []]));
    ponMenu(null);
    opciones(P);
  },
  HCOPY() {
    const f = paraCopiar();
    setTimeout(() => {
      if (window.Android) {
        avisar(Android.imagen(f.toDataURL('image/png').split(',')[1]) ? 'H-COPY' : 'ERROR');
        return redibujar();
      }
      f.toBlob(async b => {
        let r = 'H-COPY';
        if (escritorio)
          r = await escritorio('guardar', {
            nombre: 'pantalla-fx2' + (moderna ? '-hd' : '') + '.png',
            datos: [...new Uint8Array(await b.arrayBuffer())],
          }).then(
            () => r,
            () => 'ERROR',
          );
        else bajaBlob('pantalla-fx2' + (moderna ? '-hd' : '') + '.png', b);
        avisar(r);
        redibujar();
      });
    }, 30);
  },
};
export const quit = () => {
  ponCapa(null);
  if (modo === PRGM) {
    if (PRGM.gen) return PRGM.fin('Break');
    PRGM.salvar();
    PRGM.v = 'lista';
    PRGM.graf = false;
    return;
  }
  while (modo.vuelve) ponModo(modo.vuelve);
  if (modo === GRPH) GRPH.ed = null;
  if (modo.salir) modo.salir();
};
export function orden(c, id?: any) {
  if (aviso) {
    ponAviso(null);
    return;
  }
  if (c === 'OFF') {
    ponEncendida(false);
    apagar();
    return;
  }
  if (GLOBAL[c]) {
    if (c !== 'HCOPY') ponMenu(null);
    return GLOBAL[c]();
  }
  if (c === 'QUIT') {
    ponMenu(ponPreg(null));
    return quit();
  }
  if (menu) return teclaMenu(c);
  if (capa && /^F\d$/.test(c)) return teclaCapa(c);
  if (capa && (c === 'EXIT' || (c === 'EXE' && !(modo instanceof Algebra || modo === RUN)))) {
    /* en CAS, ALGEBRA y RUN·MAT la barra sigue puesta después de EXE */ ponCapa(null);
    if (c === 'EXIT') return;
  }
  if (preg) {
    const p = preg;
    if (p[c]) return void intento(() => p[c]());
    if (p.n && (c === 'OPTN' || c === 'VARS')) return;
    if (c === 'OPTN') return oOPTN();
    if (c === 'VARS') return oVARS();
    if (c === 'EXE') {
      if (p.ed.t.length) {
        ponPreg(null);
        ponAlpha(ponTraba(false));
        intento(() => p.cb(p.ed.s));
      }
    } else if (c === 'EXIT') {
      ponPreg(null);
      ponAlpha(ponTraba(false));
    } else if (c === 'AC') p.ed.set('');
    else if (c === 'DEL') p.ed.del();
    else if (c === 'LEFT') p.ed.mover(-1);
    else if (c === 'RIGHT') p.ed.mover(1);
    return;
  }
  if (c === 'VWIN') {
    if (modo.nom !== 'VIEW WINDOW' && modo !== SETUP && !PRGM.gen) {
      ponCapa(null);
      vwin();
    }
    return;
  }
  if (c === 'GT') {
    if (modo.GT) return modo.GT();
    if (modo === GRPH && !GRPH.fija()) return;
    if (modo === GRPH || modo === TABLA) intento(() => GRAF.abrir());
    else if (modo === GRAF) intento(() => TABLA.abrir());
    else if (!PRGM.gen) ir(GRPH);
    return;
  }
  if (c === 'PRGM' && modo !== RUN && !PRGMed()) return;
  if (c === 'MENU') return ir(MENU);
  if (c === 'SETUP') return setup();
  if (c === 'EXIT' && (modo === RUN || (modo === GRPH && !GRPH.ed && !GRPH.origen))) return ir(MENU);
  modo.key(c, id);
}
export function texto(s) {
  if (aviso) {
    ponAviso(null);
    return;
  }
  if (menu) return teclaMenu('', s);
  if (s === '\n' && modo !== PRGM) return orden('EXE');
  insertar(s);
}
export function tecla(id) {
  ponParpadeo(true);
  if (!encendida) {
    if (id === 'AC') {
      ponEncendida(true);
      RUN.alPrender();
    }
    redibujar();
    return;
  }
  if (modo === PRGM && PRGM.v === 'run') PRGM.gk = COD[id] || 0;
  if (id === 'CTRL') {
    ponCtrl(!ctrl);
    ponShift(false);
    if (!traba) ponAlpha(false);
  } else if (ctrl && (Teclado.TECLAS[id] || {}).ctrl) {
    ponCtrl(false);
    orden(Teclado.TECLAS[id].ctrl.slice(1), id);
  } else if (id === 'SHIFT') {
    ponCtrl(false);
    ponShift(!shift);
    if (!traba) ponAlpha(false);
  } else if (id === 'ALPHA' && !shift) {
    ponCtrl(false);
    ponAlpha(!alpha);
    ponTraba(false);
  } else {
    const T = Teclado.TECLAS[id] || {};
    let a = shift ? T.shift : alpha ? T.alpha : null;
    ponShift(ponCtrl(false));
    if (!traba) ponAlpha(false);
    if (a === undefined || a === null || a === '') a = T.ins || '@' + id;
    if (a === '@LOCK') ponAlpha(ponTraba(true));
    else if (a.length > 1 && a[0] === '@') orden(a.slice(1), id);
    else texto(a);
  }
  Teclado.estado({ shift, alpha, ctrl });
  redibujar();
}
// La cuenta ocupa todo el hilo: hay que mostrar el cuadradito antes de empezarla. Lo que se teclee mientras tanto espera su turno
const CUENTAN = new Set(['CAS', 'ALGEBRA', 'TUTOR', 'RUN·MAT']);
export function turno(f, exe?: any) {
  if (cola) {
    cola.push([f, exe]);
    return;
  }
  if (!exe || !encendida || menu || preg || aviso || shift || alpha || ctrl || !CUENTAN.has(modo.nom)) return f();
  cola = [];
  ocupado = true;
  redibujar();
  let ya = false;
  const sigue = () => {
    if (ya) return;
    ya = true;
    const q = cola;
    cola = null;
    ocupado = false;
    try {
      f();
    } finally {
      q.forEach(([f, exe]) => turno(f, exe));
    }
  };
  requestAnimationFrame(() => setTimeout(sigue));
  setTimeout(sigue, 100); // el segundo, por si la ventana está oculta
}
