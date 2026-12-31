/* Teclado y carcasa del simulador ALGEBRA FX 2.0.
   Script clásico: define un único global, Teclado. No guarda el estado de
   SHIFT/ALPHA: sólo emite teclas y muestra el modo que le indica la aplicación. */

/* Disposición y leyendas según la foto de una ALGEBRA FX 2.0.
     id: [rótulo, ins, shift, alpha, leyenda SHIFT, nombre accesible, ctrl, leyenda CTRL]
     La leyenda SHIFT sólo se da cuando lo impreso difiere de lo insertado. */
var DEFS = {
  F1: ['F1', null, null, null, null, null, '@COPY', 'COPY'],
  F2: ['F2', null, null, null, null, null, '@PASTE', 'PASTE'],
  F3: ['F3', null, null, null, null, null, '@SETUP', 'SET UP'],
  F4: ['F4', null, null, null, null, null, '@CATCAL', 'CAT/CAL'],
  F5: ['F5', null, null, null, null, null, '@GT', 'G↔T'],
  F6: ['F6', null, null, null, null, null, '@HCOPY', 'H-COPY'],

  SHIFT: ['SHIFT'],
  CTRL: ['CTRL'],
  OPTN: ['OPTN', null, '@VWIN', null, 'V-Window'],
  MENU: ['MENU'],
  ALPHA: ['ALPHA', null, '@LOCK', null, 'A-LOCK'],
  VARS: ['VARS', null, '@PRGM', 'r', 'PRGM'],
  POW: ['^', '^', '^(1÷', 'θ', 'ˣ√', 'potencia'],
  EXIT: ['ESC', null, '@QUIT', null, 'QUIT'],
  UP: ['▲', null, null, null, null, 'cursor arriba'],
  DOWN: ['▼', null, null, null, null, 'cursor abajo'],
  LEFT: ['◀', null, null, null, null, 'cursor izquierda'],
  RIGHT: ['▶', null, null, null, null, 'cursor derecha'],

  XTT: ['X,θ,T', 'X', null, 'A', null, 'variable X, theta, T'],
  LOG: ['log', 'log ', '10^', 'B', '10ˣ', 'logaritmo decimal'],
  LN: ['ln', 'ln ', 'e^', 'C', 'eˣ', 'logaritmo natural'],
  SIN: ['sin', 'sin ', 'asin ', 'D', 'sin⁻¹', 'seno'],
  COS: ['cos', 'cos ', 'acos ', 'E', 'cos⁻¹', 'coseno'],
  TAN: ['tan', 'tan ', 'atan ', 'F', 'tan⁻¹', 'tangente'],

  FRAC: ['a b/c', '⌟', '@FD', 'G', 'd/c', 'fracción'],
  SQ: ['x²', '²', '√', 'H', '√', 'x al cuadrado'],
  LPAR: ['(', '(', '³√', 'I', '³√', 'abre paréntesis'],
  RPAR: [')', ')', '⁻¹', 'J', 'x⁻¹', 'cierra paréntesis'],
  COMMA: [',', ',', null, 'K', null, 'coma'],
  STO: ['→', '→', null, 'L', null, 'asignar'],

  N7: ['7', '7', null, 'M'],
  N8: ['8', '8', null, 'N'],
  N9: ['9', '9', null, 'O'],
  DEL: ['DEL', null, '@INS', null, 'INS', 'borrar'],
  AC: ['AC/ON', null, '@OFF', null, 'OFF', 'AC, encender'],
  N4: ['4', '4', null, 'P'],
  N5: ['5', '5', null, 'Q'],
  N6: ['6', '6', null, 'R'],
  MUL: ['×', '×', '{', 'S', null, 'por'],
  DIV: ['÷', '÷', '}', 'T', null, 'dividido'],
  N1: ['1', '1', 'List ', 'U', 'List'],
  N2: ['2', '2', 'Mat ', 'V', 'Mat'],
  N3: ['3', '3', null, 'W'],
  ADD: ['+', '+', '[', 'X', null, 'más'],
  SUB: ['−', '-', ']', 'Y', null, 'menos'],
  N0: ['0', '0', 'i', 'Z'],
  DOT: ['•', '.', '=', ' ', null, 'punto decimal'],
  EXP: ['EXP', 'ᴇ', 'π', '"', null, 'exponente de diez'],
  NEG: ['(−)', '-', 'Ans', null, null, 'signo menos'],
  EXE: ['EXE', null, '\n', null, '↵', 'ejecutar'],
};
/* Rótulos con letra más chica en una parte, como en la original */
var PARTIDOS = { FRAC: ['a', 'b/c', ''], AC: ['AC', '/ON', 'fx-alto'] };

