// Modo MEMORY: archivos de programa, respaldo, optimización y uso de memoria.
// Hay dos áreas, como en la calculadora: la actual (D) y la de almacenamiento, que se guarda aparte y sobrevive al RESET.
import { FXV } from './version';
import { ir, quit, redibujar, tecla } from './acciones';
import { H, W } from './resolucion';
import { CAS } from './cas';
import { FICHA } from './fichas';
import { marco, rect, txt } from './lcd';
import { barra } from './barra';
import { D, DEF, guardar, ponD } from './datos';
import { zona } from './pantalla';
import { evalNum, intento, modo, pedir, ponAlpha, ponAviso, ponModo, ponTraba } from './interfaz';
import { RUN } from './run';
import { ALG, ALGB, MANU } from './algebra';
import { GRPH } from './graficos';
import { STAT } from './stat';
import { DYNA } from './dyna';
import { RECUR } from './recur';
import { CONICS } from './conics';
import { DIFEQ } from './difeq';
import { EQUA } from './equa';
import { PRGM } from './prgm';
import { F_ANG, F_DISP } from './setup';
import { MENU } from './menu';

const MEM_MAX = 147456,
  MEM_ALM = 786432,
  MEM_CLAVE = 'fx' + FXV + '-almacen';
export let memAlm: { prog: Record<string, string>; back: any } = { prog: {}, back: null };
try {
  const a = JSON.parse(localStorage.getItem(MEM_CLAVE) || '{}');
  memAlm = { prog: a.prog || {}, back: a.back || null };
} catch (e) {}
// Si el navegador no tiene lugar es Memory ERROR y no cambia nada; si no deja guardar, queda sólo para esta sesión
export const memGraba = a => {
  try {
    localStorage.setItem(MEM_CLAVE, JSON.stringify(a));
  } catch (e) {
    if (/quota/i.test(e.name)) throw CAS.MA('Memory ERROR');
  }
  memAlm = a;
};
const memBase = () => {
  const b = DEF();
  while (b.Y.length < 20) b.Y.push({ s: '', on: true });
  b.prog = {};
  return b;
};

// Tipos de datos con los rótulos y el orden del manual: [rótulo, claves de D, nombre si se borra por número, tope]
const MEM_T: any[][] = [
  ['Program', ['prog']],
  ['Matrix', ['matrices']],
  ['Statistics', ['stat']],
  ['List File', ['listas'], 'List', 20],
  ['Y=Data', ['Y', 'tipo']],
  ['Draw Memory', ['vw', 'vt', 'fact']],
  ['Graph Memory', ['gmem'], 'G·M', 20],
  ['V-Win Memory', ['vwm'], 'V·W', 6],
  ['Picture', ['pict'], 'Pict', 6],
  ['Table', ['tab']],
  ['Dynamic Graph', ['dyna']],
  ['Recursion', ['recur']],
  ['Equation', []],
  ['Algebra', ['cas', 'casAns', 'eqn', 'sol']],
  ['Financial', []],
  ['Diff Eq', ['difeq']],
  ['E-Con', []],
  ['Alpha Memory', ['vars', 'ans']],
  ['Function Mem', []],
  ['H-Copy Memory', []],
  ['System', ['ang', 'disp', 'mixta', 'cfg']],
  ['Others', null],
];
// Others junta lo que no tiene renglón propio (CONICS y cualquier clave nueva)
const memClaves = t => t[1] || Object.keys(D).filter(k => !MEM_T.some(q => q[1] && q[1].includes(k)));
// Bytes estimados: 9 por número (18 si es complejo), 1 por carácter y 24 por nombre de programa, según el manual
const memVal = v =>
  typeof v === 'number'
    ? 9
    : typeof v === 'string'
      ? v.length
      : v && typeof v === 'object'
        ? Object.values(v).reduce((s, x) => s + memVal(x), 4)
        : v === true || v === false
          ? 1
          : 0;
export const memProgs = (o: Record<string, string>): number =>
    Object.values(o).reduce((s, p) => s + FICHA.enMemoria(p), 0),
  memFn = Y => Y.filter(y => y.s || y.s2).reduce((s, y) => s + memVal(y), 0);
