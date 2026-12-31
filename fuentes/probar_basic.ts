// bun probar_basic.ts — pruebas del intérprete de Casio Basic con un host falso.
import { BASIC as B } from './basic';
let bien = 0,
  mal = 0;
function host(o: any = {}) {
  const s = [],
    h: any = {
      s,
      vars: {},
      ans: 0,
      angulo: 1,
      listas: { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] },
      matrices: {},
      teclas: [],
      progs: {},
      print: t => s.push(t),
      printDer: t => s.push('>' + t),
      locate: (c, f, t) => s.push(`@${c},${f},${t}`),
      cls: () => s.push('CLS'),
      getkey: () => h.teclas.shift() || 0,
      programa: n => (h.progs[n] === undefined ? null : h.progs[n]),
      ventana: { xmin: -6.3, xmax: 6.3, xscl: 1, ymin: -3.1, ymax: 3.1, yscl: 1 },
      formatoModo: (m, n) => s.push(m + n),
      formato: v => String(+v.toPrecision(10)),
    };
  const g: any = {};
  h.puntos = 0;
  for (const k of ['cls', 'linea', 'circulo', 'texto', 'vertical', 'horizontal', 'mostrar'])
    g[k] = (...a) => s.push(k + '(' + a.map(x => (typeof x === 'number' ? +x.toPrecision(8) : x)) + ')');
  g.punto = (x, y, m) => {
    h.puntos++;
    if (!o.mudo) s.push(`punto(${+x.toFixed(6)},${+y.toFixed(6)},${m})`);
  };
  g.funcion = f => s.push('f(2)=' + f(2));
  h.grafico = g;
  return Object.assign(h, o);
}
function corre(src, o: any = {}, ent = []) {
  // devuelve la salida como texto, con el error al final si lo hay
  const h = host(o),
    ev = [];
  ent = ent.slice();
  let r = null,
    err = null;
  try {
    const g = B.ejecutar(B.compilar(src), h);
    let x = g.next();
    while (!x.done) {
      ev.push(x.value);
      if (ev.length > (o.max || 5000)) throw new Error('demasiados eventos');
      if (x.value.t === 'input') {
        h.s.push('?' + x.value.texto + '/' + x.value.variable + (x.value.error ? '!' + x.value.error : ''));
        if (!ent.length) throw new Error('sin entradas');
        x = g.next(ent.shift());
      } else {
        if (x.value.t === 'pausa') h.s.push('◢');
        x = g.next();
      }
    }
    r = x.value;
  } catch (e) {
    err = e;
    if (!e.casio) throw e;
    h.s.push(`${e.message}@${e.programa ? e.programa + ':' : ''}${e.linea}`);
  }
  return { h, ev, r, err, s: h.s.join('|') };
}
const di = (ok, n, g, w) => {
  if (ok) bien++;
  else {
    mal++;
    console.log('MAL', JSON.stringify(n), '\n   dio     ', g, '\n   esperado', w);
  }
};
const t = (src, w, o?: any, ent?: any) => {
  let g;
  try {
    g = corre(src, o, ent).s;
  } catch (e) {
    g = e.stack.split('\n').slice(0, 3).join(' ');
  }
  di(g === w, src, g, w);
};
const v = (ex, w, o?: any) => {
  let g;
  try {
    const c = corre(ex, o);
    g = c.err ? c.err.message : c.r.ultimo;
  } catch (e) {
    g = e.stack.split('\n').slice(0, 3).join(' ');
  }
  di(
    typeof w === 'number'
      ? typeof g === 'number' && Math.abs(g - w) <= 1e-9 * Math.max(1, Math.abs(w))
      : JSON.stringify(g) === JSON.stringify(w),
    ex,
    g,
    w,
  );
};

