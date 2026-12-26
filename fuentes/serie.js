// serie.js — protocolo CAS100, el que usa la Algebra FX 2.0 por el cable: 38400 bps, 8 bits, sin paridad, 2 de parada.
// SERIE.recibir(puerto, op) y SERIE.enviar(puerto, programas, op); el puerto tiene lee(ms) → byte o null, y escribe(bytes).
// Hecho con la documentación de Cahute (https://cahuteproject.org). Lo que no está documentado se aprende de la calculadora: al recibir
// un programa se guarda una muestra de sus encabezados (op.muestra) y enviar() arma los suyos iguales.
const SERIE = (() => {
'use strict';
const FI = typeof FICHA !== 'undefined' ? FICHA : require('./fichas.js');
const ERR = m => { const e = new Error(m); e.casio = true; return e; };
const ACK = 6, HAY = 0x13, ABORTA = 0x15, EMPIEZA = 0x16, EXISTE = 0x21, TIPO = 0x24, ROTO = 0x2b, PAQ = 0x3a, LARGO = 38, ESPERA = 3000;
const suma = b => -b.reduce((s, x) => s + x, 0) & 255, letras = s => [...s].map(c => c.charCodeAt(0)), relleno = (L, n) => [...L, ...Array(n).fill(255)].slice(0, n);
const paquete = b => Uint8Array.from([PAQ, ...b, suma(b)]), encabezado = (tipo, d = []) => relleno([...letras(tipo), ...d], LARGO);
const nombreDe = b => { let s = ''; for (const c of b) { if (c === 0 || c === 255) break; s += c === 0xce ? 'θ' : String.fromCharCode(c); } return s; }, nombreA = s => relleno([...s].map(c => c === 'θ' ? 0xce : c.charCodeAt(0)), 8);
// Modelo, velocidad, paridad, versión y memorias
const MODELO = [...letras('GY351'), 255, ...letras('038400N1.03'), 0, 0, 1, 0, 0, 0, 4, 0, 0, 0, 1, 0, 3, 255, 255, 255, 255];
const sigue = op => { if (op.corta && op.corta()) throw ERR('Break'); };
async function byte(p, op, ms = ESPERA) { for (let t = 0; t < ms; t += 100) { sigue(op); const b = await p.lee(Math.min(100, ms - t)); if (b !== null) return b; } throw ERR('Com ERROR'); }
async function cuerpo(p, op, n) { const b = []; while (b.length < n) b.push(await byte(p, op)); if (await byte(p, op) !== suma(b)) { await p.escribe([ROTO]); throw ERR('Com ERROR'); } return b; }
const espera = async (p, op, x) => { const b = await byte(p, op); if (b !== x) throw ERR('Com ERROR'); };

// Espera a que la calculadora transmita → [[nombre, programa], …]. op: corta(), avisa(nombre), aprende(muestra), falla(nombre, error)
async function recibir(p, op = {}) {
  const P = []; let modelo = null, hubo = false; for (;;) {
    const b = await byte(p, op, hubo ? 30000 : Infinity); if (b === EMPIEZA) { hubo = true; await p.escribe([HAY]); continue; } if (b !== PAQ) { if (hubo) throw ERR('Com ERROR'); continue; } // ruido de enchufar el cable
    const h = await cuerpo(p, op, LARGO), t = String.fromCharCode(...h.slice(0, 4)); hubo = true;
    if (t === 'END1') return P;
    if (t === 'MDL1') { modelo = h.slice(4); await p.escribe(paquete(h)); await espera(p, op, ACK); await p.escribe([ACK]); continue; } // se contesta con el mismo modelo
    if (t === 'SET1') { await p.escribe([ACK]); continue; }
    if (t !== 'MCS1') { await p.escribe([TIPO]); throw ERR('Data ERROR'); }
    const n = h[7] << 8 | h[8], nombre = nombreDe(h.slice(10, 18)); await p.escribe([ACK]); if (!n) continue; await espera(p, op, PAQ); const d = await cuerpo(p, op, n); await p.escribe([ACK]);
    if (h[9] !== 1 || n < 10) continue; // sólo programas
    if (op.aprende) { let k = d.length; while (k > 10 && (d[k - 1] === 0 || d[k - 1] === 255)) k--; op.aprende({ modelo, antes: h.slice(4, 7), grupo: h.slice(18), cabeza: d.slice(0, 8).some(c => c && c !== 255) ? null : d.slice(0, 10), fin: d.slice(k, k + 1) }); }
    if (op.avisa) op.avisa(nombre); try { P.push([nombre, FI.deBytes(d.slice(10))]); } catch (e) { if (!op.falla) throw e; op.falla(nombre, e); }
  }
}
// Transmite; la calculadora tiene que estar esperando. op: además, muestra y pisar(nombre) → true para reemplazar uno que ya existe
async function enviar(p, P, op = {}) {
  const M = op.muestra || {}, D = P.map(([n, s]) => [n, [...(M.cabeza || Array(10).fill(0)), ...FI.aBytes(s), ...(M.fin || [255])]]); if (D.some(([, d]) => d.length > 0xffff)) throw ERR('Memory ERROR');
  let ok = false; for (let i = 0; i < 6 && !ok; i++) { sigue(op); await p.escribe([EMPIEZA]); for (let t = 0; t < 500 && !ok; t += 100) { const b = await p.lee(100); if (b === HAY) ok = true; else if (b) throw ERR('Com ERROR'); } } if (!ok) throw ERR('No Receiver');
  await p.escribe(paquete(encabezado('MDL1', M.modelo || MODELO))); await espera(p, op, PAQ); const h = await cuerpo(p, op, LARGO); if (String.fromCharCode(...h.slice(0, 4)) !== 'MDL1') throw ERR('Com ERROR'); await p.escribe([ACK]); await espera(p, op, ACK);
  for (const [n, d] of D) {
    if (op.avisa) op.avisa(n); await p.escribe(paquete(encabezado('MCS1', [...(M.antes || [0, 0, 0]), d.length >> 8, d.length & 255, 1, ...nombreA(n), ...(M.grupo || relleno(letras('PROGRAM'), 8))])));
    let r = await byte(p, op, 30000); if (r === EXISTE) { if (!op.pisar || !await op.pisar(n)) { await p.escribe([ABORTA]); throw ERR('Break'); } await p.escribe([ACK]); r = await byte(p, op); } if (r === TIPO) throw ERR('Data ERROR'); if (r !== ACK) throw ERR('Com ERROR');
    await p.escribe(paquete(d)); await espera(p, op, ACK);
  }
  await p.escribe(paquete(encabezado('END1')));
}
return { recibir, enviar, paquete, encabezado, MODELO };
})();
if (typeof module !== 'undefined') module.exports = SERIE;
