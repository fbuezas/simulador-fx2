// Tipos que comparten los módulos
import type { Ed } from './editor';

/** Resultado o fórmula ya medida, lista para dibujar: ancho, alto, renglón de apoyo y cómo se dibuja en (x, y). */
export interface Caja {
  w: number;
  h: number;
  a: number;
  d: (x: number, y: number) => void;
  /** Los renglones, si es solo texto */
  lin?: string[];
}

/** Función de la lista de GRPH·TBL. */
export interface Fn {
  s: string;
  on: boolean;
  /** Y=, r=, Param, X=, Y>, Y<, Y≥, Y≤; sin esto es Y= */
  ty?: string;
  /** Segunda componente de las paramétricas */
  s2?: string;
  [k: string]: any;
}

export interface Ventana {
  xmin: number;
  xmax: number;
  xscl: number;
  ymin: number;
  ymax: number;
  yscl: number;
}

/** La memoria de la calculadora: lo que se guarda en localStorage y en los respaldos. */
export interface Datos {
  vars: Record<string, any>;
  ans: any;
  cas: Record<string, string>;
  casAns: string;
  ang: 'Rad' | 'Deg' | 'Gra';
  disp: string;
  base: string;
  Y: Fn[];
  vw: Ventana;
  tab: { ini: number; fin: number; paso: number; lista?: number };
  prog: Record<string, string>;
  /** Claves de los programas */
  clave?: Record<string, string>;
  listas: Record<string, number[]>;
  matrices: Record<string, number[][]>;
  mixta: boolean;
  tipo: string;
  cfg: Record<string, any>;
  vt: { min: number; max: number; ptch: number };
  vwm: Record<string, any>;
  gmem: Record<string, any>;
  pict: Record<string, any>;
  fact: number[];
  eqn: string[];
  sol: Record<string, any>;
  /** Memoria de funciones (OPTN FMEM) */
  fmem?: string[];
  /** Lo propio de cada modo: stat, dyna, recur, conics, difeq... */
  [k: string]: any;
}

/** Una pantalla de la calculadora: dibuja y atiende las teclas. */
export interface Modo {
  nom?: string;
  /** A dónde vuelve con EXIT */
  vuelve?: Modo;
  ed?: Ed | null;
  draw?(...a: any[]): any;
  key?(c: string, ...a: any[]): any;
  ins?(s: string): any;
  [k: string]: any;
}

/** Opción de un menú: el rótulo, y qué hace, qué escribe o qué menú abre. */
export type Opcion = string | [string, string | (() => any) | Opcion[]];

export interface Menu {
  tit?: string;
  f?: number;
  items: [string, any][];
  sel: number;
  padre: Menu | null;
  sube?: boolean;
  cat?: boolean;
  [k: string]: any;
}

/** Error que la calculadora muestra: Ma ERROR, Syn ERROR... */
export interface ErrorCasio extends Error {
  casio?: boolean;
  pos?: number;
  linea?: number;
  programa?: string;
  [k: string]: any;
}

/** Nodo del CAS: t dice qué es (n racional, f decimal, s símbolo, +, *, ^, fn, =, list, mat) y lo demás depende de t. */
export interface Nodo {
  t: string;
  [k: string]: any;
}
