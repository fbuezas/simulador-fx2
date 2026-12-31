// La pantalla HD (color.ts) sale de estas mismas fuentes: cambia estas funciones de dibujo por las suyas
import { H, Pan, W } from './resolucion';

export let tinte: (k?: number) => void = () => {},
  paraCopiar = () => lienzo,
  celda = c => c,
  fila = (l, y) => txt(l.join(''), 1, y),
  colorProg: (c?: string) => void = () => {},
  puntosEn = (f, x, y) => {
    for (let k = 0; k < f.P.length; k += 3) px(x + f.P[k], y + f.P[k + 1], f.P[k + 2]);
  };
export const nuevaLCD = () => new Pan(),
  LCD = nuevaLCD();
export let enImagen = (buf, f) => {
  const s = LCD.slice();
  LCD.set(buf);
  try {
    f();
    buf.set(LCD);
  } finally {
    LCD.set(s);
  }
};
// ---------- tipografía 5×7 (columnas, bit 0 arriba) ----------
export const F57: any = {};
(
  '00 00 00 00 00|00 00 5F 00 00|00 07 00 07 00|14 7F 14 7F 14|24 2A 7F 2A 12|23 13 08 64 62|36 49 56 20 50|00 08 07 03 00|00 1C 22 41 00|00 41 22 1C 00|2A 1C 7F 1C 2A|08 08 3E 08 08|00 80 70 30 00|08 08 08 08 08|00 00 60 60 00|20 10 08 04 02|' +
  '3E 51 49 45 3E|00 42 7F 40 00|72 49 49 49 46|21 41 49 4D 33|18 14 12 7F 10|27 45 45 45 39|3C 4A 49 49 31|41 21 11 09 07|36 49 49 49 36|46 49 49 29 1E|00 00 14 00 00|00 40 34 00 00|00 08 14 22 41|14 14 14 14 14|00 41 22 14 08|02 01 59 09 06|' +
  '3E 41 5D 59 4E|7C 12 11 12 7C|7F 49 49 49 36|3E 41 41 41 22|7F 41 41 41 3E|7F 49 49 49 41|7F 09 09 09 01|3E 41 41 51 73|7F 08 08 08 7F|00 41 7F 41 00|20 40 41 3F 01|7F 08 14 22 41|7F 40 40 40 40|7F 02 1C 02 7F|7F 04 08 10 7F|3E 41 41 41 3E|' +
  '7F 09 09 09 06|3E 41 51 21 5E|7F 09 19 29 46|26 49 49 49 32|03 01 7F 01 03|3F 40 40 40 3F|1F 20 40 20 1F|3F 40 38 40 3F|63 14 08 14 63|03 04 78 04 03|61 59 49 4D 43|00 7F 41 41 41|02 04 08 10 20|00 41 41 41 7F|04 02 01 02 04|40 40 40 40 40|' +
  '00 03 07 08 00|20 54 54 78 40|7F 28 44 44 38|38 44 44 44 28|38 44 44 28 7F|38 54 54 54 18|00 08 7E 09 02|18 A4 A4 9C 78|7F 08 04 04 78|00 44 7D 40 00|20 40 40 3D 00|7F 10 28 44 00|00 41 7F 40 00|7C 04 78 04 78|7C 08 04 04 78|38 44 44 44 38|' +
  '7C 14 14 14 08|08 14 14 14 7C|7C 08 04 04 08|48 54 54 54 24|04 04 3F 44 24|3C 40 40 20 7C|1C 20 40 20 1C|3C 40 30 40 3C|44 28 10 28 44|0C 50 50 50 3C|44 64 54 4C 44|00 08 36 41 00|00 00 77 00 00|00 41 36 08 00|02 01 02 04 02'
)
  .split('|')
  .forEach((g, i) => (F57[String.fromCharCode(32 + i)] = g.split(' ').map(h => parseInt(h, 16))));
