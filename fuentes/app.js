// Pantalla de 128×64 y modos del simulador. Usa los globales CAS, Teclado y BASIC.
(() => {
'use strict';
const W = 128, H = 64;
// La FX 3.0 (color.js) sale de estas mismas fuentes: cambia estas funciones de dibujo por las suyas
let FXV = 2, nuevaLCD = () => new Uint8Array(W * H), tinte = () => {}, paraCopiar = () => lienzo, celda = c => c, fila = (l, y) => txt(l.join(''), 1, y), colorProg = () => {}, puntosEn = (f, x, y) => { for (let k = 0; k < f.P.length; k += 3) px(x + f.P[k], y + f.P[k + 1], f.P[k + 2]); };
//@solo3 color_base.js
const LCD = nuevaLCD();
let enImagen = (buf, f) => { const s = LCD.slice(); LCD.set(buf); try { f(); buf.set(LCD); } finally { LCD.set(s); } };
// ---------- tipografía 5×7 (columnas, bit 0 arriba) ----------
const F57 = {};
('00 00 00 00 00|00 00 5F 00 00|00 07 00 07 00|14 7F 14 7F 14|24 2A 7F 2A 12|23 13 08 64 62|36 49 56 20 50|00 08 07 03 00|00 1C 22 41 00|00 41 22 1C 00|2A 1C 7F 1C 2A|08 08 3E 08 08|00 80 70 30 00|08 08 08 08 08|00 00 60 60 00|20 10 08 04 02|' +
'3E 51 49 45 3E|00 42 7F 40 00|72 49 49 49 46|21 41 49 4D 33|18 14 12 7F 10|27 45 45 45 39|3C 4A 49 49 31|41 21 11 09 07|36 49 49 49 36|46 49 49 29 1E|00 00 14 00 00|00 40 34 00 00|00 08 14 22 41|14 14 14 14 14|00 41 22 14 08|02 01 59 09 06|' +
'3E 41 5D 59 4E|7C 12 11 12 7C|7F 49 49 49 36|3E 41 41 41 22|7F 41 41 41 3E|7F 49 49 49 41|7F 09 09 09 01|3E 41 41 51 73|7F 08 08 08 7F|00 41 7F 41 00|20 40 41 3F 01|7F 08 14 22 41|7F 40 40 40 40|7F 02 1C 02 7F|7F 04 08 10 7F|3E 41 41 41 3E|' +
'7F 09 09 09 06|3E 41 51 21 5E|7F 09 19 29 46|26 49 49 49 32|03 01 7F 01 03|3F 40 40 40 3F|1F 20 40 20 1F|3F 40 38 40 3F|63 14 08 14 63|03 04 78 04 03|61 59 49 4D 43|00 7F 41 41 41|02 04 08 10 20|00 41 41 41 7F|04 02 01 02 04|40 40 40 40 40|' +
'00 03 07 08 00|20 54 54 78 40|7F 28 44 44 38|38 44 44 44 28|38 44 44 28 7F|38 54 54 54 18|00 08 7E 09 02|18 A4 A4 9C 78|7F 08 04 04 78|00 44 7D 40 00|20 40 40 3D 00|7F 10 28 44 00|00 41 7F 40 00|7C 04 78 04 78|7C 08 04 04 78|38 44 44 44 38|' +
'7C 14 14 14 08|08 14 14 14 7C|7C 08 04 04 08|48 54 54 54 24|04 04 3F 44 24|3C 40 40 20 7C|1C 20 40 20 1C|3C 40 30 40 3C|44 28 10 28 44|0C 50 50 50 3C|44 64 54 4C 44|00 08 36 41 00|00 00 77 00 00|00 41 36 08 00|02 01 02 04 02').split('|').forEach((g, i) => F57[String.fromCharCode(32 + i)] = g.split(' ').map(h => parseInt(h, 16)));
Object.assign(F57, { '°': [0, 2, 5, 2, 0], '±': [68, 68, 95, 68, 68], '~': [8, 4, 8, 16, 8], 'π': [4, 124, 4, 124, 4], '√': [0, 32, 127, 1, 1], 'á': [32, 84, 86, 121, 64], '∫': [32, 64, 62, 1, 2], '∞': [12, 18, 12, 18, 12], 'Σ': [99, 85, 73, 65, 65], '→': [8, 8, 42, 28, 8], '²': [0, 29, 21, 23, 0], '³': [0, 21, 21, 31, 0], '⁻': [0, 4, 4, 4, 0], '¹': [0, 18, 31, 16, 0], '⌟': [32, 32, 32, 32, 60], 'ᴇ': [0, 124, 84, 84, 68], 'θ': [62, 73, 73, 73, 62], '÷': [32, 16, 8, 4, 2], '×': [34, 20, 8, 20, 34], '◢': [64, 96, 112, 120, 124], '⇒': [20, 20, 62, 28, 8], '≠': [84, 52, 20, 22, 21], '≤': [80, 88, 84, 82, 81], '≥': [81, 82, 84, 88, 80], '\n': [8, 28, 42, 8, 15], 'Π': [1, 127, 1, 127, 1], 'Δ': [96, 88, 70, 88, 96], 'µ': [124, 32, 32, 28, 32], 'ʳ': [0, 0, 14, 4, 2], 'ᵍ': [0, 22, 21, 15, 0], '↑': [4, 2, 127, 2, 4], '↓': [16, 32, 127, 32, 16], '↔': [8, 28, 8, 28, 8], '▶': [0, 62, 28, 8, 0], '◀': [0, 8, 28, 62, 0], '·': [0, 0, 8, 0, 0] });
'₀₁₂₃₄₅₆₇₈₉'.split('').forEach((c, i) => F57[c] = [[0, 56, 40, 56, 0], [0, 0, 56, 0, 0], [0, 104, 88, 80, 0], [0, 68, 84, 124, 0], [0, 48, 32, 120, 0], [0, 92, 84, 116, 0], [0, 124, 84, 116, 0], [0, 4, 116, 12, 0], [0, 124, 84, 124, 0], [0, 92, 84, 124, 0]][i]);
F57[':'] = [0, 54, 54, 0, 0]; F57['←'] = [8, 28, 42, 8, 8]; F57['·'] = [0, 0, 24, 24, 0]; F57['Ү'] = [3, 7, 124, 7, 3]; F57['Х'] = [99, 119, 28, 119, 99]; F57['ґ'] = [124, 124, 8, 4, 12]; F57['ⅈ'] = [68, 125, 125, 64, 0]; F57['▷'] = [0, 62, 34, 20, 8];
F57['¹'] = [31, 0, 0, 0, 0]; F57['⁻'] = F57['⁻'] ? [...F57['⁻'].slice(1), 0] : F57['⁻']; F57['\uE038'] = [120, 16, 8, 8, 112];
// Letras corregidas punto por punto con las pantallas del manual de la estándar
Object.assign(F57, { 'a': [32, 84, 84, 84, 120], 't': [2, 63, 66, 64, 32], 'c': [56, 68, 68, 68, 32], 'T': [1, 1, 127, 1, 1], 'y': [68, 72, 48, 16, 12], '2': [66, 97, 81, 73, 70], '3': [33, 65, 69, 75, 49], 'v': [12, 48, 64, 48, 12], 'g': [8, 84, 84, 84, 60], 'G': [62, 65, 73, 73, 122], 'A': [126, 9, 9, 9, 126], '6': [60, 74, 73, 73, 48], 'M': [127, 2, 12, 2, 127], 'Y': [7, 8, 112, 8, 7], '9': [6, 73, 73, 41, 30], '?': [2, 1, 81, 9, 6], '√': [16, 32, 127, 1, 1], '◢': [64, 96, 112, 0, 0], '^': [8, 4, 2, 4, 8], 'x': [68, 36, 56, 72, 68], 'w': [60, 64, 56, 64, 60], 'd': [56, 68, 68, 72, 127], 'D': [127, 65, 65, 34, 28], 'f': [0, 4, 126, 5, 1], 'b': [127, 72, 68, 68, 56], '.': [0, 96, 96, 0, 0], '7': [1, 1, 121, 5, 3], 'W': [63, 64, 60, 64, 63], '\uE010': [69, 37, 57, 73, 69], 'Σ': [99, 85, 73, 65, 99], 'σ': [56, 68, 68, 58, 1], 'k': [0, 127, 16, 40, 68], '[': [0, 127, 65, 65, 0], ']': [0, 65, 65, 127, 0] });
const F35 = {}; 'A25755 B65656 C34443 D65556 E74647 F74644 G34553 H55755 I72227 J11152 K55655 L44447 M57755 N65555 O25552 P65644 Q25563 R65655 S34216 T72222 U55557 V55552 W55775 X55255 Y55222 Z71247 075557 122222 271747 371717 455711 574717 674757 771111 875757 975717 -00300 +02720 .00002 >42124 /11244 =07070 :02020 ,00024 _00000 (12221 )42224 Θ25752 ?61202 ×05250 ÷20702 <12421 ≥42127 ≤12427 ≠17274 ∫32226 Σ74247 Π75555 ▷46764 ▶46764 ·00200 Δ02257 ∞05750 !22202 [64446 ]31113 "55000 °25200 ²62470 ↔05750 ↑27222 #57575 {32623 }62326 ;02024 ◢01376 π75555 √11152 ~00360'.split(' ').forEach(s => F35[s[0]] = [...s.slice(1)].map(Number)); F35[' '] = [0, 0, 0, 0, 0];
let px = (x, y, m = 1) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) LCD[y * W + x] = m < 0 ? LCD[y * W + x] ^ 1 : m; };
let cls = () => LCD.fill(0);
let rect = (x, y, w, h, m) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m); };
let marco = (x, y, w, h) => { rect(x, y, w, h, 0); for (let i = 0; i < w; i++) { px(x + i, y); px(x + i, y + h - 1); } for (let j = 0; j < h; j++) { px(x, y + j); px(x + w - 1, y + j); } };
function txt(s, x, y, m = 1, clip = H) { for (const c of s) { const g = F57[c] || F57['?']; if (x > -6 && x < W) for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) if (g[i] >> j & 1 && y + j < clip && y + j >= 0) px(x + i, y + j, m); x += 6; } return x; }
const F35m = { n: [0, 0, 6, 5, 5], t: [2, 7, 2, 2, 3], r: [0, 0, 3, 2, 2] }; // minúsculas de Yn, rn, Xtn, Ytn y Xn
function chico(s, x, y, m = 1) { const min = /^([XY]t?|r)n$/.test(s); for (const c of min ? s : s.toUpperCase()) { const g = min && F35m[c] || F35[c] || F35[' ']; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j] >> (2 - i) & 1) px(x + i, y + j, m); x += 4; } return x; }
// Letras chicas propias de los gráficos: la d minúscula de dY/dX, la integral y la x de ∫dx
F35['\uE030'] = [1, 1, 7, 5, 3]; F35['\uE031'] = [1, 2, 2, 2, 4]; F35['\uE032'] = [0, 0, 5, 2, 5];
// a, b, c, d e i minúsculas de los encabezados y resultados de EQUA
F35['\uE033'] = [2, 1, 3, 5, 3]; F35['\uE034'] = [4, 4, 7, 5, 6]; F35['\uE035'] = [0, 3, 4, 4, 3]; F35['\uE036'] = [1, 1, 7, 5, 3]; F35['\uE037'] = [2, 0, 2, 2, 2];
// Renglones de 8 puntos y 21 letras: invertir uno entero, y cuadro con sombra a la derecha y abajo, como los de la calculadora
const invierte = y => rect(0, y, 126, 8, -1); let cuadroS = (x, y, w, h) => { rect(x + 1, y + 1, w, h, 1); marco(x, y, w, h); };
// El gráfico, de 127×63 puntos, se muestra corrido uno a la derecha y uno abajo: la primera fila y la primera columna quedan en blanco
let ponG = b => { LCD.fill(0); for (let y = 1; y < H; y++) LCD.set(b.subarray((y - 1) * W, y * W - 1), y * W + 1); };
// Cruz hueca de los punteros
let cruz7 = (i, j) => { i = Math.round(i) + 1; j = Math.round(j) + 1; for (const [a, b, w, h] of [[-1, -3, 3, 7], [-3, -1, 7, 3]]) rect(i + a, j + b, w, h, 1); rect(i, j - 2, 1, 5, 0); rect(i - 2, j, 5, 1, 0); };
// Tabla con corchetes: columnas de 24 puntos cada 28, cuatro renglones. cab(c) y val(f, c) dan los textos; nom(f), el rótulo del renglón
function tablaC({ nf, nc, f, c, cab, val, nom, y0 = 0, x0 = 13, cols = 4, an = 24, dx = 0, hx = 0 }) {
  const m = Math.min(cols, nc), c0 = Math.max(0, Math.min(c - m + 1, nc - m)), r0 = Math.max(0, Math.min(f - 3, nf - 4)), n = Math.min(4, nf), x1 = 15 + (an + 4) * m, y1 = y0 + 14 + n * 8;
  for (let k = 0; k < m; k++) { const x = 16 + dx + k * (an + 4), h = cab(k + c0); if (h !== undefined) { chico(h, x - dx + hx + (an >> 1) + 1 - h.length * 2, y0 + 8); rect(x - dx, y0 + 14, an, 1, 1); } for (let i = 0; i < n; i++) { const s = val(i + r0, k + c0), y = y0 + 17 + i * 8, z = i + r0 === f && k + c0 === c; if (z) rect(x, y, an, 7, 1); if (s !== undefined) chico(s, x + an - s.length * 4, y + 1, z ? 0 : 1); } }
  if (nom) for (let i = 0; i < n; i++) { const t = nom(i + r0); chico(t, 13 - t.length * 4, y0 + 18 + i * 8); }
  const a = r0 ? y0 + 17 : y0 + 18, b = r0 + n < nf ? y1 + 1 : y1; for (const [x, d] of [[x0, 1], [x1, -1]]) { rect(x, a, 1, b - a + 1, 1); if (!r0) px(x + d, a); if (r0 + n >= nf) px(x + d, b); }
}
// Diez cifras sin redondear, como las coordenadas de los gráficos
const coN = (v, d = 10) => { if (!Number.isFinite(v)) return 'ERROR'; const a = Math.abs(+v.toPrecision(13)); if (!a || a < 1e-99) return '0'; const e = Math.floor(Math.log10(a) + 1e-14), g = v < 0 ? '-' : ''; if (e >= d || e < -4) { const [m, x] = a.toExponential(12).split('e'); return g + m.slice(0, d - 2).replace(/\.?0*$/, '') + 'E' + x.replace('+', ''); } const p = Math.max(0, d - 1 - e), t = a.toFixed(Math.min(100, p + 3)); return g + (p ? t.slice(0, -3).replace(/\.?0*$/, '') : t.split('.')[0]); };
function linea(x0, y0, x1, y1, m = 1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (let k = 0; k < 4000; k++) { px(x0, y0, m); if (x0 === x1 && y0 === y1) break; const f = 2 * e; if (f >= dy) { e += dy; x0 += sx; } if (f <= dx) { e += dx; y0 += sy; } } }
// Etiquetas de F1 a F6. Con línea gruesa arriba abren un menú; sin ella ('!' adelante) son órdenes directas.
// Las que figuran en las pantallas del manual van punto por punto: cinco filas de 20 puntos en hexadecimal.
const ROT = {}; 'Real 38c64.25214.39e74.29094.24c74 Cplx 19944.21528.21910.25128.19144 Fix f510.80a0.e440.84a0.8510 Sci e020.10600.c860.2920.1c670 Norm 48000.692bc.5ab2a.4aa2a.4922a ∞ e380.11440.10840.11440.e380 Abs 1d070.25080.3dc60.25210.25ce0 x! 4420.2820.1020.2800.4420 sign 1d380.204b8.193a4.50a4.39324 HYP 25170.24a48.3c470.24440.24440 Deg 1c638.12948.12f38.12808.1c630 Rad 1c608.12108.1c738.14948.12738 TRNS 3b24c.12b50.132c8.12a44.12a58 CALC 31906.42508.43d08.4a509.325e6 EQUA 7324c.44a52.74a5e.45252.72992 eqn c750.12968.1e748.10148.c148 GRPH 77392.84a52.b739e.95212.74a12 ▷ c00.a00.900.a00.c00 TEST 7dcdf.11104.11c84.11044.11d84 INTR 74bb8.26924.25938.24928.74924 DIST 739be.49208.49108.49088.73b08 PROB 738ce.4a529.7392e.42929.424ce ANGL 324e8.4b508.7ad68.4a528.4a4ef STAT 3b99c.41248.313c8.9248.71248 FMEM 745d1.46d1b.755d5.44511.445d1 SEL ef40.10840.ce40.2840.1cf78 DEL 1cf40.12840.12e40.12840.1cf78 TYPE 3ab38.12aa0.11338.11220.11238 GMEM 345a2.46d36.555aa.54522.345a2 DRAW 66244.55544.56754.55554.65528 TRACE ec46e.4aa88.4ce8e.4aa88.4aa6e ZOOM 79122.aab6.12aaa.22aa2.79122 SKTCH 69735.8a245.4c247.2a245.c9235 G-SLV 30d14.41114.44914.50514.319c8 TABL 73390.24a50.27b90.24a50.24b9c LIST 11cdc.10908.10888.10848.1dd88 MAT 11338.1b490.15790.11490.11490 CPLX 19914.25514.21908.25114.191d4 NUM 12944.1a96c.16954.12944.12644 V-WIN a2ae9.a2a4d.aaa4b.a3e49.414e9 FACT 398ce.22524.33d04.22524.224c4 DYNA 72a4c.4ab52.492de.49252.71252 RECR 7399c.4a252.7321c.52254.4b992 PICT 3399c.29248.31208.21248.23988 SYBL 1ab20.22aa0.12b20.92a0.31338 DISP 739dc.49212.4919c.49050.73b90 LOGIC 4234c.45450.45550.45550.7234c d~o 4000.14930.2d548.25248.1c030 Comp 18000.21398.22bd4.22b58.19350 Dec e318.94a0.97a0.9420.e318 Hex 9328.94a8.f790.9428.9328 Bin 6400.51c0.6520.5520.6520 Oct 6320.9470.9420.9420.6330 Eng e038.8e48.c938.8908.e930 ENG e930.8d40.cb50.8950.e930 ←ENG 1d26.111a8.2196a.7d12a.1d26 °\'\'\' 0.4db0.a490.a920.4000 ←°\'\'\' 0.109b6.21492.7d524.800'.split(' ').forEach((s, i, L) => { if (i % 2) ROT[L[i - 1]] = s.split('.').map(h => parseInt(h, 16)); });
// Más etiquetas, sacadas de las pantallas del manual de la estándar
"G·SLV 30d14.41114.54914.50514.319c8 Re-G 7181c.4a420.73dac.52024.4981c INIT 3a5dc.13488.12c88.12488.3a5c8 TRIG 3b9ce.12490.13896.12892.125ce STD 1df70.20448.18448.4448.38470 STO 1df30.20448.18448.4448.38430 RCL 1c640.12840.1c840.14940.12678 COPY 319ca.4252a.425c4.4a504.31904 SW 34498.44554.255d8.15550.62950 EDIT 7b9df.42484.72484.42484.7b9c4 DEL·A 33a08.2a214.2ba5c.2a214.33b94 Re-T 7183e.4a408.73d88.52008.49808 G·CON 30c92.4115a.55156.51152.30c92 G·PLT 3191c.41508.55908.51108.311c8 R·DEL 70ce8.48a88.72ae8.50a88.48cee R·INS 70e93.484d4.724b2.50491.48e96 R·ADD 704cc.48aaa.72eaa.50aaa.48acc LMEM 445d1.46d1b.455d5.44511.745d1 ←°''' 0.109b6.21492.7d492.924 INS 1d270.9a80.9660.9210.1d2e0 GPH1 3b924.4252c.5b9e4.4a124.3a12e GPH2 3b92e.42522.5b9ee.4a128.3a12e GPH3 3b92e.42522.5b9ee.4a122.3a12e DefG 710ce.4a910.4bb96.4a112.7190e SORT 399ce.42524.325c4.a544.71924 JUMP 14a2c.14b6a.14aac.54a28.23228 A e00.1100.1f00.1100.1100 B 1e00.1100.1e00.1100.1e00 C~ 7000.8090.8150.8920.7000 Co~ 1c000.20612.2092a.22924.1c600 D 1e00.1100.1100.1100.1e00 L 1000.1000.1000.1000.1f00 M 1100.1b00.1500.1100.1100 N 1100.1900.1500.1300.1100 O e00.1100.1100.1100.e00 P 1e00.1100.1e00.1000.1000 SIML 3ba28.41368.312a8.9228.73a2f POLY 71911.4a511.7250a.42504.419e4 SOLV 39911.42511.32511.a50a.719e4 REPT 73dce.4a124.739c4.52104.4bd04 CLR c870.10848.10870.12850.cf48 BACK 311a4.2aa28.33a30.2aa28.329a4 NEXT 25d5c.35148.2dc88.25148.25d48 EXE 3d178.20a40.38470.20a40.3d178 NEW 25e88.35088.2dca8.250a8.25e50 SRC ee30.10940.ce40.2a48.1c930".split(' ').forEach((w, i, a) => { if (i % 2) ROT[a[i - 1]] = w.split('.').map(h => parseInt(h, 16)); });
function barra(L) {
  if (capa) L = capa.pags[capa.p].map(x => x ? (Array.isArray(x[1]) ? '' : '!') + x[0] : '').concat(Array(6).fill('')).slice(0, capa.pags.length > 1 ? 5 : 6).concat(capa.pags.length > 1 ? '!▷' : '');
  rect(0, 56, W, 8, 0); L.forEach((s, i) => { if (!s) return; const dir = s[0] === '!'; if (dir) s = s.slice(1); const x = i * 21, abierta = menu && menu.sube && menu.f === i; zona(x, 56, 21, 8, () => tecla('F' + (i + 1)));
    if (!dir) rect(x, 56, 20, 1, 1); rect(x, 57, 21, 1, 1); if (i) rect(x - 1, 57, 1, 7, 1); rect(x + 20, 57, 1, 7, 1); if (abierta) rect(x, 56, 20, 8, 1); const m = abierta ? 0 : 1;
    if (ROT[s]) ROT[s].forEach((v, j) => { for (let b = 0; b < 20; b++) if (v >> (19 - b) & 1) px(x + b, 59 + j, m); }); else chico(s, x + Math.max(1, (20 - s.length * 4 + 1) >> 1), 59, m); });
}

