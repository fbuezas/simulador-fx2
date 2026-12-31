import { ROT } from './rotulos';
import { tecla } from './acciones';
import { W } from './resolucion';
import { chico, px, rect } from './lcd';
import { zona } from './pantalla';
import { capa, menu } from './interfaz';

export let barra = function (L) {
  if (capa)
    L = capa.pags[capa.p]
      .map(x => (x ? (Array.isArray(x[1]) ? '' : '!') + x[0] : ''))
      .concat(Array(6).fill(''))
      .slice(0, capa.pags.length > 1 ? 5 : 6)
      .concat(capa.pags.length > 1 ? '!▷' : '');
  rect(0, 56, W, 8, 0);
  L.forEach((s, i) => {
    if (!s) return;
    const dir = s[0] === '!';
    if (dir) s = s.slice(1);
    const x = i * 21,
      abierta = menu && menu.sube && menu.f === i;
    zona(x, 56, 21, 8, () => tecla('F' + (i + 1)));
    if (!dir) rect(x, 56, 20, 1, 1);
    rect(x, 57, 21, 1, 1);
    if (i) rect(x - 1, 57, 1, 7, 1);
    rect(x + 20, 57, 1, 7, 1);
    if (abierta) rect(x, 56, 20, 8, 1);
    const m = abierta ? 0 : 1;
    if (ROT[s])
      ROT[s].forEach((v, j) => {
        for (let b = 0; b < 20; b++) if ((v >> (19 - b)) & 1) px(x + b, 59 + j, m);
      });
    else chico(s, x + Math.max(1, (20 - s.length * 4 + 1) >> 1), 59, m);
  });
};

// El dibujo moderno (color.ts) reemplaza estas funciones por las suyas. Devuelve las que había
export const cambiaBarra = d => {
  const antes = { barra };
  ({ barra = barra } = d);
  return antes;
};
