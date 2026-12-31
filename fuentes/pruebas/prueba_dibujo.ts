// El botón HD cambia de pantalla sin moverse de donde está, y se ve igual que si se hubiera llegado con esa pantalla.
import { abrir } from './arnes';

const DATOS = `Object.assign(FX.D(),{Y:Array.from({length:20},(_,i)=>i===0?{s:'X²-2',on:true}:i===1?{s:'2÷X',on:true}:{s:'',on:true}),
  listas:{1:[1,2,3,4,5],2:[2,4,5,4,7]},vars:{A:2,B:3}});0`;
const rutas: [string, string][] = [
  ['menú', 'MENU RIGHT DOWN'],
  ['run', "MENU 1 '2 ADD '3 EXE '7"],
  ['cas', "MENU 9 'X FRAC '3 ADD √ '2 EXE"],
  ['funciones', 'MENU 3 DOWN'],
  ['gráfico', 'MENU 3 F5'],
  ['gráfico con trace', 'MENU 3 F5 F1 RIGHT'],
  ['set up sobre el gráfico', 'MENU 3 F5 CTRL F3 DOWN'],
  ['tabla', 'MENU 3 F6 F5 DOWN'],
  ['gráfico estadístico', 'MENU 2 F1 EXE'],
  ['menú abierto', 'MENU 2 F1'],
  ['cónicas, gráfico', "MENU 6 EXE '1 EXE '2 EXE '3 EXE F6"],
  ['programa', 'MENU 8 F2'],
];
(async () => {
  const b = await abrir(),
    { T, ev, est } = b;
  let n = 0,
    fallas = 0;
  const ok = (t: string, bien: boolean, x: any = '') => {
    n++;
    if (bien) return;
    fallas++;
    console.log('FALLA', t, x);
  };
  const pon = async (v: number) => {
    if ((await ev('FX.v')) !== 'fx' + v) await ev("document.querySelector('.fx-hd').click()");
  };
  const puntos = () => ev("FX.tecla('NADA');Array.from(FX.lcd).join('')");
  const fina = () => ev("FX.tecla('NADA');Array.from(FX.lcd.hi).join('')");
  const de0 = async (v: number, r: string) => {
    await ev('localStorage.clear()');
    const { identifier } = await b.c('Page.addScriptToEvaluateOnNewDocument', {
      source: "if(location.protocol==='file:')localStorage.clear()",
    });
    await b.recargar();
    await b.c('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    await ev(DATOS);
    await pon(v);
    await T(r);
  };
  const lienzo = () => ev("(()=>{const c=document.getElementById('lcd');return c.width+'×'+c.height})()");
  for (const [nombre, r] of rutas) {
    await de0(3, r);
    const moderna = await fina(),
      modo = (await est()).modo;
    await de0(2, r);
    const clasica = await puntos();
    ok(nombre + ': la clásica no arma la parte fina', await ev('FX.lcd.fina===null'));
    await pon(3);
    ok(nombre + ': sigue en el mismo modo', (await est()).modo === modo, (await est()).modo);
    // La moderna tiene su propio menú, y etiquetas de F1 a F6 con otros puntos (abajo, desde la fila 56)
    const arriba = (p: string) => p.slice(0, 56 * 128);
    if (modo !== 'MENU') ok(nombre + ': los puntos no cambian', arriba(await puntos()) === arriba(clasica));
    const f = await fina();
    ok(
      nombre + ': la moderna se ve como si se hubiera llegado con ella',
      f === moderna,
      'puntos distintos: ' + [...f].filter((c, i) => c !== moderna[i]).length,
    );
    await pon(2);
    ok(
      nombre + ': vuelve a la clásica',
      (await puntos()) === clasica && (await lienzo()) === '640×320',
      await lienzo(),
    );
  }
  // Lo dibujado a mano sobre un gráfico no se pierde
  await de0(2, "MENU 3 F5 F3 F2 F2 '1 EXE");
  const dibujado = await puntos();
  await pon(3);
  ok('con un dibujo encima, los puntos siguen', (await puntos()).slice(0, 56 * 128) === dibujado.slice(0, 56 * 128));
  // Queda elegida al volver a abrir
  await b.recargar();
  ok('se acuerda de la moderna', (await ev('FX.v')) === 'fx3');
  await pon(2);
  await b.recargar();
  ok('se acuerda de la clásica', (await ev('FX.v')) === 'fx2');
  const apretado = () => ev("document.querySelector('.fx-hd').getAttribute('aria-pressed')");
  ok('en la clásica el botón está suelto', (await apretado()) === 'false');
  await pon(3);
  ok('en HD queda apretado', (await apretado()) === 'true');
  ok('errores de consola', !b.errs.length, b.errs.slice(0, 3));
  console.log('pruebas:', n, 'fallas:', fallas);
  await b.fin('dibujo');
  process.exit(fallas ? 1 : 0);
})();