Object.assign(F57, {
  '°': [0, 2, 5, 2, 0],
  '±': [68, 68, 95, 68, 68],
  '~': [8, 4, 8, 16, 8],
  π: [4, 124, 4, 124, 4],
  '√': [0, 32, 127, 1, 1],
  á: [32, 84, 86, 121, 64],
  '∫': [32, 64, 62, 1, 2],
  '∞': [12, 18, 12, 18, 12],
  Σ: [99, 85, 73, 65, 65],
  '→': [8, 8, 42, 28, 8],
  '²': [0, 29, 21, 23, 0],
  '³': [0, 21, 21, 31, 0],
  '⁻': [0, 4, 4, 4, 0],
  '¹': [0, 18, 31, 16, 0],
  '⌟': [32, 32, 32, 32, 60],
  ᴇ: [0, 124, 84, 84, 68],
  θ: [62, 73, 73, 73, 62],
  '÷': [32, 16, 8, 4, 2],
  '×': [34, 20, 8, 20, 34],
  '◢': [64, 96, 112, 120, 124],
  '⇒': [20, 20, 62, 28, 8],
  '≠': [84, 52, 20, 22, 21],
  '≤': [80, 88, 84, 82, 81],
  '≥': [81, 82, 84, 88, 80],
  '\n': [8, 28, 42, 8, 15],
  Π: [1, 127, 1, 127, 1],
  Δ: [96, 88, 70, 88, 96],
  µ: [124, 32, 32, 28, 32],
  ʳ: [0, 0, 14, 4, 2],
  ᵍ: [0, 22, 21, 15, 0],
  '↑': [4, 2, 127, 2, 4],
  '↓': [16, 32, 127, 32, 16],
  '↔': [8, 28, 8, 28, 8],
  '▶': [0, 62, 28, 8, 0],
  '◀': [0, 8, 28, 62, 0],
  '·': [0, 0, 8, 0, 0],
});
'₀₁₂₃₄₅₆₇₈₉'.split('').forEach(
  (c, i) =>
    (F57[c] = [
      [0, 56, 40, 56, 0],
      [0, 0, 56, 0, 0],
      [0, 104, 88, 80, 0],
      [0, 68, 84, 124, 0],
      [0, 48, 32, 120, 0],
      [0, 92, 84, 116, 0],
      [0, 124, 84, 116, 0],
      [0, 4, 116, 12, 0],
      [0, 124, 84, 124, 0],
      [0, 92, 84, 124, 0],
    ][i]),
);
F57[':'] = [0, 54, 54, 0, 0];
F57['←'] = [8, 28, 42, 8, 8];
F57['·'] = [0, 0, 24, 24, 0];
F57['Ү'] = [3, 7, 124, 7, 3];
F57['Х'] = [99, 119, 28, 119, 99];
F57['ґ'] = [124, 124, 8, 4, 12];
F57['ⅈ'] = [68, 125, 125, 64, 0];
F57['▷'] = [0, 62, 34, 20, 8];
F57['¹'] = [31, 0, 0, 0, 0];
F57['⁻'] = F57['⁻'] ? [...F57['⁻'].slice(1), 0] : F57['⁻'];
F57['\uE038'] = [120, 16, 8, 8, 112];
// Letras corregidas punto por punto con las pantallas del manual de la estándar
Object.assign(F57, {
  a: [32, 84, 84, 84, 120],
  t: [2, 63, 66, 64, 32],
  c: [56, 68, 68, 68, 32],
  T: [1, 1, 127, 1, 1],
  y: [68, 72, 48, 16, 12],
  '2': [66, 97, 81, 73, 70],
  '3': [33, 65, 69, 75, 49],
  v: [12, 48, 64, 48, 12],
  g: [8, 84, 84, 84, 60],
  G: [62, 65, 73, 73, 122],
  A: [126, 9, 9, 9, 126],
  '6': [60, 74, 73, 73, 48],
  M: [127, 2, 12, 2, 127],
  Y: [7, 8, 112, 8, 7],
  '9': [6, 73, 73, 41, 30],
  '?': [2, 1, 81, 9, 6],
  '√': [16, 32, 127, 1, 1],
  '◢': [64, 96, 112, 0, 0],
  '^': [8, 4, 2, 4, 8],
  x: [68, 36, 56, 72, 68],
  w: [60, 64, 56, 64, 60],
  d: [56, 68, 68, 72, 127],
  D: [127, 65, 65, 34, 28],
  f: [0, 4, 126, 5, 1],
  b: [127, 72, 68, 68, 56],
  '.': [0, 96, 96, 0, 0],
  '7': [1, 1, 121, 5, 3],
  W: [63, 64, 60, 64, 63],
  '\uE010': [69, 37, 57, 73, 69],
  Σ: [99, 85, 73, 65, 99],
  σ: [56, 68, 68, 58, 1],
  k: [0, 127, 16, 40, 68],
  '[': [0, 127, 65, 65, 0],
  ']': [0, 65, 65, 127, 0],
});
export const F35 = {};
'A25755 B65656 C34443 D65556 E74647 F74644 G34553 H55755 I72227 J11152 K55655 L44447 M57755 N65555 O25552 P65644 Q25563 R65655 S34216 T72222 U55557 V55552 W55775 X55255 Y55222 Z71247 075557 122222 271747 371717 455711 574717 674757 771111 875757 975717 -00300 +02720 .00002 >42124 /11244 =07070 :02020 ,00024 _00000 (12221 )42224 Θ25752 ?61202 ×05250 ÷20702 <12421 ≥42127 ≤12427 ≠17274 ∫32226 Σ74247 Π75555 ▷46764 ▶46764 ·00200 Δ02257 ∞05750 !22202 [64446 ]31113 "55000 °25200 ²62470 ↔05750 ↑27222 #57575 {32623 }62326 ;02024 ◢01376 π75555 √11152 ~00360'
  .split(' ')
  .forEach(s => (F35[s[0]] = [...s.slice(1)].map(Number)));
