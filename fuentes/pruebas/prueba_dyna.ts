import * as A from './arnes';
(async () => {
  const b = await A.abrir(),
    { T, foto, est, D, ev, esp } = b;
  let f = 0,
    n = 0;
  const ok = (t, a, e) => {
    n++;
    if (JSON.stringify(a) !== JSON.stringify(e)) {
      f++;
      console.log('FALLA', t, '\n  dio', JSON.stringify(a), '\n  esp', JSON.stringify(e));
    }
  };
  // altura (fila) del primer punto encendido de una columna entre dos filas
  const pun = (x, y) => ev(`FX.lcd[(${y}+1)*128+${x}+1]`),
    col = (x, a = 9, z = 55) =>
      ev(`(()=>{for(let j=${a}+1;j<=${z};j++)if(FX.lcd[j*128+${x}+1])return j-1;return -1})()`);
  const nom = async () => (await est()).modo,
    av = async () => (await est()).aviso,
    listo = async () => {
      for (let i = 0; i < 60; i++) {
        await esp(30);
        if (await ev('!FX.lcd[1*128+124]||!FX.lcd[4*128+126]||!FX.lcd[9*128+8]')) return;
      }
    };
  const huella = () => ev(`(()=>{let h=7;for(let i=0;i<8192;i++)h=(h*31+FX.lcd[i])|0;return h})()`);
  try {
    await T('MENU 4');
    ok('entra', await nom(), 'DYNA');
    await foto('lista');
    await T('F4');
    ok('sin función', await av(), 'No Function');
    await T('EXIT EXIT MENU 4');
    // Ejemplo 5-8-2
    await T('SHIFT OPTN F1 EXIT CTRL F3');
    await foto('SET UP');
    await T('F2 EXIT F6 F3 DOWN');
    await foto('B-IN');
    await T('F1');
    ok('B-IN', await D('Y[0].s'), 'A(X-B)²+C');
    await foto('tras SEL');
    await T('F6 F4 2 EXE 1 EXE');
    await T("'-1 EXE");
    await foto('VAR');
    ok('coef', await ev('[FX.D().vars.A,FX.D().vars.B,FX.D().vars.C]'), [2, 1, -1]);
    await T('F2 2 EXE 5 EXE 1 EXE');
    await foto('RANG');
    ok('rango', await ev('(d=>[d.v,d.ini,d.fin,d.paso,d.tipo])(FX.D().dyna)'), ['A', 2, 5, 1, 'Stop']);
    await T('EXIT F3');
    await foto('SPEED');
    await T('F1 EXIT F6');
    await foto('calculando');
    ok('anima', await nom(), 'DYNA GRAPH');
    await listo();
    // Y=A(X-1)²-1 en Xmin=-6.3, 0.1 por punto: columna 73 es X=1; el vértice cae en Y=-1 (fila 41) para todo A
    const h = [];
    for (const a of [2, 3, 4, 5]) {
      await foto('A=' + a);
      h.push(await huella());
      ok('vértice A=' + a, await pun(73, 41), 1);
      const i = 66,
        y = a * (0.1 * (i - 73)) ** 2 - 1,
        j = Math.round((3.1 - y) / 0.1);
      if (j !== 31) ok('X=0.3 A=' + a, await pun(i, j), 1);
      if (a < 5) await T('EXE');
    }
    ok('cuatro cuadros distintos', new Set(h).size, 4);
    await T('EXE');
    ok('vuelve a A=2', await huella(), h[0]);
    await T('LEFT');
    ok('atrás: A=5', await huella(), h[3]);
    await T('RIGHT RIGHT');
    ok('adelante: A=3', await huella(), h[1]);
    ok('A no cambia', await ev('FX.D().vars.A'), 2);
    // AC, velocidad, animación sola y parada a las diez vueltas
    await T('AC');
    ok('AC', await nom(), 'DYNA SPEED');
    await foto('AC: velocidad');
    await T('EXE');
    ok('EXE sigue', await huella(), h[1]);
    await T('AC F4');
    ok('Fast', [await nom(), await ev('FX.D().dyna.vel')], ['DYNA GRAPH', 3]);
    const vis = new Set();
    const t0 = Date.now();
    while (Date.now() - t0 < 1300) {
      vis.add(await huella());
      await esp(60);
    }
    ok('recorre todos', vis.size, 4);
    let q = 0,
      ult = null,
      ti = Date.now();
    while (Date.now() - ti < 14000) {
      const z = await huella();
      if (z === ult) q++;
      else q = 0;
      ult = z;
      if (q > 12) break;
      await esp(60);
    }
    ok('para en A=5 a las 10 vueltas', [ult === h[3], q > 12], [true, true]);
    const dur = (Date.now() - t0) / 1000;
    ok('duración ~10 s (' + dur.toFixed(1) + ')', dur > 8.5 && dur < 12.5, true);
    await T('EXE');
    let otra = await huella();
    for (let i = 0; i < 40 && otra !== h[0]; i++) {
      await esp(20);
      otra = await huella();
    }
    ok('EXE recomienza', otra, h[0]);
    // memoria
    await T('AC F5');
    await foto('STO');
    await T('EXE');
    ok('STO', !!(await D('dyna.mem')), true);
    await T('EXIT EXIT F2 1 F6 F6');
    ok('borrada', await D('Y[0].s'), '');
    await T('F5');
    ok('RCL', [await D('Y[0].s'), await D('dyna.ini'), await D('dyna.fin')], ['A(X-B)²+C', 2, 5]);
    await T('CTRL F5');
    await listo();
    ok('G↔T anima', await nom(), 'DYNA GRAPH');
    // V-Window y SET UP durante la animación rehacen los cuadros
    await T('AC F1');
    await listo();
    const h1 = await huella();
    await T('SHIFT OPTN F3 EXIT');
    ok('vuelve a la animación', await nom(), 'DYNA GRAPH');
    await listo();
    ok('V-Window nueva', (await huella()) !== h1, true);
    await T('SHIFT OPTN F1 EXIT');
    await listo();
    ok('V-Window INIT', await huella(), h1);
    await T('CTRL F3 DOWN DOWN DOWN F2 EXIT');
    await listo();
    ok('Graph Func Off', (await huella()) !== h1, true);
    await foto('Graph Func Off');
    await T('CTRL F3 DOWN DOWN DOWN F1 EXIT');
    await listo();
    await T('SHIFT EXIT');
    ok('QUIT', await nom(), 'DYNA');
    // Ejemplo 5-8-4: tiro oblicuo
    await T(
      "SHIFT OPTN '-1 EXE 4 2 EXE 5 EXE DOWN '-1 EXE 1 6 EXE 2 EXE 0 EXE 6 EXE '.1 EXE EXIT CTRL F3 F2 DOWN DOWN DOWN DOWN F1 EXIT",
    );
    ok(
      'ventana',
      await ev(
        '(d=>[d.vw.xmin,d.vw.xmax,d.vw.xscl,d.vw.ymin,d.vw.ymax,d.vw.yscl,d.vt.min,d.vt.max,d.vt.ptch,d.ang])(FX.D())',
      ),
      [-1, 42, 5, -1, 16, 2, 0, 6, 0.1, 'Deg'],
    );
    await T("UP DOWN F1 F3 3 '(20 COS '( ALPHA XTT ') ') XTT EXE '(20 SIN '( ALPHA XTT ') ') XTT '- 4 '.9 XTT SQ EXE");
    await foto('Param');
    ok('Xt Yt', await ev('(y=>[y.ty,y.s,y.s2])(FX.D().Y[1])'), ['P', '(20cos (A))T', '(20sin (A))T-4.9T²']);
    await T('F4 F2 3 0 EXE 6 0 EXE 1 5 EXE EXIT F3 F1 EXIT F6');
    await listo();
    for (const g of [30, 45, 60]) {
      await foto('tiro ' + g);
      const t = 2,
        x = 20 * Math.cos((g * Math.PI) / 180) * t,
        y = 20 * Math.sin((g * Math.PI) / 180) * t - 4.9 * t * t;
      if (g < 60)
        ok('tiro ' + g + ' en T=2', await pun(Math.round(((x + 1) / 43) * 126), Math.round(((16 - y) / 17) * 62)), 1);
      if (g < 60) await T('EXE');
    }
    await T('AC');
    await foto('AC (manual 5-8-5)');
    await T('EXIT EXIT');
    // Dos funciones elegidas; función sin coeficientes; rangos malos; entradas inválidas
    await T('UP UP UP F1 F4');
    ok('dos funciones', await av(), 'Too Many Functions');
    await foto('Too Many');
    await T('EXIT');
    await ev(
      `(()=>{const d=FX.D();d.Y.forEach(y=>{y.s='';delete y.s2;y.ty='Y=';y.on=true});d.tipo='Y=';d.ang='Rad';d.Y[0].s='X²'})()`,
    );
    await T('F4');
    ok('sin coeficiente', await av(), 'No Variable');
    await T('EXIT');
    await ev(`FX.D().Y[0].s='X²+A'`);
    await T('SHIFT OPTN F1 EXIT F4 F2 1 EXE 5 EXE 0 EXE EXIT F6');
    ok('paso 0', await av(), 'Rng ERROR');
    await T('EXIT F2 1 EXE 9 9 9 EXE 1 EXE EXIT F6');
    ok('demasiados', await av(), 'Rng ERROR');
    await T('EXIT F2 5 EXE 1 EXE 1 EXE EXIT F6');
    ok('signo', await av(), 'Rng ERROR');
    await T("EXIT F2 '2+ EXE");
    ok('sintaxis', await av(), 'Syn ERROR');
    await T('EXIT EXIT EXIT');
    ok('EXIT sube', await nom(), 'DYNA VAR');
    // Ejemplo 5-10-7: círculo de fondo (Pict1) y Y=X²+A con A de -1 a 1
    await ev(
      `(()=>{const d=FX.D();d.Y[0]={s:'cos(T)',s2:'sin(T)',ty:'P',on:true};d.Y[1]={s:'X²+A',ty:'Y=',on:false};d.vt={min:0,max:6.3,ptch:.05}})()`,
    );
    await T('MENU 3 F5');
    await esp(50);
    await T('F6 F1 1 1 MENU 4');
    ok('Pict1', !!(await D('pict[1]')), true);
    await ev(`(()=>{const d=FX.D();d.Y[0].on=false;d.Y[1].on=true})()`);
    await T('CTRL F3');
    for (let i = 0; i < 8; i++) await T('DOWN');
    await foto('Background');
    await T('F2 1 EXIT');
    ok('fondo', await D('dyna.bg'), 1);
    await T("F4 F2 '-1 EXE 1 EXE 1 EXE EXIT F6");
    await listo();
    for (const a of [-1, 0, 1]) {
      await foto('fondo A=' + a);
      ok('círculo', await pun(73, 31), 1);
      ok('vértice X²+' + a, await pun(63, 31 - 10 * a), 1);
      if (a < 1) await T('EXE');
    }
    // 1/A pasa por A=0, X=c, polar, desigualdad; muchos cuadros sin bloquear
    await ev(`(()=>{const d=FX.D();d.dyna.bg=0;d.Y[1]={s:'X÷A',ty:'Y=',on:true}})()`);
    await T('EXIT EXIT F4 F6');
    await listo();
    await T('EXE');
    await foto('X÷A en A=0');
    ok('A=0', await av(), null);
    for (const [s, ty] of [
      ['1÷A', 'X='],
      ['Aθ', 'r='],
      ['X²+A', 'Y>'],
    ]) {
      await ev(`FX.D().Y[1]={s:'${s}',ty:'${ty}',on:true}`);
      await T('EXIT EXIT F4 F6');
      await listo();
      ok(ty, [await nom(), await av()], ['DYNA GRAPH', null]);
      await T('EXE EXE');
      await foto(ty + s);
    }
    await ev(`FX.D().Y[1]={s:'sin(AX)+∫(T²,0,X)',ty:'Y=',on:true}`);
    await T("EXIT EXIT F4 F2 0 EXE '1.99 EXE '.01 EXE EXIT");
    const tm = await ev(`(()=>{const t=performance.now();T('F6');return performance.now()-t})()`);
    ok('F6 no bloquea (' + tm.toFixed(0) + ' ms)', tm < 100, true);
    await foto('200 cuadros');
    await T('AC');
    ok('AC corta el cálculo', await nom(), 'DYNA SPEED');
    await T('MENU');
    ok('MENU', await nom(), 'MENU');
    // estado guardado sin la clave dyna
    await ev(`delete FX.D().dyna`);
    await T('4 F4');
    ok('sin D.dyna', await nom(), 'DYNA VAR');
    await T('F3 F4 EXIT F2 EXIT F6 AC EXIT EXIT');
    // teclas al azar, repetibles, siempre desde DYNA
    const r = await ev(
      `(()=>{let s=20261225;const az=n=>(s=s*48271%2147483647)%n,K=['F1','F2','F3','F4','F5','F6','F4','F6','F2','EXE','EXE','UP','DOWN','LEFT','RIGHT','EXIT','AC','DEL','XTT','SQ','N1','N2','N5','N0','ALPHA','SHIFT','CTRL','OPTN','VARS','LPAR','SIN','POW'],m={};let mal=null;for(let i=0;i<3000;i++){const e=FX.estado();m[e.modo]=(m[e.modo]||0)+1;if(e.aviso==='Error interno'&&!mal)mal=i;if(!/^DYNA|SET UP|VIEW/.test(e.modo)){FX.tecla('MENU');if(FX.estado().aviso)FX.tecla('EXIT');FX.tecla('MENU');FX.tecla('N4');FX.D().Y.forEach((y,k)=>{if(k!==1)y.on=false});if(!FX.D().Y[1].s)FX.D().Y[1]={s:'AX²+B',ty:'Y=',on:true}}const k=i%11===0?'EXIT':K[az(K.length)];FX.tecla(k)}return {m,mal}})()`,
    );
    console.log('azar', JSON.stringify(r));
    ok('azar sin Error interno', r.mal, null);
    await esp(500);
    ok('consola', b.errs, []);
  } catch (e) {
    f++;
    console.log('EXCEPCION', e);
  }
  console.log(n + ' comprobaciones, fallas: ' + f);
  await b.fin('dyna');
  process.exit(f ? 1 : 0);
})();
