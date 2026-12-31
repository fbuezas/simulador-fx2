// RUN·MAT: menús, SET UP, avisos, ENG, variables de otros modos y bases (ejemplos del manual y pantallas de una calculadora real)
import { abrir } from './arnes';
(async () => {
  const b = await abrir(),
    { T, ev, est } = b;
  let n = 0,
    fallas = 0;
  const eq = (t, a, e) => {
    n++;
    if (JSON.stringify(a) !== JSON.stringify(e)) {
      fallas++;
      console.log('FALLA', t, '\n  dio', JSON.stringify(a), '\n  esp', JSON.stringify(e));
    }
  };
  const c = async s => {
      for (const x of s.match(/Neg |Not |▶\w+|[A-Z][a-z]+ ?[A-Z]?[a-z]*|./g))
        await ev('FX.texto(' + JSON.stringify(x) + ')');
      await T('EXE');
    },
    ans = () => ev('FX.D().ans'),
    av = async () => (await est()).aviso,
    menu = async () => ((await est()).menu || []).join(' '),
    pix = (x0, y0, w, h) =>
      ev(
        `Array.from({length:${h}},(_,j)=>FX.lcd.slice((${y0}+j)*128+${x0},(${y0}+j)*128+${x0}+${w}).join("")).join("/")`,
      );
  await ev("FX.D().ang='Deg'");
  await T('MENU 1');
  await T('OPTN F6 F6 F1');
  eq('ZOOM', await menu(), 'Factor Auto');
  await T('EXIT F3');
  eq('PICT', await menu(), 'Store Recall');
  await T('EXIT F6 F6 F5');
  eq('FMEM vuelve al principio', (await menu()) !== '', true);
  await T('EXIT EXIT');
  await T('VARS F2');
  eq('FACT', await menu(), 'Xfact Yfact');
  await T('EXIT F6 F3');
  eq('EQUA', await menu(), 'S-Rslt S-Coef P-Rslt P-Coef');
  await T('EXIT EXIT');
  await c('sin 30');
  eq('sin 30', +(await ans()).toFixed(12), 0.5);
  await T('OPTN');
  await c('1÷0');
  eq('error', await av(), 'Ma ERROR');
  await T('EXIT');
  await T('AC F6');
  eq('la barra sigue después de EXE', await pix(0, 56, 20, 1), '1'.repeat(20));
  await T('EXIT AC');
  // ENG: 9÷10 con Eng puesto pasa por 900m, 0.9, 0.0009k y vuelve
  await T('CTRL F3 UP F4 EXIT');
  eq('Norm2/E', await ev('FX.D().disp'), 'Norm2/E');
  await c('9÷10');
  const P = [await pix(60, 0, 68, 56)];
  await T('OPTN F6 F6 F6 F3');
  P.push(await pix(60, 0, 68, 56));
  await T('F3');
  P.push(await pix(60, 0, 68, 56));
  await T('F2');
  P.push(await pix(60, 0, 68, 56));
  await T('F2');
  P.push(await pix(60, 0, 68, 56));
  eq('ENG ida y vuelta', [P[3] === P[1], P[4] === P[0], new Set(P).size], [true, true, 3]);
  await T('EXIT AC CTRL F3 UP F4 EXIT');
  eq('sin Eng', await ev('FX.D().disp'), 'Norm2');
  await c('Xfct+Yfct');
  eq('factores', await ans(), 4);
  await c('3→F Start');
  eq('F Start', await ev('FX.D().tab.ini'), 3);
  await c('Factor 5,7');
  await T('EXIT EXIT');
  await T('MENU 1');
  eq('Factor', await ev('FX.D().fact'), [5, 7]);
  await c('Sim Result');
  eq('sin datos', await av(), 'No Data');
  await T('EXIT AC');
  await ev("FX.D().fmem=['X+1'];FX.D().vars.X=4");
  await c('2ƒ1');
  eq('fn', await ans(), 10);
  await T('MENU 7 F1 F1');
  for (const v of ['1', '1', '3', '1', 'NEG 1', '1']) await T(v + ' EXE');
  await T('F6');
  eq('EQUA', (await est()).modo, 'SOLUCION');
  await T('MENU 1');
  await c('Sim Result');
  eq('S-Rslt sin aviso', await av(), null);
  eq('S-Rslt', await ev('FX.D().eqres'), {
    'Sim Coef': [
      [1, 1, 3],
      [1, -1, 1],
    ],
    'Sim Result': [[2], [1]],
  });
  await T('MENU 1');
  await T('CTRL F3 DOWN F6 F1 EXIT');
  eq('Func Type', await ev('FX.D().tipo'), 'Y<');
  await ev("FX.D().tipo='Y='");
  // un número de lista que no existe es error de sintaxis (foto de una calculadora real)
  await c('List 30');
  eq('List 30', await av(), 'Syn ERROR');
  await T('EXIT AC');
  await c('{1,2}→List 21');
  eq('List 21', await av(), 'Syn ERROR');
  await T('EXIT AC');
  await c('{1,2}→List 20');
  eq('List 20', await ev('FX.D().listas[20]'), [1, 2]);
  // bases
  const base = async k => T('CTRL F3 F' + k + ' EXIT AC');
  await base(4);
  await c('10111+11010');
  eq('10111+11010', await ans(), 49);
  await c('Neg 110010');
  eq('Neg', await ans(), -50);
  await c('2');
  eq('cifra que no va', await av(), 'Syn ERROR');
  await T('EXIT AC');
  await base(2);
  await T('F1 4 1 2 3 MUL F1 2 XTT LOG LN EXE');
  eq('o123×hABC', await ans(), 83 * 0xabc);
  await c('7÷2');
  eq('entero', await ans(), 3);
  await c('2147483647+1');
  eq('se pasa', await av(), 'Ma ERROR');
  await T('EXIT AC');
  await base(3);
  await T('1 2 0 F2 3 XTT SIN EXE');
  eq('120 and AD', await ans(), 0x20);
  await T('F2 2 2 TAN TAN TAN COS SIN EXE');
  eq('Not 2FFFED', await ans(), ~0x2fffed);
  await c('30');
  await c('▶Dec');
  eq('pasar a decimal', await ans(), 48);
  await T('SIN EXE');
  eq('la tecla sin es la D', await ans(), 13);
  await ev('FX.D().vars.A=3117;0');
  await T('1 ALPHA XTT ADD 1 EXE');
  eq('1A+1 con la variable A', await ans(), 0xc2e);
  await T('1 XTT ADD 1 EXE');
  eq('1A+1 con la cifra A', await ans(), 0x1b);
  await c('2(3+1)');
  eq('2(3+1)', await ans(), 8);
  await base(5);
  await T('3 6 F2 4 F1 3 1 1 1 0 EXE');
  eq('36 or b1110', await ans(), 30);
  await base(1);
  await c('1.5');
  eq('vuelve a Comp', await ans(), 1.5);
  const mal = await ev(
    `(()=>{let z=7;const r=n=>(z=(z*1103515245+12345)%2147483648)/2147483648*n|0,K='F1 F2 F3 F4 F5 F6 F6 EXE EXIT UP DOWN 1 2 7 ADD MUL OPTN VARS XTT SIN AC DEL NEG'.split(' ');let m=0;for(let i=0;i<4000;i++){if(i%40===0){FX.tecla('EXIT');FX.tecla('EXIT');FX.tecla('MENU');FX.tecla('N1');if(i%200===0){FX.tecla('CTRL');FX.tecla('F3');FX.tecla('F'+(1+r(5)));FX.tecla('EXIT')}}const k=K[r(K.length)];FX.tecla(/^\\d$/.test(k)?'N'+k:k);if(FX.estado().aviso==='Error interno')m++}return m})()`,
  );
  eq('teclas al azar', mal, 0);
  eq('errores de consola', b.errs.slice(0, 3), []);
  console.log('pruebas:', n, 'fallas:', fallas);
  await b.c('Browser.close');
  process.exit(fallas ? 1 : 0);
})().catch(e => {
  console.log('FALLA', e);
  process.exit(1);
});