var FILAS_F = [['F1', 'F2', 'F3', 'F4', 'F5', 'F6']];
var FILAS_MANDO = [
  ['SHIFT', 'CTRL', 'OPTN', 'MENU', 'CRUZ'],
  ['ALPHA', 'VARS', 'POW', 'EXIT'],
];
var FILAS_FUN = [
  ['XTT', 'LOG', 'LN', 'SIN', 'COS', 'TAN'],
  ['FRAC', 'SQ', 'LPAR', 'RPAR', 'COMMA', 'STO'],
];
var FILAS_5 = [
  ['N7', 'N8', 'N9', 'DEL', 'AC'],
  ['N4', 'N5', 'N6', 'MUL', 'DIV'],
  ['N1', 'N2', 'N3', 'ADD', 'SUB'],
  ['N0', 'DOT', 'EXP', 'NEG', 'EXE'],
];

/* Teclas especiales del teclado de la PC */
var PC = {
  Enter: 'EXE',
  Backspace: 'DEL',
  Escape: 'EXIT',
  Delete: 'AC',
  Home: 'MENU',
  ArrowUp: 'UP',
  ArrowDown: 'DOWN',
  ArrowLeft: 'LEFT',
  ArrowRight: 'RIGHT',
  F1: 'F1',
  F2: 'F2',
  F3: 'F3',
  F4: 'F4',
  F5: 'F5',
  F6: 'F6',
};
/* Al mantenerlas apretadas, sólo éstas se repiten */
var REPITEN = { UP: 1, DOWN: 1, LEFT: 1, RIGHT: 1, DEL: 1 };

var TECLAS = {};
var porTexto = {};
Object.keys(DEFS).forEach(function (id) {
  var d = DEFS[id];
  TECLAS[id] = {
    rotulo: d[0],
    ins: d[1] || null,
    shift: d[2] || null,
    alpha: d[3] || null,
    ctrl: d[6] || null,
  };
  if (d[1] && !porTexto[d[1]]) porTexto[d[1]] = id;
});

var llave = null; // el botón 2.0 | 3.0
var raiz = null; // carcasa montada
var botones: any = {}; // id → botón
var avisos: any = {}; // {onKey, onText}
var modificadores = { shift: false, alpha: false, ctrl: false };

function crear(etiqueta, clase?: any, texto?: any) {
  var e = document.createElement(etiqueta);
  if (clase) e.className = clase;
  if (texto != null) e.textContent = texto;
  return e;
}

function emitir(id) {
  if (avisos.onKey) avisos.onKey(id);
}
function escribir(txt) {
  if (avisos.onText) avisos.onText(txt);
}

function claseDe(id) {
  if (/^F\d$/.test(id)) return 'fx-f';
  if (/^N\d$/.test(id) || id === 'DOT' || id === 'EXP' || id === 'NEG') return 'fx-num';
  if (id === 'MUL' || id === 'DIV' || id === 'ADD' || id === 'SUB') return 'fx-num';
  if (id === 'SHIFT') return 'fx-shift';
  if (id === 'ALPHA') return 'fx-alpha';
  if (id === 'CTRL') return 'fx-ctrl';
  if (id === 'DEL' || id === 'AC' || id === 'MENU') return 'fx-gris';
  if (id === 'EXE') return 'fx-exe';
  return 'fx-fun';
}

