// Prueba del modo STAT. Uso: FXV=$PWD/v bun prueba_stat.ts
import * as A from './arnes';
import fs from 'node:fs';
import path from 'node:path';
const REF = {
  r: [
    ['stGam(0.5,0.1)[0]', 0.34527915398142295],
    ['stGam(0.5,0.1)[1]', 0.654720846018577],
    ['stGam(0.5,3)[0]', 0.9856941215645704],
    ['stGam(0.5,3)[1]', 0.01430587843542964],
    ['stGam(2.5,1)[0]', 0.15085496391539036],
    ['stGam(2.5,1)[1]', 0.8491450360846097],
    ['stGam(3,20)[0]', 0.9999995444850495],
    ['stGam(3,20)[1]', 4.555149505589213e-7],
    ['stGam(50,40)[0]', 0.07033506665939496],
    ['stGam(50,40)[1]', 0.9296649333406051],
    ['stGam(50,75)[0]', 0.9990960679576459],
    ['stGam(50,75)[1]', 0.0009039320423540091],
    ['stGam(1000,980)[0]', 0.26560403888218054],
    ['stGam(1000,980)[1]', 0.7343959611178195],
    ['stGam(1000,1100)[0]', 0.99894067674607],
    ['stGam(1000,1100)[1]', 0.0010593232539299773],
    ['stGam(20000,20100)[0]', 0.7606167055614177],
    ['stGam(20000,20100)[1]', 0.23938329443858236],
    ['stGam(0.5,40)[0]', 1.0],
    ['stGam(0.5,40)[1]', 3.744097384202899e-19],
    ['stBeta(0.5,0.5,0.3)', 0.36901011956554536],
    ['stBeta(2,3,0.1)', 0.0523],
    ['stBeta(2,3,0.9)', 0.9963],
    ['stBeta(15,7,0.6)', 0.20024599225190842],
    ['stBeta(100,120,0.4)', 0.05104231923040822],
    ['stBeta(100,120,0.55)', 0.997725001198618],
    ['stBeta(0.5,30,0.01)', 0.5606656310947488],
    ['stBeta(400,300,0.6)', 0.9373875246014591],
    ['stFi(-8)', 6.220960574271784e-16],
    ['stFi(-1.96)', 0.024997895148220435],
    ['stFi(-.5)', 0.3085375387259869],
    ['stFi(.3)', 0.6179114221889527],
    ['stFi(2)', 0.9772498680518208],
    ['stFi(5)', 0.9999997133484281],
    ['stInv(1e-12)', -7.034483825301132],
    ['stInv(.001)', -3.0902323061678136],
    ['stInv(.025)', -1.9599639845400543],
    ['stInv(.3)', -0.5244005127080408],
    ['stInv(.7)', 0.5244005127080408],
    ['stInv(.975)', 1.9599639845400543],
    ['stTQ(1,1.0)', 0.25],
    ['stTD(1,1.0)', 0.15915494309189535],
    ['stTQ(2.5,3.0)', 0.04385332350403277],
    ['stTD(2.5,3.0)', 0.0386614857271673],
    ['stTQ(2,30.0)', 0.02731252248149155],
    ['stTD(2,30.0)', 0.05685227504719796],
    ['stTQ(5,200.0)', 6.250990638857697e-7],
    ['stTD(5,200.0)', 2.8809697219981917e-6],
    ['stTQ(12,7.0)', 3.17915518909255e-6],
    ['stTD(12,7.0)', 1.7780151473136757e-6],
    ['stTQ(1.5,2.5)', 0.12391822654314813],
    ['stTD(1.5,2.5)', 0.11766850421719718],
    ['stFQ(1,1,1)', 0.5],
    ['stFD(1,1,1)', 0.15915494309189535],
    ['stFQ(3.5,4,10)', 0.04918814032493141],
    ['stFD(3.5,4,10)', 0.03662946619941701],
    ['stFQ(.2,5,8)', 0.9535470541414757],
    ['stFD(.2,5,8)', 0.4636450706663581],
    ['stFQ(1.1,60,90)', 0.33726077560047996],
    ['stFD(1.1,60,90)', 1.4122309412130039],
    ['stFQ(1,19,24)', 0.4932407147741899],
    ['stFD(1,19,24)', 0.9078268366066213],
    ['stCD(1,1)', 0.24197072451914334],
    ['stCD(7,4)', 0.052845420989057375],
    ['stCD(90,100)', 0.023934624893104783],
    ['stBin(0,5,.2)', 0.32768],
    ['stBin(3,10,.5)', 0.1171875],
    ['stBin(50,1000,.05)', 0.05778798371410712],
    ['stBin(999,1000,.99)', 0.00043607320616826517],
    ['stBin(40,40,.3)', 1.2157665459056928e-21],
    ['stPoi(0,1.5)', 0.22313016014842982],
    ['stPoi(2,1.5)', 0.2510214301669836],
    ['stPoi(100,90)', 0.0233208254251418],
    ['stPoi(5,60)', 5.674218974227345e-20],
  ],
  g: [
    [
      'Quad',
      'D1',
      [-0.29832566307528835, 2.523459358938209, -2.8799093490413736, 0.9429368103778099, 0.37513340857627825],
    ],
    [
      'Cubic',
      'D1',
      [
        0.13364968851754686, -1.4401843349304884, 5.159672154559791, -4.249950844018536, 0.9928973532567754,
        0.09338559937991664,
      ],
    ],
    [
      'Quad',
      'D2',
      [0.028471528471528472, -112.2032967032967, 110537.63636363637, 0.8824860939664565, 4.321900321900322],
    ],
    [
      'Quart',
      'D2',
      [
        -0.00010926573426573427, 0.874231092981093, -2622.9624975718725, 3497582.1252832813, -1748911238.7184343,
        0.8826397251623838, 5.549464424464425,
      ],
    ],
  ],
}; // referencia: mpmath, 50 cifras

