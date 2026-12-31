export const W = 128,
  H = 64;
// Pantalla de la FX 3.0: en color y de 1024×512.
// Cada LCD conserva los 128×64 puntos de la 2.0 (la lógica, los menús y las pruebas son los mismos) y lleva al lado su versión fina, en .hi:
// un byte por punto con el número de color de PAL; el bit 7 indica que está en negativo (renglón elegido).
export const S = 8,
  NW = W * S,
  NH = H * S;
export class Pan extends Uint8Array {
  hi: Uint8Array;
  static get [Symbol.species]() {
    return Uint8Array;
  }
  constructor() {
    super(W * H);
    this.hi = new Uint8Array(NW * NH);
  }
  slice(...a) {
    if (a.length) return super.slice(...a);
    const p = new Pan();
    p.set(this);
    return p;
  }
  set(b, d = 0) {
    super.set(b, d);
    if (b.hi && !d) this.hi.set(b.hi);
  }
  fill(v) {
    super.fill(v);
    this.hi.fill(v);
    return this;
  }
}