// expresiones
const V = () => ({ vars: { A: 3, B: 4, X: 2, Y: 5, r: 7, θ: 9 } });
for (const [e, w] of Object.entries({
  '-2²': -4,
  '1÷2π': 1 / (2 * Math.PI),
  '2+3×4': 14,
  '2^3^2': 512,
  '2^-1': 0.5,
  '(1+2)(3+4': 21,
  '2AB': 24,
  'A÷2B': 3 / 8,
  'AB²': 48,
  'A⁻¹': 1 / 3,
  '5!': 120,
  '3!²': 36,
  '5nCr2': 10,
  '5nPr2': 20,
  '2×5nCr2': 20,
  '1⌟2+1⌟3': 5 / 6,
  '1⌟2⌟3': 5 / 3,
  '√16': 4,
  '√(9)+1': 4,
  '√2X': 2,
  '2√9': 6,
  '³√-27': -3,
  '3ˣ√8': 2,
  '(-8)^(1⌟3)': -2,
  '1.5ᴇ3': 1500,
  'ᴇ-2': 0.01,
  '2ᴇ-3X': 0.004,
  '-A²': -9,
  '2--3': 5,
  '2×-3': -6,
  'e^1': Math.E,
  'ln e': 1,
  'log 1000': 3,
  rθ: 63,
  'sin π': 0,
  'sin (π÷2)': 1,
  'cos (π÷3)=.5': 1,
  'Int -2.5': -2,
  'Intg -2.5': -3,
  'Frac 2.75': 0.75,
  'Int (.1×3÷.1)': 3,
  'Abs -4': 4,
  'Rnd(1÷3)': 0.3333333333,
  '.1+.2=.3': 1,
  '1-.9-.1': 0,
  'A=3': 1,
  'A≠3': 0,
  'A<>3': 0,
  'A<=3 And B>=5': 0,
  'A=3 Or B=9': 1,
  'Not A=3': 0,
  'Not 0 And 1': 1,
  'A>2 And B>2 Or 0': 1,
  '1 Xor 1': 0,
  '4*2/8': 1,
  '3+4i-4i': 3,
  'Abs (3+4i)': 5,
  'i²': -1,
  'Sum {1,2,3}': 6,
  'Sum Seq(K²,K,1,10,1)': 385,
  'Min({4,2,8})': 2,
  'Max(3,7)': 7,
  'Max({1,9})+1': 10,
  'Mean({1,2,3,6})': 3,
  'Median({3,1,2})': 2,
  'Prod {2,3,4}': 24,
  'Sum ({1,2}×{3,4})': 11,
  'Sum (2{1,2})': 6,
  'd/dx(X³,2)': 12,
  '∫(X²,0,3)': 9,
  'Σ(K,K,1,100)': 5050,
  'Solve(X²=2,1)': Math.SQRT2,
  'Det [[1,2][3,4]]': -2,
  Xmax: 6.3,
  '1÷0': 'Ma ERROR',
  '√-1': 'Ma ERROR',
  '0^0': 'Ma ERROR',
  'ln 0': 'Ma ERROR',
  '70!': 'Ma ERROR',
  '10^100': 'Ma ERROR',
  'tan (π÷2)': 'Ma ERROR',
  '2+×3': 'Syn ERROR',
  '1.5!': 'Ma ERROR',
  'List 1[3]': 'Dim ERROR',
  '{1,2}+{1,2,3}': 'Dim ERROR',
  x: 'Syn ERROR',
  '(1+2))': 'Syn ERROR',
  'sin(1,2)': 'Syn ERROR',
  '[[1,2][2,4]]⁻¹': 'Ma ERROR',
  '(1+i)²': [0, 2],
  '1÷(1+i)': [0.5, -0.5],
}))
  v(e, w, V());
v('sin 30', 0.5, { angulo: Math.PI / 180 });
v('tan 90', 'Ma ERROR', { angulo: Math.PI / 180 });
v('sin⁻¹ 1', 90, { angulo: Math.PI / 180 });
v('√-4', [0, 2], { complejo: true });
v('Deg:cos 60', 0.5);
v('Gra:sin 100', 1);
v('Rad:sin 1', Math.sin(1));
v('5:Ans+1', 6);
v('5\n6→A', null);
v('('.repeat(80) + '1', 'Ne ERROR');

