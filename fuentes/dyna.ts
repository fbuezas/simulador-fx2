// Modo DYNA (gráfico dinámico): una función de la lista de GRPH y un coeficiente que recorre un rango.
import type { Modo } from './tipos';
import { GRPH, activas, dibujaFn, ejes, nT, sombra } from './graficos';
import { avisar, ir, redibujar } from './acciones';
import { W } from './resolucion';
import { CAS } from './cas';
import { LCD, cls, encendida, invierte, marco, ponG, px, rect, txt } from './lcd';
import { barra } from './barra';
import { D, fmt, guardar } from './datos';
import { Ed, pintaEd } from './editor';
import {
  abrir,
  abrirF,
  aviso,
  capa,
  conPos,
  evalNum,
  expan,
  intento,
  menu,
  modo,
  ponAviso,
  ponCapa,
  ponModo,
} from './interfaz';
import { oOPTN, oVARS } from './listas';
import { F_ANG, F_DISP, F_EJES, F_GRAF } from './setup';
import { MENU } from './menu';

export const dySt = () =>
  D.dyna || (D.dyna = { v: 'A', ini: 1, fin: 5, paso: 1, vel: 2, tipo: 'Cnt', gfunc: 'On', bg: 0, mem: null });
export const DY_TOPE = 200,
  DY_MS = [0, 1000, 500, 250]; // cuadros como máximo; milisegundos por cuadro: Stop & Go (con EXE), Slow, Normal, Fast
const DY_BIN = ['AX+B', 'A(X-B)²+C', 'AX²+BX+C', 'AX^3+BX²+CX+D', 'Asin(BX+C)', 'Acos(BX+C)', 'Atan(BX+C)'];
const DY_ICO = [
  '1.1.1..|1.1.11.|1.1.1.1|1.1.11.|1.1.1..',
  '1..|.1.|..1|.1.|1..',
  '1..|11.|1.1|11.|1..',
  '1.1..|.1.1.|..1.1|.1.1.|1.1..',
].map(s => s.split('|'));
const dyIcono = (k, x, y) =>
  DY_ICO[k].forEach((f, j) =>
    [...f].forEach((c, i) => {
      if (c === '1') px(x + i, y + j);
    }),
  );
// La función elegida (tiene que haber una sola) y sus coeficientes
export const dySel = () => {
  const L = D.Y.map((y, i) => ({ ...y, i })).filter(y => y.on && (y.s || y.s2));
  if (!L.length) throw CAS.MA('No Function');
  if (L.length > 1) throw CAS.MA('Too Many Functions');
  if (!L[0].s) throw CAS.MA('Falta Xt' + (L[0].i + 1));
  if (L[0].ty === 'P' && !L[0].s2) throw CAS.MA('Falta Yt' + (L[0].i + 1));
  return L[0];
};
export const dyCoef = y => {
  const t = y.ty || 'Y=',
    no = t === 'P' ? 'T' : t === 'r=' ? 'θ' : 'X',
    C = new Set([y.s, t === 'P' ? y.s2 : ''].filter(Boolean).flatMap(s => [...CAS.syms(CAS.parse(expan(s), true).e)]));
  return [...C].filter(c => /^[A-Zrθ]$/.test(c) && c !== no).sort();
};
const dyTit = y => {
  const t = y.ty || 'Y=';
  return ((t === 'P' ? 'f' : t[0]) + (y.i + 1) + (t === 'P' ? '=' : t[1]) + y.s + (t === 'P' ? ',' + y.s2 : '')).slice(
    0,
    21,
  );
};
export const dyRango = () => {
  const { ini, fin, paso } = dySt(),
    n = Math.floor((fin - ini) / paso + 1e-9) + 1;
  if (!paso || !(n >= 1 && n <= DY_TOPE)) throw CAS.MA('Rng ERROR');
  return Array.from({ length: n }, (_, k) => +(ini + k * paso).toPrecision(12));
};

// Rótulos del cuadro: la función arriba y el valor del coeficiente abajo
export const dyRotulo = (y, x) => {
  if (dySt().gfunc === 'On') {
    const s = dyTit(y);
    rect(0, 0, s.length * 6 + 1, 8, 0);
    txt(s, 1, 0);
  }
  const s = dySt().v + '=' + fmt(x);
  rect(6, 56, s.length * 6 + 1, 8, 0);
  txt(s, 7, 56);
};

