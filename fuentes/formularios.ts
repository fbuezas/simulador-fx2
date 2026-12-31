// ---------- formulario de valores ----------
import { W } from './resolucion';
import { CAS } from './cas';
import { chico, invierte, rect, tablaC, txt } from './lcd';
import { barra } from './barra';
import { caja } from './cajas';
import { corto, fmt, guardar } from './datos';
import { Ed, pintaEd } from './editor';
import { evalNum, intento, modo, ponModo } from './interfaz';

export function formulario(tit, campos, listo, extra: any = {}) {
  // campos: [nombre, valor]
  const f = {
    nom: tit,
    i: 0,
    ed: null,
    vuelve: modo,
    ins(s) {
      (this.ed = this.ed || new Ed()).ins(s);
    },
    draw() {
      const cab = extra.cab || [tit],
        y0 = cab.length * 8,
        n = 7 - cab.length,
        an = extra.sep ? 0 : Math.max(...campos.map(c => c[0].length));
      cab.forEach((t, k) => txt(t.slice(0, 21), 1, k * 8));
      this.p = Math.max(this.i - n + 1, Math.min(this.p || 0, this.i));
      for (let k = 0; k < n && k + this.p < campos.length; k++) {
        const q = k + this.p,
          y = y0 + k * 8,
          r = campos[q][0].padEnd(an) + (extra.sep || ':'),
          x = txt(r, 1, y);
        if (q === this.i && this.ed) {
          pintaEd(this.ed, x, y, 1);
          continue;
        }
        txt((campos[q][2] || corto(campos[q][1], 13)).slice(0, 21 - r.length), x, y);
        if (q === this.i) invierte(y);
      }
      barra(extra.barra || ['', '', '', '', '', '!OK']);
    },
    fija() {
      if (!this.ed) return true;
      return intento(() => {
        const s = this.ed.s;
        campos[this.i][1] = evalNum(s);
        if (extra.exacto) campos[this.i][2] = s;
        this.ed = null;
        return true;
      });
    },
    key(c) {
      if (this.ed) {
        if (c === 'DEL') {
          this.ed.del();
          if (!this.ed.t.length) this.ed = null;
          return;
        }
        if (c === 'LEFT') return this.ed.mover(-1);
        if (c === 'RIGHT') return this.ed.mover(1);
        if (c === 'AC' || c === 'EXIT') {
          this.ed = null;
          return;
        }
      }
      if (['EXE', 'DOWN', 'UP'].includes(c)) {
        const h = !!this.ed;
        if (!this.fija()) return;
        if (extra.alFijar && h) extra.alFijar(campos, this.i);
        if (c === 'EXE' && !h && (extra.sale || this.i === campos.length - 1) && !extra.F6) return this.fin();
        this.i = c === 'UP' ? Math.max(0, this.i - 1) : Math.min(campos.length - 1, this.i + 1);
      } else if (c === 'F6' && !extra.F6) {
        if (this.fija()) this.fin();
      } else if (c === 'EXIT') {
        if (extra.sale) {
          if (this.fija()) this.fin();
        } else ponModo(this.vuelve);
      } else if (extra[c]) {
        if (c === 'F6' && !this.fija()) return;
        extra[c](campos, this.i, this);
        this.ed = null;
      }
    },
    fin() {
      ponModo(this.vuelve);
      intento(() =>
        listo(
          campos.map(x => x[1]),
          campos.map(x => x[2] || String(x[1])),
        ),
      );
      guardar();
    },
  };
  ponModo(f);
}
// Tabla que se llena celda por celda (EQUA y matrices). o: {nom, tit, cab, esq, M, T, sale, F: {F1: ...}, bar}
export function tablaEd(o) {
  const g = {
    f: 0,
    c: 0,
    ed: null,
    vuelve: modo,
    ...o,
    ins(s) {
      (this.ed = this.ed || new Ed()).ins(s);
    },
    draw() {
      const M = this.M;
      if (this.tit) txt(this.tit, 1, 0);
      if (this.esq) chico(this.esq, 1, 8);
      tablaC({
        nf: M.length,
        nc: M[0].length,
        f: this.f,
        c: this.c,
        cab: this.cab,
        dx: this.dx,
        hx: this.dx,
        val: (i, j) => corto(Array.isArray(M[i][j]) ? M[i][j][0] : M[i][j], 6).replace('ᴇ', 'E'),
        nom: i => String(i + 1),
      });
      if (this.ed) pintaEd(this.ed, 1, 48, 1, this.ed.lineas(20).cu[0]);
      else {
        const s = fmt(M[this.f][this.c]);
        txt(s, W - 1 - s.length * 6, 48);
      }
      barra(this.bar);
    },
    edita() {
      if (this.ed) return;
      this.ed = new Ed((this.T && this.T[this.f][this.c]) || fmt(this.M[this.f][this.c]));
      this.ed.c = 0;
    },
    key(k) {
      const e = this.ed,
        M = this.M,
        nf = M.length,
        nc = M[0].length;
      if (e) {
        if (k === 'DEL') {
          e.del();
          if (!e.t.length) this.ed = null;
        }
        if (k === 'LEFT') e.mover(-1);
        if (k === 'RIGHT') e.mover(1);
        if (k === 'EXIT' || k === 'AC') this.ed = null;
        if (k === 'EXE')
          intento(() => {
            const s = e.s;
            M[this.f][this.c] = evalNum(s);
            if (this.T) this.T[this.f][this.c] = s;
            this.ed = null;
            guardar();
            if (++this.c === nc) {
              this.c = 0;
              this.f = (this.f + 1) % nf;
            }
          });
        return;
      }
      if (this.F[k]) return void intento(() => this.F[k].call(this));
      if (k === 'EXIT') {
        ponModo(this.vuelve);
        if (this.sale) this.sale();
      }
      if (k === 'UP') this.f = (this.f + nf - 1) % nf;
      if (k === 'DOWN') this.f = (this.f + 1) % nf;
      if (k === 'LEFT') this.c = (this.c + nc - 1) % nc;
      if (k === 'RIGHT' || k === 'EXE') {
        if (++this.c === nc) {
          this.c = 0;
          if (k === 'EXE') this.f = (this.f + 1) % nf;
        }
      }
    },
  };
  return ponModo(g);
}
// Soluciones: una columna, con la marcada en grande. R: valores; nom(i): rótulo; h: encabezado
export function tablaSol(tit, R, nom, h?: any, vez = []) {
  const an = R.some(v => Array.isArray(v)) ? 56 : 24;
  ponModo({
    nom: 'SOLUCION',
    f: 0,
    vuelve: modo,
    draw() {
      txt(tit, 1, 0);
      tablaC({
        nf: R.length,
        nc: 1,
        f: this.f,
        c: 0,
        an,
        dx: 1,
        cab: () => h,
        nom,
        val: i => {
          const v = R[i];
          if (!Array.isArray(v)) return corto(v, 6).replace('ᴇ', 'E');
          const [a, b] = v.map(x => corto(Math.abs(x), 5).replace('ᴇ', 'E'));
          return (
            (v[0] ? (v[0] < 0 ? '-' : '') + a : '') +
            (v[1] < 0 ? '-' : v[0] ? '+' : '') +
            (Math.abs(v[1]) === 1 ? '' : b) +
            '\uE037'
          );
        },
      });
      if (vez[this.f] > 1) chico('×' + vez[this.f], 24 + an, 18 + 8 * Math.min(this.f, 3));
      const s = fmt(R[this.f]);
      txt(s, W - 1 - s.length * 6, 48);
      barra(['!REPT']);
    },
    key(c) {
      if (c === 'UP') this.f = (this.f + R.length - 1) % R.length;
      if (c === 'DOWN') this.f = (this.f + 1) % R.length;
      if (['F1', 'EXIT', 'EXE', 'AC'].includes(c)) ponModo(this.vuelve);
    },
  });
}
// visor de resultados con desplazamiento
function visor(tit, e) {
  const v = {
    nom: tit,
    x: 0,
    y: 0,
    apr: false,
    vuelve: modo,
    draw() {
      this.b = this.b || caja(this.apr ? CAS.CMD.approx(e) : e);
      this.b.d(2 - this.x, 10 - this.y);
      rect(0, 0, W, 9, 0);
      txt(tit, 1, 0);
      barra(['', '', '', '', this.apr ? 'EXACT' : 'DEC', '']);
    },
    key(c) {
      const mx = Math.max(0, this.b.w + 4 - W),
        my = Math.max(0, this.b.h - 44);
      if (c === 'RIGHT') this.x = Math.min(mx, this.x + 18);
      if (c === 'LEFT') this.x = Math.max(0, this.x - 18);
      if (c === 'DOWN') this.y = Math.min(my, this.y + 9);
      if (c === 'UP') this.y = Math.max(0, this.y - 9);
      if (c === 'F5' || c === 'FD') {
        this.apr = !this.apr;
        this.b = null;
        this.x = this.y = 0;
      }
      if (c === 'EXIT' || c === 'EXE' || c === 'AC') ponModo(this.vuelve);
    },
  };
  ponModo(v);
}

// ---------- gráficos y tablas ----------