function nombreDe(id) {
  var d = DEFS[id],
    t = TECLAS[id];
  var n = d[5] || d[0];
  if (t.shift) n += '; con SHIFT: ' + (d[4] || t.shift);
  if (t.alpha) n += '; con ALPHA: ' + (t.alpha === ' ' ? 'espacio' : t.alpha === '"' ? 'comillas' : t.alpha);
  if (t.ctrl) n += '; con CTRL: ' + d[7];
  return n;
}

function crearBoton(id) {
  var d = DEFS[id],
    t = TECLAS[id];
  var b = crear('button', 'fx-tecla ' + claseDe(id));
  b.type = 'button';
  b.setAttribute('data-id', id);
  b.setAttribute('aria-label', nombreDe(id));
  if (id === 'SHIFT' || id === 'ALPHA' || id === 'CTRL') b.setAttribute('aria-pressed', 'false');

  // Una leyenda amarilla o verde sin letra al lado va centrada, como en la original
  var ley = crear('span', 'fx-leyenda' + (t.alpha ? '' : ' fx-sola'));
  if (t.ctrl) ley.appendChild(crear('span', 'fx-lc', d[7]));
  if (t.shift) ley.appendChild(crear('span', 'fx-ls', d[4] || t.shift));
  if (t.alpha) ley.appendChild(crear('span', 'fx-la', t.alpha === ' ' ? 'SPACE' : t.alpha === '"' ? '”' : t.alpha));
  b.appendChild(ley);
  var tapa = crear('span', 'fx-tapa' + (d[0].length > 3 ? ' fx-largo' : ''), PARTIDOS[id] ? '' : d[0]);
  if (PARTIDOS[id]) {
    tapa.appendChild(crear('span', '', PARTIDOS[id][0]));
    tapa.appendChild(crear('small', PARTIDOS[id][2], PARTIDOS[id][1]));
  }
  b.appendChild(tapa);
  conectar(b, id);
  return b;
}

/* Cursores y DEL se repiten mientras se mantienen apretados */
var espera: any = 0,
  repite: any = 0;
function pararRepeticion() {
  clearTimeout(espera);
  clearInterval(repite);
}

/* La tecla actúa al apoyar el dedo. El clic posterior se ignora; los clics
     sin puntero previo (lector de pantalla, Tab + Enter) sí emiten. */
function conectar(b, id) {
  var conPuntero = false;
  botones[id] = b;
  function soltar() {
    b.classList.remove('fx-apretada');
    pararRepeticion();
  }

  b.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    conPuntero = true;
    var act = document.activeElement as HTMLElement;
    if (act && act !== document.body && raiz.contains(act)) act.blur();
    b.classList.add('fx-apretada');
    if (e.pointerType === 'touch' && navigator.vibrate) navigator.vibrate(8);
    pararRepeticion();
    if (REPITEN[id])
      espera = setTimeout(function () {
        repite = setInterval(function () {
          emitir(id);
        }, 90);
      }, 450);
    emitir(id);
  });
  b.addEventListener('pointerup', soltar);
  b.addEventListener('pointercancel', soltar);
  b.addEventListener('pointerleave', soltar);
  b.addEventListener('mousedown', function (e) {
    e.preventDefault();
  }); // no toma el foco
  b.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });
  b.addEventListener('click', function (e) {
    var ignorar = conPuntero && e.detail > 0;
    conPuntero = false;
    if (!ignorar) emitir(id);
  });
}

function crearCruz() {
  var c = crear('div', 'fx-cruz');
  c.setAttribute('role', 'group');
  c.setAttribute('aria-label', 'Cursores');
  ['UP', 'LEFT', 'RIGHT', 'DOWN'].forEach(function (id) {
    var b = crear('button', 'fx-cursor fx-' + id.toLowerCase());
    b.type = 'button';
    b.setAttribute('data-id', id);
    b.setAttribute('aria-label', nombreDe(id));
    b.appendChild(crear('span', 'fx-flecha'));
    conectar(b, id);
    c.appendChild(b);
  });
  return c;
}

