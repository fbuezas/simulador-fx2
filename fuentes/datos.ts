// Aplicación de escritorio (Tauri): escritorio(comando, datos) llama a main.rs. En el navegador y en Android es undefined
import type { Datos } from './tipos';
import { FXV } from './version';
import { BASIC } from './basic';
import { CAS } from './cas';

export const escritorio = window.__TAURI_INTERNALS__ && window.__TAURI_INTERNALS__.invoke;

// ---------- estado que se guarda ----------
// La primera vez empieza con los programas y datos de la 2.0, si están en este equipo. Desde ahí cada una guarda lo suyo
if (FXV === 3)
  try {
    for (const n of ['simulador', 'almacen'])
      if (localStorage.getItem('fx3-' + n) === null && localStorage.getItem('fx2-' + n) !== null)
        localStorage.setItem('fx3-' + n, localStorage.getItem('fx2-' + n));
  } catch (e) {}
const CLAVE = 'fx' + FXV + '-simulador';
export const DEF = (): Datos => ({
  vars: {},
  ans: 0,
  cas: {},
  casAns: '0',
  ang: 'Rad',
  disp: 'Norm2',
  base: 'Comp',
  Y: Array.from({ length: 8 }, () => ({ s: '', on: true })),
  vw: { xmin: -6.3, xmax: 6.3, xscl: 1, ymin: -3.1, ymax: 3.1, yscl: 1 },
  tab: { ini: 1, fin: 10, paso: 1 },
  prog: null,
  listas: {},
  matrices: {},
  mixta: true,
  tipo: 'Y=',
  cfg: {
    draw: 'Connect',
    deriv: 'Off',
    coord: 'On',
    grid: 'Off',
    axes: 'On',
    label: 'Off',
    cplx: 'Real',
    resp: 'Real',
  },
  vt: { min: 0, max: 6.283185307, ptch: 0.062831853 },
  vwm: {},
  gmem: {},
  pict: {},
  fact: [2, 2],
  eqn: [],
  sol: {},
});
export let D = DEF();
try {
  D = Object.assign(D, JSON.parse(localStorage.getItem(CLAVE) || '{}'));
} catch (e) {}
D.cfg = { ...DEF().cfg, ...D.cfg };
while (D.Y.length < 20) D.Y.push({ s: '', on: true });
if (D.disp === 'Eng') D.disp = 'Norm1/E';
if (!D.prog) D.prog = { ...BASIC.EJEMPLOS };
export const guardar = () => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(D));
  } catch (e) {}
};
export const K = () => ({ Rad: 1, Deg: Math.PI / 180, Gra: Math.PI / 200 })[D.ang];
export const entorno = () => {
  const e = { r: 0, θ: 0 };
  for (let i = 65; i < 91; i++) e[String.fromCharCode(i)] = 0;
  return Object.assign(e, D.vars, { Ans: D.ans });
};
export const casEnv = () => {
  const e: any = {};
  for (const k in D.cas)
    try {
      e[k] = CAS.parse(D.cas[k]).e;
    } catch (x) {}
  try {
    e.Ans = CAS.parse(D.casAns).e;
  } catch (x) {}
  e.$eqn = D.eqn;
  return e;
};
export const enEng = () => /Eng|\/E/.test(D.disp),
  conEng = s => s + (enEng() ? '/E' : ''); // Norm2/E: notación de ingeniería sobre Norm2
export function fmt(v): string {
  if (Array.isArray(v) && v[1] && D.cfg.cplx === 'r·e^θi')
    return fmt(Math.hypot(...v)) + 'e^(' + fmt(Math.atan2(v[1], v[0]) / K()) + 'i)';
  if (Array.isArray(v)) {
    if (!v[1]) return fmt(v[0]);
    const im = Math.abs(v[1]) === 1 ? (v[1] < 0 ? '-' : '') : fmt(v[1]);
    return (v[0] ? fmt(v[0]) + (v[1] > 0 ? '+' : '') : '') + im + 'i';
  }
  if (!Number.isFinite(v)) return 'Ma ERROR';
  const ex = s => {
      const [m, e] = s.split('e');
      return (
        (m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m) +
        'ᴇ' +
        (e[0] === '-' ? '-' : '+') +
        e.slice(1).padStart(2, '0')
      );
    },
    a = Math.abs(v),
    [, m, n]: any[] = /^(\D+)(\d*)$/.exec(D.disp.split('/')[0]);
  if (enEng() && a) {
    const k = Math.floor(Math.log10(a) / 3 + 1e-12),
      p = 'fpnµm kMGTPE'[k + 5];
    if (p) {
      const x = v / 1000 ** k;
      return (m === 'Fix' ? x.toFixed(n) : m === 'Sci' ? x.toPrecision(Math.max(1, n)) : +x.toPrecision(10)) + p.trim();
    }
  } // 25000 = 25k
  if (m === 'Sci') {
    const [p, e] = v.toExponential(Math.max(0, n - 1)).split('e');
    return p + 'ᴇ' + (e[0] === '-' ? '-' : '+') + e.slice(1).padStart(2, '0');
  }
  if (a >= 1e10) return ex(v.toExponential(9));
  if (m === 'Fix') return v.toFixed(n);
  if (a && a < (n === '1' ? 1e-2 : 1e-9)) return ex(v.toExponential(9));
  const s = (+v.toPrecision(10)).toFixed(Math.min(20, Math.max(0, 9 - Math.floor(Math.log10(a || 1)))));
  return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
}
export const corto = (v, n) => {
  if (!Number.isFinite(v)) return 'ERROR';
  let s = String(+v.toPrecision(10)).replace('e+', 'ᴇ').replace('e', 'ᴇ');
  if (s.length <= n) return s;
  const a = Math.abs(v);
  if (a < 10 ** (n - (v < 0 ? 1 : 0)) && a >= 1e-3) {
    s = v.toFixed(Math.max(0, n - 1 - String(Math.trunc(v)).length - (v < 0 && v > -1 ? 1 : 0)));
    return s.slice(0, n).replace(/\.$/, '');
  }
  for (let d = 4; d >= 0; d--) {
    s = v.toExponential(d).replace('e+', 'ᴇ').replace('e', 'ᴇ');
    if (s.length <= n) return s;
  }
  return s.slice(0, n);
};

// Para cambiarlas desde otro módulo
export const ponD = v => (D = v);
