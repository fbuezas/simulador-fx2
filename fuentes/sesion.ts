// El modo actual no se copia: al guardar se deriva de modo (ver pantallaActual)
import type { Modo } from './tipos';
import { FXV, moderna } from './version';
import { H, W } from './resolucion';
import { LCD, puntosEn } from './lcd';
import { deRenglones } from './cajas';
import { Ed } from './editor';
import { modo, ponCapa, ponModo } from './interfaz';
import { PRGM } from './prgm';

export const CLAVE_E = 'fx' + FXV + '-pantalla',
  MODOS: Record<string, Modo> = {};
// Un editor se guarda como sus trozos y el cursor; una caja (un resultado ya armado) como sus puntos, así sirve cualquiera
const esCaja = v => v && typeof v.d === 'function' && typeof v.w === 'number';
const fotos = new WeakMap(); // una caja no cambia: se le saca la foto una sola vez
function foto(b) {
  let f = fotos.get(b);
  if (!f) fotos.set(b, (f = saca(b)));
  return f;
}
function saca(b) {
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
const revelar = f => {
  const b = { w: f.w, h: f.h, a: f.a, d: (x, y) => puntosEn(f, x, y) };
  fotos.set(b, f);
  return b;
};
/** Un modo guardado por su nombre. Se busca al usarlo, porque al leer puede no estar registrado todavía. */
class Ref {
  nombre: string;
  constructor(nombre) {
    this.nombre = nombre;
  }
}
const nombreDe = m => Object.keys(MODOS).find(n => MODOS[n] === m);
// JSON no tiene editores, cajas, modos, conjuntos, enteros largos (los usa el CAS) ni infinitos
const guarda = (_, v) => {
  if (typeof v === 'bigint') return { $n: String(v) };
  if (typeof v === 'number' && !Number.isFinite(v)) return { $x: String(v) };
  if (!v || typeof v !== 'object') return v;
  if (v instanceof Ed) return { $ed: [v.t, v.c, v.pisar] };
  if (v instanceof Set) return { $set: [...v] };
  if (v instanceof Ref) return { $modo: v.nombre };
  if (esCaja(v)) return v.lin ? { $lin: v.lin } : { $caja: foto(v) };
  const n = nombreDe(v);
  return n ? { $modo: n } : v;
};
const lee = (_, v) => {
  if (!v || typeof v !== 'object') return v;
  if (v.$n) return BigInt(v.$n);
  if (v.$x) return Number(v.$x);
  if (v.$ed) return Object.assign(new Ed(v.$ed[0]), { c: v.$ed[1], pisar: v.$ed[2] });
  if (v.$set) return new Set(v.$set);
  if (v.$modo) return new Ref(v.$modo);
  if (v.$lin) return deRenglones(v.$lin);
  if (v.$caja) return revelar(v.$caja);
  return v;
};
const aTexto = o => JSON.stringify(o, guarda),
  deTexto = s => JSON.parse(s, lee);
export let E: { modo: string; moderna?: boolean; m: Record<string, any> } = { modo: 'MENU', m: {} };
const E_DEF: Record<string, string> = {},
  REHACE: Record<string, () => void> = {};
try {
  const g = localStorage.getItem(CLAVE_E);
  if (g) E = Object.assign(E, deTexto(g));
} catch (e) {}
/**
 * Pasa los campos de un modo a E, que se guarda al cerrar. El modo los sigue usando igual que antes (this.i).
 * rehace arma lo que no se puede guardar (funciones, dibujos) cuando la calculadora se abre en ese modo.
 */
export function estado(m: Modo, nombre: string, campos: string[], rehace?: () => void) {
  E_DEF[nombre] = aTexto(Object.fromEntries(campos.map(c => [c, m[c] ?? null])));
  if (rehace) REHACE[nombre] = rehace;
  const s = (E.m[nombre] = Object.assign(deTexto(E_DEF[nombre]), E.m[nombre]));
  // Un objeto que hereda de m (Object.create(GRPH)) guarda lo suyo en sí mismo, no en el estado de m
  for (const c of campos)
    Object.defineProperty(m, c, {
      configurable: true,
      enumerable: true,
      get() {
        const v = s[c];
        return v instanceof Ref ? MODOS[v.nombre] : v;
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
const guardable = (m: Modo) => {
  for (let k = 0; m && k < 30; m = m.vuelve, k++) {
    const n = nombreDe(m);
    if (n) return n;
  }
  return 'MENU';
};
export const guardarPantalla = () => {
  try {
    E.modo = guardable(modo === PRGM && PRGM.v === 'run' && PRGM.src ? PRGM.src : modo);
    const m: string[] = [];
    for (const n in E.m) {
      const s = { ...E.m[n] };
      if (s.vuelve && !(s.vuelve instanceof Ref)) s.vuelve = new Ref(guardable(s.vuelve));
      try {
        m.push(JSON.stringify(n) + ':' + aTexto(s));
      } catch (e) {
        console.error('No se pudo guardar', n, e); // los demás modos se guardan igual
      }
    }
    localStorage.setItem(CLAVE_E, `{"modo":${JSON.stringify(E.modo)},"moderna":${moderna},"m":{${m.join()}}}`);
  } catch (e) {
    console.error(e);
  }
};
// Vuelve a armar lo que un modo no guarda, sin perder lo guardado
export function rehace(n: string) {
  if (!REHACE[n]) return;
  const antes = { ...E.m[n] };
  REHACE[n]();
  Object.assign(E.m[n], antes); // abrir un modo lo pone en cero
}
// Rehace el modo guardado y los que tiene debajo. Si uno no se puede (cambió la memoria), queda en el anterior
export function abrirDonde() {
  const pila: string[] = [];
  for (let n = E.modo; n && MODOS[n] && !pila.includes(n); n = nombreDe(MODOS[n].vuelve)) pila.unshift(n);
  let abierto = 'MENU';
  for (const n of pila) {
    try {
      rehace(n);
      ponModo(MODOS[n]);
      MODOS[n].draw();
      abierto = n;
    } catch (e) {
      console.warn('No se pudo volver a', n, e);
      Object.assign(E.m[n], deTexto(E_DEF[n]));
      break;
    }
  }
  ponModo(MODOS[abierto]);
  ponCapa(null);
}
export const olvidarPantalla = () => {
  for (const n in E_DEF) Object.assign(E.m[n], deTexto(E_DEF[n]));
  E.modo = 'MENU';
  try {
    localStorage.removeItem(CLAVE_E);
  } catch (e) {}
};