const abrir = async () => {
  const o = process.env.FXHTML || import.meta.dirname + '/../../casio-fx2.html',
    d = (process.env.FXV || 'v') + '/_prueba.html';
  let h = fs.readFileSync(o, 'utf8');
  const k = 'window.FX = {';
  if (!h.includes(k)) throw Error('no encuentro el gancho');
  fs.writeFileSync(
    d,
    h.replace(k, () => 'window.E = s => eval(s); ' + k),
  );
  process.env.FXHTML = path.resolve(d);
  const b = await A.abrir();
  b.fallas = 0;
  b.n = 0;
  b.X = s => b.ev(`E(${JSON.stringify(s)})`);
  b.ok = (t, c, x = '') => {
    b.n++;
    if (!c) {
      b.fallas++;
      console.log('FALLA', t, x);
    }
  };
  b.eq = async (t, e, v, tol = 1e-9) => {
    let r;
    try {
      r = await b.X(e);
    } catch (z) {
      r = 'EXC ' + z.message.slice(0, 300);
    }
    const A = [].concat(r),
      B = [].concat(v);
    b.ok(
      t,
      A.length === B.length &&
        A.every((a, i) =>
          typeof B[i] === 'number' ? Math.abs(a - B[i]) <= tol * Math.max(Math.abs(B[i]), tol) : a === B[i],
        ),
      JSON.stringify(r) + ' ≠ ' + JSON.stringify(v),
    );
  };
  // texto de la pantalla de resultados
  b.lin = () =>
    b.X(
      "modo.lin?modo.lin.map(l=>typeof l==='string'?l:l[0].trim()+'='+(typeof l[1]==='string'?l[1]:stFmt(l[1]))):modo.nom+'|'+aviso",
    );
  return b;
};
abrir()
  .then(async b => {
    const { T, X, eq, ok } = b,
      t0 = Date.now();
    await T('MENU 2 F6 F6');
    await eq('dos páginas en STAT', 'STAT.pg', 0);
    await X('STAT.npg=3;0'); // TEST, INTR y DIST se prueban aunque la estándar no los muestre
    const lis = async (k, ...v) => X(`D.listas[${k}]=${JSON.stringify(v)};0`),
      lin = async (t, q) => {
        const L = await b.lin(),
          Q = [].concat(q);
        for (const x of Q) ok(t + ' ' + x, L.includes(x), JSON.stringify(L));
      },
      ini = () => T('MENU 2'),
      tx = async s => {
        for (const k of String(s)) (await X(`k=>0`), await b.ev(`FX.texto(${JSON.stringify(k === '-' ? '-' : k)})`));
      };
    // --- funciones especiales
    await ini();
    let peor = 0;
    for (const [e, v] of REF.r) {
      const r = await X(e),
        d = Math.abs(r - v) / Math.max(Math.abs(v), 1e-300);
      if (v > 1e-290) peor = Math.max(peor, d);
      ok(e, d < 1e-9 || (v === 0 && r === 0), r + ' ≠ ' + v);
    }
    console.log('peor error relativo de funciones especiales:', peor.toExponential(2));
    await eq(
      'identidades',
      '[stGam(3,2)[0]+stGam(3,2)[1],stBeta(2.5,4,.3)+stBeta(4,2.5,.7),stFi(1.3)+stFi(-1.3),stTQ(2,1),stFi(stInv(.123)),stTQ(stTC(.01,6),6),stFQ(2,1,9)-2*stTQ(Math.sqrt(2),9)+1,stGam(.5,2)[0]-(stFi(2)-stFi(-2))+1,stFQ(3,4,7)+stFP2(3,4,7)]',
      [1, 1, 1, 0.5 - Math.atan(2) / Math.PI, 0.123, 0.01, 1, 1, 1],
      1e-12,
    );
    await eq(
      'integral de densidades',
      '[CAS.quad(x=>stTD(x,5),-1,2)-(stTQ(-1,5)-stTQ(2,5))+1,CAS.quad(x=>stFD(x,5,8),.5,3)-(stFP2(3,5,8)-stFP2(.5,5,8))+1,CAS.quad(x=>stCD(x,5),1,7)-(stGam(2.5,3.5)[0]-stGam(2.5,.5)[0])+1]',
      [1, 1, 1],
      1e-8,
    );
    // --- capítulo 6
    await T('MENU 2 "0.5 EXE "1.2 EXE "2.4 EXE 4 EXE "5.2 EXE RIGHT SUB "2.1 EXE "0.3 EXE "1.5 EXE 2 EXE "2.4 EXE');
    await eq('datos', 'D.listas[1].concat(D.listas[2])', [0.5, 1.2, 2.4, 4, 5.2, -2.1, 0.3, 1.5, 2, 2.4]);
    await T('F1 1 F4 7');
    await lin('Log', ['a=-0.4546843', 'b=1.87475856', 'r=0.98216271', 'r²=0.9646436']);
    await T('F6');
    ok('dibuja', (await b.est()).modo === 'STAT GRAPH');
    await eq(
      'ventana',
      '[Math.round(pxX(.5)),Math.round(pxX(5.2)),Math.round(pxY(2.4)),Math.round(pxY(-2.1))]',
      [17, 111, 13, 51],
    );
    await T('F4 1');
    await lin(
      '2VAR',
      [...'x'].map(() => 'Σx=13.3').concat('Σx²=50.49', 'xσn=1.7385051', 'n=5', 'minY=-2.1', 'maxY=2.4', 'Σxy=23.39'),
    );
    await eq('σn-1 2VAR', 'stFmt(modo.lin[4][1])', '1.94370779');
    await T('F6 SHIFT EXIT');
    for (const [k, d, v] of REF.g) {
      const D =
        d === 'D1'
          ? '{X:[.5,1.2,2.4,4,5.2],Y:[-2.1,.3,1.5,2,2.4],F:[1,1,1,1,1]}'
          : '{X:Array.from({length:12},(_,i)=>1990+i),Y:[3,5,4,8,9,7,12,15,11,14,20,18],F:Array(12).fill(1)}';
      await eq('reg ' + k + ' ' + d, `(()=>{const R=stReg('${k}',${D});return[...R.c,R.r2,R.ms]})()`, v, 1e-7);
    }
    const dat = '{X:[-1,-.5,0,.7,1.4,2.2,3,4.1],Y:Y(),F:Array(8).fill(1)}',
      rg = (k, f) =>
        `(()=>{const x=[1,1.5,2.2,3,4.1,5,6.3,7.7];return stReg('${k}',{X:x,Y:x.map(x=>${f}),F:x.map(()=>1)}).c})()`;
    await eq(
      'Lin',
      'stReg("Linear",{X:[10,15,20,25,30],Y:[1003,1005,1010,1011,1014],F:[1,1,1,1,1]}).lin.slice(0,4).map(l=>l[1])',
      [0.56, 997.4, 0.9826073689, 0.9655172414],
      10,
    );
    await eq('Exp', rg('Exp', '2*Math.exp(-.3*x)'), [2, -0.3]);
    await eq('Power', rg('Power', '3*x**1.7'), [3, 1.7]);
    await eq('Quart', rg('Quart', 'x**4-2*x**3+x-5'), [1, -2, 0, 1, -5], 1e-6);
    await eq('Sin', rg('Sin', '2*Math.sin(1.3*x+.4)+5'), [2, 1.3, 0.4, 5], 1e-7);
    await eq('Logis', rg('Lgstic', '10/(1+20*Math.exp(-.9*x))'), [20, 0.9, 10], 1e-6);
    await eq(
      'MedMed',
      'stReg("MedMed",{X:[1,2,3,4,5,6,7,8,9],Y:[2,4,5,8,9,13,13,17,18],F:Array(9).fill(1)}).c',
      [13 / 6, -4 / 9 + 0],
      1,
    );
    await eq(
      'MedMed frec = repetidos',
      '(()=>{const a=stReg("MedMed",{X:[1,2,3,5],Y:[1,3,2,9],F:[2,3,1,2]}).c,b=stReg("MedMed",{X:[1,1,2,2,2,3,5,5],Y:[1,1,3,3,3,2,9,9],F:Array(8).fill(1)}).c;return a[0]===b[0]&&a[1]===b[1]})()',
      true,
    );
    await eq(
      'residuo sinusoidal ruidoso',
      '(()=>{const X=[0,1,2,3,4,5,6,7,8,9],Y=[1,2.6,3,2.1,.4,-1,-1.1,.2,1.9,2.9],R=stReg("Sin",{X,Y,F:X.map(()=>1)});return R.ms<.02})()',
      true,
    );
    // 1 variable con frecuencia y probabilidades en RUN
    await lis(1, 158.5, 160.5, 163.3, 167.5, 170.2, 173.3, 175.5, 178.6, 180.4, 186.7);
    await lis(2, 1, 1, 2, 2, 3, 4, 2, 2, 2, 1);
    await T('MENU 2 F2 4 F1 1 EXE DOWN F2 2 EXE EXIT F2 1');
    await lin('1VAR', [
      'Σx=3440.1',
      'Σx²=592706.09',
      'xσn=7.04162445',
      'n=20',
      'minX=158.5',
      'Q1=167.5',
      'Med=173.3',
      'Q3=177.05',
      'maxX=186.7',
      'Mod=173.3',
      'Mod:n=1',
      'Mod:F=4',
    ]);
    await eq('media', 'stFmt(modo.lin[0][1])', '172.005');
    await eq('σn-1', 'stFmt(modo.lin[4][1])', '7.22455425');
    const run = async (k, v) => {
      await T(k);
      await eq('RUN ' + k, 'D.ans', v, 1e-9);
    };
    await run('MENU 1 OPTN F6 F1 8 "160.5 RPAR EXE', -1.633855948);
    await run('OPTN F6 F1 8 "175.5 RPAR EXE', 0.4963343361);
    await run('OPTN F6 F1 5 "0.496 RPAR SUB OPTN F6 F1 5 SUB "1.634 RPAR EXE', 0.638921);
    await run('OPTN F6 F1 7 "0.496 RPAR EXE', 0.30995);
    await run('OPTN F6 F1 6 1 EXE', 0.34134);
    await run('AC "2×P EXE', 0);
    await T('AC');
    await T('OPTN F6 F6 F2 4 1 OPTN F6 F1 5 "0.5 EXE');
    ok('gráfico P(', (await b.est()).modo === 'NORMAL');
    await b.foto('P(0.5)');
    await eq('P(.5)', 'D.ans', 0.69146);
    await T('EXIT');
    ok('vuelve a RUN', (await b.est()).modo === 'RUN·MAT');
    await lis(1, 10, 15, 20, 25, 30);
    await lis(2, 1003, 1005, 1010, 1011, 1014);
    await T('MENU 2 F1 1 F4 2 F6 MENU 1 "20 OPTN F6 F4 2 EXE');
    await eq('ŷ', 'D.ans', 1008.6);
    await T('"1000 OPTN F6 F4 1 EXE');
    await eq('x̂', 'D.ans', 4.642857143, 1e-9);
    // GRPH·TBL: copia de la fórmula
    await T('MENU 2 F2 3 1 F6 EXE');
    await eq('COPY', 'D.Y.some(y=>y.s==="0.56X+997.4")', true);
    for (const k of ['Linear', 'Log', 'Exp', 'Power', 'Quad', 'Cubic', 'Sin', 'Lgstic'])
      await eq(
        'fórmula ' + k,
        `(()=>{const a=D.ang;D.ang='Rad';const R=stReg('${k}',{X:[1,2,3,4,5,6,7],Y:[1,1.5,3,5,7,8,8.4],F:Array(7).fill(1)}),f=compila(R.s);D.ang=a;return Math.abs(f(2.7)-R.f(2.7))<1e-9})()`,
        true,
      );
    // editor
    await lis(1, 5, 3, 0);
    await lis(2, 8, 7, 6);
    await T('MENU 2 F6 F1 1 2 EXE 1 EXE 2 EXE');
    await eq('SortA', 'D.listas[1].concat(D.listas[2])', [0, 3, 5, 6, 7, 8]);
    await T('F1 2 1 EXE 2 EXE');
    await eq('SortD', 'D.listas[1].concat(D.listas[2])', [0, 3, 5, 8, 7, 6]);
    await T('F1 1 0 EXE 2 EXE');
    await eq('Sort 0', 'D.listas[1].concat(D.listas[2])', [5, 3, 0, 6, 7, 8]);
    await T('F1 1 2 EXE 1 EXE 1 EXE');
    ok('lista repetida', (await b.est()).aviso === 'Arg ERROR');
    await T('EXIT EXIT');
    await X('STAT.c=0;STAT.r=1;0');
    await T('F6 F6 F5');
    await eq('INS', 'D.listas[1]', [5, 0, 3, 0]);
    await T('F3');
    await eq('DEL', 'D.listas[1]', [5, 3, 0]);
    await T('F6 F2 9 EXE');
    await eq('EDIT', 'D.listas[1]', [5, 93, 0]);
    await T('F6 F6 F4 EXIT');
    await eq('DEL·A no', 'D.listas[1].length', 3);
    await T('F4 EXE');
    await eq('DEL·A', 'D.listas[1].length', 0);
    await X('STAT.c=2;STAT.r=-1;0');
    await T('SHIFT MUL 6 COMMA 7 COMMA 8 SHIFT DIV EXE');
    await eq('lista entera', 'D.listas[3]', [6, 7, 8]);
    await X('STAT.c=3;STAT.r=-1;0');
    await T('OPTN F1 1 2 ADD OPTN F1 1 3 EXE');
    await eq('suma de listas', 'D.listas[4]', [12, 14, 16]);
    await T('EXIT');
    await T('MENU 1 "4→ SHIFT 1 5 SHIFT ADD 1 SHIFT SUB EXE');
    await eq('RUN escribe lista', 'D.listas[5]', [4]);
    await T('MENU 2 CTRL F3 DOWN DOWN F1 3 EXE EXIT');
    await eq('archivo 3', 'Object.keys(D.listas).filter(k=>D.listas[k].length).length', 0);
    await T('CTRL F3 DOWN DOWN F1 1 EXE EXIT');
    await eq('archivo 1', 'D.listas[3]', [6, 7, 8]);
    await lis(1, 1, 2, 3, 4, 5);
    await lis(2, 1, 3, 2, 5, 4);
    await T('CTRL F3 DOWN F2 "10 EXE EXIT F2 3 1');
    await eq('residuos', 'D.listas[10]', [-0.4, 0.8, -1, 1.2, -0.6]);
    await X('D.stat.resid=0;0');
    // errores
    await T('MENU 2');
    for (const [t, a, x, e] of [
      ['vacía', [], [1], 'No Data'],
      ['largos', [1, 2], [1], 'Dim ERROR'],
      ['un punto', [1], [1], 'Ma ERROR'],
      ['x iguales', [2, 2], [1, 3], 'Ma ERROR'],
    ]) {
      await lis(1, ...a);
      await lis(2, ...x);
      await T('MENU 2 F2 3 1');
      ok('error ' + t, (await b.est()).aviso === e, (await b.est()).aviso);
      await T('EXIT');
    }
    // --- estadística avanzada: ejemplos del manual, por teclado
    const av = async (id, k, p, q, t = 'EXE') => {
      await X(`D.stat.av['${id}']=Object.assign(stPAR(),${JSON.stringify(p)});0`);
      await T('MENU 2 F6 F6 ' + k.replace(/^F(\d)/, (_, n) => 'F' + (n - 2)) + ' UP ' + t);
      await lin(id, q);
    };
    await lis(1, 11.2, 10.9, 12.5, 11.3, 11.7);
    await av('t1', 'F3 2 1', { mu0: 11.3 }, [
      'µ    ≠11.3',
      't=0.79593206',
      'p=0.47063601',
      'xσn\uE015=0.61806148',
      'n=5',
    ]);
    await av('z2', 'F3 1 2', { data: 1, s1: Math.sqrt(10) * 1, s2: 1, m1: 1, n1: 10, m2: 0, n2: 1e6 }, []);
    await eq('z2', '[modo.lin[1][1]]', 0.99999950000037499, 1e-9);
    await av('zp1', 'F3 1 3', { p0: 0.5, x: 2048, n: 4040 }, [
      'Prop ≠0.5',
      'z=0.88104348',
      'p=0.37829428',
      '\uE014=0.50693069',
      'n=4040',
    ]);
    await av('zp2', 'F3 1 4', { c: 2, x1: 225, n1: 300, x2: 230, n2: 300 }, [
      'p1   >p2',
      'z=-0.4768216',
      'p=0.68325542',
      '\uE0141=0.75',
      '\uE0142=0.76666666',
      '\uE014=0.75833333',
    ]);
    await X('D.matrices.A=[[1,4],[5,10]];0');
    await av('chi', 'F3 3', {}, ['χ²=0.31746031', 'p=0.57313791', 'df=1']);
    await eq('esperada', 'D.matrices.B.flat()', [1.5, 3.5, 4.5, 10.5]);
    await av('f2', 'F3 4', { data: 1, sx1: Math.sqrt(0.55096981), n1: 5, sx2: 1, n2: 5 }, [
      'F=0.55096981',
      'p=0.57785988',
    ]);
    await lis(1, 1, 1, 1, 1, 2, 2, 2, 2);
    await lis(2, 1, 1, 2, 2, 1, 1, 2, 2);
    await lis(3, 113, 116, 139, 132, 133, 131, 126, 122);
    await av('an', 'F3 5', { many: 2, dep: 3, sr: 5 }, []);
    await eq(
      'ANOVA p (manual)',
      '[modo.M[0][4],modo.M[1][4],modo.M[2][4]]',
      [0.2458019517, 0.04222398836, 2.78169946e-3],
      2e-9,
    );
    await eq('ANOVA tabla', '[...modo.M[0].slice(0,4),...modo.M[3]]', [1, 18, 18, 18 / 9.75, 4, 39, 9.75]);
    await eq('Save Res ANOVA', '[D.listas[6],D.listas[9].length].flat()', [18, 84.5, 420.5, 39, 3]);
    await lis(1, 1, 1, 1, 2, 2, 2, 3, 3, 3);
    await lis(2, 6, 8, 4, 8, 12, 9, 13, 9, 11);
    await av('an', 'F3 5', {}, []);
    await eq('ANOVA 1', 'modo.M.flat()', [2, 362 / 9, 181 / 9, 181 / 37, 0.0549313638607053, 6, 74 / 3, 37 / 9], 1e-9);
    await av('iz1', 'F4 1 1', { data: 1, cl: 95, s: 15, m: 64.3, n: 20 }, ['Left=57.7260809', '\uE010=64.3', 'n=20']);
    await eq('iz1 der', 'modo.lin[1][1]', 70.8739191, 1e-8);
    await av('ip1', 'F4 1 3', { cl: 0.99, x: 600, n: 800 }, ['Left=0.71056582', 'Right=0.78943417', '\uE014=0.75']);
    await av('ip2', 'F4 1 4', { cl: 0.99, x1: 132, n1: 200, x2: 90, n2: 150 }, [
      'Left=-0.0743882',
      'Right=0.1943882',
      '\uE0141=0.66',
      '\uE0142=0.6',
    ]);
    await av('it1', 'F4 2 1', { data: 1, m: 66.3, sx: 8.4, n: 12 }, ['Left=60.9628946', 'n=12']);
    await eq('it1 der', 'modo.lin[1][1]', 71.6371054, 1e-8);
    await av('dnp', 'F5 1 1', { x: 36, s: 2, mu: 35 }, ['p=0.17603266']);
    await av('dnc', 'F5 1 2', { lo: 1, up: 1.5 }, ['p=0.09184805', 'z:Low=1', 'z:Up=1.5']);
    await av('dni', 'F5 1 3', { ar: 0.95 }, ['x=1.64485362']);
    await av('dni', 'F5 1 3', { ar: 0.05, tail: 2 }, ['x:Low=-0.0627067', 'x:Up=0.06270677']);
    await av('dtp', 'F5 2 1', { x: 1, df: 2 }, ['p=0.19245008']);
    await av('dtc', 'F5 2 2', { lo: 1.7, up: 1e99, df: 15 }, ['p=0.0548831', 't:Low=1.7', 't:Up=1ᴇ+99']);
    await av('dcp', 'F5 3 1', { x: 1, df: 1 }, ['p=0.24197072']);
    await av('dcc', 'F5 3 2', { lo: 1, up: 2, df: 3 }, ['p=0.22884525']);
    await av('dfp', 'F5 4 1', { x: 1, nd: 24, dd: 19 }, ['p=0.90782683']);
    await av('dfc', 'F5 4 2', { lo: 0, up: 1e99, nd: 3, dd: 4 }, ['p=1']);
    await lis(1, 0, 1, 2);
    await av('dbp', 'F5 5 1', { nt: 2, p: 0.4 }, []);
    await eq('binomial lista', 'modo.M.flat()', [0.36, 0.48, 0.16]);
    await av('dbp', 'F5 5 1', { data: 1, x: 1, nt: 2, p: 0.4 }, ['p=0.48']);
    await av('dbc', 'F5 5 2', { data: 1, x: 5, nt: 6, p: 0.5, sr: 7 }, ['p=0.984375']);
    await eq('Save Res', 'D.listas[7]', [0.984375]);
    await av('dpp', 'F5 6 1', { mu: 1.5 }, []);
    await eq('Poisson lista', 'modo.M.flat()', [0.2231301601, 0.3346952402, 0.2510214302], 1e-9);
    await av('dpp', 'F5 6 1', { data: 1, x: 2, mu: 1.5 }, ['p=0.25102143']);
    await av('dpc', 'F5 6 2', { data: 1, x: 8, mu: 12 }, ['p=0.15502778']);
    await av('dpc', 'F5 6 2', { mu: 12 }, []);
    await eq('Poisson C.D', 'modo.M[0][0]', 6.144212353e-6, 1e-9);
    await av('dgp', 'F5 7 1', { p: 0.75 }, []);
    await eq('geométrica', 'modo.M.flat()', [0, 0.75, 0.1875]);
    await av('dgp', 'F5 7 1', { data: 1, x: 4, p: 0.75 }, ['p=0.01171875']);
    await av('dgc', 'F5 7 2', { data: 1, x: 3, p: 0.5 }, ['p=0.875']);
    await lis(1, 0.5, 1.2, 2.4, 4, 5.2);
    await lis(2, -2.1, 0.3, 1.5, 2, 2.4);
    await av('tr', 'F3 2 3', { sr: 8 }, [
      't=3.30352727',
      'df=3',
      'a=-1.3774219',
      'b=0.82609846',
      'r=0.88565165',
      'r²=0.78437885',
    ]);
    await eq('Save Res tr', 'D.listas[8].length', 8);
    await av('t2', 'F3 2 2', {}, []);
    await eq(
      'Welch',
      '[modo.lin[1][1],modo.lin[2][1],modo.lin[3][1]]',
      [1.547913693050211, 0.1604138663550109, 7.96154648124368],
      1e-9,
    );
    await av('t2', 'F3 2 2', { pool: true }, []);
    await eq(
      'pooled',
      '[modo.lin[1][1],modo.lin[2][1],modo.lin[3][1]]',
      [1.547913693050211, 0.160232665704059, 8.0],
      1e-9,
    );
    await av('it2', 'F4 2 2', {}, []);
    await eq('intervalo t2', '[modo.lin[0][1],modo.lin[1][1]]', [-0.9034458703448771, 4.583445870344878], 1e-9);
    await av('t1', 'F3 2 1', { mu0: 0 }, [], 'F6');
    ok('DRAW', (await b.est()).modo === 'STAT DIST');
    await T('F1');
    await eq('T en variable', 'D.vars.T-stL1&&0||D.vars.T===STDI.R.g.v', true);
    await T('EXIT CTRL F5');
    ok('G↔T', (await b.est()).modo === '1-Sample tTest');
    await T('CTRL F5');
    ok('G↔T vuelve', (await b.est()).modo === 'STAT DIST');
    await T('EXIT UP F1 CTRL F5');
    ok('G↔T anulado al cambiar', (await b.est()).modo === '1-Sample tTest');
    for (const [id, k, p, e] of [
      ['z1', 'F3 1 1', { s: 0 }, 'Ma ERROR'],
      ['zp1', 'F3 1 3', {}, 'Ma ERROR'],
      ['iz1', 'F4 1 1', { cl: 100 }, 'Ma ERROR'],
      ['iz1', 'F4 1 1', { cl: -1 }, 'Ma ERROR'],
      ['dtp', 'F5 2 1', {}, 'Ma ERROR'],
      ['chi', 'F3 3', { obs: 'Z' }, 'No Data'],
      ['dbp', 'F5 5 1', {}, 'Ma ERROR'],
      ['t2', 'F3 2 2', { l2: 15 }, 'No Data'],
      ['an', 'F3 5', { dep: 3 }, 'Dim ERROR'],
    ]) {
      await X(`D.stat.av['${id}']=Object.assign(stPAR(),${JSON.stringify(p)});0`);
      await T('MENU 2 F6 F6 ' + k.replace(/^F(\d)/, (_, n) => 'F' + (n - 2)) + ' UP EXE');
      ok('error ' + id, (await b.est()).aviso === e, (await b.est()).aviso);
      await T('EXIT');
    }
    await eq(
      'seno con 255 datos',
      '(()=>{const X=Array.from({length:255},(_,i)=>i/3),t=performance.now(),R=stReg("Sin",{X,Y:X.map(x=>3*Math.sin(.7*x+1)+2),F:X.map(()=>1)});window.tSeno=Math.round(performance.now()-t);return R.c})()',
      [3, 0.7, 1, 2],
      1e-7,
    );
    console.log('regresión senoidal con 255 datos, ms:', await b.ev('tSeno'));
    await eq(
      'logística con años',
      '(()=>{try{stReg("Lgstic",{X:[1990,1995,2000,2005,2010,2015],Y:[1,3,8,15,19,20.5],F:Array(6).fill(1)})}catch(e){return e.message}})()',
      'Ma ERROR',
    );
    await eq(
      'logística con x corridas',
      'stReg("Lgstic",{X:[90,95,100,105,110,115],Y:[1,3,8,15,19,20.5],F:Array(6).fill(1)}).c.every(Number.isFinite)',
      true,
    );
    // --- estado viejo o raro, y teclas al azar
    await X('delete D.stat;D.listas={};0');
    await T('MENU 2 F1 1');
    ok('estado viejo', (await b.est()).aviso === 'No Data');
    await T('EXIT');
    await X(
      'D.stat={g:[{t:"Scat",x:1,y:2,f:0,m:0,on:true},{t:"Hist",x:1,y:2,f:0,m:0,on:true},{t:"Sin",x:1,y:2,f:0,m:0,on:false}]};D.listas={1:[1,2,3,4,5],2:[2,3,3,5,9]};0',
    );
    const mal = await b.ev(
      `(()=>{let z=SEM;const r=n=>(z=(z*1103515245+12345)%2147483648)/2147483648*n|0,K='F1 F2 F3 F4 F5 F6 F1 F2 F3 F4 F5 F6 EXE EXE EXE EXE UP DOWN LEFT RIGHT UP DOWN LEFT RIGHT EXIT EXIT DEL AC OPTN VARS SHIFT ALPHA CTRL N0 N1 N2 N3 N4 N5 N1 N2 N3 DOT SUB ADD MUL LPAR RPAR COMMA XTT LN SQ EXP'.split(' '),M={},B=[],lento=[];for(let i=0;i<6000;i++){let k=K[r(K.length)];if(FX.estado().modo==='MENU'){E('ir(STAT);0')}if(i%600===0)E('D.listas={1:[1,2,3,4,5,7],2:[2,3,3,5,9,11],3:[1,2,1,3,1,1]};0');const t=performance.now();try{FX.tecla(k)}catch(e){B.push(i+' '+k+' '+e.stack.slice(0,300))}const d=performance.now()-t;if(d>700)lento.push(k+' '+Math.round(d)+' '+FX.estado().modo);const s=FX.estado();M[s.modo]=(M[s.modo]||0)+1;if(s.aviso==='Error interno')B.push(i+' '+k+' interno '+s.modo)}return{B:B.slice(0,5),lento,M}})()`.replace(
        'SEM',
        process.env.SEM || '12345',
      ),
    );
    console.log(
      'modos visitados al azar:',
      Object.keys(mal.M).length,
      mal.lento.length ? mal.lento : '',
      process.env.VER ? mal.M : '',
    );
    ok('6000 teclas al azar', !mal.B.length, mal.B.join('\n'));
    console.log(b.errs.length ? b.errs : 'sin errores de consola');
    b.fallas += b.errs.length;
    console.log('comprobaciones:', b.n, 'segundos:', (Date.now() - t0) / 1000);
    console.log('fallas: ' + b.fallas);
    await b.fin('ps');
  })
  .catch(e => {
    console.log(e);
    process.exit(1);
  });
