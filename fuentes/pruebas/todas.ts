// Corre todas las pruebas de pantalla, varias a la vez: bun pruebas/todas.ts [2|3] [filtro]
// Usa casio-fx2.html y casio-fx3.html, que arma `bun run build`. Sin número prueba las dos.
import { mkdirSync, mkdtempSync, readdirSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const versiones = args.filter(a => /^[23]$/.test(a));
const filtro = args.find(a => !/^[23]$/.test(a)) ?? '';
const pruebas = readdirSync(import.meta.dirname).filter(f => /^prueba_.*\.ts$/.test(f) && f.includes(filtro));
const PARTES: Record<string, number> = { 'prueba_retoma.ts': 4 }; // las largas se reparten en varios procesos
const cola = (versiones.length ? versiones : ['2', '3']).flatMap(v =>
  pruebas.flatMap(p => Array.from({ length: PARTES[p] ?? 1 }, (_, i) => ({ v, p, parte: `${i}/${PARTES[p] ?? 1}` }))),
);
const fotos = process.env.FXV ?? mkdtempSync(join(tmpdir(), 'fxv-'));
let fallas = 0;

async function corre() {
  for (let t = cola.shift(); t; t = cola.shift()) {
    const { v, p, parte } = t;
    const dir = join(fotos, v + p.replace(/\.ts$/, '') + parte[0]);
    mkdirSync(dir, { recursive: true });
    const t0 = performance.now();
    const h = Bun.spawn(['bun', join(import.meta.dirname, p)], {
      env: { ...process.env, FXV: dir, PARTE: parte, FXHTML: resolve(import.meta.dirname, `../../casio-fx${v}.html`) },
      stdout: 'pipe',
      stderr: 'pipe',
      timeout: 300_000,
    });
    const [sale, error, codigo] = await Promise.all([
      new Response(h.stdout).text(),
      new Response(h.stderr).text(),
      h.exited,
    ]);
    // Algunas terminan bien aunque tengan fallas: se mira también lo que escriben
    const bien = codigo === 0 && /(^|\D)0 fallas|fallas: 0/m.test(sale);
    if (!bien) fallas++;
    const seg = ((performance.now() - t0) / 1000).toFixed(0);
    console.log(`${bien ? 'bien ' : 'FALLA'} ${v}.0 ${p} (${seg} s) ${sale.trim().split('\n').pop()?.slice(0, 120)}`);
    if (!bien) console.log(sale + error);
  }
}

await Promise.all(Array.from({ length: Math.min(4, Math.max(1, availableParallelism() >> 1)) }, corre));
console.log(fallas ? `${fallas} pruebas con fallas` : 'todo bien', '· capturas en', fotos);
process.exit(fallas ? 1 : 0);
