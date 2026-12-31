// Listas de funciones, con los nombres y el orden del manual
import { D, fmt } from './datos';
import { SUBS } from './editor';
import { SUB, opciones } from './interfaz';
import { RUN } from './run';

export const L_HYP = [
  ['sinh', 'sinh '],
  ['cosh', 'cosh '],
  ['tanh', 'tanh '],
  ['sinh⁻¹', 'asinh '],
  ['cosh⁻¹', 'acosh '],
  ['tanh⁻¹', 'atanh '],
];
export const L_NUM = [
    ['Abs', 'Abs '],
    ['Int', 'Int '],
    ['Frac', 'Frac '],
    ['Rnd', 'Rnd('],
    ['Intg', 'Intg '],
  ],
  L_PROB = [['x!', '!'], 'nPr', 'nCr', 'Ran#'];
export const L_CALC = [
  ['d/dx', 'd/dx('],
  ['d²/dx²', 'd²/dx²('],
  ['∫dx', '∫('],
  ['Σ', 'Σ('],
  ['FMin', 'FMin('],
  ['FMax', 'FMax('],
  ['Solve', 'Solve('],
];
export const L_CPLX = ['i', ['Abs', 'Abs '], ['Arg', 'Arg('], ['Conjg', 'Conjg('], ['ReP', 'ReP('], ['ImP', 'ImP(']],
  L_ANGL = [
    '°',
    ['r', 'ʳ'],
    ['g', 'ᵍ'],
    ["'", "'"],
    ['"', '"'],
    ['Pol(', 'Pol('],
    ['Rec(', 'Rec('],
    ['▶DMS', () => RUN.dms()],
  ];
export const L_LIST = [
    'List ',
    'Dim ',
    'Seq(',
    'Min(',
    'Max(',
    'Mean(',
    'Median(',
    'Sum ',
    'Prod ',
    'Cuml ',
    'Percent ',
    'Augment(',
    'List→Mat(',
  ],
  L_MAT = ['Mat ', 'Dim ', 'Det ', 'Trn ', 'Augment(', ['Ident', 'Identity '], 'List→Mat(', 'Mat→List('];
export const L_SYBL = ["'", '"', '~', '=', '≠', '<', '>', '≤', '≥', '[', ']'],
  L_VWIN = ['Xmin', 'Xmax', 'Xscl', 'Ymin', 'Ymax', 'Yscl'],
  L_Y = () =>
    D.Y.map((y, i) => [y, i])
      .filter(([y]: any[]) => y.s && y.ty !== 'P' && (!y.ty || y.ty[0] === 'Y'))
      .map(([, i]: any[]) => 'Y' + [...String(i + 1)].map(d => SUB[d]).join(''));
export const oOPTN = (mas = []) =>
  opciones([
    [
      ['LIST', L_LIST],
      ['MAT', L_MAT],
      ['CPLX', L_CPLX],
      ['CALC', L_CALC],
      ['NUM', L_NUM],
    ],
    [
      ['PROB', L_PROB],
      ['HYP', L_HYP],
      ['ANGL', L_ANGL],
      ['SYBL', L_SYBL],
    ],
    ...mas,
  ]);
const L_VAR = o => {
  const L = Object.keys(o)
    .filter(k => k[0] !== '$' && o[k])
    .sort();
  return L.length
    ? L.map(k => [(k + '=' + (typeof o[k] === 'string' ? o[k] : fmt(o[k]))).slice(0, 17), k])
    : [['(vacias)', () => {}]];
};
export const oVARS = () => {
  const y = L_Y();
  opciones([
    [
      ['V-WIN', L_VWIN],
      ['GRPH', y.length ? y : [['(sin Y)', () => {}]]],
      ['A-Z', L_VAR(D.vars)],
    ],
  ]);
};
// Órdenes de programa de STAT, GRPH, DYNA y RECR: están en SHIFT PRGM y en la barra del editor
export const L_PRG = () =>
  Object.fromEntries([
    [
      'STAT',
      [
        ['DRAW', ['DrawOn', 'DrawOff']],
        ['GPH', ['S-Gph1 ', 'S-Gph2 ', 'S-Gph3 ']],
        ['TYPE', OPC_ST],
        ['MARK', ['Square', 'Cross', 'Dot']],
        ['CALC', ['1-Variable ', '2-Variable ', ...REGS_ST]],
      ],
    ],
    [
      'GRPH',
      [
        ['SEL', ['G SelOn ', 'G SelOff ', 'T SelOn ', 'T SelOff ']],
        ['TYPE', ['Y=Type', 'r=Type', 'ParamType', 'X=cType', 'Y>Type', 'Y<Type', 'Y≥Type', 'Y≤Type']],
        ['STO', ['StoPict ', 'StoGMEM ', 'StoV-Win ']],
        ['RCL', ['RclPict ', 'RclGMEM ', 'RclV-Win ']],
      ],
    ],
    [
      'DYNA',
      [
        'D SelOn ',
        'D SelOff ',
        'D Var ',
        ['TYPE', ['DynaCon', 'DynaStop']],
        ['SPEED', ['Stop&Go', 'SlowSpeed', 'NrmSpeed', 'FastSpeed']],
      ],
    ],
    [
      'RECR',
      [
        ['SEL', ['R SelOn ', 'R SelOff ']],
        ['TYPE', ['aₙType', 'aₙ₊₁Type', 'aₙ₊₂Type']],
        ['n.aₙ', ['n', ...['ₙ', 'ₙ₊₁', 'ₙ₊₂'].flatMap(q => ['a' + q, 'b' + q, 'c' + q])]],
      ],
    ],
  ]);