// salida, entrada, asignación
t('"HOLA"\n5◢\n2→A◢', 'HOLA|>5|◢|>2|◢');
t('"A:B"◢:"C"', 'A:B|◢|C');
t("1→A ' comentario \"x\n' otro\nA◢", '>1|◢');
t('"BASE"?→A\n?→B\nA×B◢', '?BASE/A|?/B|>6|◢', {}, ['1+1', '3']);
t('?→A:A◢', '?/A|?/A!Syn ERROR|?/A!Ma ERROR|>7|◢', {}, ['2+', '1÷0', '7']);
t('9→A:?→A:A◢', '?/A|>9|◢', {}, ['']);
t('{1,2,3}→List 1\n"X"?→List 1[2]\nList 1◢\nDim List 1◢', '?X/List 1[2]|>{1,8,3}|◢|>3|◢', {}, ['8']);
t('?→List 2:Sum List 2◢', '?/List 2|>6|◢', {}, ['{1,2,3}']);
t('Orange "A"\n1→D\nD=1⇒Green "B"\nD=2⇒Blue "C"\nIf D=1\nThen Orange "D"\nIfEnd\nGreen 5◢', 'A|B|D|>5|◢'); // colores de la CFX
{
  const F = { ƒ1: 'X²+Y', ƒ2: '2ƒ1' };
  t('3→X:1→Y:ƒ1→Z:Z◢:fn2◢', '>10|◢|>20|◢', { leeForm: (c, n) => F[c + n] });
  t('ƒ3→Z', 'Var ERROR@1', { leeForm: (c, n) => F[c + n] });
}
t('1→A\n0→N\nA=1⇒While N<3\nN+1→N\nN◢\nA=1⇒WhileEnd\n"F"', '>1|◢|>2|◢|>3|◢|F'); // While y WhileEnd detrás de ⇒
t('1->A~C:A+B+C◢', '>3|◢');
t('3→Dim List 1:5→List 1[4]:List 1◢:7→List 1[9]', '>{0,0,0,5}|◢|Dim ERROR@1');
t(
  '{2,3}→Dim Mat A\n5→Mat A[2,3]\nMat A◢\nDim Mat A◢\nMat A[1+1,3]◢\nMat A[3,1]',
  '>[[0,0,0][0,0,5]]|◢|>{2,3}|◢|>5|◢|Dim ERROR@6',
);
t('[[2,1][1,1]]→Mat B:Mat B×Mat B⁻¹→Mat C:Mat C◢:Trn [[1,2]]◢:Mat B²◢', '>[[1,0][0,1]]|◢|>[[1][2]]|◢|>[[5,3][3,2]]|◢');
t('1+2i◢:-i◢', '>1+2i|◢|>-i|◢');
t('{3,1,2}→List 1:{9,8,7}→List 2:SortA(List 1,List 2):List 2◢:Fill(4,List 1):List 1◢', '>{8,7,9}|◢|>{4,4,4}|◢');
t('Seq(X²,X,1,3,1)→List 1:X◢:List 1', '>0|◢|>{1,4,9}');

