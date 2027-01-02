// Cada pantalla se abre donde quedó: se ve igual después de cerrar y abrir, y las teclas que siguen hacen lo mismo que sin cerrar.
// Para sumar un caso: nombre, teclas para llegar, modo en el que tiene que quedar y teclas para seguir. Filtrar: FILTRO=stat
import { abrir } from './arnes';

// El TUTOR elige ejercicios al azar: con la semilla fija salen siempre los mismos
const AZAR = '{let r=7;Math.random=()=>(r=r*16807%2147483647)/2147483647}0';
const DATOS = `Object.assign(FX.D(),{Y:Array.from({length:20},(_,i)=>i===0?{s:'X²-2',on:true}:i===1?{s:'A×X²',on:true}:{s:'',on:true}),
  listas:{1:[1,2,3,4,5],2:[2,4,5,4,7]},vars:{A:2,B:3}});FX.D().prog={UNO:'1→A\\nA+1',DOS:'"HOLA"'};0`;
const casos: [string, string, string, string][] = [
  ['menú', 'MENU RIGHT DOWN', 'MENU', 'RIGHT EXE'],
  ['run', "MENU 1 '2 ADD '3 EXE '1 FRAC '3 EXE '7 MUL", 'RUN·MAT', "'8 EXE"],
  ['matrices', 'MENU 1 F1 DOWN DOWN', 'MATRIZ', 'DOWN EXIT'],
  ['cas', "MENU 9 'expand( 'X ADD '1 ) ^ '3 ) EXE", 'CAS', 'UP EXE'],
  ['cas con raíz', "MENU 9 √ '2 ADD '1 FRAC '3 EXE 'X", 'CAS', 'ADD EXE'],
  ['algebra', "MENU 'A 'X ² = '4 EXE", 'ALGEBRA', 'UP EXE'],
  ['tutor', "MENU 'B", 'TUTOR', 'EXE'],
  ['tutor, ecuación', "MENU 'B EXE", 'TUTOR', 'EXE F6'],
  ['tutor, pasos', "MENU 'B EXE EXE F5", 'TUTOR', 'EXE EXE'],
  ['funciones', "MENU 3 DOWN DOWN 'X", 'GRPH·TBL', 'EXE DOWN'],
  ['gráfico', 'MENU 3 F5', 'GRAFICO', 'F1 RIGHT'],
  ['gráfico con trace', 'MENU 3 F5 F1 RIGHT RIGHT', 'GRAFICO', 'RIGHT DOWN'],
  ['gráfico con un punto', "MENU 3 F5 F1 '1 EXE", 'GRAFICO', 'RIGHT'],
  ['tabla', 'MENU 3 F6 F5 DOWN RIGHT', 'TABLA', 'DOWN F6 F2'],
  ['gráfico de la tabla', 'MENU 3 F6 F5 F4', 'GRAFICO', 'EXIT'],
  ['listas', "MENU 2 RIGHT DOWN DOWN '9", 'STAT', 'EXE'],
  ['gráfico estadístico', 'MENU 2 F1 EXE', 'STAT GRAPH', 'F1 RIGHT'],
  ['dinámico', 'MENU 4 DOWN', 'DYNA', 'UP F4'],
  ['dinámico, variables', 'MENU 4 F1 DOWN F4', 'DYNA VAR', 'F2 DOWN'],
  ['dinámico, rango', 'MENU 4 F1 DOWN F4 F2 DOWN', 'DYNA RANG', 'DOWN EXIT'],
  ['dinámico, velocidad', 'MENU 4 F1 DOWN F4 F3', 'DYNA SPEED', 'EXIT'],
  ['recurrencias', "MENU 5 F3 F1 'n ADD '1 EXE", 'RECUR', 'DOWN'],
  ['recurrencias, tabla', "MENU 5 F3 F1 'n ADD '1 EXE F6 DOWN", 'RECUR TABLE', 'DOWN'],
  ['recurrencias, gráfico', "MENU 5 F3 F1 'n ADD '1 EXE F6 F5", 'RECUR GRAPH', 'F1 RIGHT'],
  ['recurrencias, trace', "MENU 5 F3 F1 'n ADD '1 EXE F6 F5 F1 RIGHT", 'RECUR GRAPH', 'RIGHT'],
  ['gráfico estadístico, trace', 'MENU 2 F1 EXE F1 RIGHT', 'STAT GRAPH', 'RIGHT'],
  ['cónicas', 'MENU 6 DOWN DOWN', 'CONICS', 'DOWN'],
  ['cónicas, gráfico', "MENU 6 EXE '1 EXE '2 EXE '3 EXE F6", 'CONICA', 'F1 RIGHT'],
  ['ecuaciones', 'MENU 7', 'EQUATION', 'F1'],
  ['programas', 'MENU 8 DOWN', 'PROGRAM', 'UP'],
  ['programa abierto', 'MENU 8 F2 DOWN', 'PROGRAM', "'5 EXE"],
  ['link', "MENU 'C", 'LINK', 'F1'],
  ['link, transmitir', "MENU 'C F1 F1 DOWN F1", 'TRANSMIT', 'UP F1'],
  ['memoria', "MENU 'D", 'MEMORY', 'F1'],
  ['memoria, programas', "MENU 'D F1 DOWN F1", 'MEM PROG', 'UP F1'],
  ['memoria, respaldo', "MENU 'D F2", 'BACKUP', 'EXIT'],
  ['memoria, uso', "MENU 'D F4", 'MEMORY USAGE', 'F1'],
  ['memoria, uso, principal', "MENU 'D F4 F1 DOWN", 'MAIN MEMORIES', 'DOWN EXIT'],
  ['sistema', "MENU 'E", 'SYSTEM', 'F2'],
  ['set up', 'MENU 3 CTRL F3 DOWN DOWN', 'SET UP', 'F2 EXIT'],
  ['ecuaciones diferenciales', "MENU 'F", 'DIFF EQ', 'F2'],
  ['ecuaciones diferenciales, datos', "MENU 'F F1 1", 'DIFF EQ EQUATION', 'DOWN'],
];
// todas.ts reparte los casos entre varios procesos: PARTE=0/3
const [parte, partes] = (process.env.PARTE ?? '0/1').split('/').map(Number);
(async () => {
  const b = await abrir(),
    { T, ev, esp, est } = b;
  let n = 0,
    fallas = 0;
  const eq = (t: string, a: any, e: any) => {
    n++;
    if (JSON.stringify(a) === JSON.stringify(e)) return true;
    fallas++;
    console.log('FALLA', t, '\n  dio', JSON.stringify(a)?.slice(0, 200), '\n  esp', JSON.stringify(e)?.slice(0, 200));
    return false;
  };
  // Una tecla que no hace nada deja el cursor prendido y redibuja
  const lcd = async (): Promise<string> => {
    await esp(120);
    return ev(
      "FX.tecla('NADA');Array.from(FX.lcd).map((v,i)=>v+(FX.v==='fx3'?'.'+FX.lcd.hi.slice(i*64,i*64+64).join(''):'')).join('')",
    );
  };
  const tinta = (s: string) => (s.includes('.') ? s.length : s.replace(/0/g, '').length);
  for (const [nombre, llega, modo, sigue] of casos.filter(
    (c, i) => c[0].includes(process.env.FILTRO ?? '') && i % partes === parte,
  )) {
    const v: string[][] = [];
    for (const cierra of [false, true]) {
      await b.recargar({});
      await ev(AZAR);
      await ev(DATOS);
      await T(llega);
      const antes = await lcd();
      if (cierra) {
        eq(nombre + ': llega', (await est()).modo.replace('TUTOR MANU', 'TUTOR'), modo);
        await b.recargar();
        eq(nombre + ': sigue en el mismo modo', (await est()).modo, modo);
        const despues = await lcd();
        if (antes !== despues)
          eq(nombre + ': se ve igual', [tinta(despues), await est()], [tinta(antes), await ev('localStorage.length')]);
        n++;
      }
      await ev(AZAR);
      await T(sigue);
      v.push([(await est()).modo, await lcd()]);
    }
    if (v[0][1] !== v[1][1] || v[0][0] !== v[1][0])
      eq(nombre + ': sigue igual', [v[1][0], tinta(v[1][1])], [v[0][0], tinta(v[0][1]), 'distinta']);
    n++;
  }
  // Recién abierta o recién prendida, ▲ trae los cálculos anteriores sin tocar AC
  if (parte === 0) {
    const arriba = async () => {
      await T('UP');
      const a = await ev('FX.interno.modo.ed.s');
      await T('UP');
      return [a, await ev('FX.interno.modo.ed.s')];
    };
    const cuentas = "MENU 1 '2 ADD '3 EXE '7 MUL '8 EXE";
    await b.recargar({});
    await T(cuentas);
    await b.recargar();
    eq('run, ▲ al abrir', await arriba(), ['7×8', '2+3']);
    await b.recargar({});
    await T(cuentas + ' MENU');
    await b.recargar();
    await T('1');
    eq('run, ▲ al abrir en el menú', await arriba(), ['7×8', '2+3']);
    await b.recargar({});
    await T(cuentas);
    await ev("FX.tecla('SHIFT');FX.tecla('AC')");
    await T('AC');
    eq('run, ▲ al prender', await arriba(), ['7×8', '2+3']);
    // Una cuenta a medio escribir no se pierde: ni al reabrir, ni al apagar y prender, ni al ir con ▲ a las anteriores y volver con ▼
    const escrito = () => ev('FX.interno.modo.ed.s');
    await b.recargar({});
    await T(cuentas + " AC '4 ADD");
    await b.recargar();
    eq('run, cuenta parcial al abrir', await escrito(), '4+');
    await T('SHIFT AC');
    await T('AC');
    eq('run, cuenta parcial al prender', await escrito(), '4+');
    await T('DOWN');
    eq('run, ▼ sin nada más abajo', await escrito(), '4+');
    eq('run, ▲ con una cuenta parcial', await arriba(), ['7×8', '2+3']);
    await b.recargar();
    await T('DOWN DOWN');
    eq('run, ▼ devuelve la cuenta parcial', await escrito(), '4+');
    await T("'5 EXE");
    eq('run, la cuenta parcial se termina', await ev('FX.D().ans'), 9);
    for (const [nombre, entra] of [
      ['cas', 'MENU 9'],
      ['algebra', "MENU 'A"],
    ]) {
      await b.recargar({});
      await T(entra + " '2 ADD '3 EXE '7 MUL '8 EXE '4 ADD");
      await T('DOWN');
      eq(nombre + ', ▼ sin nada más abajo', await escrito(), '4+');
      eq(nombre + ', ▲ con una cuenta parcial', await arriba(), ['7×8', '2+3']);
      await b.recargar();
      await T('DOWN DOWN');
      eq(nombre + ', ▼ devuelve la cuenta parcial', await escrito(), '4+');
      await T("'5 EXE");
      eq(nombre + ', la cuenta parcial se termina', await ev('FX.interno.modo.hist.at(-1).s'), '4+5');
      await T('DOWN');
      eq(nombre + ', ▼ después de calcular', await escrito(), '');
    }
  }
  eq('errores de consola', b.errs, []);
  console.log('pruebas:', n, 'fallas:', fallas);
  await b.fin('retoma');
  process.exit(fallas ? 1 : 0);
})();
