// Ejemplos del manual (5-9) y casos de borde del modo RECUR
import * as A from './arnes';
(async () => {
  const b = await A.abrir(),
    { T, foto, est, ev } = b;
  let fallas = 0,
    n = 0;
  const eq = (q, a, e) => {
    n++;
    if (JSON.stringify(a) !== JSON.stringify(e)) {
      fallas++;
      console.log('FALLA', q, JSON.stringify(a), 'esperado', JSON.stringify(e));
    }
  };
  const col = async l => {
      await T('OPTN F1 ' + l + ' EXE');
      return ev(`FX.D().listas[${l}]`);
    },
    modo = async () => (await est()).modo,
    av = async () => (await est()).aviso,
    cerca = (q, a, e) =>
      eq(
        q,
        a && a.map(v => +v.toPrecision(9)),
        e.map(v => +v.toPrecision(9)),
      );
  const pix = () => ev('FX.lcd.join("")'),
    pt = (s, x, y) => +s[(y + 1) * 128 + x + 1];
  // Fibonacci
  await T('5');
  await foto('inicio');
  await T('F3');
  await foto('TYPE');
  await T('3 F4');
  await foto('n.an');
  await T('3 ADD F2');
  await foto('edita');
  await T('EXE F5');
  await foto('RANG');
  await T('F2 1 EXE 6 EXE 1 EXE 1 EXE');
  await foto('RANG a1 a2');
  await T('EXIT F6');
  await foto('Fibonacci');
  eq('modo tabla', await modo(), 'RECUR TABLE');
  await T('RIGHT');
  cerca('Fibonacci', await col(1), [1, 1, 2, 3, 5, 8]);
  await T('EXIT');
  eq('vuelve', await modo(), 'RECUR');
  // 2an+1, G-CON y trazo
  await T(
    'SHIFT OPTN 0 EXE 6 EXE 1 EXE DOWN NEG 1 5 EXE 6 5 EXE 5 EXE EXIT F3 2 2 F2 ADD 1 EXE F5 F2 1 EXE 6 EXE 1 EXE EXIT',
  );
  await foto('2an+1');
  await T('F6');
  await foto('tabla');
  await T('RIGHT');
  cerca('2an+1', await col(1), [1, 3, 7, 15, 31, 63]);
  await T('F5');
  await foto('G-CON');
  let s = await pix();
  eq('punto (6,63)', pt(s, 126, 2), 1);
  eq('punto (5,31)', pt(s, 105, 26), 1);
  await T('F1 RIGHT RIGHT');
  await foto('TRACE');
  await T('EXIT F2');
  await foto('ZOOM');
  await T('5');
  await foto('Auto');
  await T('EXIT');
  eq('vuelve a tabla', await modo(), 'RECUR TABLE');
  await T('EXIT SHIFT OPTN 0 EXE 6 EXE 1 EXE DOWN NEG 1 5 EXE 6 5 EXE 5 EXE EXIT');
  // Σ Display
  await T('CTRL F3');
  await foto('SET UP');
  await T('F1 EXIT F6');
  await foto('con sigma');
  await T('RIGHT RIGHT');
  cerca('suma', await col(2), [1, 4, 11, 26, 57, 120]);
  await T('F6');
  await foto('menu');
  await T('2');
  await foto('G-PLT suma');
  s = await pix();
  eq('(4,26)', pt(s, 84, 30), 1);
  eq('(3,11)', pt(s, 63, 42), 1);
  await T('F1 RIGHT RIGHT RIGHT');
  await foto('TRACE suma');
  await T('MENU 5 CTRL F3 F2 EXIT');
  // WEB
  await T(
    'SHIFT OPTN 0 EXE 1 EXE 1 EXE DOWN 0 EXE 1 EXE 1 EXE EXIT F3 2 NEG 3 F2 SQ ADD 3 F2 EXE 3 F3 ADD 0 DOT 2 EXE',
  );
  await foto('formulas');
  await T('F5 F1 0 EXE 6 EXE 0 DOT 0 1 EXE 0 DOT 1 1 EXE DOWN 0 DOT 0 1 EXE 0 DOT 1 1 EXE');
  await foto('RANG web');
  await T('EXIT F6');
  await foto('tabla web');
  await T('RIGHT');
  {
    let x = 0.01,
      y = 0.11;
    const X = [x],
      Y = [y];
    for (let i = 0; i < 6; i++) {
      X.push((x = -3 * x * x + 3 * x));
      Y.push((y = 3 * y + 0.2));
    }
    cerca('an', await col(1), X);
    await T('RIGHT');
    cerca('bn', await col(2), Y);
  }
  await T('F4');
  await foto('WEB');
  await T('F1');
  await foto('TRACE');
  await T('EXE');
  await foto('puntero');
  await T('EXE EXE EXE EXE');
  await foto('4 tramos');
  await T('EXE '.repeat(40));
  await foto('an converge');
  await T('DOWN EXE EXE EXE EXE EXE');
  await foto('bn');
  await T('EXE EXE');
  await foto('bn X=Y=5.57');
  {
    const im = await pix();
    await T('F4');
    await foto('Re-G');
    eq('Re-G limpia', im === (await pix()), false);
  }
  await T('F3');
  await foto('SKTCH');
  await T('EXIT F6');
  await foto('pag 2');
  await T('F6 F5');
  eq('TABL', await modo(), 'RECUR TABLE');
  await T('SHIFT EXIT');
  eq('QUIT', await modo(), 'RECUR');
  // Término general, referencias cruzadas, cₙ
  await T('F3 1 XTT SQ EXE F4 2 ADD F1 EXE 2 F4 3 EXE F5 NEG 2 EXE 3 EXE');
  await foto('RANG an');
  await T('EXIT F6');
  await foto('general');
  await T('LEFT');
  cerca('cn=2(n²+n)', await col(1), [4, 0, 0, 4, 12, 24]);
  await T('EXIT');
  // a0 con Start 2; en aₙ₊₁ = aₙ+n, n es el índice anterior
  await T('F3 2 DEL DOWN DEL UP F4 2 ADD F1 EXE F5 F1 2 EXE 5 EXE 1 0 EXE');
  await foto('a0, Start 2');
  await T('EXIT F6 RIGHT');
  cerca('an+n', await col(1), [11, 13, 16, 20]);
  // Errores
  await T('EXIT F5 F2 0 EXE EXIT F6');
  eq('Start<1 con a1', await av(), 'Rng ERROR');
  await T('EXIT F5 3 EXE 1 EXE EXIT');
  eq('End<Start', await av(), 'Rng ERROR');
  await T('EXIT F5 1 DOT 5 EXE EXIT');
  eq('no entero', await av(), 'Rng ERROR');
  await T('EXIT F5 F1 0 EXE 5 EXE EXIT');
  await T('2 ADD EXE');
  eq('sintaxis', await av(), 'Syn ERROR');
  await T('EXIT EXIT UP F1 F6');
  eq('nada elegido', await av(), 'No Function');
  await T('EXIT F1');
  await T('F3 1 F4 3 EXE F4 2 EXE F6');
  eq('circular', await av(), 'Ma ERROR');
  await T('EXIT DEL UP UP 1 DIV F1 EXE DEL F5 0 EXE 2 EXE EXIT F6 RIGHT');
  await foto('1/n con ERROR');
  eq('1/0 en tabla', await modo(), 'RECUR TABLE');
  await T('F5 F1');
  await foto('traza sin n=0');
  await T('MENU 5 F3 1 F4 3 EXE F6');
  eq('falta bn', await av(), 'Var ERROR');
  await T('EXIT F3 2 2 F2 ADD F1 EXE F6 F4');
  eq('WEB con n', await av(), 'Arg ERROR');
  await T('EXIT EXIT UP');
  await T('F2');
  await foto('DEL');
  await T('1');
  eq('borrada', await ev('FX.D().recur.F[1][0].s'), '');
  // Estado viejo y vacío
  await ev('delete FX.D().recur;0');
  await T('MENU 5');
  await foto('estado viejo');
  await T('F6');
  eq('vacío', await av(), 'No Function');
  await T('EXIT F5 EXIT');
  // Teclas al azar
  let g = +(process.env.SEM || 7);
  const az = m => (g = (g * 1103515245 + 12345) % 2147483648) % m,
    TT =
      'F1 F2 F3 F4 F5 F6 F1 F2 F3 F4 F5 F6 UP DOWN LEFT RIGHT EXE EXE EXE EXIT AC DEL SHIFT CTRL OPTN VARS 0 1 2 3 5 DOT ADD SUB MUL DIV SQ POW XTT LPAR RPAR SIN LN NEG FRAC'.split(
        ' ',
      );
  let malo = 0;
  const R = await ev(
    `(()=>{let g=${g};const az=m=>(g=(g*1103515245+12345)%2147483648)>>>8,L=${JSON.stringify(TT)};let int=0,fuera=0,vis={};for(let i=0;i<3500;i++){const k=L[az()%L.length];if(FX.estado().modo==='MENU'||i%400===399){T('MENU 5');if(i%800===799){T('EXIT F3 2 AC F2 DIV 2 ADD 1 EXE F6')}fuera++}T(k);const e=FX.estado();vis[e.modo]=(vis[e.modo]||0)+1;if(e.aviso==='Error interno')int++}return{int,vis}})()`,
  );
  console.log(JSON.stringify(R.vis));
  eq('Error interno al azar', R.int, 0);
  eq('errores de consola', b.errs, []);
  console.log('pruebas:', n, 'fallas:', fallas);
  await b.fin('recur');
})().catch(e => {
  console.log(e);
  process.exit(1);
});
