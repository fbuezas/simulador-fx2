// serie.ts — protocolo CAS100, el que usa la Algebra FX 2.0 por el cable: 38400 bps, 8 bits, sin paridad, 2 de parada.
// SERIE.recibir(puerto, op) y SERIE.enviar(puerto, programas, op); el puerto tiene lee(ms) → byte o null, y escribe(bytes).
// Abajo está el otro protocolo, el de Send( y Receive( de los programas: 9600 bps.
// Hecho con la documentación de Cahute (https://cahuteproject.org). Lo que no está documentado se aprende de la calculadora: al recibir
// un programa se guarda una muestra de sus encabezados (op.muestra) y enviar() arma los suyos iguales.
import type { ErrorCasio } from './tipos';
import { FICHA } from './fichas';

const FI = FICHA;
const ERR = m => {
  const e: ErrorCasio = new Error(m);
  e.casio = true;
  return e;
};
const ACK = 6,
  HAY = 0x13,
  ABORTA = 0x15,
  EMPIEZA = 0x16,
  EXISTE = 0x21,
  TIPO = 0x24,
  ROTO = 0x2b,
  PAQ = 0x3a,
  LARGO = 38,
  ESPERA = 3000;
const suma = b => -b.reduce((s, x) => s + x, 0) & 255,
  letras = s => [...s].map(c => c.charCodeAt(0)),
  relleno = (L, n) => [...L, ...Array(n).fill(255)].slice(0, n);
const paquete = b => Uint8Array.from([PAQ, ...b, suma(b)]),
  encabezado = (tipo, d = []) => relleno([...letras(tipo), ...d], LARGO);
const nombreDe = b => {
    let s = '';
    for (const c of b) {
      if (c === 0 || c === 255) break;
      s += c === 0xce ? 'θ' : String.fromCharCode(c);
    }
    return s;
  },
  nombreA = s =>
    relleno(
      [...s].map(c => (c === 'θ' ? 0xce : c.charCodeAt(0))),
      8,
    );
// Modelo, velocidad, paridad, versión y memorias
const MODELO = [
  ...letras('GY351'),
  255,
  ...letras('038400N1.03'),
  0,
  0,
  1,
  0,
  0,
  0,
  4,
  0,
  0,
  0,
  1,
  0,
  3,
  255,
  255,
  255,
  255,
];
const sigue = op => {
  if (op.corta && op.corta()) throw ERR('Break');
};
async function byte(p, op, ms = ESPERA) {
  for (let t = 0; t < ms; t += 100) {
    sigue(op);
    const b = await p.lee(Math.min(100, ms - t));
    if (b !== null) return b;
  }
  throw ERR('Com ERROR');
}
async function cuerpo(p, op, n) {
  const b = [];
  while (b.length < n) b.push(await byte(p, op));
  if ((await byte(p, op)) !== suma(b)) {
    await p.escribe([ROTO]);
    throw ERR('Com ERROR');
  }
  return b;
}
const espera = async (p, op, x) => {
  const b = await byte(p, op);
  if (b !== x) throw ERR('Com ERROR');
};

