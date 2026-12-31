// Las que figuran en las pantallas del manual van punto por punto: cinco filas de 20 puntos en hexadecimal.
import { tecla } from './acciones';
import { W } from './resolucion';
import { chico, px, rect } from './lcd';
import { zona } from './pantalla';
import { capa, menu } from './interfaz';

export const ROT = {};
"Real 38c64.25214.39e74.29094.24c74 Cplx 19944.21528.21910.25128.19144 Fix f510.80a0.e440.84a0.8510 Sci e020.10600.c860.2920.1c670 Norm 48000.692bc.5ab2a.4aa2a.4922a ∞ e380.11440.10840.11440.e380 Abs 1d070.25080.3dc60.25210.25ce0 x! 4420.2820.1020.2800.4420 sign 1d380.204b8.193a4.50a4.39324 HYP 25170.24a48.3c470.24440.24440 Deg 1c638.12948.12f38.12808.1c630 Rad 1c608.12108.1c738.14948.12738 TRNS 3b24c.12b50.132c8.12a44.12a58 CALC 31906.42508.43d08.4a509.325e6 EQUA 7324c.44a52.74a5e.45252.72992 eqn c750.12968.1e748.10148.c148 GRPH 77392.84a52.b739e.95212.74a12 ▷ c00.a00.900.a00.c00 TEST 7dcdf.11104.11c84.11044.11d84 INTR 74bb8.26924.25938.24928.74924 DIST 739be.49208.49108.49088.73b08 PROB 738ce.4a529.7392e.42929.424ce ANGL 324e8.4b508.7ad68.4a528.4a4ef STAT 3b99c.41248.313c8.9248.71248 FMEM 745d1.46d1b.755d5.44511.445d1 SEL ef40.10840.ce40.2840.1cf78 DEL 1cf40.12840.12e40.12840.1cf78 TYPE 3ab38.12aa0.11338.11220.11238 GMEM 345a2.46d36.555aa.54522.345a2 DRAW 66244.55544.56754.55554.65528 TRACE ec46e.4aa88.4ce8e.4aa88.4aa6e ZOOM 79122.aab6.12aaa.22aa2.79122 SKTCH 69735.8a245.4c247.2a245.c9235 G-SLV 30d14.41114.44914.50514.319c8 TABL 73390.24a50.27b90.24a50.24b9c LIST 11cdc.10908.10888.10848.1dd88 MAT 11338.1b490.15790.11490.11490 CPLX 19914.25514.21908.25114.191d4 NUM 12944.1a96c.16954.12944.12644 V-WIN a2ae9.a2a4d.aaa4b.a3e49.414e9 FACT 398ce.22524.33d04.22524.224c4 DYNA 72a4c.4ab52.492de.49252.71252 RECR 7399c.4a252.7321c.52254.4b992 PICT 3399c.29248.31208.21248.23988 SYBL 1ab20.22aa0.12b20.92a0.31338 DISP 739dc.49212.4919c.49050.73b90 LOGIC 4234c.45450.45550.45550.7234c d~o 4000.14930.2d548.25248.1c030 Comp 18000.21398.22bd4.22b58.19350 Dec e318.94a0.97a0.9420.e318 Hex 9328.94a8.f790.9428.9328 Bin 6400.51c0.6520.5520.6520 Oct 6320.9470.9420.9420.6330 Eng e038.8e48.c938.8908.e930 ENG e930.8d40.cb50.8950.e930 ←ENG 1d26.111a8.2196a.7d12a.1d26 °''' 0.4db0.a490.a920.4000 ←°''' 0.109b6.21492.7d524.800"
  .split(' ')
  .forEach((s, i, L) => {
    if (i % 2) ROT[L[i - 1]] = s.split('.').map(h => parseInt(h, 16));
  });
