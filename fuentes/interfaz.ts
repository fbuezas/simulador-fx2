import type { Menu, Modo } from './tipos';
import { ir, orden } from './acciones';
import { W } from './resolucion';
import { CAS } from './cas';
import { chico, cls, cuadroS, marco, rect, txt } from './lcd';
import { barra } from './barra';
import { D, K, entorno } from './datos';
import { Ed, pintaEd } from './editor';
import { zona } from './pantalla';
import { MENU } from './menu';

export const PRGMed = () => !!modo && modo.nom === 'PROGRAM' && modo.v === 'ed';

// Los prefijos de unidades (ver E-SYM en run.ts)
export const PREFN = { ｍ: -3, µ: -6, ｎ: -9, ｐ: -12, ｆ: -15, ｋ: 3, Ｍ: 6, Ｇ: 9, Ｔ: 12, Ｐ: 15, 'Ｅ\uFE00': 18 },
  L_ESYM = [];
export const prefijos = s =>
  s.replace(/(\d[\d.]*(?:ᴇ-?\d+)?|\.\d+)?([ｍµｎｐｆｋＭＧＴＰᴱ])/g, (_, a, p) =>
    a ? '(' + a + '×(1ᴇ' + PREFN[p] + '))' : '×(1ᴇ' + PREFN[p] + ')',
  );
// ---------- menús, avisos y preguntas ----------
export let menu: Menu | null = null,
  capa: any = null,
  aviso: any = null,
  preg: any = null,
  shift = false,
  alpha = false,
  traba = false,
  ctrl = false,
  modo: Modo | null = null;
const acc = x =>
  typeof x === 'string' ? [x, () => insertar(x)] : typeof x[1] === 'string' ? [x[0], () => insertar(x[1])] : x;
// Cuadro con título (catálogo, confirmaciones): se lee de arriba hacia abajo
export const abrir = (tit, items, sel = 0) => {
  menu = { tit, items: items.map(acc), sel, padre: menu };
};
// Menú que sube desde la tecla F: el 1 queda abajo, como en la original
export const abrirF = (f, items) => {
  menu = { f, items: items.map(acc), sel: 0, padre: menu, sube: true };
};
// Cambia las seis funciones de la barra (OPTN, VARS, PRGM) hasta EXE o ESC
export const opciones = pags => {
  capa = { pags, p: 0 };
};
export function teclaCapa(c) {
  const f = +c[1] - 1;
  if (f === 5 && capa.pags.length > 1) {
    capa.p = (capa.p + 1) % capa.pags.length;
    return;
  }
  const x = capa.pags[capa.p][f];
  if (!x) return;
  if (Array.isArray(x[1])) abrirF(f, x[1]);
  else acc(x)[1]();
}
const insM = (...L) => L.map(x => (Array.isArray(x) ? x : [x, () => insertar(x)]));
export const LETRA = 'X,log ,ln ,sin ,cos ,tan '.split(','),
  MARCA = k => (k < 9 ? String(k + 1) : 'ABCDEF'[k - 9] || ' ');
