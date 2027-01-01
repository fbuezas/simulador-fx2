import './modos';
import './retoma';
import { moderna } from './version';
import { cambiarDibujo, ponDibujo } from './dibujo';
import { Teclado } from './teclado';
import { LCD, encendida, lienzo, paraCopiar, ponCtx, ponLienzo } from './lcd';
import { D, escritorio } from './datos';
import { conectarPantalla, deAfuera, porCopiar } from './pantalla';
import { aviso, menu, modo, ponModo, preg } from './interfaz';
import { E, abrirDonde, olvidarPantalla } from './sesion';
import { PRGM } from './prgm';
import { MENU } from './menu';
import { pegar, redibujar, tecla, texto, textoCopia, turno } from './entrada';
import { CAS } from './cas';
import { parpadeo, ponParpadeo } from './editor';
import { TUTOR } from './algebra';
import { alSalir } from './salida';
import { ir } from './acciones';
import { compila, pxX, pxY } from './graficos';
import { paraPruebas } from './stat';

ponLienzo(
  Teclado.montar(document.getElementById('calc'), {
    onHd: cambiarDibujo,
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
ponDibujo(E.moderna ?? moderna);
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
// También se guarda después de cada tecla. La ventana de escritorio se cierra sin avisarle a la página, el teléfono puede cortar
// la aplicación, y al recargar Chrome a veces lee lo de antes si se acaba de guardar. Con un programa corriendo espera a que termine
let guardado = 0;
const guardaPronto = () => {
  clearTimeout(guardado);
  guardado = window.setTimeout(() => (modo === PRGM && PRGM.gen ? guardaPronto() : alSalir()), escritorio ? 0 : 300);
};
['keyup', 'pointerup'].forEach(n => window.addEventListener(n, guardaPronto));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) alSalir();
});
setInterval(() => {
  if (modo === PRGM && PRGM.gen && !PRGM.inp && !PRGM.pausa) return;
  ponParpadeo(!parpadeo);
  redibujar();
}, 500);
try {
  abrirDonde();
  redibujar();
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
  get v() {
    return moderna ? 'fx3' : 'fx2';
  },
  cambiarDibujo,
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
  // Las pruebas corren sobre el html minificado: lo que usen de adentro se agrega acá con su nombre
  interno: {
    ...paraPruebas,
    CAS,
    get D() {
      return D;
    },
    compila,
    ir,
    pxX,
    pxY,
    get modo() {
      return modo;
    },
    get aviso() {
      return aviso;
    },
  },
};
