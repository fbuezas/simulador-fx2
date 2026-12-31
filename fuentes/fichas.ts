// fichas.ts — programas ↔ códigos de la calculadora y archivos .cat. FICHA.partir, aBytes, deBytes, aCat, deCat.
// Códigos con los que la calculadora guarda y transmite cada comando de un programa: código hexadecimal, texto del simulador y,
// si es distinto de \texto, sus nombres en los archivos .cat. Los códigos 20–7E son ASCII. ↵ es el fin de renglón.
// Los números salen de la documentación de Cahute (https://cahuteproject.org), tabla de las calculadoras anteriores a la fx-9860G.
import type { ErrorCasio } from './tipos';
const FICHAS =
  `1|f|\\femto|\\fempto¦2|p|\\pico¦3|n|\\nano¦4|μ|\\micro¦5|m|\\milli¦6|k|\\kilo¦7|M|\\Mega¦8|G|\\Giga¦9|T|\\Tera¦a|P|\\Peta¦b|E|\\Exa¦c|◢|\\Disp¦d|↵|
¦e|→|\\->¦f|ᴇ|\\EE¦10|≤|\\<=¦11|≠|\\<>¦
12|≥|\\>=¦13|⇒|\\=>¦14|f₁|\\f1¦15|f₂|\\f2¦16|f₃|\\f3¦17|f₄|\\f4¦18|f₅|\\f5¦19|f₆|\\f6¦80|Pol(¦81|sin ¦82|cos ¦83|tan ¦84|h|\\Hex>¦85|ln |\\In |\\ln ¦86|√|\\sqrt¦87|-|\\(-)¦88|nPr¦89|+|+¦
8a|xnor¦8b|²|\\x^2¦8c|🢒DMS|\\Dms¦8d|∫(|\\Integral(¦8e|Mod|\\Mo¦8f|Σx²|\\Sumx2¦91|asin ¦92|acos ¦93|atan ¦94|d|\\Dec>¦95|log ¦96|³√|\\curt¦97|Abs ¦98|nCr¦99|-|-¦9a|Xor|\\xor¦
9b|⁻¹|\\x^-1¦9c|°|\\Deg>¦9e|Med¦9f|Σx|\\Sumx¦a0|Rec(¦a1|sinh ¦a2|cosh ¦a3|tanh ¦a4|o|\\Oct>¦a5|e^|\\e^x¦a6|Int ¦a7|Not |\\ Not ¦a8|^|^¦a9|×|*¦aa|Or|\\or¦ab|!|!¦ac|ʳ|\\Rad>|\\rad>¦
ad|minY¦ae|minX¦af|n|\\Cnt¦b1|asinh ¦b2|acosh ¦b3|atanh ¦b4|b|\\Bin>¦b5|10^|\\10^x¦b6|Frac ¦b7|Neg ¦b8|ˣ√|\\xrt¦b9|÷|/¦ba|And|\\and¦bb|⌟|\\ab/c¦bc|ᵍ|\\Gra>¦bd|maxY¦be|maxX¦
bf|Σy²|\\Sumy2¦c0|Ans¦c1|Ran# |\\Ran#¦c2||\\Meanx¦c3||\\Meany¦c4|xσn|\\Sdx¦c5|xσn|\\Sdxn¦c6|yσn|\\Sdy¦c7|yσn|\\Sdyn¦c8|a|\\Ra¦c9|b|\\Rb¦ca|ｒ|\\Cor¦cb||\\Eox¦cc|ŷ|\\Eoy¦cd|r¦
ce|θ|\\theta¦cf|Σy|\\Sumy¦d0|π|\\Pi¦d1|Cls¦d2|Mcl¦d3|Rnd¦d4|Dec¦d5|Hex¦d6|Bin¦d7|Oct¦d8|Scl¦d9|Norm |\\Norm¦da|Deg¦db|Rad¦dc|Gra¦dd|Eng¦de|Intg |\\Intg¦df|Σxy|\\Sumxy¦e0|Plot ¦
e1|Line|\\Line ¦e2|Lbl ¦e3|Fix ¦e4|Sci ¦e8|Dsz ¦e9|Isz ¦ea|Factor ¦eb|ViewWindow |\\Range |\\ViewWindow ¦ec|Goto |\\Goto¦ed|Prog ¦ee|Graph Y=¦ef|Graph ∫(|\\Graph Integral |\\Graph Integral¦f0|Graph Y>¦
f1|Graph Y<¦f2|Graph Y≥|\\Graph Y>=¦f3|Graph Y≤|\\Graph Y<=¦f4|Graph r=¦f5|Graph(X,Y)=(|\\Graph (X,Y)=(¦f6|,¦fb|Ρ(|\\ProbP(¦fc|Ԛ(|\\ProbQ(¦fd|Ʀ(|\\ProbR(¦fe|t(|\\ProbT(¦
7f00|Xmin¦7f01|Xmax¦7f02|Xscl¦7f04|Ymin¦7f05|Ymax¦7f06|Yscl¦7f08|Tθmin|\\Tmin¦7f09|Tθmax|\\Tmax¦7f0a|Tθptch|\\Tptch¦7f0b|Xfct¦7f0c|Yfct¦7f0d|D Start¦7f0e|D End¦7f0f|D pitch¦
7f10|RightXmin¦7f11|RightXmax¦7f12|RightXscl¦7f14|RightYmin¦7f15|RightYmax¦7f16|RightYscl¦7f18|RightTθmin|\\RightTmin¦7f19|RightTθmax|\\RightTmax¦
7f1a|RightTθptch|\\RightTptch¦7f1d|c|\\Rc¦7f1e|d|\\Rd¦7f1f|ｅ|\\Re¦7f20|Max(¦7f21|Det ¦7f22|Arg ¦7f23|Conjg |\\Conj ¦7f24|ReP ¦7f25|ImP ¦7f26|d/dx(¦
7f27|d²/dx²(|\\d2/dxc(|\\d2/dx2(¦7f28|Solve(¦7f29|Σ(|\\Sum(¦7f2a|FMin(¦7f2b|FMax(¦7f2c|Seq(¦7f2d|Min(¦7f2e|Mean(|\\Mean¦7f2f|Median(|\\Median¦7f31|P/L-Orange¦7f32|P/L-Blue¦
7f33|P/L-Green¦7f34|Orange ¦7f35|Blue ¦7f36|Green ¦7f37|OrangeG ¦7f38|BlueG ¦7f39|GreenG ¦7f40|Mat ¦7f41|Trn ¦7f42|*Row |\\*Row(¦7f43|*Row+ |\\*Row+(¦7f44|Row+ |\\Row+(¦
7f45|Swap |\\Swap(¦7f46|Dim ¦7f47|Fill(¦7f48|Identity ¦7f49|Augment(¦7f4a|List→Mat(|\\List->Mat(¦7f4b|Mat→List(|\\Mat->List(|\\Mat->List¦7f4c|Sum ¦7f4d|Prod ¦7f4e|Percent ¦
7f4f|Cuml ¦7f50|i|\\{i}¦7f51|List ¦7f55|∠¦7f60|Sim Coef¦7f61|Ply Coef¦7f62|Sim Result|\\Sim result¦7f63|Ply Result|\\Ply result¦7f6a|List1¦7f6b|List2¦7f6c|List3¦7f6d|List4¦
7f6e|List5¦7f6f|List6¦7f70|Sim X¦7f71|Sim Y¦7f72|Sim Z¦7f73|Sim T¦7f74|Sim U¦7f75|Sim V¦7f76|Q₁|\\Q1¦7f77|Q₃|\\Q3¦7f78|x₁|\\x1¦7f79|y₁|\\y1¦7f7a|x₂|\\x2¦7f7b|y₂|\\y2¦
7f7c|x₃|\\x3¦7f7d|y₃|\\y3¦7f80|Ply X1¦7f81|Ply X2¦7f82|Ply X3¦7f8f|Getkey¦7f90|F Result¦7f91|F Start¦7f92|F End¦7f93|F pitch¦7f94|R Result¦7f95|R Start¦7f96|R End¦
7f97|R pitch¦7fa0|aₙ|a\\R n|\\R an¦7fa1|aₙ₊₁|a\\R n+|\\R an1¦7fa2|aₙ₊₂|\\R an2¦7fa3|ₙ|\\R n¦7fa4|a₀|\\R a0¦7fa5|a₁|\\R a1¦7fa6|a₂|\\R a2¦7fa7|bₙ|b\\R n|\\R bn¦7fa8|bₙ₊₁|b\\R n+|\\R bn1¦7fa9|bₙ₊₂|\\R bn2¦
7faa|b₀|\\R b0¦7fab|b₁|\\R b1¦7fac|b₂|\\R b2¦7fad|aₙStart|a\\R nStart|\\anStart¦7fae|bₙStart|b\\R nStart|\\bnStart¦7fb0| And | \\And ¦7fb1| Or | \\Or ¦7fb3|Not ¦7ff0|Y|\\Y ¦7ff1|r|\\{r} ¦
7ff2|Xt|\\Xt ¦7ff3|Yt|\\Yt ¦7ff4|X|\\X ¦f700|If ¦f701|Then ¦f702|Else ¦f703|IfEnd¦f704|For ¦f705| To | \\To ¦f706| Step | \\Step ¦f707|Next|\\Next ¦f708|While ¦f709|WhileEnd¦
f70a|Do¦f70b|LpWhile |\\LpWhile¦f70c|Return¦f70d|Break¦f70e|Stop¦f710|Locate ¦f711|Send(¦f712|Receive(¦f718|ClrText¦f719|ClrGraph¦f71a|ClrList |\\ClrList¦f720|DrawGraph¦
f722|DrawDyna¦f723|DrawStat¦f724|DrawFTG-Con¦f725|DrawFTG-Plt¦f726|DrawR-Con¦f727|DrawR-Plt¦f728|DrawRΣ-Con|\\DrawR-SumCon|\\DrawRSum-Con¦
f729|DrawRΣ-Plt|\\DrawR-SumPlt|\\DrawRSum-Plt¦f72a|DrawWeb |\\DrawWeb¦f72e|DispF-Tbl¦f72f|DispR-Tbl¦f740|1-Variable ¦f741|2-Variable ¦f742|LinearReg ¦f743|Med-MedLine ¦
f744|QuadReg ¦f745|CubicReg ¦f746|QuartReg ¦f747|LogReg ¦f748|ExpReg ¦f749|PowerReg ¦f74a|S-Gph1 ¦f74b|S-Gph2 ¦f74c|S-Gph3 ¦f74d|Square¦f74e|Cross¦f74f|Dot¦f750|Scatter¦
f751|xyLine¦f752|Hist¦f753|MedBox¦f754|MeanBox¦f755|N-Dist¦f756|Broken¦f757|Linear¦f758|Med-Med¦f759|Quad¦f75a|Cubic¦f75b|Quart¦f75c|Log¦f75d|Exp¦f75e|Power¦
f760|S-WindAuto¦f761|S-WindMan¦f762|Graph X=¦f763|Y=Type¦f764|r=Type¦f765|ParamType¦f767|X=cType|\\X-cType¦f76a|Y>Type|\\Y>Yype¦f76b|Y<Type¦f76c|Y≥Type|\\Y>=Type¦
f76d|Y≤Type|\\Y<=Type¦f76e|X≥Type¦f76f|X≤Type¦f770|G-Connect¦f771|G-Plot¦f772|DualGraph¦f773|DualGtoT¦f774|DualT+G¦f775|DualOff¦f778|BG-None|\\BG-None ¦f779|BG-Pict ¦
f77a|GridOff¦f77d|GridOn¦f780|D Var |\\D Var¦f781|NrmSpeed¦f782|FastSpeed¦f783|SlowSpeed¦f784|Stop&Go¦f785|DynaCon¦f786|DynaStop¦f788|VarRange¦f790|aₙType|\\aRanType¦
f791|aₙ₊₁Type|a\\R n+Type|\\aRan1Type¦f792|aₙ₊₂Type|\\aRan2Type¦f793|StoPict ¦f794|RclPict ¦f795|StoGMEM ¦f796|RclGMEM ¦f797|StoV-Win ¦f798|RclV-Win ¦f7a0|Tangent ¦
f7a1|Normal ¦f7a2|Inverse ¦f7a3|Vertical ¦f7a4|Horizontal ¦f7a5|Text ¦f7a6|Circle ¦f7a7|F-Line ¦f7a8|PlotOn ¦f7a9|PlotOff ¦f7aa|PlotChg ¦f7ab|PxlOn ¦f7ac|PxlOff ¦
f7ad|PxlChg ¦f7af|PxlTest(|\\PxlTest ¦f7b0|SortA(¦f7b1|SortD(¦f7b2|VarList1¦f7b3|VarList2¦f7b4|VarList3¦f7b5|VarList4¦f7b6|VarList5¦f7b7|VarList6¦f7b8|File1¦f7b9|File2¦
f7ba|File3¦f7bb|File4¦f7bc|File5¦f7bd|File6¦f7c0|FuncOn¦f7c1|SimulOn¦f7c2|AxesOn¦f7c3|CoordOn¦f7c4|LabelOn¦f7c5|DerivOn¦f7c6|LocusOn¦f7c7|ΣdispOn|\\SumDispOn¦f7c8|G SelOn ¦
f7c9|T SelOn ¦f7ca|D SelOn ¦f7cb|R SelOn ¦f7cc|DrawOn¦f7d0|FuncOff¦f7d1|SimulOff¦f7d2|AxesOff¦f7d3|CoordOff¦f7d4|LabelOff¦f7d5|DerivOff¦f7d6|LocusOff¦
f7d7|ΣdispOff|\\SumDispOff¦f7d8|G SelOff ¦f7d9|T SelOff ¦f7da|D SelOff ¦f7db|R SelOff ¦f7dc|DrawOff`
    .replace(/\n/g, '')
    .split('¦')
    .map(r => {
      const [k, t, ...cat] = r.split('|');
      return { k: parseInt(k, 16), t: t === '↵' ? '\n' : t, cat: cat.length ? cat : ['\\' + t] };
    });

