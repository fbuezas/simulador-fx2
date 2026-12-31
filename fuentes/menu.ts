import { ir } from './acciones';
import { px, txt } from './lcd';
import { zona } from './pantalla';
import { LETRA, ponAviso } from './interfaz';
import { ICONOS, TIT_MENU } from './iconos';

export const APPS = []; // las llena modos.ts
export let mapa = (s, w, x, y) => {
  const c = Math.ceil(w / 4);
  for (let k = 0; k < s.length; k++)
    for (let b = 0, v = parseInt(s[k], 16); b < 4; b++)
      if ((v >> (3 - b)) & 1) px(x + (k % c) * 4 + b - (c * 4 - w), y + Math.floor(k / c));
};
export const MENU = {
  nom: 'MENU',
  i: 0,
  f: 0,
  draw() {
    // tres filas a la vista, como la calculadora; f es la primera
    const r = this.i >> 2,
      tot = Math.ceil(APPS.length / 4);
    this.f = Math.min(r, Math.max(this.f, r - 2));
    mapa(TIT_MENU, 128, 0, 0);
    APPS.forEach((_, k) => {
      const f = (k >> 2) - this.f;
      if (f < 0 || f > 2) return;
      const x = (k % 4) * 30,
        y = 7 + f * 19;
      zona(x, y, 30, 19, () => this.entra(k));
      mapa(ICONOS[k], 29, x + 1, y + 1);
      if (k === this.i) for (let a = 0; a < 30; a++) for (let b = 0; b < 19; b++) px(x + a, y + b, -1);
    });
    if (this.f + 3 < tot) txt('↓', 121, 56);
    if (this.f) txt('↑', 121, 8);
  },
  entra(i) {
    this.i = i;
    let m = APPS[i][1];
    if (!m) {
      ponAviso('No incluido');
      return;
    }
    if (typeof m === 'function') m = m();
    ir(m);
  },
  ins(s) {
    let k = /^[1-9]$/.test(s) ? +s - 1 : 'ABCDEF'.includes(s) ? 9 + 'ABCDEF'.indexOf(s) : LETRA.slice(0, 6).indexOf(s);
    if (k >= 0 && !/^[1-9A-F]$/.test(s)) k += 9;
    if (k >= 0) this.entra(k);
  },
  key(c) {
    const n = APPS.length,
      i = this.i;
    if (c === 'LEFT') this.i = (i + n - 1) % n;
    if (c === 'RIGHT') this.i = (i + 1) % n;
    if (c === 'UP') this.i = i > 3 ? i - 4 : i;
    if (c === 'DOWN') this.i = Math.min(n - 1, i + 4);
    if (c === 'EXE') this.entra(i);
  },
};

// El dibujo moderno (color.ts) reemplaza estas funciones por las suyas. Devuelve las que había
export const cambiaMenu = d => {
  const antes = { mapa };
  ({ mapa = mapa } = d);
  return antes;
};