export function pintaMenu() {
  zona(0, 0, W, 56, () => {
    menu = null;
  });
  const fila = (x, y, w, k) => zona(x, y, w, 8, () => elegir(k)); // tocar afuera lo cierra
  if (menu.sube) {
    // siempre contra el borde izquierdo, con las flechas en la primera columna
    const I = menu.items,
      n = Math.min(6, I.length),
      w = Math.min(W, Math.max(61, 20 + Math.max(...I.map(i => i[0].length * 6 + (Array.isArray(i[1]) ? 6 : 0))))),
      y = 55 - n * 8,
      p = Math.max(0, Math.min(menu.sel - n + 1, I.length - n));
    marco(0, y, w, n * 8 + 1);
    rect(1, 55, w - 2, 1, 0);
    for (let i = 0; i < n; i++) {
      const k = i + p,
        yy = 48 - i * 8,
        s = menu.sel === k,
        q = I[k];
      fila(0, yy, w, k);
      if (s) rect(0, yy, w, 8, 1);
      const m = s ? 0 : 1;
      txt(MARCA(k) + ':' + q[0], 7, yy, m);
      if (Array.isArray(q[1])) txt('▶', w - 7, yy, m);
      if (i === n - 1 && k < I.length - 1) txt('↑', 1, yy, m);
      if (!i && p) txt('↓', 1, yy, m);
    }
    return;
  }
  const n = Math.min(6, menu.items.length),
    w = Math.min(W, Math.max(menu.tit.length + 1, ...menu.items.map(i => i[0].length + 2)) * 6 + 5),
    y = 55 - n * 8 - 7;
  marco(0, Math.max(0, y - 1), w, n * 8 + 10);
  rect(0, Math.max(0, y - 1), w, 8, 1);
  chico(menu.tit, 3, Math.max(1, y), 0);
  const p = Math.max(0, Math.min(menu.sel - 3, menu.items.length - n));
  for (let i = 0; i < n; i++) {
    const k = i + p,
      yy = y + 8 + i * 8,
      s = menu.sel === k;
    fila(0, yy - 1, w, k);
    if (s) rect(1, yy - 1, w - 2, 8, 1);
    txt(MARCA(k) + ':' + menu.items[k][0], 3, yy, s ? 0 : 1);
  }
}
function elegir(i) {
  const m = menu,
    it = m.items[i];
  if (!it) return;
  if (Array.isArray(it[1])) {
    m.sel = i;
    return abrirF(m.f, it[1]);
  }
  menu = null;
  it[1]();
}
export function teclaMenu(c, t?: any) {
  if (t) {
    if (menu.cat && /^[A-ZΔ∫√Σθπ]$/i.test(t)) {
      const k = menu.items.findIndex(i => i[0][0].toUpperCase() === t.toUpperCase());
      if (k >= 0) menu.sel = k;
      return;
    }
    if (/^\d$/.test(t)) return elegir((+t + 9) % 10);
    const l = LETRA.indexOf(t);
    if (l >= 0) elegir(9 + l);
    return;
  }
  const n = menu.items.length,
    d = menu.sube ? -1 : 1;
  if (c === 'UP') menu.sel = (menu.sel + n - d) % n;
  else if (c === 'DOWN') menu.sel = (menu.sel + n + d) % n;
  else if (c === 'EXE' || c === 'RIGHT') elegir(menu.sel);
  else if (c === 'EXIT' || c === 'LEFT') menu = menu.padre;
  else if (c === 'AC' || c === 'MENU') {
    menu = null;
    if (c === 'MENU') ir(MENU);
  } else if (/^F\d$/.test(c)) {
    const f = menu.f,
      cat = menu.cat;
    if (cat) {
      const L = 'AEINSV'[+c[1] - 1],
        k = menu.items.findIndex(i => i[0][0].toUpperCase() >= L);
      if (k >= 0) menu.sel = k;
      return;
    }
    menu = null;
    if (f !== +c[1] - 1) orden(c, c);
  }
}
export const pedir = (tit, cb, val = '') => {
  preg = { tit, cb, ed: new Ed(val) };
};
// A pantalla entera: un texto entre líneas de puntos (T) o un nombre de hasta ocho letras entre corchetes (N), que con F5 puede llevar clave
export const pedirT = (tit, cb) => {
  pedir(tit, cb);
  preg.t = 1;
};
export const pedirN = (tit, cb, val = '', clave = false, fijo = '') => {
  const f = s => {
    s = s
      .replace(/[^\wθ]/g, '')
      .toUpperCase()
      .slice(0, 8);
    if (!s) throw CAS.MA('Syn ERROR');
    return s;
  };
  pedir(tit, s => cb(f(s)), val);
  preg.n = 1;
  preg.fijo = fijo;
  if (clave)
    preg.F5 = () => {
      const s = f(preg.ed.s);
      pedirN(tit, k => cb(s, k), '', false, s);
    };
  alpha = traba = true;
};
export const pintaPreg = p => {
  if (!p.t && !p.n) {
    cuadroS(8, 20, 110, 25);
    txt(p.tit, 12, 23);
    pintaEd(p.ed, 12, 33, 1, p.ed.lineas(17).cu[0]);
    return;
  }
  cls();
  txt(p.tit, 1, 0);
  if (p.t) {
    txt('-'.repeat(21), 1, 16);
    txt('-'.repeat(21), 1, 32);
    pintaEd(p.ed, 1, 24, 1, p.ed.lineas(21).cu[0]);
  } else {
    let y = 8;
    if (p.fijo) {
      txt('[' + p.fijo.padEnd(8) + ']', 1, y);
      txt('Password?', 1, 16);
      y = 24;
    }
    txt('[' + ' '.repeat(8) + ']', 1, y);
    pintaEd(p.ed, 7, y, 1);
  }
  barra(p.F5 ? ['', '', '', '', '!Q'] : ['', '', '', '', '', '']);
  if (!p.F5) rect(0, 56, W, 8, 0);
};
// Y₁…Y₂₀ y los valores de la ventana se reemplazan por su contenido
export const SUB = '₀₁₂₃₄₅₆₇₈₉',
  nY = t => +[...t].map(c => SUB.indexOf(c)).join('');
export const expan = (s, n = 0) => {
  if (n > 8) throw CAS.MA('Stk ERROR');
  return s
    .replace(/Y([₀-₉]+)/g, (_, k) => {
      const y = D.Y[nY(k) - 1];
      if (!y || !y.s) throw CAS.MA('Var ERROR');
      return '(' + expan(y.s, n + 1) + ')';
    })
    .replace(/\b(Xmin|Xmax|Xscl|Ymin|Ymax|Yscl)\b/g, v => '(' + String(D.vw[v.toLowerCase()]).replace('e', 'ᴇ') + ')');
};
export const evalNum = s => {
  s = expan(prefijos(s));
  const v = CAS.evr(CAS.parse(s, true).e, entorno(), K());
  if (!Number.isFinite(v)) throw CAS.MA();
  return v;
};
// Cómo se leen los errores en la calculadora. Sólo figura el que se vio en una real; los demás quedan con su nombre corto
export const AVISOS = { 'Ma ERROR': 'ERROR Matemático', 'Syn ERROR': 'ERROR de sintaxis' };
export const intento = f => {
  try {
    return f();
  } catch (e) {
    if (!e.casio) {
      console.error(e);
    }
    aviso = e.casio ? e.message : e instanceof RangeError ? 'Stk ERROR' : 'Error interno';
  }
};
// Si hay error de sintaxis, el cursor queda donde está el problema
export const conPos = (ed, s, f) =>
  intento(() => {
    try {
      return f();
    } catch (e) {
      if (e.casio && e.pos >= 0) {
        let k = 0,
          c = 0;
        while (c < ed.t.length && k + ed.t[c].length <= e.pos) k += ed.t[c++].length;
        ed.c = c;
      }
      throw e;
    }
  });
export const insertar = s => {
  if (preg) preg.ed.ins(s);
  else if (modo.ins) modo.ins(s);
};

// Para cambiarlas desde otro módulo
export const ponModo = v => (modo = v);
export const ponAviso = v => (aviso = v);
export const ponCapa = v => (capa = v);
export const ponAlpha = v => (alpha = v);
export const ponTraba = v => (traba = v);
export const ponMenu = v => (menu = v);
export const ponPreg = v => (preg = v);
export const ponCtrl = v => (ctrl = v);
export const ponShift = v => (shift = v);
