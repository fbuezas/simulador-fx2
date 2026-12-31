// ---------- editor de matrices ----------
import type { Modo } from './tipos';
import { stCuadro } from './acciones';
import { CAS } from './cas';
import { invierte, txt } from './lcd';
import { barra } from './barra';
import { D, guardar } from './datos';
import { ponModo } from './interfaz';
import { formulario, tablaEd } from './formularios';

export const MATS: Modo = {
  nom: 'MATRIZ',
  i: 0,
  draw() {
    txt('Matrix', 1, 0);
    const p = Math.max(0, Math.min(this.i - 3, 20));
    for (let k = 0; k < 6; k++) {
      const n = String.fromCharCode(65 + k + p),
        m = D.matrices[n],
        y = 8 + k * 8,
        s = k + p === this.i;
      txt('Mat ' + n + '    :' + (m && m.length ? m.length + '×' + m[0].length : 'None'), 1, y);
      if (s) invierte(y);
    }
    barra(['!EDIT', '!DEL', '!DEL·A', '', '', '!DIM']);
  },
  key(c) {
    const n = String.fromCharCode(65 + this.i),
      m = D.matrices[n];
    if (c === 'UP') this.i = (this.i + 25) % 26;
    if (c === 'DOWN') this.i = (this.i + 1) % 26;
    if (c === 'EXIT') ponModo(this.vuelve);
    if (c === 'F2') {
      delete D.matrices[n];
      guardar();
    }
    if (c === 'F3')
      stCuadro(['Delete All', 'Matrices?', '  Yes:[EXE]', '  No :[ESC]'], false, () => {
        for (const k in D.matrices) delete D.matrices[k];
        guardar();
        ponModo(this);
      });
    const dim = () =>
      formulario(
        'Dimension m×n',
        [
          ['m', m ? m.length : 2],
          ['n', m ? m[0].length : 2],
        ],
        ([f, q]) => {
          if (!(f >= 1 && q >= 1 && f <= 99 && q <= 99) || f % 1 || q % 1) throw CAS.MA('Dim ERROR');
          D.matrices[n] = Array.from({ length: f }, (_, i) =>
            Array.from({ length: q }, (_, j) => (m && m[i] && m[i][j]) || 0),
          );
          this.editar(n);
        },
      );
    if (c === 'F6' || (!m && (c === 'EXE' || c === 'F1'))) dim();
    else if (c === 'EXE' || c === 'F1') this.editar(n);
  },
  editar(n) {
    const M = D.matrices[n],
      v = this;
    tablaEd({
      nom: 'MAT ' + n,
      esq: n,
      cab: k => String(k + 1),
      M,
      vuelve: v,
      bar: ['', '!EDIT'],
      F: {
        F2() {
          this.edita();
        },
      },
    });
  },
};
