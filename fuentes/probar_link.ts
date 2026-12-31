// bun probar_link.ts — ida y vuelta de programas por los códigos de la calculadora y por archivos .cat
import { FICHA as F } from './fichas';
import { BASIC as B } from './basic';
import { SERIE as S } from './serie';
import { puertoNativo as PN } from './puerto';
let bien = 0,
  mal = 0;
const t = (n, g, w) => {
  if (g === w) bien++;
  else {
    mal++;
    console.log('MAL', n, '\n  dio ', JSON.stringify(g), '\n  esp.', JSON.stringify(w));
  }
};
const hex = s => [...F.aBytes(s)].map(b => b.toString(16).padStart(2, '0')).join(' ');
t('códigos', hex('ClrText\n"X=A-1"?→X'), 'f7 18 0d 22 58 3d 41 99 31 22 3f 0e 58');
t('menos', hex('-5-A×-2'), '87 35 99 41 a9 87 32');
t('ocupa', F.ocupa('ClrText\n"X=A-1"?→X'), 13 + 1);
t('ocupa fn', F.ocupa('ƒ1→Z'), 5 + 1);
t(
  'orden',
  F.nombres({ 'GAUSS LU': 0, 'F-GAMMA': 0, FOURIER: 0, 'F(XY)2': 0 }).join(),
  'F(XY)2,FOURIER,F-GAMMA,GAUSS LU',
);
t('Int -5', hex('Int -5'), 'a6 87 35');
t('For', hex('For 1→I To 9'), 'f7 04 31 0e 49 f7 05 39');
t('And', hex('If A>1 And B<2'), 'f7 00 41 3e 31 7f b0 42 3c 32');
t('Y₁', hex('Y₁₂+1'), '7f f0 31 32 89 31');
t('r₁ Xt₂', hex('r₁+Xt₂'), '7f f1 31 89 7f f2 32');
t('File', hex('File 3'), 'f7 ba');
t('P(', hex('Ρ(1)'), 'fb 31 29');
t('regresión', hex('aX+b'), 'c8 58 89 c9');
t('e²', hex('e²'), 'a5 31 8b');
for (const [s, e] of [
  ['ClrMat A', 'Sin código: ClrMat'],
  ['SinReg List 1,List 2', 'Sin código: SinReg'],
  ['1→c₀', 'Sin código: ₀'],
]) {
  let m = 'pasó';
  try {
    hex(s);
  } catch (x) {
    m = x.message;
  }
  t('no existe ' + s, m, e);
}
// Las palabras que entiende el Basic y tienen código vuelven iguales
for (const w of new Set<string>(Object.values<string>(B.PALABRAS).flat())) {
  let b;
  try {
    b = F.aBytes(w);
  } catch (e) {
    continue;
  }
  const v = F.deBytes(b).trim();
  if (w !== 'e' && !/→/.test(w)) t('palabra ' + w, v, w);
}
t('palabra entre comillas', hex('"If To"'), '22 49 66 20 54 6f 22');
t('sin(', F.deBytes([0x81, 0x28, 0x58, 0x29, 0x0d, 0x81, 0x58]), 'sin(X)\nsin X');
t('corta en FF', F.deBytes([0x41, 0xff, 0x42]), 'A');
const lib =
  '%Header Record\r\nFormat:TXT\r\nCommunication SW:0\r\nData Type:PG\r\nCapacity:20\r\nFile Name:HOLA\r\nGroup Name:\r\nPassword:\r\nOption1:NL\r\n%Data Record\r\n\\ClrText\r\n\\Locate 1,1,"HOLA"\r\n\\If A\\>=1 \\And B\r\n\\Then \\sin X\\Disp\r\n\\IfEnd\r\n%End\r\n%Header Record\r\nData Type:PG\r\nFile Name:DOS\r\n%Data Record\r\n1\\->A\r\n%End\r\n';
