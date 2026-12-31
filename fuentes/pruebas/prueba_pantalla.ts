// Al cerrar y volver a abrir sigue donde quedó, como la real: el modo y lo que había en la pantalla (estado de la pantalla, E en sesion.ts)
import { abrir } from './arnes';
(async () => {
  const b = await abrir(),
    { c, T, ev, esp, est, recargar: recarga } = b;
  let n = 0,
    fallas = 0;
  const eq = (t, a, e) => {
    n++;
    if (JSON.stringify(a) !== JSON.stringify(e)) {
      fallas++;
      console.log('FALLA', t, '\n  dio', JSON.stringify(a), '\n  esp', JSON.stringify(e));
    }
  };
  const lcd = () => ev('Array.from(FX.lcd).join("")');
  // La pantalla en las dos fases del cursor, que titila cada 500 ms (FX.texto no redibuja: lo hace el próximo titileo)
  const vista = async () => {
    await esp(550);
    const a = await lcd();
    await esp(550);
    return [a, await lcd()].sort();
  };
  // Recargar como al cerrar la aplicación: pagehide guarda, y la página arranca de cero
  const recargar = async () => {
    await ev("dispatchEvent(new Event('pagehide'))");
    await recarga();
  };
  const escribe = async s => {
    for (const x of s) await ev('FX.texto(' + JSON.stringify(x) + ')');
  };

  eq('arranca en el menú', (await est()).modo, 'MENU');
  // RUN·MAT con resultados de varias formas y algo a medio escribir
  await T('MENU 1');
  await escribe('2+3');
  await T('EXE');
  await escribe('1⌟3+1⌟6');
  await T('EXE');
  await escribe('{1,2,3}×2');
  await T('EXE');
  await escribe('7×');
  const antes = await vista();
  await recargar();
  eq('RUN·MAT sigue abierto', (await est()).modo, 'RUN·MAT');
  eq('RUN·MAT se ve igual', await vista(), antes);
  await escribe('8');
  await T('EXE');
  eq('lo que estaba a medio escribir sigue andando', await ev('FX.D().ans'), 56);
  await T('UP UP');
  const arriba = await vista();
  await recargar();
  eq('RUN·MAT con el historial corrido se ve igual', await vista(), arriba);

  // El menú, con otra aplicación elegida
  await T('MENU RIGHT RIGHT DOWN');
  const menu = await vista();
  await recargar();
  eq('MENU sigue abierto', (await est()).modo, 'MENU');
  eq('MENU con la misma elegida', await vista(), menu);

  // Un programa a medio editar, con el cursor en el medio
  await T('MENU');
  await ev("FX.texto('8')");
  await T('F3');
  await escribe('PRUEBA');
  await T('EXE');
  await escribe('1→A');
  await T('EXE');
  await escribe('A+1');
  await T('LEFT LEFT');
  const ed = await vista();
  await recargar();
  eq('PRGM sigue en el editor', (await est()).modo, 'PROGRAM');
  eq('el editor se ve igual', await vista(), ed);
  await escribe('2');
  await T('EXIT');
  eq('lo escrito después de abrir va al programa', await ev('FX.D().prog.PRUEBA'), '1→A\nA2+1');

  // Un programa que corría no se retoma: vuelve a donde se lo corrió
  await ev("FX.D().prog.LAZO='Lbl 1\\nGoto 1'");
  await T('MENU 1');
  await ev(`FX.texto('Prog "LAZO"')`);
  await T('EXE');
  await esp(200);
  eq('el programa corre', (await est()).modo, 'PROGRAM');
  await recargar();
  eq('después de un programa corrido desde RUN·MAT, abre en RUN·MAT', (await est()).modo, 'RUN·MAT');

  // Un estado guardado que no sirve no deja la calculadora trabada: arranca en el menú
  // (se pone antes de que corra la página, porque al recargar pagehide guarda el estado bueno encima)
  await c('Page.addScriptToEvaluateOnNewDocument', {
    source:
      "if(location.protocol==='file:'&&!sessionStorage.roto){sessionStorage.roto=1;for(const v of [2,3])localStorage.setItem('fx'+v+'-pantalla',JSON.stringify({modo:'RUN·MAT',m:{'RUN·MAT':{it:5,ed:{$ed:[7,0,false]}}}}))}",
  });
  await recarga();
  eq('con un estado roto arranca en el menú', (await est()).modo, 'MENU');
  await T('MENU 1');
  await escribe('1+1');
  await T('EXE');
  eq('y RUN·MAT anda', await ev('FX.D().ans'), 2);

  eq('sin errores en la página', b.errs, []);
  console.log('pruebas:', n, 'fallas:', fallas);
  process.exit(fallas ? 1 : 0);
})();