// control
t('If 1=1:Then "S":Else "N":IfEnd', 'S');
t('If 1=2\nThen "S"\nElse "N"\nIfEnd\n"F"', 'N|F');
t('If 0:Then "S":IfEnd:"F"', 'F');
t('If 1 Then "S":IfEnd', 'S');
t(
  'For 1→I To 3\nFor I→J To 3\nIf I=J\nThen I◢\nElse If J=3\nThen "J3"\nIfEnd\nIfEnd\nNext\nNext\nI',
  '>1|◢|J3|>2|◢|J3|>3|◢',
);
t('For 0→X To 1 Step .1:Next:X◢', '>1.1|◢');
t('For 5→I To 1 Step -2:I◢:Next', '>5|◢|>3|◢|>1|◢');
t('For 2→I To 1:"NO":Next:"F"', 'F');
t('For 1→I To 2 Step 0:Next', 'Ma ERROR@1');
t('For 1→I To 9:I=3⇒Break:Next:I◢', '>3|◢');
t('0→A\nWhile A<3\nA+1→A\nA=2⇒Break\nWhileEnd\nA◢', '>2|◢');
t('0→A:Do:A+1→A:LpWhile A<5:A◢', '>5|◢');
t('Do:While 1:Break:WhileEnd:"X":Break:LpWhile 1:"F"', 'X|F');
t('1→A\nLbl 1\nA+1→A\nA<5⇒Goto 1\nA◢', '>5|◢');
t('For 1→I To 9:While 1:If I=2:Then Goto A:IfEnd:Break:WhileEnd:Next:Lbl A:I◢:For 1→I To 2:Next:I◢', '>2|◢|>3|◢');
t('Goto 2:For 1→I To 3:Lbl 2:Next', 'Syn ERROR@1');
t('-1→A:Isz A:"NO":"SI"', 'SI');
t('5→A:Isz A:"NO":"SI"', 'NO|SI');
t('3→A:Lbl 1:"V":Dsz A:Goto 1:"F"', 'V|V|V|F');
t('0=1⇒1=1⇒"X"◢\n"F"', 'F');
t('1=1⇒0=1⇒"X"\n"F"', 'F');
t('1⇒1⇒"X"\n"F"', 'X|F');
t('0⇒If 1:Then "X":IfEnd:"F"', 'F');
t('If 1:Then 0⇒"A":Else "B":IfEnd:"F"', 'F');
t('1→A:If 1:Then Dsz A:Else "B":IfEnd:"F"', 'F');
t('"A":Stop:"B"', 'A');
t('"A":Return:"B"', 'A');
t('Ans◢', '>8|◢', { ans: 8 });
t('Prog "S"\nA◢', 'S|>4|◢', { progs: { S: '"S":4→A:Return:"NO"' } });
t('For 1→I To 2:Prog "S":Next:"F"', 's|s|F', { progs: { S: 'For 1→J To 3:Next:"s"' } });
t('Prog "S":"NO"', 'S', { progs: { S: '"S":Stop' } });
t('\nProg "Z"', 'Go ERROR@2');
t('Prog "S"', 'Ne ERROR@S:1', { progs: { S: 'Prog "S"' } });
t('1\nProg "S"', 'Ma ERROR@S:3', { progs: { S: '1\n2\n1÷0' } });
t('Prog "S"', 'Syn ERROR@S:2', { progs: { S: '1\n2+' } });
// errores con número de línea
t('1\n2\n1÷0\n4', 'Ma ERROR@3');
t('1\nGoto 7', 'Go ERROR@2');
t('1\nIf 1\n2', 'Syn ERROR@3');
t('1\nIf 1\nThen 2', 'Syn ERROR@2');
t('Next', 'Syn ERROR@1');
t('For 1→I To 2:WhileEnd', 'Syn ERROR@1');
t('\n\nBreak', 'Syn ERROR@3');
t('\n"abc', 'Syn ERROR@2');
t('5 "A"', 'Syn ERROR@1');
t('1→A:Else:2', 'Syn ERROR@1');
t('Locate 22,1,"A"', 'Arg ERROR@1');
t('While 1:1', 'Syn ERROR@1');
t('1\r\n1÷0', 'Ma ERROR@2');
t('{1}→A', 'Arg ERROR@1');
// pantalla, teclas y gráficos
t('ClrText:Locate 2,3,"AB":Locate 1,1,1÷4', 'CLS|@2,3,AB|@1,1,0.25');
t('Do:Getkey→K:LpWhile K=0:K◢', '>31|◢', { teclas: [0, 0, 31] });
t('While Getkey≠47:WhileEnd:"F"', 'F', { teclas: [0, 0, 47] });
di(
  corre('While Getkey=0:WhileEnd', { teclas: [0, 0, 47] }).ev.filter(e => e.t === 'espera').length === 3,
  'espera por cada lectura',
  '',
  3,
);
t('Fix 3:Sci 4:Norm:Norm 2', 'Fix3|Sci4|Norm1|Norm2');
t(
  'ViewWindow 0,126,1,0,62,1:Cls:Plot 1,2:Plot 3,4:Line:PxlOn 63,1:PlotChg 5,5:PlotOff 1,1:Text 1,2,"T"◢:"F"',
  'cls()|cls()|punto(1,2,1)|punto(3,4,1)|linea(1,2,3,4)|punto(0,0,1)|punto(5,5,-1)|punto(1,1,0)|texto(1,2,T)|mostrar()|◢|F',
);
t(
  '8→X:3→A:Graph Y=AX²:F-Line 0,0,1,1:Circle 0,0,2:Vertical 1:Horizontal 2:X◢',
  'f(2)=12|linea(0,0,1,1)|circulo(0,0,2)|vertical(1)|horizontal(2)|mostrar()|>8|◢',
);
t('Graph Y=√(1-X)', 'f(2)=NaN|mostrar()');
t('AxesOff:1→Xmin:Xmin◢', '>1|◢');

