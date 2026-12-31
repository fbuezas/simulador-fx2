import { moderna } from './version';
import { ir } from './acciones';
import { BASIC } from './basic';
import { txt } from './lcd';
import { barra } from './barra';
import { D, DEF, guardar, ponD } from './datos';
import { abrir } from './interfaz';
import { RUN } from './run';
import { ALG, ALGB } from './algebra';
import { memUso } from './memory';
import { setup } from './setup';
import { MENU } from './menu';

export const SYS = {
  nom: 'SYSTEM',
  draw() {
    [
      'System Manager',
      '',
      'Simulador FX 2.0' + (moderna ? ' HD' : ''),
      'no oficial',
      'Angle   :' + D.ang,
      'Display :' + D.disp,
    ].forEach((s, i) => txt(s, 1, i * 8));
    barra(['!MEM', '!SETUP', '', '', '', '!RSET']);
  },
  key(c) {
    if (c === 'F1') return memUso.abrir(SYS);
    if (c === 'F2') setup();
    if (c === 'F6')
      abrir('RESET ALL?', [
        ['No', () => {}],
        [
          'Si, todo',
          () => {
            ponD(DEF());
            while (D.Y.length < 20) D.Y.push({ s: '', on: true });
            D.prog = { ...BASIC.EJEMPLOS };
            RUN.it = [];
            ALG.limpiar();
            ALGB.limpiar();
            guardar();
          },
        ],
      ]);
    if (c === 'EXIT') ir(MENU);
  },
};
// Menú principal con la numeración de la calculadora. Los que tienen null no están hechos.
