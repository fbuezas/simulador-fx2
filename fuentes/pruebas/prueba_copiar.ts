// COPY de CAS y ALGEBRA al modo gráfico. Uso: FXV=<carpeta para capturas> bun prueba_copiar.ts
import * as A from './arnes';
(async () => {
  const b = await A.abrir(),
    { T, foto, est, ev } = b;
  let f = 0,
    n = 0;
  const eq = (q, a, e) => {
    n++;
    if (JSON.stringify(a) !== JSON.stringify(e)) {
      f++;
      console.log('FALLA', q, JSON.stringify(a), 'esperado', JSON.stringify(e));
    }
  };
  const Y = () => ev("FX.D().Y.filter(y=>y.s).map(y=>(y.ty||'Y=')+y.s)"),
    borra = () => ev("FX.D().Y.forEach((y,i,L)=>L[i]={s:'',on:true})"),
    calc = async s => {
      await T('MENU 9 AC');
      await ev(`FX.texto(${JSON.stringify(s)})`);
      await T('EXE');
    },
    pg = async () => {
      await T('F6');
    };
  await calc('X²-3');
  await pg();
  await foto('leyenda');
  await T('F5');
  eq('expresión', await Y(), ['Y=X^2-3']);
  eq('modo', (await est()).modo, 'GRPH·TBL');
  await foto('lista');
  await T('F5');
  eq('dibuja', (await est()).modo, 'GRAFICO');
  await foto('gráfico');
  await T('EXIT EXIT');
  eq('vuelve', (await est()).modo, 'CAS');
  await T('F5');
  eq('no repite', await Y(), ['Y=X^2-3']);
  for (const [s, e] of [
    ['solve(X²-4=0,X)', ['X=-2', 'X=2']],
    ['diff(sin(X),X)', ['Y=cos(X)']],
    ['Y=2X+1', ['Y=2×X+1']],
    ['2X+Y=4', ['Y=-2×X+4']],
    ['X²+Y²=9', null],
    ['Y>X+1', ['Y>X+1']],
    ['X²=X+2', ['Y=X^2', 'Y=X+2']],
    ['{X,X²}', ['Y=X', 'Y=X^2']],
    ['X>3', ['X=3']],
    ['taylor(sin(X),X,3)', ['Y=-X^3÷6+X']],
  ]) {
    await borra();
    await calc(s);
    await T('F5');
    if ((await est()).modo === 'CAS') await T('F6 F5');
    const r = await Y();
    if (e) eq(s, r, e);
    else {
      n++;
      console.log(s, JSON.stringify(r));
      if (r.length !== 2) f++;
    }
    const m = (await est()).modo;
    eq(s + ' modo', m, 'GRPH·TBL');
    await T('F5');
    const z = await est();
    eq(s + ' dibuja', [z.modo, z.aviso], ['GRAFICO', null]);
    await foto(s);
  }
  for (const s of ['[[1,2][3,4]]', 'A=3', 'solve(X²+1=0,X)']) {
    await borra();
    await ev("FX.D().cfg.resp='Cplx'");
    await calc(s);
    await T('F5');
    if ((await est()).modo !== 'CAS') await T('EXIT F6 F5');
    const z = await est();
    console.log(s, z.modo, z.aviso);
    eq(s, [await Y(), z.modo, z.aviso], [[], 'CAS', 'No graficable']);
    await T('AC');
  }
  await ev("FX.D().Y.forEach((y,i,L)=>L[i]={s:'X+'+i,on:false})");
  await calc('X^5');
  await T('F5');
  console.log('lleno', (await est()).aviso);
  // Asignar a una función de gráficos, como en la calculadora real: …→Y1
  await borra();
  await T('MENU 9 AC');
  await ev("FX.texto('taylor(sin(X),X,3)→')");
  await T('VARS F1 2 EXIT EXE');
  eq('→Y₂', await ev('FX.D().Y[1]'), { s: '-X^3÷6+X', ty: 'Y=', on: true });
  await calc('X²-1→Y1');
  eq('→Y1', await ev('FX.D().Y[0].s'), 'X^2-1');
  await T('MENU 3 F5');
  eq('dibuja lo asignado', (await est()).modo, 'GRAFICO');
  await foto('asignado');
  await T('EXIT');
  await borra();
  for (const [k, s, i, y] of [
    ['F1', 'X²', 1, { s: 'X^2', ty: 'Y=', on: true }],
    ['F2', 'θ', 2, { s: 'θ', ty: 'r=', on: true }],
    ['F3', 'T', 3, { s: 'T', s2: '', ty: 'P', on: true }],
    ['F4', 'T²', 3, { s: 'T', s2: 'T^2', ty: 'P', on: true }],
    ['F5', '3', 4, { s: '3', ty: 'X=', on: true }],
  ]) {
    await T('MENU 9 AC');
    await ev(`FX.texto('${s}→')`);
    await T('VARS ' + k + ' ' + i);
    await foto('VARS ' + k);
    await T('EXE EXIT');
    eq('VARS ' + k, await ev(`FX.D().Y[${i - 1}]`), y);
  }
  await T('MENU 9 AC F6 F2 1 VARS F1 1 EXIT COMMA XTT RPAR EXE');
  eq('diff(Y1)', await ev('FX.D().casAns'), '2×X');
  await foto('diff Y1');
  await T('AC SIN');
  await foto('sin');
  await T('XTT ADD 1 EXE');
  eq('sin sin paréntesis', await ev('FX.D().casAns'), 'sin(X)+1');
  await T('F6');
  await T('MENU 9 AC OPTN');
  await foto('OPTN');
  await T('F6');
  await foto('FMEM');
  await T('EXIT COS XTT F6 1');
  await foto('Store');
  await T('1 EXE');
  eq('Store', await ev('FX.D().fmem'), ['cos X']);
  await T('AC EXIT MENU 9 AC');
  await ev("FX.texto('diff(')");
  await T('OPTN F6 3 1 COMMA XTT RPAR');
  await foto('fn');
  await T('EXE');
  eq('diff(f1)', await ev('FX.D().casAns'), '-sin(X)');
  await T('AC OPTN F6 2 1 EXE');
  await foto('Recall');
  await T('OPTN F6 4');
  await foto('SEE');
  await T('EXIT EXIT EXIT MENU 9 AC');
  await T('CTRL F3 F1');
  await foto('SET UP Deg');
  await T('EXIT');
  for (const [s, r] of [
    ['sin 30', '1÷2'],
    ['asin (1÷2)', '30'],
    ['tan 45', '1'],
    ['diff(sin (X),X)', 'π×cos(X)÷180'],
    ['acos (X)', 'acos(X)'],
    ['sin (2X)', 'sin(2×X)'],
    ['∫(sin (X),X,0,180)', '360÷π'],
    ['asin (X)', 'asin(X)'],
    ['cos (A)→B', 'cos(A)'],
    ['B', 'cos(A)'],
    ['solve(sin (X)=1÷2,X)', null],
  ]) {
    await T('AC');
    await ev('FX.texto(' + JSON.stringify(s) + ')');
    await T('EXE');
    const a = await ev('FX.D().casAns');
    if (r === null) console.log(s, a);
    else eq('Deg ' + s, a, r);
    await foto('Deg ' + s);
  }
  // En la calculadora real: π²(tan²+1)/16200 - π²(tan²+1)²/(32400tan²)
  await T('AC');
  await ev("FX.texto('diff(ln tan X,X,2)')");
  await T('EXE');
  eq(
    'diff(ln tan X,X,2) en Deg',
    await ev('FX.D().casAns'),
    'π^2×(tan(X)^2+1)÷16200-π^2×(tan(X)^2+1)^2÷(32400×tan(X)^2)',
  );
  await foto('Deg diff ln tan');
  await T('AC');
  await ev("FX.texto('sin 20')");
  await T('EXE FD');
  await foto('Deg approx');
  await T('CTRL F3');
  await foto('SET UP Deg2');
  await T('EXIT');
  await T('CTRL F3 F2 EXIT');
  eq('Rad', await ev('FX.D().ang'), 'Rad');
  await T('AC');
  await ev("FX.texto('clearVarAll')");
  await T('EXE');
  await borra();
  for (const s of ['X→Y0', 'X→Y99', '[1,2]→Y3']) {
    await calc(s);
    const z = await est();
    eq(s, [!!z.aviso, await ev('FX.D().Y[2].s')], [true, '']);
    await T('EXIT');
  }
  await calc('cos(1)(X+sin(2))');
  await foto('punto');
  await T('F2 UP');
  await T('EXIT F3');
  await foto('menú');
  await T('EXIT F6');
  await foto('segunda fila');
  eq('errores', b.errs, []);
  console.log('pruebas:', n, 'fallas:', f);
  await b.fin('copiar');
  process.exit(f ? 1 : 0);
})().catch(e => {
  console.log(e);
  process.exit(1);
});
