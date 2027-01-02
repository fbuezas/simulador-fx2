// ---------- consola (RUN y CAS) ----------
import { W } from './resolucion';
import { chico, txt } from './lcd';
import { Ed, pintaEd } from './editor';
import { zona, zonas } from './pantalla';

// ▲ y ▼ por los cálculos anteriores (L) de RUN·MAT, CAS y ALGEBRA. Abajo de todo está lo que se estaba escribiendo
export function recorre(m, L, d) {
  const fin = L.length,
    va = Math.max(0, Math.min(fin, m.nav + d));
  if (m.nav >= fin) {
    if (va === fin) return; // no hay a dónde ir: queda lo escrito
    m.parcial = m.ed.s;
  }
  m.nav = va;
  m.ed.set(va < fin ? L[va].s : m.parcial);
}
export class Consola {
  draw: any;
  key: any;
  eng: any;
  decimal: any;
  gms: any;
  frac: any;
  dms: any;
  calc: any;
  max: any;
  hist: any;
  sx: any;
  sy: any;
  ed: any;
  it: any;
  nav: any;
  parcial: string; // lo que estaba a medio escribir cuando ▲ trajo un cálculo anterior: ▼ lo devuelve
  constructor() {
    this.nav = null;
    this.parcial = '';
    this.it = [];
    this.ed = new Ed();
    this.sy = 0;
    this.sx = 0;
    this.hist = -1;
  }
  ins(s) {
    if (!this.ed.t.length && /^[+×÷^²³!→]|^⁻¹|^n[CP]r/.test(s) && this.it.length) this.ed.ins('Ans');
    this.ed.ins(s);
    this.sy = this.sx = 0;
  }
  dibujar(alto = 56) {
    const L = this.ed.lineas().L,
      u = this.it.length - 1,
      alt = c => (c ? (c.h <= 7 ? 8 : c.h + 3) : 0);
    let n = L.length;
    const tot = this.it.reduce((s, i) => s + i.nl * 8 + alt(i.caja), 0);
    if (u >= 0 && !this.ed.t.length && tot + 8 > alto) n = 0;
    let y = tot + n * 8 < alto ? tot : alto - n * 8 + this.sy;
    this.max = Math.max(0, tot + n * 8 - alto);
    if (n) pintaEd(this.ed, 1, y, n);
    for (let k = u; k >= 0 && y > 0; k--) {
      const i = this.it[k];
      if (i.caja) {
        y -= alt(i.caja);
        i.caja.d(i.caja.w > W ? 1 - (k === u ? this.sx : 0) : W - 1 - i.caja.w, y + (i.caja.h > 7));
      }
      y -= i.nl * 8;
      new Ed(i.s).lineas().L.forEach((l, q) => txt(l, 1, y + q * 8));
      const y0 = y;
      zona(0, y0, W, i.nl * 8, (px, py) => {
        const e = this.ed;
        if (e.t.length) return;
        e.set(i.s);
        e.c = e.cerca(Math.floor((py - y0) / 8), Math.round(px / 6));
        this.sy = this.sx = 0;
      });
      zonas[zonas.length - 1].item = i;
    }
    if (this.sx || (u >= 0 && this.it[u].caja && this.it[u].caja.w > W && !this.ed.t.length)) {
      const y1 = alto - 4;
      chico(this.sx + W < this.it[u].caja.w + 2 ? '>' : ' ', 125, y1);
    }
  }
  tecla(c) {
    const e = this.ed,
      u = this.it[this.it.length - 1],
      ancho = u && u.caja && u.caja.w > W && !e.t.length;
    if (this.nav !== null && (c === 'UP' || c === 'DOWN')) {
      recorre(this, this.it, c === 'UP' ? -1 : 1);
      return true;
    }
    if (c === 'LEFT') {
      if (ancho && this.sx > 0) this.sx = Math.max(0, this.sx - 24);
      else if (!e.t.length && u) {
        e.set(u.s);
      } else e.c === 0 ? (e.c = e.t.length) : e.mover(-1);
    } else if (c === 'RIGHT') {
      if (ancho) this.sx = Math.min(u.caja.w - W + 2, this.sx + 24);
      else if (!e.t.length && u) {
        e.set(u.s);
        e.c = 0;
      } else e.c === e.t.length ? (e.c = 0) : e.mover(1);
    } else if (c === 'UP') this.sy = Math.min(this.max || 0, this.sy + 8);
    else if (c === 'DOWN') this.sy = Math.max(0, this.sy - 8);
    else if (c === 'DEL') e.del();
    else if (c === 'INS') e.pisar = !e.pisar;
    else if (c === 'AC') {
      e.set('');
      this.sy = this.sx = 0;
      this.nav = this.it.length;
    } else if (c === 'EXE') {
      this.sy = this.sx = 0;
      if (e.t.length) this.calc(e.s);
    } else return false;
    return true;
  }
  // ▲ y ▼ traen los cálculos anteriores después de AC, que también es la tecla que prende: recién prendida ya los traen
  alPrender() {
    if (this.nav === null && !this.ed.t.length) this.nav = this.it.length;
  }
  pone(s, caja) {
    this.it.push({ s, caja, nl: new Ed(s).lineas().L.length });
    if (this.it.length > 40) this.it.shift();
    this.ed.set('');
    this.nav = null;
  }
}

// ---------- estado de la pantalla ----------
// Lo que se ve en la pantalla vive en E, aparte de D (la memoria), en datos que se guardan tal cual: así al abrir
// la calculadora sigue donde quedó, como la real. Cada modo declara sus campos con estado(m, nombre, campos): el
// código del modo sigue usando this.i, pero el dato está en E.m[nombre].i, en un solo lugar.
