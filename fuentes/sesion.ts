// El modo actual no se copia: al guardar se deriva de modo (ver pantallaActual)
import type { Modo } from './tipos';
import { FXV } from './version';
import { H, W } from './resolucion';
import { LCD, puntosEn } from './lcd';
import { Ed } from './editor';
import { modo } from './interfaz';
import { PRGM } from './prgm';

export const CLAVE_E = 'fx' + FXV + '-pantalla',
  MODOS: Record<string, Modo> = {};
// Un editor se guarda como sus trozos y el cursor; una caja (un resultado ya armado) como sus puntos, así sirve cualquiera
const esCaja = v => v && typeof v.d === 'function' && typeof v.w === 'number';
function foto(b) {
  const P = [],
    s = LCD.slice(),
    x0 = -2,
    y0 = -2,
    w = Math.ceil(b.w) + 4,
    h = Math.ceil(b.h) + 4;
  for (let oy = 0; oy < h; oy += H)
    for (let ox = 0; ox < w; ox += W) {
      LCD.fill(0);
      b.d(-x0 - ox, -y0 - oy);
      for (let j = 0; j < H && oy + j < h; j++)
        for (let i = 0; i < W && ox + i < w; i++) {
          const v = LCD[j * W + i];
          if (v) P.push(x0 + ox + i, y0 + oy + j, v);
        }
    }
  LCD.set(s);
  return { w: b.w, h: b.h, a: b.a, P };
}
const revelar = f => ({ w: f.w, h: f.h, a: f.a, d: (x, y) => puntosEn(f, x, y) });
const aTexto = o =>
  JSON.stringify(o, (k, v) => (v instanceof Ed ? { $ed: [v.t, v.c, v.pisar] } : esCaja(v) ? { $caja: foto(v) } : v));
const deTexto = s =>
  JSON.parse(s, (k, v) =>
    v && v.$ed
      ? Object.assign(new Ed(v.$ed[0]), { c: v.$ed[1], pisar: v.$ed[2] })
      : v && v.$caja
        ? revelar(v.$caja)
        : v,
  );
export let E: { modo: string; m: Record<string, any> } = { modo: 'MENU', m: {} };
const E_DEF: Record<string, string> = {};
try {
  const g = localStorage.getItem(CLAVE_E);
  if (g) E = Object.assign(E, deTexto(g));
} catch (e) {}
export function estado(m, nombre, campos) {
  E_DEF[nombre] = aTexto(Object.fromEntries(campos.map(c => [c, m[c]])));
  const s = (E.m[nombre] = Object.assign(deTexto(E_DEF[nombre]), E.m[nombre]));
  // Un objeto que hereda de m (Object.create(GRPH)) guarda lo suyo en sí mismo, no en el estado de m
  for (const c of campos)
    Object.defineProperty(m, c, {
      configurable: true,
      enumerable: true,
      get() {
        return s[c];
      },
      set(v) {
        if (this === m) s[c] = v;
        else Object.defineProperty(this, c, { value: v, writable: true, enumerable: true, configurable: true });
      },
    });
  MODOS[nombre] = m;
  return m;
}
// Los modos armados al vuelo (una tabla de soluciones, un cuadro) no se guardan: queda el primero de la cadena de vuelve que sí
// Un programa que corre desde RUN·MAT vuelve a RUN·MAT
const pantallaActual = () => {
  for (let m = modo === PRGM && PRGM.v === 'run' && PRGM.src ? PRGM.src : modo, k = 0; m && k < 30; m = m.vuelve, k++)
    for (const n in MODOS) if (MODOS[n] === m) return n;
  return 'MENU';
};
export const guardarPantalla = () => {
  try {
    E.modo = pantallaActual();
    localStorage.setItem(CLAVE_E, aTexto(E));
  } catch (e) {}
};
export const olvidarPantalla = () => {
  for (const n in E_DEF) Object.assign(E.m[n], deTexto(E_DEF[n]));
  E.modo = 'MENU';
  try {
    localStorage.removeItem(CLAVE_E);
  } catch (e) {}
};
