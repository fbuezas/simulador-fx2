// SET UP a pantalla completa: ▲▼ elige el renglón y F1–F6 el valor
import type { Modo } from './tipos';
import { W } from './resolucion';
import { rect, txt } from './lcd';
import { barra } from './barra';
import { D, conEng, enEng, guardar } from './datos';
import { abrirF, modo, ponCapa, ponModo } from './interfaz';
import { RUN } from './run';
import { ALG, ALGB, TUTOR } from './algebra';
import { GRAF, GRPH } from './graficos';

export const ONOFF = [
    ['On', 'On'],
    ['Off', 'Off'],
  ],
  cfg = (k, n, V) => ({
    n,
    v: () => D.cfg[k],
    ops: V.map(([r, v]) => [
      '!' + r,
      () => {
        D.cfg[k] = v;
      },
    ]),
  });
export const F_ANG = ang => ({
    n: 'Angle',
    v: () => D.ang,
    ops: ang.map(a => [
      '!' + a,
      () => {
        D.ang = a;
      },
    ]),
  }),
  F_DISP = {
    n: 'Display',
    v: () => D.disp,
    ops: [
      [
        '!Fix',
        f =>
          abrirF(
            f,
            Array.from({ length: 10 }, (_, i) => [
              'Fix' + i,
              () => {
                D.disp = conEng('Fix' + i);
                guardar();
              },
            ]),
          ),
      ],
      [
        '!Sci',
        f =>
          abrirF(
            f,
            Array.from({ length: 10 }, (_, i) => [
              'Sci' + i,
              () => {
                D.disp = conEng('Sci' + (i || 10));
                guardar();
              },
            ]),
          ),
      ],
      [
        '!Norm',
        () => {
          D.disp = conEng(/^Norm1/.test(D.disp) ? 'Norm2' : 'Norm1');
        },
      ],
    ],
  };
const F_DISPE = {
  ...F_DISP,
  ops: [
    ...F_DISP.ops,
    [
      '!Eng',
      () => {
        D.disp = enEng() ? D.disp.replace('/E', '') : D.disp + '/E';
      },
    ],
  ],
};
const F_BASE = {
    n: 'Mode',
    v: () => D.base,
    ops: ['Comp', 'Dec', 'Hex', 'Bin', 'Oct'].map(b => [
      '!' + b,
      () => {
        D.base = b;
      },
    ]),
  },
  F_TIPO = {
    n: 'Func Type',
    v: () => ({ P: 'Param', 'X=': 'X=c' })[D.tipo] || D.tipo,
    ops: [
      ['Y=', 'Y='],
      ['r=', 'r='],
      ['PARM', 'P'],
      ['X=c', 'X='],
      ['Y>', 'Y>'],
      ['Y<', 'Y<'],
      ['Y≥', 'Y≥'],
      ['Y≤', 'Y≤'],
    ].map(([r, t]) => [
      '!' + r,
      () => {
        D.tipo = t;
      },
    ]),
  };
export const F_GRAF = [
    cfg('draw', 'Draw Type', [
      ['Con', 'Connect'],
      ['Plot', 'Plot'],
    ]),
    cfg('deriv', 'Derivative', ONOFF),
  ],
  F_EJES = [
    cfg('coord', 'Coord', ONOFF),
    cfg('grid', 'Grid', ONOFF),
    cfg('axes', 'Axes', ONOFF),
    cfg('label', 'Label', ONOFF),
  ];
// La lista se corre sólo cuando la marca llega al borde; con más de seis valores, ▷ muestra los demás
export const SETUP: Modo = {
  nom: 'SET UP',
  i: 0,
  p: 0,
  pg: 0,
  ops() {
    const o = this.F[this.i].ops;
    return o.length <= 6
      ? o
      : [
          ...Object.assign(Array(5).fill(null), o.slice(this.pg * 5, this.pg * 5 + 5)),
          [
            '!▷',
            () => {
              this.pg ^= 1;
            },
          ],
        ];
  },
  draw() {
    const p = (this.p = Math.max(this.i - 6, Math.min(this.p, this.i)));
    for (let k = 0; k < 7 && k + p < this.F.length; k++) {
      const f = this.F[k + p],
        y = k * 8,
        s = k + p === this.i;
      if (s) rect(0, y, W, 8, 1);
      txt(f.n.padEnd(12) + ':' + f.v(), 1, y, s ? 0 : 1);
    }
    if (p + 7 < this.F.length) txt('↓', 121, 48);
    if (p) txt('↑', 121, 0);
    barra(this.ops().map(o => (o ? o[0] : '')));
  },
  key(c) {
    const n = this.F.length;
    if (c === 'UP' || c === 'DOWN') this.pg = 0;
    if (c === 'UP') this.i = (this.i + n - 1) % n;
    if (c === 'DOWN') this.i = (this.i + 1) % n;
    if (/^F\d/.test(c)) {
      const k = +c[1] - 1,
        o = this.ops()[k];
      if (o) {
        o[1](k);
        guardar();
      }
    }
    if (c === 'EXIT' || c === 'EXE') {
      ponModo(this.vuelve);
      if (modo === GRAF) GRAF.pinta();
    }
  },
};
export const setup = () => {
  if (modo === SETUP) return;
  let b = modo;
  while (b.vuelve) b = b.vuelve;
  const cas = b === ALG || b === ALGB || b === TUTOR;
  SETUP.F = b.setup
    ? b.setup()
    : cas
      ? [
          ...(b === ALG ? [{ ...F_ANG(['Deg', 'Rad']), v: () => (D.ang === 'Deg' ? 'Deg' : 'Rad') }] : []),
          ...(b === ALGB
            ? []
            : [
                cfg('resp', 'Answer Type', [
                  ['Real', 'Real'],
                  ['Cplx', 'Cplx'],
                ]),
              ]),
          F_DISP,
        ]
      : b === GRPH
        ? [...F_GRAF, F_ANG(['Deg', 'Rad', 'Gra']), ...F_EJES, F_DISPE]
        : [
            ...(b === RUN ? [F_BASE, F_TIPO] : []),
            ...F_GRAF,
            F_ANG(['Deg', 'Rad', 'Gra']),
            cfg('cplx', 'Complex Mode', [
              ['Real', 'Real'],
              ['a+bi', 'a+bi'],
              ['r·eθi', 'r·e^θi'],
            ]),
            ...F_EJES,
            F_DISPE,
          ];
  SETUP.i = SETUP.p = SETUP.pg = 0;
  SETUP.vuelve = modo;
  ponCapa(null);
  ponModo(SETUP);
};