F35[' '] = [0, 0, 0, 0, 0];
export let px = (x, y, m = 1) => {
  x |= 0;
  y |= 0;
  if (x >= 0 && y >= 0 && x < W && y < H) LCD[y * W + x] = m < 0 ? LCD[y * W + x] ^ 1 : m;
};
export let cls = () => LCD.fill(0);
export let rect = (x, y, w, h, m) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m);
};
export let marco = (x, y, w, h) => {
  rect(x, y, w, h, 0);
  for (let i = 0; i < w; i++) {
    px(x + i, y);
    px(x + i, y + h - 1);
  }
  for (let j = 0; j < h; j++) {
    px(x, y + j);
    px(x + w - 1, y + j);
  }
};
export let txt = function (s, x, y, m = 1, clip = H) {
  for (const c of s) {
    const g = F57[c] || F57['?'];
    if (x > -6 && x < W)
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 8; j++) if ((g[i] >> j) & 1 && y + j < clip && y + j >= 0) px(x + i, y + j, m);
    x += 6;
  }
  return x;
};
export const F35m = { n: [0, 0, 6, 5, 5], t: [2, 7, 2, 2, 3], r: [0, 0, 3, 2, 2] }; // minúsculas de Yn, rn, Xtn, Ytn y Xn
export let chico = function (s, x, y, m = 1) {
  const min = /^([XY]t?|r)n$/.test(s);
  for (const c of min ? s : s.toUpperCase()) {
    const g = (min && F35m[c]) || F35[c] || F35[' '];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if ((g[j] >> (2 - i)) & 1) px(x + i, y + j, m);
    x += 4;
  }
  return x;
};
// Letras chicas propias de los gráficos: la d minúscula de dY/dX, la integral y la x de ∫dx
F35['\uE030'] = [1, 1, 7, 5, 3];
F35['\uE031'] = [1, 2, 2, 2, 4];
F35['\uE032'] = [0, 0, 5, 2, 5];
// a, b, c, d e i minúsculas de los encabezados y resultados de EQUA
F35['\uE033'] = [2, 1, 3, 5, 3];
F35['\uE034'] = [4, 4, 7, 5, 6];
F35['\uE035'] = [0, 3, 4, 4, 3];
F35['\uE036'] = [1, 1, 7, 5, 3];
F35['\uE037'] = [2, 0, 2, 2, 2];
// Renglones de 8 puntos y 21 letras: invertir uno entero, y cuadro con sombra a la derecha y abajo, como los de la calculadora
export const invierte = y => rect(0, y, 126, 8, -1);
export let cuadroS = (x, y, w, h) => {
  rect(x + 1, y + 1, w, h, 1);
  marco(x, y, w, h);
};
// El gráfico, de 127×63 puntos, se muestra corrido uno a la derecha y uno abajo: la primera fila y la primera columna quedan en blanco
export let ponG = b => {
  LCD.fill(0);
  for (let y = 1; y < H; y++) LCD.set(b.subarray((y - 1) * W, y * W - 1), y * W + 1);
};
// Cruz hueca de los punteros
export let cruz7 = (i, j) => {
  i = Math.round(i) + 1;
  j = Math.round(j) + 1;
  for (const [a, b, w, h] of [
    [-1, -3, 3, 7],
    [-3, -1, 7, 3],
  ])
    rect(i + a, j + b, w, h, 1);
  rect(i, j - 2, 1, 5, 0);
  rect(i - 2, j, 5, 1, 0);
};
// Tabla con corchetes: columnas de 24 puntos cada 28, cuatro renglones. cab(c) y val(f, c) dan los textos; nom(f), el rótulo del renglón
export function tablaC({
  nf,
  nc,
  f,
  c,
  cab,
  val,
  nom = undefined,
  y0 = 0,
  x0 = 13,
  cols = 4,
  an = 24,
  dx = 0,
  hx = 0,
}) {
  const m = Math.min(cols, nc),
    c0 = Math.max(0, Math.min(c - m + 1, nc - m)),
    r0 = Math.max(0, Math.min(f - 3, nf - 4)),
    n = Math.min(4, nf),
    x1 = 15 + (an + 4) * m,
    y1 = y0 + 14 + n * 8;
  for (let k = 0; k < m; k++) {
    const x = 16 + dx + k * (an + 4),
      h = cab(k + c0);
    if (h !== undefined) {
      chico(h, x - dx + hx + (an >> 1) + 1 - h.length * 2, y0 + 8);
      rect(x - dx, y0 + 14, an, 1, 1);
    }
    for (let i = 0; i < n; i++) {
      const s = val(i + r0, k + c0),
        y = y0 + 17 + i * 8,
        z = i + r0 === f && k + c0 === c;
      if (z) rect(x, y, an, 7, 1);
      if (s !== undefined) chico(s, x + an - s.length * 4, y + 1, z ? 0 : 1);
    }
  }
  if (nom)
    for (let i = 0; i < n; i++) {
      const t = nom(i + r0);
      chico(t, 13 - t.length * 4, y0 + 18 + i * 8);
    }
  const a = r0 ? y0 + 17 : y0 + 18,
    b = r0 + n < nf ? y1 + 1 : y1;
  for (const [x, d] of [
    [x0, 1],
    [x1, -1],
  ]) {
    rect(x, a, 1, b - a + 1, 1);
    if (!r0) px(x + d, a);
    if (r0 + n >= nf) px(x + d, b);
  }
}
// Diez cifras sin redondear, como las coordenadas de los gráficos
export const coN = (v, d = 10) => {
  if (!Number.isFinite(v)) return 'ERROR';
  const a = Math.abs(+v.toPrecision(13));
  if (!a || a < 1e-99) return '0';
  const e = Math.floor(Math.log10(a) + 1e-14),
    g = v < 0 ? '-' : '';
  if (e >= d || e < -4) {
    const [m, x] = a.toExponential(12).split('e');
    return g + m.slice(0, d - 2).replace(/\.?0*$/, '') + 'E' + x.replace('+', '');
  }
  const p = Math.max(0, d - 1 - e),
    t = a.toFixed(Math.min(100, p + 3));
  return g + (p ? t.slice(0, -3).replace(/\.?0*$/, '') : t.split('.')[0]);
};
export let linea = function (x0, y0, x1, y1, m = 1) {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0),
    dy = -Math.abs(y1 - y0),
    sx = x0 < x1 ? 1 : -1,
    sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (let k = 0; k < 4000; k++) {
    px(x0, y0, m);
    if (x0 === x1 && y0 === y1) break;
    const f = 2 * e;
    if (f >= dy) {
      e += dy;
      x0 += sx;
    }
    if (f <= dx) {
      e += dx;
      y0 += sy;
    }
  }
};
// Etiquetas de F1 a F6. Con línea gruesa arriba abren un menú; sin ella ('!' adelante) son órdenes directas.