let lienzo, ctx, encendida = true;
function volcar() {
  const s = lienzo.width / W, on = '#26281f', off = '#b9bf9c', gris = '#b1b794'; ctx.fillStyle = off; ctx.fillRect(0, 0, lienzo.width, lienzo.height); if (!encendida) return;
  ctx.fillStyle = gris; for (let i = 1; i < W; i++) ctx.fillRect(i * s, 0, .5, lienzo.height);
  ctx.fillStyle = on; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (LCD[y * W + x]) ctx.fillRect(x * s, y * s, s - .6, s - .6);
}

// ---------- cajas: fórmulas en dos dimensiones ----------
const tb = s => ({ w: s.length * 6, h: 7, a: 3, d: (x, y) => txt(s, x, y) });
const hb = (...L) => { L = L.filter(Boolean); const a = Math.max(...L.map(b => b.a)), h = a + Math.max(...L.map(b => b.h - b.a)); return { w: L.reduce((s, b) => s + b.w, 0), h, a, d: (x, y) => { for (const b of L) { b.d(x, y + a - b.a); x += b.w; } } }; };
const vb = L => { const w = Math.max(...L.map(b => b.w)); return { w, h: L.reduce((s, b) => s + b.h + 2, -2), a: 3, d: (x, y) => { for (const b of L) { b.d(x, y); y += b.h + 2; } } }; };
let fr = (n, d) => { const w = Math.max(n.w, d.w) + 2; return { w: w + 1, h: n.h + d.h + 3, a: n.h + 1, d: (x, y) => { n.d(x + ((w - n.w + 1) >> 1), y); for (let i = 0; i < w; i++) px(x + i, y + n.h + 1); d.d(x + ((w - d.w + 1) >> 1), y + n.h + 3); } }; };
const sup = (b, e) => { const k = e.h - 3; return { w: b.w + e.w, h: b.h + k, a: b.a + k, d: (x, y) => { b.d(x, y + k); e.d(x + b.w, y); } }; };
let raiz = (c, i) => ({ w: c.w + 7 + (i ? 4 : 0), h: c.h + 2, a: c.a + 2, d: (x, y) => { if (i) { chico(i, x, y + Math.max(0, c.h - 9)); x += 4; } const h = c.h + 1; px(x, y + h - 3); px(x + 1, y + h - 2); px(x + 2, y + h - 1); px(x + 2, y + h); linea(x + 3, y + h - 1, x + 5, y); linea(x + 5, y, x + 5 + c.w, y); c.d(x + 7, y + 2); } });
let pr = (c, l = '(', r = ')') => { if (c.h <= 8) return hb(tb(l), c, tb(r)); return { w: c.w + 9, h: c.h, a: c.a, d: (x, y) => { const h = c.h, k = l === '{' ? 2 : 1; for (const [q, s] of [[x + 3, -1], [x + c.w + 5, 1]]) { if (l !== '[') { px(q, y); px(q, y + h - 1); } if (l === '[') { for (let j = 0; j < h; j++) px(q + s, y + j); px(q, y); px(q, y + h - 1); px(q - s, y); px(q - s, y + h - 1); continue; } for (let j = 1; j < h - 1; j++) px(q + s * (j < k + 1 || j > h - k - 2 ? 1 : 2), y + j); if (l === '{') px(q + 3 * s, y + (h >> 1)); } c.d(x + 5, y); } }; };
const num2 = v => fmt(v);
// Orden en que la calculadora muestra los términos (visto en una real): compara el primer factor de cada uno, luego el segundo, etc.
// Van antes las funciones; después la X y las demás letras, cada una de mayor a menor potencia; las funciones que están dividiendo; los números solos, al final. Sólo cambia lo que se ve.
const vClase = x => { const b = x.t === '^' ? x.b : x; return CAS.isNum(b) || (b.t === 's' && 'πi∞@'.includes(b.s)) ? 2 : b.t === 'fn' ? (x.t === '^' && CAS.isNum(x.e) && CAS.isNeg(x.e) ? 1.5 : 0) : 1; }, vNum = e => CAS.isNum(e) ? e.t === 'n' ? Number(e.n) / Number(e.d) : e.v : 1;
const vFact = e => { let L = (e.t === '*' ? e.a : [e]).filter(x => !CAS.isNum(x)); const V = L.filter(x => !CAS.str(x).includes('(') || CAS.syms(x).size); if (V.some(x => CAS.syms(x).size)) L = V; /* cos(1) y demás constantes son coeficientes */ return L.some(x => x.t === 'fn') ? vProd(L) : L; }, vPot = x => x.t === '^' ? vNum(x.e) : 1;
// Los factores que son funciones van juntos y de atrás para adelante: sin(X)·cos(X), cos(B)·sin(A); la unidad i, después de ellos
// (X-2)(X+2): entre conjugados va primero el del signo menos, como en la calculadora
const vConj = L => { const o = L.slice(), u = x => x.a[x.a.length - 1], s = x => x.t === '+' && x.a.length > 1; for (let i = 0; i + 1 < o.length; i++) { const [a, b] = [o[i], o[i + 1]]; if (s(a) && s(b) && a.a.length === b.a.length && !CAS.isNeg(u(a)) && CAS.isNeg(u(b)) && CAS.str(CAS.negR(u(b))) === CAS.str(u(a)) && a.a.slice(0, -1).map(CAS.str).join() === b.a.slice(0, -1).map(CAS.str).join()) { o[i] = b; o[i + 1] = a; i++; } } return o; };
const vProd = L => { const f = x => x.t === 'fn', F = L.filter(f).sort((a, b) => { const p = CAS.str(a.a[0]), q = CAS.str(b.a[0]); return p === q ? (a.f < b.f ? 1 : -1) : p < q ? 1 : -1; }); if (!F.length) return L; const i = x => x.t === 's' && x.s === 'i', R = L.filter(x => !f(x) && !i(x)), k = L.filter(x => !i(x)).findIndex(f); const c = x => +!!CAS.syms(x).size; return [...R.slice(0, k), ...F, ...R.slice(k).sort((x, y) => c(x) - c(y)), ...L.filter(i)]; };
const vBase = x => { const s = CAS.str(x.t === '^' ? x.b : x); return s[1] ? '1' + s : (s === 'X' ? '2' : '3') + s; }; // paréntesis, X y el resto por orden alfabético
const vCmp = (a, b) => { const p = vFact(a), q = vFact(b), im = L => L.length === 1 && L[0].t === 's' && L[0].s === 'i'; if (im(p) !== im(q)) return im(p) - im(q); if (!p.length || !q.length) return q.length - p.length; for (let i = 0; i < p.length && i < q.length; i++) { const x = p[i], y = q[i], c = vClase(x) - vClase(y); if (c) return c; const s = vBase(x), u = vBase(y); if (s !== u) return s < u ? -1 : 1; const d = vPot(y) - vPot(x) || (CAS.str(x) < CAS.str(y) ? -1 : CAS.str(x) > CAS.str(y) ? 1 : 0); if (d) return d; } return q.length - p.length; };
let vReal = false; // true mientras se arma un resultado de CAS; ALGEBRA muestra lo que se escribió, sin reordenar
function caja(e) {
  const P = (x, n) => CAS.prec(x) < n ? pr(caja(x)) : caja(x);
  switch (e.t) {
    case 'n': if (e.d === 1n) return tb(String(e.n)); return e.n < 0n ? hb(tb('-'), fr(tb(String(-e.n)), tb(String(e.d)))) : fr(tb(String(e.n)), tb(String(e.d)));
    case 'f': return tb(num2(e.v)); case 's': return tb(e.s === '@' ? 'n' : e.s === 'i' ? 'ⅈ' : e.s);
    case '+': return hb(...(vReal ? e.a.slice().sort(vCmp) : e.a).flatMap((x, i) => i && CAS.isNeg(x) ? [tb('-'), P(CAS.negR(x), 2)] : i ? [tb('+'), caja(x)] : [caja(x)]));
    case '*': {
      const neg = CAS.isNeg(e); if (neg) { const q = CAS.negR(e); if (!CAS.fracParts(q)[1].length) return hb(tb('-'), P(q, 2)); e = q; } const [n, d] = CAS.fracParts(e).map(L => vConj(vReal ? vProd(L) : L));
      const pd = L => { if (!L.length) return tb('1'); if (L.length === 1) return caja(L[0]); const o = []; L.forEach((x, i) => { const b = P(x, 3), s = CAS.str(x); if (i && CAS.prec(x) >= 3 && /^[\d.]/.test(s)) o.push(tb('·')); else if (i && (x.t === 'fn' || L[i - 1].t === 'fn')) o.push(tb('·')); o.push(b); }); return hb(...o); };
      return d.length ? fr(neg ? hb(tb('-'), pd(n)) : pd(n), pd(d)) : pd(n);
    }
    case '^': { const q = e.e; if (q.t === 'n' && q.n === 1n && q.d <= 9n) return raiz(caja(e.b), q.d === 2n ? '' : String(q.d)); if (CAS.isNum(q) && CAS.isNeg(q) && e.b.t !== 'f') return fr(tb('1'), caja(CAS.pow(e.b, CAS.neg(q)))); if (e.b.t === 'fn' && e.b.f !== 'Abs') return sup(pr(caja(e.b)), caja(q)); return sup(P(e.b, 5), caja(q)); }
    case 'fn': if (e.f === 'Abs') { const c = caja(e.a[0]); return { w: c.w + 6, h: c.h + 2, a: c.a + 1, d: (x, y) => { for (let j = 0; j < c.h + 2; j++) { px(x + 1, y + j); px(x + c.w + 3, y + j); } c.d(x + 3, y + 1); } }; } if (e.f === 'fact') return hb(P(e.a[0], 9), tb('!')); return hb(tb(NOM[e.f] || e.f), pr(hb(...e.a.flatMap((x, i) => i ? [tb(','), caja(x)] : [caja(x)]))));
    case '=': return hb(caja(e.l), tb(e.o || '='), caja(e.r));
    case 'chain': return hb(...e.a.flatMap((x, i) => i ? [tb(e.o[i - 1]), caja(x)] : [caja(x)]));
    case 'mat': if (e.v) return pr(hb(...e.a.flatMap((x, i) => i ? [tb(','), caja(x)] : [caja(x)])), '[', ']'); return tablero(CAS.filas(e).map(f => f.map(caja)));
    case 'list': { const L = e.a.map(caja); if (e.or) return vb(L.map((x, i) => i ? hb(tb('or '), x) : x)); const b = pr(hb(...L.flatMap((x, i) => i ? [tb(','), x] : [x])), '{', '}'); return b.w > W - 4 || (L.length > 1 && e.a[0].t === '=') ? vb(L) : b; }
  }
}
// matriz: columnas alineadas entre corchetes
function tablero(M) {
  const an = M[0].map((_, j) => Math.max(...M.map(f => f[j].w))), ar = M.map(f => Math.max(...f.map(c => c.a))), ab = M.map(f => Math.max(...f.map(c => c.h - c.a))), h = ar.reduce((q, v, i) => q + v + ab[i] + 2, 0), w = an.reduce((q, v) => q + v + 6, 0);
  return { w: w + 5, h: h + 1, a: h >> 1, d: (x, y) => { for (const [q, s] of [[x, 1], [x + w + 3, -1]]) { for (let j = 0; j < h; j++) px(q, y + j); px(q + s, y); px(q + 2 * s, y); px(q + s, y + h - 1); px(q + 2 * s, y + h - 1); } let yy = y + 1; M.forEach((f, i) => { let xx = x + 5; f.forEach((c, j) => { c.d(xx + ((an[j] - c.w) >> 1), yy + ar[i] - c.a); xx += an[j] + 6; }); yy += ar[i] + ab[i] + 2; }); } };
}
const NOM = { asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹', asinh: 'sinh⁻¹', acosh: 'cosh⁻¹', atanh: 'tanh⁻¹' };

// Aplicación de escritorio (Tauri): escritorio(comando, datos) llama a main.rs. En el navegador y en Android es undefined
const escritorio = window.__TAURI_INTERNALS__ && window.__TAURI_INTERNALS__.invoke;

// ---------- estado que se guarda ----------
const CLAVE = 'fx' + FXV + '-simulador';
const DEF = () => ({ vars: {}, ans: 0, cas: {}, casAns: '0', ang: 'Rad', disp: 'Norm2', base: 'Comp', Y: Array.from({ length: 8 }, () => ({ s: '', on: true })), vw: { xmin: -6.3, xmax: 6.3, xscl: 1, ymin: -3.1, ymax: 3.1, yscl: 1 }, tab: { ini: 1, fin: 10, paso: 1 }, prog: null, listas: {}, matrices: {}, mixta: true, tipo: 'Y=', cfg: { draw: 'Connect', deriv: 'Off', coord: 'On', grid: 'Off', axes: 'On', label: 'Off', cplx: 'Real', resp: 'Real' }, vt: { min: 0, max: 6.283185307, ptch: .062831853 }, vwm: {}, gmem: {}, pict: {}, fact: [2, 2], eqn: [], sol: {} });
let D = DEF(); try { D = Object.assign(D, JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch (e) {}
D.cfg = { ...DEF().cfg, ...D.cfg }; while (D.Y.length < 20) D.Y.push({ s: '', on: true }); if (D.disp === 'Eng') D.disp = 'Norm1/E';
if (!D.prog) D.prog = { ...(typeof BASIC !== 'undefined' ? BASIC.EJEMPLOS : {}) };
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(D)); } catch (e) {} };
const K = () => ({ Rad: 1, Deg: Math.PI / 180, Gra: Math.PI / 200 })[D.ang];
const entorno = () => { const e = { r: 0, 'θ': 0 }; for (let i = 65; i < 91; i++) e[String.fromCharCode(i)] = 0; return Object.assign(e, D.vars, { Ans: D.ans }); };
const casEnv = () => { const e = {}; for (const k in D.cas) try { e[k] = CAS.parse(D.cas[k]).e; } catch (x) {} try { e.Ans = CAS.parse(D.casAns).e; } catch (x) {} e.$eqn = D.eqn; return e; };
const enEng = () => /Eng|\/E/.test(D.disp), conEng = s => s + (enEng() ? '/E' : ''); // Norm2/E: notación de ingeniería sobre Norm2
function fmt(v) {
  if (Array.isArray(v) && v[1] && D.cfg.cplx === 'r·e^θi') return fmt(Math.hypot(...v)) + 'e^(' + fmt(Math.atan2(v[1], v[0]) / K()) + 'i)';
  if (Array.isArray(v)) { if (!v[1]) return fmt(v[0]); const im = Math.abs(v[1]) === 1 ? (v[1] < 0 ? '-' : '') : fmt(v[1]); return (v[0] ? fmt(v[0]) + (v[1] > 0 ? '+' : '') : '') + im + 'i'; }
  if (!Number.isFinite(v)) return 'Ma ERROR'; const ex = s => { const [m, e] = s.split('e'); return (m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m) + 'ᴇ' + (e[0] === '-' ? '-' : '+') + e.slice(1).padStart(2, '0'); }, a = Math.abs(v), [, m, n] = /^(\D+)(\d*)$/.exec(D.disp.split('/')[0]);
  if (enEng() && a) { const k = Math.floor(Math.log10(a) / 3 + 1e-12), p = 'fpnµm kMGTPE'[k + 5]; if (p) { const x = v / 1000 ** k; return (m === 'Fix' ? x.toFixed(n) : m === 'Sci' ? x.toPrecision(Math.max(1, n)) : +x.toPrecision(10)) + p.trim(); } } // 25000 = 25k
  if (m === 'Sci') { const [p, e] = v.toExponential(Math.max(0, n - 1)).split('e'); return p + 'ᴇ' + (e[0] === '-' ? '-' : '+') + e.slice(1).padStart(2, '0'); } if (a >= 1e10) return ex(v.toExponential(9)); if (m === 'Fix') return v.toFixed(n);
  if (a && a < (n === '1' ? 1e-2 : 1e-9)) return ex(v.toExponential(9)); let s = +v.toPrecision(10); s = s.toFixed(Math.min(20, Math.max(0, 9 - Math.floor(Math.log10(a || 1))))); return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
}
const corto = (v, n) => { if (!Number.isFinite(v)) return 'ERROR'; let s = String(+v.toPrecision(10)).replace('e+', 'ᴇ').replace('e', 'ᴇ'); if (s.length <= n) return s; const a = Math.abs(v); if (a < 10 ** (n - (v < 0 ? 1 : 0)) && a >= 1e-3) { s = v.toFixed(Math.max(0, n - 1 - String(Math.trunc(v)).length - (v < 0 && v > -1 ? 1 : 0))); return s.slice(0, n).replace(/\.$/, ''); } for (let d = 4; d >= 0; d--) { s = v.toExponential(d).replace('e+', 'ᴇ').replace('e', 'ᴇ'); if (s.length <= n) return s; } return s.slice(0, n); };

