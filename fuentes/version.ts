// Hay dos formas de dibujar: la clásica (FX 2.0, 128 × 64 puntos) y la moderna (FX 3.0, en color y 1024 × 512).
// Se cambia tocando la versión, arriba de la pantalla (dibujo.ts), y la calculadora sigue donde estaba.

/** Con cuál arranca la primera vez, 2 o 3 (vite.config.ts). También separa los datos de casio-fx2.html y casio-fx3.html. */
export const FXV: 2 | 3 = __FXV__;
export let moderna = FXV === 3;
export const ponModerna = (v: boolean) => (moderna = v);
export const version = () => (moderna ? 3 : 2);
