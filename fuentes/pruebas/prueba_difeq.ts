// Ejemplos del manual (capítulo 3 de las funciones adicionales), soluciones analíticas y casos de borde del modo DIFF EQ
import * as A from './arnes';
let B;
(async () => {
  const b = (B = await A.abrir()),
    { T, foto, est, ev, esp } = b;
  let fallas = 0,
    n = 0;
  const eq = (q, a, e) => {
      n++;
      if (JSON.stringify(a) !== JSON.stringify(e)) {
        fallas++;
        console.log('FALLA', q, JSON.stringify(a), 'esperado', JSON.stringify(e));
      }
    },
    ok = (q, c, x = '') => {
      n++;
      if (!c) {
        fallas++;
        console.log('FALLA', q, x);
      }
    };
  const modo = async () => (await est()).modo,
    av = async () => (await est()).aviso,
    pix = () => ev('FX.lcd.join("")'),
    pt = (s, x, y) => +s[(y + 1) * 128 + x + 1],
    L = k => ev(`FX.D().listas[${k}]`);
  const INI = 'SHIFT OPTN F1 EXIT',
    calc = async () => {
      await T('F6');
      for (let i = 0; i < 100; i++) {
        const a = await pix();
        await esp(60);
        if (a === (await pix())) break;
      }
    };
  const PAR = (a, z, h) => `F5 1 '${a} EXE '${z} EXE '${h} EXE EXIT`,
    OUT = 'F5 2 F4 EXIT';
  // error máximo contra la solución exacta; las listas 11, 12… reciben x e y
  const listas = (...L) => ev(`FX.D().difeq.act.out.L=${JSON.stringify(Object.fromEntries(L))};0`),
    err = async (k, f) => {
      const X = await L(11),
        Y = await L(k);
      return Math.max(...X.map((x, i) => Math.abs(Y[i] - f(x))));
    };
  await T('MENU TAN');
  await foto('inicio');
  eq('modo', await modo(), 'DIFF EQ');
  await T('F5');
  eq('RCL vacío', await av(), 'No Data');
  await T('EXIT F1');
  await foto('1st');
  // 3-2-2 separable, familia {0,1}
  await T('1');
  await foto('Separ');
  await T('1 EXE ALPHA SUB POW 2 SUB 1 EXE 0 EXE SHIFT MUL 0 COMMA 1 SHIFT DIV EXE');
  await foto('datos');
  await T('F5');
  await foto('SET');
  await T('1');
  await foto('Param');
  await T('NEG 5 EXE 5 EXE 0 DOT 1 EXE');
  await foto('Param h');
  await T('EXIT F5 2');
  await foto('Output');
  await T('F4 EXIT ' + INI);
  await listas(['0,0', 11], ['1,0', 12], ['1,1', 13]);
  await calc();
  await foto('y²-1');
  ok('separable tanh', (await err(12, x => -Math.tanh(x))) < 2e-6, await err(12, x => -Math.tanh(x)));
  eq(
    'y=1 constante',
    (await L(13)).every(v => v === 1),
    true,
  );
  let s = await pix();
  eq('aro (0,0)', [pt(s, 63, 31), pt(s, 62, 30), pt(s, 64, 32)], [0, 1, 1]);
  eq('curva gruesa y=1', [pt(s, 100, 21), pt(s, 100, 22)], [1, 1]);
  await T('F1');
  await foto('TRACE');
  await T('DOWN');
  await foto('TRACE 2.a');
  await T('EXIT F4');
  await foto('G-SLV');
  await T('1');
  await foto('elige');
  await T('1');
  await foto('Root');
  await T('EXIT F6');
  await foto('PICT');
  await T('EXIT F3');
  await foto('SKTCH');
  await T('EXIT EXIT');
  eq('vuelve', await modo(), 'DIFF EQ EQUATION');
  // 3-2-4 lineal
  await T('EXIT F1 2 XTT EXE XTT EXE 0 EXE NEG 2 EXE ' + OUT);
  await listas(['0,0', 11], ['1,0', 12]);
  await calc();
  await foto('y+xy=x');
  {
    const e = await err(12, x => 1 - 3 * Math.exp((-x * x) / 2));
    ok('lineal', e < 2e-5, e);
  }
  // 3-2-6 Bernoulli
  await T('EXIT EXIT F1 3 NEG 2 EXE NEG 1 EXE 2 EXE 0 EXE 1 EXE ' + OUT);
  await foto('Bern');
  await listas(['0,0', 11], ['1,0', 12]);
  await calc();
  await foto('Bernoulli');
  {
    const e = await err(12, x => 2 / (1 + Math.exp(-2 * x)));
    ok('Bernoulli', e < 2e-5, e);
  }
  // 3-2-8 general
  await T('EXIT EXIT F1 4 NEG COS XTT EXE 0 EXE 1 EXE ' + OUT);
  await listas(['0,0', 11], ['1,0', 12]);
  await calc();
  await foto('-cos x');
  {
    const e = await err(12, x => 1 - Math.sin(x));
    ok('-cos x', e < 1e-7, e);
  }
  s = await pix();
  eq(
    'campo: marcas del manual',
    [2, 3, 4, 5, 6, 7, 8].map(k => pt(s, k, k - 1)),
    [1, 1, 1, 1, 1, 1, 1],
  );
  eq(
    'campo: horizontal',
    [12, 13, 16, 20].map(k => pt(s, k, 4)),
    [1, 1, 1, 1],
  );
  // 3-3-2 segundo orden
  await T('EXIT EXIT F2 0 EXE 9 EXE SIN 3 XTT EXE 0 EXE 1 EXE 1 EXE');
  await foto('2nd');
  await T(
    'F5 1 0 EXE 1 0 EXE 0 DOT 1 EXE EXIT ' +
      OUT +
      ' SHIFT OPTN NEG 1 EXE 1 1 EXE 1 EXE DOWN NEG 3 DOT 1 EXE 3 DOT 1 EXE 1 EXE EXIT',
  );
  await listas(['0,0', 11], ['1,0', 12], ['2,0', 13]);
  await calc();
  await foto("y''+9y=sin 3x");
  {
    const y = x => Math.cos(3 * x) + (1 / 3 + 1 / 18) * Math.sin(3 * x) - (x * Math.cos(3 * x)) / 6,
      d = x => (y(x + 1e-5) - y(x - 1e-5)) / 2e-5,
      e = await err(12, y),
      g = await err(13, d);
    ok('2.º orden', e < 4e-3 && g < 2e-2, e + ' ' + g);
  }
  // 3-4-2 cuarto orden
  await T('EXIT EXIT F3');
  await foto('N-th');
  await T('F3 4 EXE');
  await foto('orden 4');
  await T('0 EXE 0 EXE 0 EXE NEG 2 EXE 0 EXE 3 EXE F5 1 NEG 5 EXE 5 EXE 0 DOT 1 EXE EXIT ' + OUT + ' ' + INI);
  await listas(['0,0', 11], ['1,0', 12]);
  await calc();
  await foto('y(4)=0');
  {
    const e = await err(12, x => x ** 3 / 2 - 2 * x);
    ok('y4=0', e < 1e-10, e);
  }
  // 3-4-4 conversión
  await T('EXIT EXIT F3 F3 3 EXE SIN XTT SUB F3');
  await foto('y(n)');
  await T('1 SUB F3 2 EXE 0 EXE 0 EXE 1 EXE 0 EXE');
  await foto('N=3');
  await calc();
  const y3 = (await T('EXIT F5 2 F2 1 1 EXE DOWN F2 1 2 EXE EXIT'), await calc(), await L(12));
  await T('EXIT F2');
  await foto('→SYS');
  await T('EXE');
  await foto('sistema');
  eq('F convertidas', await ev('FX.D().difeq.act.F'), ['(ʏ2)', '(ʏ3)', 'sin X-(ʏ2)-(ʏ3)']);
  eq('I convertidas', await ev('FX.D().difeq.act.I'), ['0', '0', '1', '0']);
  await T('UP');
  await foto('y30');
  await listas(['0,0', 11], ['1,0', 13]);
  await calc();
  eq('sistema = orden 3', await L(13), y3);
  // 3-5-2 sistema 1
  await T(
    'EXIT EXIT F4 F2 F3 2 EXE NEG F3 1 ADD SIN XTT EXE 0 EXE 1 EXE 0 DOT 1 EXE F5 1 NEG 2 EXE 5 EXE 0 DOT 1 EXE EXIT F5 2 F4 DOWN DOWN F1',
  );
  await foto('Output SEL');
  await T('EXIT SHIFT OPTN NEG 3 EXE 6 EXE 1 EXE DOWN NEG 2 EXE 2 EXE 1 EXE EXIT');
  await listas(['0,0', 11], ['1,0', 12], ['2,0', 13]);
  await calc();
  await foto('sistema 1');
  {
    const e = await err(12, x => Math.cos(x) + 0.6 * Math.sin(x) - (x * Math.cos(x)) / 2);
    ok('sistema 1', e < 2e-5, e);
  }
  // 3-5-3 Lotka–Volterra, con las listas por teclado
  await T(
    'EXIT EXIT F4 F2 LPAR 2 SUB F3 2 RPAR MUL F3 1 EXE LPAR 2 MUL F3 1 SUB 3 RPAR MUL F3 2 EXE 0 EXE 1 EXE 1 DIV 4 EXE',
  );
  await foto('LV');
  await T('F5 1 0 EXE 1 0 EXE 0 DOT 1 EXE EXIT F5 2 F4 DOWN DOWN F1 UP UP F2 1 EXE DOWN F2 2 EXE DOWN F2 3 EXE');
  await foto('Output LIST');
  await T('EXIT SHIFT OPTN NEG 1 EXE 1 1 EXE 1 EXE DOWN NEG 1 EXE 8 EXE 1 EXE EXIT');
  await calc();
  await foto('Lotka-Volterra');
  {
    const X = await L(1),
      Y = await L(2),
      Z = await L(3);
    eq('LIST1', X.slice(0, 5), [0, 0.1, 0.2, 0.3, 0.4]);
    /* la pantalla del manual trunca a 4 decimales */ eq(
      'LIST2 del manual',
      Y.slice(0, 5).map(v => Math.floor(v * 1e4) / 1e4),
      [1, 1.1925, 1.4241, 1.7012, 2.0303],
    );
    eq(
      'LIST3 del manual',
      Z.slice(0, 5).map(v => Math.floor(v * 1e4) / 1e4),
      [0.25, 0.2304, 0.2216, 0.2242, 0.241],
    );
    eq('largo', [X.length, X[100]], [101, 10]);
    const V = Y.map((x, i) => 2 * x - 3 * Math.log(x) + Z[i] - 2 * Math.log(Z[i])),
      d = Math.max(...V.map(v => Math.abs(v - V[0])));
    ok('LV conserva V', d < 0.02, d);
    console.log('deriva LV h=.1:', d);
  }
  await T('F1 RIGHT RIGHT');
  await foto('TRACE LV');
  await T('EXIT F2');
  await foto('ZOOM');
  await T('5');
  await foto('Auto');
  await T('EXIT EXIT F5');
  await foto('RCL');
  eq('RCL', await ev('FX.D().difeq.act.F[0]'), '(2-ʏ2)×ʏ1');
  await T('F5 1 0 EXE 1 0 EXE 0 DOT 0 1 EXE 1 0 EXE EXIT');
  await calc();
  {
    const Y = await L(2),
      Z = await L(3),
      V = Y.map((x, i) => 2 * x - 3 * Math.log(x) + Z[i] - 2 * Math.log(Z[i])),
      d = Math.max(...V.map(v => Math.abs(v - V[0])));
    ok('LV h=.01', d < 2e-6, d);
  }
  // Orden 4: y'=y, oscilador y amortiguado
  await T('EXIT EXIT F1 4 ALPHA SUB EXE 0 EXE 1 EXE');
  const E = [];
  for (const h of ['.2', '.1', '.05', '.025']) {
    await T(PAR('0', '2', h));
    await listas(['0,0', 11], ['1,0', 12]);
    await calc();
    E.push(await err(12, Math.exp));
    await T('EXIT');
  }
  const ord = E.slice(1).map((e, i) => Math.log2(E[i] / e));
  console.log("orden y'=y:", ord.map(v => v.toFixed(3)).join(' '), 'errores', E.map(v => v.toExponential(1)).join(' '));
  ok(
    'orden 4',
    ord.every(v => Math.abs(v - 4) < 0.15),
    ord,
  );
  await T('EXIT F2 0 EXE 1 EXE 0 EXE 0 EXE 1 EXE 0 EXE ' + PAR('0', '20', '.1'));
  await listas(['0,0', 11], ['1,0', 12], ['2,0', 13]);
  await calc();
  {
    const e = await err(12, Math.cos),
      X = await L(12),
      Y = await L(13);
    ok('armónico', e < 2e-5, e);
    ok('energía', Math.abs(X.at(-1) ** 2 + Y.at(-1) ** 2 - 1) < 1e-5, X.at(-1) ** 2 + Y.at(-1) ** 2 - 1);
  }
  await T("EXIT EXIT F2 '.4 EXE '1.04 EXE 0 EXE 0 EXE 1 EXE 0 EXE " + PAR('0', '20', '.05'));
  await listas(['0,0', 11], ['1,0', 12]);
  await calc();
  {
    const e = await err(12, x => Math.exp(-0.2 * x) * (Math.cos(x) + 0.2 * Math.sin(x)));
    ok('amortiguado', e < 1e-6, e);
  }
  // Step, x0 fuera de Xrange, familia de segundo orden, List como valor inicial
  await T('EXIT F5 1 DOWN DOWN DOWN 4 EXE EXIT');
  await listas(['0,0', 11], ['1,0', 12]);
  await calc();
  eq('Step 4', (await L(11)).slice(0, 3), [0, 0.2, 0.4]);
  await T('LEFT');
  await foto('redibuja Step 4');
  await T("EXIT F5 1 F1 EXIT EXIT F1 4 'Y EXE 0 EXE 1 EXE " + PAR('1', '2', '.1'));
  await listas(['0,0', 11], ['1,0', 12]);
  await calc();
  eq('desde x=1', (await L(11))[0], 1);
  ok('fuera de rango', (await err(12, Math.exp)) < 3e-5);
  await T("EXIT F5 1 F1 EXIT EXIT F2 0 EXE 1 EXE 0 EXE 0 EXE '{ 1 COMMA 0 '} EXE '{ 0 COMMA 1 '} EXE " + INI);
  await listas(['0,0', 11], ['1,0', 12], ['1,1', 13]);
  await calc();
  await foto('cos y sen');
  ok('familia', (await err(12, Math.cos)) < 1e-5 && (await err(13, Math.sin)) < 1e-5);
  await T('F4 5');
  await foto('Isect');
  await T('EXIT EXIT');
  await ev('FX.D().listas[5]=[1,2,3];0');
  await T("EXIT F1 4 'Y EXE 0 EXE SHIFT 1 5 EXE");
  await listas(['0,0', 11], ['1,2', 12]);
  await calc();
  await foto('List 5');
  ok('List inicial', (await err(12, x => 3 * Math.exp(x))) < 2e-3, await err(12, x => 3 * Math.exp(x)));
  // Ángulo en grados y constantes
  await T("EXIT EXIT F1 4 'A 'cos( XTT EXE 0 EXE 0 EXE");
  await ev('FX.D().vars.A=2;FX.D().ang="Deg";0');
  await listas(['0,0', 11], ['1,0', 12]);
  await calc();
  ok('grados', (await err(12, x => ((2 * 180) / Math.PI) * Math.sin((x * Math.PI) / 180))) < 1e-8);
  await ev('FX.D().ang="Rad";0');
  await esp(700);
  await foto('recalcula en Rad');
  ok('recalcula', (await err(12, x => 2 * Math.sin(x))) < 1e-5);
  // Singularidades
  await T("EXIT EXIT F1 4 'Y SQ EXE 0 EXE 1 EXE");
  await listas(['0,0', 11], ['1,0', 12]);
  await calc();
  await foto("y'=y²");
  eq('desborde', await av(), 'Ma ERROR');
  await T('EXIT');
  await foto('curva cortada');
  {
    const X = await L(11),
      Y = await L(12);
    ok('y² se corta en x=1', X[X.length - 1] <= 1.01 && X[0] === -5);
    ok(
      'y² parte sana',
      X.every((x, i) => x > 0.5 || Math.abs(Y[i] - 1 / (1 - x)) < 2e-3),
    );
  }
  await T("EXIT EXIT F1 4 NEG XTT DIV 'Y EXE 0 EXE 1 EXE");
  await listas(['0,0', 11], ['1,0', 12]);
  await calc();
  eq('círculo', await av(), 'Ma ERROR');
  await T('EXIT');
  await foto('círculo');
  {
    const X = await L(11);
    ok('círculo cortado', X[0] >= -1 && X[X.length - 1] <= 1, X);
  }
  await T('EXIT EXIT F1 4 1 DIV XTT EXE 1 EXE 0 EXE');
  await listas(['0,0', 11], ['1,0', 12]);
  await calc();
  eq('1/x', await av(), 'Ma ERROR');
  await T('EXIT');
  {
    const X = await L(11);
    ok('1/x no pasa de 0', X[0] > 0 && X[X.length - 1] === 5);
    const Y = await L(12);
    ok(
      'ln',
      X.every((x, i) => x < 0.6 || Math.abs(Y[i] - Math.log(x)) < 1e-4),
    );
  }
  // Sólo campo, errores
  await T('EXIT DOWN DOWN DEL F6');
  await foto('sólo campo');
  eq('sin y0: campo', [await modo(), await av()], ['DIFF EQ GRAPH', null]);
  await T('F1');
  eq('sin curva', await av(), 'Not Found');
  await T('EXIT EXIT F5 1 DOWN DOWN DOWN DOWN 0 EXE EXIT F6');
  eq('SF=0 sin y0', await av(), 'Arg ERROR');
  await T('EXIT F5 1 F1 EXIT EXIT F1 1');
  await T('F6');
  eq('vacía', await av(), 'No Function');
  await T("EXIT 'Y EXE");
  eq('y en f(x)', await av(), 'Var ERROR');
  await T('EXIT AC 1 EXE XTT EXE');
  eq('x en g(y)', await av(), 'Var ERROR');
  await T('EXIT AC 2 ADD EXE');
  eq('sintaxis', await av(), 'Syn ERROR');
  await T('EXIT EXIT F5 1 5 EXE 1 EXE EXIT');
  eq('rango', await av(), 'Rng ERROR');
  await T('EXIT F5 1 DOWN DOWN 0 EXE EXIT');
  eq('h=0', await av(), 'Rng ERROR');
  await T('EXIT EXIT F3 F3 1 0 EXE');
  eq('N=10', await av(), 'Arg ERROR');
  await T('MENU TAN F2 F6');
  eq('2nd vacía', await av(), 'No Function');
  await T('EXIT MENU TAN F4 F1 F3 2 EXE');
  eq('Y2 en sistema de 1', await av(), 'Var ERROR');
  await T("EXIT MENU TAN F1 4 'Y EXE 0 EXE 1 EXE UP '{0,1} EXE F5 1 DOWN DOWN DOWN DOWN 0 EXE EXIT F6");
  eq('x0 lista', await av(), 'Arg ERROR');
  await T('EXIT F5 1 F1 EXIT');
  // Orden 9 y Output desplazado
  await T(
    'MENU TAN F3 F3 9 EXE F3 1 EXE 0 EXE ' + '1 EXE '.repeat(9) + 'F5 2 ' + 'DOWN '.repeat(9) + 'RIGHT '.repeat(8),
  );
  await foto('Output orden 9');
  await T('EXIT');
  await listas(['0,0', 11], ['9,0', 12]);
  await calc();
  ok('orden 9: y=e^x (y9=y1)', (await err(12, Math.exp)) < 2e-3, await err(12, Math.exp));
  // Cálculo largo: la interfaz responde, AC corta; V-Window a mitad
  await T("MENU TAN F5 F5 1 F1 EXIT EXIT F1 4 'sin( XTT RPAR SUB 'Y EXE 0 EXE 1 EXE " + PAR('0', '100', '.0005'));
  await T('F6');
  await esp(60);
  await foto('a mitad');
  await T('AC');
  eq('AC corta', [await modo(), await av()], ['DIFF EQ EQUATION', 'Break']);
  await T('EXIT F6');
  await esp(50);
  await T('MENU');
  await esp(300);
  eq('MENU corta', await modo(), 'MENU');
  await T('TAN F5 ' + PAR('0', '100', '.0001') + ' F6');
  eq('demasiados pasos', await av(), 'Memory ERROR');
  await T('EXIT');
  await T(PAR('0', '20', '.001'));
  await T('F6 SHIFT OPTN F1 EXIT');
  for (let i = 0; i < 60 && /^0*$/.test((await pix()).slice(-128 * 8)); i++) await esp(100);
  await T('F1');
  await foto('tras V-Window');
  eq('traza tras V-Window', await modo(), 'DIFF EQ GRAPH');
  await T('EXIT CTRL F3');
  await foto('SET UP');
  await T('UP');
  await foto('G-Mem');
  await T('EXIT SHIFT EXIT');
  eq('QUIT', await modo(), 'DIFF EQ');
  ok('G·M20', await ev('!!FX.D().gmem[20]'));
  // Estado viejo
  await ev('delete FX.D().difeq;0');
  await T('MENU TAN F5');
  eq('estado viejo', await av(), 'No Data');
  await T('EXIT F5 EXIT EXIT');
  const TT =
    'F1 F2 F3 F4 F5 F6 F1 F2 F3 F4 F5 F6 UP DOWN LEFT RIGHT EXE EXE EXE EXIT AC DEL SHIFT CTRL ALPHA OPTN VARS 0 1 2 3 5 DOT ADD SUB MUL DIV SQ POW XTT LPAR RPAR SIN LN NEG FRAC COMMA'.split(
      ' ',
    );
  const R = await ev(
    `(()=>{let g=${+(process.env.SEM || 7)};const az=()=>(g=(g*1103515245+12345)%2147483648)>>>8,L=${JSON.stringify(TT)},P=["F1 1 1 EXE 'Y EXE 0 EXE 1 EXE F6","F4 F2 F3 2 EXE NEG F3 1 EXE 0 EXE 1 EXE 0 EXE F6","F2 1 EXE 1 EXE 0 EXE 0 EXE 1 EXE 0 EXE F6","F3 F3 3 EXE NEG F3 2 EXE 0 EXE 1 EXE 1 EXE 0 EXE","F1 4 'Y SQ EXE 0 EXE 1 EXE F6","F5 F5 2","F5 F5 1","F5 F6 F1"];let int=0,vis={},E=[];for(let i=0;i<3500;i++){let k=L[az()%L.length];if(FX.estado().modo==='MENU'||i%150===149){T('AC MENU MENU TAN');const m=az()%9;if(P[m])T(P[m])}const a=FX.estado().modo;T(k);const e=FX.estado();vis[e.modo]=(vis[e.modo]||0)+1;if(e.aviso==='Error interno'){int++;E.push(a+' '+k)}}return{int,vis,E:E.slice(0,8)}})()`,
  );
  console.log(JSON.stringify(R));
  eq('Error interno al azar', R.int, 0);
  await esp(300);
  eq('errores de consola', b.errs.slice(0, 3), []);
  console.log('pruebas:', n, 'fallas:', fallas);
  await b.fin('difeq');
})().catch(async e => {
  console.log(e, await B.est(), B.errs);
  await B.foto('ERROR');
  await B.fin('difeq');
  process.exit(1);
});
