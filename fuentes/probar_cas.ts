// bun probar_cas.ts — casos conocidos. "~" compara numéricamente; "D" verifica que la derivada dé el integrando.
import { CAS as C } from './cas';
let ok = 0,
  bad = 0;
const env = { X: 0.731, Y: 1.37, A: 1.9, B: 0.83, C: 2.21, K: 3, N: 5 };
const val = e => (e.t === 'list' ? e.a.flatMap(val) : e.t === '=' ? [...val(e.l), ...val(e.r)] : C.ev(e, env));
const t = (s, w, m = '=') => {
  let g,
    T = Date.now();
  try {
    const r = C.parse(s).e;
    g = C.str(r);
    let p;
    if (m === '=') p = g === w;
    else if (m === '~') {
      const a = val(r).flat(),
        b = val(C.parse(w).e).flat();
      p = a.length === b.length && a.every((v, i) => v === b[i] || Math.abs(v - b[i]) < 1e-7 * (1 + Math.abs(v)));
    } else {
      if (g.includes('∫')) p = false;
      else {
        const a = C.ev(C.parse('diff(' + g + ',X)').e, env),
          b = C.ev(C.parse(w).e, env);
        p = Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-7;
      }
    }
    if (p) ok++;
    else {
      bad++;
      console.log('MAL', s, '=>', g, '| esperado', w);
    }
  } catch (e) {
    if (e.message === w) ok++;
    else {
      bad++;
      console.log(
        'MAL',
        s,
        '=> ERROR',
        e.casio ? e.message : e.stack.split('\n').slice(0, 4).join(' '),
        '| esperado',
        w,
      );
    }
  }
  T = Date.now() - T;
  if (T > 1500) console.log('LENTO', T, 'ms', s);
};
t('1⌟2+1⌟3', '5÷6');
t('√(12)', '2×√(3)');
t('√(2)×√(6)', '2×√(3)');
t('1÷√(2)', '√(2)÷2');
t('√(-4)', '2×i');
t('i²', '-1');
t('e^(i×π)', '-1');
t('-2²', '-4');
t('1÷2π', '1÷(2×π)');
t('5!', '120');
t('5nCr2', '10');
t('2^100', '1267650600228229401496703205376');
t('sin(π÷3)', '√(3)÷2');
t('tan(π÷2)', 'Ma ERROR');
t('1÷0', 'Ma ERROR');
t('2+×3', 'Syn ERROR');
t('2X+3X', '5×X');
t('ln(e^3)', '3');
t('asin(1÷2)', 'π÷6');
t('sin π', '0');
t('ln(8)', '3×ln(2)');
t('(-8)^(1÷3)', '-2');
t('0.1+0.2', '3÷10');
t('1⌟2⌟3', '5÷3');
t('acos(-1÷2)', '2×π÷3');
t('expand((X+1)^3)', 'X^3+3×X^2+3×X+1');
t('expand((X+Y)²)', 'X^2+2×X×Y+Y^2');
t('expand((X-2)(X+2))', 'X^2-4');
for (const s of [
  'X²-5X+6',
  'X^4-1',
  'X^4+4',
  'X³-Y³',
  'X²-Y²',
  '6X²+X-2',
  'X^3-3X^2+3X-1',
  'X²Y+XY²',
  'A X+B X+A Y+B Y',
  'X^6-1',
  'X^2+2X Y+Y^2-1',
  'X^5-X',
])
  t('factor(' + s + ')', s, '~');