// ---------- editor de línea ----------
// Cómo se ve cada pieza: la exponencial es una e sin ^, y la unidad imaginaria, una i gruesa
const visto = (t, a = '', b = '') => t === 'e^' ? 'e' : t[0] === 'ƒ' ? 'fn' + t.slice(1) : t === 'i' && !/^[a-zé-ú]$/.test(a) && !/^[a-zé-ú]$/.test(b) ? 'ⅈ' : t;
class Ed {
  constructor(s = '') { this.set(s); this.pisar = false; }
  set(s) { this.t = typeof s === 'string' ? trozos(s) : s.slice(); this.c = this.t.length; return this; }
  get s() { return this.t.join(''); }
  vista(a, b) { return this.t.map((t, i) => visto(t, this.t[i - 1], this.t[i + 1])).slice(a, b).join(''); }
  ins(x) { if (this.pisar && this.c < this.t.length) this.t.splice(this.c, 1, x); else this.t.splice(this.c, 0, x); this.c++; }
  del() { if (this.c) this.t.splice(--this.c, 1); else this.t.shift(); }
  mover(d) { this.c = Math.max(0, Math.min(this.t.length, this.c + d)); }
  lineas(n = 21) { const L = ['']; let cu = [0, 0]; this.t.forEach((t, i) => { if (i === this.c) cu = [L.length - 1, L[L.length - 1].length]; if (t === '\n') { L[L.length - 1] += '\n'; L.push(''); return; } for (const ch of visto(t, this.t[i - 1], this.t[i + 1])) { if (L[L.length - 1].length >= n) L.push(''); L[L.length - 1] += ch; } }); if (this.c === this.t.length) cu = [L.length - 1, L[L.length - 1].length]; if (cu[1] >= n) { cu = [cu[0] + 1, 0]; if (!L[cu[0]]) L.splice(cu[0], 0, ''); } return { L, cu }; }
  // Posición más cercana a la fila f y la columna q, con el mismo corte de renglones que lineas()
  cerca(f, q, n = 21) { let y = 0, x = 0, m = 0, mejor = Infinity; for (let i = 0; ; i++) { const c = x >= n, d = Math.abs(y + c - f) * 1000 + Math.abs((c ? 0 : x) - q); if (d < mejor) { mejor = d; m = i; } if (i === this.t.length) return m; for (const ch of visto(this.t[i])) { if (ch === '\n') { y++; x = 0; } else { if (x >= n) { y++; x = 0; } x++; } } } }
  vert(d) { const p = this.lineas().cu, o = this.c; for (let k = 0; k < 400; k++) { const a = this.c; this.mover(d); const q = this.lineas().cu; if (this.c === a) break; if (q[0] === p[0] + d && (d > 0 ? q[1] >= p[1] : q[1] <= p[1])) return; if ((q[0] - p[0]) * d > 1) { this.mover(-d); return; } } if (this.lineas().cu[0] === p[0]) this.c = o; }
}
const TROZOS = ['asinh ', 'acosh ', 'atanh ', 'asin ', 'acos ', 'atan ', 'sinh ', 'cosh ', 'tanh ', 'sin ', 'cos ', 'tan ', 'log ', 'ln ', 'Abs ', 'Intg ', 'Int ', 'Frac ', '³√', 'clearVarAll', 'rclAllEqn', 'rclEqn(', 'eqn(', 'denominator(', 'numerator(', 'andConnect(', 'absExpand(', 'substitute(', 'trigToExp(', 'expToTrig(', 'eliminate(', 'exchange(', 'simplify(', 'collect(', 'combine(', 'rewrite(', 'arrange(', 'replace(', 'tExpand(', 'tCollect(', 'cExpand(', 'tanLine(', 'tangent(', 'getRight(', 'getLeft(', 'rFactor(', 'invert(', 'expand(', 'factor(', 'approx(', 'approx ', 'arcLen(', 'taylor(', 'clear(', 'solve(', 'subst(', 'diff(', 'lim(', 'gcd(', 'lcm(', 'sign(', 'Π(',
  'List→Mat(', 'List→Vect ', 'Mat→List(', 'Mat→Vect(', 'Vect→List ', 'Vect→Mat(', 'Variance ', 'Augment(', 'SubList(', 'Percent ', 'Identity ', 'StdDev ', 'Median(', 'SubMat(', 'CrossP(', 'ΔList ', 'Angle(', 'SortA(', 'SortD(', 'EigVc ', 'EigVl ', 'UnitV ', 'Ident ', 'Mean(', 'Prod ', 'Cuml ', 'Fill(', 'Norm ', 'Rref ', 'Diag ', 'Swap ', '*Row+(', '*Row(', 'Row+(', 'DotP(', 'List ', 'Dim ', 'Min(', 'Max(', 'Sum ', 'Seq(', 'Det ', 'Ref ', 'Trn ', 'Mat ', 'LU(', 'Prog "',
  'd²/dx²(', 'FMin(', 'FMax(', 'Conjg(', 'Solve(', 'Arg(', 'ReP(', 'ImP(', 'Pol(', 'Rec(', 'd/dx(', 'asinh(', 'acosh(', 'atanh(', 'asin(', 'acos(', 'atan(', 'sinh(', 'cosh(', 'tanh(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', '³√(', '√(', '∫(', 'Σ(', 'Abs(', 'Int(', 'Frac(', 'Intg(', 'Rnd(', '⁻¹', 'Ans', 'nCr', 'nPr', 'Ran#', 'Xmin', 'Xmax', 'Xscl', 'Ymin', 'Ymax', 'Yscl', 'Y₁₀', 'Y₁₁', 'Y₁₂', 'Y₁₃', 'Y₁₄', 'Y₁₅', 'Y₁₆', 'Y₁₇', 'Y₁₈', 'Y₁₉', 'Y₂₀', 'Y₁', 'Y₂', 'Y₃', 'Y₄', 'Y₅', 'Y₆', 'Y₇', 'Y₈', 'Y₉'];
