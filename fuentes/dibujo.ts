// Pasa del dibujo clásico al moderno, y al revés, sin moverse de donde está
import { Teclado } from './teclado';
import { instala } from './color';
import { moderna, ponModerna } from './version';
import { modo } from './interfaz';
import { redibujar } from './acciones';
import { MODOS, rehace } from './sesion';
import { DYAN } from './dyna';
import { RCGRAF } from './recur';

// Los gráficos ya hechos y las fórmulas de los resultados se arman de nuevo con el dibujo que se puso
function repinta() {
  for (let m = modo, k = 0; m && k < 30; m = m.vuelve, k++) {
    if (m === DYAN) m.firma = null;
    else if (m.buf && m.pinta) {
      // Si tenía algo dibujado encima (SKTCH) se perdería: entonces queda como estaba, con los puntos agrandados
      if (m.job || (m === RCGRAF && m.g === 'web')) continue;
      const antes = Uint8Array.from(m.buf);
      m.pinta();
      if (antes.some((v, i) => v !== m.buf[i])) {
        m.buf.set(antes);
        m.buf.hi = null;
      }
    } else if (m.res || m.P) rehace(Object.keys(MODOS).find(n => MODOS[n] === m));
  }
}
export function ponDibujo(v: boolean) {
  ponModerna(v);
  instala(v);
  Teclado.version(v ? 3 : 2);
}
export function cambiarDibujo() {
  ponDibujo(!moderna);
  try {
    repinta();
  } catch (e) {
    console.error(e);
  }
  redibujar();
}
