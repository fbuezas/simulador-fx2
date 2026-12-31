// Tocar la pantalla: poner el cursor, elegir en los menús y, manteniendo apretado, copiar y pegar con el portapapeles del sistema.
// Mientras se dibuja, cada parte anota su zona; vale la última anotada, que es la que quedó arriba. `ed` marca las que tienen cursor.
import { avisar, pegar, redibujar, textoCopia } from './acciones';
import { H, W } from './resolucion';
import { encendida, lienzo } from './lcd';
import { D, fmt } from './datos';
import { Ed, ponParpadeo } from './editor';
import { PRGMed, aviso, menu, modo, preg } from './interfaz';
import { RUN } from './run';

export let zonas = [];
export const zona = (x, y, w, h, toca?: any, ed?: any) => zonas.push({ x, y, w, h, toca, ed });
const zonaEn = (x, y) => zonas.findLast(z => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h);
// Zona de un editor: `corrido` son las letras que quedaron a la izquierda cuando se ve un solo renglón
export function zonaEd(ed, x0, y0, filas, primera, corrido) {
  const n = Math.floor((W - x0) / 6),
    uno = corrido !== null;
  zona(
    x0,
    y0,
    W - x0,
    filas * 8,
    (x, y) => {
      const q = Math.round((x - x0) / 6);
      ed.c = uno ? ed.cerca(0, q + corrido, Infinity) : ed.cerca(primera + Math.floor((y - y0) / 8), q, n);
      if (modo.ed === ed && modo.hecho) modo.hecho = false;
      if (modo.ed === ed && modo.foco) modo.foco = false;
      ponParpadeo(true);
    },
    ed,
  );
}