const memPeso = (k, v) =>
  k === 'prog'
    ? memProgs(v)
    : k === 'Y'
      ? memFn(v)
      : k === 'pict'
        ? Object.values<any>(v).reduce((s, h) => s + (h.length >> 1), 0)
        : k === 'gmem'
          ? Object.values<any>(v).reduce((s, g) => {
              const m = JSON.parse(g);
              return s + memFn(m.Y) + memVal(m.vw) + memVal(m.vt);
            }, 0)
          : memVal(v);
// Lo que está en su valor inicial no ocupa
const memBytes = (t, b = memBase()) =>
  t[0] === 'Equation'
    ? (EQUA.eq || '').length
    : memClaves(t).reduce(
        (s, k) => s + (D[k] === undefined || JSON.stringify(D[k]) === JSON.stringify(b[k]) ? 0 : memPeso(k, D[k])),
        0,
      );
export const memUsados = () => {
    const b = memBase();
    return MEM_T.reduce((s, t) => s + memBytes(t, b), 0);
  },
  memLibre = () => Math.max(0, MEM_MAX - memUsados()),
  memLibreAlm = () => Math.max(0, MEM_ALM - memProgs(memAlm.prog) - (memAlm.back ? memAlm.back.n : 0));

// Lo que otros modos tienen en pantalla y volvería a escribir (o mostraría) lo borrado
export function memVivo(K) {
  const h = k => K.includes(k);
  if (h('prog')) {
    PRGM.v = 'lista';
    PRGM.i = 0;
    PRGM.src = PRGM.gen = PRGM.inp = null;
    PRGM.graf = false;
  }
  if (h('Y')) {
    GRPH.ed = null;
    GRPH.i = 0;
  }
  if (h('ans')) {
    RUN.it = [];
    RUN.nav = null;
    RUN.frac = false;
  }
  if (h('cas')) [ALG, ALGB, MANU].forEach(m => m.limpiar());
  [
    ['stat', STAT],
    ['dyna', DYNA],
    ['recur', RECUR],
    ['conics', CONICS],
    ['difeq', DIFEQ],
  ].forEach(([k, m]: any[]) => {
    if (h(k) && m.limpiar) m.limpiar();
  });
}
function memBorra(t) {
  const b = memBase(),
    K = memClaves(t);
  if (t[0] === 'Equation') EQUA.eq = '';
  K.forEach(k => {
    if (k in b) D[k] = b[k];
    else delete D[k];
  });
  memVivo(K);
  guardar();
}
export function memRestaura(s) {
  ponD(Object.assign(memBase(), JSON.parse(s)));
  D.cfg = { ...DEF().cfg, ...D.cfg };
  while (D.Y.length < 20) D.Y.push({ s: '', on: true });
  memVivo([...Object.keys(D), 'stat', 'dyna', 'recur', 'conics']);
  guardar();
}

// Confirmación: sólo EXE es Yes; cualquier otra tecla vuelve sin tocar nada. No tiene `vuelve` a propósito: así SET UP y QUIT pasan por
// setup() y salir(), que son No, y el nombre anula V-Window: si quedara abierta debajo, el EXE que cierra ese formulario podría repetirse acá.
export function memPregunta(L, si, sino?: any) {
  const p = modo,
    no = () => {
      ponModo(p);
    };
  ponModo({
    nom: 'VIEW WINDOW',
    ins: no,
    GT: no,
    setup() {
      no();
      return memSetup();
    },
    salir() {
      no();
      quit();
    },
    key(c) {
      no();
      if (c === 'EXE') intento(si);
      else if (sino) intento(sino);
    },
    draw() {
      p.draw();
      zona(0, 0, W, H);
      const w = Math.max(11, ...L.map(l => l.length)) * 6 + 9,
        h = L.length * 8 + 22,
        x = (W - w) >> 1,
        y = Math.max(0, (56 - h) >> 1);
      marco(x, y, w, h);
      marco(x + 1, y + 1, w - 2, h - 2);
      L.forEach((l, i) => txt(l, x + 5, y + 3 + i * 8));
      [
        ['Yes:[EXE]', 'EXE'],
        ['No :[ESC]', 'EXIT'],
      ].forEach(([t, c], i) => {
        const q = y + 4 + (L.length + i) * 8;
        zona(x, q, w, 8, () => tecla(c));
        txt(t, x + 11, q);
      });
    },
  });
}
export const memSetup = () => [F_ANG(['Deg', 'Rad', 'Gra']), F_DISP],
  memListo = () => {
    ponAviso('Complete!');
  };
