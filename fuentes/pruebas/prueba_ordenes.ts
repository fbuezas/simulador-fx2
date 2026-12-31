// Programas que usan los otros modos (ordenes.js). Uso: FXV=$PWD/v bun prueba_ordenes.ts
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
  const corre = async (s, ms = 120) => {
      await T('MENU');
      await ev(`FX.D().prog={P:${JSON.stringify(s)}};0`);
      await T('MENU 8 F1');
      await esp(ms);
    },
    av = async () => (await est()).aviso,
    mal = async (t, s, e) => {
      await corre(s);
      ok(t, await av(), e);
      await T('EXIT EXIT EXIT');
    };
  const px = (x, y) => ev(`FX.lcd[(${y}+1)*128+${x}+1]`),
    cuenta = () => ev('FX.lcd.reduce((a,b)=>a+b,0)'),
    huella = () => ev(`(()=>{let h=7;for(let i=0;i<8192;i++)h=(h*31+FX.lcd[i])|0;return h})()`),
    V = v => D('vars.' + v);
  const L = '{1,2,3,4,5}→List 1:{2,4,5,4,5}→List 2\n';
  try {
    // funciones, gráficos y memorias
    await corre(
      'G SelOff:"X²-2"→Y₁:"2sin θ"→r₂:"cos T"→Xt₃:"sin T"→Yt₃:G SelOff 2:DrawGraph\n3→X:Y₁→A:StoPict 1:PxlTest(32,1)→B:PxlTest(1,1)→C',
    );
    await foto('DrawGraph');
    ok('Yn', await D('Y.slice(0,3).map(y=>[y.ty,y.s,y.s2||"",y.on])'), [
      ['Y=', 'X²-2', '', true],
      ['r=', '2sin θ', '', false],
      ['P', 'cos T', 'sin T', true],
    ]);
    ok('valor de Y1', await V('A'), 7);
    ok('PxlTest', [await V('B'), await V('C')], [1, 0]);
    ok('punto (0,-2)', await px(63, 51), 1);
    ok('avisos', await av(), null);
    const g = await huella();
    await corre('RclPict 1');
    ok('RclPict', await huella(), g);
    await corre(
      'StoV-Win 1:StoGMEM 2:ViewWindow 0,1,1,0,1,1,0,6,.5:"X"→Y₁:Tθptch→A:RclV-Win 1:Xmax→B:RclGMEM 2:DrawGraph',
    );
    ok('memorias', [await V('A'), await V('B'), await D('Y[0].s')], [0.5, 6.3, 'X²-2']);
    ok('GMEM', await huella(), g);
    for (const [t, s] of [
      ['r=', 'Graph r=2sin 3θ'],
      ['param', 'Graph (X,Y)=(3cos T,2sin T)'],
      ['Y>', 'Graph Y>X²-2'],
      ['area', 'Graph ∫(X²-2,-1,2)'],
      ['tangente', 'Tangent X²-2,1:Normal X²-2,1'],
      ['inversa', 'Graph X=2:Graph Y=X²:Inverse X²'],
    ]) {
      await corre('AxesOn:0→Tθmin:2π→Tθmax:.1→Tθptch:Cls:' + s);
      ok(t, await av(), null);
      ok(t + ' dibuja', (await cuenta()) > 250, true);
      await foto(t);
    }
    // tabla
    await corre('G SelOff:"X²"→Y₁:1→F Start:8→F End:1→F pitch:F Result→Mat A:Dim Mat A◢\nDispF-Tbl◢\n"FIN"');
    ok('F Result', await D('matrices.A[7]'), [8, 64]);
    await T('EXE');
    const h0 = await huella();
    await foto('DispF-Tbl');
    await T('DOWN DOWN DOWN DOWN RIGHT');
    ok('se recorre', (await huella()) !== h0, true);
    await foto('tabla recorrida');
    await T('EXE');
    await foto('sigue con texto');
    await corre('DrawFTG-Con');
    ok('FTG', await av(), null);
    await foto('DrawFTG-Con');
    await corre('{2,5,9}→List 3:VarList 3:F Result→Mat B:VarRange:F Result→Mat C');
    ok(
      'VarList',
      [await D('matrices.B'), await D('matrices.C.length')],
      [
        [
          [2, 4],
          [5, 25],
          [9, 81],
        ],
        8,
      ],
    );
    // estadística
    await corre(L + '1-Variable List 1◢\n→A:Σx²→B:xσn→C:Med→D:n→E:Q₃→F:t(3)→G');
    await foto('1-Variable');
    await T('DOWN DOWN');
    await foto('1-Variable abajo');
    await T('EXE');
    ok('1VAR', await ev("'ABCDEFG'.split('').map(k=>+FX.D().vars[k].toFixed(6))"), [3, 55, 1.414214, 3, 5, 4.5, 0]);
    await corre(L + 'LinearReg List 1,List 2◢\na→A:b→B:ｒ→C:6ŷ→D:4x̂→E:Σxy→F:Ρ(0)→G');
    await foto('LinearReg');
    await T('EXE');
    ok(
      'REG',
      await ev("'ABCDEFG'.split('').map(k=>+FX.D().vars[k].toFixed(6))"),
      [0.6, 2.2, 0.774597, 5.8, 3, 66, 0.5],
    );
    for (const r of ['Med-MedLine', 'QuadReg', 'CubicReg', 'LogReg', 'ExpReg', 'PowerReg']) {
      await corre(L + r + ' List 1,List 2');
      ok(r, await av(), null);
    }
    await corre(
      L +
        'S-Gph1 DrawOn,Scatter,List 1,List 2,1,Square:S-Gph2 DrawOn,Linear,List 1,List 2:S-Gph3 DrawOff:S-WindAuto:DrawStat',
    );
    ok('DrawStat', await av(), null);
    await foto('DrawStat');
    await corre('{1,2,2,3,3,3,4,4,5,9}→List 1:S-Gph1 DrawOn,Hist,List 1:S-Gph2 DrawOff:DrawStat');
    await foto('Hist');
    await corre('S-Gph1 DrawOn,MedBox,List 1:DrawStat');
    await foto('MedBox');
    // gráfico dinámico
    await corre('G SelOff:"AX²-1"→Y₁:D Var A:1→D Start:3→D End:1→D pitch:FastSpeed:DynaStop:DrawDyna\n"FIN"', 500);
    const u = new Set();
    for (let i = 0; i < 8; i++) {
      u.add(await huella());
      await esp(170);
    }
    ok('cuadros', u.size, 3);
    await foto('DrawDyna');
    await T('AC');
    ok('A no cambia', await ev('FX.D().vars.A'), await ev('FX.D().vars.A'));
    await corre('Stop&Go:DrawDyna:"FIN"', 400);
    const q = await huella();
    await T('EXE');
    await esp(60);
    ok('Stop&Go', (await huella()) !== q, true);
    await T('EXE');
    await T('EXE');
    await esp(60);
    await foto('fin de Stop&Go');
    // recurrencias
    await corre('aₙ₊₁Type:"2aₙ+1"→aₙ₊₁:R SelOff:R SelOn aₙ₊₁:0→R Start:6→R End:1→a₀:R Result→Mat A:DispR-Tbl');
    ok('R Result', await D('matrices.A.map(f=>f[1])'), [1, 3, 7, 15, 31, 63, 127]);
    await foto('DispR-Tbl');
    await corre('ViewWindow 0,6,1,0,130,10:DrawR-Con');
    ok('DrawR', await av(), null);
    await foto('DrawR-Con');
    await corre('DrawRΣ-Plt');
    ok('DrawRΣ', await av(), null);
    await corre('ViewWindow 0,1,1,0,1,1:"3.2aₙ(1-aₙ)"→aₙ₊₁:.1→aₙStart:DrawWeb aₙ₊₁,40');
    ok('DrawWeb', await av(), null);
    await foto('DrawWeb');
    // matrices, listas, modos
    await corre(
      '[[1,2][3,4]]→Mat A:Swap A,1,2:*Row 2,A,1:*Row+ 10,A,2,1:Row+ A,1,2:List→Mat({1,2},{3,4})→Mat B:Mat→List(Mat B,2)→List 1:Percent {1,3}→List 2:FMin(X²-2X,0,5)→List 3:d²/dx²(X³,2)→A:Deg:sin 30°→B:sin ((π÷2)ʳ)→C:Rad:Eng:25000',
    );
    ok(
      'filas',
      [await D('matrices.A'), await D('matrices.B'), await D('listas[1]'), await D('listas[2]'), await D('listas[3]')],
      [
        [
          [16, 28],
          [17, 30],
        ],
        [
          [1, 3],
          [2, 4],
        ],
        [3, 4],
        [25, 75],
        [1, -1],
      ],
    );
    ok('d2, grados', await ev("'ABC'.split('').map(k=>+FX.D().vars[k].toFixed(7))"), [12, 0.5, 1]);
    await foto('Eng');
    await corre('Eng:AxesOff:GridOn:Cls:Text 1,1,"SIN EJES"');
    ok('SET UP', [await D('disp'), await D('cfg.axes'), await D('cfg.grid')], ['Norm2', 'Off', 'On']);
    await corre('AxesOn:GridOff');
    // errores
    await mal('sin función', 'G SelOff:DrawGraph', 'No Function L1');
    await mal('Com', '1\nSend(A)', 'Com ERROR L2');
    await mal('Receive', 'Receive(List 1)', 'Com ERROR L1');
    await mal('Pict vacío', 'RclPict 5', 'No Data L1');
    await mal('fórmula mala', '"2+"→Y₁', 'Syn ERROR L1');
    await mal('variable', 'Scl:Σx→A', 'No Data L1');
    await mal('tipo', '"X"→A', 'Syn ERROR L1');
    // desde RUN, y los menús del editor
    await T('MENU 1 AC');
    await ev(`for(const t of ['G SelOn ','1'])FX.texto(t);0`);
    await T('EXE');
    await esp(80);
    ok('RUN', [await av(), await D('Y[0].on')], [null, true]);
    await ev('FX.D().prog={P:""};0');
    await T('MENU 8 F2 SHIFT VARS');
    for (const p of [1, 2, 3]) {
      await foto('menú PRGM ' + p);
      await T('F6');
    }
    await foto('menú PRGM 4');
    await T('F1 2');
    await foto('GPH');
    await T('1 F1 1 1 F1 5');
    await foto('CALC');
    await T('1 EXE');
    await T('VARS F2 1');
    await foto('VARS GRPH');
    await T('3 EXE VARS F3 1');
    await foto('VARS STAT');
    await T('5 EXE VARS F6 F3 5 EXE SHIFT VARS F6 F6 F3');
    await foto('DISP');
    await T('4 1 EXE SHIFT VARS F6 F6 F6 F5');
    await foto('SETUP');
    await T('1 1');
    await foto('editor');
    await T('EXIT EXIT');
    ok('menús', await D('prog.P'), 'S-Gph1 DrawOn1-Variable \nY₃\nxσn\uE015\na₁\nDispF-Tbl\nCoordOn');
    // barra del editor como en la estándar: JUMP SRC MAT STAT LIST ▷ · GRPH DYNA RECR ▷
    await ev('FX.D().prog={P:""};0');
    await T('MENU 8 F2 F3 1 F4 1 1 F5 2 F6');
    await foto('barra 2');
    await T('F2 1 F3 1 1 F6 F5 1 OPTN F6 F6 F1 1 EXIT EXIT EXIT EXIT');
    ok('barra', await D('prog.P'), 'Swap DrawOnSortD(D SelOn R SelOn SortA(Cls');
    // el EXE que contesta un ? o sigue después de un ◢ no le queda a Getkey
    await ev('FX.D().prog={P:"?→A\\nGetkey→B\\nA◢\\nGetkey→C"};0');
    await T('MENU 8 F1 7 EXE');
    await b.esp(120);
    await T('EXE');
    await b.esp(120);
    ok('EXE y Getkey', await ev('["A","B","C"].map(k=>FX.D().vars[k]).join()'), '7,0,0');
    ok('sin errores', b.errs, []);
  } catch (e) {
    f++;
    console.log(e.stack);
  }
  console.log(n, 'pruebas,', f, 'fallas');
  await b.fin('ordenes');
  process.exit(f ? 1 : 0);
})();