t('factor(X²-5X+6)', '(X-2)×(X-3)');
t('factor(X^4-1)', '(X+1)×(X-1)×(X^2+1)');
t('factor(X³-Y³)', '(X-Y)×(X^2+X×Y+Y^2)');
t('factor(360)', '2^3×3^2×5');
t('rFactor(X²-2)', '(X+√(2))×(X-√(2))');
t('factor(X²-Y²)', '(X+Y)×(X-Y)');
t('simplify((X²-1)÷(X-1))', 'X+1');
t('simplify(sin(X)²+cos(X)²)', '1');
t('simplify((X³-Y³)÷(X-Y))', 'X^2+X×Y+Y^2');
t('simplify(1÷(1+√(2)))', '√(2)-1');
t('combine(1÷X+1÷Y)', '(X+Y)÷(X×Y)');
t('simplify(tan(X)cos(X))', 'sin(X)');
t('simplify(1÷(1+i))', '(1-i)÷2', '~');
t('diff(X^3,X)', '3×X^2');
t('diff(sin(X)²,X)', '2sin(X)cos(X)', '~');
t('diff(ln(X²+1),X)', '2X÷(X²+1)', '~');
t('diff(X^X,X)', 'X^X(ln(X)+1)', '~');
t('diff(X^5,X,3)', '60×X^2');
t('diff(e^(2X),X)', '2×e^(2×X)');
for (const s of [
  'X²',
  '1÷X',
  'sin(X)',
  'X sin(X)',
  'X²e^X',
  'ln(X)',
  'X ln(X)',
  '1÷(X²+1)',
  '1÷(X²-1)',
  'e^X sin(X)',
  'sin(X)²',
  'sin(X)³',
  'cos(X)^4',
  'sin(X)²cos(X)³',
  'X e^(X²)',
  'X³e^(X²)',
  '√(1-X²)',
  '1÷√(4-X²)',
  '√(X²+1)',
  'X÷(X²+1)',
  '1÷(X³+1)',
  '1÷(X²+1)²',
  'tan(X)',
  'tan(X)²',
  '(ln(X))²',
  'ln(X)÷X',
  'atan(X)',
  'X atan(X)',
  'e^√(X)',
  'X√(X+1)',
  '1÷(1+√(X))',
  '1÷cos(X)',
  '1÷sin(X)',
  'X³÷√(X²+1)',
  'cos(X)÷(1+sin(X)²)',
  '(2X+3)^5',
  '1÷(X ln(X))',
  '(X^3+1)÷(X^2-X-2)',
  'sin(3X)cos(2X)',
  '2^X',
  'sinh(X)',
  'X÷(X^4+1)',
  'e^X÷(1+e^X)',
  'X^2 ln(X)',
  'asin(X)',
  '1÷(X²+A²)',
  'e^(-X)cos(2X)',
  'X√(X)',
  '1÷(X²+2X+5)',
  '(X+1)²÷X',
  'X cos(X)²',
  'e^(A X)',
])
  t('∫(' + s + ',X)', s, 'D');
