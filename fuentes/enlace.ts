// Modo LINK: pasa programas y respaldos por archivos, y programas por cable con una calculadora real.
import { FXV } from './version';
import { D, DEF, escritorio, guardar } from './datos';
import {
  memAlm,
  memGraba,
  memLibre,
  memLista,
  memListo,
  memMueve,
  memPregunta,
  memProgs,
  memRestaura,
  memSetup,
  memVivo,
} from './memory';
import { ir, redibujar } from './acciones';
import { W } from './resolucion';
import { CAS } from './cas';
import { FICHA } from './fichas';
import { SERIE } from './serie';
import { puertoNativo } from './puerto';
import { encendida, rect, txt } from './lcd';
import { barra } from './barra';
import { zona } from './pantalla';
import { intento, modo, ponAviso, ponModo } from './interfaz';
import { MENU } from './menu';

const DATO = () => CAS.MA('Data ERROR'),
  enlNombre = s =>
    s
      .replace(/ \(\d+\)$/, '')
      .replace(/[^\wθ()[\]{}'~.+×÷ -]/g, '')
      .trim()
      .toUpperCase()
      .slice(0, 8); // «(1)» lo agrega el navegador a los archivos repetidos
const enlRespaldo = 'fx2-simulador'; // marca de los respaldos en JSON
// Descarga un archivo de texto. En Android y en la aplicación de escritorio va a la carpeta Descargas
async function enlBaja(nombre, texto) {
  const b = new TextEncoder().encode(texto);
  if (window.Android) {
    if (!Android.guardar(nombre, btoa(Array.from(b, c => String.fromCharCode(c)).join('')))) throw CAS.MA('Save ERROR');
    return;
  }
  if (escritorio) return void (await escritorio('guardar', { nombre, datos: [...b] }));
  bajaBlob(nombre, new Blob([b], { type: 'application/octet-stream' }));
}
export const bajaBlob = (nombre, b) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b);
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
// El navegador sólo abre el selector de archivos después de un toque completo, y las teclas actúan al apoyar el dedo
const conToque = f => {
  const u = navigator.userActivation;
  if (u ? u.isActive : false) f();
  else window.addEventListener('click', f, { once: true, capture: true });
};
function enlSube(cb) {
  const i = document.createElement('input');
  i.type = 'file';
  i.multiple = true;
  i.style.display = 'none';
  document.body.appendChild(i);
  const fin = () => i.remove();
  i.addEventListener('cancel', fin);
  i.addEventListener('change', async () => {
    const F = [...i.files];
    fin();
    await intentoA(async () =>
      cb(await Promise.all(F.map(async f => [f.name, f.size > 4e6 ? null : new Uint8Array(await f.arrayBuffer())]))),
    );
    redibujar();
  });
  conToque(() => i.click());
}
const intentoA = async f => {
  try {
    return await f();
  } catch (e) {
    intento(() => {
      throw e;
    });
  }
};
// Un archivo → { P: [[nombre, programa], …] } o { R: respaldo }
function enlLee(nombre, b) {
  if (!b) throw CAS.MA('Memory ERROR');
  let s;
  try {
    s = new TextDecoder('utf-8', { fatal: true }).decode(b);
  } catch (e) {
    s = new TextDecoder('windows-1252').decode(b);
  }
  if (/[\0-\x08\x0e-\x1f]/.test(s)) throw DATO();
  s = s.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  if (/^\s*%Header Record$/m.test(s.slice(0, 200))) {
    const P = FICHA.deCat(s);
    if (!P.length) throw DATO();
    return { P };
  }
  if (s[0] === '{' && s.includes(enlRespaldo)) {
    let R;
    try {
      R = JSON.parse(s);
    } catch (e) {
      throw DATO();
    }
    const b = DEF(),
      d = R.datos,
      T = x => (Array.isArray(x) ? 'lista' : typeof x);
    if (
      R.tipo !== enlRespaldo ||
      T(d) !== 'object' ||
      !d ||
      Object.keys(b).some(k => k !== 'ans' && b[k] !== null && k in d && T(d[k]) !== T(b[k])) ||
      Object.values(d.prog || {}).some(p => typeof p !== 'string')
    )
      throw DATO();
    return { R };
  }
  return { P: [[nombre.replace(/\.[^.]*$/, ''), s.replace(/\n$/, '')]] };
}
// Guarda los programas recibidos; antes pregunta por cada uno que ya existe. Lo que no se acepta se saltea
function enlPone(P) {
  const N = {};
  P.forEach(([n, s], i) => {
    N[enlNombre(n) || 'PROG' + (i + 1)] = s;
  });
  const R = Object.keys(N).filter(n => n in D.prog && D.prog[n] !== N[n]);
  const fin = () => {
    const n = Object.keys(N);
    if (!n.length) return;
    const viejos = n.filter(q => q in D.prog);
    if (memProgs(N) - memProgs(Object.fromEntries(viejos.map(q => [q, D.prog[q]]))) > memLibre())
      throw CAS.MA('Memory ERROR');
    Object.assign(D.prog, N);
    memVivo(['prog']);
    guardar();
    ponAviso(n.length === 1 ? n[0] + ' OK' : n.length + ' Programs');
  };
  const paso = k =>
    k < R.length
      ? memPregunta(
          ['[' + R[k].padEnd(8) + ']', 'Already Exists', 'Overwrite OK?'],
          () => paso(k + 1),
          () => {
            delete N[R[k]];
            paso(k + 1);
          },
        )
      : fin();
  intento(() => paso(0));
}
function enlRecibe(F) {
  const L = F.map(([n, b]) => enlLee(n, b)),
    r = L.find(x => x.R);
  if (r)
    return memPregunta(['Overwrite OK?', ' All Current Data'], () => {
      const R = r.R;
      memRestaura(JSON.stringify(R.datos));
      if (R.almacen && R.almacen.prog) memGraba({ prog: R.almacen.prog, back: R.almacen.back || null });
      memListo();
    });
  enlPone(L.flatMap(x => x.P));
}
export const LINK = {
  nom: 'LINK',
  setup: memSetup,
  draw() {
    txt('Communication', 1, 0);
    ['Transmit programs', 'Receive files', 'Backup all data', 'Cable'].forEach((s, i) =>
      txt('F' + (i + 1) + ':' + s, 1, 17 + i * 9),
    );
    barra(['!TRAN', '!RECV', '!BACK', '!CABL']);
  },
  key(c) {
    if (c === 'F1') enlManda.abre(this);
    if (c === 'F4') ponModo(enlSerie);
    if (c === 'F2') enlSube(enlRecibe);
    if (c === 'F3')
      intentoA(async () => {
        await enlBaja(
          'fx2-respaldo.json',
          JSON.stringify({ tipo: enlRespaldo, version: 1, datos: D, almacen: memAlm }),
        );
        memListo();
      }).then(redibujar);
    if (c === 'EXIT') ir(MENU);
  },
};
// Lista para elegir qué programas mandar: uno solo sale como .txt; varios, juntos en un .cat
export const enlManda = {
  nom: 'TRANSMIT',
  vuelve: LINK,
  i: 0,
  sel: new Set(),
  abre(v) {
    if (!Object.keys(D.prog).length) {
      ponAviso('No Programs');
      return;
    }
    Object.assign(this, { vuelve: v, i: 0, sel: new Set() });
    ponModo(this);
  },
  get L() {
    return FICHA.nombres(D.prog);
  },
  draw() {
    txt('Transmit', 1, 0);
    memLista(
      this.L.map(n => [(this.sel.has(n) ? '▶' : ' ') + n, FICHA.enMemoria(D.prog[n])]),
      this.i,
      memLibre(),
    );
    barra(['!SEL', '!ALL', '', '', '', '!TRAN']);
  },
  key(c) {
    const L = this.L,
      n = L[this.i];
    memMueve(this, c, L.length);
    if (c === 'EXIT') ponModo(this.vuelve);
    if (c === 'F1' && !this.sel.delete(n)) this.sel.add(n);
    if (c === 'F2') this.sel = new Set(this.sel.size === L.length ? [] : L);
    if (c === 'F6' || c === 'EXE') {
      const N = this.sel.size ? L.filter(q => this.sel.has(q)) : [n];
      if (this.vuelve.manda) return this.vuelve.manda(N.map(q => [q, D.prog[q]]));
      intentoA(async () => {
        await (N.length === 1
          ? enlBaja(N[0] + '.txt', D.prog[N[0]])
          : enlBaja('fx2-programas.cat', FICHA.aCat(N.map(q => [q, D.prog[q]]))));
        memListo();
      }).then(redibujar);
    }
  },
};

// ---------- cable a una calculadora real, por el puerto serie del navegador o el de las aplicaciones ----------
let enlPide = null; // ejecuta una orden de puerto.ts, en las aplicaciones
if (escritorio) enlPide = (orden, d) => escritorio('puerto_' + orden, d);
else if (window.Android && Android.puerto) {
  // contesta después, llamando a fxPuerto
  const E = new Map();
  let n = 0;
  enlPide = (orden, d = {}) =>
    new Promise((ok, no) => {
      E.set(++n, [ok, no]);
      Android.puerto(n, orden, JSON.stringify(d));
    });
  window.fxPuerto = (n, error, v) => {
    const [ok, no] = E.get(n);
    E.delete(n);
    if (error === null) ok(v);
    else no(new Error(error));
  };
}
const enlNoEligio = () => Object.assign(new Error(), { name: 'NotFoundError' }); // el mismo error que da el navegador
const enlElige = L =>
  new Promise((ok, no) => {
    const p = modo,
      sale = () => {
        ponModo(p);
      };
    ponModo({
      nom: 'PORT',
      vuelve: p,
      i: 0,
      draw() {
        txt('Port', 1, 0);
        const d = Math.max(0, Math.min(this.i - 2, L.length - 5));
        L.slice(d, d + 5).forEach(({ nombre }, k) => {
          const y = 8 + k * 8,
            s = k + d === this.i;
          zona(0, y - 1, W, 8, () => {
            this.i = k + d;
          });
          if (s) rect(0, y - 1, W - 6, 8, 1);
          txt(nombre.slice(0, 20), 1, y, s ? 0 : 1);
        });
        if (d) txt('↑', 122, 8);
        if (d + 5 < L.length) txt('↓', 122, 40);
        barra(['!SEL']);
      },
      key(c) {
        memMueve(this, c, L.length);
        if (c === 'F1' || c === 'EXE') {
          sale();
          ok(L[this.i]);
        }
        if (c === 'EXIT' || c === 'AC') {
          sale();
          no(enlNoEligio());
        }
      },
    });
    redibujar();
  });
const enlPuertos = () => (enlPide ? puertoNativo(enlPide, enlElige) : navigator.serial),
  enlSin = () => {
    if (enlPuertos()) return false;
    ponAviso('No Serial Port');
    return true;
  };
const enlFalla = e => {
  if (e.name !== 'NotFoundError') ponAviso(e.casio ? e.message : 'Com ERROR');
}; // NotFoundError: no eligió ninguno
let enlTraza = [],
  enlMuestra = null;
const ENL_CLAVE = 'fx' + FXV + '-cable';
try {
  enlMuestra = JSON.parse(localStorage.getItem(ENL_CLAVE));
} catch (e) {}
let enlS = null; // el puerto elegido con PORT, que es el que usan Send( y Receive( en los programas
async function enlPuerto(bps = 38400, S = null) {
  S = S || (await enlPuertos().requestPort());
  enlS = S;
  await S.open({ baudRate: bps, dataBits: 8, stopBits: 2, parity: 'none', bufferSize: 8192 });
  try {
    await S.setSignals({ dataTerminalReady: true, requestToSend: false });
  } catch (e) {} // los cables DB9 para Casio toman de DTR los 5 V y de RTS la tensión negativa
  const r = S.readable.getReader(),
    w = S.writable.getWriter(),
    Q = [],
    t0 = performance.now();
  let avisa = null,
    roto = false;
  const anota = (q, b) => {
    if (enlTraza.length < 5000)
      enlTraza.push(
        ((performance.now() - t0) / 1000).toFixed(3) +
          ' ' +
          q +
          ' ' +
          Array.from(b, (x: number) => x.toString(16).padStart(2, '0')).join(' '),
      );
  };
  enlTraza = [];
  const lazo = (async () => {
    try {
      for (;;) {
        const { value, done } = await r.read();
        if (done) break;
        anota('<', value);
        Q.push(...value);
        if (avisa) avisa();
      }
    } catch (e) {}
    roto = true;
    if (avisa) avisa();
  })();
  return {
    async lee(ms) {
      if (!Q.length && !roto)
        await new Promise<void>(ok => {
          const t = setTimeout(ok, ms);
          avisa = () => {
            clearTimeout(t);
            ok();
          };
        });
      avisa = null;
      if (Q.length) return Q.shift();
      if (roto) throw CAS.MA('Com ERROR');
      return null;
    },
    async escribe(b) {
      b = Uint8Array.from(b);
      anota('>', b);
      await w.write(b);
    },
    async cierra() {
      try {
        await r.cancel();
        await lazo;
        r.releaseLock();
        await w.close();
        await S.close();
      } catch (e) {}
    },
  };
}
const enlPasa = {
  nom: 'CABLE',
  tit: '',
  n: '',
  corta: false,
  draw() {
    txt(this.tit, 1, 0);
    txt(this.n || 'Waiting...', 13, 25);
    barra([]);
    txt('AC:Break', 1, 56);
  },
  key(c) {
    if (c === 'AC' || c === 'EXIT') this.corta = true;
  },
};
function enlCable(tit, f, bps?: any) {
  if (enlSin()) return;
  conToque(async () => {
    let p;
    try {
      p = await enlPuerto(bps);
    } catch (e) {
      enlFalla(e);
      return redibujar();
    }
    const v = enlSerie,
      M = Object.assign(Object.create(enlPasa), { tit, n: '', corta: false });
    ponModo(M);
    redibujar();
    let r = null,
      error = null;
    const op = {
      corta: () => M.corta || !encendida,
      avisa: n => {
        M.n = n;
        redibujar();
      },
      muestra: enlMuestra,
    };
    try {
      r = await f(p, op, M);
    } catch (e) {
      error = e;
    }
    await p.cierra();
    if (modo === M) ponModo(v);
    if (error)
      intento(() => {
        throw error;
      });
    else intento(r);
    redibujar();
  });
}
export const enlSerie = {
  nom: 'CABLE',
  vuelve: LINK,
  draw() {
    txt('Cable', 1, 0);
    txt('F1:Transmit', 1, 17);
    txt('F2:Receive', 1, 26);
    txt('F3:Remote Send/Recv', 1, 35);
    txt('F5:Port  F6:Log', 1, 44);
    barra(['!TRAN', '!RECV', '!REM', '', '!PORT', '!LOG']);
  },
  key(c) {
    if (c === 'EXIT') ponModo(this.vuelve);
    if (c === 'F1') enlManda.abre(this);
    if (c === 'F2')
      enlCable('Receive', async (p, op) => {
        const mal = [];
        op.aprende = m => {
          enlMuestra = m;
          try {
            localStorage.setItem(ENL_CLAVE, JSON.stringify(m));
          } catch (e) {}
        };
        op.falla = (n, e) => mal.push(n + ' ' + e.message);
        const P = await SERIE.recibir(p, op);
        return () => {
          if (P.length) enlPone(P);
          if (mal.length) throw CAS.MA(mal[0]);
          if (!P.length) throw CAS.MA('No Programs');
        };
      });
    if (c === 'F3')
      enlCable(
        'Remote',
        async (p, op, M) => {
          M.n = 'Ready';
          redibujar();
          Object.assign(op, {
            valor: n => D.vars[n],
            guarda: (n, v) => {
              if (v === undefined) delete D.vars[n];
              else D.vars[n] = v;
              guardar();
            },
          });
          try {
            await SERIE.atiende(p, op);
          } catch (e) {
            if (e.message !== 'Break') throw e;
          }
          return () => {};
        },
        9600,
      ); // una calculadora real ejecuta Send( y Receive( contra las variables del simulador
    if (c === 'F5') {
      if (enlSin()) return;
      conToque(async () => {
        try {
          enlS = await enlPuertos().requestPort();
          memListo();
        } catch (e) {
          enlFalla(e);
        }
        redibujar();
      });
    }
    if (c === 'F6') {
      if (!enlTraza.length) {
        ponAviso('No Data');
        return;
      }
      intentoA(async () => {
        await enlBaja('fx2-cable.txt', enlTraza.join('\n') + '\n');
        memListo();
      }).then(redibujar);
    } // para ver qué pasó si la calculadora no contesta como se espera
  },
  manda(P) {
    enlCable('Transmit', async (p, op, M) => {
      op.pisar = n =>
        new Promise(ok => {
          ponModo(M);
          memPregunta(
            ['[' + n.padEnd(8) + ']', 'Already Exists', 'Overwrite OK?'],
            () => ok(true),
            () => ok(false),
          );
          redibujar();
        });
      await SERIE.enviar(p, P, op);
      return memListo;
    });
  },
};
// Send( y Receive( de un programa. El puerto queda abierto hasta que el programa termina: abrirlo reinicia muchas placas
export const enlOrden = async (P, g, e) => {
  if (!/^[A-Zrθ]$/.test(e.nombre)) throw CAS.MA('Data ERROR');
  if (!P.com) {
    try {
      if (!enlS) throw 0;
      P.com = await enlPuerto(9600, enlS);
    } catch (x) {
      throw CAS.MA('Com ERROR');
    }
  }
  const op = { corta: () => P.gen !== g }; // por ahora, sólo variables
  if (e.envia) {
    await SERIE.mandaVar(P.com, e.nombre, e.valor, op);
    return undefined;
  }
  const v = await SERIE.pideVar(P.com, e.nombre, op);
  return v === undefined ? 0 : v;
};
export const enlSuelta = P => {
  if (P.com) P.com.cierra();
  P.com = null;
};

export const hayEnlace = () => !!enlS;