export const oPRGM = () =>
  opciones([
    [
      ['Prog', 'Prog "'],
      ['JUMP', ['Lbl ', 'Goto ', 'Isz ', 'Dsz ', '⇒']],
      ['?', '?'],
      ['◢', '◢'],
      ['I/O', ['Locate ', 'Getkey', 'ClrText', 'Send(', 'Receive(']],
    ],
    [
      ['IF', ['If ', 'Then ', 'Else ', 'IfEnd']],
      ['FOR', ['For ', ' To ', ' Step ', 'Next']],
      ['WHLE', ['While ', 'WhileEnd', 'Do', 'LpWhile ']],
      ['CTRL', ['Break', 'Return', 'Stop']],
      ['LOGIC', ['=', '≠', '>', '<', '≥', '≤', ' And ', ' Or ', 'Not ']],
    ],
    [
      ['CLR', ['ClrText', 'Cls', 'ClrList ', 'ClrMat ', 'Mcl', 'Scl']],
      ['MODE', ['Fix ', 'Sci ', 'Norm ', 'Eng', 'Deg', 'Rad', 'Gra']],
      [
        'DISP',
        [
          'DrawStat',
          'DrawGraph',
          'DrawDyna',
          ['F-Tbl', ['DispF-Tbl', 'DrawFTG-Con', 'DrawFTG-Plt']],
          ['R-Tbl', ['DispR-Tbl', 'DrawWeb ', 'DrawR-Con', 'DrawR-Plt', 'DrawRΣ-Con', 'DrawRΣ-Plt']],
        ],
      ],
      ['MAT', ['Swap ', '*Row ', '*Row+ ', 'Row+ ']],
      [':', ':'],
    ],
    [
      ...['STAT', 'GRPH', 'DYNA', 'RECR'].map(k => [k, L_PRG()[k]]),
      [
        'SETUP',
        [
          ['Coord', ['CoordOn', 'CoordOff']],
          ['Grid', ['GridOn', 'GridOff']],
          ['Axes', ['AxesOn', 'AxesOff']],
          ['Label', ['LabelOn', 'LabelOff']],
          ['Deriv', ['DerivOn', 'DerivOff']],
          ['Func', ['FuncOn', 'FuncOff', 'SimulOn', 'SimulOff']],
          ['Draw', ['G-Connect', 'G-Plot']],
          ['Back', ['BG-None', 'BG-Pict ']],
          ['S-Win', ['S-WindAuto', 'S-WindMan']],
          ['T-Var', ['VarRange', 'VarList ']],
          ['ΣDisp', ['ΣdispOn', 'ΣdispOff']],
          'File ',
        ],
      ],
    ],
  ]);
const OPC_ST = [
    'Scatter',
    'xyLine',
    'NPPlot',
    'Hist',
    'MedBox',
    'Modified',
    'N-Dist',
    'Broken',
    'Linear',
    'Med-Med',
    'Quad',
    'Cubic',
    'Quart',
    'Log',
    'Exp',
    'Power',
    'Sinusoid',
    'Logistic',
  ],
  REGS_ST = [
    'LinearReg ',
    'Med-MedLine ',
    'QuadReg ',
    'CubicReg ',
    'QuartReg ',
    'LogReg ',
    'ExpReg ',
    'PowerReg ',
    'SinReg ',
    'LogisticReg ',
  ];
// VARS en el editor de programas: además de leer, sirven como destino de →
export const oVARSP = () =>
  opciones([
    [
      ['V-WIN', [...L_VWIN, 'Tθmin', 'Tθmax', 'Tθptch', 'Xfct', 'Yfct']],
      ['GRPH', ['Y', 'r', 'Xt', 'Yt', 'X'].map(c => [c, SUBS.map(n => c + n)])],
      [
        'STAT',
        [
          ['X', ['\uE010', 'Σx', 'Σx²', 'xσn', 'xσn\uE015', 'n', 'minX', 'maxX']],
          ['Y', ['\uE011', 'Σy', 'Σy²', 'Σxy', 'yσn', 'yσn\uE015', 'minY', 'maxY']],
          ['GRAPH', ['Q₁', 'Med', 'Q₃', 'Mod', 'a', 'b', 'c', 'd', ['e', 'ｅ'], ['r', 'ｒ']]],
          ['PTS', ['x₁', 'y₁', 'x₂', 'y₂', 'x₃', 'y₃']],
          ['EST', ['\uE012', 'ŷ']],
          ['PROB', [['P(', 'Ρ('], ['Q(', 'Ԛ('], ['R(', 'Ʀ('], 't(']],
        ],
      ],
      ['A-Z', L_VAR(D.vars)],
    ],
    [
      ['DYNA', ['D Start', 'D End', 'D pitch']],
      ['TABL', ['F Start', 'F End', 'F pitch', 'F Result']],
      [
        'RECR',
        ['R Start', 'R End', 'R Result', ...['a', 'b', 'c'].flatMap(c => ['₀', '₁', '₂', 'ₙStart'].map(q => c + q))],
      ],
    ],
  ]);
