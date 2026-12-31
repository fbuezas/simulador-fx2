// Lo que los modos y el dibujo le piden a las capas de arriba. Sin esto se importarían en círculo.
// modos.ts las conecta al arrancar.
export const acciones: any = {};
export const conectar = d => {
  Object.assign(acciones, d);
};
export const ir = (...a) => acciones.ir(...a);
export const redibujar = (...a) => acciones.redibujar(...a);
export const avisar = (...a) => acciones.avisar(...a);
export const pegar = (...a) => acciones.pegar(...a);
export const textoCopia = (...a) => acciones.textoCopia(...a);
export const tecla = (...a) => acciones.tecla(...a);
export const orden = (...a) => acciones.orden(...a);
export const quit = (...a) => acciones.quit(...a);
export const apagar = (...a) => acciones.apagar(...a);
export const hostModos = (...a) => acciones.hostModos(...a);
export const trazosProg = (...a) => acciones.trazosProg(...a);
export const enlOrden = (...a) => acciones.enlOrden(...a);
export const enlSuelta = (...a) => acciones.enlSuelta(...a);
export const hayEnlace = (...a) => acciones.hayEnlace(...a);
export const stCuadro = (...a) => acciones.stCuadro(...a);
