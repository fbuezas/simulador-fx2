// ---------- programas ----------
import type { Modo } from './tipos';
import { moderna } from './version';
import { enlOrden, enlSuelta, hayEnlace, hostModos, ir, redibujar, stCuadro, trazosProg } from './acciones';
import { W } from './resolucion';
import { CAS } from './cas';
import { BASIC } from './basic';
import { FICHA } from './fichas';
import {
  LCD,
  celda,
  chico,
  cls,
  colorProg,
  enImagen,
  fila,
  invierte,
  linea,
  nuevaLCD,
  ponG,
  px,
  rect,
  txt,
} from './lcd';
import { barra } from './barra';
import { D, K, conEng, enEng, fmt, guardar } from './datos';
import { Ed, parpadeo, pintaEd } from './editor';
import { abrirF, pedirN, pedirT, ponAviso, ponModo } from './interfaz';
import { L_PRG, oOPTN, oPRGM, oVARSP } from './listas';
import { M_GRAF, RUN } from './run';
import { curva, ejes, lim, pxX, pxY } from './graficos';
import { MENU } from './menu';

export const COD = {
  F1: 79,
  F2: 69,
  F3: 59,
  F4: 49,
  F5: 39,
  F6: 29,
  SHIFT: 78,
  CTRL: 68,
  OPTN: 58,
  MENU: 48,
  LEFT: 38,
  UP: 28,
  ALPHA: 77,
  VARS: 67,
  POW: 57,
  EXIT: 47,
  DOWN: 37,
  RIGHT: 27,
  XTT: 76,
  LOG: 66,
  LN: 56,
  SIN: 46,
  COS: 36,
  TAN: 26,
  FRAC: 75,
  SQ: 65,
  LPAR: 55,
  RPAR: 45,
  COMMA: 35,
  STO: 25,
  N7: 74,
  N8: 64,
  N9: 54,
  DEL: 44,
  N4: 73,
  N5: 63,
  N6: 53,
  MUL: 43,
  DIV: 33,
  N1: 72,
  N2: 62,
  N3: 52,
  ADD: 42,
  SUB: 32,
  N0: 71,
  DOT: 61,
  EXP: 51,
  NEG: 41,
  EXE: 31,
};
export const PRGM: Modo = {
  nom: 'PROGRAM',
  v: 'lista',
  i: 0,
  get L() {
    return FICHA.nombres(D.prog);
  },
  ins(s) {
    if (this.v === 'ed') this.ed.ins(s);
    else if (this.v === 'run' && this.inp) this.inp.ins(s);
  },
  draw() {
    if (this.v === 'lista') {
      txt('Lista de programa', 1, 0);
      const L = this.L;
      this.i = Math.max(0, Math.min(this.i, L.length - 1));
      const p = Math.max(0, Math.min(this.i - 3, L.length - 6));
      for (let k = 0; k < 6 && k + p < L.length; k++) {
        const y = 8 + k * 8,
          q = L[k + p];
        txt(
          ' ' +
            q.slice(0, 8).padEnd(10) +
            ((D.clave || {})[q] ? '* :' : '  :') +
            String(FICHA.ocupa(D.prog[q])).padStart(6),
          1,
          y,
        );
        if ((!k && p) || (k === 5 && k + p < L.length - 1)) txt(k ? '↓' : '↑', 121, y);
        if (k + p === this.i) invierte(y);
      }
      if (!L.length) txt('No Programs', 31, 24);
      barra(this.pg ? ['!SRC', '!REN', '', '', '', '!▷'] : ['!EXE', '!EDIT', '!NEW', '!DEL', '!DEL·A', '!▷']);
    } else if (this.v === 'ed') {
      txt('======' + this.n.padEnd(8) + '======', 1, 0);
      const cu = this.ed.lineas().cu[0];
      this.top = Math.max(cu - 5, Math.min(this.top || 0, cu));
      pintaEd(this.ed, 1, 8, 6, this.top);
      barra(this.pg ? ['GRPH', 'DYNA', 'RECR', '', '', '!▷'] : ['JUMP', '!SRC', 'MAT', 'STAT', 'LIST', '!▷']);
    } else {
      if (this.graf.draw) {
        this.graf.draw();
        rect(0, 56, W, 8, 0);
      } else if (this.graf) ponG(this.gb);
      else {
        this.T.forEach((l, j) => fila(l, j * 8));
      }
      if (this.inp) {
        const n = this.inp.lineas().L.length,
          y = Math.min(this.cy * 8, 64 - n * 8);
        rect(0, y, W, n * 8, 0);
        pintaEd(this.inp, 1, y, n);
      }
      if (this.pausa) {
        if (parpadeo) txt('◢', 122, 56, 1);
      }
    }
  },
  // Las teclas de contestar un ? o un ◢ no le quedan a Getkey
  key(c, id) {
    // en 'run', las flechas recorren la tabla o los resultados que estén a la vista
    if (this.v === 'run') {
      if (c === 'AC') {
        this.fin('Break');
        return;
      }
      if (this.graf.key && !this.inp && /^(UP|DOWN|LEFT|RIGHT)$/.test(c)) return this.graf.key(c);
      if (this.inp) {
        const e = this.inp;
        if (c === 'EXE') {
          const s = e.s;
          this.inp = null;
          this.gk = 0;
          this.wr(s);
          this.sig(s);
        } else if (c === 'DEL') e.del();
        else if (c === 'LEFT') e.mover(-1);
        else if (c === 'RIGHT') e.mover(1);
      } else if (this.pausa && c === 'EXE') {
        this.pausa = false;
        this.gk = 0;
        this.sig();
      } else if (this.acabo) {
        if (this.src) {
          this.v = 'lista';
          this.graf = false;
          ponModo(this.src);
          this.src = null;
        } else if (c === 'EXE') this.correr(this.n);
        else if (c === 'EXIT') {
          this.v = 'lista';
          this.graf = false;
        }
      }
      return;
    }
    if (this.v === 'ed') {
      const e = this.ed,
        m = {
          DEL: () => e.del(),
          LEFT: () => e.mover(-1),
          RIGHT: () => e.mover(1),
          UP: () => e.vert(-1),
          DOWN: () => e.vert(1),
          EXE: () => e.ins('\n'),
          INS: () => (e.pisar = !e.pisar),
          EXIT: () => {
            this.salvar();
            this.v = 'lista';
          },
          F1: () =>
            abrirF(0, [
              [
                'TOP',
                () => {
                  e.c = 0;
                },
              ],
              [
                'BOTTOM',
                () => {
                  e.c = e.t.length;
                },
              ],
            ]),
          F2: () =>
            pedirT('Search For Text', s => {
              const T = e.t,
                k = [...T.keys()].map(i => (i + e.c + 1) % T.length).find(i => T.slice(i).join('').startsWith(s));
              if (k === undefined) throw CAS.MA('Not Found');
              e.c = k;
            }),
          F3: () => abrirF(2, ['Swap ', '*Row ', '*Row+ ', 'Row+ ']),
          F4: () => abrirF(3, L_PRG().STAT),
          F5: () => abrirF(4, ['SortA(', 'SortD(']),
          F6: () => {
            this.pg = 1;
          },
          OPTN: () => oOPTN([M_GRAF]),
          VARS: oVARSP,
          PRGM: oPRGM,
        };
      if (this.pg)
        Object.assign(m, {
          F1: () => abrirF(0, L_PRG().GRPH),
          F2: () => abrirF(1, L_PRG().DYNA),
          F3: () => abrirF(2, L_PRG().RECR),
          F4: null,
          F5: null,
          F6: () => {
            this.pg = 0;
          },
        });
      if (m[c]) m[c]();
      return;
    }
    const n = this.L[this.i],
      m = {
        UP: () => (this.i = (this.i + this.L.length - 1) % (this.L.length || 1)),
        DOWN: () => (this.i = (this.i + 1) % (this.L.length || 1)),
        F1: () => n && this.correr(n),
        EXE: () => n && this.correr(n),
        F2: () => n && this.pideClave(n),
        F6: () => {
          this.pg = !this.pg;
        },
        F5: () =>
          this.L.length &&
          stCuadro(['Delete All', 'Programs?', '  Yes:[EXE]', '  No :[ESC]'], false, () => {
            D.prog = {};
            D.clave = {};
            guardar();
            ponModo(this);
          }),
        F3: () =>
          pedirN(
            'Program Name',
            (s, k) => {
              if (!(s in D.prog)) {
                D.prog[s] = '';
                if (k) (D.clave = D.clave || {})[s] = k;
              }
              this.pideClave(s);
            },
            '',
            true,
          ),
        F4: () =>
          n &&
          stCuadro(['Delete Program?', '', '  Yes:[EXE]', '  No :[ESC]'], false, () => {
            delete D.prog[n];
            if (D.clave) delete D.clave[n];
            guardar();
            ponModo(this);
          }),
        EXIT: () => ir(MENU),
      };
    if (this.pg && c === 'F1') {
      pedirN('Search For Program', s => {
        const k = this.L.findIndex(q => q.startsWith(s));
        if (k < 0) throw CAS.MA('Not Found');
        this.i = k;
      });
      return;
    }
    if (this.pg && c === 'F2') {
      if (!n) return;
      pedirN(
        'Rename',
        s => {
          if (s in D.prog && s !== n) throw CAS.MA('Already Exists');
          const t = D.prog[n],
            q = (D.clave || {})[n];
          delete D.prog[n];
          D.prog[s] = t;
          if (q) {
            delete D.clave[n];
            D.clave[s] = q;
          }
          guardar();
        },
        n,
      );
      return;
    }
    if (this.pg && /F[345]/.test(c)) return;
    if (m[c]) m[c]();
  },
  pideClave(n) {
    const q = (D.clave || {})[n];
    if (!q) return this.editar(n);
    pedirN(
      'Program Name',
      s => {
        if (s !== q) throw CAS.MA('Mismatch');
        this.editar(n);
      },
      '',
      false,
      n,
    );
  },
  editar(n, pos) {
    this.n = n;
    this.ed = new Ed(D.prog[n]);
    this.ed.c = 0;
    if (pos > 1) {
      let l = 1;
      const k = this.ed.t.findIndex(t => t === '\n' && ++l === pos);
      if (k >= 0) this.ed.c = k + 1;
    }
    this.top = this.pg = 0;
    this.v = 'ed';
  },
  salvar() {
    if (this.v === 'ed') {
      D.prog[this.n] = this.ed.s;
      guardar();
    }
  },
  sube() {
    while (this.cy >= 8) {
      this.T.shift();
      this.T.push(Array(21).fill(' '));
      this.cy--;
    }
  },
  wr(s, der) {
    this.graf = false;
    s = String(s);
    const L = s.match(/[^\n]{1,21}/g) || [''];
    for (let l of L) {
      this.sube();
      if (der) l = l.padStart(21);
      this.T[this.cy] = [...l.padEnd(21)].map(celda);
      this.cy++;
    }
    this.sube();
  },
  host() {
    const P = this,
      g =
        f =>
        (...a) => {
          enImagen(P.gb, () => f(...a));
          P.graf = true;
        },
      seg = (x1, y1, x2, y2) => linea(lim(pxX(x1)), lim(pxY(y1)), lim(pxX(x2)), lim(pxY(y2)));
    return {
      ...hostModos(P, g),
      enlace: hayEnlace(),
      color: c => colorProg(c),
      get complejo() {
        return !!(D.cfg && D.cfg.cplx && D.cfg.cplx !== 'Real');
      },
      vars: D.vars,
      get ans() {
        return D.ans;
      },
      set ans(v) {
        D.ans = v;
      },
      get angulo() {
        return K();
      },
      set angulo(v) {
        D.ang = v === 1 ? 'Rad' : v > 0.0165 ? 'Deg' : 'Gra';
      },
      listas: D.listas,
      matrices: D.matrices,
      print: s => P.wr(s),
      printDer: s => P.wr(s, true),
      locate(c, f, s) {
        P.graf = false;
        [...String(s)].forEach((ch, i) => {
          if (f >= 1 && f <= 8 && c + i >= 1 && c + i <= 21) P.T[f - 1][c + i - 1] = celda(ch);
        });
      },
      cls() {
        P.graf = false;
        P.T = Array.from({ length: 8 }, () => Array(21).fill(' '));
        P.cy = 0;
      },
      getkey() {
        const k = P.gk;
        P.gk = 0;
        return k || 0;
      },
      programa: n => D.prog[n] ?? null,
      ventana: D.vw,
      formato: v => fmt(v),
      formatoModo(m, n) {
        D.disp =
          m === 'Eng'
            ? enEng()
              ? D.disp.replace('/E', '')
              : D.disp + '/E'
            : conEng(m === 'Norm' ? 'Norm' + (n === 1 ? 1 : 2) : m + (n ?? 4));
      },
      grafico: {
        ...trazosProg(P, g),
        cls: g(() => {
          cls();
          ejes();
        }),
        punto: g((x, y, m) => {
          const i = Math.round(pxX(x)),
            j = Math.round(pxY(y));
          if (i < 127 && j < 63) px(i, j, m);
        }),
        pixel: g((f, c, m) => {
          if (f >= 1 && f <= 63 && c >= 1 && c <= 127) px(c - 1, f - 1, m);
        }),
        linea: g(seg),
        circulo: g((x, y, r) => {
          let a = x + r,
            b = y;
          for (let k = 1; k <= 72; k++) {
            const t = (k * Math.PI) / 36,
              c = x + r * Math.cos(t),
              d = y + r * Math.sin(t);
            seg(a, b, c, d);
            a = c;
            b = d;
          }
        }),
        funcion: g(f =>
          curva(x => {
            try {
              return f(x);
            } catch (e) {
              return NaN;
            }
          }),
        ),
        texto: g((f, c, s) => {
          s = String(s);
          for (let y = f - 1; y < Math.min(63, f + 5); y++)
            for (let x = c - 1; x < Math.min(127, c - 1 + 4 * s.length); x++) px(x, y, 0);
          chico(s, c - 1, f - 1);
        }),
        vertical: g(x => seg(x, D.vw.ymin, x, D.vw.ymax)),
        horizontal: g(y => seg(D.vw.xmin, y, D.vw.xmax, y)),
        mostrar() {
          P.graf = P.nuevo = true;
        },
      },
    };
  },
  correr(n, fuente) {
    this.fuente = fuente;
    this.src = fuente ? RUN : null;
    if (fuente) ponModo(this);
    this.n = n;
    this.v = 'run';
    this.T = Array.from({ length: 8 }, () => Array(21).fill(' '));
    this.cy = 0;
    colorProg();
    this.gb = nuevaLCD();
    this.graf = this.pausa = this.acabo = false;
    this.inp = null;
    this.gk = this.tn = 0;
    this.nuevo = this.quieto = false;
    this.t0 = performance.now();
    const s = LCD.slice();
    cls();
    ejes();
    this.gb.set(LCD);
    LCD.set(s);
    try {
      this.gen = BASIC.ejecutar(BASIC.compilar(fuente || D.prog[n]), this.host());
    } catch (e) {
      return this.err(e);
    }
    this.sig();
  },
  err(e) {
    if (!e.casio) console.error(e);
    this.gen = null;
    enlSuelta(this);
    this.inp = null;
    this.pausa = false;
    const l = e.linea,
      n = e.programa && D.prog[e.programa] !== undefined ? e.programa : this.n;
    ponAviso((e.casio ? e.message : 'Error interno') + (l ? ' L' + l : ''));
    if (this.src && n === 'RUN') {
      this.v = 'lista';
      ponModo(this.src);
      this.src = null;
      return;
    }
    this.src = null;
    this.editar(n, l || 1);
  },
  // Corre a toda velocidad, sin esperas por Getkey; cada 25 ms suelta el control para dibujar y leer el teclado.
  // Con un dibujo recién terminado lo suelta en el Getkey, así se ve entero y no a medio hacer; en HD, que tarda más, lo espera hasta un cuarto de segundo.
  // tn es cuándo empezó el dibujo que se está esperando (0 si no hay): los 10 ms se cuentan desde ahí, o un dibujo que termina
  // apenas empezado el turno se perdería
  sig(v, falla) {
    const g = this.gen;
    if (!g) return;
    clearTimeout(this.tm);
    let r;
    const t0 = performance.now();
    try {
      do {
        r = falla ? g.throw(falla) : g.next(v);
        v = falla = undefined;
      } while (
        !r.done &&
        (r.value.t === 'tick' || r.value.t === 'espera') &&
        (r.value.t === 'espera' && this.nuevo ? performance.now() - (this.tn || t0) < 10 : performance.now() - t0 < 25)
      );
      if (
        moderna &&
        this.nuevo &&
        !r.done &&
        r.value.t === 'tick' &&
        performance.now() - (this.tn = this.tn || t0) < 250
      ) {
        this.tm = setTimeout(() => this.sig(), 0);
        return;
      }
      this.nuevo = false;
      this.tn = 0;
    } catch (e) {
      this.err(e);
      redibujar();
      return;
    }
    if (r.done) {
      const u = r.value && r.value.ultimo;
      if (u !== null && u !== undefined && !this.graf) this.wr(fmt(u), true);
      else if (!this.graf) this.wr('Done', true);
      this.gen = null;
      enlSuelta(this);
      this.acabo = true;
      guardar();
    } else {
      const e = r.value;
      if (e.t === 'input') {
        this.graf = false;
        if (e.error) ponAviso(e.error);
        this.wr((e.texto || '') + '?');
        this.inp = new Ed();
      } else if (e.t === 'pausa') this.pausa = true;
      else if (e.t === 'enlace')
        enlOrden(this, g, e).then(
          x => {
            if (this.gen === g) this.sig(x);
          },
          x => {
            if (this.gen === g) this.sig(undefined, x);
          },
        );
      else {
        this.quieto = e.t === 'demora' && e.ms > 0;
        this.tm = setTimeout(() => this.sig(), e.t === 'demora' ? e.ms : 0);
      }
    }
    redibujar();
  },
  fin(m) {
    clearTimeout(this.tm);
    enlSuelta(this);
    if (this.src && !this.gen) {
      this.v = 'lista';
      this.graf = false;
      ponModo(this.src);
      this.src = null;
      return;
    }
    if (this.gen) {
      this.gen = null;
      this.inp = null;
      this.pausa = false;
      this.graf = false;
      this.wr(m);
      this.acabo = true;
    } else {
      this.v = 'lista';
      this.graf = false;
    }
  },
};

// ---------- configuración y menú principal ----------
