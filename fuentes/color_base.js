// Pantalla de la FX 3.0: en color y de 1024×512. Se incluye dentro de app.js sólo al armar la 3.0.
// Cada LCD conserva los 128×64 puntos de la 2.0 (la lógica, los menús y las pruebas son los mismos) y lleva al lado su versión fina, en .hi:
// un byte por punto con el número de color de PAL; el bit 7 indica que está en negativo (renglón elegido).
FXV = 3;
const S = 8, NW = W * S, NH = H * S;
class Pan extends Uint8Array {
  static get [Symbol.species]() { return Uint8Array; }
  constructor() { super(W * H); this.hi = new Uint8Array(NW * NH); }
  slice(...a) { if (a.length) return super.slice(...a); const p = new Pan(); p.set(this); return p; }
  set(b, d = 0) { super.set(b, d); if (b.hi && !d) this.hi.set(b.hi); }
  fill(v) { super.fill(v); this.hi.fill(v); return this; }
}
nuevaLCD = () => new Pan();
// La primera vez empieza con los programas y datos de la 2.0, si están en este equipo. Desde ahí cada una guarda lo suyo
try { for (const n of ['simulador', 'almacen']) if (localStorage.getItem('fx3-' + n) === null && localStorage.getItem('fx2-' + n) !== null) localStorage.setItem('fx3-' + n, localStorage.getItem('fx2-' + n)); } catch (e) {}
