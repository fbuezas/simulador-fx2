import { moderna } from './version';

export const W = 128,
  H = 64;
// La pantalla tiene siempre los 128×64 puntos de la 2.0: la lógica, los menús y las pruebas usan esos.
// Con el dibujo moderno lleva al lado su versión fina, de 1024×512, en .hi: un byte por punto con el número de color de PAL (color.ts);
// el bit 7 indica que está en negativo (renglón elegido). Con el clásico no se usa ni ocupa lugar.
export const S = 8,
  NW = W * S,
  NH = H * S;
export class Pan extends Uint8Array {
  fina: Uint8Array | null;
  static get [Symbol.species]() {
    return Uint8Array;
  }
  constructor() {
    super(W * H);
    this.fina = null;
  }
  /** Si no está (se dibujó con el clásico), sale de agrandar los puntos. */
  get hi(): Uint8Array {
    if (!this.fina) {
      this.fina = new Uint8Array(NW * NH);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++)
          if (this[y * W + x])
            for (let j = 0; j < S; j++) this.fina.fill(1, (y * S + j) * NW + x * S, (y * S + j) * NW + x * S + S);
    }
    return this.fina;
  }
  set hi(h) {
    this.fina = h;
  }
  slice(...a) {
    if (a.length) return super.slice(...a);
    const p = new Pan();
    p.set(this);
    return p;
  }
  set(b, d = 0) {
    super.set(b, d);
    if (!moderna) this.fina = null;
    else if (b instanceof Pan && !d) this.hi.set(b.hi);
  }
  fill(v) {
    super.fill(v);
    if (moderna) this.hi.fill(v);
    else this.fina = null;
    return this;
  }
}