// Más etiquetas, sacadas de las pantallas del manual de la estándar
"G·SLV 30d14.41114.54914.50514.319c8 Re-G 7181c.4a420.73dac.52024.4981c INIT 3a5dc.13488.12c88.12488.3a5c8 TRIG 3b9ce.12490.13896.12892.125ce STD 1df70.20448.18448.4448.38470 STO 1df30.20448.18448.4448.38430 RCL 1c640.12840.1c840.14940.12678 COPY 319ca.4252a.425c4.4a504.31904 SW 34498.44554.255d8.15550.62950 EDIT 7b9df.42484.72484.42484.7b9c4 DEL·A 33a08.2a214.2ba5c.2a214.33b94 Re-T 7183e.4a408.73d88.52008.49808 G·CON 30c92.4115a.55156.51152.30c92 G·PLT 3191c.41508.55908.51108.311c8 R·DEL 70ce8.48a88.72ae8.50a88.48cee R·INS 70e93.484d4.724b2.50491.48e96 R·ADD 704cc.48aaa.72eaa.50aaa.48acc LMEM 445d1.46d1b.455d5.44511.745d1 ←°''' 0.109b6.21492.7d492.924 INS 1d270.9a80.9660.9210.1d2e0 GPH1 3b924.4252c.5b9e4.4a124.3a12e GPH2 3b92e.42522.5b9ee.4a128.3a12e GPH3 3b92e.42522.5b9ee.4a122.3a12e DefG 710ce.4a910.4bb96.4a112.7190e SORT 399ce.42524.325c4.a544.71924 JUMP 14a2c.14b6a.14aac.54a28.23228 A e00.1100.1f00.1100.1100 B 1e00.1100.1e00.1100.1e00 C~ 7000.8090.8150.8920.7000 Co~ 1c000.20612.2092a.22924.1c600 D 1e00.1100.1100.1100.1e00 L 1000.1000.1000.1000.1f00 M 1100.1b00.1500.1100.1100 N 1100.1900.1500.1300.1100 O e00.1100.1100.1100.e00 P 1e00.1100.1e00.1000.1000 SIML 3ba28.41368.312a8.9228.73a2f POLY 71911.4a511.7250a.42504.419e4 SOLV 39911.42511.32511.a50a.719e4 REPT 73dce.4a124.739c4.52104.4bd04 CLR c870.10848.10870.12850.cf48 BACK 311a4.2aa28.33a30.2aa28.329a4 NEXT 25d5c.35148.2dc88.25148.25d48 EXE 3d178.20a40.38470.20a40.3d178 NEW 25e88.35088.2dca8.250a8.25e50 SRC ee30.10940.ce40.2a48.1c930"
  .split(' ')
  .forEach((w, i, a) => {
    if (i % 2) ROT[a[i - 1]] = w.split('.').map(h => parseInt(h, 16));
  });
export let barra = function (L) {
  if (capa)
    L = capa.pags[capa.p]
      .map(x => (x ? (Array.isArray(x[1]) ? '' : '!') + x[0] : ''))
      .concat(Array(6).fill(''))
      .slice(0, capa.pags.length > 1 ? 5 : 6)
      .concat(capa.pags.length > 1 ? '!▷' : '');
  rect(0, 56, W, 8, 0);
  L.forEach((s, i) => {
    if (!s) return;
    const dir = s[0] === '!';
    if (dir) s = s.slice(1);
    const x = i * 21,
      abierta = menu && menu.sube && menu.f === i;
    zona(x, 56, 21, 8, () => tecla('F' + (i + 1)));
    if (!dir) rect(x, 56, 20, 1, 1);
    rect(x, 57, 21, 1, 1);
    if (i) rect(x - 1, 57, 1, 7, 1);
    rect(x + 20, 57, 1, 7, 1);
    if (abierta) rect(x, 56, 20, 8, 1);
    const m = abierta ? 0 : 1;
    if (ROT[s])
      ROT[s].forEach((v, j) => {
        for (let b = 0; b < 20; b++) if ((v >> (19 - b)) & 1) px(x + b, 59 + j, m);
      });
    else chico(s, x + Math.max(1, (20 - s.length * 4 + 1) >> 1), 59, m);
  });
};

// La FX 3.0 reemplaza estas funciones por las suyas (color.ts)
export const cambiaBarra = d => {
  ({ barra = barra } = d);
};