// Espera a que la calculadora transmita → [[nombre, programa], …]. op: corta(), avisa(nombre), aprende(muestra), falla(nombre, error)
async function recibir(p, op: any = {}) {
  const P = [];
  let modelo = null,
    hubo = false;
  for (;;) {
    const b = await byte(p, op, hubo ? 30000 : Infinity);
    if (b === EMPIEZA) {
      hubo = true;
      await p.escribe([HAY]);
      continue;
    }
    if (b !== PAQ) {
      if (hubo) throw ERR('Com ERROR');
      continue;
    } // ruido de enchufar el cable
    const h = await cuerpo(p, op, LARGO),
      t = String.fromCharCode(...h.slice(0, 4));
    hubo = true;
    if (t === 'END1') return P;
    if (t === 'MDL1') {
      modelo = h.slice(4);
      await p.escribe(paquete(h));
      await espera(p, op, ACK);
      await p.escribe([ACK]);
      continue;
    } // se contesta con el mismo modelo
    if (t === 'SET1') {
      await p.escribe([ACK]);
      continue;
    }
    if (t !== 'MCS1') {
      await p.escribe([TIPO]);
      throw ERR('Data ERROR');
    }
    const n = (h[7] << 8) | h[8],
      nombre = nombreDe(h.slice(10, 18));
    await p.escribe([ACK]);
    if (!n) continue;
    await espera(p, op, PAQ);
    const d = await cuerpo(p, op, n);
    await p.escribe([ACK]);
    if (h[9] !== 1 || n < 10) continue; // sólo programas
    if (op.aprende) {
      let k = d.length;
      while (k > 10 && (d[k - 1] === 0 || d[k - 1] === 255)) k--;
      op.aprende({
        modelo,
        antes: h.slice(4, 7),
        grupo: h.slice(18),
        cabeza: d.slice(0, 8).some(c => c && c !== 255) ? null : d.slice(0, 10),
        fin: d.slice(k, k + 1),
      });
    }
    if (op.avisa) op.avisa(nombre);
    try {
      P.push([nombre, FI.deBytes(d.slice(10))]);
    } catch (e) {
      if (!op.falla) throw e;
      op.falla(nombre, e);
    }
  }
}
// Transmite; la calculadora tiene que estar esperando. op: además, muestra y pisar(nombre) → true para reemplazar uno que ya existe
async function enviar(p, P, op: any = {}) {
  const M = op.muestra || {},
    D = P.map(([n, s]) => [n, [...(M.cabeza || Array(10).fill(0)), ...FI.aBytes(s), ...(M.fin || [255])]]);
  if (D.some(([, d]) => d.length > 0xffff)) throw ERR('Memory ERROR');
  let ok = false;
  for (let i = 0; i < 6 && !ok; i++) {
    sigue(op);
    await p.escribe([EMPIEZA]);
    for (let t = 0; t < 500 && !ok; t += 100) {
      const b = await p.lee(100);
      if (b === HAY) ok = true;
      else if (b) throw ERR('Com ERROR');
    }
  }
  if (!ok) throw ERR('No Receiver');
  await p.escribe(paquete(encabezado('MDL1', M.modelo || MODELO)));
  await espera(p, op, PAQ);
  const h = await cuerpo(p, op, LARGO);
  if (String.fromCharCode(...h.slice(0, 4)) !== 'MDL1') throw ERR('Com ERROR');
  await p.escribe([ACK]);
  await espera(p, op, ACK);
  for (const [n, d] of D) {
    if (op.avisa) op.avisa(n);
    await p.escribe(
      paquete(
        encabezado('MCS1', [
          ...(M.antes || [0, 0, 0]),
          d.length >> 8,
          d.length & 255,
          1,
          ...nombreA(n),
          ...(M.grupo || relleno(letras('PROGRAM'), 8)),
        ]),
      ),
    );
    let r = await byte(p, op, 30000);
    if (r === EXISTE) {
      if (!op.pisar || !(await op.pisar(n))) {
        await p.escribe([ABORTA]);
        throw ERR('Break');
      }
      await p.escribe([ACK]);
      r = await byte(p, op);
    }
    if (r === TIPO) throw ERR('Data ERROR');
    if (r !== ACK) throw ERR('Com ERROR');
    await p.escribe(paquete(d));
    await espera(p, op, ACK);
  }
  await p.escribe(paquete(encabezado('END1')));
}

// ---------- Send( y Receive(: variables sueltas, a 9600 bps ----------
// Descripto por Erik Grindheim (https://www.grindheim.net/electronics/casio-comm.pdf) para la CFX-9950G. El manual de la Algebra FX 2.0 Plus
// da la misma velocidad; que los mensajes también sean los mismos falta comprobarlo con una. Quien ejecuta la orden empieza siempre con 15.
const PIDE = 0x15,
  MAL = 0x22,
  VAR = 'ABCDEFGHIJKLMNOPQRSTUVWXYZrθ',
  codVar = n => (n === 'r' ? 0xcd : n === 'θ' ? 0xce : n.charCodeAt(0)),
  deVar = c => VAR.split('').find(n => codVar(n) === c);
const cab50 = (t, d) => relleno([...letras(t), ...d], 48),
  FINAL = cab50('END', []),
  CAB = {
    VAL: (n, v) =>
      cab50('VAL\0VM', [
        0,
        v === undefined ? 0 : 1,
        0,
        v === undefined ? 0 : 1,
        codVar(n),
        ...Array(7).fill(255),
        ...letras('Variable'),
        Array.isArray(v) ? 0x43 : 0x52,
        10,
      ]),
    REQ: n => cab50('REQ\0VM', [255, 255, 255, 255, codVar(n)]),
  };