// Palabras de los programas, tal como las insertan los menús; van enteras en el editor
const SUBS = Array.from({ length: 20 }, (_, i) => [...String(i + 1)].map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join(''));
const PROGR = BASIC.PALABRAS.filter(w => w.length > 1).flatMap(w => /^(To|Step|And|Or|Xor)$/.test(w) ? [' ' + w + ' '] : /^(Orange|Green|Blue|Not|If|Then|Else|For|While|LpWhile|Lbl|Goto|Isz|Dsz|Locate|ViewWindow|Plot|F-Line|Circle|PlotO.*|PlotChg|Pxl(On|Off|Chg)|Vertical|Horizontal|Text|Fix|Sci|Norm|ClrList|ClrMat|Tangent|Normal|Inverse|Swap|\*?Row\+?|\*Row|Sto.*|Rcl.*|BG-Pict|VarList|File|D Var|. Sel(On|Off)|DrawWeb|[12]-Variable|S-Gph.|.*Reg|Med-MedLine|Percent)$/.test(w) ? [w + ' ', w] : /^(PxlTest|Send|Receive|List→Mat|Mat→List)$/.test(w) ? [w + '('] : /^(Graph|Prog|nPr|nCr)$/.test(w) ? [] : [w]);
const GRAPHS = ['Graph Y=', 'Graph r=', 'Graph (X,Y)=(', 'Graph X=', 'Graph Y>', 'Graph Y<', 'Graph Y≥', 'Graph Y≤', 'Graph ∫('], FORMS = ['r', 'Xt', 'Yt', 'X'].flatMap(c => SUBS.map(n => c + n));
const CATAL = TROZOS.concat(PROGR.filter(w => (FXV > 2 || !/^(Orange|Green|Blue)\b/.test(w)) && !TROZOS.some(t => t.replace(/[ (]$/, '') === w.trim())), GRAPHS); // lo que muestra CATALOG
TROZOS.splice(0, TROZOS.length, ...[...new Set([...TROZOS, ...PROGR, ...GRAPHS, ...FORMS, 'e^'])].sort((a, b) => b.length - a.length));
const trozos = s => { const o = []; for (let i = 0; i < s.length;) { const w = TROZOS.find(t => s.startsWith(t, i)) || s[i]; o.push(w); i += w.length; } return o; };
let parpadeo = true;
//@incluir pantalla.js
function pintaEd(ed, x0, y0, filas, primera = 0) { let { L, cu } = ed.lineas(Math.floor((W - x0) / 6)), corrido = null; if (filas === 1) { const n = Math.floor((W - x0) / 6), k = ed.vista(0, ed.c).length, d = Math.max(0, k - n + 1); L = [ed.vista().slice(d, d + n)]; cu = [0, k - d]; primera = 0; corrido = d; } zonaEd(ed, x0, y0, filas, primera, corrido); for (let i = 0; i < filas; i++) { const l = L[i + primera]; if (l !== undefined) txt(l.replace('\n', PRGMed() ? '\n' : ''), x0, y0 + i * 8, 1, y0 + filas * 8); } if (parpadeo && !menu) { const y = y0 + (cu[0] - primera) * 8, x = x0 + cu[1] * 6; if (y >= y0 && y < y0 + filas * 8) { if (alpha) { rect(x, y, 5, 7, 1); chico('A', x + 1, y + 1, 0); } else if (shift) { rect(x, y, 5, 7, 1); chico('S', x + 1, y + 1, 0); } else if (ed.pisar) rect(x, y + 6, 5, 1, 1); else { const k = ed.c < ed.t.length ? 1 : 0, a = x - k, b = x + 4 + k, u = y - k, v = y + 6 + k; for (const [p, q] of [[a, 1], [b, -1]]) for (const [r, s] of [[u, 1], [v, -1]]) { px(p, r); px(p + q, r); px(p, r + s); } } } } return { L, cu }; }
const PRGMed = () => modo === PRGM && PRGM.v === 'ed';

// ---------- menús, avisos y preguntas ----------
let menu = null, capa = null, aviso = null, preg = null, shift = false, alpha = false, traba = false, ctrl = false, modo = null;
const acc = x => typeof x === 'string' ? [x, () => insertar(x)] : typeof x[1] === 'string' ? [x[0], () => insertar(x[1])] : x;
// Cuadro con título (catálogo, confirmaciones): se lee de arriba hacia abajo
const abrir = (tit, items, sel = 0) => { menu = { tit, items: items.map(acc), sel, padre: menu }; };
// Menú que sube desde la tecla F: el 1 queda abajo, como en la original
const abrirF = (f, items) => { menu = { f, items: items.map(acc), sel: 0, padre: menu, sube: true }; };
// Cambia las seis funciones de la barra (OPTN, VARS, PRGM) hasta EXE o ESC
const opciones = pags => { capa = { pags, p: 0 }; };
function teclaCapa(c) { const f = +c[1] - 1; if (f === 5 && capa.pags.length > 1) { capa.p = (capa.p + 1) % capa.pags.length; return; } const x = capa.pags[capa.p][f]; if (!x) return; if (Array.isArray(x[1])) abrirF(f, x[1]); else acc(x)[1](); }
const insM = (...L) => L.map(x => Array.isArray(x) ? x : [x, () => insertar(x)]);
const LETRA = 'X,log ,ln ,sin ,cos ,tan '.split(','), MARCA = k => k < 9 ? String(k + 1) : 'ABCDEF'[k - 9] || ' ';
function pintaMenu() {
  zona(0, 0, W, 56, () => { menu = null; }); const fila = (x, y, w, k) => zona(x, y, w, 8, () => elegir(k)); // tocar afuera lo cierra
  if (menu.sube) { // siempre contra el borde izquierdo, con las flechas en la primera columna
    const I = menu.items, n = Math.min(6, I.length), w = Math.min(W, Math.max(61, 20 + Math.max(...I.map(i => i[0].length * 6 + (Array.isArray(i[1]) ? 6 : 0))))), y = 55 - n * 8, p = Math.max(0, Math.min(menu.sel - n + 1, I.length - n)); marco(0, y, w, n * 8 + 1); rect(1, 55, w - 2, 1, 0);
    for (let i = 0; i < n; i++) { const k = i + p, yy = 48 - i * 8, s = menu.sel === k, q = I[k]; fila(0, yy, w, k); if (s) rect(0, yy, w, 8, 1); const m = s ? 0 : 1; txt(MARCA(k) + ':' + q[0], 7, yy, m); if (Array.isArray(q[1])) txt('▶', w - 7, yy, m); if (i === n - 1 && k < I.length - 1) txt('↑', 1, yy, m); if (!i && p) txt('↓', 1, yy, m); }
    return;
  }
  const n = Math.min(6, menu.items.length), w = Math.min(W, Math.max(menu.tit.length + 1, ...menu.items.map(i => i[0].length + 2)) * 6 + 5), y = 55 - n * 8 - 7; marco(0, Math.max(0, y - 1), w, n * 8 + 10); rect(0, Math.max(0, y - 1), w, 8, 1); chico(menu.tit, 3, Math.max(1, y), 0); const p = Math.max(0, Math.min(menu.sel - 3, menu.items.length - n)); for (let i = 0; i < n; i++) { const k = i + p, yy = y + 8 + i * 8, s = menu.sel === k; fila(0, yy - 1, w, k); if (s) rect(1, yy - 1, w - 2, 8, 1); txt(MARCA(k) + ':' + menu.items[k][0], 3, yy, s ? 0 : 1); }
}
function elegir(i) { const m = menu, it = m.items[i]; if (!it) return; if (Array.isArray(it[1])) { m.sel = i; return abrirF(m.f, it[1]); } menu = null; it[1](); }
function teclaMenu(c, t) {
  if (t) { if (menu.cat && /^[A-ZΔ∫√Σθπ]$/i.test(t)) { const k = menu.items.findIndex(i => i[0][0].toUpperCase() === t.toUpperCase()); if (k >= 0) menu.sel = k; return; } if (/^\d$/.test(t)) return elegir((+t + 9) % 10); const l = LETRA.indexOf(t); if (l >= 0) elegir(9 + l); return; }
  const n = menu.items.length, d = menu.sube ? -1 : 1; if (c === 'UP') menu.sel = (menu.sel + n - d) % n; else if (c === 'DOWN') menu.sel = (menu.sel + n + d) % n; else if (c === 'EXE' || c === 'RIGHT') elegir(menu.sel); else if (c === 'EXIT' || c === 'LEFT') menu = menu.padre; else if (c === 'AC' || c === 'MENU') { menu = null; if (c === 'MENU') ir(MENU); } else if (/^F\d$/.test(c)) { const f = menu.f, cat = menu.cat; if (cat) { const L = 'AEINSV'[+c[1] - 1], k = menu.items.findIndex(i => i[0][0].toUpperCase() >= L); if (k >= 0) menu.sel = k; return; } menu = null; if (f !== +c[1] - 1) orden(c, c); }
}
const pedir = (tit, cb, val = '') => { preg = { tit, cb, ed: new Ed(val) }; };
// A pantalla entera: un texto entre líneas de puntos (T) o un nombre de hasta ocho letras entre corchetes (N), que con F5 puede llevar clave
const pedirT = (tit, cb) => { pedir(tit, cb); preg.t = 1; };
const pedirN = (tit, cb, val = '', clave = false, fijo = '') => { const f = s => { s = s.replace(/[^\wθ]/g, '').toUpperCase().slice(0, 8); if (!s) throw CAS.MA('Syn ERROR'); return s; }; pedir(tit, s => cb(f(s)), val); preg.n = 1; preg.fijo = fijo; if (clave) preg.F5 = () => { const s = f(preg.ed.s); pedirN(tit, k => cb(s, k), '', false, s); }; alpha = traba = true; };
const pintaPreg = p => { if (!p.t && !p.n) { cuadroS(8, 20, 110, 25); txt(p.tit, 12, 23); pintaEd(p.ed, 12, 33, 1, p.ed.lineas(17).cu[0]); return; } cls(); txt(p.tit, 1, 0); if (p.t) { txt('-'.repeat(21), 1, 16); txt('-'.repeat(21), 1, 32); pintaEd(p.ed, 1, 24, 1, p.ed.lineas(21).cu[0]); } else { let y = 8; if (p.fijo) { txt('[' + p.fijo.padEnd(8) + ']', 1, y); txt('Password?', 1, 16); y = 24; } txt('[' + ' '.repeat(8) + ']', 1, y); pintaEd(p.ed, 7, y, 1); } barra(p.F5 ? ['', '', '', '', '!Q'] : ['', '', '', '', '', '']); if (!p.F5) rect(0, 56, W, 8, 0); };
// Y₁…Y₂₀ y los valores de la ventana se reemplazan por su contenido
const SUB = '₀₁₂₃₄₅₆₇₈₉', nY = t => +[...t].map(c => SUB.indexOf(c)).join('');
const expan = (s, n = 0) => { if (n > 8) throw CAS.MA('Stk ERROR'); return s.replace(/Y([₀-₉]+)/g, (_, k) => { const y = D.Y[nY(k) - 1]; if (!y || !y.s) throw CAS.MA('Var ERROR'); return '(' + expan(y.s, n + 1) + ')'; }).replace(/\b(Xmin|Xmax|Xscl|Ymin|Ymax|Yscl)\b/g, v => '(' + String(D.vw[v.toLowerCase()]).replace('e', 'ᴇ') + ')'); };
const evalNum = s => { s = expan(prefijos(s)); const v = CAS.evr(CAS.parse(s, true).e, entorno(), K()); if (!Number.isFinite(v)) throw CAS.MA(); return v; };
// Cómo se leen los errores en la calculadora. Sólo figura el que se vio en una real; los demás quedan con su nombre corto
const AVISOS = { 'Ma ERROR': 'ERROR Matemático', 'Syn ERROR': 'ERROR de sintaxis' };
const intento = f => { try { return f(); } catch (e) { if (!e.casio) { console.error(e); } aviso = e.casio ? e.message : e instanceof RangeError ? 'Stk ERROR' : 'Error interno'; } };
// Si hay error de sintaxis, el cursor queda donde está el problema
const conPos = (ed, s, f) => intento(() => { try { return f(); } catch (e) { if (e.casio && e.pos >= 0) { let k = 0, c = 0; while (c < ed.t.length && k + ed.t[c].length <= e.pos) k += ed.t[c++].length; ed.c = c; } throw e; } });
const insertar = s => { if (preg) preg.ed.ins(s); else if (modo.ins) modo.ins(s); };

// ---------- consola (RUN y CAS) ----------
class Consola {
  constructor() { this.nav = null; this.it = []; this.ed = new Ed(); this.sy = 0; this.sx = 0; this.hist = -1; }
  ins(s) { if (!this.ed.t.length && /^[+×÷^²³!→]|^⁻¹|^n[CP]r/.test(s) && this.it.length) this.ed.ins('Ans'); this.ed.ins(s); this.sy = this.sx = 0; }
  dibujar(alto = 56) {
    const L = this.ed.lineas().L, u = this.it.length - 1, alt = c => c ? c.h <= 7 ? 8 : c.h + 3 : 0; let n = L.length;
    const tot = this.it.reduce((s, i) => s + i.nl * 8 + alt(i.caja), 0); if (u >= 0 && !this.ed.t.length && tot + 8 > alto) n = 0; let y = tot + n * 8 < alto ? tot : alto - n * 8 + this.sy; this.max = Math.max(0, tot + n * 8 - alto);
    if (n) pintaEd(this.ed, 1, y, n); for (let k = u; k >= 0 && y > 0; k--) { const i = this.it[k]; if (i.caja) { y -= alt(i.caja); i.caja.d(i.caja.w > W ? 1 - (k === u ? this.sx : 0) : W - 1 - i.caja.w, y + (i.caja.h > 7)); } y -= i.nl * 8; new Ed(i.s).lineas().L.forEach((l, q) => txt(l, 1, y + q * 8)); const y0 = y; zona(0, y0, W, i.nl * 8, (px, py) => { const e = this.ed; if (e.t.length) return; e.set(i.s); e.c = e.cerca(Math.floor((py - y0) / 8), Math.round(px / 6)); this.sy = this.sx = 0; }); zonas[zonas.length - 1].item = i; }
    if (this.sx || (u >= 0 && this.it[u].caja && this.it[u].caja.w > W && !this.ed.t.length)) { const y1 = alto - 4; chico(this.sx + W < this.it[u].caja.w + 2 ? '>' : ' ', 125, y1); }
  }
  tecla(c) {
    const e = this.ed, u = this.it[this.it.length - 1], ancho = u && u.caja && u.caja.w > W && !e.t.length;
    if (this.nav !== null && (c === 'UP' || c === 'DOWN')) { this.nav = Math.max(0, Math.min(this.it.length, this.nav + (c === 'UP' ? -1 : 1))); e.set(this.nav < this.it.length ? this.it[this.nav].s : ''); return true; }
    if (c === 'LEFT') { if (ancho && this.sx > 0) this.sx = Math.max(0, this.sx - 24); else if (!e.t.length && u) { e.set(u.s); } else e.c === 0 ? (e.c = e.t.length) : e.mover(-1); }
    else if (c === 'RIGHT') { if (ancho) this.sx = Math.min(u.caja.w - W + 2, this.sx + 24); else if (!e.t.length && u) { e.set(u.s); e.c = 0; } else e.c === e.t.length ? (e.c = 0) : e.mover(1); }
    else if (c === 'UP') this.sy = Math.min(this.max || 0, this.sy + 8); else if (c === 'DOWN') this.sy = Math.max(0, this.sy - 8);
    else if (c === 'DEL') e.del(); else if (c === 'INS') e.pisar = !e.pisar; else if (c === 'AC') { e.set(''); this.sy = this.sx = 0; this.nav = this.it.length; } else if (c === 'EXE') { this.sy = this.sx = 0; if (e.t.length) this.calc(e.s); } else return false; return true;
  }
  pone(s, caja) { this.it.push({ s, caja, nl: new Ed(s).lineas().L.length }); if (this.it.length > 40) this.it.shift(); this.ed.set(''); this.nav = null; }
}

// ---------- estado de la pantalla ----------
// Lo que se ve en la pantalla vive en E, aparte de D (la memoria), en datos que se guardan tal cual: así al abrir
// la calculadora sigue donde quedó, como la real. Cada modo declara sus campos con estado(m, nombre, campos): el
// código del modo sigue usando this.i, pero el dato está en E.m[nombre].i, en un solo lugar.
// El modo actual no se copia: al guardar se deriva de modo (ver pantallaActual)
const CLAVE_E = 'fx' + FXV + '-pantalla', MODOS = {};
// Un editor se guarda como sus trozos y el cursor; una caja (un resultado ya armado) como sus puntos, así sirve cualquiera
const esCaja = v => v && typeof v.d === 'function' && typeof v.w === 'number';
function foto(b) {
  const P = [], s = LCD.slice(), x0 = -2, y0 = -2, w = Math.ceil(b.w) + 4, h = Math.ceil(b.h) + 4;
  for (let oy = 0; oy < h; oy += H) for (let ox = 0; ox < w; ox += W) { LCD.fill(0); b.d(-x0 - ox, -y0 - oy); for (let j = 0; j < H && oy + j < h; j++) for (let i = 0; i < W && ox + i < w; i++) { const v = LCD[j * W + i]; if (v) P.push(x0 + ox + i, y0 + oy + j, v); } }
  LCD.set(s); return { w: b.w, h: b.h, a: b.a, P };
}
const revelar = f => ({ w: f.w, h: f.h, a: f.a, d: (x, y) => puntosEn(f, x, y) });
const aTexto = o => JSON.stringify(o, (k, v) => v instanceof Ed ? { $ed: [v.t, v.c, v.pisar] } : esCaja(v) ? { $caja: foto(v) } : v);
const deTexto = s => JSON.parse(s, (k, v) => v && v.$ed ? Object.assign(new Ed(v.$ed[0]), { c: v.$ed[1], pisar: v.$ed[2] }) : v && v.$caja ? revelar(v.$caja) : v);
let E = { modo: 'MENU', m: {} }; const E_DEF = {};
try { const g = localStorage.getItem(CLAVE_E); if (g) E = Object.assign(E, deTexto(g)); } catch (e) {}
function estado(m, nombre, campos) {
  E_DEF[nombre] = aTexto(Object.fromEntries(campos.map(c => [c, m[c]])));
  const s = E.m[nombre] = Object.assign(deTexto(E_DEF[nombre]), E.m[nombre]);
  // Un objeto que hereda de m (Object.create(GRPH)) guarda lo suyo en sí mismo, no en el estado de m
  for (const c of campos) Object.defineProperty(m, c, { configurable: true, enumerable: true, get() { return s[c]; }, set(v) { if (this === m) s[c] = v; else Object.defineProperty(this, c, { value: v, writable: true, enumerable: true, configurable: true }); } });
  MODOS[nombre] = m; return m;
}
// Los modos armados al vuelo (una tabla de soluciones, un cuadro) no se guardan: queda el primero de la cadena de vuelve que sí
// Un programa que corre desde RUN·MAT vuelve a RUN·MAT
const pantallaActual = () => { for (let m = modo === PRGM && PRGM.v === 'run' && PRGM.src ? PRGM.src : modo, k = 0; m && k < 30; m = m.vuelve, k++) for (const n in MODOS) if (MODOS[n] === m) return n; return 'MENU'; };
const guardarPantalla = () => { try { E.modo = pantallaActual(); localStorage.setItem(CLAVE_E, aTexto(E)); } catch (e) {} };
const olvidarPantalla = () => { for (const n in E_DEF) Object.assign(E.m[n], deTexto(E_DEF[n])); E.modo = 'MENU'; try { localStorage.removeItem(CLAVE_E); } catch (e) {} };
// Listas de funciones, con los nombres y el orden del manual
const L_HYP = [['sinh', 'sinh '], ['cosh', 'cosh '], ['tanh', 'tanh '], ['sinh⁻¹', 'asinh '], ['cosh⁻¹', 'acosh '], ['tanh⁻¹', 'atanh ']];
const L_NUM = [['Abs', 'Abs '], ['Int', 'Int '], ['Frac', 'Frac '], ['Rnd', 'Rnd('], ['Intg', 'Intg ']], L_PROB = [['x!', '!'], 'nPr', 'nCr', 'Ran#'];
const L_CALC = [['d/dx', 'd/dx('], ['d²/dx²', 'd²/dx²('], ['∫dx', '∫('], ['Σ', 'Σ('], ['FMin', 'FMin('], ['FMax', 'FMax('], ['Solve', 'Solve(']];
const L_CPLX = ['i', ['Abs', 'Abs '], ['Arg', 'Arg('], ['Conjg', 'Conjg('], ['ReP', 'ReP('], ['ImP', 'ImP(']], L_ANGL = ['°', ['r', 'ʳ'], ['g', 'ᵍ'], ["'", "'"], ['"', '"'], ['Pol(', 'Pol('], ['Rec(', 'Rec('], ['▶DMS', () => RUN.dms()]];
const L_LIST = ['List ', 'Dim ', 'Seq(', 'Min(', 'Max(', 'Mean(', 'Median(', 'Sum ', 'Prod ', 'Cuml ', 'Percent ', 'Augment(', 'List→Mat('], L_MAT = ['Mat ', 'Dim ', 'Det ', 'Trn ', 'Augment(', ['Ident', 'Identity '], 'List→Mat(', 'Mat→List('];
const L_SYBL = ["'", '"', '~', '=', '≠', '<', '>', '≤', '≥', '[', ']'], L_VWIN = ['Xmin', 'Xmax', 'Xscl', 'Ymin', 'Ymax', 'Yscl'], L_Y = () => D.Y.map((y, i) => [y, i]).filter(([y]) => y.s && y.ty !== 'P' && (!y.ty || y.ty[0] === 'Y')).map(([, i]) => 'Y' + [...String(i + 1)].map(d => SUB[d]).join(''));
const oOPTN = (mas = []) => opciones([[['LIST', L_LIST], ['MAT', L_MAT], ['CPLX', L_CPLX], ['CALC', L_CALC], ['NUM', L_NUM]], [['PROB', L_PROB], ['HYP', L_HYP], ['ANGL', L_ANGL], ['SYBL', L_SYBL]], ...mas]);
const L_VAR = o => { const L = Object.keys(o).filter(k => k[0] !== '$' && o[k]).sort(); return L.length ? L.map(k => [(k + '=' + (typeof o[k] === 'string' ? o[k] : fmt(o[k]))).slice(0, 17), k]) : [['(vacias)', () => {}]]; };
const oVARS = () => { const y = L_Y(); opciones([[['V-WIN', L_VWIN], ['GRPH', y.length ? y : [['(sin Y)', () => {}]]], ['A-Z', L_VAR(D.vars)]]]); };
// Órdenes de programa de STAT, GRPH, DYNA y RECR: están en SHIFT PRGM y en la barra del editor
const L_PRG = () => Object.fromEntries([['STAT', [['DRAW', ['DrawOn', 'DrawOff']], ['GPH', ['S-Gph1 ', 'S-Gph2 ', 'S-Gph3 ']], ['TYPE', OPC_ST], ['MARK', ['Square', 'Cross', 'Dot']], ['CALC', ['1-Variable ', '2-Variable ', ...REGS_ST]]]], ['GRPH', [['SEL', ['G SelOn ', 'G SelOff ', 'T SelOn ', 'T SelOff ']], ['TYPE', ['Y=Type', 'r=Type', 'ParamType', 'X=cType', 'Y>Type', 'Y<Type', 'Y≥Type', 'Y≤Type']], ['STO', ['StoPict ', 'StoGMEM ', 'StoV-Win ']], ['RCL', ['RclPict ', 'RclGMEM ', 'RclV-Win ']]]], ['DYNA', ['D SelOn ', 'D SelOff ', 'D Var ', ['TYPE', ['DynaCon', 'DynaStop']], ['SPEED', ['Stop&Go', 'SlowSpeed', 'NrmSpeed', 'FastSpeed']]]], ['RECR', [['SEL', ['R SelOn ', 'R SelOff ']], ['TYPE', ['aₙType', 'aₙ₊₁Type', 'aₙ₊₂Type']], ['n.aₙ', ['n', ...['ₙ', 'ₙ₊₁', 'ₙ₊₂'].flatMap(q => ['a' + q, 'b' + q, 'c' + q])]]]]]);
const oPRGM = () => opciones([
  [['Prog', 'Prog "'], ['JUMP', ['Lbl ', 'Goto ', 'Isz ', 'Dsz ', '⇒']], ['?', '?'], ['◢', '◢'], ['I/O', ['Locate ', 'Getkey', 'ClrText', 'Send(', 'Receive(']]],
  [['IF', ['If ', 'Then ', 'Else ', 'IfEnd']], ['FOR', ['For ', ' To ', ' Step ', 'Next']], ['WHLE', ['While ', 'WhileEnd', 'Do', 'LpWhile ']], ['CTRL', ['Break', 'Return', 'Stop']], ['LOGIC', ['=', '≠', '>', '<', '≥', '≤', ' And ', ' Or ', 'Not ']]],
  [['CLR', ['ClrText', 'Cls', 'ClrList ', 'ClrMat ', 'Mcl', 'Scl']], ['MODE', ['Fix ', 'Sci ', 'Norm ', 'Eng', 'Deg', 'Rad', 'Gra']], ['DISP', ['DrawStat', 'DrawGraph', 'DrawDyna', ['F-Tbl', ['DispF-Tbl', 'DrawFTG-Con', 'DrawFTG-Plt']], ['R-Tbl', ['DispR-Tbl', 'DrawWeb ', 'DrawR-Con', 'DrawR-Plt', 'DrawRΣ-Con', 'DrawRΣ-Plt']]]], ['MAT', ['Swap ', '*Row ', '*Row+ ', 'Row+ ']], [':', ':']],
  [...['STAT', 'GRPH', 'DYNA', 'RECR'].map(k => [k, L_PRG()[k]]), ['SETUP', [['Coord', ['CoordOn', 'CoordOff']], ['Grid', ['GridOn', 'GridOff']], ['Axes', ['AxesOn', 'AxesOff']], ['Label', ['LabelOn', 'LabelOff']], ['Deriv', ['DerivOn', 'DerivOff']], ['Func', ['FuncOn', 'FuncOff', 'SimulOn', 'SimulOff']], ['Draw', ['G-Connect', 'G-Plot']], ['Back', ['BG-None', 'BG-Pict ']], ['S-Win', ['S-WindAuto', 'S-WindMan']], ['T-Var', ['VarRange', 'VarList ']], ['ΣDisp', ['ΣdispOn', 'ΣdispOff']], 'File ']]]]);
const OPC_ST = ['Scatter', 'xyLine', 'NPPlot', 'Hist', 'MedBox', 'Modified', 'N-Dist', 'Broken', 'Linear', 'Med-Med', 'Quad', 'Cubic', 'Quart', 'Log', 'Exp', 'Power', 'Sinusoid', 'Logistic'], REGS_ST = ['LinearReg ', 'Med-MedLine ', 'QuadReg ', 'CubicReg ', 'QuartReg ', 'LogReg ', 'ExpReg ', 'PowerReg ', 'SinReg ', 'LogisticReg '];
// VARS en el editor de programas: además de leer, sirven como destino de →
const oVARSP = () => opciones([[['V-WIN', [...L_VWIN, 'Tθmin', 'Tθmax', 'Tθptch', 'Xfct', 'Yfct']], ['GRPH', ['Y', 'r', 'Xt', 'Yt', 'X'].map(c => [c, SUBS.map(n => c + n)])], ['STAT', [['X', ['\uE010', 'Σx', 'Σx²', 'xσn', 'xσn\uE015', 'n', 'minX', 'maxX']], ['Y', ['\uE011', 'Σy', 'Σy²', 'Σxy', 'yσn', 'yσn\uE015', 'minY', 'maxY']], ['GRAPH', ['Q₁', 'Med', 'Q₃', 'Mod', 'a', 'b', 'c', 'd', ['e', 'ｅ'], ['r', 'ｒ']]], ['PTS', ['x₁', 'y₁', 'x₂', 'y₂', 'x₃', 'y₃']], ['EST', ['\uE012', 'ŷ']], ['PROB', [['P(', 'Ρ('], ['Q(', 'Ԛ('], ['R(', 'Ʀ('], 't(']]]], ['A-Z', L_VAR(D.vars)]],
  [['DYNA', ['D Start', 'D End', 'D pitch']], ['TABL', ['F Start', 'F End', 'F pitch', 'F Result']], ['RECR', ['R Start', 'R End', 'R Result', ...['a', 'b', 'c'].flatMap(c => ['₀', '₁', '₂', 'ₙStart'].map(q => c + q))]]]]);
// ---------- editor de matrices ----------
const MATS = { nom: 'MATRIZ', i: 0, draw() { txt('Matrix', 1, 0); const p = Math.max(0, Math.min(this.i - 3, 20)); for (let k = 0; k < 6; k++) { const n = String.fromCharCode(65 + k + p), m = D.matrices[n], y = 8 + k * 8, s = k + p === this.i; txt('Mat ' + n + '    :' + (m && m.length ? m.length + '×' + m[0].length : 'None'), 1, y); if (s) invierte(y); } barra(['!EDIT', '!DEL', '!DEL·A', '', '', '!DIM']); },
  key(c) { const n = String.fromCharCode(65 + this.i), m = D.matrices[n]; if (c === 'UP') this.i = (this.i + 25) % 26; if (c === 'DOWN') this.i = (this.i + 1) % 26; if (c === 'EXIT') modo = this.vuelve; if (c === 'F2') { delete D.matrices[n]; guardar(); } if (c === 'F3') stCuadro(['Delete All', 'Matrices?', '  Yes:[EXE]', '  No :[ESC]'], false, () => { for (const k in D.matrices) delete D.matrices[k]; guardar(); modo = this; }); const dim = () => formulario('Dimension m×n', [['m', m ? m.length : 2], ['n', m ? m[0].length : 2]], ([f, q]) => { if (!(f >= 1 && q >= 1 && f <= 99 && q <= 99) || f % 1 || q % 1) throw CAS.MA('Dim ERROR'); D.matrices[n] = Array.from({ length: f }, (_, i) => Array.from({ length: q }, (_, j) => (m && m[i] && m[i][j]) || 0)); this.editar(n); }); if (c === 'F6' || (!m && (c === 'EXE' || c === 'F1'))) dim(); else if (c === 'EXE' || c === 'F1') this.editar(n); },
  editar(n) { const M = D.matrices[n], v = this; tablaEd({ nom: 'MAT ' + n, esq: n, cab: k => String(k + 1), M, vuelve: v, bar: ['', '!EDIT'], F: { F2() { this.edita(); } } }); } };
// ---------- RUN·MAT ----------
const RUN = new Consola();
const fracTxt = q => { const n = q.n < 0n ? -q.n : q.n, g = q.n < 0n ? '-' : ''; return g + (D.mixta && n > q.d ? n / q.d + '⌟' + n % q.d : String(n)) + '⌟' + q.d; };
const aFrac = v => { const q = CAS.ratApprox(v, 99999, 1e-13); return q && q.d !== 1n && String(q.n).length + String(q.d).length <= 10 ? q : null; };
Object.assign(RUN, {
  nom: 'RUN·MAT',
  calc(s) {
    if (/Prog "|[?◢⇒]/.test(s)) { this.pone(s, null); return PRGM.correr('RUN', s); }
    conPos(this.ed, s, () => {
      const x = expan(prefijos(s)); let e, to;
      if (/List |Mat |[{}]|Dim |Seq\(|Sum |Prod |Cuml |Det |Trn |Identity |(?<!F)M(in|ax|ean|edian)\(|Augment\(/.test(x)) return this.listas(s, x);
      ({ e, to } = CAS.parse(x, true)); if (e.t === 'fn' && /^(FM(in|ax)|Pol|Rec)$/.test(e.f)) return this.pares(s, e);
      const v = CAS.ev(e, entorno(), K()); if (v.some(q => !Number.isFinite(q))) throw CAS.MA(); if (v[1] && D.cfg.cplx === 'Real' && !CAS.has(e, 'i') && !Array.isArray(D.ans) && !Object.values(D.vars).some(Array.isArray)) throw CAS.MA('Non-Real ERR');
      const r = v[1] ? v : v[0], eraF = this.frac && s.includes('Ans'); D.ans = r; if (to) D.vars[to] = r; this.frac = false; let b = fmt(r); if ((s.includes('⌟') || eraF) && !v[1] && !s.includes('.')) { const q = aFrac(r); if (q) { b = fracTxt(q); this.frac = true; } } this.pone(s, tb(b)); guardar();
    });
  },
  listas(s, x) { // listas y matrices: las resuelve el intérprete de programas
    const out = [], P = PRGM.host(), h = { vars: P.vars, listas: P.listas, matrices: P.matrices, ventana: P.ventana, grafico: P.grafico, formato: P.formato, formatoModo: P.formatoModo, ans: D.ans, angulo: K(), lee: P.lee, pone: P.pone, formula: P.formula, leeForm: P.leeForm, print: t => out.push(String(t)), printDer: t => out.push(String(t)), locate() {}, cls() {}, getkey: () => 0, programa: () => null };
    const g = BASIC.ejecutar(BASIC.compilar(x), h); let r, t0 = Date.now(); do { r = g.next(); if (Date.now() - t0 > 8000) throw CAS.MA('Time ERROR'); } while (!r.done); if (r.value && r.value.ultimo !== null && r.value.ultimo !== undefined) { D.ans = r.value.ultimo; out.push(fmt(D.ans)); } if (!out.length) out.push('Done');
    const L = out.flatMap(t => t.split('\n')).map(tb), w = Math.max(...L.map(b => b.w)); this.frac = false; this.pone(s, L.length === 1 ? L[0] : { ...vb(L), w }); guardar();
  },
  pares(s, e) {
    const A = e.a, E = entorno(), k = K(), n = i => { if (!A[i]) throw CAS.MA('Arg ERROR'); const v = CAS.evr(A[i], E, k); if (!Number.isFinite(v)) throw CAS.MA(); return v; }; let a, b, N;
    if (e.f === 'Pol') { a = Math.hypot(n(0), n(1)); b = Math.atan2(n(1), n(0)) / k; N = ['r=', 'θ=']; } else if (e.f === 'Rec') { a = n(0) * Math.cos(n(1) * k); b = n(0) * Math.sin(n(1) * k); N = ['X=', 'Y=']; }
    else { const g = e.f === 'FMin' ? -1 : 1, f = CAS.comp(A[0], E, k), i0 = n(1), i1 = n(2), m = 400; if (!(i1 > i0)) throw CAS.MA('Arg ERROR'); let q = i0; for (let i = 1; i <= m; i++) { const x = i0 + (i1 - i0) * i / m; if (g * f(x) > g * f(q)) q = x; } let l = Math.max(i0, q - (i1 - i0) / m), r = Math.min(i1, q + (i1 - i0) / m); for (let i = 0; i < 90; i++) { const u = l + (r - l) * .382, v = l + (r - l) * .618; if (g * f(u) < g * f(v)) l = u; else r = v; } a = (l + r) / 2; const z = Math.round(a * 1e6) / 1e6; if (Math.abs(f(z) - f(a)) < 1e-11 * (1 + Math.abs(f(a)))) a = z; b = f(a); N = ['X=', 'Y=']; }
    const lim0 = v => Math.abs(v) < 1e-14 ? 0 : v; D.ans = lim0(a); this.frac = false; this.pone(s, vb([tb(N[0] + fmt(lim0(a))), tb(N[1] + fmt(lim0(b)))])); guardar();
  },
  dms() { if (this.ed.t.length) this.calc(this.ed.s); const u = this.it[this.it.length - 1]; if (!u || typeof D.ans !== 'number' || aviso) return; const c = Math.round(Math.abs(D.ans) * 360000); if (c > 1e14) return; const g = Math.floor(c / 360000), m = Math.floor(c % 360000 / 6000), q = c % 6000 / 100; u.caja = tb((D.ans < 0 && c ? '-' : '') + g + '°' + m + "'" + q + '"'); },
  verFrac(cambia) { const u = this.it[this.it.length - 1]; if (!u || typeof D.ans !== 'number' || this.ed.t.length) return false; if (cambia) D.mixta = !D.mixta; const q = aFrac(D.ans); if (!q) return true; if (this.frac && !cambia) { u.caja = tb(fmt(D.ans)); this.frac = false; } else { u.caja = tb(fracTxt(q)); this.frac = true; } guardar(); return true; },
  ins(s) { if (s === '⌟' && this.verFrac(false)) return; Consola.prototype.ins.call(this, s); },
  draw() { this.dibujar(); barra(['!MAT']); },
  key(c) { if (c === 'F1') { MATS.vuelve = this; modo = MATS; return; } if (c === 'OPTN') return oOPTN(); if (c === 'VARS') return oVARS(); if (c === 'PRGM') return oPRGM(); if (c === 'FD') return void this.verFrac(true); this.tecla(c); }
});
//@incluir algebra.js

// ---------- formulario de valores ----------
function formulario(tit, campos, listo, extra = {}) { // campos: [nombre, valor]
  const f = { nom: tit, i: 0, ed: null, vuelve: modo, ins(s) { (this.ed = this.ed || new Ed()).ins(s); }, draw() { const cab = extra.cab || [tit], y0 = cab.length * 8, n = 7 - cab.length, an = extra.sep ? 0 : Math.max(...campos.map(c => c[0].length)); cab.forEach((t, k) => txt(t.slice(0, 21), 1, k * 8)); this.p = Math.max(this.i - n + 1, Math.min(this.p || 0, this.i)); for (let k = 0; k < n && k + this.p < campos.length; k++) { const q = k + this.p, y = y0 + k * 8, r = campos[q][0].padEnd(an) + (extra.sep || ':'), x = txt(r, 1, y); if (q === this.i && this.ed) { pintaEd(this.ed, x, y, 1); continue; } txt((campos[q][2] || corto(campos[q][1], 13)).slice(0, 21 - r.length), x, y); if (q === this.i) invierte(y); } barra(extra.barra || ['', '', '', '', '', '!OK']); },
    fija() { if (!this.ed) return true; return intento(() => { const s = this.ed.s; campos[this.i][1] = evalNum(s); if (extra.exacto) campos[this.i][2] = s; this.ed = null; return true; }); },
    key(c) { if (this.ed) { if (c === 'DEL') { this.ed.del(); if (!this.ed.t.length) this.ed = null; return; } if (c === 'LEFT') return this.ed.mover(-1); if (c === 'RIGHT') return this.ed.mover(1); if (c === 'AC' || c === 'EXIT') { this.ed = null; return; } } if (['EXE', 'DOWN', 'UP'].includes(c)) { const h = !!this.ed; if (!this.fija()) return; if (extra.alFijar && h) extra.alFijar(campos, this.i); if (c === 'EXE' && !h && (extra.sale || this.i === campos.length - 1) && !extra.F6) return this.fin(); this.i = c === 'UP' ? Math.max(0, this.i - 1) : Math.min(campos.length - 1, this.i + 1); } else if (c === 'F6' && !extra.F6) { if (this.fija()) this.fin(); } else if (c === 'EXIT') { if (extra.sale) { if (this.fija()) this.fin(); } else modo = this.vuelve; } else if (extra[c]) { if (c === 'F6' && !this.fija()) return; extra[c](campos, this.i, this); this.ed = null; } },
    fin() { modo = this.vuelve; intento(() => listo(campos.map(x => x[1]), campos.map(x => x[2] || String(x[1])))); guardar(); } }; modo = f;
}
// Tabla que se llena celda por celda (EQUA y matrices). o: {nom, tit, cab, esq, M, T, sale, F: {F1: ...}, bar}
function tablaEd(o) {
  const g = { f: 0, c: 0, ed: null, vuelve: modo, ...o, ins(s) { (this.ed = this.ed || new Ed()).ins(s); },
    draw() { const M = this.M; if (this.tit) txt(this.tit, 1, 0); if (this.esq) chico(this.esq, 1, 8); tablaC({ nf: M.length, nc: M[0].length, f: this.f, c: this.c, cab: this.cab, dx: this.dx, hx: this.dx, val: (i, j) => corto(Array.isArray(M[i][j]) ? M[i][j][0] : M[i][j], 6).replace('ᴇ', 'E'), nom: i => String(i + 1) }); if (this.ed) pintaEd(this.ed, 1, 48, 1, this.ed.lineas(20).cu[0]); else { const s = fmt(M[this.f][this.c]); txt(s, W - 1 - s.length * 6, 48); } barra(this.bar); },
    edita() { if (this.ed) return; this.ed = new Ed(this.T && this.T[this.f][this.c] || fmt(this.M[this.f][this.c])); this.ed.c = 0; },
    key(k) { const e = this.ed, M = this.M, nf = M.length, nc = M[0].length; if (e) { if (k === 'DEL') { e.del(); if (!e.t.length) this.ed = null; } if (k === 'LEFT') e.mover(-1); if (k === 'RIGHT') e.mover(1); if (k === 'EXIT' || k === 'AC') this.ed = null; if (k === 'EXE') intento(() => { const s = e.s; M[this.f][this.c] = evalNum(s); if (this.T) this.T[this.f][this.c] = s; this.ed = null; guardar(); if (++this.c === nc) { this.c = 0; this.f = (this.f + 1) % nf; } }); return; }
      if (this.F[k]) return void intento(() => this.F[k].call(this)); if (k === 'EXIT') { modo = this.vuelve; if (this.sale) this.sale(); } if (k === 'UP') this.f = (this.f + nf - 1) % nf; if (k === 'DOWN') this.f = (this.f + 1) % nf; if (k === 'LEFT') this.c = (this.c + nc - 1) % nc; if (k === 'RIGHT' || k === 'EXE') { if (++this.c === nc) { this.c = 0; if (k === 'EXE') this.f = (this.f + 1) % nf; } } } };
  return modo = g;
}
// Soluciones: una columna, con la marcada en grande. R: valores; nom(i): rótulo; h: encabezado
function tablaSol(tit, R, nom, h, vez = []) {
  const an = R.some(v => Array.isArray(v)) ? 56 : 24; modo = { nom: 'SOLUCION', f: 0, vuelve: modo, draw() { txt(tit, 1, 0); tablaC({ nf: R.length, nc: 1, f: this.f, c: 0, an, dx: 1, cab: () => h, nom, val: i => { const v = R[i]; if (!Array.isArray(v)) return corto(v, 6).replace('ᴇ', 'E'); const [a, b] = v.map(x => corto(Math.abs(x), 5).replace('ᴇ', 'E')); return (v[0] ? (v[0] < 0 ? '-' : '') + a : '') + (v[1] < 0 ? '-' : v[0] ? '+' : '') + (Math.abs(v[1]) === 1 ? '' : b) + '\uE037'; } }); if (vez[this.f] > 1) chico('×' + vez[this.f], 24 + an, 18 + 8 * Math.min(this.f, 3)); const s = fmt(R[this.f]); txt(s, W - 1 - s.length * 6, 48); barra(['!REPT']); },
    key(c) { if (c === 'UP') this.f = (this.f + R.length - 1) % R.length; if (c === 'DOWN') this.f = (this.f + 1) % R.length; if (['F1', 'EXIT', 'EXE', 'AC'].includes(c)) modo = this.vuelve; } };
}
// visor de resultados con desplazamiento
function visor(tit, e) { const v = { nom: tit, x: 0, y: 0, apr: false, vuelve: modo, draw() { this.b = this.b || caja(this.apr ? CAS.CMD.approx(e) : e); this.b.d(2 - this.x, 10 - this.y); rect(0, 0, W, 9, 0); txt(tit, 1, 0); barra(['', '', '', '', this.apr ? 'EXACT' : 'DEC', '']); }, key(c) { const mx = Math.max(0, this.b.w + 4 - W), my = Math.max(0, this.b.h - 44); if (c === 'RIGHT') this.x = Math.min(mx, this.x + 18); if (c === 'LEFT') this.x = Math.max(0, this.x - 18); if (c === 'DOWN') this.y = Math.min(my, this.y + 9); if (c === 'UP') this.y = Math.max(0, this.y - 9); if (c === 'F5' || c === 'FD') { this.apr = !this.apr; this.b = null; this.x = this.y = 0; } if (c === 'EXIT' || c === 'EXE' || c === 'AC') modo = this.vuelve; } }; modo = v; }

// ---------- gráficos y tablas ----------
//@incluir graficos.js
//@incluir stat.js
//@incluir dyna.js
//@incluir recur.js
//@incluir conics.js
//@incluir memory.js
//@incluir enlace.js
//@incluir difeq.js
//@incluir ordenes.js
//@incluir run.js

// ---------- ecuaciones ----------
const eqNum = e => { const v = CAS.ev(e, entorno(), K()); return Math.abs(v[1]) > 1e-13 * Math.max(1, Math.abs(v[0])) ? [Math.abs(v[0]) < 1e-14 ? 0 : v[0], v[1]] : v[0]; };
const EQUA = {
  nom: 'EQUATION', draw() { ['Equation', '', '', 'Select Type', 'F1:Simultaneous', 'F2:Polynomial', 'F3:Solver'].forEach((s, i) => txt(s, 1, i * 8)); barra(['!SIML', '!POLY', '!SOLV']); },
  key(c) {
    const otro = (t, m, f) => pedir(t, s => { const n = evalNum(s); if (n % 1 || n < 2 || n > m) throw CAS.MA('Arg ERROR'); f(n); });
    if (c === 'F1') { const sis = n => this.tabla('Sim', n, n, n + 1, (n < 4 ? ['aₙX+bₙY=Cₙ', 'aₙX+bₙY+CₙZ=dₙ'][n - 2] : 'aₙX₁+bₙX₂+···=' + (n < 26 ? 'abcdefghijklmnopqrstuvwxyz'[n] : 'k') + 'ₙ').replaceAll('ₙ', '\uE038'), (M, tit) => { const r = CAS.gauss(M.map(f => f.slice())); if (!r) throw CAS.MA(); eqGuarda('Sim', M, r); tablaSol(tit, r.map(eqNum), i => n > 5 ? 'X' + (i + 1) : 'XYZTU'[i]); }); opciones([[...[2, 3, 4, 5, 6].map(n => [String(n), () => sis(n)]), ['n', () => otro('Unknowns(2-30)?', 30, sis)]]].map(p => p.slice(0, 6))); }
    if (c === 'F2') { const pol = n => this.tabla('Ply', n, 1, n + 1, n === 2 ? 'aX²+bX+c=0' : n === 3 ? 'aX³+bX²+cX+d=0' : 'aX^' + n + '+bX^' + (n - 1) + '+···=0', (M, tit) => { const X = CAS.S('X'), L = M[0]; if (CAS.is0(L[0])) throw CAS.MA(); const R = CAS.solve(CAS.add(...L.map((k, i) => CAS.mul(k, i === n ? CAS.N(1) : CAS.pow(X, CAS.N(n - i))))), X), S = (R.t === 'list' ? R.a : [R]).map(r => r.t === '=' ? r.r : r).map(e => [e, eqNum(e)]).sort(([, a], [, b]) => { const [p, q] = [a, b].map(v => Array.isArray(v) ? v : [v, 0]); return !!p[1] - !!q[1] || q[0] - p[0] || q[1] - p[1]; }).map(v => v[0]); eqGuarda('Ply', [L], S); const N = S.map(eqNum), U = [], V = []; N.forEach(v => { const k = U.findIndex(u => String(u) === String(v)); if (k < 0) { U.push(v); V.push(1); } else V[k]++; }); if (U.length === 1 && n > 1) V[0] = n; tablaSol(tit, U, i => String(i + 1), 'X', V); }); opciones([[['2', () => pol(2)], ['3', () => pol(3)], ['n', () => otro('Degree(2-30)?', 30, pol)]]]); }
    if (c === 'F3') pedir('Eq:', s => this.resolver(s), this.eq || ''); if (c === 'EXIT') ir(MENU);
  },
  // Tabla de coeficientes; se guardan los textos para operar exacto
  tabla(tipo, n, nf, nc, tit, f) { const k = tipo + n, C = D.eqcoef = D.eqcoef || {}, T = C[k] = C[k] || Array.from({ length: nf }, () => Array(nc).fill('0')), M = T.map(q => q.map(s => { try { return evalNum(s); } catch (e) { return 0; } })), cero = () => T.forEach((q, i) => q.forEach((_, j) => { q[j] = '0'; M[i][j] = 0; }));
    tablaEd({ nom: 'COEF', dx: 1, tit, cab: j => j < 4 ? '\uE033\uE034\uE035\uE036'[j] : j < 26 ? 'abcdefghijklmnopqrstuvwxyz'[j] : String(j + 1), M, T, bar: ['!EDIT', '!DEL·A', '!CLR', '', '', '!SOLV'], F: { F1() { this.edita(); }, F2() { const g = this; stCuadro(['Delete All?', '', '  Yes:[EXE]', '  No :[ESC]'], false, () => { cero(); guardar(); modo = g; }); }, F3() { cero(); guardar(); }, F6: () => f(T.map(q => q.map(s => this.ex(s))), tit) } }); },
  resolver(s) { // Solver: tabla de variables, F6 despeja la que está marcada
    this.eq = s; let { e } = CAS.parse(expan(s), true); if (e.t !== '=') e = { t: '=', l: e, r: CAS.F(0) }; const V = [...CAS.syms(e)].filter(v => /^[A-Zrθ]$/.test(v)); if (!V.length) throw CAS.MA('Var ERROR');
    formulario('Eq:' + s, [...V.map(v => ['  ' + v, typeof D.vars[v] === 'number' ? D.vars[v] : 0]), ['Upper', 9e99], ['Lower', -9e99]], () => {}, { sep: '=', barra: ['', '', '', '', '', '!SOLV'], F6: (C, i) => { if (i >= V.length) return; intento(() => {
      const E = entorno(); C.slice(0, V.length).forEach((x, k) => { E[V[k]] = D.vars[V[k]] = x[1]; }); const u = V[i], hi = C[V.length][1], lo = C[V.length + 1][1], f = (q, x) => CAS.evr(q, { ...E, [u]: x }, K()), F = x => f(e.l, x) - f(e.r, x); let x = NaN;
      for (const x0 of [C[i][1], 1, -1, 10, -10, .1, 100, 1000]) { let a = Math.max(lo, Math.min(hi, x0)); for (let k = 0; k < 80; k++) { const h = 1e-6 * Math.max(1, Math.abs(a)), y = F(a), d = (F(a + h) - F(a - h)) / (2 * h); if (y === 0 || !d || !Number.isFinite(y)) break; const n = a - y / d; if (Math.abs(n - a) <= 1e-14 * Math.max(1, Math.abs(n))) { a = n; break; } a = n; } if (Math.abs(F(a)) < 1e-8 * (1 + Math.abs(f(e.l, a)))) { x = a; break; } }
      if (Number.isNaN(x)) throw CAS.MA("Can't Solve"); if (x < lo || x > hi) throw CAS.MA('Out of Range'); x = +x.toPrecision(14); D.vars[u] = D.ans = x; C[i][1] = x; C[i][2] = undefined; guardar(); const q = ['Eq:' + s, '   ' + u + '=' + fmt(x), 'Lft=' + fmt(f(e.l, x)), 'Rgt=' + fmt(f(e.r, x))]; modo = { nom: 'SOLUCION', vuelve: modo, draw() { q.forEach((t, k) => txt(t.slice(0, 21), 1, k * 8)); barra(['!REPT']); }, key(c) { if (['F1', 'EXIT', 'EXE', 'AC'].includes(c)) modo = this.vuelve; } }; }); } });
  }, ex(s) { try { const e = CAS.parse(s).e; if (!CAS.syms(e).size) return e; } catch (x) {} return CAS.F(evalNum(s)); }
};

// ---------- programas ----------
const COD = { F1: 79, F2: 69, F3: 59, F4: 49, F5: 39, F6: 29, SHIFT: 78, CTRL: 68, OPTN: 58, MENU: 48, LEFT: 38, UP: 28, ALPHA: 77, VARS: 67, POW: 57, EXIT: 47, DOWN: 37, RIGHT: 27, XTT: 76, LOG: 66, LN: 56, SIN: 46, COS: 36, TAN: 26, FRAC: 75, SQ: 65, LPAR: 55, RPAR: 45, COMMA: 35, STO: 25, N7: 74, N8: 64, N9: 54, DEL: 44, N4: 73, N5: 63, N6: 53, MUL: 43, DIV: 33, N1: 72, N2: 62, N3: 52, ADD: 42, SUB: 32, N0: 71, DOT: 61, EXP: 51, NEG: 41, EXE: 31 };
const PRGM = {
  nom: 'PROGRAM', v: 'lista', i: 0, get L() { return FICHA.nombres(D.prog); }, ins(s) { if (this.v === 'ed') this.ed.ins(s); else if (this.v === 'run' && this.inp) this.inp.ins(s); },
  draw() {
    if (this.v === 'lista') { txt('Lista de programa', 1, 0); const L = this.L; this.i = Math.max(0, Math.min(this.i, L.length - 1)); const p = Math.max(0, Math.min(this.i - 3, L.length - 6)); for (let k = 0; k < 6 && k + p < L.length; k++) { const y = 8 + k * 8, q = L[k + p]; txt(' ' + q.slice(0, 8).padEnd(10) + ((D.clave || {})[q] ? '* :' : '  :') + String(FICHA.ocupa(D.prog[q])).padStart(6), 1, y); if (!k && p || k === 5 && k + p < L.length - 1) txt(k ? '↓' : '↑', 121, y); if (k + p === this.i) invierte(y); } if (!L.length) txt('No Programs', 31, 24); barra(this.pg ? ['!SRC', '!REN', '', '', '', '!▷'] : ['!EXE', '!EDIT', '!NEW', '!DEL', '!DEL·A', '!▷']); }
    else if (this.v === 'ed') { txt('======' + this.n.padEnd(8) + '======', 1, 0); const cu = this.ed.lineas().cu[0]; this.top = Math.max(cu - 5, Math.min(this.top || 0, cu)); pintaEd(this.ed, 1, 8, 6, this.top); barra(this.pg ? ['GRPH', 'DYNA', 'RECR', '', '', '!▷'] : ['JUMP', '!SRC', 'MAT', 'STAT', 'LIST', '!▷']); }
    else { if (this.graf.draw) { this.graf.draw(); rect(0, 56, W, 8, 0); } else if (this.graf) ponG(this.gb); else { this.T.forEach((l, j) => fila(l, j * 8)); } if (this.inp) { const n = this.inp.lineas().L.length, y = Math.min(this.cy * 8, 64 - n * 8); rect(0, y, W, n * 8, 0); pintaEd(this.inp, 1, y, n); } if (this.pausa) { if (parpadeo) txt('◢', 122, 56, 1); } }
  },
  // Las teclas de contestar un ? o un ◢ no le quedan a Getkey
  key(c, id) { // en 'run', las flechas recorren la tabla o los resultados que estén a la vista
    if (this.v === 'run') { if (c === 'AC') { this.fin('Break'); return; } if (this.graf.key && !this.inp && /^(UP|DOWN|LEFT|RIGHT)$/.test(c)) return this.graf.key(c); if (this.inp) { const e = this.inp; if (c === 'EXE') { const s = e.s; this.inp = null; this.gk = 0; this.wr(s); this.sig(s); } else if (c === 'DEL') e.del(); else if (c === 'LEFT') e.mover(-1); else if (c === 'RIGHT') e.mover(1); } else if (this.pausa && c === 'EXE') { this.pausa = false; this.gk = 0; this.sig(); } else if (this.acabo) { if (this.src) { this.v = 'lista'; this.graf = false; modo = this.src; this.src = null; } else if (c === 'EXE') this.correr(this.n); else if (c === 'EXIT') { this.v = 'lista'; this.graf = false; } } return; }
    if (this.v === 'ed') { const e = this.ed, m = { DEL: () => e.del(), LEFT: () => e.mover(-1), RIGHT: () => e.mover(1), UP: () => e.vert(-1), DOWN: () => e.vert(1), EXE: () => e.ins('\n'), INS: () => e.pisar = !e.pisar, EXIT: () => { this.salvar(); this.v = 'lista'; }, F1: () => abrirF(0, [['TOP', () => { e.c = 0; }], ['BOTTOM', () => { e.c = e.t.length; }]]), F2: () => pedirT('Search For Text', s => { const T = e.t, k = [...T.keys()].map(i => (i + e.c + 1) % T.length).find(i => T.slice(i).join('').startsWith(s)); if (k === undefined) throw CAS.MA('Not Found'); e.c = k; }), F3: () => abrirF(2, ['Swap ', '*Row ', '*Row+ ', 'Row+ ']), F4: () => abrirF(3, L_PRG().STAT), F5: () => abrirF(4, ['SortA(', 'SortD(']), F6: () => { this.pg = 1; }, OPTN: () => oOPTN([M_GRAF]), VARS: oVARSP, PRGM: oPRGM }; if (this.pg) Object.assign(m, { F1: () => abrirF(0, L_PRG().GRPH), F2: () => abrirF(1, L_PRG().DYNA), F3: () => abrirF(2, L_PRG().RECR), F4: null, F5: null, F6: () => { this.pg = 0; } }); if (m[c]) m[c](); return; }
    const n = this.L[this.i], m = { UP: () => this.i = (this.i + this.L.length - 1) % (this.L.length || 1), DOWN: () => this.i = (this.i + 1) % (this.L.length || 1), F1: () => n && this.correr(n), EXE: () => n && this.correr(n), F2: () => n && this.pideClave(n), F6: () => { this.pg = !this.pg; }, F5: () => this.L.length && stCuadro(['Delete All', 'Programs?', '  Yes:[EXE]', '  No :[ESC]'], false, () => { D.prog = {}; D.clave = {}; guardar(); modo = this; }), F3: () => pedirN('Program Name', (s, k) => { if (!(s in D.prog)) { D.prog[s] = ''; if (k) (D.clave = D.clave || {})[s] = k; } this.pideClave(s); }, '', true), F4: () => n && stCuadro(['Delete Program?', '', '  Yes:[EXE]', '  No :[ESC]'], false, () => { delete D.prog[n]; if (D.clave) delete D.clave[n]; guardar(); modo = this; }), EXIT: () => ir(MENU) }; if (this.pg && c === 'F1') { pedirN('Search For Program', s => { const k = this.L.findIndex(q => q.startsWith(s)); if (k < 0) throw CAS.MA('Not Found'); this.i = k; }); return; } if (this.pg && c === 'F2') { if (!n) return; pedirN('Rename', s => { if (s in D.prog && s !== n) throw CAS.MA('Already Exists'); const t = D.prog[n], q = (D.clave || {})[n]; delete D.prog[n]; D.prog[s] = t; if (q) { delete D.clave[n]; D.clave[s] = q; } guardar(); }, n); return; } if (this.pg && /F[345]/.test(c)) return; if (m[c]) m[c]();
  },
  pideClave(n) { const q = (D.clave || {})[n]; if (!q) return this.editar(n); pedirN('Program Name', s => { if (s !== q) throw CAS.MA('Mismatch'); this.editar(n); }, '', false, n); },
  editar(n, pos) { this.n = n; this.ed = new Ed(D.prog[n]); this.ed.c = 0; if (pos > 1) { let l = 1; const k = this.ed.t.findIndex(t => t === '\n' && ++l === pos); if (k >= 0) this.ed.c = k + 1; } this.top = this.pg = 0; this.v = 'ed'; }, salvar() { if (this.v === 'ed') { D.prog[this.n] = this.ed.s; guardar(); } },
  sube() { while (this.cy >= 8) { this.T.shift(); this.T.push(Array(21).fill(' ')); this.cy--; } },
  wr(s, der) { this.graf = false; s = String(s); const L = s.match(/[^\n]{1,21}/g) || ['']; for (let l of L) { this.sube(); if (der) l = l.padStart(21); this.T[this.cy] = [...l.padEnd(21)].map(celda); this.cy++; } this.sube(); },
  host() { const P = this, g = f => (...a) => { enImagen(P.gb, () => f(...a)); P.graf = true; }, seg = (x1, y1, x2, y2) => linea(lim(pxX(x1)), lim(pxY(y1)), lim(pxX(x2)), lim(pxY(y2)));
    return { ...hostModos(P, g), enlace: !!enlS, color: c => colorProg(c), get complejo() { return !!(D.cfg && D.cfg.cplx && D.cfg.cplx !== 'Real'); }, vars: D.vars, get ans() { return D.ans; }, set ans(v) { D.ans = v; }, get angulo() { return K(); }, set angulo(v) { D.ang = v === 1 ? 'Rad' : v > .0165 ? 'Deg' : 'Gra'; }, listas: D.listas, matrices: D.matrices, print: s => P.wr(s), printDer: s => P.wr(s, true), locate(c, f, s) { P.graf = false; [...String(s)].forEach((ch, i) => { if (f >= 1 && f <= 8 && c + i >= 1 && c + i <= 21) P.T[f - 1][c + i - 1] = celda(ch); }); }, cls() { P.graf = false; P.T = Array.from({ length: 8 }, () => Array(21).fill(' ')); P.cy = 0; }, getkey() { const k = P.gk; P.gk = 0; return k || 0; }, programa: n => D.prog[n] ?? null, ventana: D.vw, formato: v => fmt(v), formatoModo(m, n) { D.disp = m === 'Eng' ? (enEng() ? D.disp.replace('/E', '') : D.disp + '/E') : conEng(m === 'Norm' ? 'Norm' + (n === 1 ? 1 : 2) : m + (n ?? 4)); },
      grafico: { ...trazosProg(P, g), cls: g(() => { cls(); ejes(); }), punto: g((x, y, m) => { const i = Math.round(pxX(x)), j = Math.round(pxY(y)); if (i < 127 && j < 63) px(i, j, m); }), pixel: g((f, c, m) => { if (f >= 1 && f <= 63 && c >= 1 && c <= 127) px(c - 1, f - 1, m); }), linea: g(seg), circulo: g((x, y, r) => { let a = x + r, b = y; for (let k = 1; k <= 72; k++) { const t = k * Math.PI / 36, c = x + r * Math.cos(t), d = y + r * Math.sin(t); seg(a, b, c, d); a = c; b = d; } }), funcion: g(f => curva(x => { try { return f(x); } catch (e) { return NaN; } })), texto: g((f, c, s) => { s = String(s); for (let y = f - 1; y < Math.min(63, f + 5); y++) for (let x = c - 1; x < Math.min(127, c - 1 + 4 * s.length); x++) px(x, y, 0); chico(s, c - 1, f - 1); }), vertical: g(x => seg(x, D.vw.ymin, x, D.vw.ymax)), horizontal: g(y => seg(D.vw.xmin, y, D.vw.xmax, y)), mostrar() { P.graf = P.nuevo = true; } } };
  },
  correr(n, fuente) { this.fuente = fuente; this.src = fuente ? RUN : null; if (fuente) modo = this; this.n = n; this.v = 'run'; this.T = Array.from({ length: 8 }, () => Array(21).fill(' ')); this.cy = 0; colorProg(); this.gb = nuevaLCD(); this.graf = this.pausa = this.acabo = false; this.inp = null; this.gk = 0; this.quieto = false; this.t0 = performance.now(); const s = LCD.slice(); cls(); ejes(); this.gb.set(LCD); LCD.set(s); try { this.gen = BASIC.ejecutar(BASIC.compilar(fuente || D.prog[n]), this.host()); } catch (e) { return this.err(e); } this.sig(); },
  err(e) { if (!e.casio) console.error(e); this.gen = null; enlSuelta(this); this.inp = null; this.pausa = false; const l = e.linea, n = e.programa && D.prog[e.programa] !== undefined ? e.programa : this.n; aviso = (e.casio ? e.message : 'Error interno') + (l ? ' L' + l : ''); if (this.src && n === 'RUN') { this.v = 'lista'; modo = this.src; this.src = null; return; } this.src = null; this.editar(n, l || 1); },
  // Corre a toda velocidad, sin esperas por Getkey; cada 25 ms suelta el control para dibujar y leer el teclado.
  // Con un dibujo recién terminado lo suelta en el Getkey, así se ve entero y no a medio hacer; en la 3.0, que tarda más, lo espera hasta un cuarto de segundo
  sig(v, falla) { const g = this.gen; if (!g) return; clearTimeout(this.tm); let r; const t0 = performance.now(); try { do { r = falla ? g.throw(falla) : g.next(v); v = falla = undefined; } while (!r.done && (r.value.t === 'tick' || r.value.t === 'espera') && performance.now() - t0 < (r.value.t === 'espera' && this.nuevo ? 10 : 25)); if (FXV > 2 && this.nuevo && !r.done && r.value.t === 'tick' && performance.now() - (this.tn = this.tn || t0) < 250) { this.tm = setTimeout(() => this.sig(), 0); return; } this.nuevo = false; this.tn = 0; } catch (e) { this.err(e); redibujar(); return; } if (r.done) { const u = r.value && r.value.ultimo; if (u !== null && u !== undefined && !this.graf) this.wr(fmt(u), true); else if (!this.graf) this.wr('Done', true); this.gen = null; enlSuelta(this); this.acabo = true; guardar(); } else { const e = r.value; if (e.t === 'input') { this.graf = false; if (e.error) aviso = e.error; this.wr((e.texto || '') + '?'); this.inp = new Ed(); } else if (e.t === 'pausa') this.pausa = true; else if (e.t === 'enlace') enlOrden(this, g, e).then(x => { if (this.gen === g) this.sig(x); }, x => { if (this.gen === g) this.sig(undefined, x); }); else { this.quieto = e.t === 'demora' && e.ms > 0; this.tm = setTimeout(() => this.sig(), e.t === 'demora' ? e.ms : 0); } } redibujar(); },
  fin(m) { clearTimeout(this.tm); enlSuelta(this); if (this.src && !this.gen) { this.v = 'lista'; this.graf = false; modo = this.src; this.src = null; return; } if (this.gen) { this.gen = null; this.inp = null; this.pausa = false; this.graf = false; this.wr(m); this.acabo = true; } else { this.v = 'lista'; this.graf = false; } }
};

// ---------- configuración y menú principal ----------
// SET UP a pantalla completa: ▲▼ elige el renglón y F1–F6 el valor
const ONOFF = [['On', 'On'], ['Off', 'Off']], cfg = (k, n, V) => ({ n, v: () => D.cfg[k], ops: V.map(([r, v]) => ['!' + r, () => { D.cfg[k] = v; }]) });
const F_ANG = ang => ({ n: 'Angle', v: () => D.ang, ops: ang.map(a => ['!' + a, () => { D.ang = a; }]) }), F_DISP = { n: 'Display', v: () => D.disp, ops: [['!Fix', f => abrirF(f, Array.from({ length: 10 }, (_, i) => ['Fix' + i, () => { D.disp = conEng('Fix' + i); guardar(); }]))], ['!Sci', f => abrirF(f, Array.from({ length: 10 }, (_, i) => ['Sci' + i, () => { D.disp = conEng('Sci' + (i || 10)); guardar(); }]))], ['!Norm', () => { D.disp = conEng(/^Norm1/.test(D.disp) ? 'Norm2' : 'Norm1'); }]] };
const F_DISPE = { ...F_DISP, ops: [...F_DISP.ops, ['!Eng', () => { D.disp = enEng() ? D.disp.replace('/E', '') : D.disp + '/E'; }]] };
const F_BASE = { n: 'Mode', v: () => D.base, ops: ['Comp', 'Dec', 'Hex', 'Bin', 'Oct'].map(b => ['!' + b, () => { D.base = b; }]) }, F_TIPO = { n: 'Func Type', v: () => ({ P: 'Param', 'X=': 'X=c' })[D.tipo] || D.tipo, ops: [['Y=', 'Y='], ['r=', 'r='], ['PARM', 'P'], ['X=c', 'X='], ['Y>', 'Y>'], ['Y<', 'Y<'], ['Y≥', 'Y≥'], ['Y≤', 'Y≤']].map(([r, t]) => ['!' + r, () => { D.tipo = t; }]) };
const F_GRAF = [cfg('draw', 'Draw Type', [['Con', 'Connect'], ['Plot', 'Plot']]), cfg('deriv', 'Derivative', ONOFF)], F_EJES = [cfg('coord', 'Coord', ONOFF), cfg('grid', 'Grid', ONOFF), cfg('axes', 'Axes', ONOFF), cfg('label', 'Label', ONOFF)];
// La lista se corre sólo cuando la marca llega al borde; con más de seis valores, ▷ muestra los demás
const SETUP = { nom: 'SET UP', i: 0, p: 0, pg: 0, ops() { const o = this.F[this.i].ops; return o.length <= 6 ? o : [...Object.assign(Array(5).fill(null), o.slice(this.pg * 5, this.pg * 5 + 5)), ['!▷', () => { this.pg ^= 1; }]]; }, draw() { const p = this.p = Math.max(this.i - 6, Math.min(this.p, this.i)); for (let k = 0; k < 7 && k + p < this.F.length; k++) { const f = this.F[k + p], y = k * 8, s = k + p === this.i; if (s) rect(0, y, W, 8, 1); txt(f.n.padEnd(12) + ':' + f.v(), 1, y, s ? 0 : 1); } if (p + 7 < this.F.length) txt('↓', 121, 48); if (p) txt('↑', 121, 0); barra(this.ops().map(o => o ? o[0] : '')); }, key(c) { const n = this.F.length; if (c === 'UP' || c === 'DOWN') this.pg = 0; if (c === 'UP') this.i = (this.i + n - 1) % n; if (c === 'DOWN') this.i = (this.i + 1) % n; if (/^F\d/.test(c)) { const k = +c[1] - 1, o = this.ops()[k]; if (o) { o[1](k); guardar(); } } if (c === 'EXIT' || c === 'EXE') { modo = this.vuelve; if (modo === GRAF) GRAF.pinta(); } } };
const setup = () => { if (modo === SETUP) return; let b = modo; while (b.vuelve) b = b.vuelve; const cas = b === ALG || b === ALGB || b === TUTOR; SETUP.F = b.setup ? b.setup() : cas ? [...(b === ALG ? [{ ...F_ANG(['Deg', 'Rad']), v: () => D.ang === 'Deg' ? 'Deg' : 'Rad' }] : []), ...(b === ALGB ? [] : [cfg('resp', 'Answer Type', [['Real', 'Real'], ['Cplx', 'Cplx']])]), F_DISP] : b === GRPH ? [...F_GRAF, F_ANG(['Deg', 'Rad', 'Gra']), ...F_EJES, F_DISPE] : [...(b === RUN ? [F_BASE, F_TIPO] : []), ...F_GRAF, F_ANG(['Deg', 'Rad', 'Gra']), cfg('cplx', 'Complex Mode', [['Real', 'Real'], ['a+bi', 'a+bi'], ['r·eθi', 'r·e^θi']]), ...F_EJES, F_DISPE]; SETUP.i = SETUP.p = SETUP.pg = 0; SETUP.vuelve = modo; capa = null; modo = SETUP; };
const SYS = { nom: 'SYSTEM', draw() { ['System Manager', '', 'Simulador FX ' + FXV + '.0', 'no oficial', 'Angle   :' + D.ang, 'Display :' + D.disp].forEach((s, i) => txt(s, 1, i * 8)); barra(['!MEM', '!SETUP', '', '', '', '!RSET']); }, key(c) { if (c === 'F1') return memUso.abrir(SYS); if (c === 'F2') setup(); if (c === 'F6') abrir('RESET ALL?', [['No', () => {}], ['Si, todo', () => { D = DEF(); while (D.Y.length < 20) D.Y.push({ s: '', on: true }); D.prog = { ...BASIC.EJEMPLOS }; RUN.it = []; ALG.limpiar(); ALGB.limpiar(); guardar(); }]]); if (c === 'EXIT') ir(MENU); } };
// Menú principal con la numeración de la calculadora. Los que tienen null no están hechos.
//@incluir iconos.js
const APPS = [['RUN·MAT', RUN], ['STAT', () => STAT], ['GRPH·TBL', GRPH], ['DYNA', () => DYNA], ['RECUR', () => RECUR], ['CONICS', () => CONICS], ['EQUA', EQUA], ['PRGM', PRGM], ['CAS', () => ALG], ['ALGEBRA', () => ALGB], ['TUTOR', () => TUTOR], ['LINK', () => LINK], ['MEMORY', () => MEMORY], ['SYSTEM', SYS], ['DIFF EQ', () => DIFEQ]];
let mapa = (s, w, x, y) => { const c = Math.ceil(w / 4); for (let k = 0; k < s.length; k++) for (let b = 0, v = parseInt(s[k], 16); b < 4; b++) if (v >> (3 - b) & 1) px(x + (k % c) * 4 + b - (c * 4 - w), y + Math.floor(k / c)); };
const MENU = { nom: 'MENU', i: 0, f: 0, draw() { // tres filas a la vista, como la calculadora; f es la primera
  const r = this.i >> 2, tot = Math.ceil(APPS.length / 4); this.f = Math.min(r, Math.max(this.f, r - 2)); mapa(TIT_MENU, 128, 0, 0);
  APPS.forEach((_, k) => { const f = (k >> 2) - this.f; if (f < 0 || f > 2) return; const x = (k % 4) * 30, y = 7 + f * 19; zona(x, y, 30, 19, () => this.entra(k)); mapa(ICONOS[k], 29, x + 1, y + 1); if (k === this.i) for (let a = 0; a < 30; a++) for (let b = 0; b < 19; b++) px(x + a, y + b, -1); });
  if (this.f + 3 < tot) txt('↓', 121, 56); if (this.f) txt('↑', 121, 8); },
  entra(i) { this.i = i; let m = APPS[i][1]; if (!m) { aviso = 'No incluido'; return; } if (typeof m === 'function') m = m(); ir(m); },
  ins(s) { let k = /^[1-9]$/.test(s) ? +s - 1 : 'ABCDEF'.includes(s) ? 9 + 'ABCDEF'.indexOf(s) : LETRA.slice(0, 6).indexOf(s); if (k >= 0 && !/^[1-9A-F]$/.test(s)) k += 9; if (k >= 0) this.entra(k); }, key(c) { const n = APPS.length, i = this.i; if (c === 'LEFT') this.i = (i + n - 1) % n; if (c === 'RIGHT') this.i = (i + 1) % n; if (c === 'UP') this.i = i > 3 ? i - 4 : i; if (c === 'DOWN') this.i = Math.min(n - 1, i + 4); if (c === 'EXE') this.entra(i); } };
const ir = m => { PRGM.salvar(); menu = capa = null; preg = null; GRPH.origen = null; if (modo === PRGM && PRGM.gen) PRGM.fin('Break'); if (m === PRGM) { PRGM.v = 'lista'; PRGM.i = 0; PRGM.graf = false; } modo = m; };

// ---------- entrada ----------
// Cuadradito de «calculando», arriba a la derecha: parpadea mientras corre un programa y queda fijo durante una cuenta con EXE
let ocupado = false, cola = null;
const calculando = () => ocupado || (modo === PRGM && PRGM.v === 'run' && PRGM.gen && !PRGM.inp && !PRGM.pausa && !PRGM.quieto && (performance.now() - PRGM.t0) % 600 < 400);
function redibujar() {
  zonas = []; cls(); if (encendida) { modo.draw(); if (preg) { zona(0, 0, W, H); pintaPreg(preg); } if (menu) pintaMenu(); if (aviso) { const s = aviso.replace(/^\w+ ERROR/, q => AVISOS[q] || q), w = Math.max(111, Math.min(W - 1, s.length * 6 + 5)), x = Math.min(8, W - 1 - w); zona(0, 0, W, H, () => { aviso = null; }); rect(x + 1, 4, w, 41, 1); marco(x, 3, w, 41); txt(s, x + Math.max(3, (w - s.length * 6) >> 1), 16); txt('Presione:[ESC]', 18, 32); } if (shift && (modo.ed === undefined || !modo.ed)) { rect(123, 0, 5, 7, 1); chico('S', 124, 1, 0); } if (ctrl) { rect(123, 0, 5, 7, 1); chico('C', 124, 1, 0); } if (cartel) { const w = cartel.length * 4 + 5; rect(W - w, 0, w, 7, 1); chico(cartel, W - w + 3, 1, 0); } if (calculando()) { rect(121, 0, 7, 7, 0); rect(122, 0, 5, 6, 1); } } volcar();
}
// Funciones de CTRL y SHIFT que valen en cualquier modo
let cartel = '', clip = '';
const avisar = s => { cartel = s; setTimeout(() => { cartel = ''; redibujar(); }, 900); };
const textoCopia = () => { const e = preg ? preg.ed : modo === PRGM ? (PRGM.v === 'ed' ? PRGM.ed : PRGM.v === 'run' ? PRGM.inp : null) : modo.ed; if (e && e.t.length) return e.s; if (modo.res && modo.res.s) return modo.res.s; if (modo === RUN && RUN.it.length) return fmt(D.ans); return modo === GRPH ? D.Y[GRPH.i].s : ''; };
const pegar = s => trozos(s.replace(/\r/g, '')).forEach(t => { if (t !== '\n' || (PRGMed() && !preg)) insertar(t); });
const CATALOGO = [...CATAL.filter(t => t !== '⁻¹' && t.length > 1), '!', '°', '∞', 'π', 'θ', 'i'].sort((a, b) => a.localeCompare(b, 'es'));
const GLOBAL = {
  COPY() { const s = textoCopia(); if (!s) return; clip = s; if (window.Android) Android.copiar(s); else try { navigator.clipboard.writeText(s).catch(() => {}); } catch (e) {} avisar('COPY'); },
  PASTE() { const s = (window.Android && Android.pegar()) || clip; if (s) pegar(s); },
  CATCAL() { // una tecla por letra; cada una abre su lista
    const G = {}, pon = (k, x) => { (G[k] = G[k] || []).push(x); }, cl = []; const vis = new Set(); for (const t of CATALOGO) { if (vis.has(t.trim()) || /[₀-₉ₙ]/.test(t)) continue; vis.add(t.trim()); if (/^Clr./.test(t)) { cl.push([t.slice(3).trim(), t]); continue; } const c = t[0].toUpperCase(); pon(!/[A-Z]/.test(c) ? 'SYBL' : c === 'C' ? (/^co/i.test(t) ? 'Co~' : 'C~') : c, t); }
    if (cl.length) (G['C~'] = G['C~'] || []).push(['CLR', cl]); const ini = x => (Array.isArray(x) ? x[0] : x).toLowerCase(); if (G['C~']) G['C~'].sort((a, b) => ini(a).localeCompare(ini(b)));
    const K = ['A', 'B', 'C~', 'Co~', 'D', ...'EFGHIKLMNOPQRSTUVWXYZ', 'SYBL'].filter(k => G[k] || k < 'Q' && k.length === 1 && k !== 'K'), P = []; while (K.length) P.push(K.splice(0, 5).map(k => [k, G[k] || []])); menu = null; opciones(P); },
  HCOPY() { const f = paraCopiar(); setTimeout(() => { if (window.Android) { avisar(Android.imagen(f.toDataURL('image/png').split(',')[1]) ? 'H-COPY' : 'ERROR'); return redibujar(); } f.toBlob(async b => { let r = 'H-COPY'; if (escritorio) r = await escritorio('guardar', { nombre: 'pantalla-fx' + FXV + '.png', datos: [...new Uint8Array(await b.arrayBuffer())] }).then(() => r, () => 'ERROR'); else bajaBlob('pantalla-fx' + FXV + '.png', b); avisar(r); redibujar(); }); }, 30); }
};
const quit = () => { capa = null; if (modo === PRGM) { if (PRGM.gen) return PRGM.fin('Break'); PRGM.salvar(); PRGM.v = 'lista'; PRGM.graf = false; return; } while (modo.vuelve) modo = modo.vuelve; if (modo === GRPH) GRPH.ed = null; if (modo.salir) modo.salir(); };
function orden(c, id) {
  if (aviso) { aviso = null; return; }
  if (c === 'OFF') { encendida = false; apagar(); return; } if (GLOBAL[c]) { if (c !== 'HCOPY') menu = null; return GLOBAL[c](); } if (c === 'QUIT') { menu = preg = null; return quit(); } if (menu) return teclaMenu(c);
  if (capa && /^F\d$/.test(c)) return teclaCapa(c); if (capa && (c === 'EXIT' || (c === 'EXE' && !(modo instanceof Algebra || modo === RUN)))) { /* en CAS, ALGEBRA y RUN·MAT la barra sigue puesta después de EXE */ capa = null; if (c === 'EXIT') return; }
  if (preg) { const p = preg; if (p[c]) return void intento(() => p[c]()); if (p.n && (c === 'OPTN' || c === 'VARS')) return; if (c === 'OPTN') return oOPTN(); if (c === 'VARS') return oVARS(); if (c === 'EXE') { if (p.ed.t.length) { preg = null; alpha = traba = false; intento(() => p.cb(p.ed.s)); } } else if (c === 'EXIT') { preg = null; alpha = traba = false; } else if (c === 'AC') p.ed.set(''); else if (c === 'DEL') p.ed.del(); else if (c === 'LEFT') p.ed.mover(-1); else if (c === 'RIGHT') p.ed.mover(1); return; }
  if (c === 'VWIN') { if (modo.nom !== 'VIEW WINDOW' && modo !== SETUP && !PRGM.gen) { capa = null; vwin(); } return; }
  if (c === 'GT') { if (modo.GT) return modo.GT(); if (modo === GRPH && !GRPH.fija()) return; if (modo === GRPH || modo === TABLA) intento(() => GRAF.abrir()); else if (modo === GRAF) intento(() => TABLA.abrir()); else if (!PRGM.gen) ir(GRPH); return; }
  if (c === 'PRGM' && modo !== RUN && !PRGMed()) return;
  if (c === 'MENU') return ir(MENU); if (c === 'SETUP') return setup(); if (c === 'EXIT' && (modo === RUN || (modo === GRPH && !GRPH.ed && !GRPH.origen))) return ir(MENU); modo.key(c, id);
}
function texto(s) { if (aviso) { aviso = null; return; } if (menu) return teclaMenu('', s); if (s === '\n' && modo !== PRGM) return orden('EXE'); insertar(s); }
function tecla(id) {
  parpadeo = true; if (!encendida) { if (id === 'AC') encendida = true; redibujar(); return; } if (modo === PRGM && PRGM.v === 'run') PRGM.gk = COD[id] || 0;
  if (id === 'CTRL') { ctrl = !ctrl; shift = false; if (!traba) alpha = false; } else if (ctrl && (Teclado.TECLAS[id] || {}).ctrl) { ctrl = false; orden(Teclado.TECLAS[id].ctrl.slice(1), id); }
  else if (id === 'SHIFT') { ctrl = false; shift = !shift; if (!traba) alpha = false; } else if (id === 'ALPHA' && !shift) { ctrl = false; alpha = !alpha; traba = false; }
  else { const T = Teclado.TECLAS[id] || {}; let a = shift ? T.shift : alpha ? T.alpha : null; shift = ctrl = false; if (!traba) alpha = false; if (a === undefined || a === null || a === '') a = T.ins || '@' + id; if (a === '@LOCK') alpha = traba = true; else if (a.length > 1 && a[0] === '@') orden(a.slice(1), id); else texto(a); }
  Teclado.estado({ shift, alpha, ctrl }); redibujar();
}
// La cuenta ocupa todo el hilo: hay que mostrar el cuadradito antes de empezarla. Lo que se teclee mientras tanto espera su turno
const CUENTAN = new Set(['CAS', 'ALGEBRA', 'TUTOR', 'RUN·MAT']);
function turno(f, exe) {
  if (cola) { cola.push([f, exe]); return; }
  if (!exe || !encendida || menu || preg || aviso || shift || alpha || ctrl || !CUENTAN.has(modo.nom)) return f();
  cola = []; ocupado = true; redibujar(); let ya = false;
  const sigue = () => { if (ya) return; ya = true; const q = cola; cola = null; ocupado = false; try { f(); } finally { q.forEach(x => turno(...x)); } };
  requestAnimationFrame(() => setTimeout(sigue)); setTimeout(sigue, 100); // el segundo, por si la ventana está oculta
}
//@solo3 color.js
lienzo = Teclado.montar(document.getElementById('calc'), { onKey: id => turno(() => tecla(id), id === 'EXE'), onText: s => turno(() => { parpadeo = true; if (encendida) texto(s); redibujar(); }) }); ctx = lienzo.getContext('2d'); conectarPantalla();
document.addEventListener('paste', e => { const s = e.clipboardData.getData('text'); if (s && encendida && !menu && !aviso) { pegar(deAfuera(s)); redibujar(); } });
document.addEventListener('copy', e => { const s = porCopiar === null ? textoCopia() : porCopiar; if (s) { e.clipboardData.setData('text/plain', s); e.preventDefault(); } });
// En el celular beforeunload casi nunca llega: se guarda también al pasar a segundo plano
// Como aplicación (APK o ventana propia en la compu) OFF además la cierra, y la ventana toma el tamaño justo de la calculadora
// (en la aplicación de escritorio, el tamaño lo pone fuentes/escritorio/src-tauri/src/main.rs)
const esApp = () => matchMedia('(display-mode: standalone)').matches;
function apagar() { setTimeout(() => { if (encendida) return; alSalir(); if (window.Android) Android.cerrar(); else if (escritorio) escritorio('cerrar'); else if (esApp()) window.close(); }, 300); }
function ajustarVentana() { if (window.Android || escritorio || !esApp() || matchMedia('(pointer: coarse)').matches) return; const dx = Math.max(0, outerWidth - innerWidth), dy = Math.max(0, outerHeight - innerHeight), h = Math.min(860, screen.availHeight - dy); resizeTo(Math.round(Math.max(320, Math.min(440, h * .6))) + dx, h + dy); }
[60, 500].forEach(t => setTimeout(ajustarVentana, t));
const alSalir = () => { PRGM.salvar(); guardar(); guardarPantalla(); };
['beforeunload', 'pagehide'].forEach(n => window.addEventListener(n, alSalir));
// La ventana de escritorio se cierra sin avisarle a la página: se guarda después de cada tecla
if (escritorio) ['keyup', 'pointerup'].forEach(n => window.addEventListener(n, () => setTimeout(alSalir)));
document.addEventListener('visibilitychange', () => { if (document.hidden) alSalir(); });
setInterval(() => { if (modo === PRGM && PRGM.gen && !PRGM.inp && !PRGM.pausa) return; parpadeo = !parpadeo; redibujar(); }, 500);
// Lo que se guarda de cada modo al cerrar; lo demás de cada uno se arma de nuevo al abrir
estado(MENU, 'MENU', ['i', 'f']);
estado(RUN, 'RUN·MAT', ['it', 'ed', 'nav', 'sy', 'sx', 'frac']);
estado(PRGM, 'PROGRAM', ['v', 'i', 'n', 'ed', 'top', 'pg']);
// Sigue donde quedó. Un programa que corría no se puede retomar: vuelve a la lista
const abrirDonde = () => { modo = MODOS[E.modo] || MENU; if (PRGM.v === 'run') PRGM.v = 'lista'; redibujar(); };
try { abrirDonde(); } catch (e) { console.error(e); olvidarPantalla(); modo = MENU; redibujar(); }
window.fxAtras = () => { if (!encendida || (modo === MENU && !menu && !preg && !aviso)) return true; tecla('EXIT'); return false; }; window.FX = { v: 'fx' + FXV, lcd: LCD, fina: () => paraCopiar(), tecla, texto, D: () => D, estado: () => ({ modo: modo.nom, aviso, menu: menu && menu.items.map(i => i[0]), tutor: TUTOR.sol && { ...TUTOR.sol, e: TUTOR.sol.e && CAS.str(TUTOR.sol.e) }, pasos: TUTOR.P && TUTOR.P.map(p => [p.s, CAS.str(p.e)]) }) };
})();