t(
  '.cat ajeno',
  JSON.stringify(F.deCat(lib)),
  JSON.stringify([
    ['HOLA', 'ClrText\nLocate 1,1,"HOLA"\nIf A≥1 And B\nThen sin X◢\nIfEnd'],
    ['DOS', '1→A'],
  ]),
);
// Los ejemplos vuelven de un .cat haciendo exactamente lo mismo, y las líneas en blanco del final no importan
const limpio = s => JSON.stringify(B.compilar(s).codigo.map(i => ({ ...i, f: i.f && String(i.f), a: 0, b: 0, h: 0 })));
for (const [n, s] of Object.entries<string>(B.EJEMPLOS)) {
  const [[m, r]] = F.deCat(F.aCat([[n, s]]));
  t(n + ' nombre', m, n);
  t(n + ' .cat', r.replace(/ /g, ''), s.replace(/ /g, '').replace(/\n$/, '') + (r.endsWith('\n') ? '\n' : ''));
  t(n + ' compila igual', limpio(r), limpio(s));
}
for (const f of F.FICHAS)
  if (f.k > 0x7f) {
    const b = f.k > 255 ? [f.k >> 8, f.k & 255] : [f.k];
    t('ficha ' + f.k.toString(16), F.deBytes(b), f.t);
  }
// ---------- cable: dos puertos cruzados, uno manda y el otro recibe ----------

function par(cambia: (b: any, q?: string) => any = b => b) {
  const A = [],
    Z = [];
  const p = (yo, otro, quien) => ({
    T: [],
    async lee(ms) {
      if (!yo.length) await new Promise(r => setTimeout(r, Math.min(ms, 5)));
      return yo.length ? yo.shift() : null;
    },
    async escribe(b) {
      this.T.push(...b);
      otro.push(...cambia([...b], quien));
    },
  });
  return [p(A, Z, 'manda'), p(Z, A, 'recibe')];
}
const falla = p =>
  p.then(
    () => 'nada',
    e => e.message,
  );
