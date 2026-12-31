// Hace de aparato conectado al cable, para probar.sh: socat le conecta el puerto a la entrada y la salida.
// Contesta Receive(T) con 21.5 y anota en el archivo indicado lo que llega con Send(.
import { appendFileSync } from 'node:fs';
import { SERIE } from '../serie';

const Q: number[] = [];
process.stdin.on('data', b => Q.push(...b));
SERIE.atiende(
  {
    async lee(ms) {
      if (!Q.length) await new Promise(r => setTimeout(r, Math.min(ms, 5)));
      return Q.length ? Q.shift() : null;
    },
    async escribe(b) {
      process.stdout.write(Uint8Array.from(b));
    },
  },
  {
    valor: n => (n === 'T' ? 21.5 : undefined),
    guarda: (n, v) => appendFileSync(process.argv[2], n + '=' + v + '\n'),
    avisa() {},
  },
);
