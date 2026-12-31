import './modos';
import { FXV } from './version';
import { Teclado } from './teclado';
import { LCD, encendida, lienzo, paraCopiar, ponCtx, ponLienzo } from './lcd';
import { D, escritorio } from './datos';
import { conectarPantalla, deAfuera, porCopiar } from './pantalla';
import { aviso, menu, modo, ponModo, preg } from './interfaz';
import { E, MODOS, estado, olvidarPantalla } from './sesion';
import { RUN } from './run';
import { PRGM } from './prgm';
import { MENU } from './menu';
import { pegar, redibujar, tecla, texto, textoCopia, turno } from './entrada';
import { CAS } from './cas';
import { parpadeo, ponParpadeo } from './editor';
import { TUTOR } from './algebra';
import { alSalir } from './salida';

ponLienzo(
  Teclado.montar(document.getElementById('calc'), {
    onKey: id => turno(() => tecla(id), id === 'EXE'),
    onText: s =>
      turno(() => {
        ponParpadeo(true);
        if (encendida) texto(s);
        redibujar();
      }),
  }),
);
ponCtx(lienzo.getContext('2d'));
conectarPantalla();
document.addEventListener('paste', e => {
  const s = e.clipboardData.getData('text');
  if (s && encendida && !menu && !aviso) {
    pegar(deAfuera(s));
    redibujar();
  }
});
document.addEventListener('copy', e => {
  const s = porCopiar === null ? textoCopia() : porCopiar;
  if (s) {
    e.clipboardData.setData('text/plain', s);
    e.preventDefault();
  }
});
// En el celular beforeunload casi nunca llega: se guarda también al pasar a segundo plano
// Como aplicación (APK o ventana propia en la compu) OFF además la cierra, y la ventana toma el tamaño justo de la calculadora
// (en la aplicación de escritorio, el tamaño lo pone fuentes/escritorio/src-tauri/src/main.rs)

['beforeunload', 'pagehide'].forEach(n => window.addEventListener(n, alSalir));
// La ventana de escritorio se cierra sin avisarle a la página: se guarda después de cada tecla
if (escritorio) ['keyup', 'pointerup'].forEach(n => window.addEventListener(n, () => setTimeout(alSalir)));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) alSalir();
});
setInterval(() => {
  if (modo === PRGM && PRGM.gen && !PRGM.inp && !PRGM.pausa) return;
  ponParpadeo(!parpadeo);
  redibujar();
}, 500);
// Lo que se guarda de cada modo al cerrar; lo demás de cada uno se arma de nuevo al abrir
estado(MENU, 'MENU', ['i', 'f']);
estado(RUN, 'RUN·MAT', ['it', 'ed', 'nav', 'sy', 'sx', 'frac']);
estado(PRGM, 'PROGRAM', ['v', 'i', 'n', 'ed', 'top', 'pg']);
// Sigue donde quedó. Un programa que corría no se puede retomar: vuelve a la lista
const abrirDonde = () => {
  ponModo(MODOS[E.modo] || MENU);
  if (PRGM.v === 'run') PRGM.v = 'lista';
  redibujar();
};
try {
  abrirDonde();
} catch (e) {
  console.error(e);
  olvidarPantalla();
  ponModo(MENU);
  redibujar();
}
window.fxAtras = () => {
  if (!encendida || (modo === MENU && !menu && !preg && !aviso)) return true;
  tecla('EXIT');
  return false;
};
window.FX = {
  v: 'fx' + FXV,
  lcd: LCD,
  fina: () => paraCopiar(),
  tecla,
  texto,
  D: () => D,
  estado: () => ({
    modo: modo.nom,
    aviso,
    menu: menu && menu.items.map(i => i[0]),
    tutor: TUTOR.sol && { ...TUTOR.sol, e: TUTOR.sol.e && CAS.str(TUTOR.sol.e) },
    pasos: TUTOR.P && TUTOR.P.map(p => [p.s, CAS.str(p.e)]),
  }),
};