// ---------- portapapeles del sistema ----------
export let porCopiar = null; // lo que copia el próximo evento copy, si no es lo de la pantalla
async function aPapelera(s) {
  if (window.Android) return Android.copiar(s);
  try {
    await navigator.clipboard.writeText(s);
  } catch (e) {
    porCopiar = s;
    try {
      if (!document.execCommand('copy')) throw e;
    } finally {
      porCopiar = null;
    }
  }
}
async function dePapelera() {
  return window.Android ? Android.pegar() : navigator.clipboard.readText();
}
// Lo escrito en otro programa: 2*3/4, 1.5E3, sqrt(2), pi. En el editor de programas queda como viene
export const deAfuera = s =>
  PRGMed() && !preg
    ? s
    : s
        .trim()
        .replace(/\*\*/g, '^')
        .replace(/\*(?!Row)/g, '×')
        .replace(/\//g, '÷')
        .replace(/d÷dx/g, 'd/dx')
        .replace(/d²÷dx²/g, 'd²/dx²')
        .replace(/[−–]/g, '-')
        .replace(/(\d\.?)[eE](?=[+-]?\d)/g, '$1ᴇ')
        .replace(/\bsqrt\b/g, '√')
        .replace(/\bpi\b/gi, 'π')
        .replace(/[\n\t]+/g, ' ');
const paraAfuera = s => s.replace(/ᴇ\+?/g, 'E');

// ---------- cuadro de copiar y pegar ----------
let papel = null;
const cierraPapel = () => {
  if (papel) papel.remove();
  papel = null;
};
function abrePapel(px0, py0, z) {
  cierraPapel();
  if (!encendida || menu || aviso) return;
  const ed = (z && z.ed) || (preg ? preg.ed : modo.ed instanceof Ed ? modo.ed : null),
    u = modo === RUN && RUN.it[RUN.it.length - 1],
    I = [];
  const copia = s => async () => {
    try {
      await aPapelera(s);
      avisar('COPY');
    } catch (e) {
      avisar('ERROR');
    }
    redibujar();
  };
  const it = (z && z.item) || u;
  if (ed && ed.t.length) I.push(['Copiar', copia(ed.s)]);
  else if (it && !preg) I.push(['Copiar cuenta', copia(it.s)]);
  else if (textoCopia()) I.push(['Copiar', copia(paraAfuera(textoCopia()))]);
  if (u && u.caja && !Array.isArray(D.ans) && typeof D.ans === 'number' && !preg)
    I.push(['Copiar resultado', copia(paraAfuera(fmt(D.ans)))]);
  if (preg || modo.ins)
    I.push([
      'Pegar',
      async () => {
        let s;
        try {
          s = await dePapelera();
        } catch (e) {
          avisar('CTRL+V');
          return redibujar();
        }
        if (s) {
          pegar(deAfuera(s));
          redibujar();
        }
      },
    ]);
  if (!I.length) return;
  papel = document.createElement('div');
  papel.className = 'fx-papel';
  papel.setAttribute('role', 'menu');
  I.forEach(([t, f]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t;
    b.setAttribute('role', 'menuitem');
    b.addEventListener('mousedown', e => e.preventDefault());
    b.addEventListener('click', () => {
      cierraPapel();
      f();
    });
    papel.appendChild(b);
  });
  const m = lienzo.parentNode;
  m.appendChild(papel);
  const r = m.getBoundingClientRect();
  papel.style.left =
    Math.max(4, Math.min(r.width - papel.offsetWidth - 4, px0 - r.left - papel.offsetWidth / 2)) + 'px';
  papel.style.top =
    Math.max(4, Math.min(r.height - papel.offsetHeight - 4, py0 - r.top - papel.offsetHeight - 12)) + 'px';
}

// ---------- dedo y mouse ----------
export function conectarPantalla() {
  let ap = null,
    espera: any = 0;
  const punto = e => {
    const r = lienzo.getBoundingClientRect(),
      b = lienzo.clientLeft;
    return [
      ((e.clientX - r.left - b) / lienzo.clientWidth) * W,
      ((e.clientY - r.top - lienzo.clientTop) / lienzo.clientHeight) * H,
    ];
  };
  const largo = e => {
    clearTimeout(espera);
    if (ap) ap.largo = true;
    const [x, y] = punto(e);
    if (navigator.vibrate && e.pointerType === 'touch') navigator.vibrate(15);
    abrePapel(e.clientX, e.clientY, zonaEn(x, y));
  };
  lienzo.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    const [x, y] = punto(e);
    ap = { x: e.clientX, y: e.clientY, z: papel ? null : zonaEn(x, y), largo: !!papel, mueve: false };
    cierraPapel();
    if (ap.largo) return;
    try {
      lienzo.setPointerCapture(e.pointerId);
    } catch (x) {}
    clearTimeout(espera);
    espera = setTimeout(() => largo(e), 500);
  });
  lienzo.addEventListener('pointermove', e => {
    if (!ap || ap.largo || !e.isPrimary) return;
    if (!ap.mueve && Math.hypot(e.clientX - ap.x, e.clientY - ap.y) < 8) return;
    ap.mueve = true;
    clearTimeout(espera);
    if (ap.z && ap.z.ed && encendida) {
      ap.z.toca(...punto(e));
      redibujar();
    }
  }); // arrastrar lleva el cursor
  lienzo.addEventListener('pointerup', e => {
    clearTimeout(espera);
    const a = ap;
    ap = null;
    if (!a || a.largo || a.mueve || !encendida || e.button !== 0) return;
    if (a.z && a.z.toca) {
      a.z.toca(...punto(e));
      redibujar();
    }
  });
  lienzo.addEventListener('pointercancel', () => {
    clearTimeout(espera);
    ap = null;
  });
  lienzo.addEventListener('contextmenu', e => {
    e.preventDefault();
    if (!papel) largo(e);
  }); // botón derecho, y lo que manda Android al mantener apretado
  document.addEventListener(
    'pointerdown',
    e => {
      if (papel && !papel.contains(e.target) && e.target !== lienzo) cierraPapel();
    },
    true,
  );
  window.addEventListener(
    'keydown',
    e => {
      if (!papel || (papel.contains(e.target) && e.key !== 'Escape')) return;
      cierraPapel();
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
}

// Para cambiarlas desde otro módulo
export const ponZonas = v => (zonas = v);