export let lienzo,
  ctx,
  encendida = true;
export let volcar = function () {
  const s = lienzo.width / W,
    on = '#26281f',
    off = '#b9bf9c',
    gris = '#b1b794';
  ctx.fillStyle = off;
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  if (!encendida) return;
  ctx.fillStyle = gris;
  for (let i = 1; i < W; i++) ctx.fillRect(i * s, 0, 0.5, lienzo.height);
  ctx.fillStyle = on;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) if (LCD[y * W + x]) ctx.fillRect(x * s, y * s, s - 0.6, s - 0.6);
};

// ---------- cajas: fórmulas en dos dimensiones ----------

// Para cambiarlas desde otro módulo
export const ponEncendida = v => (encendida = v);
export const ponLienzo = v => (lienzo = v);
export const ponCtx = v => (ctx = v);

// El dibujo moderno (color.ts) reemplaza estas funciones por las suyas. Devuelve las que había
export const cambiaLcd = d => {
  const antes = {
    tinte,
    px,
    cls,
    rect,
    marco,
    cuadroS,
    txt,
    chico,
    puntosEn,
    linea,
    cruz7,
    ponG,
    enImagen,
    volcar,
    paraCopiar,
    celda,
    fila,
    colorProg,
  };
  ({
    tinte = tinte,
    px = px,
    cls = cls,
    rect = rect,
    marco = marco,
    cuadroS = cuadroS,
    txt = txt,
    chico = chico,
    puntosEn = puntosEn,
    linea = linea,
    cruz7 = cruz7,
    ponG = ponG,
    enImagen = enImagen,
    volcar = volcar,
    paraCopiar = paraCopiar,
    celda = celda,
    fila = fila,
    colorProg = colorProg,
  } = d);
  return antes;
};