(async () => {
  const P = Object.entries<string>(B.EJEMPLOS);
  let [a, z] = par(),
    m;
  const [, R] = await Promise.all([
    S.enviar(a, P),
    S.recibir(z, {
      aprende: x => {
        m = x;
      },
    }),
  ]);
  t('cable: nombres', R.map(x => x[0]).join(), P.map(x => x[0]).join());
  R.forEach(([n, s], i) => t('cable: ' + n, limpio(s), limpio(P[i][1].replace('±', '?'))));
  t(
    'empieza',
    a.T.slice(0, 18)
      .map(b => b.toString(16))
      .join(' '),
    '16 3a 4d 44 4c 31 47 59 33 35 31 ff 30 33 38 34 30 30',
  );
  t('suma', (S.paquete(S.encabezado('END1')).reduce((s, x) => s + x, 0) - 0x3a) & 255, 0);
  t('largo', S.paquete(S.encabezado('END1')).length, 40);
  // Lo aprendido de la calculadora se repite al mandar
  m.grupo[0] = 0x51;
  m.fin = [0];
  [a, z] = par();
  let m2;
  await Promise.all([
    S.enviar(a, [['X', '1']], { muestra: m }),
    S.recibir(z, {
      aprende: x => {
        m2 = x;
      },
    }),
  ]);
  t('muestra', JSON.stringify(m2), JSON.stringify(m));
  // Errores: nadie contesta, un byte cambiado, cortar
  [a] = par();
  t('sin nadie', await falla(S.enviar(a, [['X', '1']])), 'No Receiver');
  let k = 0;
  [a, z] = par((b, q) => {
    if (q === 'manda' && b.length > 100) b[50] ^= 1;
    return b;
  });
  const r = await Promise.all([falla(S.enviar(a, [P[0]])), falla(S.recibir(z))]);
  t('byte cambiado', r.join(), 'Com ERROR,Com ERROR');
  [, z] = par();
  t('cortar', await falla(S.recibir(z, { corta: () => k++ > 3 })), 'Break');
  [a, z] = par();
  t('signo sin código', await falla(S.enviar(a, [['X', '1+∞']])), 'Sin código: ∞');
  // Ya existe: la calculadora contesta 21
  for (const si of [true, false]) {
    let v = 0;
    [a, z] = par((b, q) => (q === 'recibe' && b.length === 1 && b[0] === 6 && ++v === 2 ? [0x21] : b));
    const pide = z.escribe;
    if (si)
      z.lee = (l => async ms => {
        const b = await l(ms);
        if (b === 6 && v === 2) {
          v = 3;
          await pide.call(z, [6]);
          return null;
        }
        return b;
      })(z.lee.bind(z));
    let corta = false;
    const rec = falla(S.recibir(z, { corta: () => corta }));
    t('ya existe ' + si, await falla(S.enviar(a, [['X', '1']], { pisar: () => si })), si ? 'nada' : 'Break');
    corta = true;
    await rec;
  }
  // ---------- Send( y Receive( ----------
  const h = b => [...b].map(x => x.toString(16).padStart(2, '0')).join(' ');
  t('END', S.paquete(S.FINAL).at(-1).toString(16) + ' ' + S.paquete(S.FINAL).length, '56 50'); // la suma que da el documento
  t('-0.0125', h(S.aNumero(-0.0125)), '01 25 00 00 00 00 00 00 50 98');
  t('123.45', h(S.aNumero(123.45)), '01 23 45 00 00 00 00 00 01 02');
  t('0', h(S.aNumero(0)), '00 00 00 00 00 00 00 00 00 00');
  for (const v of [0, 1, -1, 1 / 3, -2.5e-99, 9.99999999999999e99, 1e-7, 1234567890.12345])
    t('número ' + v, S.deNumero(S.aNumero(v)), +v.toPrecision(15));
  const V: any = { A: 5, B: [1, -2], θ: -1e-20 },
    o = [];
  [a, z] = par();
  let corta = false;
  const lado = falla(
    S.atiende(z, {
      valor: n => V[n],
      guarda: (n, v) => {
        V[n] = v;
      },
      avisa: s => o.push(s),
      corta: () => corta,
    }),
  );
  await S.mandaVar(a, 'X', 3.5);
  await S.mandaVar(a, 'r', [0, 1]);
  await S.mandaVar(a, 'A', undefined);
  await new Promise(r => setTimeout(r, 50));
  t('Send', [V.A, V.B, V.θ, V.X, V.r].join('|'), '|1,-2|-1e-20|3.5|0,1');
  t(
    'Receive',
    JSON.stringify([
      await S.pideVar(a, 'X'),
      await S.pideVar(a, 'B'),
      await S.pideVar(a, 'θ'),
      (await S.pideVar(a, 'Z')) === undefined,
    ]),
    '[3.5,[1,-2],-1e-20,true]',
  );
  const u = a.T.lastIndexOf(0x15);
  t('pedido', h(a.T.slice(u, u + 14)), '15 3a 52 45 51 00 56 4d ff ff ff ff 5a ff');
  await new Promise(r => setTimeout(r, 50));
  t('avisos', o.join(), 'Send(X),Send(r),Send(A),Receive(X),Receive(B),Receive(θ),Receive(Z)');
  corta = true;
  t('corta', await lado, 'Break');
  [a] = par();
  t('sin aparato', await falla(S.mandaVar(a, 'A', 1)), 'Com ERROR');
  // ---------- puerto.js: el puerto de las aplicaciones tiene la forma de navigator.serial ----------
  let L = [],
    cola = [],
    roto = false;
  const O = [],
    nat = async (q, d) => {
      if (q !== 'lee') O.push(q + (d ? ' ' + JSON.stringify(d) : ''));
      if (q === 'lista') return L;
      if (q === 'lee') {
        if (!cola.length) await new Promise(r => setTimeout(r, 10));
        if (roto) throw new Error('desenchufado');
        return cola.splice(0);
      }
      return null;
    };
  const N = PN(nat, async l => l[1]);
  t('sin puertos', await falla(N.requestPort()), 'No Serial Port');
  L = [{ id: 'a' }];
  await (await N.requestPort()).open({ baudRate: 9600 });
  L.push({ id: 'b' });
  const q = await N.requestPort();
  O.length = 0;
  for (let i = 0; i < 2; i++) {
    // se puede cerrar y volver a abrir
    await q.open({ baudRate: 38400 });
    await q.setSignals({ dataTerminalReady: true, requestToSend: false });
    const r = q.readable.getReader(),
      w = q.writable.getWriter();
    await w.write(Uint8Array.of(22, 255));
    setTimeout(() => cola.push(19, 6), 30);
    t('lee', h((await r.read()).value), '13 06');
    const pend = r.read();
    await r.cancel();
    t('corta la lectura', (await pend).done, true);
    r.releaseLock();
    await w.close();
    await q.close();
  }
  t(
    'órdenes',
    O.join(';'),
    Array(2)
      .fill('abre {"id":"b","bps":38400};senales {"dtr":true,"rts":false};escribe {"datos":[22,255]};cierra')
      .join(';'),
  );
  await q.open({ baudRate: 9600 });
  roto = true;
  t('desenchufado', await falla(q.readable.getReader().read()), 'desenchufado');
  await q.close();
  console.log(bien + ' bien, ' + mal + ' mal');
  process.exit(mal ? 1 : 0);
})();