// Número ↔ 10 bytes: 15 cifras en BCD (la primera sola), un byte de signos y el exponente; los negativos van como 100 - e
function aNumero(v, im = 0) {
  const [m, x0] = Math.abs(v).toExponential(14).split('e'),
    e = +x0;
  if (e > 99) throw ERR('Ma ERROR');
  const cero = !v || e < -99,
    c = cero ? '0'.repeat(16) : '0' + m.replace('.', ''),
    x = cero ? 0 : (e + 100) % 100;
  return [
    ...c.match(/../g).map(p => parseInt(p, 16)),
    im | (!cero && v < 0 ? 0x50 : 0) | (!cero && e >= 0 ? 1 : 0),
    (Math.floor(x / 10) << 4) | (x % 10),
  ];
}
function deNumero(b) {
  const c = b
      .slice(0, 8)
      .map(x => x.toString(16).padStart(2, '0'))
      .join(''),
    x = (b[9] >> 4) * 10 + (b[9] & 15);
  if (/\D/.test(c)) throw ERR('Com ERROR');
  const v = +(c[1] + '.' + c.slice(2) + 'e' + (b[8] & 1 ? x : x - 100));
  return b[8] & 0x50 ? -v : v;
}
const aValor = v => [0, 1, 0, 1, ...(Array.isArray(v) ? [...aNumero(v[0], 0x80), ...aNumero(v[1], 0x80)] : aNumero(v))],
  deValor = d => (d.length > 14 ? [deNumero(d.slice(4, 14)), deNumero(d.slice(14))] : deNumero(d.slice(4)));
const pideCab = async (p, op, n) => {
    await espera(p, op, PAQ);
    return cuerpo(p, op, n);
  },
  tipoDe = h => String.fromCharCode(...h.slice(0, 3)),
  esVar = h => h[4] === 0x56 && h[5] === 0x4d && deVar(h[10]);
async function mandaValor(p, op, n, v) {
  await p.escribe(paquete(CAB.VAL(n, v)));
  await espera(p, op, ACK);
  if (v !== undefined) {
    await p.escribe(paquete(aValor(v)));
    await espera(p, op, ACK);
  }
  await p.escribe(paquete(FINAL));
}
async function tomaValor(p, op, h) {
  let v;
  await p.escribe([ACK]);
  if (h[7]) {
    v = deValor(await pideCab(p, op, h[26] === 0x43 ? 24 : 14));
    await p.escribe([ACK]);
  }
  if (tipoDe(await pideCab(p, op, 48)) !== 'END') throw ERR('Com ERROR');
  return v;
}
// Lo que hace la calculadora al ejecutar Send(n) y Receive(n). El aparato puede tardar en contestar el pedido hasta tener el dato
async function saluda(p, op) {
  await p.escribe([PIDE]);
  if ((await byte(p, op, 1000)) !== HAY) throw ERR('Com ERROR');
}
async function mandaVar(p, n, v, op: any = {}) {
  await saluda(p, op);
  await mandaValor(p, op, n, v);
}
async function pideVar(p, n, op: any = {}) {
  await saluda(p, op);
  await p.escribe(paquete(CAB.REQ(n)));
  if ((await byte(p, op, Infinity)) !== ACK) throw ERR('Com ERROR');
  await p.escribe([ACK]);
  const h = await pideCab(p, op, 48);
  if (tipoDe(h) !== 'VAL') throw ERR('Com ERROR');
  return tomaValor(p, op, h);
}
// El otro lado: atiende las órdenes de una calculadora hasta que op.corta(). op: valor(n) → número, complejo o undefined; guarda(n, v); avisa(texto)
async function atiende(p, op) {
  for (;;) {
    if ((await byte(p, op, Infinity)) !== PIDE) continue;
    try {
      await p.escribe([HAY]);
      const h = await pideCab(p, op, 48),
        t = tipoDe(h),
        n = esVar(h);
      if (!n || (t !== 'VAL' && t !== 'REQ')) throw ERR('Data ERROR'); // por ahora, sólo variables
      if (t === 'VAL') {
        op.guarda(n, await tomaValor(p, op, h));
        op.avisa('Send(' + n + ')');
      } else {
        await p.escribe([ACK]);
        await espera(p, op, ACK);
        await mandaValor(p, op, n, op.valor(n));
        op.avisa('Receive(' + n + ')');
      }
    } catch (e) {
      if (!e.casio || e.message === 'Break') throw e;
      await p.escribe([MAL]);
      op.avisa(e.message);
    }
  }
}
export const SERIE = {
  recibir,
  enviar,
  paquete,
  encabezado,
  MODELO,
  mandaVar,
  pideVar,
  atiende,
  aNumero,
  deNumero,
  FINAL,
};