// Lista de hasta 5 renglones con bytes a la derecha y flechas si hay más
export function memLista(L, i, libre) {
  const p = Math.max(0, Math.min(i - 2, L.length - 5));
  for (let k = 0; k < 5 && k + p < L.length; k++) {
    const [n, b] = L[k + p],
      y = 8 + k * 8,
      s = k + p === i;
    zona(0, y - 1, W, 8, () => {
      if ('i' in modo) modo.i = k + p;
    });
    if (s) rect(0, y - 1, W - 6, 8, 1);
    txt(n.padEnd(13) + ':' + String(b).padStart(6), 1, y, s ? 0 : 1);
  }
  if (p) txt('↑', 121, 8);
  if (p + 5 < L.length) txt('↓', 121, 40);
  const t = libre + ' Bytes Free';
  txt(t, 120 - t.length * 6, 48);
}
export const memMueve = (m, c, n) => {
  if (n && (c === 'UP' || c === 'DOWN')) m.i = (m.i + n + (c === 'UP' ? -1 : 1)) % n;
};

export const MEMORY = {
  nom: 'MEMORY',
  setup: memSetup,
  draw() {
    txt('Memory Manager', 1, 0);
    ['Program Files', 'Backup', 'Optimization', 'Memory Usage'].forEach((s, i) =>
      txt('F' + (i + 1) + ':' + s, 1, 17 + i * 9),
    );
    barra(['!PROG', '!BACK', '!OPT', '!MEM']);
  },
  key(c) {
    if (c === 'F1') {
      Object.assign(memArch, { alm: false, i: 0, bus: null, sel: new Set() });
      ponModo(memArch);
    }
    if (c === 'F2') ponModo(memBack);
    if (c === 'F3') {
      memOpt.n = 0;
      ponModo(memOpt);
    }
    if (c === 'F4') memUso.abrir(this);
    if (c === 'EXIT') ir(MENU);
  },
};
// ---------- programas: área actual ↔ almacenamiento ----------
export const memArch = {
  nom: 'MEM PROG',
  vuelve: MEMORY,
  alm: false,
  i: 0,
  bus: null,
  sel: new Set(),
  get O() {
    return this.alm ? memAlm.prog : D.prog;
  },
  get L() {
    return Object.keys(this.O).sort();
  },
  draw() {
    const L = this.L,
      o = this.O;
    this.i = Math.max(0, Math.min(this.i, L.length - 1));
    txt(this.alm ? 'Storage Area' : 'Current Area', 1, 0);
    if (L.length)
      memLista(
        L.map(n => [(this.sel.has(n) ? '▶' : ' ') + n, FICHA.enMemoria(o[n])]),
        this.i,
        this.alm ? memLibreAlm() : memLibre(),
      );
    else txt('No Programs', 31, 25);
    const v = L.length ? '!' : 0,
      z = this.alm ? '!CRNT' : '!STRG';
    barra(
      this.bus !== null
        ? ['!SRC']
        : v
          ? ['!SEL', '!DEL', '!DEL·A', '!SRC', this.alm ? '!LOAD' : '!SAVE', z]
          : ['', '', '', '', '', z],
    );
  },
  // busca el siguiente (d = 1) o el anterior (d = -1) que empieza con la clave
  busca(d, k = this.i) {
    const L = this.L,
      n = L.length;
    for (let j = 1; j <= n; j++) {
      const q = (k + d * j + n * 2) % n;
      if (L[q].startsWith(this.bus)) {
        this.i = q;
        return true;
      }
    }
    return false;
  },
  pasa() {
    const o = this.O,
      al = !this.alm,
      d = al ? memAlm.prog : D.prog,
      N = this.sel.size ? this.L.filter(n => this.sel.has(n)) : [this.L[this.i]],
      R = N.filter(n => n in d),
      nuevo = Object.fromEntries(N.map(n => [n, o[n]]));
    const fin = () => {
      if (memProgs(nuevo) - memProgs(Object.fromEntries(R.map(n => [n, d[n]]))) > (al ? memLibreAlm() : memLibre()))
        throw CAS.MA('Memory ERROR');
      if (al) memGraba({ ...memAlm, prog: { ...d, ...nuevo } });
      else {
        Object.assign(D.prog, nuevo);
        memVivo(['prog']);
        guardar();
      }
      this.sel.clear();
      memListo();
    };
    const paso = k =>
      k < R.length
        ? memPregunta(['[' + R[k].padEnd(8) + ']', 'Already Exists', 'Overwrite OK?'], () => paso(k + 1))
        : fin();
    intento(() => paso(0)); // se copia recién cuando aceptó todos
  },
  quita(N) {
    if (this.alm) {
      const p = { ...memAlm.prog };
      N.forEach(n => delete p[n]);
      memGraba({ ...memAlm, prog: p });
    } else {
      N.forEach(n => delete D.prog[n]);
      memVivo(['prog']);
      guardar();
    }
    N.forEach(n => this.sel.delete(n));
  },
  key(c) {
    const L = this.L,
      n = L[this.i];
    if (this.bus !== null) {
      if (c === 'F1' || c === 'DOWN') this.busca(1);
      if (c === 'UP') this.busca(-1);
      if (c === 'EXIT' || c === 'AC') this.bus = null;
      return;
    }
    memMueve(this, c, L.length);
    if (c === 'EXIT') ponModo(this.vuelve);
    if (c === 'F6') {
      this.alm = !this.alm;
      this.i = 0;
      this.sel.clear();
    }
    if (!n) return;
    if (c === 'F1') {
      if (!this.sel.delete(n)) this.sel.add(n);
    }
    if (c === 'F2') memPregunta(['Delete Program?', '[' + n + ']'], () => this.quita([n]));
    if (c === 'F3')
      memPregunta(['Delete', this.alm ? ' All Stored' : ' All Current', ' Programs?'], () => this.quita(L));
    if (c === 'F5') this.pasa();
    if (c === 'F4') {
      pedir('Keyword?', s => {
        this.bus = s.toUpperCase().slice(0, 8);
        if (!this.busca(1, -1)) {
          this.bus = null;
          throw CAS.MA('Not Found');
        }
      });
      ponAlpha(ponTraba(true));
    }
  },
};
// ---------- respaldo de toda el área actual ----------
export const memBack = {
  nom: 'BACKUP',
  vuelve: MEMORY,
  draw() {
    txt('Backup', 1, 0);
    txt(memAlm.back ? 'Backup Data Exists' : 'No Backup Data', 7, 17);
    txt('In Storage Area', 31, 25);
    barra(memAlm.back ? ['!SAVE', '!LOAD', '!DEL'] : ['!SAVE']);
  },
  key(c) {
    const b = memAlm.back,
      si = () => {
        const n = memUsados();
        if (n > memLibreAlm() + (b ? b.n : 0)) throw CAS.MA('Memory ERROR');
        memGraba({ ...memAlm, back: { d: JSON.stringify(D), n } });
        memListo();
      };
    if (c === 'EXIT') ponModo(this.vuelve);
    if (c === 'F1') b ? memPregunta(['Overwrite OK?', ' Backup Data'], si) : intento(si);
    if (!b) return;
    if (c === 'F2')
      memPregunta(['Overwrite OK?', ' All Current Data'], () => {
        memRestaura(b.d);
        memListo();
      });
    if (c === 'F3')
      memPregunta(['Delete', ' Backup Data?'], () => {
        memGraba({ ...memAlm, back: null });
        memListo();
      });
  },
};
// En el simulador no hay fragmentación: sólo muestra el avance. draw() arma el reloj, así sigue si se volvió de otra pantalla
export const memOpt = {
  nom: 'OPTIMIZATION',
  vuelve: MEMORY,
  n: 0,
  tm: 0,
  key() {},
  draw() {
    marco(8, 6, 112, 46);
    marco(9, 7, 110, 44);
    txt('One Moment Please', 13, 17);
    marco(18, 32, 92, 10);
    rect(20, 34, this.n * 4, 6, 1);
    if (!this.tm)
      this.tm = setTimeout(() => {
        this.tm = 0;
        if (modo !== this) return;
        if (++this.n > 22) {
          ponModo(this.vuelve);
          memListo();
        }
        redibujar();
      }, 70);
  },
};
// ---------- uso de memoria (en la calculadora se entra por SYSTEM, F1) ----------
export const memUso = {
  nom: 'MEMORY USAGE',
  vuelve: MEMORY,
  abrir(v) {
    this.vuelve = v;
    ponModo(this);
  },
  draw() {
    txt('Memory Usage', 1, 0);
    txt('F1:Main Memories', 1, 8);
    txt('F2:Storage Memories', 1, 16);
    barra(['!MAIN', '!STRG']);
  },
  key(c) {
    if (c === 'F1') {
      memMain.i = 0;
      ponModo(memMain);
    }
    if (c === 'F2') {
      memStrg.i = 0;
      ponModo(memStrg);
    }
    if (c === 'EXIT') ponModo(this.vuelve);
  },
};
export const memMain = {
  nom: 'MAIN MEMORIES',
  vuelve: memUso,
  i: 0,
  draw() {
    txt('Main Memories', 1, 0);
    const b = memBase(),
      L = MEM_T.map(t => [t[0], memBytes(t, b)]);
    memLista(L, this.i, Math.max(0, MEM_MAX - L.reduce((s, x) => s + x[1], 0)));
    barra(['!DEL', '', '', '', '', '!DEL·A']);
  },
  key(c) {
    memMueve(this, c, MEM_T.length);
    if (c === 'EXIT') ponModo(this.vuelve);
    if (c !== 'F1' && c !== 'F6') return;
    const t = MEM_T[this.i],
      [n, K, uno, m] = t;
    if (!memBytes(t)) {
      ponAviso('No Data');
      return;
    }
    if (c === 'F1' && uno)
      return pedir(uno + ' No.[1-' + m + ']?', s => {
        const k = evalNum(s),
          o = D[K[0]];
        if (k % 1 || k < 1 || k > m) throw CAS.MA('Arg ERROR');
        if (o[k] === undefined) throw CAS.MA('No Data');
        memPregunta(['Delete', ' ' + uno + ' ' + k + '?'], () => {
          delete D[K[0]][k];
          guardar();
        });
      });
    memPregunta(
      [
        'Delete All',
        ...(K
          ? [' ' + n + '?']
          : (' Others:' + memClaves(t).join(' ').toUpperCase() + '?').match(/.{1,19}/g).slice(0, 4)),
      ],
      () => memBorra(t),
    );
  },
};
export const memStrg = {
  nom: 'STORAGE MEMORIES',
  vuelve: memUso,
  i: 0,
  get L() {
    const a = memAlm,
      n = memProgs(a.prog);
    return [...(n ? [['Program', n]] : []), ...(a.back ? [['[B]BACKUP', a.back.n]] : [])];
  }, // lo vacío no aparece
  draw() {
    const L = this.L;
    this.i = Math.max(0, Math.min(this.i, L.length - 1));
    txt('Storage Memories', 1, 0);
    memLista(L, this.i, memLibreAlm());
    if (!L.length) txt('No Data', 43, 25);
    barra(['!VER', '', '', '', '', L.length ? '!DEL' : '']);
  },
  key(c) {
    const x = this.L[this.i];
    memMueve(this, c, this.L.length);
    if (c === 'EXIT') ponModo(this.vuelve);
    if (c === 'F1') ponAviso('No Add-In');
    if (c === 'F6' && x)
      x[0] === 'Program'
        ? memPregunta(['Delete', ' All Stored', ' Programs?'], () => memGraba({ ...memAlm, prog: {} }))
        : memPregunta(['Delete', ' Backup Data?'], () => memGraba({ ...memAlm, back: null }));
  },
};
