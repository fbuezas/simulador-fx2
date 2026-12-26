// Pantalla de 128×64 y modos del simulador. Usa los globales CAS, Teclado y BASIC.
(() => {
'use strict';
const W = 128, H = 64, LCD = new Uint8Array(W * H);
// ---------- tipografía 5×7 (columnas, bit 0 arriba) ----------
const F57 = {};
('00 00 00 00 00|00 00 5F 00 00|00 07 00 07 00|14 7F 14 7F 14|24 2A 7F 2A 12|23 13 08 64 62|36 49 56 20 50|00 08 07 03 00|00 1C 22 41 00|00 41 22 1C 00|2A 1C 7F 1C 2A|08 08 3E 08 08|00 80 70 30 00|08 08 08 08 08|00 00 60 60 00|20 10 08 04 02|' +
'3E 51 49 45 3E|00 42 7F 40 00|72 49 49 49 46|21 41 49 4D 33|18 14 12 7F 10|27 45 45 45 39|3C 4A 49 49 31|41 21 11 09 07|36 49 49 49 36|46 49 49 29 1E|00 00 14 00 00|00 40 34 00 00|00 08 14 22 41|14 14 14 14 14|00 41 22 14 08|02 01 59 09 06|' +
'3E 41 5D 59 4E|7C 12 11 12 7C|7F 49 49 49 36|3E 41 41 41 22|7F 41 41 41 3E|7F 49 49 49 41|7F 09 09 09 01|3E 41 41 51 73|7F 08 08 08 7F|00 41 7F 41 00|20 40 41 3F 01|7F 08 14 22 41|7F 40 40 40 40|7F 02 1C 02 7F|7F 04 08 10 7F|3E 41 41 41 3E|' +
'7F 09 09 09 06|3E 41 51 21 5E|7F 09 19 29 46|26 49 49 49 32|03 01 7F 01 03|3F 40 40 40 3F|1F 20 40 20 1F|3F 40 38 40 3F|63 14 08 14 63|03 04 78 04 03|61 59 49 4D 43|00 7F 41 41 41|02 04 08 10 20|00 41 41 41 7F|04 02 01 02 04|40 40 40 40 40|' +
'00 03 07 08 00|20 54 54 78 40|7F 28 44 44 38|38 44 44 44 28|38 44 44 28 7F|38 54 54 54 18|00 08 7E 09 02|18 A4 A4 9C 78|7F 08 04 04 78|00 44 7D 40 00|20 40 40 3D 00|7F 10 28 44 00|00 41 7F 40 00|7C 04 78 04 78|7C 08 04 04 78|38 44 44 44 38|' +
'7C 14 14 14 08|08 14 14 14 7C|7C 08 04 04 08|48 54 54 54 24|04 04 3F 44 24|3C 40 40 20 7C|1C 20 40 20 1C|3C 40 30 40 3C|44 28 10 28 44|0C 50 50 50 3C|44 64 54 4C 44|00 08 36 41 00|00 00 77 00 00|00 41 36 08 00|02 01 02 04 02').split('|').forEach((g, i) => F57[String.fromCharCode(32 + i)] = g.split(' ').map(h => parseInt(h, 16)));
Object.assign(F57, { '°': [0, 2, 5, 2, 0], '±': [68, 68, 95, 68, 68], '~': [8, 4, 8, 16, 8], 'π': [4, 124, 4, 124, 4], '√': [16, 96, 28, 3, 1], '∫': [32, 64, 62, 1, 2], '∞': [12, 18, 12, 18, 12], 'Σ': [99, 85, 73, 65, 65], '→': [8, 8, 42, 28, 8], '²': [0, 29, 21, 23, 0], '³': [0, 21, 21, 31, 0], '⁻': [0, 4, 4, 4, 0], '¹': [0, 18, 31, 16, 0], '⌟': [32, 32, 32, 32, 60], 'ᴇ': [0, 124, 84, 84, 68], 'θ': [62, 73, 73, 73, 62], '÷': [8, 8, 42, 8, 8], '×': [34, 20, 8, 20, 34], '◢': [64, 96, 112, 120, 124], '⇒': [20, 20, 62, 28, 8], '≠': [84, 52, 20, 22, 21], '≤': [80, 88, 84, 82, 81], '≥': [81, 82, 84, 88, 80], '\n': [8, 28, 42, 8, 15], 'Π': [1, 127, 1, 127, 1], 'Δ': [96, 88, 70, 88, 96], 'µ': [124, 32, 32, 28, 32], 'ʳ': [0, 0, 14, 4, 2], 'ᵍ': [0, 22, 21, 15, 0], '↑': [4, 2, 127, 2, 4], '↓': [16, 32, 127, 32, 16], '↔': [8, 28, 8, 28, 8], '▶': [0, 62, 28, 8, 0], '◀': [0, 8, 28, 62, 0], '·': [0, 0, 8, 0, 0] });
'₀₁₂₃₄₅₆₇₈₉'.split('').forEach((c, i) => F57[c] = [[0, 56, 40, 56, 0], [0, 0, 56, 0, 0], [0, 104, 88, 80, 0], [0, 68, 84, 124, 0], [0, 48, 32, 120, 0], [0, 92, 84, 116, 0], [0, 124, 84, 116, 0], [0, 4, 116, 12, 0], [0, 124, 84, 124, 0], [0, 92, 84, 124, 0]][i]);
const F35 = {}; 'A25755 B65656 C34443 D65556 E74647 F74644 G34553 H55755 I72227 J11152 K55655 L44447 M57755 N65555 O25552 P65644 Q25563 R65655 S34216 T72222 U55557 V55552 W55775 X55255 Y55222 Z71247 075557 126227 271747 371717 455711 574717 674757 771111 875757 975717 -00700 +02720 .00002 >42124 /11244 =07070 :02020 ,00024 _00000 (12221 )42224 Θ25752 ?61202 ×05250 ÷20702 <12421 ≥42127 ≤12427 ≠17274 ∫32226 Σ74247 Π75555 ▷46764 ▶46764 ·00200 Δ02257 ∞05750 !22202 [64446 ]31113 "55000 °25200 ²62470 ↔05750 ↑27222 #57575 {32623 }62326 ;02024 ◢01376 π75555 √11152'.split(' ').forEach(s => F35[s[0]] = [...s.slice(1)].map(Number)); F35[' '] = [0, 0, 0, 0, 0];
const px = (x, y, m = 1) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) LCD[y * W + x] = m < 0 ? LCD[y * W + x] ^ 1 : m; };
const cls = () => LCD.fill(0);
const rect = (x, y, w, h, m) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, m); };
const marco = (x, y, w, h) => { rect(x, y, w, h, 0); for (let i = 0; i < w; i++) { px(x + i, y); px(x + i, y + h - 1); } for (let j = 0; j < h; j++) { px(x, y + j); px(x + w - 1, y + j); } };
function txt(s, x, y, m = 1, clip = H) { for (const c of s) { const g = F57[c] || F57['?']; if (x > -6 && x < W) for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) if (g[i] >> j & 1 && y + j < clip && y + j >= 0) px(x + i, y + j, m); x += 6; } return x; }
function chico(s, x, y, m = 1) { for (const c of s.toUpperCase()) { const g = F35[c] || F35[' ']; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j] >> (2 - i) & 1) px(x + i, y + j, m); x += 4; } return x; }
function linea(x0, y0, x1, y1, m = 1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (let k = 0; k < 4000; k++) { px(x0, y0, m); if (x0 === x1 && y0 === y1) break; const f = 2 * e; if (f >= dy) { e += dy; x0 += sx; } if (f <= dx) { e += dx; y0 += sy; } } }
// Etiquetas de F1 a F6. Con línea arriba abren un menú; sin ella ('!' adelante) son órdenes directas.
function barra(L) {
  if (capa) L = capa.pags[capa.p].map(x => x ? (Array.isArray(x[1]) ? '' : '!') + x[0] : '').concat(Array(6).fill('')).slice(0, 5).concat(capa.pags.length > 1 ? '!▷' : '');
  rect(0, 56, W, 8, 0); L.forEach((s, i) => { if (!s) return; const dir = s[0] === '!'; if (dir) s = s.slice(1); const x = 1 + i * 21; zona(x, 56, 21, 8, () => tecla('F' + (i + 1))); if (!dir) rect(x, 56, 20, 1, 1); rect(x + 20, 57, 1, 6, 1); chico(s, x + Math.max(1, (20 - s.length * 4 + 1) >> 1), 58); });
}

let lienzo, ctx, encendida = true;
function volcar() {
  const s = lienzo.width / W, on = '#26241f', off = '#b5b09c', gris = '#ada894'; ctx.fillStyle = off; ctx.fillRect(0, 0, lienzo.width, lienzo.height); if (!encendida) return;
  ctx.fillStyle = gris; for (let i = 1; i < W; i++) ctx.fillRect(i * s, 0, .5, lienzo.height);
  ctx.fillStyle = on; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (LCD[y * W + x]) ctx.fillRect(x * s, y * s, s - .6, s - .6);
}