function crearBloque(filas, clase) {
  var g = crear('div', 'fx-bloque ' + clase);
  filas.forEach(function (fila) {
    fila.forEach(function (id) {
      g.appendChild(id === 'CRUZ' ? crearCruz() : crearBoton(id));
    });
  });
  return g;
}

/* ---------- Teclado de la PC ---------- */

function esEditable(e) {
  return !!e && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) || e.isContentEditable);
}

function marcar(id) {
  if (id && botones[id]) botones[id].classList.add('fx-apretada');
}
function soltarTodas() {
  pararRepeticion();
  Object.keys(botones).forEach(function (id) {
    botones[id].classList.remove('fx-apretada');
  });
}

function alBajar(e) {
  if (e.defaultPrevented || e.isComposing || esEditable(e.target)) return;
  // AltGr escribe caracteres ({, }, ^…); en Windows figura como Ctrl+Alt
  var altGr = e.getModifierState && e.getModifierState('AltGraph') && e.key.length === 1;
  if ((e.ctrlKey || e.altKey || e.metaKey) && !altGr) return;

  // Un botón o enlace enfocado con Tab conserva su Enter y su barra espaciadora
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('button, a[href], summary')) return;

  if (Object.prototype.hasOwnProperty.call(PC, e.key)) {
    var id = PC[e.key];
    e.preventDefault();
    if (e.repeat && !REPITEN[id]) return;
    marcar(id);
    emitir(id);
    return;
  }
  if (Array.from(e.key).length !== 1) return; // Tab, Shift, Dead, etc.
  var txt = traducir(e.key);
  e.preventDefault();
  marcar(porTexto[txt]);
  escribir(txt);
}

function traducir(c) {
  return c === '*' ? '×' : c === '/' ? '÷' : c;
}

/* ---------- Teclado del celular ---------- */

/* Botón ABC: enfoca un campo invisible para que aparezca el teclado del
     teléfono. Los teclados táctiles no avisan cada tecla de manera confiable
     (reemplazan palabras enteras), así que se compara el texto antes y después. */
function crearAbc(titulo) {
  var BASE = '        '; // relleno: deja borrar aunque no se haya escrito nada
  var campo = crear('input', 'fx-campo'),
    previo = BASE;
  campo.type = 'text';
  campo.id = 'fx-campo';
  campo.tabIndex = -1;
  campo.setAttribute('aria-label', 'Escribir en la calculadora');
  ['autocomplete', 'autocorrect', 'autocapitalize'].forEach(function (a) {
    campo.setAttribute(a, 'off');
  });
  campo.spellcheck = false;
  campo.setAttribute('enterkeyhint', 'go');
  var b = crear('button', 'fx-abc', 'ABC');
  b.type = 'button';
  b.setAttribute('aria-label', 'Teclado del teléfono');
  b.setAttribute('aria-pressed', 'false');

  function reiniciar() {
    campo.value = previo = BASE;
    campo.setSelectionRange(BASE.length, BASE.length);
  }
  campo.addEventListener('focus', function () {
    b.setAttribute('aria-pressed', 'true');
    reiniciar();
  });
  campo.addEventListener('blur', function () {
    b.setAttribute('aria-pressed', 'false');
  });
  campo.addEventListener('input', function (e) {
    var antes = Array.from(previo),
      ahora = Array.from(campo.value),
      i = 0,
      k;
    while (i < antes.length && i < ahora.length && antes[i] === ahora[i]) i++;
    for (k = i; k < antes.length; k++) emitir('DEL');
    for (k = i; k < ahora.length; k++) escribir(traducir(ahora[k]));
    previo = campo.value;
    if (!e.isComposing && previo.length < 3) reiniciar();
  });
  campo.addEventListener('keydown', function (e) {
    if (e.isComposing && e.key !== 'Enter') return;
    if (e.key === 'Enter') {
      e.preventDefault();
      emitir('EXE');
      reiniciar();
    } else if (e.key === 'Escape') campo.blur();
    else if (/^Arrow/.test(e.key)) {
      e.preventDefault();
      emitir(PC[e.key]);
      reiniciar();
    }
  });
  campo.addEventListener('paste', function (e) {
    e.preventDefault();
  }); // lo inserta la aplicación
  b.addEventListener('mousedown', function (e) {
    e.preventDefault();
  });
  b.addEventListener('click', function () {
    if (document.activeElement === campo) campo.blur();
    else campo.focus({ preventScroll: true });
  });
  titulo.appendChild(campo);
  titulo.appendChild(b);
}

