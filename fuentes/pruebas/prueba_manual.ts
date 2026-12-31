// Lo que muestra el manual de la calculadora estándar (1999)

import { abrir } from './arnes';
(async () => {
  const a = await abrir(),
    T = a.T,
    x = s => a.ev(`FX.texto(${JSON.stringify(s)})`),
    est = a.est;
  let n = 0,
    mal = 0;
  const eq = (t, v, w) => {
      n++;
      v = JSON.stringify(v);
      w = JSON.stringify(w);
      if (v !== w) {
        mal++;
        console.log('falla', t, v, '≠', w);
      }
    },
    ans = () => a.D('ans'),
    menu = async () => ((await est()).menu || []).toString();
  const calc = async s => {
    await T('AC');
    await x(s);
    await T('EXE');
    const e = await est();
    if (e.aviso) await T('EXIT');
    return e.aviso || ans();
  };
  await T('MENU 1');
  await T('"5 OPTN F5 6 6 EXE');
  eq('5k', await ans(), 5000);
  await T('EXIT AC');
  eq('prefijos', await calc('2ｋ+500'), 2500);
  eq('potencia', await calc('5ｋ²'), 25e6);
  eq('mili', await calc('3ｍ'), 0.003);
  await calc('1.3→A');
  await calc('0.5→B');
  await T('MENU 9');
  const cas = async s => {
    await T('AC');
    await x(s);
    await T('EXE');
    const e = await est();
    if (e.aviso) {
      await T('EXIT');
      return e.aviso;
    }
    return a.D('casAns');
  };
  eq('approx √2', (await cas('approx (√2)')).slice(0, 11), '1.414213562');
  eq('approx con variables', await cas('approx 5A+3'), '9.5');
  eq('approx AB', await cas('approx AB'), '0.65');
  eq('sin approx', await cas('5A+3'), '5×A+3');
  eq('approx al final', !!/ERROR/.test(await cas('1+approx (√2)')), true);
  eq('approx con paréntesis', (await cas('approx(√2)')).slice(0, 11), '1.414213562');
  await T('MENU 1 AC CTRL F4 F3');
  eq('catálogo C~', /CLR/.test(JSON.stringify(await est())), true);
  await T('EXIT EXIT AC CTRL F4 F6 F6 F5');
  eq('catálogo P', /Prog/.test(JSON.stringify(await est())), true);
  await T('EXIT EXIT AC');
  await T('MENU 7 F2 F2');
  for (const v of ['1', '3', '3', '1']) await T(v + ' EXE');
  await T('F6');
  eq(
    'raíz triple',
    [(await est()).modo, await a.ev('FX.D().eqres["Ply Result"]')],
    ['SOLUCION', [[-1]]].map((q, i) => (i ? JSON.parse(JSON.stringify(q)) : q)),
  );
  await T('F1 F2 EXE');
  eq('DEL·A', await a.ev('FX.D().eqcoef.Ply3'), [['0', '0', '0', '0']]);
  await T('F1 9');
  await T('EXIT');
  eq('EXIT anula', await a.ev('FX.D().eqcoef.Ply3[0][0]'), '0');
  await T('F6');
  eq('a=0', !!(await est()).aviso, true);
  await T('EXIT');
  await T('MENU 7 F3');
  await x('H=VT-(1/2)GT²');
  await T('EXE');
  for (const v of ['1 4', '0', '2', '9 DOT 8']) await T(v + ' EXE');
  await T('UP UP UP F6');
  eq('Solver', Math.round((await a.D('vars.V')) * 1e9) / 1e9, 16.8);
  await T('F1');
  await T('MENU 8 F3');
  await x('AREA');
  await T('F5');
  await x('CASIO');
  await T('EXE');
  await x('CASIO');
  await T('EXE');
  eq('clave', [await a.D('clave'), await a.D('prog.AREA')], [{ AREA: 'CASIO' }, '']);
  await x('A²');
  await T('EXIT');
  await T('EXIT MENU 8 F6 F1');
  await x('AR');
  await T('EXE F6 F2');
  await x('NO');
  await T('EXE');
  eq('clave mala', (await est()).aviso, 'Mismatch');
  await T('EXIT F2');
  await x('CASIO');
  await T('EXE EXIT');
  await T('F4 EXIT');
  eq('no borra', await a.D('prog.AREA'), 'A²');
  await T('F4 EXE');
  eq('borra', await a.ev('[FX.D().prog.AREA===undefined,Object.keys(FX.D().clave).length]'), [true, 0]);
  eq('consola', a.errs, []);
  console.log('pruebas:', n, 'fallas:', mal);
  await a.c('Browser.close');
  process.exit(0);
})().catch(e => {
  console.log('falla', e);
  process.exit(1);
});