// órdenes, variables y dibujos que resuelve el host
{
  const D = {
      'F Start': 1,
      Σx: 6,
      n: 3,
      'F Result': [
        [1, 2],
        [3, 4],
      ],
    },
    F = { Y1: 'X²', Y2: 'Y₁+1', Y3: 'Y₃', r1: '2θ', Xt1: 'cos T' };
  const M = () => {
    const s = [],
      h: any = {
        orden: (n, a) => {
          h.s.push(n + '(' + a.map(x => (x.lista ? 'L' + x.lista : x)) + ')');
          return n === 'DrawDyna' ? [250, null][Symbol.iterator]() : undefined;
        },
        opcion: o => h.s.push(o),
        lee: n => D[n],
        pone: (n, v) => h.s.push(n + '=' + v),
        formula: (c, n, t) => h.s.push(c + (n || '') + ':' + t),
        leeForm: (c, n) => F[c + n],
        normal: (n, x) => n + x,
        estima: (q, x) => x * 10,
        vars: { X: 3, T: 0, θ: 2 },
      };
    return h;
  };
  const T = (src, w, ent?: any) => {
    const m = M(),
      c = (() => {
        const o = { ...m };
        const r: any = {};
        Object.assign(r, o);
        return r;
      })();
    const s0 = [];
    c.orden = (n, a) => {
      s0.push(n + '(' + a.map(x => (x.lista ? 'L' + x.lista : x)) + ')');
      return n === 'DrawDyna' ? [250, null][Symbol.iterator]() : undefined;
    };
    c.opcion = o => s0.push(o);
    c.pone = (n, v) => s0.push(n + '=' + v);
    c.formula = (q, n, t) => s0.push(q + (n || '') + ':' + t);
    c.print = t => s0.push(t);
    c.printDer = t => s0.push('>' + t);
    c.normal = (n, x) => x * 2;
    let e = '';
    try {
      const r = corre(src, c, ent);
      if (r.err) e = r.err.message;
    } catch (x) {
      e = x.stack.split('\n')[0];
    }
    const g = [...s0, ...(e ? [e] : [])].join('|');
    di(g === w, src, g, w);
  };
  T('DrawGraph:Y=Type:G SelOn 1+1:"X²"→Y₁₂:"2aₙ"→aₙ₊₁', 'DrawGraph()|Y=Type|G SelOn(2)|Y12:X²|aₙ₊₁:2aₙ');
  T(
    'S-Gph1 DrawOn,Scatter,List 1,List 2,1,Square:LinearReg List 1,List 2:DrawWeb aₙ₊₁,5:D Var A',
    'S-Gph1(DrawOn,Scatter,L1,L2,1,Square)|LinearReg(L1,L2)|DrawWeb(aₙ₊₁,5)|D Var(A)',
  );
  T('2Σx+n◢:F Result→Mat A:Mat A[2,1]◢:5→F Start:F Start◢', '>15|>3|F Start=5|>1');
  T('Y₁+1◢:2Y₂◢:r₁◢:Xt₁◢', '>10|>20|>4|>1');
  T('Y₃◢', 'Ne ERROR');
  T('Y₄◢', 'Var ERROR');
  T('Ρ(3)◢:5ŷ+1◢:2x̂◢', '>6|>51|>20');
  T('DrawDyna:"F"', 'DrawDyna()|F');
  T('ViewWindow 0,1,1,0,1,1,0,6,.1', 'Tθmin=0|Tθmax=6|Tθptch=0.1');
  T('DrawWeb', 'Syn ERROR');
  T('Scatter', 'Syn ERROR');
  T('"X"→A', 'Syn ERROR');
  T('Send(A)', 'Com ERROR');
  T('Receive(List 1)', 'Com ERROR');
  di(
    corre('DrawDyna', { orden: () => [250, null][Symbol.iterator]() })
      .ev.map(e => e.t + (e.ms || ''))
      .join() === 'demora250,pausa',
    'esperas de DrawDyna',
    '',
    '',
  );
}
t('DrawGraph', 'No Disponible@1');
t('Σx→A', 'No Disponible@1');
t('1→F Start', 'No Disponible@1');
t('Graph r=θ', 'No Disponible@1');
t('Graph X=2', 'vertical(2)|mostrar()');
t('PxlTest(1,1)', 'No Disponible@1');
t('Eng:5→A:Mcl:A◢', 'Eng|>0|◢'); // un host sin esos modos
t(
  '[[1,2][3,4]]→Mat A:Swap A,1,2:*Row 2,A,1:*Row+ 10,A,2,1:Row+ A,1,2:Mat A◢:Swap A,1,3',
  '>[[16,28][17,30]]|◢|Dim ERROR@1',
);
t('List→Mat({1,2},{3,4})◢:Mat→List([[1,2][3,4]],2)◢:Percent {1,3}◢', '>[[1,3][2,4]]|◢|>{2,4}|◢|>{25,75}|◢');
t('FMin(X²-2X,0,5)◢:FMax(sin X,0,3)[1]', 'Syn ERROR@1');
t('FMin(X²-2X,0,5)◢', '>{1,-1}|◢');
t('Pol(3,4)◢', '>{5,0.927295218}|◢');
v('d²/dx²(X³,2)', 12);
v('Deg:sin ((π÷2)ʳ)', 1);
v('sin (30°)', 0.5);
v('cos (200ᵍ)', -1);
v('{1,2}→List 1:Percent {1,2,3}+{0,0}', 'Dim ERROR');