/* ---------- Interfaz pública ---------- */

function montar(contenedor, op) {
  if (raiz && raiz.parentNode) raiz.parentNode.removeChild(raiz);
  botones = {};
  avisos = op || {};

  raiz = crear('div', 'fx-carcasa');
  // Dos mitades: apiladas en vertical, lado a lado con el teléfono acostado
  var izq = crear('div', 'fx-mitad'),
    der = crear('div', 'fx-mitad');
  var titulo = crear('div', 'fx-titulo');
  titulo.appendChild(crear('span', 'fx-chapa', 'SIMULADOR'));
  crearAbc(titulo);
  var nombre = crear('span', 'fx-nombre', 'ALGEBRA FX ');
  if (op.onVersion) {
    // La versión es el botón que cambia de pantalla
    llave = crear('button', 'fx-version');
    llave.type = 'button';
    llave.setAttribute('aria-label', 'Pantalla en color (FX 3.0)');
    llave.appendChild(crear('span', null, '2.0'));
    llave.appendChild(crear('span', null, '3.0'));
    llave.addEventListener('click', function () {
      op.onVersion();
      llave.blur(); // si no, Enter la volvería a apretar
    });
    nombre.appendChild(llave);
  } else nombre.textContent += '2.0';
  titulo.appendChild(nombre);
  izq.appendChild(titulo);

  var marco = crear('div', 'fx-marco');
  var lcd = crear('canvas');
  lcd.id = 'lcd';
  lcd.width = 640;
  lcd.height = 320;
  lcd.setAttribute('role', 'img');
  lcd.setAttribute('aria-label', 'Pantalla de la calculadora');
  marco.appendChild(lcd);
  izq.appendChild(marco);
  izq.appendChild(crearBloque(FILAS_F, 'fx-seis fx-efes'));
  izq.appendChild(crearBloque(FILAS_MANDO, 'fx-seis'));
  der.appendChild(crearBloque(FILAS_FUN, 'fx-seis'));
  der.appendChild(crearBloque(FILAS_5, 'fx-cinco'));
  raiz.appendChild(izq);
  raiz.appendChild(der);
  contenedor.appendChild(raiz);

  // Son siempre las mismas funciones: montar de nuevo no duplica los avisos
  window.addEventListener('keydown', alBajar);
  window.addEventListener('keyup', soltarTodas);
  window.addEventListener('blur', soltarTodas);
  estado(modificadores);
  return lcd;
}

function version(v) {
  if (!llave) return;
  llave.setAttribute('aria-pressed', String(v === 3));
  llave.children[0].className = v === 2 ? 'fx-puesta' : '';
  llave.children[1].className = v === 3 ? 'fx-puesta' : '';
}

function estado(m) {
  modificadores = { shift: !!(m && m.shift), alpha: !!(m && m.alpha), ctrl: !!(m && m.ctrl) };
  if (!raiz) return;
  raiz.classList.toggle('fx-modo-shift', modificadores.shift);
  raiz.classList.toggle('fx-modo-alpha', modificadores.alpha);
  raiz.classList.toggle('fx-modo-ctrl', modificadores.ctrl);
  botones.CTRL.setAttribute('aria-pressed', String(modificadores.ctrl));
  botones.SHIFT.setAttribute('aria-pressed', String(modificadores.shift));
  botones.ALPHA.setAttribute('aria-pressed', String(modificadores.alpha));
}

export const Teclado = { montar: montar, estado: estado, version: version, TECLAS: TECLAS };