t('∫(e^(-X²),X)', '∫(e^(-X^2),X)');
t('∫(X²,X,0,1)', '1÷3');
t('∫(sin(X),X,0,π)', '2');
t('∫(1÷X,X,1,e)', '1');
t('∫(1÷X²,X,-1,1)', 'Ma ERROR');
t('∫(e^(-X),X,0,∞)', '1');
t('∫(e^(-X²),X,-∞,∞)', '√(π)');
t('∫(1÷(1+X²),X,-∞,∞)', 'π');
t('∫(√(1-X²),X,-1,1)', 'π÷2');
t('∫(A X,X,0,B)', 'A×B^2÷2');
t('∫(1÷X,X,1,∞)', '∞');
t('∫(ln(X),X,0,1)', '-1');
t('lim(sin(X)÷X,X,0)', '1');
t('lim((1+1÷X)^X,X,∞)', 'e');
t('lim((1-cos(X))÷X²,X,0)', '1÷2');
t('lim(1÷X,X,0)', 'Undefined');
t('lim(1÷X,X,0,1)', '∞');
t('lim((2X²+1)÷(X²-3),X,∞)', '2');
t('lim(Abs(X)÷X,X,0,-1)', '-1');
t('lim(X e^(-X),X,∞)', '0');
t('lim(e^X,X,-∞)', '0');
t('lim((X²-A²)÷(X-A),X,A)', '2×A');
t('lim(atan(X),X,∞)', 'π÷2');
t('lim(√(X²+X)-X,X,∞)', '1÷2');
t('lim(sin(X)÷X,X,∞)', '0');
t('lim(ln(X),X,∞)', '∞');
t('lim(1÷X²,X,0)', '∞');
t('lim((1+2÷X)^X,X,∞)', 'e^2');
t('solve(X²-5X+6=0,X)', '{X=2,X=3}');
t('solve(X²+1=0,X)', '{X=-i,X=i}', '~');
t('solve(A X²+B X+C=0,X)', '{X=(-B-√(B²-4A C))÷(2A),X=(-B+√(B²-4A C))÷(2A)}', '~');
t('solve(e^X=5,X)', 'X=ln(5)');
t('solve(ln(X)=2,X)', 'X=e^2');
t('solve(√(X+1)=X-1,X)', 'X=3');
t('solve(X³-2=0,X)', 'X=³√(2)');
t('solve(X^4-5X²+4=0,X)', '{X=-2,X=-1,X=1,X=2}');
t('solve(Abs(X-1)=3,X)', '{X=-2,X=4}');
t('solve(e^(2X)-3e^X+2=0,X)', '{X=0,X=ln(2)}');
t('solve(X=X+1,X)', 'No Solution');
t('solve({X+Y=3,X-Y=1},{X,Y})', '{X=2,Y=1}');
t('solve({X²+Y²=25,X+Y=7},{X,Y})', '{{X=3,Y=4},{X=4,Y=3}}');
t('solve(1÷X=2,X)', 'X=1÷2');
t('solve(X²=2,X)', '{X=-√(2),X=√(2)}');
t('solve(cos(X)=X,X)', 'X=0.739085133215');
t('solve(A X=B,X)', 'X=B÷A');
t('solve(2^X=8,X)', 'X=3');
t('solve(4^X-2^X-2=0,X)', 'X=1');
t('solve((X²-1)÷(X-1)=0,X)', 'X=-1');
t('solve(X^3-X-1=0,X)', '{X=1.32471795724,X=-0.662358978622+0.562279512062×i,X=-0.662358978622-0.562279512062×i}', '~');
t('solve({X+Y+K=6,X-Y=0,K-X=0},{X,Y,K})', '{X=2,Y=2,K=2}');
t('sin(X)=1÷2', 'sin(X)=1÷2');
t('(2X+1=7)-1', '2×X=6');
t('taylor(sin(X),X,5)', 'X^5÷120-X^3÷6+X');
t('diff(tan(2X),X)', '2×(tan(2×X)^2+1)');
t('diff(ln(tan(X)),X)', '(tan(X)^2+1)÷tan(X)');
t('taylor(tan(X),X,3,0)', 'X^3÷3+X');
t('taylor(e^X,X,3)', 'X^3÷6+X^2÷2+X+1');
t('Σ(K²,K,1,10)', '385');
t('Σ(K,K,1,N)', 'N(N+1)÷2', '~');
t('Σ(1÷2^K,K,0,∞)', '2');
t('Σ(1÷K²,K,1,∞)', 'π²÷6', '~');
t('Σ(1÷K,K,1,∞)', 'Ma ERROR');
t('approx(π)', '3.14159265359');
t('subst(X²+1,X=3)', '10');
t('tExpand(sin(2X))', '2sin(X)cos(X)', '~');
t('tCollect(sin(X)cos(X))', 'sin(2X)÷2', '~');
t('collect(A X+B X+1,X)', '(A+B)X+1', '~');
t('tangent(X²,X,1)', '2×X-1');
// ---- ejemplos del manual, capítulo 7 (CAS y ALGEBRA) ----
const M = [
  ['expand((X+2)²)', 'X^2+4×X+4'],
  ['rFactor(X²-3)', '(X+√(3))×(X-√(3))'],
  ['factor(X²-4X+4)', '(X-2)^2'],
  ['solve(A X+B=0)', 'X=-B÷A'],
  ['solve({3X+4Y=5,2X-3Y=-8},{X,Y})', '{X=-1,Y=2}'],
  ['tExpand(sin(A+B))', 'sin(A)cos(B)+cos(A)sin(B)', '~'],
  ['tCollect(sin(A)cos(B))', '(sin(A+B)+sin(A-B))÷2', '~'],
  ['trigToExp(cos(i X))', '(e^X+e^(-X))÷2', '~'],
  ['expToTrig(e^(i X))', 'cos(X)+i×sin(X)'],
  ['simplify(2X+3Y-X+3=Y+X-3Y+3-X)', 'X+3×Y+3=-2×Y+3'],
  ['combine((X+1)÷(X+2)+X(X+3))', '(X^3+5×X^2+7×X+1)÷(X+2)'],
  ['substitute(2X-1,X=5)', '9'],
  ['subst(2X-1,X=5)', '9'],
  ['cExpand(√(2i))', '1+i', '~'],
  ['9^20', '12157665459056928801'],
  ['diff(X^6)', '6×X^5'],
  ['∫(X²)', 'X^3÷3'],
  ['Σ(X²,X,1,10)', '385'],
  ['Π(X²,X,1,5)', '14400'],
  ['taylor(sin(X),X,5,0)', 'X^5÷120-X^3÷6+X'],
  ['arcLen(X²,X,0,1)', 'ln(4√5+8)÷4-ln(2)÷2+√5÷2', '~'],
  ['tanLine(X^3,X,2)', '12×X-16'],
  ['denominator((X+2)÷(Y-1))', 'Y-1'],
  ['numerator((X+2)÷(Y-1))', 'X+2'],
  ['gcd(X+1,X²-3X-4)', 'X+1'],
  ['lcm(X²-1,X²+2X-3)', 'X^3+3×X^2-X-3'],
  ['gcd(12,18)', '6'],
  ['lcm(4,6)', '12'],
  ['rewrite(X+3=5X-X²)', 'X^2-4×X+3=0'],
  ['exchange(3>5X-2Y)', '5×X-2×Y<3'],
  ['eliminate(2X+3Y=5,X,Y=2X+3)', '4×Y-3=5'],
  ['getRight(Y=2X²+3X+5)', '2×X^2+3×X+5'],
  ['invert(2X=Y)', '2×Y=X'],
  ['absExpand(Abs(2X-3)=9)', '2×X-3=9 or 2×X-3=-9'],
  ['andConnect(X>-1,X<3)', '-1<X<3'],
  ['Dim{1,2,3}', '3'],
  ['Min({1,2,3})', '1'],
  ['Min({1,2,3},2)', '{1,2,2}'],
  ['Min({1,2,3},{3,1,2})', '{1,1,2}'],
  ['Max({1,2,3},{3,1,2})', '{3,2,3}'],
  ['Mean({1,2,3})', '2'],
  ['Mean({1,2,3},{3,2,1})', '5÷3'],
  ['Median({1,2,3},{3,2,1})', '3÷2'],
  ['Sum{1,2,3}', '6'],
  ['Prod{2,3,4}', '24'],
  ['Cuml{1,2,3}', '{1,3,6}'],
  ['Percent{1,2,3}', '{50÷3,100÷3,50}'],
  ['ΔList{1,2,4}', '{1,2}'],
  ['StdDev{1,2,4}', '√(21)÷3'],
  ['Variance{1,2,4}', '7÷3'],
  ['Seq(X,X,A,3A,A)', '{A,2×A,3×A}'],
  ['Augment({1,2},{3,4})', '{1,2,3,4}'],
  ['Fill(X,{3,4})', '{X,X}'],
  ['Fill(X,8)', '{X,X,X,X,X,X,X,X}'],
  ['SortA({1,5,3})', '{1,3,5}'],
  ['SortD({1,5,3})', '{5,3,1}'],
  ['SubList({1,2,3,4},2,3)', '{2,3}'],
  ['List→Mat({3,5},{2,4})', '[[3,2][5,4]]'],
  ['List→Vect{3,2}', '[3,2]'],
  ['Dim[[1,2,3][4,5,6]]', '{2,3}'],
  ['Det[[1,2][4,5]]', '-3'],
  ['Norm[[1,2][4,5]]', '√(46)'],
  ['EigVc[[3,4][1,3]]', '[[0.894427191,-0.894427191][0.4472135955,0.4472135955]]', 'M'],
  ['EigVl[[3,4][1,3]]', '{5,1}'],
  ['Rref[[-2,-2,0,-6][1,-1,9,-9][-5,2,4,-4]]', '[[1,0,0,66÷71][0,1,0,147÷71][0,0,1,-62÷71]]'],
  ['Ref[[-2,-2,0,-6][1,-1,9,-9][-5,2,4,-4]]', '[[1,1,0,3][0,1,-9÷2,6][0,0,1,-62÷71]]'],
  ['LU([[6,12,18][5,14,31][3,8,18]],A,B)', '[[6,12,18][0,4,16][0,0,1]]'],
  ['Trn[[1,2][3,4]]', '[[1,3][2,4]]'],
  ['Augment([[1,2][3,4]],[[5,6][7,8]])', '[[1,2,5,6][3,4,7,8]]'],
  ['Ident 2', '[[1,0][0,1]]'],
  ['Fill(X,2,3)', '[[X,X,X][X,X,X]]'],
  ['SubMat([[1,2,3][4,5,6][7,8,9]],2,2,3,3)', '[[5,6][8,9]]'],
  ['Diag[[1,2][3,4]]', '[1,4]'],
  ['Mat→List([[1,2][3,4]],2)', '{2,4}'],
  ['Mat→Vect([[1,2][3,4]],2)', '[2,4]'],
  ['Swap [[1,2][3,4]],1,2', '[[3,4][1,2]]'],
  ['*Row(X,[[1,2][3,4]],1)', '[[X,2×X][3,4]]'],
  ['*Row+(X,[[1,2][3,4]],1,2)', '[[1,2][X+3,2×X+4]]'],
  ['Row+([[1,2][3,4]],1,2)', '[[1,2][4,6]]'],
  ['Dim[1,2,3]', '3'],
  ['CrossP([1,2,3],[4,5,6])', '[-3,6,-3]'],
  ['DotP([1,2,3],[4,5,6])', '32'],
  ['Norm[1,2,3]', '√(14)'],
  ['UnitV[1,2,3]', '[√(14)÷14,√(14)÷7,3×√(14)÷14]'],
  ['Angle([1,2],[3,4])', 'acos(11×√(5)÷25)'],
  ['Augment([1,2],[3,4])', '[1,2,3,4]'],
  ['Vect→List[3,2]', '{3,2}'],
  ['Vect→Mat([3,5],[2,4])', '[[3,2][5,4]]'],
  ['[[1,2][3,4]]×[[1,2][3,4]]', '[[7,10][15,22]]'],
  ['[[1,2][3,4]]⁻¹', '[[-2,1][3÷2,-1÷2]]'],
  ['[[1,2][3,4]]×[1,1]', '[3,7]'],
  ['2×[1,X]+[1,1]', '[3,2×X+1]'],
  ['[[1,2][3,4]]²-Ident 2', '[[6,10][15,21]]'],
  ['{1,2,3}²', '{1,4,9}'],
  ['[1,2,3][2]', '2'],
  ['Det[[A,B][C,K]]', 'A×K-B×C', '~'],
  ['solve(2X+1>7)', 'X>3'],
  ['solve(-2X≥8)', 'X≤-4'],
  ['solve(X²<4)', '-2<X<2'],
  ['solve(X²≥4)', 'X≤-2 or X≥2'],
  ['solve(X²≤0)', 'X=0'],
  ['solve(X²>-1)', 'Always True'],
  ['solve(1÷X>0)', 'X>0'],
  ['solve(Abs(X-1)<3)', '-2<X<4'],
  ['-2×(X>3)', '-2×X<-6'],
  ['Fill(X,{3', '{X}'],
  ['CrossP([1,2],[3,4])', 'Dim ERROR'],
  ['1<X or X>5', '1<X or X>5'],
];
for (const [a, b, m] of M) {
  if (m === 'M') {
    const x = C.parse(a).e.a.map(C.num),
      y = C.parse(b).e.a.map(C.num);
    if (x.every((v, i) => Math.abs(v - y[i]) < 1e-9)) ok++;
    else {
      bad++;
      console.log('MAL', a, x);
    }
  } else t(a, b, m);
}
// memoria de ecuaciones, asignaciones y modo ALGEBRA (sin simplificar)
const E = { $eqn: ['4×X=8', '4×X÷4=8÷4', '6×X-15=X-7'], S: C.parse('2X+1').e, Q: C.parse('[[1,2][X,Y]]').e };
const u = (s, w, m: boolean | 'alg' = 'alg') => {
  let g;
  try {
    g = C.str(C.parse(s, m, E).e);
  } catch (e) {
    g = e.casio ? e.message : e.stack;
  }
  if (g === w) ok++;
  else {
    bad++;
    console.log('MAL ALG', s, '=>', g, '| esperado', w);
  }
};
u('eqn(3)+15', '6×X=X+8', false);
u('rclEqn(1)', '4×X=8');
u('eqn(1)÷4', '4×X÷4=8÷4');
u('simplify(eqn(2', 'X=2');
u('eqn(9)', 'Undefined');
u('rclAllEqn', '{4×X=8,4×X÷4=8÷4,6×X-15=X-7}');
u('2X+3-5X+8Y', '2×X+3-5×X+8×Y');
u('arrange(2X+3-5X+8Y)', '-5×X+2×X+8×Y+3');
u('replace(3X+2S)', '3×X+2×(2×X+1)');
u('S', '2×X+1');
u('3S', '3×S');
u('3S', '3×(2×X+1)', false);
u('eqn(3)-X', '6×X-15-X=X-7-X');
u('rewrite(X+3=5X-X²)', 'X+3-5×X+X^2=0');
u('X+X', 'X+X');
u('-(X+1)', '-(X+1)');
u('X÷(-2)', 'X÷(-2)');
u('expand(3(X+2))', '3×X+3×2');
u('expand((X+1)^3)', 'X^3+3×X^2×1+3×X×1^2+1^3');
u('expand((X+2)(X+3))', 'X×X+X×3+2×X+2×3');
u('expand((X+2)^2)', 'X^2+2×X×2+2^2');
u('expand((X-2)^2)', 'X^2+2×X×-2+(-2)^2');
u('simplify(expand((X+2)^3))', 'X^3+6×X^2+12×X+8');
u('Q[2,1]', 'X', false);
u('(X>2)×(-3)', 'X×-3<2×-3');
u('√(4X)=2', '√(4×X)=2');
{
  const r = C.parse('M→A[1,2]');
  if (r.to === 'A' && C.str(C.setIdx(E.Q, r.idx, r.e)) === '[[1,M][X,Y]]') ok++;
  else {
    bad++;
    console.log('MAL asignar elemento');
  }
  let e;
  try {
    C.parse('2+×3');
  } catch (z) {
    e = z;
  }
  if (e.pos === 2) ok++;
  else {
    bad++;
    console.log('MAL posición', e.pos);
  }
}
{
  const v = (s, w, K = 1) => {
    let g;
    try {
      g = C.ev(C.parse(s, true).e, env, K);
    } catch (z) {
      g = [NaN, z.message];
    }
    if (Math.abs(g[0] - w) < 1e-6) ok++;
    else {
      bad++;
      console.log('MAL num', s, g, w);
    }
  };
  v('sin(30°)', 0.5);
  v('90°', 90, Math.PI / 180);
  v('2°15\'18"', 2.255);
  v('Arg(3+4i)', Math.atan2(4, 3));
  v('ImP(3+4i)', 4);
  v('d²/dx²(X^3,2)', 12);
  v('1⌟15⌟16+37⌟9', 871 / 144);
}
C.OPC.real = true;
u('solve(X²+1=0)', 'No Solution', false);
C.OPC.real = false;
console.log(
  'sin X=1/2:',
  C.str(C.parse('solve(sin(X)=1÷2,X)').e),
  '| cos²+sin:',
  (() => {
    try {
      return C.str(C.parse('solve(sin(X)=cos(X),X)').e);
    } catch (e) {
      return e.message;
    }
  })(),
);
console.log(ok, 'bien,', bad, 'mal');