export const DYNA: Modo = {
  __proto__: GRPH,
  nom: 'DYNA',
  tit: 'Dynamic Func',
  i: 0,
  ed: null,
  pg: 0,
  draw() {
    GRPH.draw.call(this);
    barra(this.pg ? ['', '', '!B-IN', '', '', '!▷'] : ['!SEL', '!DEL', 'TYPE', '!VAR', '!RCL', '!▷']);
  },
  key(c) {
    if (!this.ed) {
      if (c === 'EXIT') {
        this.pg = 0;
        return ir(MENU);
      }
      if (c === 'EXE') return void intento(() => DYVAR.abre());
    }
    if (c === 'F4' || c === 'F5' || c === 'F6' || (this.pg && /^F\d/.test(c))) {
      if (!this.fija()) return;
      if (c === 'F6') this.pg ^= 1;
      else if (this.pg) {
        if (c === 'F3') {
          DYBIN.vuelve = this;
          ponModo(DYBIN);
        }
      } else if (c === 'F4') intento(() => DYVAR.abre());
      else this.rcl();
      return;
    }
    GRPH.key.call(this, c);
  },
  rcl() {
    const s = dySt().mem;
    if (!s) {
      ponAviso('No Data');
      return;
    }
    const m = JSON.parse(s);
    D.Y = m.Y;
    D.tipo = m.tipo;
    D.ang = m.ang;
    D.disp = m.disp;
    Object.assign(D.vars, m.vars);
    Object.assign(D.vw, m.vw);
    D.vt = m.vt;
    Object.assign(D.cfg, m.cfg);
    D.dyna = { ...dySt(), ...m.cond, mem: s };
    this.i = Math.max(
      0,
      this.filas.findIndex(f => D.Y[f.q].s && D.Y[f.q].on),
    );
    guardar();
    avisar('RCL');
  },
  sto() {
    const { mem, ...cond } = dySt(),
      vars = Object.fromEntries(
        dyCoef(dySel())
          .filter(v => v in D.vars)
          .map(v => [v, D.vars[v]]),
      );
    dySt().mem = JSON.stringify({
      Y: D.Y,
      tipo: D.tipo,
      ang: D.ang,
      disp: D.disp,
      vars,
      vw: D.vw,
      vt: D.vt,
      cfg: D.cfg,
      cond,
    });
    guardar();
    avisar('STO');
  },
  setup() {
    const o = (k, n, V) => ({
        n,
        v: () => dySt()[k],
        ops: V.map(v => [
          '!' + v,
          () => {
            dySt()[k] = v;
          },
        ]),
      }),
      t = (r, v) => [
        r,
        () => {
          D.tipo = v;
          guardar();
        },
      ];
    return [
      o('tipo', 'Dynamic Type', ['Cnt', 'Stop']),
      {
        n: 'Func Type',
        v: () => ({ P: 'Parm', 'X=': 'X=c' })[D.tipo] || D.tipo,
        ops: [
          t('!Y=', 'Y='),
          t('!r=', 'r='),
          t('!Parm', 'P'),
          t('!X=c', 'X='),
          [
            'INEQ',
            f =>
              abrirF(
                f,
                ['Y>', 'Y<', 'Y≥', 'Y≤'].map(q => t(q, q)),
              ),
          ],
        ],
      },
      F_GRAF[0],
      o('gfunc', 'Graph Func', ['On', 'Off']),
      F_ANG(['Deg', 'Rad', 'Gra']),
      ...F_EJES.slice(1),
      {
        n: 'Background',
        v: () => (dySt().bg ? 'Pict' + dySt().bg : 'None'),
        ops: [
          [
            '!None',
            () => {
              dySt().bg = 0;
            },
          ],
          [
            'PICT',
            f =>
              abrirF(
                f,
                [1, 2, 3, 4, 5, 6].map(k => [
                  'Pict' + k,
                  () => {
                    if (!D.pict[k]) {
                      ponAviso('No Data');
                      return;
                    }
                    dySt().bg = k;
                    guardar();
                  },
                ]),
              ),
          ],
        ],
      },
      F_DISP,
    ];
  },
  salir() {
    this.ed = null;
    this.pg = 0;
  },
  GT() {
    if (this.fija())
      intento(() => {
        DYVAR.abre();
        DYVAR.lanza();
      });
  },
};
// Funciones incorporadas: SEL la copia a la lista y la deja como única elegida
export const DYBIN: Modo = {
  nom: 'DYNA B-IN',
  i: 0,
  draw() {
    txt('Dynamic Func:Y=', 1, 0);
    const p = Math.max(0, this.i - 5);
    for (let k = 0; k < 6; k++) {
      const s = k + p === this.i,
        y = 8 + k * 8;
      txt('Y=' + DY_BIN[k + p], 1, y);
      if (s) invierte(y);
    }
    barra(['!SEL', '', '', '', '', '']);
  },
  key(c) {
    const n = DY_BIN.length;
    if (c === 'UP') this.i = (this.i + n - 1) % n;
    if (c === 'DOWN') this.i = (this.i + 1) % n;
    if (c === 'EXIT') ponModo(DYNA);
    if (c === 'F1' || c === 'EXE')
      intento(() => {
        this.pone();
        ponModo(DYNA);
        if (c === 'EXE') DYVAR.abre();
      });
  },
  pone() {
    const libre = q => !D.Y[q].s && !D.Y[q].s2,
      a = DYNA.filas[Math.min(DYNA.i, DYNA.filas.length - 1)].q,
      q = libre(a) ? a : D.Y.findIndex((_, k) => libre(k));
    if (q < 0) throw CAS.MA('Mem ERROR');
    D.Y.forEach(y => {
      y.on = false;
    });
    D.Y[q] = { s: DY_BIN[this.i], on: true, ty: 'Y=' };
    D.tipo = 'Y=';
    DYNA.i = DYNA.filas.findIndex(f => f.q === q);
    guardar();
  },
  GT() {},
};
// Pantallas de valores: `n` renglones, `rot(k)` el rótulo, `val(k)` y `pon(k, v)` el dato
const dyForm = {
  ins(s) {
    (this.ed = this.ed || new Ed()).ins(s);
  },
  fija() {
    return (
      !this.ed ||
      conPos(this.ed, this.ed.s, () => {
        this.pon(this.i, evalNum(this.ed.s));
        this.ed = null;
        guardar();
        return true;
      })
    );
  },
  lista(y0, filas) {
    const p = Math.max(0, Math.min(this.i - filas + 1, this.n - filas));
    for (let k = 0; k < filas && k + p < this.n; k++) {
      const q = k + p,
        y = y0 + k * 8,
        r = ' ' + this.rot(q),
        s = q === this.i;
      if (s && this.ed) {
        txt(r, 1, y);
        pintaEd(this.ed, r.length * 6, y, 1);
        continue;
      }
      txt((r + fmt(this.val(q))).slice(0, 21), 1, y);
      if (s) invierte(y);
    }
  },
  edita(c) {
    // true si la tecla ya quedó resuelta
    const e = this.ed;
    if (c === 'OPTN') {
      oOPTN();
      return true;
    }
    if (c === 'VARS') {
      oVARS();
      return true;
    }
    if (e) {
      if (c === 'DEL') {
        e.del();
        if (!e.t.length) this.ed = null;
        return true;
      }
      if (c === 'LEFT' || c === 'RIGHT') {
        e.mover(c === 'LEFT' ? -1 : 1);
        return true;
      }
      if (c === 'AC' || c === 'EXIT') {
        this.ed = null;
        return true;
      }
      if (c === 'INS') {
        e.pisar = !e.pisar;
        return true;
      }
      if (!this.fija()) return true;
    }
    if (c === 'UP') this.i = Math.max(0, this.i - 1);
    if (c === 'DOWN' || c === 'EXE') this.i = Math.min(this.n - 1, this.i + 1);
    return false;
  },
};
export const DYVAR: Modo = {
  __proto__: dyForm,
  nom: 'DYNA VAR',
  i: 0,
  ed: null,
  L: [],
  get n() {
    return this.L.length;
  },
  rot(k) {
    return this.L[k] + '=';
  },
  val(k) {
    return D.vars[this.L[k]] || 0;
  },
  pon(k, v) {
    D.vars[this.L[k]] = v;
  },
  abre() {
    const y = dySel(),
      L = dyCoef(y),
      S = dySt();
    if (!L.length) throw CAS.MA('No Variable');
    if (!L.includes(S.v)) S.v = L[0];
    Object.assign(this, { y, L, i: 0, ed: null, vuelve: DYNA });
    ponModo(this);
  },
  lanza() {
    dyRango();
    nT();
    Object.assign(DYAN, { vuelve: this, firma: null, k: 0, vez: 0, fin: false });
    ponModo(DYAN);
    ponCapa(null);
  },
  draw() {
    const S = dySt();
    txt(dyTit(this.y), 1, 0);
    const x = txt('Dynamic Var :' + S.v + '  / ', 1, 8);
    dyIcono(S.vel, x, 9);
    this.lista(16, 5);
    barra(['!SEL', '!RANG', '!SPEED', '', '', '!DYNA']);
  },
  key(c) {
    if (this.edita(c)) return;
    if (c === 'EXIT') ponModo(this.vuelve);
    if (c === 'F1') {
      dySt().v = this.L[this.i];
      guardar();
    }
    if (c === 'F2') {
      DYRAN.i = 0;
      DYRAN.ed = null;
      DYRAN.vuelve = this;
      ponModo(DYRAN);
    }
    if (c === 'F3') {
      DYVEL.vuelve = this;
      ponModo(DYVEL);
    }
    if (c === 'F6') intento(() => this.lanza());
  },
  GT() {
    if (this.fija()) intento(() => this.lanza());
  },
};
export const DYRAN: Modo = {
  __proto__: dyForm,
  nom: 'DYNA RANG',
  i: 0,
  ed: null,
  n: 3,
  rot: k => ['Start:', 'End  :', 'pitch:'][k],
  val: k => dySt()[['ini', 'fin', 'paso'][k]],
  pon(k, v) {
    dySt()[['ini', 'fin', 'paso'][k]] = v;
  },
  draw() {
    txt(dyTit(DYVAR.y), 1, 0);
    txt('Dynamic Range', 1, 8);
    txt(dySt().v, 1, 16);
    this.lista(24, 3);
    barra(['', '', '', '', '', '']);
  },
  key(c) {
    if (!this.edita(c) && c === 'EXIT') ponModo(this.vuelve);
  },
  GT() {},
};
// Velocidad: se llega con SPEED o con AC desde la animación (ahí también guarda en la memoria)
export const DYVEL: Modo = {
  nom: 'DYNA SPEED',
  draw() {
    const S = dySt(),
      an = this.vuelve === DYAN;
    txt(dyTit(DYVAR.y), 1, 0);
    dyIcono(S.vel, txt('Dynamic Range  / ', 1, 8), 9);
    txt(S.v, 1, 16);
    ['Start:' + fmt(S.ini), 'End  :' + fmt(S.fin), 'pitch:' + fmt(S.paso)].forEach((s, k) => txt(s, 7, 24 + k * 8));
    barra(['! ', '! ', '! ', '! ', an ? '!STO' : '', '']);
    if (!capa) DY_ICO.forEach((f, k) => dyIcono(k, 1 + k * 21 + ((20 - f[0].length) >> 1), 58));
  },
  key(c) {
    const an = this.vuelve === DYAN,
      k = 'F1F2F3F4'.indexOf(c) / 2;
    if (/^F[1-4]$/.test(c)) {
      dySt().vel = k;
      guardar();
      if (an) {
        if (DYAN.fin) {
          DYAN.fin = false;
          DYAN.vez = DYAN.k = 0;
        }
        ponModo(DYAN);
      }
      return;
    }
    if (c === 'F5' && an)
      return abrir('STORE DYNA MEM?', [
        ['Yes', () => intento(() => DYNA.sto())],
        ['No', () => {}],
      ]);
    if (c === 'EXE') ponModo(this.vuelve);
    if (c === 'EXIT') ponModo(DYVAR);
  },
  GT() {
    if (this.vuelve === DYAN) ponModo(DYAN);
  },
};
// Animación. Los cuadros se calculan de a tandas cortas y se rehacen solos si cambió algo que los afecta (V-Window, SET UP…)
export const DYAN = {
  nom: 'DYNA GRAPH',
  C: [],
  X: [],
  tm: 0,
  k: 0,
  vez: 0,
  fin: false,
  firma: null,
  estado() {
    const { v, ini, fin, paso, bg } = dySt();
    return JSON.stringify([D.Y, D.vw, D.vt, D.cfg, D.ang, D.vars, v, ini, fin, paso, bg]);
  },
  cuadro(v) {
    const S = dySt(),
      V = D.vars,
      s = LCD.slice(),
      p = S.bg && D.pict[S.bg];
    D.vars = { ...V, [S.v]: v };
    cls();
    try {
      if (p)
        [...p].forEach((h, i) => {
          const b = parseInt(h, 16);
          for (let z = 0; z < 4; z++) if ((b >> (3 - z)) & 1) px((i * 4 + z) % W, (i * 4 + z) >> 7);
        });
      ejes();
      try {
        const L = activas();
        L.forEach(dibujaFn);
        sombra(L);
      } catch (e) {
        if (e.message !== 'Ma ERROR') throw e;
      }
      return LCD.slice();
    } finally {
      LCD.set(s);
      D.vars = V;
    } // sin valor para este coeficiente: sólo los ejes
  },
  corta(e) {
    ponModo(DYVAR);
    intento(() => {
      throw e;
    });
  },
  marcha() {
    // un paso pendiente por vez; si la pantalla cambió, el paso se pierde y draw() lo vuelve a pedir
    if (this.tm) return;
    const listo = this.C.length === this.X.length;
    if (listo && (this.fin || !dySt().vel)) return;
    this.tm = setTimeout(
      () => {
        this.tm = 0;
        if (modo !== this) return;
        if (!listo) {
          const t = performance.now();
          try {
            while (this.C.length < this.X.length && performance.now() - t < 20)
              this.C.push(this.cuadro(this.X[this.C.length]));
          } catch (e) {
            this.corta(e);
          }
        } else if (encendida && !menu && !aviso && dySt().vel) this.sigue();
        redibujar();
      },
      listo ? DY_MS[dySt().vel] : 0,
    );
  },
  sigue() {
    if (this.k < this.X.length - 1) this.k++;
    else if (dySt().tipo === 'Stop' && dySt().vel && ++this.vez >= 10) this.fin = true;
    else this.k = 0;
  },
  draw() {
    const f = this.estado();
    if (f !== this.firma) {
      try {
        this.X = dyRango();
        nT();
        this.C = [];
        this.firma = f;
        this.k = Math.min(this.k, this.X.length - 1);
      } catch (e) {
        this.corta(e);
        return modo.draw();
      }
    }
    this.marcha();
    const n = this.X.length,
      m = this.C.length;
    if (m < n) {
      marco(8, 9, 112, 38);
      rect(120, 11, 2, 38, 1);
      rect(10, 47, 112, 2, 1);
      txt('One Moment Please', 13, 17);
      marco(18, 30, 92, 9);
      rect(19, 31, Math.round((90 * m) / n), 7, 1);
      rect(123, 1, 4, 4, 1);
      return;
    }
    ponG(this.C[this.k]);
    dyRotulo(DYVAR.y, this.X[this.k]);
  },
  key(c) {
    const n = this.X.length;
    if (c === 'EXIT') {
      ponModo(DYVAR);
      return;
    }
    if (c === 'AC') return this.GT();
    if (this.C.length < n) return;
    if (this.fin && c === 'EXE') {
      this.fin = false;
      this.vez = this.k = 0;
      return;
    }
    if (dySt().vel && !this.fin) return;
    if (c === 'EXE' || c === 'RIGHT' || c === 'DOWN') this.k = (this.k + 1) % n;
    if (c === 'LEFT' || c === 'UP') this.k = (this.k + n - 1) % n;
  },
  GT() {
    clearTimeout(this.tm);
    this.tm = 0;
    DYVEL.vuelve = this;
    ponModo(DYVEL);
  },
};
