import * as A from './arnes';
(async () => {
  const b = await A.abrir(),
    { T, foto, est, ev, esp } = b;
  let fallas = 0,
    n = 0;
  const ok = (t, c, x) => {
    n++;
    if (!c) {
      fallas++;
      console.log('FALLA', t, x === undefined ? '' : JSON.stringify(x));
    }
  };
  const S = () => ev('JSON.stringify(FX.D())').then(JSON.parse),
    alm = () => ev("JSON.parse(localStorage.getItem(FX.v+'-almacen')||'{}')"),
    lcd = () => ev('FX.lcd.join("")');
  const pone = () =>
    ev(
      `(()=>{const D=FX.D();D.prog={AAA:'1→A',SAMPLE:'"HOLA"',TEST:'Cls'};D.matrices={A:[[1,2],[3,4]]};D.stat={x:1};D.listas={1:[1,2,3],2:[4]};D.Y[0]={s:'X²',on:true};D.tipo='r=';D.vw.xmin=-9;D.vt.max=5;D.fact=[3,3];D.gmem={1:JSON.stringify({Y:D.Y,vw:D.vw,vt:D.vt}),3:JSON.stringify({Y:D.Y,vw:D.vw,vt:D.vt})};D.vwm={2:{vw:[1,2,3,4,5,6],vt:[1,2,3]}};D.pict={1:'0'.repeat(2048),6:'f'.repeat(2048)};D.tab={ini:0,fin:5,paso:1};D.dyna={a:1};D.recur={a:2};D.conics={a:3};D.nueva={z:1};D.cas={A:'X'};D.casAns='X';D.eqn=['X=1'];D.sol={cas:[]};D.vars={A:5};D.ans=7;D.disp='Fix3';D.ang='Deg';D.mixta=false;D.cfg.grid='On'})()`,
    );
  const main = async i => {
    await T('MENU');
    await ev("FX.texto('D')");
    await T('F4 F1' + ' DOWN'.repeat(i));
  };
  await T('MENU');
  await ev("FX.texto('D')");
  await T('UP');
  await foto('inicio');
  ok('entra', (await est()).modo === 'MEMORY', await est());
  // estado viejo sin claves nuevas
  await main(0);
  ok('main', (await est()).modo === 'MAIN MEMORIES');
  await foto('main inicial');
  const src = await ev('window.T.toString()+";0"'),
    recarga = async () => {
      await b.recargar();
      await ev('window.T=' + src);
    };
  const TT = [
    ['prog'],
    ['matrices'],
    ['stat'],
    ['listas'],
    ['Y', 'tipo'],
    ['vw', 'vt', 'fact'],
    ['gmem'],
    ['vwm'],
    ['pict'],
    ['tab'],
    ['dyna'],
    ['recur'],
    [],
    ['cas', 'casAns', 'eqn', 'sol'],
    [],
    [],
    [],
    ['vars', 'ans'],
    [],
    [],
    ['ang', 'disp', 'mixta', 'cfg'],
    ['conics', 'nueva'],
  ];
  const ini = await ev(`(()=>{const D=JSON.parse(JSON.stringify(FX.D()));return D})()`);
  ini.prog = {};
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (let i = 0; i < TT.length; i++) {
    await pone();
    await main(i);
    const a = await S();
    await T('F6');
    if (!TT[i].length) {
      ok('sin datos ' + i, (await est()).aviso === 'No Data');
      await T('EXIT');
      continue;
    }
    if ([0, 3, 4, 20, 21].includes(i)) await foto('confirma ' + i);
    for (const k of [
      'EXIT',
      'F1',
      'F6',
      'DEL',
      'AC',
      '5',
      'OPTN',
      'UP',
      'XTT',
      'QUIT',
      'SETUP',
      'GT',
      'VWIN',
      'MENU',
    ]) {
      await T(k);
      if (k === 'VWIN') {
        ok('VWIN no abre', (await lcd()) !== '');
        await T('EXIT');
      }
      ok('NO con ' + k, eq(a, await S()), i);
      await main(i);
      await T('F6');
    }
    await T('EXE');
    const d = await S();
    for (const k of new Set([...Object.keys(a), ...Object.keys(d)]))
      ok('borra ' + i + ' ' + k, TT[i].includes(k) ? eq(d[k], ini[k]) : eq(d[k], a[k]), [k, d[k]]);
    const g = JSON.parse(await ev("localStorage.getItem(FX.v+'-simulador')"));
    ok('guardado ' + i, eq(g, d));
    await T('F6');
    ok('queda en 0 ' + i, (await est()).aviso === 'No Data');
    await T('EXIT');
  }
  // SET UP desde la confirmación es No, y el EXE que cierra SET UP no borra
  await pone();
  await main(0);
  await T('F6');
  await T('SETUP EXE EXE EXE');
  ok('SETUP+EXE', Object.keys((await S()).prog).length === 3);
  await main(0);
  await T('F6 VWIN EXIT');
  ok('VWIN', Object.keys((await S()).prog).length === 3);
  // por número
  await main(3);
  await T('F1');
  await foto('List No.');
  await T('2 EXE');
  await foto('List 2?');
  await T('EXIT');
  ok('lista NO', (await S()).listas[2]);
  await T('F1 2 EXE EXE');
  ok('lista 2', eq((await S()).listas, { 1: [1, 2, 3] }));
  await T('F1 7 EXE');
  ok('sin datos', (await est()).aviso === 'No Data');
  await T('EXIT F1 2 5 EXE');
  ok('fuera', (await est()).aviso === 'Arg ERROR');
  await T('EXIT F1 1 DIV 0 EXE');
  ok('1/0', /ERROR/.test((await est()).aviso), await est());
  await T('EXIT');
  await main(6);
  await T('F1 3 EXE EXE');
  ok('gmem 3', eq(Object.keys((await S()).gmem), ['1']));
  await main(8);
  await T('F1 6 EXE EXE');
  ok('pict 6', eq(Object.keys((await S()).pict), ['1']));
  await main(7);
  await T('F1 2 EXE EXE');
  ok('vwm 2', eq((await S()).vwm, {}));
  // bytes: 3 programas = 24 c/u + texto
  await pone();
  await main(0);
  await foto('main con datos');
  await main(9);
  await foto('main medio');
  await main(21);
  await foto('main fin');
  // archivos
  await T('MENU');
  await ev("FX.texto('D')");
  await T('F1');
  await foto('Current Area');
  await T('F1 DOWN F1');
  await foto('SEL');
  await T('F5');
  ok('Complete', (await est()).aviso === 'Complete!');
  await foto('Complete');
  await T('EXIT');
  ok('guardó 2', eq(Object.keys((await alm()).prog), ['AAA', 'SAMPLE']));
  await ev("FX.D().prog.SAMPLE='nuevo'");
  await T('F5');
  await foto('Overwrite');
  await T('EXIT');
  ok('no pisa', (await alm()).prog.SAMPLE === '"HOLA"');
  await T('F5 EXE EXIT');
  ok('pisa', (await alm()).prog.SAMPLE === 'nuevo');
  await T('F1 DOWN F1 UP F2');
  await foto('Delete Program');
  await T('EXE');
  ok('del 1', eq(Object.keys((await S()).prog), ['AAA', 'TEST']));
  await T('F3');
  await foto('Delete all');
  await T('5');
  ok('del all no', Object.keys((await S()).prog).length === 2);
  await T('F3 EXE');
  ok('del all', eq((await S()).prog, {}));
  await foto('No Programs');
  await T('F1 F2 F3 F4 F5 EXE UP');
  await T('F6');
  await foto('Storage Area');
  await T('DOWN F5 EXIT');
  ok('load', eq((await S()).prog, { SAMPLE: 'nuevo' }));
  await T('F2 EXE');
  ok('del alm', eq(Object.keys((await alm()).prog), ['AAA']));
  await ev("Object.assign(FX.D().prog,{CURRENT:'1',CASA:'2',SAMPLE:'3',CERO:'4'})");
  await T('F6 F4');
  await foto('Keyword');
  await ev("FX.texto('C')");
  await T('EXE');
  await foto('busca C');
  await T('F1');
  await T('F1');
  await foto('CURRENT');
  await T('UP EXIT F2 EXE');
  ok('busca', !('CERO' in (await S()).prog), (await S()).prog);
  await T('F4');
  await ev("FX.texto('Z')");
  await T('EXE');
  ok('Not Found', (await est()).aviso === 'Not Found');
  await T('EXIT');
  // Memory ERROR al cargar
  await ev("FX.D().prog.GRANDE='1'.repeat(147000)");
  await T('F6 F5');
  ok('Memory ERROR', (await est()).aviso === 'Memory ERROR', await est());
  await T('EXIT');
  ok('no cargó', !('AAA' in (await S()).prog));
  await ev('delete FX.D().prog.GRANDE');
  // respaldo
  await pone();
  const a0 = await S();
  await T('EXIT F2');
  await foto('No Backup');
  await T('F2 F3 EXE');
  ok('sin back', eq(a0, await S()));
  await T('F1 EXIT');
  await foto('Backup');
  ok('back', (await alm()).back);
  await ev("FX.D().prog={B:'1'};FX.D().vars={Z:1};delete FX.D().dyna;FX.D().otra=1");
  await T('F1');
  await foto('Overwrite back');
  await T('EXIT');
  await T('F2');
  await foto('Load?');
  await T('EXIT');
  ok('load no', (await S()).vars.Z === 1);
  await T('F2 EXE EXIT');
  const a1 = await S();
  ok('restaura', Object.keys(a0).every(k => eq(a0[k], a1[k])) && !('otra' in a1));
  await T('EXIT F4 F2');
  await foto('Storage Mem');
  await T('F1');
  ok('Ver', (await est()).aviso === 'No Add-In');
  await T('EXIT DOWN F6');
  await foto('del back?');
  await T('EXIT');
  ok('sigue', (await alm()).back);
  await T('F6 EXE');
  ok('back borrado', !(await alm()).back && Object.keys((await alm()).prog).length === 1);
  await T('F6 EXE');
  ok('almacén vacío', eq((await alm()).prog, {}));
  await foto('Storage vacío');
  await T('F6 EXIT');
  ok('EXIT sube', (await est()).modo === 'MEMORY USAGE');
  await T('F1 QUIT');
  ok('QUIT', (await est()).modo === 'MEMORY');
  const completo = async () => {
    for (let i = 0; i < 300 && (await est()).aviso !== 'Complete!'; i++) await esp(100);
  };
  await T('F3');
  await esp(600);
  await foto('OPT');
  await completo();
  ok('opt', (await est()).aviso === 'Complete!' && (await est()).modo === 'MEMORY', await est());
  await T('EXIT F3 VWIN');
  await esp(300);
  await T('EXIT');
  await completo();
  ok('opt retoma', (await est()).aviso === 'Complete!', await est());
  await T('EXIT EXIT');
  ok('sale', (await est()).modo === 'MENU');
  // PRGM editando: lo borrado no reaparece
  await pone();
  await T('MENU 8 F2');
  await T('MENU');
  await ev("FX.texto('D')");
  await T('F4 F1 F6 EXE MENU MENU 1 MENU');
  ok('no resucita', eq((await S()).prog, {}), (await S()).prog);
  await T('8');
  ok('PRGM vacío', (await est()).modo === 'PROGRAM');
  // recarga: {} no repone los ejemplos
  await recarga();
  ok('recarga', eq((await S()).prog, {}), Object.keys((await S()).prog));
  // Solver de EQUA, y estado viejo sin casi ninguna clave
  await T('MENU 7 F3');
  await ev("FX.texto('X');FX.texto('=');FX.texto('2')");
  await T('EXE');
  await main(12);
  await T('F6 EXE F6');
  ok('Equation', (await est()).aviso === 'No Data');
  await T('EXIT');
  await ev(
    "localStorage.setItem(FX.v+'-simulador',JSON.stringify({vars:{A:1},prog:{P:'1'}}));Storage.prototype.setItem=()=>{};0",
  );
  await recarga();
  ok('viejo', eq((await S()).prog, { P: '1' }));
  await main(0);
  for (let i = 0; i < 22; i++) await T('F6 EXE EXIT F4 F1' + ' DOWN'.repeat(i + 1));
  const v = await S();
  ok('todo borrado', eq(v.prog, {}) && eq(v.vars, {}), v);
  ok('consola', !b.errs.length, b.errs);
  console.log('pruebas:', n, 'fallas:', fallas);
  await b.fin('mem');
})().catch(e => {
  console.log(e);
  process.exit(1);
});