// ejemplos
t(B.EJEMPLOS.QUAD, 'CLS|AX²+BX+C=0|?A/A|A NO PUEDE SER 0|?A/A|?B/B|?C/C|X1=|>2|◢|X2=|>3|◢|FIN', {}, [
  '0',
  '1',
  '-5',
  '6',
]);
t(B.EJEMPLOS.QUAD, 'CLS|AX²+BX+C=0|?A/A|?B/B|?C/C|COMPLEJAS: P±Qi|P=|>-1|◢|Q=|>2|◢|FIN', {}, ['1', '2', '5']);
t(B.EJEMPLOS.QUAD, 'CLS|AX²+BX+C=0|?A/A|?B/B|?C/C|RAIZ DOBLE X=|>1|◢|FIN', {}, ['1', '-2', '1']);
{
  const az = Math.random;
  Math.random = () => 0.415;
  t(
    B.EJEMPLOS.ADIVINA,
    'CLS|PENSE UN NUMERO|DEL 1 AL 100|?TU NUMERO/X|ES MENOR|?TU NUMERO/X|ES MAYOR|?TU NUMERO/X|CLS|@1,2,ACERTASTE! ERA|@16,2,42|@1,4,INTENTOS:|@11,4,3|@1,6,MUY BIEN!',
    {},
    ['50', '25', '42'],
  );
  Math.random = az;
}
{
  const c = corre(B.EJEMPLOS.SIERPIN, { mudo: true }, ['2000']);
  di(!c.err && c.h.puntos === 1990 && c.ev.some(e => e.t === 'tick'), 'SIERPIN', c.h.puntos + ' ' + c.err, 1990);
}
{
  const c = corre(B.EJEMPLOS.PENDULO, { mudo: true }, ['1', '5']),
    y = c.h.vars['θ']; // 4 períodos lineales de un péndulo de 5°: fase real adelantada en 1/(1+θ0²/16)
  const a = (5 * Math.PI) / 180,
    w = a * Math.cos(8 * Math.PI * (1 - (a * a) / 16));
  di(!c.err && c.h.puntos === 127 && Math.abs(y - w) < 1e-4 * a, 'PENDULO', y + ' ' + c.err, w);
}
for (const [n, s] of Object.entries<string>(B.EJEMPLOS))
  for (const m of s.matchAll(/"([^"]*)"/g))
    di(m[1].length <= 21 && !/[ÁÉÍÓÚÑ]/.test(m[1]), n, m[1], 'hasta 21 caracteres sin acentos');
// rendimiento
for (const [n, s] of [
  ['For vacío', 'For 1→I To 100000:Next'],
  ['For con cuentas', '0→S:For 1→I To 100000:S+sin I×I²÷3→S:If Frac (I÷2)=0:Then S-1→S:IfEnd:Next:S'],
]) {
  const T = performance.now(),
    c = corre(s);
  const d = performance.now() - T;
  di(!c.err && d < 1000, n, d, '< 1000 ms');
  console.log(n + ', 100000 vueltas:', d.toFixed(0), 'ms,', c.ev.length, 'ticks');
}
console.log(bien, 'bien,', mal, 'mal');
process.exitCode = mal ? 1 : 0;
