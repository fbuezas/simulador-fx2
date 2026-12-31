// Prueba del modo CONICS: lee los resultados de la pantalla (letra chica) y los compara con valores analíticos.

import * as A from './arnes';
import fs from 'node:fs';
const G = {};
fs.readFileSync(import.meta.dirname + '/../lcd.ts', 'utf8')
  .match(/'(A25755[^']+)'/)[1]
  .split(' ')
  .forEach(s => (G[s.slice(1)] = G[s.slice(1)] || s[0]));
G['05644'] = 'r';
G['25743'] = 'e';
G['00000'] = ' ';
G['25552'] = '0';
let mal = 0,
  n = 0;
const ok = (t, c, x) => {
    n++;
    if (!c) {
      mal++;
      console.log('MAL', t, x === undefined ? '' : JSON.stringify(x));
    }
  },
  cerca = (a, b) => Math.abs(a - b) <= 2e-9 * Math.max(1, Math.abs(b));
(async () => {
  const b = await A.abrir(),
    { T, foto, est, ev } = b;
  const lcd = async () => JSON.parse(await ev('JSON.stringify([...FX.lcd])')),
    lee = (L, x0, x1, y) => {
      let s = '';
      for (let x = x0; x + 2 < x1; x += 4) {
        let k = '';
        for (let j = 0; j < 5; j++)
          k += L[(y + j) * 128 + x] * 4 + L[(y + j) * 128 + x + 1] * 2 + L[(y + j) * 128 + x + 2];
        s += G[k] || '?';
      }
      return s.trim();
    };
  const pie = async () => {
      const L = await lcd();
      return [lee(L, 0, 64, 58), lee(L, 64, 128, 58)];
    },
    num = s => +s.split('=')[1].replace('E', 'e');
  const vent = async (a, b2, c, d) => {
    await ev(`Object.assign(FX.D().vw,{xmin:${a},xmax:${b2},xscl:1,ymin:${c},ymax:${d},yscl:1})`);
  };
  let fila = 0;
  const abre = async (i, ...v) => {
    await T('MENU 6');
    while (fila !== i) {
      await T('DOWN');
      fila = (fila + 1) % 9;
    }
    await T('EXE');
    for (const x of v) await T("'" + x + ' EXE');
    await T('F6');
  };
  // G-SLV número k: compara la lista de resultados recorriendo con RIGHT
  const slv = async (t, k, esp) => {
    await T('F4 ' + k);
    const e = await est();
    if (esp === null) {
      ok(t + ' Not Found', e.aviso === 'Not Found', e);
      await T('EXIT');
      return;
    }
    for (let q = 0; q < esp.length; q++) {
      const p = await pie(),
        w = esp[q];
      if (typeof w === 'string') ok(t, p[0] === w, p);
      else if (Array.isArray(w)) ok(t + ' ' + q, cerca(num(p[0]), w[0]) && cerca(num(p[1]), w[1]), [p, w]);
      else ok(t, cerca(num(p[0]), w), [p, w]);
      await T('RIGHT');
    }
    const u = await pie();
    if (esp.length > 1) {
      await T('LEFT');
      const p = await pie();
      ok(t + ' vuelve al primero', cerca(num(p[0]), esp[0][0]) && cerca(num(p[1]), esp[0][1]), p);
    }
    await T('EXIT');
  };
  await foto('menu');
  await T('MENU 6');
  await foto('lista');
  await T('DOWN DOWN DOWN DOWN');
  await foto('circ');
  await T('DOWN DOWN');
  await foto('elipse');
  await T('DOWN DOWN');
  await foto('hiperb');
  await T('DOWN');
  // ejemplo 5-1-6
  await vent(-6.3, 6.3, -3.1, 3.1);
  await T('MENU 6 DOWN DOWN DOWN DOWN EXE');
  fila = 4;
  await foto('coef');
  await T('1 EXE 1 EXE 2');
  await foto('edita');
  await T('EXE F6');
  await foto('5-1-6 circulo');
  ok('dibuja', (await est()).modo === 'CONICA', await est());
  await T('F1');
  await foto('trace');
  let p = await pie();
  ok('trace arriba', Math.abs((num(p[0]) - 1) ** 2 + (num(p[1]) - 1) ** 2 - 4) < 1e-7, p);
  // vuelta entera: siempre sobre la curva y vuelve al comienzo
  {
    const p0 = (await pie()).join();
    let v = 0,
      m = 0;
    for (let k = 0; k < 700; k++) {
      await T('RIGHT');
      const q = await pie();
      m = Math.max(m, Math.abs((num(q[0]) - 1) ** 2 + (num(q[1]) - 1) ** 2 - 4));
      if (q.join() === p0) {
        v = k + 1;
        break;
      }
    }
    ok('vuelta completa', v > 100 && m < 1e-7, [p0, v, m]);
    await foto('vuelta');
  }
  await T('EXIT');
  await slv('c.centro', 1, [[1, 1]]);
  await slv('c.radio', 2, ['r=2']);
  await slv('c.xicpt', 3, [
    [1 - 3 ** 0.5, 0],
    [1 + 3 ** 0.5, 0],
  ]);
  await slv('c.yicpt', 4, [
    [0, 1 - 3 ** 0.5],
    [0, 1 + 3 ** 0.5],
  ]);
  // ejemplos 5-11-18 a 5-11-21
  await vent(-1, 10, -5, 5);
  await abre(0, 1, 3, 2);
  await foto('5-11-18');
  for (const [k, t] of [
    [1, 'focus'],
    [3, 'vertex'],
    [5, 'length'],
  ]) {
    await T('F4');
    if (k === 1) await foto('menu par');
    await T('' + k);
    await foto(t);
    await T('EXIT');
  }
  await slv('p.foco', 1, [[3.25, 2]]);
  await slv('p.dir', 2, ['X=2.75']);
  await slv('p.ver', 3, [[3, 2]]);
  await slv('p.sim', 4, ['Y=2']);
  await slv('p.lr', 5, ['L=1']);
  await slv('p.e', 6, ['e=1']);
  await slv('p.x', 7, [[7, 0]]);
  await slv('p.y', 8, null);
  await vent(-6.3, 6.3, -3.1, 3.1);
  await abre(4, -2, -1, 2);
  await T('F4 1');
  await foto('center');
  await T('EXIT F4 2');
  await foto('radius');
  await T('EXIT');
  await slv('c2', 1, [[-2, -1]]);
  await vent(-4, 8, -5, 5);
  await abre(7, 3, 1, 2, 2);
  await T('F4 6');
  await foto('x-icpt');
  await T('EXIT F4 7');
  await foto('y-icpt');
  await T('EXIT');
  const r5 = 5 ** 0.5;
  await slv('h.x', 6, [
    [3 - r5, 0],
    [3 + r5, 0],
  ]);
  await slv('h.y', 7, [
    [0, 1 - r5],
    [0, 1 + r5],
  ]);
  await slv('h.foco', 1, [
    [3 - 8 ** 0.5, 1],
    [3 + 8 ** 0.5, 1],
  ]);
  await slv('h.ver', 2, [
    [1, 1],
    [5, 1],
  ]);
  await slv('h.cen', 3, [[3, 1]]);
  await slv('h.e', 5, [2 ** 0.5]);
  await vent(-6.3, 6.3, -3.1, 3.1);
  await abre(0, 2, 1, 1);
  await T('F4 4');
  await foto('sym');
  await T('EXIT F4 2');
  await foto('dirtrx');
  await T('EXIT');
  await slv('p2.dir', 2, ['X=0.875']);
  await slv('p2.sim', 4, ['Y=1']);
  await vent(-6.3, 6.3, -5, 5);
  await abre(7, 1, 1, 2, 2);
  await T('F4 4');
  await foto('asympt');
  await T('EXIT');
  await vent(-3, 7, -1, 5);
  await abre(6, 2, 2, 4, 2);
  await T('F4 4');
  await foto('ecc');
  await T('EXIT');
  await slv('e.e', 4, [Math.sqrt(3) / 2]);
  await slv('e.foco', 1, [
    [2 - 12 ** 0.5, 2],
    [2 + 12 ** 0.5, 2],
  ]);
  await slv('e.ver', 2, [
    [-2, 2],
    [6, 2],
  ]);
  await slv('e.x', 5, [[2, 0]]);
  await slv('e.y', 6, [
    [0, 2 - 3 ** 0.5],
    [0, 2 + 3 ** 0.5],
  ]);
  // otros tipos, con valores analíticos
  await vent(-6.3, 6.3, -3.1, 3.1);
  await abre(1, 0.5, -1, -2);
  await foto('X=.5Y2-Y-2');
  await slv('p3.foco', 1, [[-2.5 + 0.5, 1]]);
  await slv('p3.dir', 2, ['X=-3']);
  await slv('p3.lr', 5, [2]);
  await slv('p3.x', 7, [[-2, 0]]);
  await slv('p3.y', 8, [
    [0, 1 - r5],
    [0, 1 + r5],
  ]);
  await T('F1');
  await foto('trace X=');
  {
    let m = 0;
    for (let k = 0; k < 120; k++) {
      await T('LEFT');
      const q = await pie(),
        y = num(q[1]);
      m = Math.max(m, Math.abs(num(q[0]) - (0.5 * y * y - y - 2)));
    }
    ok('trace X= sale de la ventana', m < 1e-6, m);
    const w = await b.D('vw');
    ok('la ventana sigue', w.xmax > 6.3 || w.ymin < -3.1, w);
    await foto('trace corrido');
  }
  await vent(-6.3, 6.3, -3.1, 3.1);
  await abre(2, -0.25, 1, 2);
  await foto('Y=-.25(X-1)2+2');
  await slv('p4.foco', 1, [[1, 1]]);
  await slv('p4.dir', 2, ['Y=3']);
  await slv('p4.sim', 4, ['X=1']);
  await slv('p4.lr', 5, [4]);
  await slv('p4.x', 7, [
    [1 - 8 ** 0.5, 0],
    [1 + 8 ** 0.5, 0],
  ]);
  await slv('p4.y', 8, [[0, 1.75]]);
  await abre(3, 1, -2, -1);
  await foto('Y=X2-2X-1');
  await slv('p5.foco', 1, [[1, -1.75]]);
  await slv('p5.dir', 2, ['Y=-2.25']);
  await slv('p5.ver', 3, [[1, -2]]);
  await slv('p5.x', 7, [
    [1 - 2 ** 0.5, 0],
    [1 + 2 ** 0.5, 0],
  ]);
  await abre(5, 2, 4, -8, -8);
  await foto('2X2+2Y2+4X-8Y-8=0');
  await slv('g.cen', 1, [[-1, 2]]);
  await slv('g.r', 2, ['r=3']);
  await abre(6, 0, 0, 1.5, -3);
  await foto('elipse vertical');
  await slv('ev.foco', 1, [
    [0, -(6.75 ** 0.5)],
    [0, 6.75 ** 0.5],
  ]);
  await slv('ev.ver', 2, [
    [0, -3],
    [0, 3],
  ]);
  await slv('ev.e', 4, [3 ** 0.5 / 2]);
  await abre(8, 1, -0.5, 1, 2);
  await foto('hip Y-X');
  await slv('hv.foco', 1, [
    [1, -0.5 - r5],
    [1, -0.5 + r5],
  ]);
  await slv('hv.ver', 2, [
    [1, -1.5],
    [1, 0.5],
  ]);
  await slv('hv.e', 5, [r5]);
  await slv('hv.y', 7, [
    [0, -0.5 - 1.25 ** 0.5],
    [0, -0.5 + 1.25 ** 0.5],
  ]);
  await slv('hv.x', 6, null);
  await T('F4 4');
  await foto('asint. vert.');
  await T('EXIT');
  await T('F1');
  const y1 = num((await pie())[1]);
  await T('DOWN');
  const y2 = num((await pie())[1]);
  await T('UP');
  const y3 = num((await pie())[1]);
  ok('cambia de rama', (y1 + 0.5) * (y2 + 0.5) < 0 && (y1 + 0.5) * (y3 + 0.5) > 0, [y1, y2, y3]);
  await T('EXIT');
  // SKTCH y ZOOM
  await abre(4, 0, 0, 2);
  await T('F3');
  const M = (await est()).menu;
  ok('menu sketch', M.includes('Tangnt') && M.includes('Invrse'), M);
  const idx = t => M.indexOf(t) + 1;
  await T('F3');
  await T('EXIT EXIT');
  await abre(4, 0, 0, 2);
  await T('F3 ' + idx('Tangnt'));
  for (let k = 0; k < 18; k++) await T('RIGHT');
  await foto('marca tangente');
  await T('EXE');
  await foto('tangente');
  await T('F3 ' + idx('Normal') + ' EXE');
  await foto('normal');
  await T('F5');
  await T('F2 3 EXE');
  await foto('zoom in');
  await T('F2 6');
  ok('Orig', (await b.D('vw.xmax')) === 6.3);
  await T('F2 5');
  await foto('zoom auto');
  await vent(-6.3, 6.3, -3.1, 3.1);
  await abre(3, 0.5, 0, 1);
  await T('F3 ' + idx('Invrse'));
  await foto('inversa');
  // continuidad del trazo en ventanas no cuadradas y curvas raras: cada punto tiene vecino
  const huecos = async t => {
    const L = await lcd();
    let sueltos = 0,
      tot = 0;
    for (let j = 1; j < 55; j++)
      for (let i = 1; i < 126; i++)
        if (L[j * 128 + i]) {
          tot++;
          let v = 0;
          for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) if ((a || c) && L[(j + a) * 128 + i + c]) v++;
          if (!v) sueltos += 9;
          if (v === 1) sueltos++;
        }
    ok('continua ' + t, tot > 20 && sueltos <= 2, [tot, sueltos]);
    return tot;
  };
  await ev("FX.D().cfg.axes='Off'");
  const dib = async (t, w, i, ...v) => {
    await vent(...w);
    await abre(i, ...v);
    await foto(t);
    await huecos(t);
  };
  await dib('circ. chato', [-20, 20, -2.5, 2.5], 4, 0, 0, 2.2);
  await dib('circ. alto', [-3, 3, -40, 40], 4, 0, 0, 2.5);
  await dib('elipse fina', [-6.3, 6.3, -3.1, 3.1], 6, 0, 0, 6, 0.2);
  await dib('elipse 45', [-6.3, 6.3, -3.1, 3.1], 6, 0.13, 0.07, 3, 2);
  await dib('hiperbola cerrada', [-6.3, 6.3, -3.1, 3.1], 7, 0, 0, 0.02, 0.5);
  await dib('parabola aguda', [-6.3, 6.3, -3.1, 3.1], 3, 200, 0, -3);
  await dib('parab X aguda', [-10, 10, -1000, 1000], 0, -3, 2, 0);
  {
    await vent(-63, 63, -31, 31);
    await abre(4, 0.3, 0.2, 0.1);
    const L = await lcd();
    ok('circulo menor que un punto', L.slice(0, 55 * 128).reduce((a, c) => a + c, 0) === 1);
    await foto('punto');
  }
  await ev("FX.D().cfg.axes='On'");
  await ev("FX.D().cfg.slope='On'");
  await vent(-6.3, 6.3, -3.1, 3.1);
  await abre(3, 1, 0, -1);
  await T('F1 RIGHT RIGHT RIGHT');
  await foto('slope');
  {
    const L = await lcd();
    ok('slope .6', lee(L, 0, 60, 50) === 'DY/DX=0.6', lee(L, 0, 60, 50));
  }
  await ev("FX.D().cfg.slope='Off'");
  // Plot
  await ev("FX.D().cfg.draw='Plot'");
  await abre(4, 0, 0, 2);
  await foto('plot');
  await ev("FX.D().cfg.draw='Connect'");
  // errores y degenerados
  for (const [i, ...v] of [
    [0, 0, 1, 1],
    [1, 0, 1, 1],
    [2, 0, 1, 1],
    [3, 0, 1, 1],
    [4, 1, 1, 0],
    [5, 0, 1, 1, 1],
    [5, 1, 0, 0, 4],
    [5, 1, 2, 2, 2],
    [6, 0, 0, 0, 1],
    [6, 0, 0, 1, 0],
    [7, 0, 0, 0, 1],
    [8, 0, 0, 1, 0],
    [3, 1e-300, 1e300, 1],
  ]) {
    await abre(i, ...v.map(x => String(x).replace('e+', 'ᴇ').replace('e', 'ᴇ')));
    const e = await est();
    ok('Ma ERROR ' + [i, ...v], e.aviso === 'Ma ERROR', e);
    await T('EXIT');
  }
  await T('MENU 6');
  await ev('delete FX.D().conics');
  while (fila !== 4) {
    await T('DOWN');
    fila = (fila + 1) % 9;
  }
  await T('EXE F6');
  ok('todo en cero', (await est()).aviso === 'Ma ERROR', await est());
  await foto('error');
  await T('EXIT');
  await T("'2+ EXE");
  ok('sintaxis', /Syn/.test((await est()).aviso || ''), await est());
  await T('EXIT EXIT');
  await ev("FX.D().conics={c:{4:'x',6:[null,'a']}}");
  await T('MENU 6 EXE');
  await foto('estado raro');
  ok('estado raro', !(await est()).aviso);
  // curva fuera de la ventana
  await vent(-6.3, 6.3, -3.1, 3.1);
  await abre(4, 50, 0, 1);
  await T('F1');
  ok('trace sin puntos', (await est()).aviso === 'Not Found');
  await T('EXIT');
  await slv('fuera', 1, [[50, 0]]);
  // navegación
  await T('VWIN');
  ok('vwin', (await est()).modo === 'View Window', await est());
  await T('F1 EXE');
  ok('vuelve al grafico', (await est()).modo === 'CONICA', await est());
  await T('SETUP');
  await foto('setup');
  ok('setup', (await est()).modo === 'SET UP');
  await T('EXIT');
  ok('de setup al grafico', (await est()).modo === 'CONICA');
  await T('EXIT');
  ok('a coeficientes', (await est()).modo === 'CONICS');
  await T('EXIT EXIT');
  ok('al menu', (await est()).modo === 'MENU', await est());
  // teclas al azar
  if (process.env.SINFILTRO) await ev('window.SF=1'); // V-Window dentro de SET UP cuelga app.js original
  const total = await ev(
    `(()=>{let s=7;const r=n=>(s=(s*1103515245+12345)&0x7fffffff,(s>>8)%n),K=['F1','F2','F3','F4','F5','F6','UP','DOWN','LEFT','RIGHT','EXE','EXE','EXIT','AC','DEL','N0','N1','N2','N3','N4','N5','N6','N7','N8','N9','DOT','NEG','DIV','SETUP','VWIN','ALPHA','SHIFT','OPTN','VARS','F6','EXE','LEFT','RIGHT'];let n=0,mal=0,en={};for(let k=0;k<4000;k++){const m=FX.estado().modo;en[m]=(en[m]||0)+1;if(k%150===0||m==='MENU'){FX.tecla('MENU');FX.texto('6')}if(k%150===0){for(let q=r(9);q--;)FX.tecla('DOWN');FX.tecla('EXE');for(let q=0;q<4;q++){FX.texto(String(1+r(4)));FX.tecla('EXE')}FX.tecla('F6')}const kk=K[r(K.length)];window.UL=(window.UL||[]).concat(kk).slice(-25);if(window.LOG)console.log(FX.estado().modo+' '+kk);if(kk==='VWIN'&&FX.estado().modo==='SET UP'&&!window.SF)continue;FX.tecla(kk);n++;if(FX.estado().aviso==='Error interno')mal++}return JSON.stringify([n,mal,en])})()`,
  );
  console.log('azar', total);
  ok('azar', JSON.parse(total)[1] === 0, total);
  ok('consola', b.errs.length === 0, b.errs.slice(0, 5));
  await b.fin('conics');
  console.log(n + ' comprobaciones, fallas: ' + mal);
  process.exit(0);
})().catch(e => {
  console.log(e);
  process.exit(1);
});