const ERR = m => {
  const e: ErrorCasio = new Error(m);
  e.casio = true;
  return e;
};
// Texto → código. Los códigos BA, AA y A7 son las operaciones de bits: And, Or y Not de los programas son los de dos bytes
const COD = new Map(),
  PORCOD = new Map(FICHAS.map(f => [f.k, f]));
FICHAS.forEach(f => {
  const t = f.t.trim() || f.t;
  if (![0xba, 0xaa, 0xa7].includes(f.k) && !/^[a-zA-Z,]$/.test(t) && !COD.has(t)) COD.set(t, f);
});
const LARGO = L => L.sort((a, b) => b[0].length - a[0].length),
  PAL = LARGO([...COD]),
  CAT = LARGO(FICHAS.flatMap(f => f.cat.map(c => [c.trimEnd(), f]))),
  SUB = '₀₁₂₃₄₅₆₇₈₉',
  ASCII = c => c >= ' ' && c <= '~' && c.length === 1;

// Parte un programa en [texto, código]; el código es null si la calculadora no tiene ese signo.
// Entre comillas y en los comentarios las palabras van letra por letra.
const FUN = { Y: 0x7ff0, r: 0x7ff1, Xt: 0x7ff2, Yt: 0x7ff3, X: 0x7ff4 },
  SOLAS = { r: 0xcd, i: 0x7f50, a: 0xc8, b: 0xc9, c: 0x7f1d, d: 0x7f1e, n: 0xaf }; // Y₁ y demás funciones; letras que solas son una variable o un resultado
