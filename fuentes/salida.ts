import { encendida } from './lcd';
import { escritorio, guardar } from './datos';
import { guardarPantalla } from './sesion';
import { PRGM } from './prgm';

const esApp = () => matchMedia('(display-mode: standalone)').matches;
export function apagar() {
  setTimeout(() => {
    if (encendida) return;
    alSalir();
    if (window.Android) Android.cerrar();
    else if (escritorio) escritorio('cerrar');
    else if (esApp()) window.close();
  }, 300);
}
function ajustarVentana() {
  if (window.Android || escritorio || !esApp() || matchMedia('(pointer: coarse)').matches) return;
  const dx = Math.max(0, outerWidth - innerWidth),
    dy = Math.max(0, outerHeight - innerHeight),
    h = Math.min(860, screen.availHeight - dy);
  resizeTo(Math.round(Math.max(320, Math.min(440, h * 0.6))) + dx, h + dy);
}
[60, 500].forEach(t => setTimeout(ajustarVentana, t));
export const alSalir = () => {
  PRGM.salvar();
  guardar();
  guardarPantalla();
};