// ---------- cajas: fórmulas en dos dimensiones ----------
const tb = s => ({ w: s.length * 6, h: 7, a: 3, d: (x, y) => txt(s, x, y) });
const hb = (...L) => { L = L.filter(Boolean); const a = Math.max(...L.map(b => b.a)), h = a + Math.max(...L.map(b => b.h - b.a)); return { w: L.reduce((s, b) => s + b.w, 0), h, a, d: (x, y) => { for (const b of L) { b.d(x, y + a - b.a); x += b.w; } } }; };
const vb = L => { const w = Math.max(...L.map(b => b.w)); return { w, h: L.reduce((s, b) => s + b.h + 2, -2), a: 3, d: (x, y) => { for (const b of L) { b.d(x, y); y += b.h + 2; } } }; };
const fr = (n, d) => { const w = Math.max(n.w, d.w) + 2; return { w: w + 1, h: n.h + d.h + 3, a: n.h + 1, d: (x, y) => { n.d(x + ((w - n.w + 1) >> 1), y); for (let i = 0; i < w; i++) px(x + i, y + n.h + 1); d.d(x + ((w - d.w + 1) >> 1), y + n.h + 3); } }; };
const sup = (b, e) => { const k = e.h - 3; return { w: b.w + e.w, h: b.h + k, a: b.a + k, d: (x, y) => { b.d(x, y + k); e.d(x + b.w, y); } }; };
const raiz = (c, i) => ({ w: c.w + 7 + (i ? 4 : 0), h: c.h + 2, a: c.a + 2, d: (x, y) => { if (i) { chico(i, x, y + Math.max(0, c.h - 9)); x += 4; } const h = c.h + 1; px(x, y + h - 3); px(x + 1, y + h - 2); px(x + 2, y + h - 1); px(x + 2, y + h); linea(x + 3, y + h - 1, x + 5, y); linea(x + 5, y, x + 5 + c.w, y); c.d(x + 7, y + 2); } });
const pr = (c, l = '(', r = ')') => { if (c.h <= 8) return hb(tb(l), c, tb(r)); return { w: c.w + 9, h: c.h, a: c.a, d: (x, y) => { const h = c.h, k = l === '{' ? 2 : 1; for (const [q, s] of [[x + 3, -1], [x + c.w + 5, 1]]) { if (l !== '[') { px(q, y); px(q, y + h - 1); } if (l === '[') { for (let j = 0; j < h; j++) px(q + s, y + j); px(q, y); px(q, y + h - 1); px(q - s, y); px(q - s, y + h - 1); continue; } for (let j = 1; j < h - 1; j++) px(q + s * (j < k + 1 || j > h - k - 2 ? 1 : 2), y + j); if (l === '{') px(q + 3 * s, y + (h >> 1)); } c.d(x + 5, y); } }; };
const num2 = v => fmt(v);
function caja(e) {
  const P = (x, n) => CAS.prec(x) < n ? pr(caja(x)) : caja(x);
  switch (e.t) {
    case 'n': if (e.d === 1n) return tb(String(e.n)); return e.n < 0n ? hb(tb('-'), fr(tb(String(-e.n)), tb(String(e.d)))) : fr(tb(String(e.n)), tb(String(e.d)));
    case 'f': return tb(num2(e.v)); case 's': return tb(e.s === '@' ? 'n' : e.s);
    case '+': return hb(...e.a.flatMap((x, i) => CAS.isNeg(x) ? [tb('-'), P(CAS.negR(x), 2)] : i ? [tb('+'), caja(x)] : [caja(x)]));
    case '*': {
      if (CAS.isNeg(e)) return hb(tb('-'), P(CAS.negR(e), 2)); const [n, d] = CAS.fracParts(e);
      const pd = L => { if (!L.length) return tb('1'); if (L.length === 1) return caja(L[0]); const o = []; L.forEach((x, i) => { const b = P(x, 3), s = CAS.str(x); if (i && /^[\d.]/.test(s)) o.push(tb('×')); o.push(b); }); return hb(...o); };
      return d.length ? fr(pd(n), pd(d)) : pd(n);
    }
    case '^': { const q = e.e; if (q.t === 'n' && q.n === 1n && q.d <= 9n) return raiz(caja(e.b), q.d === 2n ? '' : String(q.d)); if (CAS.isNum(q) && CAS.isNeg(q) && e.b.t !== 'f') return fr(tb('1'), caja(CAS.pow(e.b, CAS.neg(q)))); if (e.b.t === 'fn' && !['Abs', '∫', 'Σ'].includes(e.b.f) && CAS.isInt(q)) return hb(sup(tb(NOM[e.b.f] || e.b.f), caja(q)), pr(caja(e.b.a[0]))); return sup(P(e.b, 5), caja(q)); }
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
const CLAVE = 'fx2-simulador';
const DEF = () => ({ vars: {}, ans: 0, cas: {}, casAns: '0', ang: 'Rad', disp: 'Norm2', Y: Array.from({ length: 8 }, () => ({ s: '', on: true })), vw: { xmin: -6.3, xmax: 6.3, xscl: 1, ymin: -3.1, ymax: 3.1, yscl: 1 }, tab: { ini: 1, fin: 10, paso: 1 }, prog: null, listas: {}, matrices: {}, mixta: true, tipo: 'Y=', cfg: { draw: 'Connect', deriv: 'Off', coord: 'On', grid: 'Off', axes: 'On', label: 'Off', cplx: 'Real', resp: 'Real' }, vt: { min: 0, max: 6.283185307, ptch: .062831853 }, vwm: {}, gmem: {}, pict: {}, fact: [2, 2], eqn: [], sol: {} });
let D = DEF(); try { D = Object.assign(D, JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch (e) {}
D.cfg = { ...DEF().cfg, ...D.cfg }; while (D.Y.length < 20) D.Y.push({ s: '', on: true });
if (!D.prog) D.prog = { ...(typeof BASIC !== 'undefined' ? BASIC.EJEMPLOS : {}) };
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(D)); } catch (e) {} };
const K = () => ({ Rad: 1, Deg: Math.PI / 180, Gra: Math.PI / 200 })[D.ang];
const entorno = () => { const e = { r: 0, 'θ': 0 }; for (let i = 65; i < 91; i++) e[String.fromCharCode(i)] = 0; return Object.assign(e, D.vars, { Ans: D.ans }); };
const casEnv = () => { const e = {}; for (const k in D.cas) try { e[k] = CAS.parse(D.cas[k]).e; } catch (x) {} try { e.Ans = CAS.parse(D.casAns).e; } catch (x) {} e.$eqn = D.eqn; return e; };
function fmt(v) {
  if (Array.isArray(v) && v[1] && D.cfg.cplx === 'r·e^θi') return fmt(Math.hypot(...v)) + 'e^(' + fmt(Math.atan2(v[1], v[0]) / K()) + 'i)';
  if (Array.isArray(v)) { if (!v[1]) return fmt(v[0]); const im = Math.abs(v[1]) === 1 ? (v[1] < 0 ? '-' : '') : fmt(v[1]); return (v[0] ? fmt(v[0]) + (v[1] > 0 ? '+' : '') : '') + im + 'i'; }
  if (!Number.isFinite(v)) return 'Ma ERROR'; const ex = s => { const [m, e] = s.split('e'); return (m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m) + 'ᴇ' + (e[0] === '-' ? '-' : '+') + e.slice(1).padStart(2, '0'); }, a = Math.abs(v), [, m, n] = /^(\D+)(\d*)$/.exec(D.disp);
  if (m === 'Eng' && a) { const k = Math.floor(Math.log10(a) / 3 + 1e-12), p = 'fpnµm kMGTPE'[k + 5]; if (p) return +(v / 1000 ** k).toPrecision(10) + p.trim(); } // 25000 = 25k
  if (m === 'Sci') { const [p, e] = v.toExponential(Math.max(0, n - 1)).split('e'); return p + 'ᴇ' + (e[0] === '-' ? '-' : '+') + e.slice(1).padStart(2, '0'); } if (a >= 1e10) return ex(v.toExponential(9)); if (m === 'Fix') return v.toFixed(n);
  if (a && a < (n === '1' ? 1e-2 : 1e-9)) return ex(v.toExponential(9)); let s = +v.toPrecision(10); s = s.toFixed(Math.min(20, Math.max(0, 9 - Math.floor(Math.log10(a || 1))))); return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
}
const corto = (v, n) => { if (!Number.isFinite(v)) return 'ERROR'; let s = String(+v.toPrecision(10)).replace('e+', 'ᴇ').replace('e', 'ᴇ'); if (s.length <= n) return s; const a = Math.abs(v); if (a < 10 ** (n - (v < 0 ? 1 : 0)) && a >= 1e-3) { s = v.toFixed(Math.max(0, n - 1 - String(Math.trunc(v)).length - (v < 0 && v > -1 ? 1 : 0))); return s.slice(0, n).replace(/\.$/, ''); } for (let d = 4; d >= 0; d--) { s = v.toExponential(d).replace('e+', 'ᴇ').replace('e', 'ᴇ'); if (s.length <= n) return s; } return s.slice(0, n); };

// ---------- editor de línea ----------
class Ed {
  constructor(s = '') { this.set(s); this.pisar = false; }
  set(s) { this.t = typeof s === 'string' ? trozos(s) : s.slice(); this.c = this.t.length; return this; }
  get s() { return this.t.join(''); }
  ins(x) { if (this.pisar && this.c < this.t.length) this.t.splice(this.c, 1, x); else this.t.splice(this.c, 0, x); this.c++; }
  del() { if (this.c) this.t.splice(--this.c, 1); else this.t.shift(); }
  mover(d) { this.c = Math.max(0, Math.min(this.t.length, this.c + d)); }
  lineas(n = 21) { const L = ['']; let cu = [0, 0]; this.t.forEach((t, i) => { if (i === this.c) cu = [L.length - 1, L[L.length - 1].length]; if (t === '\n') { L[L.length - 1] += '\n'; L.push(''); return; } for (const ch of t) { if (L[L.length - 1].length >= n) L.push(''); L[L.length - 1] += ch; } }); if (this.c === this.t.length) cu = [L.length - 1, L[L.length - 1].length]; if (cu[1] >= n) { cu = [cu[0] + 1, 0]; if (!L[cu[0]]) L.splice(cu[0], 0, ''); } return { L, cu }; }
  // Posición más cercana a la fila f y la columna q, con el mismo corte de renglones que lineas()
  cerca(f, q, n = 21) { let y = 0, x = 0, m = 0, mejor = Infinity; for (let i = 0; ; i++) { const c = x >= n, d = Math.abs(y + c - f) * 1000 + Math.abs((c ? 0 : x) - q); if (d < mejor) { mejor = d; m = i; } if (i === this.t.length) return m; for (const ch of this.t[i]) { if (ch === '\n') { y++; x = 0; } else { if (x >= n) { y++; x = 0; } x++; } } } }
  vert(d) { const p = this.lineas().cu, o = this.c; for (let k = 0; k < 400; k++) { const a = this.c; this.mover(d); const q = this.lineas().cu; if (this.c === a) break; if (q[0] === p[0] + d && (d > 0 ? q[1] >= p[1] : q[1] <= p[1])) return; if ((q[0] - p[0]) * d > 1) { this.mover(-d); return; } } if (this.lineas().cu[0] === p[0]) this.c = o; }
}
const TROZOS = ['clearVarAll', 'rclAllEqn', 'rclEqn(', 'eqn(', 'denominator(', 'numerator(', 'andConnect(', 'absExpand(', 'substitute(', 'trigToExp(', 'expToTrig(', 'eliminate(', 'exchange(', 'simplify(', 'collect(', 'combine(', 'rewrite(', 'arrange(', 'replace(', 'tExpand(', 'tCollect(', 'cExpand(', 'tanLine(', 'tangent(', 'getRight(', 'getLeft(', 'rFactor(', 'invert(', 'expand(', 'factor(', 'approx(', 'arcLen(', 'taylor(', 'clear(', 'solve(', 'subst(', 'diff(', 'lim(', 'gcd(', 'lcm(', 'sign(', 'Π(',
  'List→Mat(', 'List→Vect ', 'Mat→List(', 'Mat→Vect(', 'Vect→List ', 'Vect→Mat(', 'Variance ', 'Augment(', 'SubList(', 'Percent ', 'Identity ', 'StdDev ', 'Median(', 'SubMat(', 'CrossP(', 'ΔList ', 'Angle(', 'SortA(', 'SortD(', 'EigVc ', 'EigVl ', 'UnitV ', 'Ident ', 'Mean(', 'Prod ', 'Cuml ', 'Fill(', 'Norm ', 'Rref ', 'Diag ', 'Swap ', '*Row+(', '*Row(', 'Row+(', 'DotP(', 'List ', 'Dim ', 'Min(', 'Max(', 'Sum ', 'Seq(', 'Det ', 'Ref ', 'Trn ', 'Mat ', 'LU(', 'Prog "',
  'd²/dx²(', 'FMin(', 'FMax(', 'Conjg(', 'Solve(', 'Arg(', 'ReP(', 'ImP(', 'Pol(', 'Rec(', 'd/dx(', 'asinh(', 'acosh(', 'atanh(', 'asin(', 'acos(', 'atan(', 'sinh(', 'cosh(', 'tanh(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', '³√(', '√(', '∫(', 'Σ(', 'Abs(', 'Int(', 'Frac(', 'Intg(', 'Rnd(', '⁻¹', 'Ans', 'nCr', 'nPr', 'Ran#', 'Xmin', 'Xmax', 'Xscl', 'Ymin', 'Ymax', 'Yscl', 'Y₁₀', 'Y₁₁', 'Y₁₂', 'Y₁₃', 'Y₁₄', 'Y₁₅', 'Y₁₆', 'Y₁₇', 'Y₁₈', 'Y₁₉', 'Y₂₀', 'Y₁', 'Y₂', 'Y₃', 'Y₄', 'Y₅', 'Y₆', 'Y₇', 'Y₈', 'Y₉'];
// Palabras de los programas, tal como las insertan los menús; van enteras en el editor
const SUBS = Array.from({ length: 20 }, (_, i) => [...String(i + 1)].map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join(''));
const PROGR = BASIC.PALABRAS.filter(w => w.length > 1).flatMap(w => /^(To|Step|And|Or|Xor)$/.test(w) ? [' ' + w + ' '] : /^(Not|If|Then|Else|For|While|LpWhile|Lbl|Goto|Isz|Dsz|Locate|ViewWindow|Plot|F-Line|Circle|PlotO.*|PlotChg|Pxl(On|Off|Chg)|Vertical|Horizontal|Text|Fix|Sci|Norm|ClrList|ClrMat|Tangent|Normal|Inverse|Swap|\*?Row\+?|\*Row|Sto.*|Rcl.*|BG-Pict|VarList|File|D Var|. Sel(On|Off)|DrawWeb|[12]-Variable|S-Gph.|.*Reg|Med-MedLine|Percent)$/.test(w) ? [w + ' ', w] : /^(PxlTest|Send|Receive|List→Mat|Mat→List)$/.test(w) ? [w + '('] : /^(Graph|Prog|nPr|nCr)$/.test(w) ? [] : [w]);
const GRAPHS = ['Graph Y=', 'Graph r=', 'Graph (X,Y)=(', 'Graph X=', 'Graph Y>', 'Graph Y<', 'Graph Y≥', 'Graph Y≤', 'Graph ∫('], FORMS = ['r', 'Xt', 'Yt', 'X'].flatMap(c => SUBS.map(n => c + n));
const CATAL = TROZOS.concat(PROGR.filter(w => !TROZOS.some(t => t.replace(/[ (]$/, '') === w.trim())), GRAPHS); // lo que muestra CATALOG
TROZOS.splice(0, TROZOS.length, ...[...new Set([...TROZOS, ...PROGR, ...GRAPHS, ...FORMS])].sort((a, b) => b.length - a.length));
const trozos = s => { const o = []; for (let i = 0; i < s.length;) { const w = TROZOS.find(t => s.startsWith(t, i)) || s[i]; o.push(w); i += w.length; } return o; };
let parpadeo = true;
//@incluir pantalla.js
function pintaEd(ed, x0, y0, filas, primera = 0) { let { L, cu } = ed.lineas(Math.floor((W - x0) / 6)), corrido = null; if (filas === 1) { const n = Math.floor((W - x0) / 6), k = ed.t.slice(0, ed.c).join('').length, d = Math.max(0, k - n + 1); L = [ed.s.slice(d, d + n)]; cu = [0, k - d]; primera = 0; corrido = d; } zonaEd(ed, x0, y0, filas, primera, corrido); for (let i = 0; i < filas; i++) { const l = L[i + primera]; if (l !== undefined) txt(l.replace('\n', PRGMed() ? '\n' : ''), x0, y0 + i * 8, 1, y0 + filas * 8); } if (parpadeo && !menu) { const y = y0 + (cu[0] - primera) * 8, x = x0 + cu[1] * 6; if (y >= y0 && y < y0 + filas * 8) { if (alpha) { rect(x, y, 5, 7, 1); chico('A', x + 1, y + 1, 0); } else if (shift) { rect(x, y, 5, 7, 1); chico('S', x + 1, y + 1, 0); } else if (ed.pisar) rect(x, y + 6, 5, 1, 1); else { rect(x, y, 1, 7, 1); rect(x + 1, y, 1, 7, 1); } } } return { L, cu }; }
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
function teclaCapa(c) { const f = +c[1] - 1; if (f === 5) { capa.p = (capa.p + 1) % capa.pags.length; return; } const x = capa.pags[capa.p][f]; if (!x) return; if (Array.isArray(x[1])) abrirF(f, x[1]); else acc(x)[1](); }
const insM = (...L) => L.map(x => Array.isArray(x) ? x : [x, () => insertar(x)]);
const LETRA = 'X,log(,ln(,sin(,cos(,tan('.split(','), MARCA = k => k < 9 ? String(k + 1) : 'XLNSCT'[k - 9] || ' ';
function pintaMenu() {
  zona(0, 0, W, 56, () => { menu = null; }); const fila = (x, y, w, k) => zona(x, y, w, 8, () => elegir(k)); // tocar afuera lo cierra
  if (menu.sube) {
    const I = menu.items, n = Math.min(6, I.length), w = Math.min(W, Math.max(...I.map(i => i[0].length + (Array.isArray(i[1]) ? 3 : 2))) * 6 + (I.length > n ? 11 : 5)), h = n * 8 + 3, x = Math.min(1 + menu.f * 21, W - w), y = 56 - h, p = Math.max(0, Math.min(menu.sel - n + 1, I.length - n)); marco(x, y, w, h);
    for (let i = 0; i < n; i++) { const k = i + p, yy = 56 - 9 - i * 8, s = menu.sel === k, q = I[k]; fila(x, yy - 1, w, k); if (s) rect(x + 1, yy - 1, w - 2, 8, 1); txt(MARCA(k) + ':' + q[0], x + 3, yy, s ? 0 : 1); if (Array.isArray(q[1])) txt('▶', x + w - 7, yy, s ? 0 : 1); }
    if (p + n < I.length) txt('↑', Math.min(W - 6, x + w - 7), y + 2, menu.sel === p + n - 1 ? 0 : 1); return;
  }
  const n = Math.min(6, menu.items.length), w = Math.min(W, Math.max(menu.tit.length + 1, ...menu.items.map(i => i[0].length + 2)) * 6 + 5), y = 55 - n * 8 - 7; marco(0, Math.max(0, y - 1), w, n * 8 + 10); rect(0, Math.max(0, y - 1), w, 8, 1); chico(menu.tit, 3, Math.max(1, y), 0); const p = Math.max(0, Math.min(menu.sel - 3, menu.items.length - n)); for (let i = 0; i < n; i++) { const k = i + p, yy = y + 8 + i * 8, s = menu.sel === k; fila(0, yy - 1, w, k); if (s) rect(1, yy - 1, w - 2, 8, 1); txt(MARCA(k) + ':' + menu.items[k][0], 3, yy, s ? 0 : 1); }
}
function elegir(i) { const m = menu, it = m.items[i]; if (!it) return; if (Array.isArray(it[1])) { m.sel = i; return abrirF(m.f, it[1]); } menu = null; it[1](); }
function teclaMenu(c, t) {
  if (t) { if (menu.cat && /^[A-ZΔ∫√Σθπ]$/i.test(t)) { const k = menu.items.findIndex(i => i[0][0].toUpperCase() === t.toUpperCase()); if (k >= 0) menu.sel = k; return; } if (/^\d$/.test(t)) return elegir((+t + 9) % 10); const l = LETRA.indexOf(t); if (l >= 0) elegir(9 + l); return; }
  const n = menu.items.length, d = menu.sube ? -1 : 1; if (c === 'UP') menu.sel = (menu.sel + n - d) % n; else if (c === 'DOWN') menu.sel = (menu.sel + n + d) % n; else if (c === 'EXE' || c === 'RIGHT') elegir(menu.sel); else if (c === 'EXIT' || c === 'LEFT') menu = menu.padre; else if (c === 'AC' || c === 'MENU') { menu = null; if (c === 'MENU') ir(MENU); } else if (/^F\d$/.test(c)) { const f = menu.f, cat = menu.cat; if (cat) { const L = 'AEINSV'[+c[1] - 1], k = menu.items.findIndex(i => i[0][0].toUpperCase() >= L); if (k >= 0) menu.sel = k; return; } menu = null; if (f !== +c[1] - 1) orden(c, c); }
}
const pedir = (tit, cb, val = '') => { preg = { tit, cb, ed: new Ed(val) }; };
// Y₁…Y₂₀ y los valores de la ventana se reemplazan por su contenido
const SUB = '₀₁₂₃₄₅₆₇₈₉', nY = t => +[...t].map(c => SUB.indexOf(c)).join('');
const expan = (s, n = 0) => { if (n > 8) throw CAS.MA('Stk ERROR'); return s.replace(/Y([₀-₉]+)/g, (_, k) => { const y = D.Y[nY(k) - 1]; if (!y || !y.s) throw CAS.MA('Var ERROR'); return '(' + expan(y.s, n + 1) + ')'; }).replace(/\b(Xmin|Xmax|Xscl|Ymin|Ymax|Yscl)\b/g, v => '(' + String(D.vw[v.toLowerCase()]).replace('e', 'ᴇ') + ')'); };
const evalNum = s => { s = expan(s); const v = CAS.evr(CAS.parse(s, true).e, entorno(), K()); if (!Number.isFinite(v)) throw CAS.MA(); return v; };
const intento = f => { try { return f(); } catch (e) { if (!e.casio) { console.error(e); } aviso = e.casio ? e.message : e instanceof RangeError ? 'Stk ERROR' : 'Error interno'; } };
// Si hay error de sintaxis, el cursor queda donde está el problema
const conPos = (ed, s, f) => intento(() => { try { return f(); } catch (e) { if (e.casio && e.pos >= 0) { let k = 0, c = 0; while (c < ed.t.length && k + ed.t[c].length <= e.pos) k += ed.t[c++].length; ed.c = c; } throw e; } });
const insertar = s => { if (preg) preg.ed.ins(s); else if (modo.ins) modo.ins(s); };

// ---------- consola (RUN y CAS) ----------
class Consola {
  constructor() { this.nav = null; this.it = []; this.ed = new Ed(); this.sy = 0; this.sx = 0; this.hist = -1; }
  ins(s) { if (!this.ed.t.length && /^[+×÷^²³!→]|^⁻¹|^n[CP]r/.test(s) && this.it.length) this.ed.ins('Ans'); this.ed.ins(s); this.sy = this.sx = 0; }
  dibujar(alto = 56) {
    const { L } = this.ed.lineas(); let y = alto - L.length * 8 + this.sy; const u = this.it.length - 1; if (!this.it.length && !this.sy) y = 1;
    const tot = this.it.reduce((s, i) => s + i.nl * 8 + (i.caja ? i.caja.h + 3 : 0), 0); if (tot + L.length * 8 < alto) y = tot + 1; this.max = Math.max(0, tot + L.length * 8 - alto);
    pintaEd(this.ed, 0, y, L.length); for (let k = u; k >= 0 && y > 0; k--) { const i = this.it[k]; if (i.caja) { y -= i.caja.h + 3; i.caja.d(i.caja.w > W ? 1 - (k === u ? this.sx : 0) : W - i.caja.w, y + 1); } y -= i.nl * 8; new Ed(i.s).lineas().L.forEach((l, q) => txt(l, 0, y + q * 8)); const y0 = y; zona(0, y0, W, i.nl * 8, (px, py) => { const e = this.ed; if (e.t.length) return; e.set(i.s); e.c = e.cerca(Math.floor((py - y0) / 8), Math.round(px / 6)); this.sy = this.sx = 0; }); zonas[zonas.length - 1].item = i; }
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
// Listas de funciones, con los nombres y el orden del manual
const L_HYP = [['sinh', 'sinh('], ['cosh', 'cosh('], ['tanh', 'tanh('], ['sinh⁻¹', 'asinh('], ['cosh⁻¹', 'acosh('], ['tanh⁻¹', 'atanh(']];
const L_NUM = [['Abs', 'Abs('], ['Int', 'Int('], ['Frac', 'Frac('], ['Rnd', 'Rnd('], ['Intg', 'Intg(']], L_PROB = [['x!', '!'], 'nPr', 'nCr', 'Ran#'];
const L_CALC = [['d/dx', 'd/dx('], ['d²/dx²', 'd²/dx²('], ['∫dx', '∫('], ['Σ', 'Σ('], ['FMin', 'FMin('], ['FMax', 'FMax('], ['Solve', 'Solve(']];
const L_CPLX = ['i', ['Abs', 'Abs('], ['Arg', 'Arg('], ['Conjg', 'Conjg('], ['ReP', 'ReP('], ['ImP', 'ImP(']], L_ANGL = ['°', ['r', 'ʳ'], ['g', 'ᵍ'], ["'", "'"], ['"', '"'], ['Pol(', 'Pol('], ['Rec(', 'Rec('], ['▶DMS', () => RUN.dms()]];
const L_LIST = ['List ', 'Dim ', 'Seq(', 'Min(', 'Max(', 'Mean(', 'Median(', 'Sum ', 'Prod ', 'Cuml ', 'Percent ', 'Augment(', 'List→Mat('], L_MAT = ['Mat ', 'Dim ', 'Det ', 'Trn ', 'Augment(', ['Ident', 'Identity '], 'List→Mat(', 'Mat→List('];
const L_SYBL = ["'", '"', '~', '=', '≠', '<', '>', '≤', '≥', '[', ']'], L_VWIN = ['Xmin', 'Xmax', 'Xscl', 'Ymin', 'Ymax', 'Yscl'], L_Y = () => D.Y.map((y, i) => [y, i]).filter(([y]) => y.s && y.ty !== 'P' && (!y.ty || y.ty[0] === 'Y')).map(([, i]) => 'Y' + [...String(i + 1)].map(d => SUB[d]).join(''));
const oOPTN = () => opciones([[['LIST', L_LIST], ['MAT', L_MAT], ['CPLX', L_CPLX], ['CALC', L_CALC], ['NUM', L_NUM]], [['PROB', L_PROB], ['HYP', L_HYP], ['ANGL', L_ANGL], ['SYBL', L_SYBL]]]);
const L_VAR = o => { const L = Object.keys(o).filter(k => k[0] !== '$' && o[k]).sort(); return L.length ? L.map(k => [(k + '=' + (typeof o[k] === 'string' ? o[k] : fmt(o[k]))).slice(0, 17), k]) : [['(vacias)', () => {}]]; };
const oVARS = () => { const y = L_Y(); opciones([[['V-WIN', L_VWIN], ['GRPH', y.length ? y : [['(sin Y)', () => {}]]], ['A-Z', L_VAR(D.vars)]]]); };
const oPRGM = () => opciones([
  [['Prog', 'Prog "'], ['JUMP', ['Lbl ', 'Goto ', 'Isz ', 'Dsz ', '⇒']], ['?', '?'], ['◢', '◢'], ['I/O', ['Locate ', 'Getkey', 'ClrText', 'Send(', 'Receive(']]],
  [['IF', ['If ', 'Then ', 'Else ', 'IfEnd']], ['FOR', ['For ', ' To ', ' Step ', 'Next']], ['WHLE', ['While ', 'WhileEnd', 'Do', 'LpWhile ']], ['CTRL', ['Break', 'Return', 'Stop']], ['LOGIC', ['=', '≠', '>', '<', '≥', '≤', ' And ', ' Or ', 'Not ']]],
  [['CLR', ['ClrText', 'Cls', 'ClrList ', 'ClrMat ', 'Mcl', 'Scl']], ['MODE', ['Fix ', 'Sci ', 'Norm ', 'Eng', 'Deg', 'Rad', 'Gra']], ['DISP', ['DrawStat', 'DrawGraph', 'DrawDyna', ['F-Tbl', ['DispF-Tbl', 'DrawFTG-Con', 'DrawFTG-Plt']], ['R-Tbl', ['DispR-Tbl', 'DrawWeb ', 'DrawR-Con', 'DrawR-Plt', 'DrawRΣ-Con', 'DrawRΣ-Plt']]]], ['MAT', ['Swap ', '*Row ', '*Row+ ', 'Row+ ']], [':', ':']],
  [['STAT', [['DRAW', ['DrawOn', 'DrawOff']], ['GPH', ['S-Gph1 ', 'S-Gph2 ', 'S-Gph3 ']], ['TYPE', OPC_ST], ['MARK', ['Square', 'Cross', 'Dot']], ['CALC', ['1-Variable ', '2-Variable ', ...REGS_ST]]]], ['GRPH', [['SEL', ['G SelOn ', 'G SelOff ', 'T SelOn ', 'T SelOff ']], ['TYPE', ['Y=Type', 'r=Type', 'ParamType', 'X=cType', 'Y>Type', 'Y<Type', 'Y≥Type', 'Y≤Type']], ['STO', ['StoPict ', 'StoGMEM ', 'StoV-Win ']], ['RCL', ['RclPict ', 'RclGMEM ', 'RclV-Win ']]]], ['DYNA', ['D SelOn ', 'D SelOff ', 'D Var ', ['TYPE', ['DynaCon', 'DynaStop']], ['SPEED', ['Stop&Go', 'SlowSpeed', 'NrmSpeed', 'FastSpeed']]]], ['RECR', [['SEL', ['R SelOn ', 'R SelOff ']], ['TYPE', ['aₙType', 'aₙ₊₁Type', 'aₙ₊₂Type']], ['n.aₙ', ['n', ...['ₙ', 'ₙ₊₁', 'ₙ₊₂'].flatMap(q => ['a' + q, 'b' + q, 'c' + q])]]]], ['SETUP', [['Coord', ['CoordOn', 'CoordOff']], ['Grid', ['GridOn', 'GridOff']], ['Axes', ['AxesOn', 'AxesOff']], ['Label', ['LabelOn', 'LabelOff']], ['Deriv', ['DerivOn', 'DerivOff']], ['Func', ['FuncOn', 'FuncOff', 'SimulOn', 'SimulOff']], ['Draw', ['G-Connect', 'G-Plot']], ['Back', ['BG-None', 'BG-Pict ']], ['S-Win', ['S-WindAuto', 'S-WindMan']], ['T-Var', ['VarRange', 'VarList ']], ['ΣDisp', ['ΣdispOn', 'ΣdispOff']], 'File ']]]]);
const OPC_ST = ['Scatter', 'xyLine', 'NPPlot', 'Hist', 'MedBox', 'Modified', 'N-Dist', 'Broken', 'Linear', 'Med-Med', 'Quad', 'Cubic', 'Quart', 'Log', 'Exp', 'Power', 'Sinusoid', 'Logistic'], REGS_ST = ['LinearReg ', 'Med-MedLine ', 'QuadReg ', 'CubicReg ', 'QuartReg ', 'LogReg ', 'ExpReg ', 'PowerReg ', 'SinReg ', 'LogisticReg '];
// VARS en el editor de programas: además de leer, sirven como destino de →
const oVARSP = () => opciones([[['V-WIN', [...L_VWIN, 'Tθmin', 'Tθmax', 'Tθptch', 'Xfct', 'Yfct']], ['GRPH', ['Y', 'r', 'Xt', 'Yt', 'X'].map(c => [c, SUBS.map(n => c + n)])], ['STAT', [['X', ['\uE010', 'Σx', 'Σx²', 'xσn', 'xσn\uE015', 'n', 'minX', 'maxX']], ['Y', ['\uE011', 'Σy', 'Σy²', 'Σxy', 'yσn', 'yσn\uE015', 'minY', 'maxY']], ['GRAPH', ['Q₁', 'Med', 'Q₃', 'Mod', 'a', 'b', 'c', 'd', ['e', 'ｅ'], ['r', 'ｒ']]], ['PTS', ['x₁', 'y₁', 'x₂', 'y₂', 'x₃', 'y₃']], ['EST', ['\uE012', 'ŷ']], ['PROB', [['P(', 'Ρ('], ['Q(', 'Ԛ('], ['R(', 'Ʀ('], 't(']]]], ['A-Z', L_VAR(D.vars)]],
  [['DYNA', ['D Start', 'D End', 'D pitch']], ['TABL', ['F Start', 'F End', 'F pitch', 'F Result']], ['RECR', ['R Start', 'R End', 'R Result', ...['a', 'b', 'c'].flatMap(c => ['₀', '₁', '₂', 'ₙStart'].map(q => c + q))]]]]);
// ---------- editor de matrices ----------
const MATS = { nom: 'MATRIZ', i: 0, draw() { rect(0, 0, W, 8, 1); chico('MATRIX', 3, 1, 0); const p = Math.max(0, Math.min(this.i - 3, 20)); for (let k = 0; k < 6; k++) { const n = String.fromCharCode(65 + k + p), m = D.matrices[n], y = 9 + k * 8, s = k + p === this.i; if (s) rect(0, y - 1, W, 8, 1); txt('Mat ' + n + ' :' + (m && m.length ? m.length + '×' + m[0].length : 'None'), 2, y, s ? 0 : 1); } barra(['!EDIT', '!DEL', '!DEL·A', '', '', '!DIM']); },
  key(c) { const n = String.fromCharCode(65 + this.i), m = D.matrices[n]; if (c === 'UP') this.i = (this.i + 25) % 26; if (c === 'DOWN') this.i = (this.i + 1) % 26; if (c === 'EXIT') modo = this.vuelve; if (c === 'F2') { delete D.matrices[n]; guardar(); } if (c === 'F3') abrir('DELETE ALL?', [['No', () => {}], ['Si', () => { for (const k in D.matrices) delete D.matrices[k]; guardar(); }]]); const dim = () => formulario('DIMENSION MAT ' + n, [['Filas', m ? m.length : 2], ['Columnas', m ? m[0].length : 2]], ([f, q]) => { if (!(f >= 1 && q >= 1 && f <= 99 && q <= 99) || f % 1 || q % 1) throw CAS.MA('Dim ERROR'); D.matrices[n] = Array.from({ length: f }, (_, i) => Array.from({ length: q }, (_, j) => (m && m[i] && m[i][j]) || 0)); this.editar(n); }); if (c === 'F6' || (!m && (c === 'EXE' || c === 'F1'))) dim(); else if (c === 'EXE' || c === 'F1') this.editar(n); },
  editar(n) { const M = D.matrices[n], padre = this, g = { nom: 'MAT ' + n, f: 0, c: 0, ed: null, vuelve: this, ins(s) { (this.ed = this.ed || new Ed()).ins(s); }, draw() { chico(n, 2, 1); const f0 = Math.max(0, Math.min(this.f - 2, M.length - 5)), c0 = Math.max(0, Math.min(this.c - 1, M[0].length - 3)); for (let k = 0; k < 3; k++) { if (M[0][k + c0] === undefined) continue; chico(String(k + c0 + 1), 34 + k * 40, 1); for (let i = 0; i < 5 && i + f0 < M.length; i++) { if (!k) chico(String(i + f0 + 1), 1, 10 + i * 8); const s = corto(Array.isArray(M[i + f0][k + c0]) ? M[i + f0][k + c0][0] : M[i + f0][k + c0], 6), y = 9 + i * 8, q = i + f0 === this.f && k + c0 === this.c; if (q) rect(9 + k * 40, y - 1, 39, 8, 1); txt(s, 48 + k * 40 - s.length * 6, y, q ? 0 : 1); } } for (let i = 0; i < W; i++) px(i, 7); for (let j = 0; j < 48; j++) px(8, j); if (this.ed) pintaEd(this.ed, 0, 50, 1, this.ed.lineas().cu[0]); else { const s = fmt(M[this.f][this.c]); txt(s, W - s.length * 6, 50); } },
    key(k) { const e = this.ed, nf = M.length, nc = M[0].length; if (e) { if (k === 'DEL') { e.del(); if (!e.t.length) this.ed = null; return; } if (k === 'LEFT') return e.mover(-1); if (k === 'RIGHT') return e.mover(1); if (k === 'EXIT' || k === 'AC') { this.ed = null; return; } if (k === 'EXE') { intento(() => { M[this.f][this.c] = evalNum(e.s); this.ed = null; guardar(); if (++this.c === nc) { this.c = 0; this.f = (this.f + 1) % nf; } }); } return; } if (k === 'EXIT') { modo = padre; } if (k === 'UP') this.f = (this.f + nf - 1) % nf; if (k === 'DOWN') this.f = (this.f + 1) % nf; if (k === 'LEFT') this.c = (this.c + nc - 1) % nc; if (k === 'RIGHT' || k === 'EXE') this.c = (this.c + 1) % nc; } }; modo = g; } };
// ---------- RUN·MAT ----------
const RUN = new Consola();
const fracTxt = q => { const n = q.n < 0n ? -q.n : q.n, g = q.n < 0n ? '-' : ''; return g + (D.mixta && n > q.d ? n / q.d + '⌟' + n % q.d : String(n)) + '⌟' + q.d; };
const aFrac = v => { const q = CAS.ratApprox(v, 99999, 1e-13); return q && q.d !== 1n && String(q.n).length + String(q.d).length <= 10 ? q : null; };
Object.assign(RUN, {
  nom: 'RUN·MAT',
  calc(s) {
    if (/Prog "|[?◢⇒]/.test(s)) { this.pone(s, null); return PRGM.correr('RUN', s); }
    conPos(this.ed, s, () => {
      const x = expan(s); let e, to;
      if (/List |Mat |[{}]|Dim |Seq\(|Sum |Prod |Cuml |Det |Trn |Identity |(?<!F)M(in|ax|ean|edian)\(|Augment\(/.test(x)) return this.listas(s, x);
      ({ e, to } = CAS.parse(x, true)); if (e.t === 'fn' && /^(FM(in|ax)|Pol|Rec)$/.test(e.f)) return this.pares(s, e);
      const v = CAS.ev(e, entorno(), K()); if (v.some(q => !Number.isFinite(q))) throw CAS.MA(); if (v[1] && D.cfg.cplx === 'Real' && !CAS.has(e, 'i') && !Array.isArray(D.ans) && !Object.values(D.vars).some(Array.isArray)) throw CAS.MA('Non-Real ERR');
      const r = v[1] ? v : v[0], eraF = this.frac && s.includes('Ans'); D.ans = r; if (to) D.vars[to] = r; this.frac = false; let b = fmt(r); if ((s.includes('⌟') || eraF) && !v[1] && !s.includes('.')) { const q = aFrac(r); if (q) { b = fracTxt(q); this.frac = true; } } this.pone(s, tb(b)); guardar();
    });
  },
  listas(s, x) { // listas y matrices: las resuelve el intérprete de programas
    const out = [], P = PRGM.host(), h = { vars: P.vars, listas: P.listas, matrices: P.matrices, ventana: P.ventana, grafico: P.grafico, formato: P.formato, formatoModo: P.formatoModo, ans: D.ans, angulo: K(), print: t => out.push(String(t)), printDer: t => out.push(String(t)), locate() {}, cls() {}, getkey: () => 0, programa: () => null };
    const g = BASIC.ejecutar(BASIC.compilar(x), h); let r, t0 = Date.now(); do { r = g.next(); if (Date.now() - t0 > 8000) throw CAS.MA('Time ERROR'); } while (!r.done); if (r.value && r.value.ultimo !== null && r.value.ultimo !== undefined) { D.ans = r.value.ultimo; out.push(fmt(D.ans)); } if (!out.length) out.push('Done');
    const L = out.flatMap(t => t.split('\n')).map(tb), w = Math.max(...L.map(b => b.w)); this.frac = false; this.pone(s, L.length === 1 ? L[0] : { ...vb(L), w }); guardar();
  },
  pares(s, e) {
    const A = e.a, E = entorno(), k = K(), n = i => { if (!A[i]) throw CAS.MA('Arg ERROR'); const v = CAS.evr(A[i], E, k); if (!Number.isFinite(v)) throw CAS.MA(); return v; }; let a, b, N;
    if (e.f === 'Pol') { a = Math.hypot(n(0), n(1)); b = Math.atan2(n(1), n(0)) / k; N = ['r=', 'θ=']; } else if (e.f === 'Rec') { a = n(0) * Math.cos(n(1) * k); b = n(0) * Math.sin(n(1) * k); N = ['X=', 'Y=']; }
    else { const g = e.f === 'FMin' ? -1 : 1, f = CAS.comp(A[0], E, k), i0 = n(1), i1 = n(2), m = 400; if (!(i1 > i0)) throw CAS.MA('Arg ERROR'); let q = i0; for (let i = 1; i <= m; i++) { const x = i0 + (i1 - i0) * i / m; if (g * f(x) > g * f(q)) q = x; } let l = Math.max(i0, q - (i1 - i0) / m), r = Math.min(i1, q + (i1 - i0) / m); for (let i = 0; i < 90; i++) { const u = l + (r - l) * .382, v = l + (r - l) * .618; if (g * f(u) < g * f(v)) l = u; else r = v; } a = (l + r) / 2; const z = Math.round(a * 1e6) / 1e6; if (Math.abs(f(z) - f(a)) < 1e-11 * (1 + Math.abs(f(a)))) a = z; b = f(a); N = ['X=', 'Y=']; }
    const lim0 = v => Math.abs(v) < 1e-14 ? 0 : v; D.ans = lim0(a); this.frac = false; this.pone(s, vb([tb(N[0] + fmt(lim0(a))), tb(N[1] + fmt(lim0(b)))])); guardar();
  },
  dms() { if (this.ed.t.length) this.calc(this.ed.s); const u = this.it[this.it.length - 1]; if (!u || typeof D.ans !== 'number' || aviso) return; const a = Math.abs(D.ans); let g = Math.floor(a + 1e-12), m = Math.floor((a - g) * 60 + 1e-9), q = +((a - g) * 3600 - m * 60).toFixed(6); if (q >= 60) { q = 0; m++; } u.caja = tb((D.ans < 0 ? '-' : '') + g + '°' + m + "'" + Math.abs(q) + '"'); },
  verFrac(cambia) { const u = this.it[this.it.length - 1]; if (!u || typeof D.ans !== 'number' || this.ed.t.length) return false; if (cambia) D.mixta = !D.mixta; const q = aFrac(D.ans); if (!q) return true; if (this.frac && !cambia) { u.caja = tb(fmt(D.ans)); this.frac = false; } else { u.caja = tb(fracTxt(q)); this.frac = true; } guardar(); return true; },
  ins(s) { if (s === '⌟' && this.verFrac(false)) return; Consola.prototype.ins.call(this, s); },
  draw() { this.dibujar(); barra(['!MAT']); },
  key(c) { if (c === 'F1') { MATS.vuelve = this; modo = MATS; return; } if (c === 'OPTN') return oOPTN(); if (c === 'VARS') return oVARS(); if (c === 'PRGM') return oPRGM(); if (c === 'FD') return void this.verFrac(true); this.tecla(c); }
});
//@incluir algebra.js

// ---------- formulario de valores ----------
function formulario(tit, campos, listo, extra = {}) { // campos: [nombre, valor]
  const f = { nom: tit, i: 0, ed: null, vuelve: modo, ins(s) { (this.ed = this.ed || new Ed()).ins(s); }, draw() { rect(0, 0, W, 8, 1); chico(tit, 3, 1, 0); const n = 5, p = Math.max(0, Math.min(this.i - 2, campos.length - n)); for (let k = 0; k < n && k + p < campos.length; k++) { const q = k + p, y = 10 + k * 9, s = q === this.i; if (this.ed && s) { txt(campos[q][0] + ':', 1, y); const x0 = campos[q][0].length * 6 + 7, L = this.ed.lineas(Math.floor((W - x0) / 6)); pintaEd(this.ed, x0, y, 1, L.cu[0]); } else { if (s) rect(0, y - 1, W, 9, 1); txt(campos[q][0] + ':', 1, y, s ? 0 : 1); const v = campos[q][2] || corto(campos[q][1], 13); txt(v.slice(0, 14), W - Math.min(14, v.length) * 6, y, s ? 0 : 1); } } barra(extra.barra || ['', '', '', '', '', 'OK']); },
    fija() { if (!this.ed) return true; return intento(() => { const s = this.ed.s; campos[this.i][1] = evalNum(s); if (extra.exacto) campos[this.i][2] = s; this.ed = null; return true; }); },
    key(c) { if (this.ed) { if (c === 'DEL') { this.ed.del(); if (!this.ed.t.length) this.ed = null; return; } if (c === 'LEFT') return this.ed.mover(-1); if (c === 'RIGHT') return this.ed.mover(1); if (c === 'AC' || c === 'EXIT') { this.ed = null; return; } } if (['EXE', 'DOWN', 'UP'].includes(c)) { const h = !!this.ed; if (!this.fija()) return; if (extra.alFijar && h) extra.alFijar(campos, this.i); if (c === 'EXE' && !h && (extra.sale || this.i === campos.length - 1) && !extra.F6) return this.fin(); this.i = c === 'UP' ? Math.max(0, this.i - 1) : Math.min(campos.length - 1, this.i + 1); } else if (c === 'F6' && !extra.F6) { if (this.fija()) this.fin(); } else if (c === 'EXIT') { if (extra.sale) { if (this.fija()) this.fin(); } else modo = this.vuelve; } else if (extra[c]) { if (c === 'F6' && !this.fija()) return; extra[c](campos, this.i, this); this.ed = null; } },
    fin() { modo = this.vuelve; intento(() => listo(campos.map(x => x[1]), campos.map(x => x[2] || String(x[1])))); guardar(); } }; modo = f;
}
// visor de resultados con desplazamiento
function visor(tit, e) { const v = { nom: tit, x: 0, y: 0, apr: false, vuelve: modo, draw() { this.b = this.b || caja(this.apr ? CAS.CMD.approx(e) : e); this.b.d(2 - this.x, 10 - this.y); rect(0, 0, W, 8, 1); chico(tit, 3, 1, 0); barra(['', '', '', '', this.apr ? 'EXACT' : 'DEC', '']); }, key(c) { const mx = Math.max(0, this.b.w + 4 - W), my = Math.max(0, this.b.h - 44); if (c === 'RIGHT') this.x = Math.min(mx, this.x + 18); if (c === 'LEFT') this.x = Math.max(0, this.x - 18); if (c === 'DOWN') this.y = Math.min(my, this.y + 9); if (c === 'UP') this.y = Math.max(0, this.y - 9); if (c === 'F5' || c === 'FD') { this.apr = !this.apr; this.b = null; this.x = this.y = 0; } if (c === 'EXIT' || c === 'EXE' || c === 'AC') modo = this.vuelve; } }; modo = v; }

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

// ---------- ecuaciones ----------
const EQUA = {
  nom: 'EQUATION', draw() { rect(0, 0, W, 8, 1); chico('EQUATION', 3, 1, 0); txt('Select Type', 1, 12); txt('F1:Simultaneous', 1, 22); txt('F2:Polynomial', 1, 32); txt('F3:Solver', 1, 42); barra(['!SIML', '!POLY', '!SOLV']); },
  key(c) {
    const otro = (t, m, f) => pedir(t, s => { const n = evalNum(s); if (n % 1 || n < 2 || n > m) throw CAS.MA('Arg ERROR'); f(n); });
    if (c === 'F1') { const sis = n => { const k = 'abcdefghijklmnopqrstuvwxyz1234', F = []; for (let i = 1; i <= n; i++) for (let j = 0; j <= n; j++) F.push([(j < n ? k[j] : '=') + i, 0]); formulario('SISTEMA ' + n + 'X' + n, F, (_, s) => { const M = []; for (let i = 0; i < n; i++) M.push(s.slice(i * (n + 1), (i + 1) * (n + 1)).map(q => this.ex(q))); const r = CAS.gauss(M); if (!r) throw CAS.MA('Singular'); visor('SOLUCION', { t: 'list', a: r.map((v, i) => ({ t: '=', l: CAS.S(n > 5 ? 'X' + [...String(i + 1)].map(d => SUB[d]).join('') : 'XYZTU'[i]), r: v })) }); }, { exacto: true }); }; opciones([[...[2, 3, 4, 5].map(n => [String(n), () => sis(n)]), ['n', () => otro('Incognitas (2-30)?', 30, sis)]]]); }
    if (c === 'F2') { const pol = n => formulario('POLINOMIO GRADO ' + n, Array.from({ length: n + 1 }, (_, i) => ['X^' + (n - i), 0]), (_, s) => { const X = CAS.S('X'), L = s.map(q => this.ex(q)); if (CAS.is0(L[0])) throw CAS.MA(); visor('RAICES', CAS.solve(CAS.add(...L.map((k, i) => CAS.mul(k, i === n ? CAS.N(1) : CAS.pow(X, CAS.N(n - i))))), X)); }, { exacto: true }); opciones([[['2', () => pol(2)], ['3', () => pol(3)], ['n', () => otro('Grado (2-30)?', 30, pol)]]]); }
    if (c === 'F3') pedir('Eq:', s => this.resolver(s), this.eq || ''); if (c === 'EXIT') ir(MENU);
  },
  resolver(s) { // Solver: tabla de variables, F6 despeja la que está marcada
    this.eq = s; let { e } = CAS.parse(expan(s), true); if (e.t !== '=') e = { t: '=', l: e, r: CAS.F(0) }; const V = [...CAS.syms(e)].filter(v => /^[A-Zrθ]$/.test(v)); if (!V.length) throw CAS.MA('Var ERROR');
    formulario(s.slice(0, 30), [...V.map(v => [v, typeof D.vars[v] === 'number' ? D.vars[v] : 0]), ['Upper', 9e99], ['Lower', -9e99]], () => {}, { barra: ['', '', '', '', '', '!SOLV'], F6: (C, i) => { if (i >= V.length) return; intento(() => {
      const E = entorno(); C.slice(0, V.length).forEach(x => { E[x[0]] = x[1]; D.vars[x[0]] = x[1]; }); const u = V[i], hi = C[V.length][1], lo = C[V.length + 1][1], f = (q, x) => CAS.evr(q, { ...E, [u]: x }, K()), F = x => f(e.l, x) - f(e.r, x); let x = NaN;
      for (const x0 of [C[i][1], 1, -1, 10, -10, .1, 100, 1000]) { let a = Math.max(lo, Math.min(hi, x0)); for (let k = 0; k < 80; k++) { const h = 1e-6 * Math.max(1, Math.abs(a)), y = F(a), d = (F(a + h) - F(a - h)) / (2 * h); if (y === 0 || !d || !Number.isFinite(y)) break; const n = a - y / d; if (Math.abs(n - a) <= 1e-14 * Math.max(1, Math.abs(n))) { a = n; break; } a = n; } if (Math.abs(F(a)) < 1e-8 * (1 + Math.abs(f(e.l, a)))) { x = a; break; } }
      if (Number.isNaN(x)) throw CAS.MA("Can't Solve"); if (x < lo || x > hi) throw CAS.MA('Out of Range'); x = +x.toPrecision(14); D.vars[u] = D.ans = x; C[i][1] = x; guardar(); visor('SOLVE ' + u, { t: 'list', a: [CAS.rel(CAS.S(u), CAS.F(x)), CAS.rel(CAS.S('Lft'), CAS.F(f(e.l, x))), CAS.rel(CAS.S('Rgt'), CAS.F(f(e.r, x)))] }); }); } });
  }, ex(s) { try { const e = CAS.parse(s).e; if (!CAS.syms(e).size) return e; } catch (x) {} return CAS.F(evalNum(s)); }
};

// ---------- programas ----------
const COD = { F1: 79, F2: 69, F3: 59, F4: 49, F5: 39, F6: 29, SHIFT: 78, CTRL: 68, OPTN: 58, MENU: 48, LEFT: 38, UP: 28, ALPHA: 77, VARS: 67, POW: 57, EXIT: 47, DOWN: 37, RIGHT: 27, XTT: 76, LOG: 66, LN: 56, SIN: 46, COS: 36, TAN: 26, FRAC: 75, SQ: 65, LPAR: 55, RPAR: 45, COMMA: 35, STO: 25, N7: 74, N8: 64, N9: 54, DEL: 44, N4: 73, N5: 63, N6: 53, MUL: 43, DIV: 33, N1: 72, N2: 62, N3: 52, ADD: 42, SUB: 32, N0: 71, DOT: 61, EXP: 51, NEG: 41, EXE: 31 };
const PRGM = {
  nom: 'PROGRAM', v: 'lista', i: 0, get L() { return Object.keys(D.prog).sort(); }, ins(s) { if (this.v === 'ed') this.ed.ins(s); else if (this.v === 'run' && this.inp) this.inp.ins(s); },
  draw() {
    if (this.v === 'lista') { rect(0, 0, W, 8, 1); chico('PROGRAM LIST', 3, 1, 0); const L = this.L; this.i = Math.max(0, Math.min(this.i, L.length - 1)); const p = Math.max(0, Math.min(this.i - 3, L.length - 6)); for (let k = 0; k < 6 && k + p < L.length; k++) { const y = 9 + k * 8, s = k + p === this.i, n = String(D.prog[L[k + p]].length); if (s) rect(0, y - 1, W, 8, 1); txt(L[k + p].slice(0, 12), 2, y, s ? 0 : 1); txt(n, W - n.length * 6, y, s ? 0 : 1); } if (!L.length) txt('No Programs', 30, 28); barra(this.pg ? ['!SRC', '!REN', '', '', '', '!▷'] : ['!EXE', '!EDIT', '!NEW', '!DEL', '!DEL·A', '!▷']); }
    else if (this.v === 'ed') { rect(0, 0, W, 8, 1); chico('= ' + this.n + ' =', 3, 1, 0); const cu = this.ed.lineas().cu[0]; this.top = Math.max(cu - 5, Math.min(this.top || 0, cu)); pintaEd(this.ed, 0, 8, 6, this.top); barra(['JUMP', '!SRC', 'MAT', 'LIST', 'GRPH', 'SYBL']); }
    else { if (this.graf.draw) { this.graf.draw(); rect(0, 56, W, 8, 0); } else if (this.graf) LCD.set(this.gb); else { this.T.forEach((l, j) => txt(l.join(''), 0, j * 8)); } if (this.inp) { const n = this.inp.lineas().L.length, y = Math.min(this.cy * 8, 64 - n * 8); rect(0, y, W, n * 8, 0); pintaEd(this.inp, 0, y, n); } if (this.pausa) { if (parpadeo) txt('◢', 122, 56, 1); } }
  },
  key(c, id) { // en 'run', las flechas recorren la tabla o los resultados que estén a la vista
    if (this.v === 'run') { if (c === 'AC') { this.fin('Break'); return; } if (this.graf.key && !this.inp && /^(UP|DOWN|LEFT|RIGHT)$/.test(c)) return this.graf.key(c); if (this.inp) { const e = this.inp; if (c === 'EXE') { const s = e.s; this.inp = null; this.wr(s); this.sig(s); } else if (c === 'DEL') e.del(); else if (c === 'LEFT') e.mover(-1); else if (c === 'RIGHT') e.mover(1); } else if (this.pausa && c === 'EXE') { this.pausa = false; this.sig(); } else if (this.acabo) { if (this.src) { this.v = 'lista'; this.graf = false; modo = this.src; this.src = null; } else if (c === 'EXE') this.correr(this.n); else if (c === 'EXIT') { this.v = 'lista'; this.graf = false; } } return; }
    if (this.v === 'ed') { const e = this.ed, m = { DEL: () => e.del(), LEFT: () => e.mover(-1), RIGHT: () => e.mover(1), UP: () => e.vert(-1), DOWN: () => e.vert(1), EXE: () => e.ins('\n'), INS: () => e.pisar = !e.pisar, EXIT: () => { this.salvar(); this.v = 'lista'; }, F1: () => abrirF(0, [['TOP', () => { e.c = 0; }], ['BOTTOM', () => { e.c = e.t.length; }]]), F2: () => pedir('Search For Text', s => { const T = e.t, k = [...T.keys()].map(i => (i + e.c + 1) % T.length).find(i => T.slice(i).join('').startsWith(s)); if (k === undefined) throw CAS.MA('Not Found'); e.c = k; }), F3: () => abrirF(2, L_MAT), F4: () => abrirF(3, L_LIST), F5: () => abrirF(4, ['Cls', 'ViewWindow ', ['GRPH', GRAPHS], ['PLOT', ['Plot ', 'PlotOn ', 'PlotOff ', 'PlotChg ']], ['LINE', ['Line', 'F-Line ']], 'Text ', ['PIXL', ['PxlOn ', 'PxlOff ', 'PxlChg ', 'PxlTest(']], 'Circle ', 'Vertical ', 'Horizontal ', 'Tangent ', 'Normal ', 'Inverse ']), F6: () => abrirF(5, L_SYBL), OPTN: oOPTN, VARS: oVARSP, PRGM: oPRGM }; if (m[c]) m[c](); return; }
    const n = this.L[this.i], m = { UP: () => this.i = (this.i + this.L.length - 1) % (this.L.length || 1), DOWN: () => this.i = (this.i + 1) % (this.L.length || 1), F1: () => n && this.correr(n), EXE: () => n && this.correr(n), F2: () => n && this.editar(n), F6: () => { this.pg = !this.pg; }, F5: () => this.L.length && abrir('DELETE ALL?', [['No', () => {}], ['Si, borrar', () => { D.prog = {}; guardar(); }]]), F3: () => { pedir('Program Name', s => { s = s.replace(/[^\wθ]/g, '').toUpperCase().slice(0, 8); if (!s) throw CAS.MA('Syn ERROR'); if (!(s in D.prog)) D.prog[s] = ''; this.editar(s); }); alpha = traba = true; }, F4: () => n && abrir('BORRAR ' + n, [['No', () => {}], ['Si, borrar', () => { delete D.prog[n]; guardar(); }]]), EXIT: () => ir(MENU) }; if (this.pg && c === 'F1') { pedir('Search', s => { const k = this.L.findIndex(q => q.startsWith(s.toUpperCase())); if (k < 0) throw CAS.MA('Not Found'); this.i = k; }); alpha = traba = true; return; } if (this.pg && c === 'F2') { if (!n) return; pedir('Rename', s => { s = s.replace(/[^\wθ]/g, '').toUpperCase().slice(0, 8); if (!s || (s in D.prog && s !== n)) throw CAS.MA('Syn ERROR'); const t = D.prog[n]; delete D.prog[n]; D.prog[s] = t; guardar(); }, n); alpha = traba = true; return; } if (this.pg && /F[345]/.test(c)) return; if (m[c]) m[c]();
  },
  editar(n, pos) { this.n = n; this.ed = new Ed(D.prog[n]); this.ed.c = 0; if (pos > 1) { let l = 1; const k = this.ed.t.findIndex(t => t === '\n' && ++l === pos); if (k >= 0) this.ed.c = k + 1; } this.top = 0; this.v = 'ed'; }, salvar() { if (this.v === 'ed') { D.prog[this.n] = this.ed.s; guardar(); } },
  sube() { while (this.cy >= 8) { this.T.shift(); this.T.push(Array(21).fill(' ')); this.cy--; } },
  wr(s, der) { this.graf = false; s = String(s); const L = s.match(/[^\n]{1,21}/g) || ['']; for (let l of L) { this.sube(); if (der) l = l.padStart(21); this.T[this.cy] = [...l.padEnd(21)]; this.cy++; } this.sube(); },
  host() { const P = this, g = f => (...a) => { const s = LCD.slice(); LCD.set(P.gb); f(...a); P.gb.set(LCD); LCD.set(s); P.graf = true; }, seg = (x1, y1, x2, y2) => linea(lim(pxX(x1)), lim(pxY(y1)), lim(pxX(x2)), lim(pxY(y2)));
    return { ...hostModos(P, g), enlace: !!enlS, vars: D.vars, get ans() { return D.ans; }, set ans(v) { D.ans = v; }, get angulo() { return K(); }, set angulo(v) { D.ang = v === 1 ? 'Rad' : v > .0165 ? 'Deg' : 'Gra'; }, listas: D.listas, matrices: D.matrices, print: s => P.wr(s), printDer: s => P.wr(s, true), locate(c, f, s) { P.graf = false; [...String(s)].forEach((ch, i) => { if (f >= 1 && f <= 8 && c + i >= 1 && c + i <= 21) P.T[f - 1][c + i - 1] = ch; }); }, cls() { P.graf = false; P.T = Array.from({ length: 8 }, () => Array(21).fill(' ')); P.cy = 0; }, getkey() { const k = P.gk; P.gk = 0; return k || 0; }, programa: n => D.prog[n] ?? null, ventana: D.vw, formato: v => fmt(v), formatoModo(m, n) { D.disp = m === 'Eng' ? (D.disp === 'Eng' ? 'Norm1' : 'Eng') : m === 'Norm' ? 'Norm' + (n === 1 ? 1 : 2) : m + (n ?? 4); },
      grafico: { ...trazosProg(P, g), cls: g(() => { cls(); ejes(); }), punto: g((x, y, m) => { const i = Math.round(pxX(x)), j = Math.round(pxY(y)); if (i < 127 && j < 63) px(i, j, m); }), pixel: g((f, c, m) => { if (f >= 1 && f <= 63 && c >= 1 && c <= 127) px(c - 1, f - 1, m); }), linea: g(seg), circulo: g((x, y, r) => { let a = x + r, b = y; for (let k = 1; k <= 72; k++) { const t = k * Math.PI / 36, c = x + r * Math.cos(t), d = y + r * Math.sin(t); seg(a, b, c, d); a = c; b = d; } }), funcion: g(f => curva(x => { try { return f(x); } catch (e) { return NaN; } })), texto: g((f, c, s) => chico(String(s), c - 1, f - 1)), vertical: g(x => seg(x, D.vw.ymin, x, D.vw.ymax)), horizontal: g(y => seg(D.vw.xmin, y, D.vw.xmax, y)), mostrar() { P.graf = true; } } };
  },
  correr(n, fuente) { this.fuente = fuente; this.src = fuente ? RUN : null; if (fuente) modo = this; this.n = n; this.v = 'run'; this.T = Array.from({ length: 8 }, () => Array(21).fill(' ')); this.cy = 0; this.gb = new Uint8Array(W * H); this.graf = this.pausa = this.acabo = false; this.inp = null; this.gk = 0; const s = LCD.slice(); cls(); ejes(); this.gb.set(LCD); LCD.set(s); try { this.gen = BASIC.ejecutar(BASIC.compilar(fuente || D.prog[n]), this.host()); } catch (e) { return this.err(e); } this.sig(); },
  err(e) { if (!e.casio) console.error(e); this.gen = null; enlSuelta(this); this.inp = null; this.pausa = false; const l = e.linea, n = e.programa && D.prog[e.programa] !== undefined ? e.programa : this.n; aviso = (e.casio ? e.message : 'Error interno') + (l ? ' L' + l : ''); if (this.src && n === 'RUN') { this.v = 'lista'; modo = this.src; this.src = null; return; } this.src = null; this.editar(n, l || 1); },
  sig(v, falla) { const g = this.gen; if (!g) return; clearTimeout(this.tm); let r; const t0 = performance.now(); try { do { r = falla ? g.throw(falla) : g.next(v); v = falla = undefined; } while (!r.done && r.value.t === 'tick' && performance.now() - t0 < 25); } catch (e) { this.err(e); redibujar(); return; } if (r.done) { const u = r.value && r.value.ultimo; if (u !== null && u !== undefined && !this.graf) this.wr(fmt(u), true); else if (!this.graf) this.wr('Done', true); this.gen = null; enlSuelta(this); this.acabo = true; guardar(); } else { const e = r.value; if (e.t === 'input') { this.graf = false; if (e.error) aviso = e.error; this.wr((e.texto || '') + '?'); this.inp = new Ed(); } else if (e.t === 'pausa') this.pausa = true; else if (e.t === 'enlace') enlOrden(this, g, e).then(x => { if (this.gen === g) this.sig(x); }, x => { if (this.gen === g) this.sig(undefined, x); }); else this.tm = setTimeout(() => this.sig(), e.t === 'espera' ? 15 : e.t === 'demora' ? e.ms : 0); } redibujar(); },
  fin(m) { clearTimeout(this.tm); enlSuelta(this); if (this.src && !this.gen) { this.v = 'lista'; this.graf = false; modo = this.src; this.src = null; return; } if (this.gen) { this.gen = null; this.inp = null; this.pausa = false; this.graf = false; this.wr(m); this.acabo = true; } else { this.v = 'lista'; this.graf = false; } }
};

// ---------- configuración y menú principal ----------
// SET UP a pantalla completa: ▲▼ elige el renglón y F1–F6 el valor
const ONOFF = [['On', 'On'], ['Off', 'Off']], cfg = (k, n, V) => ({ n, v: () => D.cfg[k], ops: V.map(([r, v]) => ['!' + r, () => { D.cfg[k] = v; }]) });
const F_ANG = ang => ({ n: 'Angle', v: () => D.ang, ops: ang.map(a => ['!' + a, () => { D.ang = a; }]) }), F_DISP = { n: 'Display', v: () => D.disp, ops: [['Fix', f => abrirF(f, Array.from({ length: 10 }, (_, i) => ['Fix' + i, () => { D.disp = 'Fix' + i; guardar(); }]))], ['Sci', f => abrirF(f, Array.from({ length: 10 }, (_, i) => ['Sci' + i, () => { D.disp = 'Sci' + (i || 10); guardar(); }]))], ['!Norm', () => { D.disp = D.disp === 'Norm1' ? 'Norm2' : 'Norm1'; }]] };
const F_GRAF = [cfg('draw', 'Draw Type', [['Con', 'Connect'], ['Plot', 'Plot']]), cfg('deriv', 'Derivative', ONOFF)], F_EJES = [cfg('coord', 'Coord', ONOFF), cfg('grid', 'Grid', ONOFF), cfg('axes', 'Axes', ONOFF), cfg('label', 'Label', ONOFF)];
const SETUP = { nom: 'SET UP', i: 0, draw() { const p = Math.max(0, Math.min(this.i - 3, this.F.length - 6)); for (let k = 0; k < 6 && k + p < this.F.length; k++) { const f = this.F[k + p], y = 2 + k * 8, s = k + p === this.i; if (s) rect(0, y - 1, W, 8, 1); txt(f.n.padEnd(12) + ':' + f.v(), 1, y, s ? 0 : 1); } if (p + 6 < this.F.length) txt('↓', 121, 42); barra(this.F[this.i].ops.map(o => o[0])); }, key(c) { const n = this.F.length; if (c === 'UP') this.i = (this.i + n - 1) % n; if (c === 'DOWN') this.i = (this.i + 1) % n; if (/^F\d/.test(c)) { const k = +c[1] - 1, o = this.F[this.i].ops[k]; if (o) { o[1](k); guardar(); } } if (c === 'EXIT' || c === 'EXE') { modo = this.vuelve; if (modo === GRAF) GRAF.pinta(); } } };
const setup = () => { if (modo === SETUP) return; let b = modo; while (b.vuelve) b = b.vuelve; const cas = b === ALG || b === ALGB || b === TUTOR; SETUP.F = b.setup ? b.setup() : cas ? [cfg('resp', 'Answer Type', [['Real', 'Real'], ['Cplx', 'Cplx']]), F_DISP] : b === GRPH ? [...F_GRAF, F_ANG(['Deg', 'Rad', 'Gra']), ...F_EJES, F_DISP] : [...F_GRAF, F_ANG(['Deg', 'Rad', 'Gra']), cfg('cplx', 'Complex Mode', [['Real', 'Real'], ['a+bi', 'a+bi'], ['r·eθi', 'r·e^θi']]), ...F_EJES, F_DISP]; SETUP.i = 0; SETUP.vuelve = modo; capa = null; modo = SETUP; };
const SYS = { nom: 'SYSTEM', draw() { rect(0, 0, W, 8, 1); chico('SYSTEM', 3, 1, 0); txt('Simulador FX 2.0', 4, 12); txt('no oficial', 4, 21); txt('Angulo  :' + D.ang, 4, 32); txt('Display :' + D.disp, 4, 41); barra(['!MEM', '!SETUP', '', '', '', '!RSET']); }, key(c) { if (c === 'F1') return memUso.abrir(SYS); if (c === 'F2') setup(); if (c === 'F6') abrir('RESET ALL?', [['No', () => {}], ['Si, todo', () => { D = DEF(); while (D.Y.length < 20) D.Y.push({ s: '', on: true }); D.prog = { ...BASIC.EJEMPLOS }; RUN.it = []; ALG.limpiar(); ALGB.limpiar(); guardar(); }]]); if (c === 'EXIT') ir(MENU); } };
// Menú principal con la numeración de la calculadora. Los que tienen null no están hechos.
//@incluir iconos.js
const APPS = [['RUN·MAT', RUN], ['STAT', () => STAT], ['GRPH·TBL', GRPH], ['DYNA', () => DYNA], ['RECUR', () => RECUR], ['CONICS', () => CONICS], ['EQUA', EQUA], ['PRGM', PRGM], ['CAS', () => ALG], ['ALGEBRA', () => ALGB], ['TUTOR', () => TUTOR], ['LINK', () => LINK], ['MEMORY', () => MEMORY], ['SYSTEM', SYS], ['DIFF EQ', () => DIFEQ]];
const mapa = (s, w, x, y) => { const c = Math.ceil(w / 4); for (let k = 0; k < s.length; k++) for (let b = 0, v = parseInt(s[k], 16); b < 4; b++) if (v >> (3 - b) & 1) px(x + (k % c) * 4 + b - (c * 4 - w), y + Math.floor(k / c)); };
const MENU = { nom: 'MENU', i: 0, f: 0, draw() { // tres filas a la vista, como la calculadora; f es la primera
  const r = this.i >> 2, tot = Math.ceil(APPS.length / 4); this.f = Math.min(r, Math.max(this.f, r - 2)); mapa(TIT_MENU, 128, 0, 0);
  APPS.forEach((_, k) => { const f = (k >> 2) - this.f; if (f < 0 || f > 2) return; const x = (k % 4) * 30, y = 7 + f * 19; zona(x, y, 30, 19, () => this.entra(k)); mapa(ICONOS[k], 29, x + 1, y + 1); if (k === this.i) for (let a = 0; a < 30; a++) for (let b = 0; b < 19; b++) px(x + a, y + b, -1); });
  if (this.f + 3 < tot) txt('↓', 121, 56); if (this.f) txt('↑', 121, 8); },
  entra(i) { this.i = i; let m = APPS[i][1]; if (!m) { aviso = 'No incluido'; return; } if (typeof m === 'function') m = m(); ir(m); },
  ins(s) { let k = /^[1-9]$/.test(s) ? +s - 1 : 'ABCDEF'.includes(s) ? 9 + 'ABCDEF'.indexOf(s) : LETRA.slice(0, 6).indexOf(s); if (k >= 0 && !/^[1-9A-F]$/.test(s)) k += 9; if (k >= 0) this.entra(k); }, key(c) { const n = APPS.length, i = this.i; if (c === 'LEFT') this.i = (i + n - 1) % n; if (c === 'RIGHT') this.i = (i + 1) % n; if (c === 'UP') this.i = i > 3 ? i - 4 : i; if (c === 'DOWN') this.i = Math.min(n - 1, i + 4); if (c === 'EXE') this.entra(i); } };
const ir = m => { PRGM.salvar(); menu = capa = null; preg = null; GRPH.origen = null; if (modo === PRGM && PRGM.gen) PRGM.fin('Break'); if (m === PRGM) { PRGM.v = 'lista'; PRGM.i = 0; PRGM.graf = false; } modo = m; };

// ---------- entrada ----------
function redibujar() {
  zonas = []; cls(); if (encendida) { modo.draw(); if (preg) { zona(0, 0, W, H); marco(0, 20, W, 24); txt(preg.tit, 3, 23); const c = preg.ed.lineas(20).cu; pintaEd(preg.ed, 3, 33, 1, c[0]); } if (menu) pintaMenu(); if (aviso) { const w = Math.min(W, Math.max(aviso.length, 11) * 6 + 8), x = (W - w) >> 1; zona(0, 0, W, H, () => { aviso = null; }); marco(x, 17, w, 26); marco(x + 1, 18, w - 2, 24); txt(aviso, (W - aviso.length * 6) >> 1, 22); chico('PULSE ESC', (W - 36) >> 1, 33); } if (shift && (modo.ed === undefined || !modo.ed)) { rect(123, 0, 5, 7, 1); chico('S', 124, 1, 0); } if (ctrl) { rect(123, 0, 5, 7, 1); chico('C', 124, 1, 0); } if (cartel) { const w = cartel.length * 4 + 5; rect(W - w, 0, w, 7, 1); chico(cartel, W - w + 3, 1, 0); } } volcar();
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
  CATCAL() { abrir('CATALOG', insM(...CATALOGO)); menu.cat = true; },
  HCOPY() { const f = lienzo; setTimeout(() => { if (window.Android) { avisar(Android.imagen(f.toDataURL('image/png').split(',')[1]) ? 'H-COPY' : 'ERROR'); return redibujar(); } f.toBlob(async b => { let r = 'H-COPY'; if (escritorio) r = await escritorio('guardar', { nombre: 'pantalla-fx2.png', datos: [...new Uint8Array(await b.arrayBuffer())] }).then(() => r, () => 'ERROR'); else bajaBlob('pantalla-fx2.png', b); avisar(r); redibujar(); }); }, 30); }
};
const quit = () => { capa = null; if (modo === PRGM) { if (PRGM.gen) return PRGM.fin('Break'); PRGM.salvar(); PRGM.v = 'lista'; PRGM.graf = false; return; } while (modo.vuelve) modo = modo.vuelve; if (modo === GRPH) GRPH.ed = null; if (modo.salir) modo.salir(); };
function orden(c, id) {
  if (aviso) { aviso = null; return; }
  if (c === 'OFF') { encendida = false; apagar(); return; } if (GLOBAL[c]) { if (c !== 'HCOPY') menu = null; return GLOBAL[c](); } if (c === 'QUIT') { menu = preg = null; return quit(); } if (menu) return teclaMenu(c);
  if (capa && /^F\d$/.test(c)) return teclaCapa(c); if (capa && (c === 'EXIT' || c === 'EXE')) { capa = null; if (c === 'EXIT') return; }
  if (preg) { const p = preg; if (c === 'OPTN') return oOPTN(); if (c === 'VARS') return oVARS(); if (c === 'EXE') { if (p.ed.t.length) { preg = null; alpha = traba = false; intento(() => p.cb(p.ed.s)); } } else if (c === 'EXIT') { preg = null; alpha = traba = false; } else if (c === 'AC') p.ed.set(''); else if (c === 'DEL') p.ed.del(); else if (c === 'LEFT') p.ed.mover(-1); else if (c === 'RIGHT') p.ed.mover(1); return; }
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
lienzo = Teclado.montar(document.getElementById('calc'), { onKey: tecla, onText: s => { parpadeo = true; if (encendida) texto(s); redibujar(); } }); ctx = lienzo.getContext('2d'); conectarPantalla();
document.addEventListener('paste', e => { const s = e.clipboardData.getData('text'); if (s && encendida && !menu && !aviso) { pegar(deAfuera(s)); redibujar(); } });
document.addEventListener('copy', e => { const s = porCopiar === null ? textoCopia() : porCopiar; if (s) { e.clipboardData.setData('text/plain', s); e.preventDefault(); } });
// En el celular beforeunload casi nunca llega: se guarda también al pasar a segundo plano
// Como aplicación (APK o ventana propia en la compu) OFF además la cierra, y la ventana toma el tamaño justo de la calculadora
// (en la aplicación de escritorio, el tamaño lo pone fuentes/escritorio/src-tauri/src/main.rs)
const esApp = () => matchMedia('(display-mode: standalone)').matches;
function apagar() { setTimeout(() => { if (encendida) return; alSalir(); if (window.Android) Android.cerrar(); else if (escritorio) escritorio('cerrar'); else if (esApp()) window.close(); }, 300); }
function ajustarVentana() { if (window.Android || escritorio || !esApp() || matchMedia('(pointer: coarse)').matches) return; const dx = Math.max(0, outerWidth - innerWidth), dy = Math.max(0, outerHeight - innerHeight), h = Math.min(860, screen.availHeight - dy); resizeTo(Math.round(Math.max(320, Math.min(440, h * .6))) + dx, h + dy); }
[60, 500].forEach(t => setTimeout(ajustarVentana, t));
const alSalir = () => { PRGM.salvar(); guardar(); };
['beforeunload', 'pagehide'].forEach(n => window.addEventListener(n, alSalir));
// La ventana de escritorio se cierra sin avisarle a la página: se guarda después de cada tecla
if (escritorio) ['keyup', 'pointerup'].forEach(n => window.addEventListener(n, () => setTimeout(alSalir)));
document.addEventListener('visibilitychange', () => { if (document.hidden) alSalir(); });
setInterval(() => { if (modo === PRGM && PRGM.gen && !PRGM.inp && !PRGM.pausa) return; parpadeo = !parpadeo; redibujar(); }, 500);
modo = MENU; redibujar(); window.fxAtras = () => { if (!encendida || (modo === MENU && !menu && !preg && !aviso)) return true; tecla('EXIT'); return false; }; window.FX = { lcd: LCD, tecla, texto, D: () => D, estado: () => ({ modo: modo.nom, aviso, menu: menu && menu.items.map(i => i[0]), tutor: TUTOR.sol && { ...TUTOR.sol, e: TUTOR.sol.e && CAS.str(TUTOR.sol.e) }, pasos: TUTOR.P && TUTOR.P.map(p => [p.s, CAS.str(p.e)]) }) };
})();