function partir(s) {
  const o = [];
  let i = 0,
    str = false,
    com = false;
  const pon = (t, k) => o.push([t, k]);
  while (i < s.length) {
    const c = s[i],
      lit = str || com,
      w = PAL.find(([t]) => s.startsWith(t, i) && (!lit || t.length === 1));
    if (c === '\n') str = com = false;
    else if (c === '"' && !com) str = !str;
    else if (c === "'" && !str) com = true;
    const y = !lit && /^(Xt|Yt|[XYr])(?=[₀-₉])/.exec(s.slice(i, i + 3));
    if (y) {
      pon(y[1], FUN[y[1]]);
      i += y[1].length;
      continue;
    }
    const g = !lit && /^(File|VarList) ?([1-6])/.exec(s.slice(i, i + 9));
    if (g) {
      pon(g[1] + g[2], COD.get(g[1] + g[2]).k);
      i += g[0].length;
      continue;
    }
    if (SUB.includes(c)) {
      const a = o[o.length - 1],
        num = a && ((a[1] >= 0x7ff0 && a[1] <= 0x7ff4) || a[3] === 'número');
      o.push(num ? [c, 48 + SUB.indexOf(c), lit, 'número'] : [c, null, lit]);
      i++;
      continue;
    } // sólo el número de una función
    if (c === '³' && !w) {
      pon('^', 0xa8);
      pon('3', 0x33);
      i++;
      continue;
    }
    if (w) {
      const [t, f] = w;
      let k = f.k;
      i += t.length;
      if (t === '-') {
        const a = o[o.length - 1],
          q = a && PORCOD.get(a[1]);
        k = lit || (a && !(q && / $/.test(q.t)) && /[\w)\]}²³!°θπ.¹%#]$/.test(a[0])) ? 0x99 : 0x87;
      }
      if (!lit && t.length > 1) {
        if (/ $/.test(f.t) && s[i] === ' ') i++;
        if (f.t[0] === ' ' && o.length && o[o.length - 1][0] === ' ') o.pop();
      }
      pon(t, k);
      continue;
    }
    const an = s[i - 1] || '',
      si = s[i + 1] || '',
      suelta = !/[a-z]/.test(an + si); // una minúscula pegada a otras es una palabra que la calculadora no tiene
    if (!lit && c === 'e' && suelta) {
      pon('e^', 0xa5);
      pon('1', 0x31);
    } else if (!lit && SOLAS[c] && suelta && ('ri'.includes(c) || !/[A-Z]/.test(an))) pon(c, SOLAS[c]);
    else if (!lit && /[a-z]/.test(c))
      o.push([c, null, false, /[a-zA-Z]*$/.exec(s.slice(0, i))[0] + /^[a-zA-Z]*/.exec(s.slice(i))[0]]);
    else o.push([c, ASCII(c) ? c.charCodeAt(0) : null, lit]);
    i++;
  }
  return o;
}
// Junta códigos y letras sueltas en el texto del simulador: "sin " seguido de paréntesis es sin(, e Y con su número es Y₁
function unir(L) {
  let s = '',
    y = 0,
    esp = false;
  for (const x of L) {
    const f = typeof x === 'string' ? null : x,
      t = f ? f.t : x;
    if (y && /^\d$/.test(t)) {
      s += SUB[t];
      y--;
      continue;
    }
    y = f && f.k >= 0x7ff0 && f.k <= 0x7ff4 ? 2 : 0;
    s = (t === '(' && esp ? s.slice(0, -1) : s) + t;
    esp = !!f && /^[^ ].* $/.test(t);
  }
  return s;
}
function aBytes(s) {
  const o = [];
  for (let [t, k, lit, palabra] of partir(s)) {
    if (k === null && lit) k = 63;
    /* en un cartel va ? */ if (k === null) throw ERR('Sin código: ' + (palabra || t));
    if (k > 255) o.push(k >> 8);
    o.push(k & 255);
  }
  return Uint8Array.from(o);
}
function deBytes(b) {
  const L = [];
  for (let i = 0; i < b.length; i++) {
    let k = b[i];
    if (k === 0 || k === 0xff) break;
    if (k === 0x7f || k === 0xf7) k = (k << 8) | b[++i];
    const f = PORCOD.get(k);
    if (f) L.push(f);
    else if (k >= 32 && k < 127) L.push(String.fromCharCode(k));
    else throw ERR('Código ' + k.toString(16).toUpperCase());
  }
  return unir(L);
}

// ---------- archivos .cat: formato de texto que usan los programas de PC para las calculadoras Casio ----------
const SUELTOS = { '*': '\\aster', '/': '\\slash', '!': '\\!mark' };
function aCat(P) {
  // [[nombre, programa], …]
  return P.map(([n, s]) => {
    const d = partir(s)
      .map(([t, k]) =>
        t === '\n'
          ? t
          : PORCOD.has(k)
            ? PORCOD.get(k).cat[0]
            : k !== null && ASCII(String.fromCharCode(k))
              ? SUELTOS[String.fromCharCode(k)] || String.fromCharCode(k)
              : t,
      )
      .join(''); // lo que no tiene código queda tal cual
    return `%Header Record\nFormat:TXT\nCommunication SW:0\nData Type:PG\nCapacity:${s.length}\nFile Name:${n}\nGroup Name:\nPassword:\nOption1:NL\nOption2:\nOption3:\nOption4:\n%Data Record\n${d}\n%End\n`;
  })
    .join('')
    .replace(/\n/g, '\r\n');
}
function deCat(s) {
  const o = [];
  for (const r of s
    .replace(/\r\n?/g, '\n')
    .split(/^%Header Record\n/m)
    .slice(1)) {
    const i0 = r.search(/^%Data Record\n/m);
    if (i0 < 0) throw ERR('Data ERROR');
    const c = k =>
      (
        r
          .slice(0, i0)
          .split('\n')
          .find(l => l.startsWith(k + ':')) || ''
      )
        .slice(k.length + 1)
        .trim();
    if (c('Data Type') !== 'PG') continue;
    const d = r.slice(i0 + 13),
      t = d.replace(/\n?^%End[\s\S]*$/m, ''),
      L = [];
    let i = 1;
    const u = t[0] === '\n' ? t : '\n' + t;
    while (i < u.length) {
      const w = CAT.find(([n]) => n && u.startsWith(n, i));
      if (w) {
        L.push(w[1]);
        i += w[0].length;
        if (/\w$/.test(w[0]) && / $/.test(w[1].t) && u[i] === ' ') i++;
      } else if (u.startsWith('\\slash', i) || u.startsWith('\\aster', i)) {
        L.push(u[i + 1] === 's' ? '/' : '*');
        i += 6;
      } else if (u.startsWith('\\!mark', i)) {
        L.push('!');
        i += 6;
      } else if (u[i] === '\\') throw ERR('Data ERROR');
      else L.push(u[i++]);
    }
    o.push([c('File Name'), unir(L)]);
  }
  return o;
}
// Bytes de un programa, los que muestra la lista de la calculadora: cada orden es uno o dos códigos, no sus letras, más el del final (F(XY)2: 4386)
const TAM = new Map();
function ocupa(s) {
  let n = TAM.get(s);
  if (n === undefined) {
    n = partir(s).reduce((a, [t, k]) => a + (k > 255 || t === 'ƒ' ? 2 : 1), 1);
    if (TAM.size > 500) TAM.clear();
    TAM.set(s, n);
  }
  return n;
}
const enMemoria = s => ocupa(s) + 23; // el nombre solo, sin programa, ocupa 24
// Orden de los nombres, por el código de cada letra: + - × ÷ van detrás de las letras
const CLAVE = n => n.replace(/[-+×÷]/g, c => ({ '+': '\x89', '-': '\x99', '×': '\xa9', '÷': '\xb9' })[c]),
  nombres = o =>
    Object.keys(o).sort((a, b) => {
      a = CLAVE(a);
      b = CLAVE(b);
      return a < b ? -1 : a > b ? 1 : 0;
    });
export const FICHA = { FICHAS, partir, aBytes, deBytes, aCat, deCat, ocupa, enMemoria, nombres };
